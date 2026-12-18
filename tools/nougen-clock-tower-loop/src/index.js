// Clock Tower loop, Lane A Worker: upload/pull service, Shards-lite log API, paywalled gallery.
// Runs as a Worker (wrangler) or as Cloudflare Pages advanced mode (_worker.js directory).
import { S3 } from "./s3.js";
import { R2Binding, handleLink } from "./r2.js";
import { Store } from "./store.js";
import { canonical, verifyChain } from "./log.js";
import { createCheckout, retrieveCheckout, verifyWebhook, stripeMode, secretKey } from "./stripe.js";
import { uploadPage, uploadScript } from "./uploader.js";
import { gallery as galleryPage, message as messagePage, paid as paidPage } from "./pages.js";
import { json, HttpError, need, safeEqual, randomToken, sha256Hex, SESSION_RE, FILE_RE, SHA_RE } from "./util.js";

const KINDS = ["raw", "jpeg", "draft", "preview"];
const MiB = 1024 * 1024;
const num = (v, d) => (Number.isSafeInteger(Number(v)) && Number(v) > 0 ? Number(v) : d);

// Actor comes from which secret matched, never from the request body.
export function actorFor(req, env) {
  const m = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return null;
  let found = null;
  for (const [name, value] of Object.entries(env)) {
    if (typeof value !== "string" || !value) continue;
    let actor = null;
    if (name === "ADMIN_TOKEN") actor = { kind: "person", id: "dave" };
    else if (name.startsWith("DEVICE_TOKEN_")) actor = { kind: "device", id: name.slice(13).toLowerCase() };
    else if (name.startsWith("MACHINE_TOKEN_")) actor = { kind: "machine", id: name.slice(14).toLowerCase() };
    if (actor && safeEqual(m[1], value) && !found) found = actor;
  }
  return found;
}
const actorStr = (a) => `${a.kind}:${a.id}`;

function auth(req, env, kinds) {
  const a = actorFor(req, env);
  need(a, 401, "missing or unknown token");
  need(kinds.includes(a.kind), 403, "this token can't do that");
  return a;
}

async function body(req) {
  try { return await req.json(); } catch { throw new HttpError(400, "body must be JSON"); }
}

// Latest log facts about one object key in a session.
function facts(chain, key) {
  const forKey = chain.filter((e) => e.object.key === key);
  const upload = forKey.findLast((e) => e.hop === "upload");
  const decision = forKey.findLast((e) => e.hop === "authorize" || e.hop === "reject");
  const sourced = forKey.findLast((e) => e.hop === "edit" || e.hop === "upload");
  return { upload, decision, sourced, approved: decision?.hop === "authorize" };
}

async function galleryItems(store, g) {
  const chain = await store.chain(g.session);
  const items = chain.filter((e) => e.hop === "publish" && e.data.gallery_id === g.gallery_id)
    .filter((e) => facts(chain, e.object.key).approved)
    .sort((a, b) => a.data.item - b.data.item);
  return { chain, items };
}

async function manifest(items) {
  const list = items.map((e) => ({ key: e.object.key, sha256: e.object.sha256 }));
  return { list, sha256: await sha256Hex(canonical(list)) };
}

