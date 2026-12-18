import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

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

/**
 * Flaw guard state: a rail look flagged here is try-on only and must never
 * seed a remix render. One row per flagged base look; clearing the flag
 * deletes the row.
 */
export const lookFlags = sqliteTable("look_flags", {
  baseId: text("base_id").primaryKey(),
  flaw: text("flaw").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Owner approval state: one row per rail look with a verdict.
 * Verdict is "approved" or "disapproved"; no row means unreviewed.
 * Approval is the owner verdict on the photo and is separate from the flaw
 * guard: approving a flawed look does not make it remix-seedable.
 */
export const lookApprovals = sqliteTable("look_approvals", {
  baseId: text("base_id").primaryKey(),
  verdict: text("verdict", { enum: ["approved", "disapproved"] }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
