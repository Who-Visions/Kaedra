import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Owner verdict per railed look, keyed by the look's stable id so it
 * survives reloads and future rails. Absence of a row means unreviewed.
 * This tier is owner approved only and is separate from the seedable and
 * flaw tags: approving a flaw look does not make it seedable.
 */
export const approvals = sqliteTable("approvals", {
  lookId: text("look_id").primaryKey(),
  verdict: text("verdict", { enum: ["approved", "disapproved"] }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const variations = sqliteTable("variations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  baseId: text("base_id").notNull(),
  title: text("title").notNull(),
  /** JSON of the remix choices that produced this render. */
  spec: text("spec").notNull(),
  prompt: text("prompt").notNull(),
  blobKey: text("blob_key").notNull(),
  favorite: integer("favorite").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