export function createApp(deps) {
  const now = deps.now ?? (() => new Date());
  // R2 binding when the Worker has one (no keys, no CORS); S3-compatible API otherwise (one-endpoint swap to S3).
  const storage = (env, req, store) => env.BUCKET
    ? new R2Binding(env, (env.PUBLIC_URL || new URL(req.url).origin).replace(/\/$/, ""), store, now)
    : new S3(env, deps.fetch, now);
  const iso = () => now().toISOString();

  async function openGallery(store, gid, token) {
    const g = await store.getGallery(gid);
    need(g && safeEqual(await sha256Hex(token ?? ""), g.token_hash), 404, "gallery not found");
    return g;
  }

  async function mintGrant(store, env, g, checkoutId, reissue) {
    const token = randomToken();
    const hours = num(env.GRANT_TTL_H, 168);
    await store.putGrant({
      grant_hash: await sha256Hex(token), gallery_id: g.gallery_id, checkout_id: checkoutId, reissue,
      expires_at: new Date(now().getTime() + hours * 3600e3).toISOString(), created_at: iso(),
    });
    return token;
  }

  // One code path for the webhook and the success-page check, idempotent per checkout.
  async function recordPayment(store, env, cs) {
    const row = await store.getCheckout(cs.id);
    if (!row || row.gallery_id !== cs.metadata?.gallery_id) return false;
    if (cs.payment_status !== "paid") return false;
    if (!(await store.settleCheckout(cs.id, "paid"))) return true; // already recorded
    const g = await store.getGallery(row.gallery_id);
    const { items } = await galleryItems(store, g);
    const m = await manifest(items);
    await store.appendLog({
      hop: "pay", session: g.session, at: cs.created ? new Date(cs.created * 1000).toISOString() : "unknown",
      object: { key: `gallery/${g.gallery_id}`, sha256: m.sha256, bytes: "unknown" },
      data: { gallery_id: g.gallery_id, checkout_id: cs.id, amount_cents: cs.amount_total ?? "unknown", currency: cs.currency ?? "unknown", mode: cs.livemode ? "live" : "test", items: m.list },
    }, { kind: "service", id: "stripe-webhook" }, iso());
    return true;
  }

  const routes = [
    ["GET", /^\/r2\/o$/, async (req, env, store) => handleLink(req, env, store, now)],
    ["PUT", /^\/r2\/o$/, async (req, env, store) => handleLink(req, env, store, now)],
    ["GET", /^\/up$/, async (req, env) => uploadPage(env)],
    ["GET", /^\/up\.js$/, async () => new Response(uploadScript, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" } })],
    // ---- Stage 3: upload (phone, or a machine uploading drafts/previews) ----
    ["POST", /^\/v1\/uploads$/, async (req, env, store) => {
      const actor = auth(req, env, ["device", "machine"]);
      const b = await body(req);
      need(SESSION_RE.test(b.session ?? ""), 400, "bad session");
      need(KINDS.includes(b.kind), 400, `kind must be one of ${KINDS.join(", ")}`);
      need(FILE_RE.test(b.filename ?? ""), 400, "bad filename");
      need(SHA_RE.test(b.sha256 ?? ""), 400, "sha256 must be 64 lowercase hex, computed at transfer");
      need(Number.isSafeInteger(b.bytes) && b.bytes > 0, 400, "bytes must be a positive integer");
      const key = `${b.kind}/${b.session}/${b.filename}`;
      const prior = facts(await store.chain(b.session), key).upload;
      if (prior) {
        need(prior.object.sha256 === b.sha256, 409, "this key already holds a different file; refusing substitution");
        return json({ already: true, key, entry_hash: prior.entry_hash });
      }
      const s3 = storage(env, req, store);
      const ttl = num(env.URL_TTL_S, 900);
      const partSize = Math.max(5 * MiB, num(env.PART_SIZE, 8 * MiB));
      const base = { session: b.session, object_key: key, sha256: b.sha256, bytes: b.bytes, part_size: partSize, actor: actorStr(actor), created_at: iso() };
      if (b.bytes <= partSize) {
        const upload_id = `single:${randomToken(12)}`;
        await store.putUpload({ ...base, upload_id, parts: 1 });
        return json({ upload_id, key, mode: "single", expires_s: ttl,
          url: await s3.presignPut(key, b.sha256, ttl), headers: { "x-amz-meta-sha256": b.sha256 } }, 201);
      }
      const parts = Math.ceil(b.bytes / partSize);
      const upload_id = await s3.createMultipart(key, b.sha256, b.content_type || "application/octet-stream");
      await store.putUpload({ ...base, upload_id, parts });
      const urls = [];
      for (let p = 1; p <= parts; p++) urls.push({ part: p, url: await s3.presignPart(key, upload_id, p, ttl) });
      return json({ upload_id, key, mode: "multipart", part_size: partSize, parts, expires_s: ttl, urls }, 201);
    }],

    // Resume: which parts landed, fresh URLs for the rest.
    ["GET", /^\/v1\/uploads\/(.+)$/, async (req, env, store, [, id]) => {
      const actor = auth(req, env, ["device", "machine"]);
      const u = await store.getUpload(decodeURIComponent(id));
      need(u && u.actor === actorStr(actor), 404, "upload not found");
      if (u.state !== "open" || u.upload_id.startsWith("single:")) return json({ upload_id: u.upload_id, state: u.state, mode: u.upload_id.startsWith("single:") ? "single" : "multipart" });
      const s3 = storage(env, req, store);
      const ttl = num(env.URL_TTL_S, 900);
      const done = await s3.listParts(u.object_key, u.upload_id);
      const have = new Set(done.map((p) => p.partNumber));
      const missing = [];
      for (let p = 1; p <= u.parts; p++) if (!have.has(p)) missing.push({ part: p, url: await s3.presignPart(u.object_key, u.upload_id, p, ttl) });
      return json({ upload_id: u.upload_id, state: u.state, mode: "multipart", part_size: u.part_size, parts: u.parts, done: [...have], missing });
    }],

    // Complete, then re-hash what storage holds. Only a matching hash is ever logged as an upload.
    ["POST", /^\/v1\/uploads\/(.+)\/complete$/, async (req, env, store, [, id]) => {
      const actor = auth(req, env, ["device", "machine"]);
      const u = await store.getUpload(decodeURIComponent(id));
      need(u && u.actor === actorStr(actor), 404, "upload not found");
      need(u.state === "open", 409, `upload is ${u.state}`);
      const s3 = storage(env, req, store);
      let parts = 1;
      if (!u.upload_id.startsWith("single:")) {
        const done = await s3.listParts(u.object_key, u.upload_id);
        need(done.length === u.parts && done.every((p, i) => p.partNumber === i + 1), 409,
          `parts missing: have ${done.map((p) => p.partNumber).join(",") || "none"} of ${u.parts}; resume with GET /v1/uploads/<id>`);
        await s3.completeMultipart(u.object_key, u.upload_id, done);
        parts = done.length;
      }
      const head = await s3.head(u.object_key);
      need(head, 409, "object not in storage yet");
      const got = await s3.hashObject(u.object_key);
      if (got !== u.sha256 || head.sha256 !== u.sha256 || head.bytes !== u.bytes) {
        await s3.delete(u.object_key);
        await store.setUploadState(u.upload_id, "failed");
        await store.appendLog({ hop: "fail", session: u.session, at: "unknown",
          object: { key: u.object_key, sha256: u.sha256, bytes: u.bytes },
          data: { stage: "upload", reason: got !== u.sha256 ? "sha256_mismatch" : head.sha256 !== u.sha256 ? "metadata_mismatch" : "size_mismatch",
            expected: u.sha256, got, upload_id: u.upload_id } }, { kind: "service", id: "upload-worker" }, iso());
        throw new HttpError(422, "stored bytes do not match the transfer hash; object deleted, re-upload from the phone");
      }
      await store.setUploadState(u.upload_id, "verified");
      const [kind, id2] = u.actor.split(":");
      const entry = await store.appendLog({ hop: "upload", session: u.session, at: iso(),
        object: { key: u.object_key, sha256: u.sha256, bytes: u.bytes },
        data: { upload_id: u.upload_id, parts, verified_sha256: got } }, { kind, id: id2 }, iso());
      return json({ ok: true, entry });
    }],

    // ---- Stage 4 pull: presigned GET for Phoebus/Blade, only for verified objects ----
    ["POST", /^\/v1\/pull$/, async (req, env, store) => {
      const actor = auth(req, env, ["machine"]);
      const b = await body(req);
      need(SESSION_RE.test(b.session ?? ""), 400, "bad session");
      const { upload } = facts(await store.chain(b.session), b.key);
      need(upload && upload.data.verified_sha256 === upload.object.sha256, 404, "no verified upload for that key");
      const ttl = num(env.URL_TTL_S, 900);
      const url = await storage(env, req, store).presignGet(b.key, ttl);
      await store.appendLog({ hop: "pull", session: b.session, at: iso(), object: upload.object, data: { expires_s: ttl } }, actor, iso());
      return json({ url, sha256: upload.object.sha256, bytes: upload.object.bytes, expires_s: ttl });
    }],

    // ---- Log API for hops the Worker doesn't witness itself ----
    ["POST", /^\/v1\/log$/, async (req, env, store) => {
      const actor = auth(req, env, ["device", "machine"]);
      const b = await body(req);
      const allowed = actor.kind === "device" ? ["transfer"] : ["edit", "fail", "revoke", "archive"];
      need(allowed.includes(b.hop), 403, `${actor.kind} tokens may log: ${allowed.join(", ")}`);
      return json({ entry: await store.appendLog(b, actor, iso()) }, 201);
    }],
    ["GET", /^\/v1\/log\/([A-Za-z0-9._-]{1,64})$/, async (req, env, store, [, session]) => {
      auth(req, env, ["machine", "person"]);
      const entries = await store.chain(session);
      return json({ entries, verify: await verifyChain(entries) });
    }],

    // ---- Dave's endpoints ----
    ["POST", /^\/v1\/admin\/authorize$/, async (req, env, store) => {
      const actor = auth(req, env, ["person"]);
      const b = await body(req);
      need(SESSION_RE.test(b.session ?? ""), 400, "bad session");
      need(["approve", "reject"].includes(b.decision), 400, "decision must be approve or reject");
      const f = facts(await store.chain(b.session), b.key);
      need(f.sourced, 404, "no edit or upload logged for that key");
      const editSrc = f.sourced.hop === "edit" ? f.sourced.data.source_sha256 : f.sourced.object.sha256;
      const entry = await store.appendLog({ hop: b.decision === "approve" ? "authorize" : "reject", session: b.session, at: b.at ?? iso(),
        object: f.sourced.object, data: { decision: b.decision, source_sha256: editSrc ?? "unknown", note: b.note ?? "unknown" } }, actor, iso());
      return json({ entry }, 201);
    }],
    ["POST", /^\/v1\/admin\/publish$/, async (req, env, store) => {
      const actor = auth(req, env, ["person"]);
      const b = await body(req);
      need(SESSION_RE.test(b.session ?? ""), 400, "bad session");
      need(Array.isArray(b.items) && b.items.length > 0 && b.items.length <= 100, 400, "items required");
      need(typeof b.client_ref === "string" && b.client_ref.length > 0 && b.client_ref.length <= 120, 400, "client_ref required (a name or session label, not an email)");
      const chain = await store.chain(b.session);
      const checked = b.items.map((it) => {
        const f = facts(chain, it.key), p = facts(chain, it.preview_key);
        need(f.approved, 409, `${it.key} is not authorized; no authorization, no publish`);
        need(p.upload, 409, `preview ${it.preview_key} has no verified upload`);
        return { f, p, it };
      });
      const gallery_id = randomToken(8), token = randomToken();
      await store.putGallery({ gallery_id, session: b.session, client_ref: b.client_ref, token_hash: await sha256Hex(token), created_at: iso() });
      for (const [i, { f, p }] of checked.entries())
        await store.appendLog({ hop: "publish", session: b.session, at: iso(), object: f.decision.object,
          data: { gallery_id, item: i + 1, preview_key: p.upload.object.key, preview_sha256: p.upload.object.sha256 } }, actor, iso());
      return json({ gallery_id, url: `${(env.PUBLIC_URL || new URL(req.url).origin).replace(/\/$/, "")}/g/${gallery_id}/${token}` }, 201);
    }],
    ["POST", /^\/v1\/admin\/redeliver$/, async (req, env, store) => {
      auth(req, env, ["person"]);
      const b = await body(req);
      const g = await store.getGallery(b.gallery_id ?? "");
      need(g, 404, "gallery not found");
      const pay = (await store.chain(g.session)).findLast((e) => e.hop === "pay" && e.data.gallery_id === g.gallery_id);
      need(pay, 409, "no payment in the log for this gallery; nothing to re-deliver");
      const token = await mintGrant(store, env, g, pay.data.checkout_id, true);
      return json({ url: `${(env.PUBLIC_URL || new URL(req.url).origin).replace(/\/$/, "")}/d/${token}`, from_entry: pay.entry_hash }, 201);
    }],
    ["GET", /^\/v1\/health$/, async (req, env, store) => {
      auth(req, env, ["machine", "person"]);
      const out = { storage: "down", log: "down", payments: (() => { try { secretKey(env); return stripeMode(env); } catch { return `${stripeMode(env)} not configured`; } })(), prices: env.PRICE_GALLERY_CENTS ? "set" : "not set" };
      try { await storage(env, req, store).head("health/probe"); out.storage = "up"; } catch {}
      try { await store.chain("health"); out.log = "up"; } catch {}
      return json(out, out.storage === "up" && out.log === "up" ? 200 : 503);
    }],

    // ---- Stages 6-7: gallery, checkout, delivery ----
    ["GET", /^\/g\/([0-9a-f]{16})\/([0-9a-f]{48})$/, async (req, env, store, [, gid, token]) => {
      const g = await openGallery(store, gid, token);
      const { chain, items } = await galleryItems(store, g);
      const paid = chain.some((e) => e.hop === "pay" && e.data.gallery_id === gid);
      const price = num(env.PRICE_GALLERY_CENTS, 0) ? { cents: num(env.PRICE_GALLERY_CENTS, 0), currency: env.PRICE_CURRENCY || "usd" } : null;
      return galleryPage({ gid, token, clientRef: g.client_ref, count: items.length, paid, price });
    }],
    ["GET", /^\/g\/([0-9a-f]{16})\/([0-9a-f]{48})\/p\/(\d{1,3})$/, async (req, env, store, [, gid, token, n]) => {
      const g = await openGallery(store, gid, token);
      const { items } = await galleryItems(store, g);
      const it = items.find((e) => e.data.item === Number(n));
      need(it, 404, "no such preview");
      return Response.redirect(await storage(env, req, store).presignGet(it.data.preview_key, 300), 302);
    }],
    ["POST", /^\/g\/([0-9a-f]{16})\/([0-9a-f]{48})\/checkout$/, async (req, env, store, [, gid, token]) => {
      const g = await openGallery(store, gid, token);
      const cents = num(env.PRICE_GALLERY_CENTS, 0);
      need(cents, 503, "prices are not set yet");
      const { items } = await galleryItems(store, g);
      need(items.length, 409, "nothing published in this gallery");
      const base = (env.PUBLIC_URL || new URL(req.url).origin).replace(/\/$/, "");
      const cs = await createCheckout({ env, fetchImpl: deps.fetch, galleryId: gid, amountCents: cents, currency: env.PRICE_CURRENCY || "usd",
        label: env.PRICE_LABEL || `Your Clock Tower portraits (${items.length})`,
        successUrl: `${base}/g/${gid}/done?cs={CHECKOUT_SESSION_ID}`, cancelUrl: `${base}/g/${gid}/cancelled`,
        idempotencyKey: `${gid}-${randomToken(6)}` });
      await store.putCheckout(cs.id, gid, iso());
      return Response.redirect(cs.url, 303);
    }],
    ["GET", /^\/g\/([0-9a-f]{16})\/cancelled$/, async () =>
      messagePage("Payment cancelled", "Nothing was charged. Open your gallery link again whenever you're ready.")],
    // Success page: never trusts the redirect. Paid only if the webhook (or Stripe itself) says so.
    ["GET", /^\/g\/([0-9a-f]{16})\/done$/, async (req, env, store, [, gid]) => {
      const csId = new URL(req.url).searchParams.get("cs") ?? "";
      const row = await store.getCheckout(csId);
      need(row && row.gallery_id === gid, 404, "checkout not found");
      if (row.status === "open") await recordPayment(store, env, await retrieveCheckout({ env, fetchImpl: deps.fetch, id: csId }));
      const fresh = await store.getCheckout(csId);
      if (fresh.status !== "paid") return messagePage("Payment not confirmed yet", "If you just paid, refresh this page in a minute. No download is issued until payment clears.", 202);
      const g = await store.getGallery(gid);
      const { items } = await galleryItems(store, g);
      const grant = await mintGrant(store, env, g, csId, false);
      return paidPage({ grant, count: items.length });
    }],
    ["GET", /^\/d\/([0-9a-f]{48})$/, async (req, env, store, [, grant]) => {
      const gr = await store.getGrant(await sha256Hex(grant));
      need(gr && gr.expires_at > iso(), 404, "link expired; ask for a fresh one");
      const { items } = await galleryItems(store, await store.getGallery(gr.gallery_id));
      return paidPage({ grant, count: items.length });
    }],
    ["GET", /^\/d\/([0-9a-f]{48})\/(\d{1,3})$/, async (req, env, store, [, grant, n]) => {
      const gh = await sha256Hex(grant);
      const gr = await store.getGrant(gh);
      need(gr && gr.expires_at > iso(), 404, "link expired; ask for a fresh one");
      const g = await store.getGallery(gr.gallery_id);
      const { chain, items } = await galleryItems(store, g);
      need(chain.some((e) => e.hop === "pay" && e.data.gallery_id === g.gallery_id), 402, "no payment on record");
      const it = items.find((e) => e.data.item === Number(n));
      need(it, 404, "no such photo");
      const name = it.object.key.split("/").pop();
      const url = await storage(env, req, store).presignGet(it.object.key, 300, { "response-content-disposition": `attachment; filename="${name}"` });
      await store.appendLog({ hop: "deliver", session: g.session, at: iso(), object: it.object,
        data: { gallery_id: g.gallery_id, grant: gh.slice(0, 12), reissue: gr.reissue ? "yes" : "no" } }, { kind: "client", id: g.client_ref }, iso());
      return Response.redirect(url, 302);
    }],
    ["POST", /^\/stripe\/webhook$/, async (req, env, store) => {
      const payload = await req.text();
      const event = await verifyWebhook({ env, payload, header: req.headers.get("stripe-signature"), nowMs: now().getTime() });
      const cs = event.data?.object ?? {};
      if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) await recordPayment(store, env, cs);
      else if (["checkout.session.expired", "checkout.session.async_payment_failed"].includes(event.type)) await store.settleCheckout(cs.id, "failed");
      return json({ received: true });
    }],
  ];

  return async function handle(req, env) {
    try {
      const path = new URL(req.url).pathname;
      for (const [method, re, fn] of routes) {
        const m = re.exec(path);
        if (m && req.method === method) return await fn(req, env, new Store(env.DB), m);
      }
      return json({ error: "not found" }, 404);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "internal error" }, 500);
    }
  };
}

export default {
  fetch(req, env) {
    return createApp({ fetch: (...a) => fetch(...a) })(req, env);
  },
};
