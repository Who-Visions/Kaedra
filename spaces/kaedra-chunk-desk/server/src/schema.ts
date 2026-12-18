import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const EDITIONS = [
  "morning",
  "midday",
  "rhea-noir-special",
  "afternoon",
  "evening",
  "late-night",
  "midnight",
] as const;

export const CHUNK_STATUSES = ["staged", "filed", "late", "held"] as const;

export const DECISIONS = ["approved", "disapproved", "cleared"] as const;

export const chunks = sqliteTable("chunks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  edition: text("edition", { enum: EDITIONS }).notNull(),
  airDate: text("air_date").notNull(),
  status: text("status", { enum: CHUNK_STATUSES }).notNull().default("staged"),
  hook: text("hook").notNull().default(""),
  script: text("script").notNull().default(""),
  sourcesJson: text("sources_json").notNull().default("[]"),
  brollJson: text("broll_json").notNull().default("[]"),
  audioAssetKey: text("audio_asset_key"),
  audioBlobKey: text("audio_blob_key"),
  durationSec: real("duration_sec"),
  wpm: real("wpm"),
  filedLabel: text("filed_label"),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* Dave's verdicts. Append only: the latest row for a slug wins, and a
   "cleared" row returns the chunk to awaiting Dave. History stays. */
export const chunkDecisions = sqliteTable("chunk_decisions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  chunkSlug: text("chunk_slug").notNull(),
  decision: text("decision", { enum: DECISIONS }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const chunkComments = sqliteTable("chunk_comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  chunkSlug: text("chunk_slug").notNull(),
  author: text("author").notNull().default("Dave"),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const WIRE_FITS = ["morning", "midday", "rhea-noir", "backup"] as const;
export const SELECTION_STATUSES = ["none", "selected", "writing", "drafted"] as const;

/* Chair Wire: fresh articles for Kaedra's beat. Dave selects one with
   Write this story; Kaedra moves it selected, writing, drafted and links
   the staged chunk slug. Selecting files nothing by itself. */
export const wireArticles = sqliteTable("wire_articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  headline: text("headline").notNull(),
  why: text("why").notNull(),
  sourceName: text("source_name").notNull(),
  publishedDate: text("published_date").notNull(),
  url: text("url").notNull(),
  fit: text("fit", { enum: WIRE_FITS }).notNull().default("backup"),
  category: text("category").notNull().default("AI"),
  flag: text("flag"),
  selectionStatus: text("selection_status", { enum: SELECTION_STATUSES })
    .notNull()
    .default("none"),
  selectionComment: text("selection_comment"),
  selectedAt: integer("selected_at", { mode: "timestamp_ms" }),
  linkedChunkSlug: text("linked_chunk_slug"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
