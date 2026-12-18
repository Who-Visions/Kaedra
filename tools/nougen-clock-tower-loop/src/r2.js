// R2 through the Worker's own binding (env.BUCKET): no R2 API keys, no account id, no bucket CORS.
// Same interface as S3 in s3.js. "Presigned" URLs here are short-lived HMAC links back to this Worker
// (/r2/o), signed with a key derived from ADMIN_TOKEN, so no extra secret is needed.
import { hex, hmac, sha256Hex, safeEqual, HttpError } from "./util.js";

const SIGN_FIELDS = ["op", "k", "u", "n", "sha", "exp", "disp"];

async function signKey(env) {
  if (!env.ADMIN_TOKEN) throw new HttpError(503, "ADMIN_TOKEN not set");
  return hmac(env.ADMIN_TOKEN, "clock-tower r2 link key v1");
}
async function sign(env, params) {
  return hex(await hmac(await signKey(env), SIGN_FIELDS.map((f) => `${f}=${params[f] ?? ""}`).join("\n")));
}

export class R2Binding {
  constructor(env, origin, store, now = () => new Date()) {
    this.env = env; this.b = env.BUCKET; this.origin = origin; this.store = store; this.now = now;
  }
  async link(params, ttl) {
    const p = { ...params, exp: String(Math.floor(this.now().getTime() / 1000) + ttl) };
    p.sig = await sign(this.env, p);
    return `${this.origin}/r2/o?${new URLSearchParams(p)}`;
  }
  presignPut(key, sha256, ttl) { return this.link({ op: "put", k: key, sha: sha256 }, ttl); }
  presignPart(key, uploadId, n, ttl) { return this.link({ op: "part", k: key, u: uploadId, n: String(n) }, ttl); }
  presignGet(key, ttl, query = {}) {
    return this.link({ op: "get", k: key, ...(query["response-content-disposition"] ? { disp: query["response-content-disposition"] } : {}) }, ttl);
  }
  async createMultipart(key, sha256, contentType) {
    const mp = await this.b.createMultipartUpload(key, { customMetadata: { sha256 }, httpMetadata: { contentType } });
    return mp.uploadId;
  }
  async listParts(key, uploadId) {
    const { results } = await this.store.q("SELECT part AS partNumber, etag, size FROM upload_parts WHERE upload_id = ? ORDER BY part", uploadId).all();
    return results;
  }
  async completeMultipart(key, uploadId, parts) {
    await this.b.resumeMultipartUpload(key, uploadId).complete(parts.map((p) => ({ partNumber: p.partNumber, etag: p.etag })));
  }
  async abortMultipart(key, uploadId) { await this.b.resumeMultipartUpload(key, uploadId).abort(); }
  async delete(key) { await this.b.delete(key); }
  async head(key) {
    const o = await this.b.head(key);
    return o ? { bytes: o.size, sha256: o.customMetadata?.sha256 ?? null } : null;
  }
  async hashObject(key) {
    const o = await this.b.get(key);
    if (!o) throw new HttpError(409, "object not in storage");
    if (typeof crypto.DigestStream === "function") {
      const ds = new crypto.DigestStream("SHA-256");
      await o.body.pipeTo(ds);
      return hex(await ds.digest);
    }
    return sha256Hex(new Uint8Array(await o.arrayBuffer()));
  }
}

// GET/PUT /r2/o: the signed link endpoint. The link is the credential, like an S3 presigned URL.
export async function handleLink(req, env, store, now) {
  const q = Object.fromEntries(new URL(req.url).searchParams);
  const expected = await sign(env, q);
  if (!q.sig || !safeEqual(q.sig, expected)) throw new HttpError(403, "bad link");
  if (Number(q.exp) < now().getTime() / 1000) throw new HttpError(403, "link expired");
  const b = env.BUCKET;
  if (req.method === "GET" && q.op === "get") {
    const o = await b.get(q.k);
    if (!o) throw new HttpError(404, "not found");
    const h = new Headers({ "content-length": String(o.size), "cache-control": "private, no-store" });
    if (o.httpMetadata?.contentType) h.set("content-type", o.httpMetadata.contentType);
    if (q.disp) h.set("content-disposition", q.disp);
    return new Response(o.body, { headers: h });
  }
  if (req.method === "PUT" && q.op === "put") {
    if (req.headers.get("x-amz-meta-sha256") !== q.sha) throw new HttpError(400, "sha256 header must match the link");
    await b.put(q.k, req.body, { customMetadata: { sha256: q.sha }, httpMetadata: { contentType: req.headers.get("content-type") || "application/octet-stream" } });
    return new Response(null, { status: 200 });
  }
  if (req.method === "PUT" && q.op === "part") {
    const n = Number(q.n);
    const part = await b.resumeMultipartUpload(q.k, q.u).uploadPart(n, req.body);
    await store.q("INSERT OR REPLACE INTO upload_parts (upload_id, part, etag, size) VALUES (?,?,?,?)",
      q.u, n, part.etag, Number(req.headers.get("content-length") ?? 0)).run();
    return new Response(null, { status: 200, headers: { etag: part.etag } });
  }
  throw new HttpError(405, "method not allowed for this link");
}
