// Shards-lite append-only log, schema v1. See ../log-schema.md.
import { sha256Hex, SESSION_RE, SHA_RE, HttpError } from "./util.js";

export const SCHEMA_VERSION = 1;
export const HOPS = ["transfer", "upload", "fail", "pull", "edit", "authorize", "reject",
  "publish", "pay", "deliver", "revoke", "archive"];
export const ACTOR_KINDS = ["device", "machine", "person", "client", "service"];
export const UNKNOWN = "unknown";

// Canonical JSON: sorted keys, no whitespace, integers only.
export function canonical(v) {
  if (v === null || typeof v === "boolean" || typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) throw new HttpError(400, "log values must be integers or strings");
    return String(v);
  }
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (typeof v === "object") {
    const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
  }
  throw new HttpError(400, "unsupported value in log entry");
}

export async function entryHash(entry) {
  const { entry_hash, ...rest } = entry;
  return sha256Hex(canonical(rest));
}

// Replace null/undefined/"" with "unknown" so a missing value is never silent or invented.
export function markUnknown(v) {
  if (v === null || v === undefined || v === "") return UNKNOWN;
  if (Array.isArray(v)) return v.map(markUnknown);
  if (typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, markUnknown(x)]));
  return v;
}

export function validateHop(body) {
  if (!body || typeof body !== "object") throw new HttpError(400, "body must be an object");
  if (!HOPS.includes(body.hop)) throw new HttpError(400, `hop must be one of ${HOPS.join(", ")}`);
  if (!SESSION_RE.test(body.session ?? "")) throw new HttpError(400, "bad session");
  const o = body.object;
  if (!o || typeof o.key !== "string" || !SHA_RE.test(o.sha256 ?? ""))
    throw new HttpError(400, "object.key and object.sha256 (64 lowercase hex) are required");
  if (o.bytes !== undefined && o.bytes !== UNKNOWN && !Number.isSafeInteger(o.bytes))
    throw new HttpError(400, "object.bytes must be an integer or \"unknown\"");
  if (body.data !== undefined && (typeof body.data !== "object" || Array.isArray(body.data)))
    throw new HttpError(400, "data must be an object");
}

export function validateActor(actor) {
  if (!actor || !ACTOR_KINDS.includes(actor.kind) || typeof actor.id !== "string" || !actor.id)
    throw new HttpError(500, "actor missing");
}

// Build the stored entry from a client hop body plus the chain tail.
export async function buildEntry({ body, actor, tail, ts }) {
  validateHop(body);
  validateActor(actor);
  const entry = {
    v: SCHEMA_VERSION,
    chain: `session/${body.session}`,
    seq: tail ? tail.seq + 1 : 1,
    prev: tail ? tail.entry_hash : "genesis",
    ts,
    at: markUnknown(body.at),
    hop: body.hop,
    session: body.session,
    actor: { kind: actor.kind, id: actor.id },
    object: markUnknown({ key: body.object.key, sha256: body.object.sha256, bytes: body.object.bytes }),
    data: markUnknown(body.data ?? {}),
  };
  canonical(entry); // throws on floats
  entry.entry_hash = await entryHash(entry);
  return entry;
}

// Verify a whole chain: seq order, prev links, hashes. Returns { ok, problems }.
export async function verifyChain(entries) {
  const problems = [];
  let prev = "genesis";
  for (const [i, e] of entries.entries()) {
    if (e.seq !== i + 1) problems.push(`seq ${e.seq} at position ${i + 1}`);
    if (e.prev !== prev) problems.push(`seq ${e.seq}: prev link broken`);
    if ((await entryHash(e)) !== e.entry_hash) problems.push(`seq ${e.seq}: hash mismatch`);
    prev = e.entry_hash;
  }
  return { ok: problems.length === 0, problems };
}
