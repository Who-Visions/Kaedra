import { z } from "zod";

/**
 * Universal dressing room template config.
 *
 * One runtime config drives brand, model, palette, and approval labels.
 * Resolution is deterministic and hierarchical: template defaults, then the
 * brand layer, then the model layer, then any room override. Later layers
 * win key by key, plain objects merge, scalars and arrays replace, and keys
 * are visited in sorted order so the same layers always resolve the same
 * way. Every section accepts extra keys, so the schema auto-expands: a new
 * label, palette token, or model field can be added in config alone and
 * generic components can read it without a schema change. Rebranding the
 * room is a config change in the layers below, never a component edit.
 * Approval data is keyed by look id and does not depend on these labels.
 */

const paletteSchema = z
  .object({
    neon: z.string(),
    emerald: z.string(),
    gold: z.string(),
    obsidian: z.string(),
    offWhite: z.string(),
  })
  .catchall(z.string());

const labelsSchema = z
  .object({
    approvalHeading: z.string(),
    approve: z.string(),
    disapprove: z.string(),
    approved: z.string(),
    disapproved: z.string(),
    unreviewed: z.string(),
    unreviewedStatus: z.string(),
    total: z.string(),
    seedable: z.string(),
    flaw: z.string(),
    ownerVerdict: z.string(),
    fastReview: z.string(),
    inspect: z.string(),
    railHeading: z.string(),
    remixHeading: z.string(),
    savedVariationsHeading: z.string(),
  })
  .catchall(z.string());

export const roomConfigSchema = z
  .object({
    brand: z
      .object({
        name: z.string(),
        tagline: z.string(),
      })
      .catchall(z.string()),
    model: z
      .object({
        name: z.string(),
        relationLabel: z.string(),
        canonicalLookName: z.string(),
        identityLockText: z.string(),
      })
      .catchall(z.string()),
    palette: paletteSchema,
    labels: labelsSchema,
  })
  .catchall(z.unknown());

export type RoomConfig = z.infer<typeof roomConfigSchema>;
export type RoomConfigLayer = Record<string, unknown>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Deterministic deep merge: sorted keys, objects merge, leaves replace. */
export function resolveRoomConfig(...layers: RoomConfigLayer[]): RoomConfig {
  const merged: Record<string, unknown> = {};
  const mergeInto = (target: Record<string, unknown>, layer: Record<string, unknown>) => {
    for (const key of Object.keys(layer).sort()) {
      const value = layer[key];
      const existing = target[key];
      if (isPlainObject(value) && isPlainObject(existing)) {
        mergeInto(existing, value);
      } else if (isPlainObject(value)) {
        const copy: Record<string, unknown> = {};
        mergeInto(copy, value);
        target[key] = copy;
      } else if (value !== undefined) {
        target[key] = value;
      }
    }
  };
  for (const layer of layers) mergeInto(merged, layer);
  return roomConfigSchema.parse(merged);
}

/** Layer 1: neutral template defaults. No brand or model names here. */
const templateDefaults: RoomConfigLayer = {
  brand: { name: "Studio", tagline: "Dressing Room" },
  model: {
    name: "Model",
    relationLabel: "",
    canonicalLookName: "",
    identityLockText: "",
  },
  palette: {
    neon: "#39FF88",
    emerald: "#10B981",
    gold: "#CFAF5A",
    obsidian: "#05050A",
    offWhite: "#EDEDED",
  },
  labels: {
    approvalHeading: "Approval",
    approve: "Approve",
    disapprove: "Disapprove",
    approved: "Approved",
    disapproved: "Disapproved",
    unreviewed: "Unreviewed",
    unreviewedStatus: "Not reviewed yet",
    total: "Total",
    seedable: "Seedable",
    flaw: "Flaw",
    ownerVerdict: "Owner verdict",
    fastReview: "Fast review",
    inspect: "Inspect",
    railHeading: "The rail",
    remixHeading: "Remix it",
    savedVariationsHeading: "Saved variations",
  },
};

/** Layer 2: brand. Palette and label wording live here. */
const brandLayer: RoomConfigLayer = {
  brand: { name: "NouGenAI", tagline: "Dressing Room" },
  palette: {
    neon: "#39FF88",
    emerald: "#10B981",
    gold: "#CFAF5A",
    obsidian: "#05050A",
    offWhite: "#EDEDED",
  },
};

/** Layer 3: model. Identity copy is data, not component code. */
const modelLayer: RoomConfigLayer = {
  model: {
    name: "Ember",
    relationLabel: "Kaedra's bestie",
    canonicalLookName: "Garden Doors Branded",
    identityLockText:
      "Every render starts from Ember: exact same face as her canonical photo, platinum blonde blunt bob with bangs, full curves, fair skin tone held as in the canonical photo, black lace two-piece signature, stockings, gold rose pendant, NouGenAI branding. Her canonical photo is the Garden Doors Branded look on the rail. The base look only sets wardrobe and pose. This render pipeline cannot attach her canonical photo as a reference image, so the lock is carried in the prompt text on every render.",
  },
};

export const ROOM_CONFIG: RoomConfig = resolveRoomConfig(
  templateDefaults,
  brandLayer,
  modelLayer,
);

/** Palette tokens as CSS variables, derived surfaces included. */
export function paletteCssVars(config: RoomConfig): Record<string, string> {
  const { neon, emerald, gold, obsidian, offWhite } = config.palette;
  return {
    "--neon": neon,
    "--emerald": emerald,
    "--gold": gold,
    "--gold-bright": gold,
    "--obsidian": obsidian,
    "--off-white": offWhite,
    "--bg": obsidian,
    "--surface": `color-mix(in srgb, ${obsidian} 92%, ${emerald} 8%)`,
    "--surface-2": `color-mix(in srgb, ${obsidian} 86%, ${emerald} 14%)`,
    "--text": offWhite,
    "--dim": `color-mix(in srgb, ${offWhite} 68%, ${obsidian} 32%)`,
    "--border": emerald,
    "--accent": neon,
    "--on-accent": obsidian,
    "--mirror-frame": gold,
  };
}
