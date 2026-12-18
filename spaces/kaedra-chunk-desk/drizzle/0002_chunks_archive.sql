DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE chunks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  edition TEXT NOT NULL,
  air_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'staged',
  hook TEXT NOT NULL DEFAULT '',
  script TEXT NOT NULL DEFAULT '',
  sources_json TEXT NOT NULL DEFAULT '[]',
  broll_json TEXT NOT NULL DEFAULT '[]',
  audio_asset_key TEXT,
  audio_blob_key TEXT,
  duration_sec REAL,
  wpm REAL,
  filed_label TEXT,
  note TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
