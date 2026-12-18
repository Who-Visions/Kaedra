-- Clock Tower loop, Lane A. Apply before the first code deploy (migrations first, then code).
CREATE TABLE IF NOT EXISTS log_entries (
  chain TEXT NOT NULL,
  seq INTEGER NOT NULL,
  session TEXT NOT NULL,
  hop TEXT NOT NULL,
  object_key TEXT NOT NULL,
  ts TEXT NOT NULL,
  entry_hash TEXT NOT NULL UNIQUE,
  body TEXT NOT NULL,            -- canonical JSON of the full entry
  PRIMARY KEY (chain, seq)
);
CREATE INDEX IF NOT EXISTS log_session ON log_entries (session, seq);
CREATE TRIGGER IF NOT EXISTS log_no_update BEFORE UPDATE ON log_entries
  BEGIN SELECT RAISE(ABORT, 'log is append-only'); END;
CREATE TRIGGER IF NOT EXISTS log_no_delete BEFORE DELETE ON log_entries
  BEGIN SELECT RAISE(ABORT, 'log is append-only'); END;

CREATE TABLE IF NOT EXISTS uploads (
  upload_id TEXT PRIMARY KEY,     -- storage multipart id, or "single:<key>"
  session TEXT NOT NULL,
  object_key TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  part_size INTEGER NOT NULL,
  parts INTEGER NOT NULL,
  state TEXT NOT NULL,            -- open | verified | failed
  actor TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS galleries (
  gallery_id TEXT PRIMARY KEY,
  session TEXT NOT NULL,
  client_ref TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS checkouts (
  checkout_id TEXT PRIMARY KEY,
  gallery_id TEXT NOT NULL,
  status TEXT NOT NULL,           -- open | paid | failed
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS grants (
  grant_hash TEXT PRIMARY KEY,
  gallery_id TEXT NOT NULL,
  checkout_id TEXT NOT NULL,
  reissue INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
