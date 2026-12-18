CREATE TABLE wire_articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  why TEXT NOT NULL,
  source_name TEXT NOT NULL,
  published_date TEXT NOT NULL,
  url TEXT NOT NULL,
  fit TEXT NOT NULL DEFAULT 'backup',
  category TEXT NOT NULL DEFAULT 'AI',
  flag TEXT,
  selection_status TEXT NOT NULL DEFAULT 'none',
  selection_comment TEXT,
  selected_at INTEGER,
  linked_chunk_slug TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX wire_articles_fit_idx ON wire_articles (fit, published_date);
