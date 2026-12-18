-- Migration 001: initial fashion-trends schema (v1).
-- Applied by trends.py migrate(). Each migration runs in one transaction and
-- records itself in schema_meta so re-runs are no-ops.

CREATE TABLE IF NOT EXISTS schema_meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trends (
    id               TEXT PRIMARY KEY,
    schema_version   INTEGER NOT NULL DEFAULT 1,
    garment_type     TEXT NOT NULL,
    silhouette       TEXT,
    color            TEXT,
    fabric           TEXT,
    brand_designer   TEXT,
    source           TEXT NOT NULL,
    source_url       TEXT,
    source_title     TEXT,
    first_seen       TEXT NOT NULL,
    last_seen        TEXT NOT NULL,
    mention_count    INTEGER NOT NULL DEFAULT 1,
    growth_pct       REAL,
    source_weight    REAL NOT NULL DEFAULT 1.0,
    hot_score        REAL NOT NULL DEFAULT 0.0,
    verdict          TEXT NOT NULL DEFAULT 'cool',
    region           TEXT,
    season           TEXT,
    raw_json         TEXT,
    created_at       TEXT NOT NULL,
    updated_at       TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_trends_verdict    ON trends (verdict);
CREATE INDEX IF NOT EXISTS idx_trends_last_seen  ON trends (last_seen);
CREATE INDEX IF NOT EXISTS idx_trends_garment    ON trends (garment_type);
CREATE INDEX IF NOT EXISTS idx_trends_hot_score  ON trends (hot_score DESC);

-- FTS5 over the searchable trend fields. External-content table keyed to
-- trends.rowid, kept in sync by triggers below (NouGenShards style).
CREATE VIRTUAL TABLE IF NOT EXISTS trends_fts USING fts5(
    garment_type, silhouette, color, fabric, brand_designer, source_title,
    content='trends', content_rowid='rowid'
);

CREATE TRIGGER IF NOT EXISTS trends_ai AFTER INSERT ON trends BEGIN
    INSERT INTO trends_fts(rowid, garment_type, silhouette, color, fabric,
        brand_designer, source_title)
    VALUES (new.rowid, new.garment_type, new.silhouette, new.color,
        new.fabric, new.brand_designer, new.source_title);
END;

CREATE TRIGGER IF NOT EXISTS trends_ad AFTER DELETE ON trends BEGIN
    INSERT INTO trends_fts(trends_fts, rowid, garment_type, silhouette,
        color, fabric, brand_designer, source_title)
    VALUES ('delete', old.rowid, old.garment_type, old.silhouette,
        old.color, old.fabric, old.brand_designer, old.source_title);
END;

CREATE TRIGGER IF NOT EXISTS trends_au AFTER UPDATE ON trends BEGIN
    INSERT INTO trends_fts(trends_fts, rowid, garment_type, silhouette,
        color, fabric, brand_designer, source_title)
    VALUES ('delete', old.rowid, old.garment_type, old.silhouette,
        old.color, old.fabric, old.brand_designer, old.source_title);
    INSERT INTO trends_fts(rowid, garment_type, silhouette, color, fabric,
        brand_designer, source_title)
    VALUES (new.rowid, new.garment_type, new.silhouette, new.color,
        new.fabric, new.brand_designer, new.source_title);
END;
