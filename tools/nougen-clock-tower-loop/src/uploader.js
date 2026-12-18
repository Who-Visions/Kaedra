// Phone upload page (Stage 3): pick shots on the A17, hash them on the phone, upload through
// presigned URLs, resume after a dead zone, never drop a file. Served at /up and /up.js.

export function uploadPage(env) {
  let s3 = "";
  try { s3 = new URL(env.S3_ENDPOINT).origin; } catch {}
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Clock Tower upload</title><style>
body{font:16px/1.45 system-ui,sans-serif;margin:0;background:#111;color:#eee}main{max-width:640px;margin:auto;padding:16px}
input,button{font:inherit;width:100%;box-sizing:border-box;margin:6px 0;padding:12px;border-radius:8px;border:1px solid #444;background:#1c1c1c;color:#eee}
button{background:#eee;color:#111;border:0}li{padding:6px 0;border-bottom:1px solid #222;font-size:14px}
.ok{color:#7c7}.bad{color:#f77}.note{color:#999;font-size:13px}</style></head><body><main>
<h1 style="font-size:20px">Clock Tower upload</h1>
<label>Device token<input id="token" type="password" autocomplete="off"></label>
<label>Session<input id="session" pattern="[A-Za-z0-9._-]{1,64}"></label>
<label>Shots<input id="files" type="file" multiple accept="image/*,.cr3,.CR3,.cr2,.dng"></label>
<button id="go">Hash and upload</button>
<p class="note" id="net"></p><ul id="list" style="list-style:none;padding:0"></ul>
<p class="note">Each file is hashed on this phone first; that hash is the proof it's real. Dead zone? Leave the page open, it waits and resumes.</p>
</main><script src="/up.js"></script></body></html>`, { headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer",
    "content-security-policy": `default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'${s3 ? " " + s3 : ""}`,
  } });
}

export const uploadScript = `"use strict";
const $ = (id) => document.getElementById(id);
const RAW = /\\.(cr3|cr2|dng|nef|arw)$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
$("token").value = localStorage.ctToken || "";
$("session").value = localStorage.ctSession || "ct-" + today + "-01";
const net = () => ($("net").textContent = navigator.onLine ? "" : "No signal. Holding the queue until it's back.");
addEventListener("online", net); addEventListener("offline", net); net();

// Retry until it lands: network errors and 5xx back off (up to 60 s) and wait for signal; 4xx is final.
async function call(url, opts = {}, tries = 50) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.status < 500 && r.status !== 429) return r;
      if (i >= tries) return r;
    } catch (e) { if (i >= tries) throw e; }
    if (!navigator.onLine) await new Promise((r) => addEventListener("online", r, { once: true }));
    await sleep(Math.min(60000, 1000 * 2 ** i));
  }
}
const api = (path, body, method) => call(path, {
  method: method || (body ? "POST" : "GET"),
  headers: { authorization: "Bearer " + $("token").value, ...(body ? { "content-type": "application/json" } : {}) },
  body: body ? JSON.stringify(body) : undefined,
}).then(async (r) => ({ status: r.status, data: await r.json().catch(() => ({})) }));

async function one(file, row) {
  const say = (t, cls) => { row.textContent = file.name + ": " + t; row.className = cls || ""; };
  const session = $("session").value;
  say("hashing");
  const sha = hex(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
  const filename = file.name.replace(/[^A-Za-z0-9._-]/g, "_");
  const kind = RAW.test(file.name) ? "raw" : "jpeg";
  const memo = "ctUp:" + sha;
  let up = localStorage[memo] ? JSON.parse(localStorage[memo]) : null;
  if (up) {
    const s = await api("/v1/uploads/" + encodeURIComponent(up.upload_id));
    if (s.status !== 200 || s.data.state !== "open") up = null;
    else if (s.data.mode === "multipart") up.urls = s.data.missing;
  }
  if (!up) {
    const init = await api("/v1/uploads", { session, kind, filename, sha256: sha, bytes: file.size, content_type: file.type || "application/octet-stream" });
    if (init.data.already) return say("already uploaded, hash matches", "ok");
    if (init.status !== 201) return say(init.data.error || "refused (" + init.status + ")", "bad");
    up = init.data;
    await api("/v1/log", { hop: "transfer", session, at: new Date().toISOString(),
      object: { key: up.key, sha256: sha, bytes: file.size }, data: { source: "unknown" } });
    localStorage[memo] = JSON.stringify({ upload_id: up.upload_id, mode: up.mode, part_size: up.part_size });
  }
  if (up.mode === "single" && up.url) {
    say("uploading");
    const r = await call(up.url, { method: "PUT", headers: up.headers, body: file });
    if (!r.ok) return say("upload refused (" + r.status + "), tap upload again", "bad");
  } else if (up.mode === "multipart") {
    for (let round = 0; round < 6 && up.urls && up.urls.length; round++) {
      for (const p of up.urls) {
        say("part " + p.part + " uploading");
        await call(p.url, { method: "PUT", body: file.slice((p.part - 1) * up.part_size, p.part * up.part_size) }).catch(() => null);
      }
      const s = await api("/v1/uploads/" + encodeURIComponent(up.upload_id));
      up.urls = s.data.missing || [];
    }
  }
  say("checking hash in the cloud");
  const done = await api("/v1/uploads/" + encodeURIComponent(up.upload_id) + "/complete", {}, "POST");
  if (done.status === 200) { delete localStorage[memo]; return say("uploaded and verified", "ok"); }
  if (done.status === 422) delete localStorage[memo];
  say(done.data.error || "not finished (" + done.status + "), tap upload again", "bad");
}

$("go").onclick = async () => {
  localStorage.ctToken = $("token").value; localStorage.ctSession = $("session").value;
  const files = [...$("files").files];
  // JPEGs first: the fast preview path never waits on a RAW.
  files.sort((a, b) => (RAW.test(a.name) ? 1 : 0) - (RAW.test(b.name) ? 1 : 0));
  $("list").innerHTML = "";
  for (const f of files) {
    const li = document.createElement("li"); $("list").append(li);
    try { await one(f, li); } catch (e) { li.textContent = f.name + ": " + e.message + ", tap upload again"; li.className = "bad"; }
  }
};
`;
