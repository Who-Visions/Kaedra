import { z } from "zod";

/**
 * One runtime config for the whole dressing room template.
 *
 * Brand, model, palette, and approval labels all come from here, so
 * rebranding the room for another model or owner is a config change,
 * not a code change. Generic components (thumbs, inspect viewer, rail
 * counts and filters) read their labels and colors from this object
 * and carry no person or model name of their own. The look catalog
 * itself is content data, separate from this template config.
 *
 * The schema validates the config at load: a bad rebrand fails loudly
 * instead of rendering a half labeled room.
 */

const paletteSchema = z.object({
  bg: z.string().min(1),
  surface: z.string().min(1),
  surface2: z.string().min(1),
  text: z.string().min(1),
  dim: z.string().min(1),
  border: z.string().min(1),
  accent: z.string().min(1),
  onAccent: z.string().min(1),
  blush: z.string().min(1),
  blushDeep: z.string().min(1),
  terracotta: z.string().min(1),
  gold: z.string().min(1),
  goldBright: z.string().min(1),
  cocoa: z.string().min(1),
  mirrorFrame: z.string().min(1),
});

export const roomConfigSchema = z.object({
  brand: z.object({
    roomName: z.string().min(1),
    railName: z.string().min(1),
  }),
  model: z.object({
    name: z.string().min(1),
    styleLine: z.string().min(1),
    measurements: z.string().min(1),
    /** Identity lock description used in remix copy. */
    identityDescription: z.string().min(1),
  }),
  approval: z.object({
    /** Verb on the thumbs. */
    approve: z.string().min(1),
    disapprove: z.string().min(1),
    /** State labels for counts, filters, and badges. */
    approved: z.string().min(1),
    disapproved: z.string().min(1),
    unreviewed: z.string().min(1),
    /** Generic name for whoever rules on a look. Never a person. */
    ownerVerdict: z.string().min(1),
  }),
  status: z.object({
    seedable: z.string().min(1),
    flaw: z.string().min(1),
    total: z.string().min(1),
  }),
  palette: z.object({
    light: paletteSchema,
    dark: paletteSchema,
  }),
});

export type RoomConfig = z.infer<typeof roomConfigSchema>;
export type RoomPalette = z.infer<typeof paletteSchema>;

export const ROOM_CONFIG: RoomConfig = roomConfigSchema.parse({
  brand: {
    roomName: "Zara Dressing Room",
    railName: "The rail",
  },
  model: {
    name: "Zara",
    styleLine: "romantic Paris boho",
    measurements: "36 to 25 to 38",
    identityDescription:
      "exact same face as her canonical photos, long dark wavy hair, warm tan skin, full curves, gold hoops",
  },
  approval: {
    approve: "Approve",
    disapprove: "Disapprove",
    approved: "Approved",
    disapproved: "Disapproved",
    unreviewed: "Unreviewed",
    ownerVerdict: "owner verdict",
  },
  status: {
    seedable: "Seedable",
    flaw: "Flaw",
    total: "Total",
  },
  palette: {
    light: {
      bg: "#fbf3ec",
      surface: "#fffaf5",
      surface2: "#f6e7d8",
      text: "#2e1b16",
      dim: "#7a5a4e",
      border: "#e3c3ae",
      accent: "#a34e68",
      onAccent: "#fffaf5",
      blush: "#c4748a",
      blushDeep: "#a34e68",
      terracotta: "#c05b2e",
      gold: "#b98a2f",
      goldBright: "#d9a441",
      cocoa: "#2e1b16",
      mirrorFrame: "#b98a2f",
    },
    dark: {
      bg: "#211310",
      surface: "#2e1b16",
      surface2: "#3a231b",
      text: "#f6e7d8",
      dim: "#c9a68f",
      border: "#5c3a2c",
      accent: "#e09bb0",
      onAccent: "#2e1b16",
      blush: "#e09bb0",
      blushDeep: "#e09bb0",
      terracotta: "#e08a5a",
      gold: "#b98a2f",
      goldBright: "#d9a441",
      cocoa: "#2e1b16",
      mirrorFrame: "#d9a441",
    },
  },
});

/** Palette as CSS custom properties, applied on the room root. */
export function paletteVars(palette: RoomPalette): Record<string, string> {
  return {
    "--bg": palette.bg,
    "--surface": palette.surface,
    "--surface-2": palette.surface2,
    "--text": palette.text,
    "--dim": palette.dim,
    "--border": palette.border,
    "--accent": palette.accent,
    "--on-accent": palette.onAccent,
    "--blush": palette.blush,
    "--blush-deep": palette.blushDeep,
    "--terracotta": palette.terracotta,
    "--gold": palette.gold,
    "--gold-bright": palette.goldBright,
    "--cocoa": palette.cocoa,
    "--mirror-frame": palette.mirrorFrame,
  };
}
