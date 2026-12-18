CREATE TABLE chunk_decisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chunk_slug TEXT NOT NULL,
  decision TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX chunk_decisions_slug_idx ON chunk_decisions (chunk_slug, id);
--> statement-breakpoint
CREATE TABLE chunk_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chunk_slug TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'Dave',
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX chunk_comments_slug_idx ON chunk_comments (chunk_slug, id);
