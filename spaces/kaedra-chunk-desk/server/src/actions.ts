import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq, ne } from "drizzle-orm";
import * as schema from "./schema";
import { SEED_CHUNKS } from "./seed";
import { SEED_WIRE } from "./wire-seed";

const editionSchema = z.enum(schema.EDITIONS);
const statusSchema = z.enum(schema.CHUNK_STATUSES);
const decisionSchema = z.enum(schema.DECISIONS);
const verdictSchema = z.enum(["approved", "disapproved"]);

const commentSchema = z.object({
  id: z.number(),
  author: z.string(),
  body: z.string(),
  createdAt: z.string(),
});

const decisionHistoryItemSchema = z.object({
  decision: decisionSchema,
  createdAt: z.string(),
});

const reviewSchema = z.object({
  decision: verdictSchema.nullable(),
  decidedAt: z.string().nullable(),
  decisionHistory: z.array(decisionHistoryItemSchema),
  comments: z.array(commentSchema),
});

type Review = z.infer<typeof reviewSchema>;

const EMPTY_REVIEW: Review = {
  decision: null,
  decidedAt: null,
  decisionHistory: [],
  comments: [],
};

const brollItemSchema = z.object({
  assetKey: z.string().nullable(),
  blobKey: z.string().nullable(),
  url: z.string().nullable(),
  caption: z.string(),
});

const chunkSchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  edition: editionSchema,
  airDate: z.string(),
  status: statusSchema,
  hook: z.string(),
  script: z.string(),
  sources: z.array(z.string()),
  broll: z.array(brollItemSchema),
  audioAssetKey: z.string().nullable(),
  audioUrl: z.string().nullable(),
  durationSec: z.number().nullable(),
  wpm: z.number().nullable(),
  filedLabel: z.string().nullable(),
  note: z.string().nullable(),
  updatedAt: z.string(),
  decision: verdictSchema.nullable(),
  decidedAt: z.string().nullable(),
  decisionHistory: z.array(decisionHistoryItemSchema),
  comments: z.array(commentSchema),
});

type ChunkRow = typeof schema.chunks.$inferSelect;

function parseJsonArray(value: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function loadReviews(ctx: Ctx): Promise<Map<string, Review>> {
  const db = ctx.db<typeof schema>();
  const decisionRows = await db
    .select()
    .from(schema.chunkDecisions)
    .orderBy(asc(schema.chunkDecisions.id));
  const commentRows = await db
    .select()
    .from(schema.chunkComments)
    .orderBy(asc(schema.chunkComments.id));
  const reviews = new Map<string, Review>();
  const ensure = (slug: string): Review => {
    let review = reviews.get(slug);
    if (!review) {
      review = { decision: null, decidedAt: null, decisionHistory: [], comments: [] };
      reviews.set(slug, review);
    }
    return review;
  };
  for (const row of decisionRows) {
    const review = ensure(row.chunkSlug);
    const createdAt = row.createdAt.toISOString();
    review.decisionHistory.push({ decision: row.decision, createdAt });
    if (row.decision === "cleared") {
      review.decision = null;
      review.decidedAt = null;
    } else {
      review.decision = row.decision;
      review.decidedAt = createdAt;
    }
  }
  for (const row of commentRows) {
    ensure(row.chunkSlug).comments.push({
      id: row.id,
      author: row.author,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
    });
  }
  return reviews;
}

async function assertChunkExists(ctx: Ctx, slug: string): Promise<void> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select({ id: schema.chunks.id })
    .from(schema.chunks)
    .where(eq(schema.chunks.slug, slug));
  if (rows.length === 0) throw new Error(`No chunk with slug ${slug}`);
}

