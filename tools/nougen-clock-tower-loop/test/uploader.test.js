// Runs the real phone page script in a stub browser against the Worker + fake R2.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { createApp } from "../src/index.js";
import { uploadScript } from "../src/uploader.js";
import { d1 } from "./d1shim.js";
import { fakes } from "./fakes.js";

const MiB = 1024 * 1024;

test("phone page hashes, survives a dropped part, and verifies every file", async () => {
  const f = fakes(), db = d1();
  const env = { DB: db, S3_ENDPOINT: "https://acct.r2.test", S3_BUCKET: "b", S3_ACCESS_KEY_ID: "i", S3_SECRET_ACCESS_KEY: "s",
    PART_SIZE: String(5 * MiB), DEVICE_TOKEN_A17: "phone-tok", ADMIN_TOKEN: "admin-tok" };
  const app = createApp({ fetch: f.fetch, now: () => new Date("2026-12-06T21:58:00Z") });

  const page = await app(new Request("https://photos.test/up"), env);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-security-policy"), /connect-src 'self' https:\/\/acct\.r2\.test/);
  const js = await app(new Request("https://photos.test/up.js"), env);
  assert.match(js.headers.get("content-type"), /javascript/);

  let dropped = false;
  const fetchStub = async (url, opts = {}) => {
    if (url.startsWith("/")) return app(new Request("https://photos.test" + url, opts), env);
    if (!dropped && opts.method === "PUT" && url.includes("partNumber=2")) { dropped = true; throw new TypeError("network lost"); }
    return f.fetch(url, opts);
  };
  const els = {}, el = (id) => (els[id] ??= { id, value: "", textContent: "", className: "", innerHTML: "", children: [], append(c) { this.children.push(c); } });
  const raw = new File([Buffer.alloc(11 * MiB, 3)], "IMG 0412.CR3");
  const jpg = new File([Buffer.from("jpeg bytes")], "IMG_0412.JPG", { type: "image/jpeg" });
  el("files").files = [raw, jpg];
  const ctx = vm.createContext({
    document: { getElementById: el, createElement: () => ({ textContent: "", className: "" }) },
    localStorage: {}, navigator: { onLine: true }, addEventListener() {}, fetch: fetchStub, crypto,
    setTimeout: (fn) => fn(), Promise, JSON, Math, Date, URL, encodeURIComponent, Uint8Array,
  });
  vm.runInContext(uploadScript, ctx);
  el("session").value = "ct-20261206-07";
  el("token").value = "phone-tok";
  await el("go").onclick();

  const rows = els.list.children.map((r) => r.textContent);
  assert.deepEqual(rows, ["IMG_0412.JPG: uploaded and verified", "IMG 0412.CR3: uploaded and verified"], "JPEG first, both verified");
  assert.ok(dropped, "a part was lost mid-upload and resumed");
  const key = "raw/ct-20261206-07/IMG_0412.CR3";
  assert.equal(f.objects.get(key).meta, createHash("sha256").update(Buffer.alloc(11 * MiB, 3)).digest("hex"));
  const log = await (await app(new Request("https://photos.test/v1/log/ct-20261206-07", { headers: { authorization: "Bearer admin-tok" } }), env)).json();
  assert.deepEqual(log.entries.map((e) => e.hop), ["transfer", "upload", "transfer", "upload"]);
  assert.equal(log.verify.ok, true);
  assert.deepEqual(Object.keys(ctx.localStorage).filter((k) => k.startsWith("ctUp:")), [], "no stuck resume memo");
});
