// S3-compatible client with SigV4 (R2 and S3 share it: swap S3_ENDPOINT + S3_REGION only).
import { hex, hmac, sha256Hex, HttpError } from "./util.js";

const enc3986 = (s) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
const encPath = (p) => p.split("/").map(enc3986).join("/");
const amzDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

async function signingKey(secret, date, region) {
  let k = await hmac("AWS4" + secret, date);
  for (const part of [region, "s3", "aws4_request"]) k = await hmac(k, part);
  return k;
}

function canonicalQuery(params) {
  return Object.entries(params)
    .map(([k, v]) => [enc3986(k), enc3986(String(v))])
    .sort(([a, x], [b, y]) => (a < b ? -1 : a > b ? 1 : x < y ? -1 : x > y ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`).join("&");
}

async function signature({ method, url, query, headers, payloadHash, creds, now }) {
  const date = amzDate(now), day = date.slice(0, 8);
  const scope = `${day}/${creds.region}/s3/aws4_request`;
  const names = Object.keys(headers).map((h) => h.toLowerCase()).sort();
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim()]));
  const canonReq = [method, encPath(url.pathname), canonicalQuery(query),
    names.map((n) => `${n}:${lower[n]}\n`).join(""), names.join(";"), payloadHash].join("\n");
  const sts = ["AWS4-HMAC-SHA256", date, scope, await sha256Hex(canonReq)].join("\n");
  const sig = hex(await hmac(await signingKey(creds.secretAccessKey, day, creds.region), sts));
  return { sig, scope, date, signedHeaders: names.join(";") };
}

// Presigned URL. extraHeaders are signed and must be sent by the caller exactly.
export async function presign({ method, url, expires, query = {}, extraHeaders = {}, creds, now = new Date() }) {
  const u = new URL(url);
  const headers = { host: u.host, ...extraHeaders };
  const date = amzDate(now);
  const q = {
    ...query,
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${creds.accessKeyId}/${date.slice(0, 8)}/${creds.region}/s3/aws4_request`,
    "X-Amz-Date": date,
    "X-Amz-Expires": String(expires),
    "X-Amz-SignedHeaders": Object.keys(headers).map((h) => h.toLowerCase()).sort().join(";"),
  };
  const { sig } = await signature({ method, url: u, query: q, headers, payloadHash: "UNSIGNED-PAYLOAD", creds, now });
  return `${u.origin}${encPath(u.pathname)}?${canonicalQuery(q)}&X-Amz-Signature=${sig}`;
}

// Header-signed request (server-side calls from the Worker).
export async function signedFetch({ method, url, query = {}, headers = {}, body, creds, fetchImpl, now = new Date() }) {
  const u = new URL(url);
  const payloadHash = body ? await sha256Hex(body) : await sha256Hex("");
  const h = { host: u.host, "x-amz-date": amzDate(now), "x-amz-content-sha256": payloadHash, ...headers };
  const { sig, scope, signedHeaders } = await signature({ method, url: u, query, headers: h, payloadHash, creds, now });
  h.authorization = `AWS4-HMAC-SHA256 Credential=${creds.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}`;
  delete h.host;
  const qs = canonicalQuery(query);
  return fetchImpl(`${u.origin}${encPath(u.pathname)}${qs ? "?" + qs : ""}`, { method, headers: h, body });
}

const tag = (xml, name) => [...xml.matchAll(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "g"))].map((m) => m[1]);
const xmlEsc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const xmlUnesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export class S3 {
  constructor(env, fetchImpl, now = () => new Date()) {
    for (const k of ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"])
      if (!env[k]) throw new HttpError(503, `storage not configured (${k})`);
    this.base = `${env.S3_ENDPOINT.replace(/\/$/, "")}/${env.S3_BUCKET}`;
    this.creds = { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY, region: env.S3_REGION || "auto" };
    this.fetch = fetchImpl;
    this.now = now;
  }
  url(key) { return `${this.base}/${key}`; }
  async call(method, key, opts = {}) {
    const res = await signedFetch({ method, url: this.url(key), creds: this.creds, fetchImpl: this.fetch, now: this.now(), ...opts });
    if (!res.ok && !(opts.allow404 && res.status === 404))
      throw new HttpError(502, `storage ${method} ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return res;
  }
  presignPut(key, sha256, expires) {
    return presign({ method: "PUT", url: this.url(key), expires, extraHeaders: { "x-amz-meta-sha256": sha256 }, creds: this.creds, now: this.now() });
  }
  presignPart(key, uploadId, partNumber, expires) {
    return presign({ method: "PUT", url: this.url(key), expires, query: { partNumber, uploadId }, creds: this.creds, now: this.now() });
  }
  presignGet(key, expires, query = {}) {
    return presign({ method: "GET", url: this.url(key), expires, query, creds: this.creds, now: this.now() });
  }
  async createMultipart(key, sha256, contentType) {
    const res = await this.call("POST", key, { query: { uploads: "" }, headers: { "x-amz-meta-sha256": sha256, "content-type": contentType } });
    const id = tag(await res.text(), "UploadId")[0];
    if (!id) throw new HttpError(502, "storage returned no UploadId");
    return xmlUnesc(id);
  }
  async listParts(key, uploadId) {
    const parts = [];
    let marker = 0;
    for (let page = 0; page < 20; page++) {
      const res = await this.call("GET", key, { query: { uploadId, "part-number-marker": marker } });
      const xml = await res.text();
      for (const p of tag(xml, "Part"))
        parts.push({ partNumber: Number(tag(p, "PartNumber")[0]), etag: xmlUnesc(tag(p, "ETag")[0] ?? ""), size: Number(tag(p, "Size")[0]) });
      if (tag(xml, "IsTruncated")[0] !== "true") break;
      marker = Number(tag(xml, "NextPartNumberMarker")[0]);
    }
    return parts.sort((a, b) => a.partNumber - b.partNumber);
  }
  async completeMultipart(key, uploadId, parts) {
    const body = "<CompleteMultipartUpload>" + parts.map((p) =>
      `<Part><PartNumber>${p.partNumber}</PartNumber><ETag>${xmlEsc(p.etag)}</ETag></Part>`).join("") + "</CompleteMultipartUpload>";
    const res = await this.call("POST", key, { query: { uploadId }, body });
    const xml = await res.text();
    if (xml.includes("<Error>")) throw new HttpError(502, "storage complete failed");
  }
  abortMultipart(key, uploadId) { return this.call("DELETE", key, { query: { uploadId }, allow404: true }); }
  delete(key) { return this.call("DELETE", key, { allow404: true }); }
  async head(key) {
    const res = await this.call("HEAD", key, { allow404: true });
    if (res.status === 404) return null;
    return { bytes: Number(res.headers.get("content-length")), sha256: res.headers.get("x-amz-meta-sha256") };
  }
  // Re-hash the stored bytes. DigestStream on Workers keeps memory flat; Node buffers.
  async hashObject(key) {
    const res = await this.call("GET", key);
    if (typeof crypto.DigestStream === "function") {
      const ds = new crypto.DigestStream("SHA-256");
      await res.body.pipeTo(ds);
      return hex(await ds.digest);
    }
    return sha256Hex(new Uint8Array(await res.arrayBuffer()));
  }
}