async function toChunk(
  ctx: Ctx,
  row: ChunkRow,
  review: Review,
): Promise<z.infer<typeof chunkSchema>> {
  const sources = parseJsonArray(row.sourcesJson).filter(
    (s): s is string => typeof s === "string",
  );
  const rawBroll = parseJsonArray(row.brollJson);
  const broll: z.infer<typeof brollItemSchema>[] = [];
  for (const item of rawBroll) {
    if (typeof item !== "object" || item === null) continue;
    const rec = item as Record<string, unknown>;
    const assetKey = typeof rec.assetKey === "string" ? rec.assetKey : null;
    const blobKey = typeof rec.blobKey === "string" ? rec.blobKey : null;
    const caption = typeof rec.caption === "string" ? rec.caption : "";
    broll.push({
      assetKey,
      blobKey,
      url: blobKey ? await ctx.blobs.getUrl(blobKey) : null,
      caption,
    });
  }
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    edition: row.edition,
    airDate: row.airDate,
    status: row.status,
    hook: row.hook,
    script: row.script,
    sources,
    broll,
    audioAssetKey: row.audioAssetKey,
    audioUrl: row.audioBlobKey ? await ctx.blobs.getUrl(row.audioBlobKey) : null,
    durationSec: row.durationSec,
    wpm: row.wpm,
    filedLabel: row.filedLabel,
    note: row.note,
    updatedAt: row.updatedAt.toISOString(),
    decision: review.decision,
    decidedAt: review.decidedAt,
    decisionHistory: review.decisionHistory,
    comments: review.comments,
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function base64ToBytes(dataBase64: string): Uint8Array {
  const binary = atob(dataBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

const wireFitSchema = z.enum(schema.WIRE_FITS);
const selectionStatusSchema = z.enum(schema.SELECTION_STATUSES);

const wireArticleSchema = z.object({
  id: z.number(),
  slug: z.string(),
  headline: z.string(),
  why: z.string(),
  sourceName: z.string(),
  publishedDate: z.string(),
  url: z.string(),
  fit: wireFitSchema,
  category: z.string(),
  flag: z.string().nullable(),
  selectionStatus: selectionStatusSchema,
  selectionComment: z.string().nullable(),
  selectedAt: z.string().nullable(),
  linkedChunkSlug: z.string().nullable(),
  updatedAt: z.string(),
});

const wireInputSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9][a-z0-9-]*$/),
  headline: z.string().trim().min(1).max(300),
  why: z.string().trim().min(1).max(500),
  sourceName: z.string().trim().min(1).max(120),
  publishedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  url: z.string().trim().url().max(1000),
  fit: wireFitSchema.default("backup"),
  category: z.string().trim().min(1).max(60).default("AI"),
  flag: z.string().trim().max(500).nullable().default(null),
});

type WireRow = typeof schema.wireArticles.$inferSelect;

