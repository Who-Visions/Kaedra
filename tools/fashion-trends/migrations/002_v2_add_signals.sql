-- Migration 002: additive signals (v2). Demonstrates the expansion rule:
-- new fields are always NULLABLE additions, never renames, never drops.
-- Old rows keep working; new rows may fill the new columns.
-- No redesign, no backfill required.

ALTER TABLE trends ADD COLUMN social_signals_json TEXT;
ALTER TABLE trends ADD COLUMN confidence REAL;

CREATE INDEX IF NOT EXISTS idx_trends_confidence ON trends (confidence DESC);
