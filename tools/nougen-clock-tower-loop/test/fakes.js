// In-memory S3 (multipart included) and Stripe, behind one fetch(). Signatures are checked
// for presence only; SigV4 correctness is proven by the AWS reference vector in s3.test.js.
import { createHash, createHmac } from "node:crypto";

export function fakes() {
  const objects = new Map(), uploads = new Map(), sessions = new Map();
  let n = 0;
  const xml = (s, status = 200) => new Response(s, { status, headers: { "content-type": "application/xml" } });
  const bytesOf = async (b) => (b == null ? new Uint8Array() : typeof b === "string" ? new TextEncoder().encode(b) : new Uint8Array(b instanceof ArrayBuffer ? b : await new Response(b).arrayBuffer()));

  async function s3(u, init) {
    const method = init.method ?? "GET", q = u.searchParams, h = new Headers(init.headers);
    if (!q.get("X-Amz-Signature") && !h.get("authorization")) return xml("<Error>unsigned</Error>", 403);
    const key = decodeURIComponent(u.pathname.split("/").slice(2).join("/"));
    if (method === "POST" && q.has("uploads")) {
      const id = `up${++n}`;
      uploads.set(id, { key, meta: h.get("x-amz-meta-sha256"), parts: new Map() });
      return xml(`<InitiateMultipartUploadResult><UploadId>${id}</UploadId></InitiateMultipartUploadResult>`);
    }
    if (method === "PUT" && q.get("uploadId")) {
      const up = uploads.get(q.get("uploadId")); if (!up) return xml("<Error/>", 404);
      const data = await bytesOf(init.body);
      const etag = `"${createHash("md5").update(data).digest("hex")}"`;
      up.parts.set(Number(q.get("partNumber")), { data, etag });
      return new Response(null, { status: 200, headers: { etag } });
    }
    if (method === "GET" && q.get("uploadId")) {
      const up = uploads.get(q.get("uploadId")); if (!up) return xml("<Error/>", 404);
      const parts = [...up.parts].sort(([a], [b]) => a - b).map(([pn, p]) =>
        `<Part><PartNumber>${pn}</PartNumber><ETag>&quot;${p.etag.slice(1, -1)}&quot;</ETag><Size>${p.data.length}</Size></Part>`).join("");
      return xml(`<ListPartsResult><IsTruncated>false</IsTruncated>${parts}</ListPartsResult>`);
    }
    if (method === "POST" && q.get("uploadId")) {
      const up = uploads.get(q.get("uploadId"));
      const body = new TextDecoder().decode(await bytesOf(init.body));
      const order = [...body.matchAll(/<PartNumber>(\d+)<\/PartNumber><ETag>([^<]+)<\/ETag>/g)];
      const chunks = order.map(([, pn, et]) => { const p = up.parts.get(Number(pn)); if (!p || p.etag !== et) throw new Error("bad part"); return p.data; });
      objects.set(key, { data: Buffer.concat(chunks), meta: up.meta });
      uploads.delete(q.get("uploadId"));
      return xml("<CompleteMultipartUploadResult/>");
    }
    if (method === "PUT") { objects.set(key, { data: Buffer.from(await bytesOf(init.body)), meta: h.get("x-amz-meta-sha256") }); return new Response(null, { status: 200 }); }
    const o = objects.get(key);
    if (method === "DELETE") { objects.delete(key); return new Response(null, { status: 204 }); }
    if (!o) return new Response(method === "HEAD" ? null : "<Error>NoSuchKey</Error>", { status: 404 });
    const headers = { "content-length": String(o.data.length), "x-amz-meta-sha256": o.meta ?? "" };
    return new Response(method === "HEAD" ? null : o.data, { status: 200, headers });
  }

  async function stripe(u, init) {
    const h = new Headers(init.headers);
    const auth = h.get("authorization") ?? "";
    if (!/^Bearer sk_(test|live)_/.test(auth)) return Response.json({ error: { message: "bad key" } }, { status: 401 });
    if (init.method === "POST" && u.pathname === "/v1/checkout/sessions") {
      const f = new URLSearchParams(init.body);
      const id = `cs_test_${++n}`;
      const s = { id, object: "checkout.session", livemode: auth.startsWith("Bearer sk_live_"), url: `https://checkout.stripe.com/c/pay/${id}`, payment_status: "unpaid",
        amount_total: Number(f.get("line_items[0][price_data][unit_amount]")), currency: f.get("line_items[0][price_data][currency]"),
        metadata: { gallery_id: f.get("metadata[gallery_id]") }, created: 1796300000, success_url: f.get("success_url") };
      sessions.set(id, s);
      return Response.json(s);
    }
    const id = u.pathname.split("/").pop();
    return sessions.has(id) ? Response.json(sessions.get(id)) : Response.json({ error: { message: "no such" } }, { status: 404 });
  }

  const fetch = async (url, init = {}) => {
    const u = new URL(url);
    if (u.host === "api.stripe.com") return stripe(u, init);
    if (u.host === "acct.r2.test") return s3(u, init);
    throw new Error(`unexpected fetch ${u.host}`);
  };
  // In-memory stand-in for the Worker's R2 binding (env.BUCKET).
  const bucket = {
    async put(key, body, opts = {}) { objects.set(key, { data: Buffer.from(await bytesOf(body)), meta: opts.customMetadata?.sha256 ?? null }); },
    async head(key) { const o = objects.get(key); return o ? { size: o.data.length, customMetadata: { sha256: o.meta } } : null; },
    async get(key) { const o = objects.get(key); return o ? { size: o.data.length, body: new Response(o.data).body, httpMetadata: {}, arrayBuffer: async () => o.data } : null; },
    async delete(key) { objects.delete(key); },
    async createMultipartUpload(key, opts = {}) { const id = `bup${++n}`; uploads.set(id, { key, meta: opts.customMetadata?.sha256, parts: new Map() }); return { uploadId: id }; },
    resumeMultipartUpload(key, id) {
      return {
        async uploadPart(pn, body) { const data = await bytesOf(body); const etag = createHash("md5").update(data).digest("hex"); uploads.get(id).parts.set(pn, { data, etag }); return { partNumber: pn, etag }; },
        async complete(parts) { const up = uploads.get(id); objects.set(key, { data: Buffer.concat(parts.map((p) => { const x = up.parts.get(p.partNumber); if (!x || x.etag !== p.etag) throw new Error("bad part"); return x.data; })), meta: up.meta }); uploads.delete(id); },
        async abort() { uploads.delete(id); },
      };
    },
  };
  const sign = (secret, payload, t) => `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex")}`;
  return { fetch, objects, uploads, sessions, sign, bucket };
}