function toWire(row: WireRow): z.infer<typeof wireArticleSchema> {
  return {
    id: row.id,
    slug: row.slug,
    headline: row.headline,
    why: row.why,
    sourceName: row.sourceName,
    publishedDate: row.publishedDate,
    url: row.url,
    fit: row.fit,
    category: row.category,
    flag: row.flag,
    selectionStatus: row.selectionStatus,
    selectionComment: row.selectionComment,
    selectedAt: row.selectedAt ? row.selectedAt.toISOString() : null,
    linkedChunkSlug: row.linkedChunkSlug,
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function upsertWire(
  ctx: Ctx,
  input: z.infer<typeof wireInputSchema>,
): Promise<boolean> {
  const db = ctx.db<typeof schema>();
  const existing = await db
    .select({ id: schema.wireArticles.id })
    .from(schema.wireArticles)
    .where(eq(schema.wireArticles.slug, input.slug));
  if (existing.length === 0) {
    await db.insert(schema.wireArticles).values({ ...input });
    return true;
  }
  await db
    .update(schema.wireArticles)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(schema.wireArticles.slug, input.slug));
  return false;
}

const listResponse = z.object({ chunks: z.array(chunkSchema) });

export const Actions = {
  listChunks: defineAction({
    description:
      "Lists every archived Kaedra chunk with script, sources, B-roll and playable audio, oldest air date first.",
    request: z.object({}),
    response: listResponse,
    async handler(ctx): Promise<z.infer<typeof listResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.chunks)
        .orderBy(asc(schema.chunks.airDate), asc(schema.chunks.id));
      const reviews = await loadReviews(ctx);
      const chunks: z.infer<typeof chunkSchema>[] = [];
      for (const row of rows) {
        chunks.push(await toChunk(ctx, row, reviews.get(row.slug) ?? EMPTY_REVIEW));
      }
      return { chunks };
    },
  }),

  addChunk: defineAction({
    description:
      "Adds a new chunk to the desk archive with optional base64 audio and B-roll images stored as blobs.",
    request: z.object({
      title: z.string().trim().min(1).max(200),
      edition: editionSchema,
      airDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      status: statusSchema.default("staged"),
      hook: z.string().max(500).default(""),
      script: z.string().max(20000).default(""),
      sources: z.array(z.string().max(500)).max(20).default([]),
      durationSec: z.number().positive().max(3600).nullable().default(null),
      wpm: z.number().positive().max(400).nullable().default(null),
      filedLabel: z.string().max(200).nullable().default(null),
      note: z.string().max(1000).nullable().default(null),
      audio: z
        .object({
          dataBase64: z.string().max(20_000_000),
          mimeType: z.string().max(100).default("audio/mpeg"),
        })
        .nullable()
        .default(null),
      brollImages: z
        .array(
          z.object({
            dataBase64: z.string().max(8_000_000),
            mimeType: z.string().max(100).default("image/jpeg"),
            caption: z.string().max(300).default(""),
          }),
        )
        .max(8)
        .default([]),
    }),
    response: z.object({ id: z.number(), slug: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const baseSlug = `${args.airDate}-${args.edition}-${slugify(args.title)}`;
      let slug = baseSlug;
      for (let n = 2; ; n++) {
        const existing = await db
          .select({ id: schema.chunks.id })
          .from(schema.chunks)
          .where(eq(schema.chunks.slug, slug));
        if (existing.length === 0) break;
        slug = `${baseSlug}-${n}`;
      }

      let audioBlobKey: string | null = null;
      if (args.audio) {
        audioBlobKey = `audio/${slug}.mp3`;
        await ctx.blobs.put(audioBlobKey, base64ToBytes(args.audio.dataBase64), {
          contentType: args.audio.mimeType,
        });
      }
      const broll: { assetKey: null; blobKey: string; caption: string }[] = [];
      for (let i = 0; i < args.brollImages.length; i++) {
        const img = args.brollImages[i];
        if (!img) continue;
        const key = `broll/${slug}-${i + 1}.jpg`;
        await ctx.blobs.put(key, base64ToBytes(img.dataBase64), {
          contentType: img.mimeType,
        });
        broll.push({ assetKey: null, blobKey: key, caption: img.caption });
      }

      const inserted = await db
        .insert(schema.chunks)
        .values({
          slug,
          title: args.title,
          edition: args.edition,
          airDate: args.airDate,
          status: args.status,
          hook: args.hook,
          script: args.script,
          sourcesJson: JSON.stringify(args.sources),
          brollJson: JSON.stringify(broll),
          audioAssetKey: null,
          audioBlobKey,
          durationSec: args.durationSec,
          wpm: args.wpm,
          filedLabel: args.filedLabel,
          note: args.note,
        })
        .returning({ id: schema.chunks.id });
      const row = inserted[0];
      if (!row) throw new Error("addChunk: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id, slug };
    },
  }),

  updateChunkStatus: defineAction({
    description:
      "Updates a chunk status (staged, filed, late, held) and optionally its filed label and note, by slug.",
    request: z.object({
      slug: z.string().min(1),
      status: statusSchema,
      filedLabel: z.string().max(200).nullable().optional(),
      note: z.string().max(1000).nullable().optional(),
    }),
    response: z.object({ ok: z.boolean(), slug: z.string(), status: statusSchema }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const patch: Partial<ChunkRow> = { status: args.status, updatedAt: new Date() };
      if (args.filedLabel !== undefined) patch.filedLabel = args.filedLabel;
      if (args.note !== undefined) patch.note = args.note;
      const updated = await db
        .update(schema.chunks)
        .set(patch)
        .where(eq(schema.chunks.slug, args.slug))
        .returning({ id: schema.chunks.id });
      if (updated.length === 0) throw new Error(`No chunk with slug ${args.slug}`);
      ctx.invalidateQueries();
      return { ok: true, slug: args.slug, status: args.status };
    },
  }),

  listDecisions: defineAction({
    description:
      "Lists Dave's verdict for every chunk (approved, disapproved, or null while awaiting Dave) with decision history, comments and timestamps, so Kaedra can read his call without a rebuild. A verdict here does not file anything to Drive or email Nou.",
    request: z.object({}),
    response: z.object({
      reviews: z.array(
        z.object({
          slug: z.string(),
          title: z.string(),
          status: statusSchema,
          decision: verdictSchema.nullable(),
          decidedAt: z.string().nullable(),
          decisionHistory: z.array(decisionHistoryItemSchema),
          comments: z.array(commentSchema),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.chunks)
        .orderBy(asc(schema.chunks.airDate), asc(schema.chunks.id));
      const reviews = await loadReviews(ctx);
      return {
        reviews: rows.map((row) => {
          const review = reviews.get(row.slug) ?? EMPTY_REVIEW;
          return {
            slug: row.slug,
            title: row.title,
            status: row.status,
            decision: review.decision,
            decidedAt: review.decidedAt,
            decisionHistory: review.decisionHistory,
            comments: review.comments,
          };
        }),
      };
    },
  }),

  recordDecision: defineAction({
    description:
      "Records Dave's verdict on a chunk by slug: approved, disapproved, or cleared to return it to awaiting Dave. The latest verdict wins and the full history is kept. This only records the verdict; it does not file to Drive or email Nou.",
    request: z.object({
      slug: z.string().min(1),
      decision: decisionSchema,
    }),
    response: z.object({
      ok: z.boolean(),
      slug: z.string(),
      decision: verdictSchema.nullable(),
      decidedAt: z.string().nullable(),
    }),
    async handler(ctx, args) {
      await assertChunkExists(ctx, args.slug);
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db.insert(schema.chunkDecisions).values({
        chunkSlug: args.slug,
        decision: args.decision,
        createdAt: now,
      });
      ctx.invalidateQueries();
      return {
        ok: true,
        slug: args.slug,
        decision: args.decision === "cleared" ? null : args.decision,
        decidedAt: args.decision === "cleared" ? null : now.toISOString(),
      };
    },
  }),

  addComment: defineAction({
    description:
      "Adds a timestamped comment to a chunk thread by slug, shown on the chunk card for Kaedra to read.",
    request: z.object({
      slug: z.string().min(1),
      body: z.string().trim().min(1).max(1000),
      author: z.string().trim().min(1).max(80).default("Dave"),
    }),
    response: z.object({ ok: z.boolean(), slug: z.string(), comment: commentSchema }),
    async handler(ctx, args) {
      await assertChunkExists(ctx, args.slug);
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const inserted = await db
        .insert(schema.chunkComments)
        .values({
          chunkSlug: args.slug,
          author: args.author,
          body: args.body,
          createdAt: now,
        })
        .returning({ id: schema.chunkComments.id });
      const row = inserted[0];
      if (!row) throw new Error("addComment: insert returned no rows");
      ctx.invalidateQueries();
      return {
        ok: true,
        slug: args.slug,
        comment: {
          id: row.id,
          author: args.author,
          body: args.body,
          createdAt: now.toISOString(),
        },
      };
    },
  }),

  deleteComment: defineAction({
    description: "Removes one comment from a chunk thread by its comment id.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean(), id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const deleted = await db
        .delete(schema.chunkComments)
        .where(eq(schema.chunkComments.id, args.id))
        .returning({ id: schema.chunkComments.id });
      if (deleted.length === 0) throw new Error(`No comment with id ${args.id}`);
      ctx.invalidateQueries();
      return { ok: true, id: args.id };
    },
  }),

  listWireArticles: defineAction({
    description:
      "Lists Chair Wire articles for Kaedra's beat (deep AI plus entertainment, fashion, games, gadgets) with show fit, source, date, link, verification flag and Dave selection state.",
    request: z.object({}),
    response: z.object({ articles: z.array(wireArticleSchema) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.wireArticles)
        .orderBy(desc(schema.wireArticles.publishedDate), asc(schema.wireArticles.id));
      return { articles: rows.map(toWire) };
    },
  }),

  addWireArticle: defineAction({
    description:
      "Adds one Chair Wire article, or refreshes its headline, why line, source, fit and flag if the slug already exists, preserving Dave selection state.",
    request: wireInputSchema,
    response: z.object({ ok: z.boolean(), slug: z.string(), created: z.boolean() }),
    async handler(ctx, args) {
      const created = await upsertWire(ctx, args);
      ctx.invalidateQueries();
      return { ok: true, slug: args.slug, created };
    },
  }),

  refreshWire: defineAction({
    description:
      "Refreshes the Chair Wire with a batch of articles, inserting new slugs and updating existing ones in place so the bottom of the Space stays fresh without a rebuild. Selection state is preserved.",
    request: z.object({ articles: z.array(wireInputSchema).min(1).max(50) }),
    response: z.object({ ok: z.boolean(), added: z.number(), updated: z.number(), total: z.number() }),
    async handler(ctx, args) {
      let added = 0;
      let updated = 0;
      for (const article of args.articles) {
        if (await upsertWire(ctx, article)) added++;
        else updated++;
      }
      const db = ctx.db<typeof schema>();
      const all = await db.select({ id: schema.wireArticles.id }).from(schema.wireArticles);
      ctx.invalidateQueries();
      return { ok: true, added, updated, total: all.length };
    },
  }),

  seedWire: defineAction({
    description:
      "Seeds the Chair Wire with the Dec 8 2026 research candidates, inserting only slugs that are missing so selections and refreshes are never overwritten.",
    request: z.object({}),
    response: z.object({ inserted: z.number(), total: z.number() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ slug: schema.wireArticles.slug })
        .from(schema.wireArticles);
      const have = new Set(existing.map((r) => r.slug));
      let inserted = 0;
      for (const seed of SEED_WIRE) {
        if (have.has(seed.slug)) continue;
        await db.insert(schema.wireArticles).values({ ...seed });
        inserted++;
      }
      const all = await db.select({ id: schema.wireArticles.id }).from(schema.wireArticles);
      if (inserted > 0) ctx.invalidateQueries();
      return { inserted, total: all.length };
    },
  }),

  selectWireArticle: defineAction({
    description:
      "Records Dave selecting a Chair Wire article for Kaedra to write, with an optional comment and timestamp. Selecting files nothing by itself.",
    request: z.object({
      slug: z.string().min(1),
      comment: z.string().trim().max(1000).nullable().default(null),
    }),
    response: z.object({ ok: z.boolean(), article: wireArticleSchema }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const updated = await db
        .update(schema.wireArticles)
        .set({
          selectionStatus: "selected",
          selectionComment: args.comment && args.comment.length > 0 ? args.comment : null,
          selectedAt: now,
          linkedChunkSlug: null,
          updatedAt: now,
        })
        .where(eq(schema.wireArticles.slug, args.slug))
        .returning();
      const row = updated[0];
      if (!row) throw new Error(`No wire article with slug ${args.slug}`);
      ctx.invalidateQueries();
      return { ok: true, article: toWire(row) };
    },
  }),

  unselectWireArticle: defineAction({
    description:
      "Removes Dave selection from a Chair Wire article, clearing its comment, timestamp and linked chunk.",
    request: z.object({ slug: z.string().min(1) }),
    response: z.object({ ok: z.boolean(), article: wireArticleSchema }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const updated = await db
        .update(schema.wireArticles)
        .set({
          selectionStatus: "none",
          selectionComment: null,
          selectedAt: null,
          linkedChunkSlug: null,
          updatedAt: new Date(),
        })
        .where(eq(schema.wireArticles.slug, args.slug))
        .returning();
      const row = updated[0];
      if (!row) throw new Error(`No wire article with slug ${args.slug}`);
      ctx.invalidateQueries();
      return { ok: true, article: toWire(row) };
    },
  }),

  listSelections: defineAction({
    description:
      "Lists Dave selection queue from the Chair Wire: article, show fit, Dave comment, selected timestamp, status (selected, writing, drafted) and linked chunk slug, oldest selection first.",
    request: z.object({}),
    response: z.object({ selections: z.array(wireArticleSchema) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.wireArticles)
        .where(ne(schema.wireArticles.selectionStatus, "none"))
        .orderBy(asc(schema.wireArticles.selectedAt), asc(schema.wireArticles.id));
      return { selections: rows.map(toWire) };
    },
  }),

  updateSelectionStatus: defineAction({
    description:
      "Updates a selected Chair Wire article status to selected, writing, drafted or none, optionally linking the staged chunk slug, so Kaedra tracks the queue without a rebuild.",
    request: z.object({
      slug: z.string().min(1),
      status: selectionStatusSchema,
      linkedChunkSlug: z.string().min(1).nullable().optional(),
      comment: z.string().trim().max(1000).nullable().optional(),
    }),
    response: z.object({ ok: z.boolean(), article: wireArticleSchema }),
    async handler(ctx, args) {
      if (args.linkedChunkSlug) await assertChunkExists(ctx, args.linkedChunkSlug);
      const db = ctx.db<typeof schema>();
      const patch: Partial<WireRow> = {
        selectionStatus: args.status,
        updatedAt: new Date(),
      };
      if (args.linkedChunkSlug !== undefined) patch.linkedChunkSlug = args.linkedChunkSlug;
      if (args.comment !== undefined) {
        patch.selectionComment = args.comment && args.comment.length > 0 ? args.comment : null;
      }
      if (args.status === "none") {
        patch.selectionComment = null;
        patch.selectedAt = null;
        patch.linkedChunkSlug = null;
      }
      const updated = await db
        .update(schema.wireArticles)
        .set(patch)
        .where(eq(schema.wireArticles.slug, args.slug))
        .returning();
      const row = updated[0];
      if (!row) throw new Error(`No wire article with slug ${args.slug}`);
      ctx.invalidateQueries();
      return { ok: true, article: toWire(row) };
    },
  }),

  seedArchive: defineAction({
    description:
      "Seeds the archive with the chunks Kaedra already did, inserting only slugs that are missing so edits are never overwritten.",
    request: z.object({}),
    response: z.object({ inserted: z.number(), total: z.number() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ slug: schema.chunks.slug })
        .from(schema.chunks);
      const have = new Set(existing.map((r) => r.slug));
      let inserted = 0;
      for (const seed of SEED_CHUNKS) {
        if (have.has(seed.slug)) continue;
        await db.insert(schema.chunks).values({
          slug: seed.slug,
          title: seed.title,
          edition: seed.edition,
          airDate: seed.airDate,
          status: seed.status,
          hook: seed.hook,
          script: seed.script,
          sourcesJson: JSON.stringify(seed.sources),
          brollJson: JSON.stringify(
            seed.broll.map((b) => ({
              assetKey: b.assetKey,
              blobKey: null,
              caption: b.caption,
            })),
          ),
          audioAssetKey: seed.audioAssetKey,
          audioBlobKey: null,
          durationSec: seed.durationSec,
          wpm: seed.wpm,
          filedLabel: seed.filedLabel,
          note: seed.note,
        });
        inserted++;
      }
      const all = await db.select({ id: schema.chunks.id }).from(schema.chunks);
      if (inserted > 0) ctx.invalidateQueries();
      return { inserted, total: all.length };
    },
  }),
} satisfies ActionsModule;
