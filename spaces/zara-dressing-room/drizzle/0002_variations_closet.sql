CREATE TABLE variations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  base_id TEXT NOT NULL,
  title TEXT NOT NULL,
  spec TEXT NOT NULL,
  prompt TEXT NOT NULL,
  blob_key TEXT NOT NULL,
  favorite INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE look_flags (
  base_id TEXT PRIMARY KEY,
  flaw TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
DROP TABLE entries;
