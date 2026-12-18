// D1-backed store. The log table is append-only (triggers); the rest is working state.
import { buildEntry, canonical } from "./log.js";
import { HttpError } from "./util.js";

export class Store {
  constructor(db) {
    if (!db) throw new HttpError(503, "database not configured (DB binding)");
    this.db = db;
  }
  q(sql, ...args) { return this.db.prepare(sql).bind(...args); }

  // Optimistic append: PK (chain, seq) rejects a racing writer, so re-read the tail and retry.
  async appendLog(body, actor, ts) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const tailRow = await this.q("SELECT body FROM log_entries WHERE chain = ? ORDER BY seq DESC LIMIT 1", `session/${body.session}`).first();
      const entry = await buildEntry({ body, actor, ts, tail: tailRow ? JSON.parse(tailRow.body) : null });
      try {
        await this.q("INSERT INTO log_entries (chain, seq, session, hop, object_key, ts, entry_hash, body) VALUES (?,?,?,?,?,?,?,?)",
          entry.chain, entry.seq, entry.session, entry.hop, entry.object.key, entry.ts, entry.entry_hash, canonical(entry)).run();
        return entry;
      } catch (e) {
        if (!/UNIQUE|PRIMARY|constraint/i.test(String(e?.message))) throw e;
      }
    }
    throw new HttpError(503, "log busy, retry");
  }
  async chain(session) {
    const { results } = await this.q("SELECT body FROM log_entries WHERE session = ? ORDER BY seq", session).all();
    return results.map((r) => JSON.parse(r.body));
  }

  putUpload(u) {
    return this.q("INSERT INTO uploads (upload_id, session, object_key, sha256, bytes, part_size, parts, state, actor, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
      u.upload_id, u.session, u.object_key, u.sha256, u.bytes, u.part_size, u.parts, "open", u.actor, u.created_at).run();
  }
  getUpload(id) { return this.q("SELECT * FROM uploads WHERE upload_id = ?", id).first(); }
  setUploadState(id, state) { return this.q("UPDATE uploads SET state = ? WHERE upload_id = ?", state, id).run(); }

  putGallery(g) {
    return this.q("INSERT INTO galleries (gallery_id, session, client_ref, token_hash, created_at) VALUES (?,?,?,?,?)",
      g.gallery_id, g.session, g.client_ref, g.token_hash, g.created_at).run();
  }
  getGallery(id) { return this.q("SELECT * FROM galleries WHERE gallery_id = ?", id).first(); }

  putCheckout(id, galleryId, ts) {
    return this.q("INSERT INTO checkouts (checkout_id, gallery_id, status, created_at) VALUES (?,?,?,?)", id, galleryId, "open", ts).run();
  }
  getCheckout(id) { return this.q("SELECT * FROM checkouts WHERE checkout_id = ?", id).first(); }
  // Returns true only for the caller that moved it from open, so a webhook replay logs nothing twice.
  async settleCheckout(id, status) {
    const r = await this.q("UPDATE checkouts SET status = ? WHERE checkout_id = ? AND status = 'open'", status, id).run();
    return (r.meta?.changes ?? 0) === 1;
  }

  putGrant(g) {
    return this.q("INSERT INTO grants (grant_hash, gallery_id, checkout_id, reissue, expires_at, created_at) VALUES (?,?,?,?,?,?)",
      g.grant_hash, g.gallery_id, g.checkout_id, g.reissue ? 1 : 0, g.expires_at, g.created_at).run();
  }
  getGrant(hash) { return this.q("SELECT * FROM grants WHERE grant_hash = ?", hash).first(); }
}
