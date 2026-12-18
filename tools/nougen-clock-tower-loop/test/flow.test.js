// End to end on the real D1 migration (node:sqlite) with fake S3 and Stripe:
// transfer -> resumable upload -> verify -> pull -> edit -> authorize -> publish -> pay -> deliver -> re-deliver.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createApp } from "../src/index.js";
import { verifyChain } from "../src/log.js";
import { d1 } from "./d1shim.js";
import { fakes } from "./fakes.js";

const sha = (b) => createHash("sha256").update(b).digest("hex");
const MiB = 1024 * 1024;

function setup(extra = {}, mode = "s3") {
  const f = fakes(), db = d1();
  let clock = new Date("2026-12-06T21:58:00Z");
  const env = {
    DB: db, S3_ENDPOINT: "https://acct.r2.test", S3_BUCKET: "clock-tower", S3_ACCESS_KEY_ID: "id", S3_SECRET_ACCESS_KEY: "secret",
    PART_SIZE: String(5 * MiB), PUBLIC_URL: "https://photos.test", ADMIN_TOKEN: "admin-tok",
    DEVICE_TOKEN_A17: "phone-tok", MACHINE_TOKEN_PHOEBUS: "phoebus-tok",
    STRIPE_SECRET_KEY_TEST: "sk_test_x", STRIPE_WEBHOOK_SECRET_TEST: "whsec_test", ...extra,
  };
  if (mode === "binding") { env.BUCKET = f.bucket; for (const k of ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"]) delete env[k]; }
  const app = createApp({ fetch: f.fetch, now: () => clock });
  const call = async (method, path, { token, body, headers = {} } = {}) => {
    const h = { ...headers };
    if (token) h.authorization = `Bearer ${token}`;
    if (body !== undefined && typeof body !== "string") h["content-type"] = "application/json";
    const res = await app(new Request(`https://photos.test${path}`, { method, headers: h, body: typeof body === "string" ? body : body && JSON.stringify(body) }), env);
    const text = await res.text();
    let data; try { data = JSON.parse(text); } catch { data = text; }
    return { status: res.status, data, location: res.headers.get("location") };
  };
  // Links point at R2 (S3 mode) or back at this Worker (binding mode).
  const fetchAny = async (url, opts = {}) => url.startsWith("https://photos.test/")
    ? app(new Request(url, { ...opts, headers: { ...(opts.headers ?? {}), ...(opts.body ? { "content-length": String(opts.body.length) } : {}) }, duplex: "half" }), env)
    : f.fetch(url, opts);
  const put = (url, data, headers = {}) => fetchAny(url, { method: "PUT", body: data, headers });
  return { f, db, env, call, put, fetchAny, tick: (s) => (clock = new Date(clock.getTime() + s * 1000)) };
}

async function uploadSingle(t, token, session, kind, filename, data, declared = sha(data)) {
  const init = await t.call("POST", "/v1/uploads", { token, body: { session, kind, filename, sha256: declared, bytes: data.length } });
  assert.equal(init.status, 201, JSON.stringify(init.data));
  assert.equal(init.data.mode, "single");
  assert.equal((await t.put(init.data.url, data, init.data.headers)).status, 200);
  return t.call("POST", `/v1/uploads/${encodeURIComponent(init.data.upload_id)}/complete`, { token });
}

for (const mode of ["s3", "binding"]) test(`full loop with resume, hash gates, test-mode payment and re-delivery (${mode})`, async () => {
  const t = setup({}, mode);
  const S = "ct-20261206-07";
  const raw = Buffer.alloc(12 * MiB, 7); raw.write("R6-RAW");
  const rawKey = `raw/${S}/IMG_0412.CR3`;

  // Stage 2 anchor: the phone logs the transfer hash; missing EXIF tags become "unknown".
  const tr = await t.call("POST", "/v1/log", { token: "phone-tok", body: { hop: "transfer", session: S, at: "2026-12-06T21:58:02.000Z",
    object: { key: rawKey, sha256: sha(raw), bytes: raw.length }, data: { source: "r6-wifi", exif: { camera: "Canon EOS R6", serial: null } } } });
  assert.equal(tr.status, 201);
  assert.deepEqual(tr.data.entry.actor, { kind: "device", id: "a17" });
  assert.equal(tr.data.entry.data.exif.serial, "unknown");
  assert.equal(tr.data.entry.prev, "genesis");

  // Stage 3: multipart, interrupted after 2 of 3 parts.
  const init = await t.call("POST", "/v1/uploads", { token: "phone-tok", body: { session: S, kind: "raw", filename: "IMG_0412.CR3", sha256: sha(raw), bytes: raw.length } });
  assert.equal(init.data.mode, "multipart");
  assert.equal(init.data.parts, 3);
  const id = encodeURIComponent(init.data.upload_id);
  for (const p of init.data.urls.slice(0, 2)) await t.put(p.url, raw.subarray((p.part - 1) * 5 * MiB, p.part * 5 * MiB));
  const early = await t.call("POST", `/v1/uploads/${id}/complete`, { token: "phone-tok" });
  assert.equal(early.status, 409, "half an upload is never complete");
  assert.equal(t.f.objects.has(rawKey), false);
  const resume = await t.call("GET", `/v1/uploads/${id}`, { token: "phone-tok" });
  assert.deepEqual(resume.data.missing.map((m) => m.part), [3]);
  assert.equal((await t.call("GET", `/v1/uploads/${id}`, { token: "phoebus-tok" })).status, 404, "another actor can't see the upload");
  await t.put(resume.data.missing[0].url, raw.subarray(10 * MiB));
  const done = await t.call("POST", `/v1/uploads/${id}/complete`, { token: "phone-tok" });
  assert.equal(done.status, 200, JSON.stringify(done.data));
  assert.equal(done.data.entry.hop, "upload");
  assert.equal(done.data.entry.data.verified_sha256, sha(raw));
  assert.equal(t.f.objects.get(rawKey).meta, sha(raw), "hash stored as object metadata");

  // Substitution refused; same file is idempotent.
  assert.equal((await t.call("POST", "/v1/uploads", { token: "phone-tok", body: { session: S, kind: "raw", filename: "IMG_0412.CR3", sha256: "0".repeat(64), bytes: 9 } })).status, 409);
  assert.equal((await t.call("POST", "/v1/uploads", { token: "phone-tok", body: { session: S, kind: "raw", filename: "IMG_0412.CR3", sha256: sha(raw), bytes: raw.length } })).data.already, true);

  // Corrupt bytes: deleted, logged as fail, never passed on.
  const bad = await uploadSingle(t, "phone-tok", S, "jpeg", "IMG_0412.JPG", Buffer.from("not what was hashed"), sha("the real jpeg"));
  assert.equal(bad.status, 422);
  assert.equal(t.f.objects.has(`jpeg/${S}/IMG_0412.JPG`), false);

  // Stage 4: only machines pull, only verified objects.
  assert.equal((await t.call("POST", "/v1/pull", { token: "phone-tok", body: { session: S, key: rawKey } })).status, 403);
  assert.equal((await t.call("POST", "/v1/pull", { token: "phoebus-tok", body: { session: S, key: `jpeg/${S}/IMG_0412.JPG` } })).status, 404);
  const pull = await t.call("POST", "/v1/pull", { token: "phoebus-tok", body: { session: S, key: rawKey } });
  assert.equal(pull.status, 200);
  assert.equal(sha(Buffer.from(await (await t.fetchAny(pull.data.url)).arrayBuffer())), sha(raw), "hash matches at both ends");

  // Phoebus uploads the draft + watermarked preview and logs the edit (Lane B's record shape).
  const draft = Buffer.from("edited jpeg bytes"), preview = Buffer.from("small watermarked preview");
  const draftKey = `draft/${S}/IMG_0412.jpg`, previewKey = `preview/${S}/IMG_0412.jpg`;
  assert.equal((await uploadSingle(t, "phoebus-tok", S, "draft", "IMG_0412.jpg", draft)).status, 200);
  assert.equal((await uploadSingle(t, "phoebus-tok", S, "preview", "IMG_0412.jpg", preview)).status, 200);
  assert.equal((await t.call("POST", "/v1/log", { token: "phoebus-tok", body: { hop: "authorize", session: S, object: { key: draftKey, sha256: sha(draft) } } })).status, 403, "machines can't authorize");
  const edit = await t.call("POST", "/v1/log", { token: "phoebus-tok", body: { hop: "edit", session: S, at: "2026-12-06T22:03:10.000Z",
    object: { key: draftKey, sha256: sha(draft), bytes: draft.length },
    data: { source_sha256: sha(raw), profile: "v1", tool: "lightroom-api", generative: "no", adjustments: { exposure: "+0.30" }, api_job: null } } });
  assert.equal(edit.status, 201);
  assert.equal(edit.data.entry.data.api_job, "unknown");
  assert.equal((await t.call("POST", "/v1/log", { token: "phoebus-tok", body: { hop: "edit", session: S, object: { key: draftKey, sha256: sha(draft) }, data: { exposure: 0.3 } } })).status, 400, "floats refused");

  // Stage 5-6: no authorization, no publish.
  const items = [{ key: draftKey, preview_key: previewKey }];
  assert.equal((await t.call("POST", "/v1/admin/publish", { token: "admin-tok", body: { session: S, client_ref: "Maya", items } })).status, 409);
  const auth = await t.call("POST", "/v1/admin/authorize", { token: "admin-tok", body: { session: S, key: draftKey, decision: "approve" } });
  assert.equal(auth.data.entry.actor.id, "dave");
  assert.equal(auth.data.entry.data.source_sha256, sha(raw));
  const pub = await t.call("POST", "/v1/admin/publish", { token: "admin-tok", body: { session: S, client_ref: "Maya", items } });
  assert.equal(pub.status, 201);
  const gpath = new URL(pub.data.url).pathname;
  const [, , gid] = gpath.split("/");

  const page = await t.call("GET", gpath);
  assert.equal(page.status, 200);
  assert.match(page.data, /Preview 1/);
  assert.match(page.data, /Checkout opens soon/, "no prices configured, no buy button");
  assert.equal((await t.call("GET", `/g/${gid}/${"0".repeat(48)}`)).status, 404);
  const pv = await t.call("GET", `${gpath}/p/1`);
  assert.match(pv.location, /preview%2F|preview\//);
  if (mode === "binding") assert.equal((await t.fetchAny(pv.location.replace(/sig=[0-9a-f]+/, "sig=" + "0".repeat(64)))).status, 403, "a forged link is refused");
  assert.equal((await t.call("POST", `${gpath}/checkout`)).status, 503, "prices are Dave's to set");

  // Stage 6: test-mode checkout.
  t.env.PRICE_GALLERY_CENTS = "1234"; // test fixture only, not a real price
  const co = await t.call("POST", `${gpath}/checkout`);
  assert.equal(co.status, 303);
  const csId = co.location.split("/").pop();
  assert.ok(!t.f.sessions.get(csId).success_url.includes(gpath.split("/")[3]), "gallery token never sent to Stripe");

  // Not paid yet: nothing issued.
  const early2 = await t.call("GET", `/g/${gid}/done?cs=${csId}`);
  assert.equal(early2.status, 202);
  assert.doesNotMatch(early2.data, /\/d\//);

  // Webhook: forged signature refused; real one records pay once even if replayed.
  const event = JSON.stringify({ type: "checkout.session.completed", livemode: false, data: { object: { ...t.f.sessions.get(csId), payment_status: "paid" } } });
  const ts = Math.floor(new Date("2026-12-06T21:58:00Z").getTime() / 1000);
  assert.equal((await t.call("POST", "/stripe/webhook", { body: event, headers: { "stripe-signature": t.f.sign("whsec_wrong", event, ts) } })).status, 400);
  for (let i = 0; i < 2; i++)
    assert.equal((await t.call("POST", "/stripe/webhook", { body: event, headers: { "stripe-signature": t.f.sign("whsec_test", event, ts) } })).status, 200);
  const live = JSON.stringify({ type: "checkout.session.completed", livemode: true, data: { object: {} } });
  assert.equal((await t.call("POST", "/stripe/webhook", { body: live, headers: { "stripe-signature": t.f.sign("whsec_test", live, ts) } })).status, 400, "live events refused");

  // A failed payment issues nothing.
  const co2 = await t.call("POST", `${gpath}/checkout`);
  const cs2 = co2.location.split("/").pop();
  const expired = JSON.stringify({ type: "checkout.session.expired", livemode: false, data: { object: t.f.sessions.get(cs2) } });
  await t.call("POST", "/stripe/webhook", { body: expired, headers: { "stripe-signature": t.f.sign("whsec_test", expired, ts) } });
  assert.equal((await t.call("GET", `/g/${gid}/done?cs=${cs2}`)).status, 202);

  // Stage 7: paid page issues download links; each download is logged.
  const paid = await t.call("GET", `/g/${gid}/done?cs=${csId}`);
  assert.equal(paid.status, 200);
  const grant = /\/d\/([0-9a-f]{48})\/1/.exec(paid.data)[1];
  const dl = await t.call("GET", `/d/${grant}/1`);
  assert.equal(dl.status, 302);
  assert.match(dl.location, /draft%2F|draft\//);
  assert.match(dl.location, /(response-content-disposition|disp)=attachment/);
  assert.equal(Buffer.from(await (await t.fetchAny(dl.location)).arrayBuffer()).toString(), draft.toString());

  // Re-delivery comes from the log's pay entry, no re-edit.
  const re = await t.call("POST", "/v1/admin/redeliver", { token: "admin-tok", body: { gallery_id: gid } });
  assert.equal(re.status, 201);
  const reGrant = re.data.url.split("/").pop();
  assert.equal((await t.call("GET", `/d/${reGrant}/1`)).status, 302);

  // Expired links stop working.
  t.tick(8 * 24 * 3600);
  assert.equal((await t.call("GET", `/d/${grant}/1`)).status, 404);

  // The chain: one pay entry, intact hashes, append-only at the database.
  const log = await t.call("GET", `/v1/log/${S}`, { token: "admin-tok" });
  const hops = log.data.entries.map((e) => e.hop);
  assert.deepEqual(hops, ["transfer", "upload", "fail", "pull", "upload", "upload", "edit", "authorize", "publish", "pay", "deliver", "deliver"]);
  assert.equal(log.data.verify.ok, true, log.data.verify.problems.join("; "));
  const pay = log.data.entries.find((e) => e.hop === "pay");
  assert.equal(pay.data.mode, "test");
  assert.equal(pay.data.items[0].sha256, sha(draft));
  assert.equal(log.data.entries.filter((e) => e.hop === "deliver")[1].data.reissue, "yes");
  assert.throws(() => t.db.raw.exec("UPDATE log_entries SET hop = 'x'"), /append-only/);
  assert.throws(() => t.db.raw.exec("DELETE FROM log_entries"), /append-only/);
  const tampered = structuredClone(log.data.entries); tampered[3].data.expires_s = 1;
  assert.equal((await verifyChain(tampered)).ok, false);

  // A reject after publish pulls the photo from the gallery.
  await t.call("POST", "/v1/admin/authorize", { token: "admin-tok", body: { session: S, key: draftKey, decision: "reject", note: "re-edit skin tones" } });
  assert.equal((await t.call("GET", `${gpath}/p/1`)).status, 404);
});

test("test mode is the default and refuses live keys and live events", async () => {
  const t = setup({ STRIPE_SECRET_KEY_TEST: "sk_live_wrong_slot" });
  assert.equal((await t.call("POST", "/v1/uploads", { token: "nobody", body: {} })).status, 401);
  const { secretKey, stripeMode } = await import("../src/stripe.js");
  assert.equal(stripeMode(t.env), "test");
  assert.throws(() => secretKey(t.env), /isn't a test key/);
  assert.throws(() => secretKey({ STRIPE_SECRET_KEY_LIVE: "sk_live_x" }), /not configured for test mode/, "live key alone never charges in test mode");
});

test("STRIPE_MODE=live uses only the live key and live events", async () => {
  const S = "ct-live";
  const t = setup({ STRIPE_MODE: "live", STRIPE_SECRET_KEY_LIVE: "sk_live_x", STRIPE_WEBHOOK_SECRET_LIVE: "whsec_live", PRICE_GALLERY_CENTS: "2500" });
  const { secretKey } = await import("../src/stripe.js");
  assert.throws(() => secretKey({ STRIPE_MODE: "live", STRIPE_SECRET_KEY_LIVE: "sk_test_x" }), /isn't a live key/);
  const sha = (b) => createHash("sha256").update(b).digest("hex");
  const draft = Buffer.from("final"), preview = Buffer.from("wm");
  for (const [kind, data] of [["draft", draft], ["preview", preview]]) {
    const r = await uploadSingle(t, "phoebus-tok", S, kind, "A.jpg", data);
    assert.equal(r.status, 200);
  }
  await t.call("POST", "/v1/admin/authorize", { token: "admin-tok", body: { session: S, key: `draft/${S}/A.jpg`, decision: "approve" } });
  const pub = await t.call("POST", "/v1/admin/publish", { token: "admin-tok", body: { session: S, client_ref: "Live", items: [{ key: `draft/${S}/A.jpg`, preview_key: `preview/${S}/A.jpg` }] } });
  const gpath = new URL(pub.data.url).pathname, gid = gpath.split("/")[2];
  const co = await t.call("POST", `${gpath}/checkout`);
  assert.equal(co.status, 303);
  const csId = co.location.split("/").pop();
  assert.equal(t.f.sessions.get(csId).livemode, true);
  assert.equal(t.f.sessions.get(csId).amount_total, 2500);
  const ts = Math.floor(new Date("2026-12-06T21:58:00Z").getTime() / 1000);
  const testEvt = JSON.stringify({ type: "checkout.session.completed", livemode: false, data: { object: { ...t.f.sessions.get(csId), payment_status: "paid" } } });
  assert.equal((await t.call("POST", "/stripe/webhook", { body: testEvt, headers: { "stripe-signature": t.f.sign("whsec_live", testEvt, ts) } })).status, 400, "test events refused in live mode");
  const evt = JSON.stringify({ type: "checkout.session.completed", livemode: true, data: { object: { ...t.f.sessions.get(csId), payment_status: "paid" } } });
  assert.equal((await t.call("POST", "/stripe/webhook", { body: evt, headers: { "stripe-signature": t.f.sign("whsec_live", evt, ts) } })).status, 200);
  const log = await t.call("GET", `/v1/log/${S}`, { token: "admin-tok" });
  assert.equal(log.data.entries.find((e) => e.hop === "pay").data.mode, "live");
  assert.equal((await t.call("GET", `/g/${gid}/done?cs=${csId}`)).status, 200);
  const h = await t.call("GET", "/v1/health", { token: "phoebus-tok" });
  assert.equal(h.data.payments, "live");
});

test("health check reports storage and log", async () => {
  const t = setup();
  const h = await t.call("GET", "/v1/health", { token: "phoebus-tok" });
  assert.equal(h.status, 200);
  assert.deepEqual(h.data, { storage: "up", log: "up", payments: "test", prices: "not set" });
});
