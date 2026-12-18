import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

/**
 * The closet: Kaedra's real base looks, described from the renders on file.
 * The client shows the photos; the server keeps the piece-by-piece spec so a
 * variation prompt is built from what she actually wore.
 *
 * Identity lock (owner ruling, Dec 9 2026): rendered variations were drifting from
 * Kaedra's main avatar look, so every variation prompt now starts with the
 * avatar identity lock in buildPrompt below, before any wardrobe text. The
 * base look is a wardrobe and pose reference only, never an identity
 * reference, and identity-bearing fragments in the base descriptions (hair,
 * tattoos, merged or avatar face wording, skin tone) are stripped before
 * they reach the prompt.
 *
 * Reference image limit, stated plainly: ctx.tool.generate_media accepts a
 * prompt string plus orientation and storage key options only. It has no
 * reference image parameter, so the canonical avatar file
 * (~/workspace/avatars/avatar-1796630478239626575-0.webp) cannot be attached
 * to a render from this Space. The text identity lock is the strongest lock
 * this pipeline supports, and the remix panel says so in the UI. Do not fake
 * an attachment that is not happening.
 */
const BASES = {
  "bikini-front": {
    name: "Poolside Bikini",
    outfit:
      "a black leather triangle bikini with gold piping and a wide black underband lettered NouGenAi in gold and green, matching black bikini bottom with gold trim and NouGenAi lettering, gold hoop earrings, a small gold N pendant necklace, and a gold bracelet",
    setting:
      "standing at the edge of a glowing emerald pool at night, palm trees and a lit NouGenAi sign behind her",
    pose: "facing the camera, confident and relaxed",
  },
  "bikini-back": {
    name: "Over-Shoulder Bikini",
    outfit:
      "a black leather bikini with gold piping, the wide black back band lettered NouGenAi in gold and green, matching black bikini bottom with gold trim, large gold hoop earrings, and a gold bracelet",
    setting:
      "beside a glowing emerald pool at night, palm trees and a lit NouGenAi sign behind her",
    pose: "turned away from the camera, looking back over her shoulder",
  },
  "sheer-shorts": {
    name: "Sheer Shorts",
    outfit:
      "a black triangle bikini top with gold piping and NouGenAi lettering in gold and green across one cup, worn with sheer black mesh shorts over a black bikini bottom",
    setting:
      "standing poolside at night by emerald water, a glowing gold N sign and palm leaves behind her",
    pose: "three-quarter stance, glancing off to the side",
  },
  "leather-skirt": {
    name: "Chain Leather Skirt",
    outfit:
      "a black leather halter top with gold piping, ring straps and NouGenAi lettering in gold and green across the band, a black leather mini skirt with draped gold chains, ring hardware, side slits and a small gold N charm, stacked gold arm bands on one arm, gold bracelets and a gold watch",
    setting:
      "seated on the stone ledge of a glowing emerald pool at night, a lit NouGenAi sign behind her",
    pose: "seated on the ledge, leaning back on one hand",
  },
  blazer: {
    name: "Blazer and Leather",
    outfit:
      "a cropped black blazer with gold piping worn open over a black leather bikini top with gold piping and NouGenAi lettering in gold and green across the band, a black leather mini skirt with draped gold chains, side slits and a hanging NouGenAi tag charm, sheer black thigh-high stockings with black and gold bands, gold hoop earrings, stacked gold bracelets and a gold watch",
    setting:
      "seated on the stone ledge of a glowing emerald pool at night, a lit green and gold NouGenAi sign behind her",
    pose: "seated on the ledge, leaning back on one hand, looking into the camera",
  },
  "night-leather": {
    name: "Night Leather",
    outfit:
      "a black leather halter top with gold piping, ring straps and NouGenAi lettering in gold and green across the band, a belted black leather mini skirt with draped gold chains, side slits with green accents and a gold N charm, sheer black thigh-high stockings with gold bands, gold hoop earrings, stacked gold bracelets and a gold watch",
    setting:
      "seated on the stone ledge of a glowing emerald pool at night, palm trees and a lit NouGenAi sign behind her",
    pose: "seated on the ledge, one hand resting beside her, looking into the camera",
  },
  "news-anchor": {
    name: "News Anchor",
    outfit:
      "a black blazer with gold piping worn open over a black leather bustier top with gold piping, a black necktie choker with a gold knot, a black mini skirt with a gold-trimmed side slit and a draped gold chain, sheer black tights, gold hoop earrings, a gold watch and stacked gold bracelets, holding a NouGenAi microphone",
    setting:
      "leaning on the curved desk of a television news studio, studio lights, a camera and a breaking-news screen behind her",
    pose: "leaning on the news desk, microphone in hand, looking into the camera",
  },
  "star-cape": {
    name: "Star Cape",
    outfit:
      "a black cape with gold trim worn over a black bikini top with a NouGenAi band, gold hoop earrings and a gold bracelet, holding a large ornate black and gold star emblem with both hands",
    setting: "against a clean white studio backdrop",
    pose: "facing the camera with a bright smile, holding the star at her chest",
  },
  "night-back-studio": {
    name: "Night Back Studio",
    outfit:
      "a black and gold halter top tied at the back, a black leather mini skirt with draped gold chains, a gold-trimmed side slit and a gold N emblem, sheer black thigh-high stockings with black and gold bands, gold strappy stiletto heels with gold ankle straps, gold hoop earrings and stacked gold bracelets",
    setting: "against a clean white studio backdrop",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder",
  },
  "night-front-studio": {
    name: "Night Front Studio",
    outfit:
      "a black and gold halter top with gold piping, ring straps and NouGenAi lettered across the band in gold and green, a black leather mini skirt with a gold belt, draped gold chains, gold-trimmed side slits and a gold N charm, sheer black thigh-high stockings with black and gold bands, gold strappy stiletto heels with gold ankle straps, gold hoop earrings, stacked gold bracelets and a green belly-button jewel",
    setting: "against a clean white studio backdrop",
    pose: "facing the camera in a full-length front view, hands on her hips, confident and in charge",
  },
  "night-dress-studio": {
    name: "Night Dress Studio",
    outfit:
      "a black leather halter mini dress with gold trim and NouGenAi lettered across the chest in gold and green, a gold choker with an N emblem, gold arm bands and stacked gold bracelets, a gold chain belt with an N pendant, sheer black thigh-high stockings with gold bands, and gold hoop earrings",
    setting:
      "seated in a bright white studio with a lit gold and green NouGenAi logo on the wall behind her",
    pose: "seated on a white block, hands resting beside her, looking into the camera, confident and in charge",
  },
  "night-dress-neon": {
    name: "Night Dress Neon",
    outfit:
      "a black leather halter mini dress with neon green trim and NouGenAi lettered across the chest in gold and neon green, a gold choker with an N emblem, gold arm bands and stacked gold bracelets, a gold chain belt with an N pendant, sheer black thigh-high stockings with N bands, gold hoop earrings, and purple streaks with gold cuffs in her dark wavy hair",
    setting:
      "a dark marble and gold setting with a glowing gold and green NouGenAi sign behind her",
    pose: "standing facing the camera, arms relaxed at her sides, confident and in charge",
  },
  "night-dress-reception": {
    name: "Night Dress Reception",
    outfit:
      "a black leather zip-front halter mini dress with gold trim, a RECEPTION name tag and NouGenAi lettered across the chest in gold and green, a gold belt with an N buckle, gold bracelets, sheer black thigh-high stockings with gold bands, and gold hoop earrings",
    setting:
      "leaning at a marble reception desk with orchids and a gold service bell on the desk, a glowing gold and green NouGenAi sign behind her",
    pose: "leaning on the reception desk with both hands resting on it, looking into the camera, confident and in charge",
  },
  "night-gown-golden-globes": {
    name: "Golden Globes Gown",
    outfit:
      "a black and gold halter gown with a thigh-high slit, gold trim and NouGenAi lettered across the waist in gold and green, a gold choker with an N emblem, gold cuffs in her hair, gold bracelets, gold hoop earrings and gold strappy heels",
    setting:
      "walking the Golden Globes red carpet with a Golden Globes trophy and sign behind her, photographers flashing",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "night-bikini-golden-globes": {
    name: "Golden Globes Bikini",
    outfit:
      "a black and gold NouGenAi bikini with garter straps and thigh bands, a gold choker with an N emblem, gold cuffs in her hair, gold bracelets, gold hoop earrings and gold strappy heels",
    setting:
      "walking the Golden Globes red carpet with a Golden Globes trophy and sign behind her, photographers flashing",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "night-bikini-studio": {
    name: "Night Bikini Studio",
    outfit:
      "a black and gold NouGenAi bikini with garter straps and thigh bands, a gold choker with an N emblem, gold cuffs in her hair, gold bracelets, gold hoop earrings and gold strappy heels",
    setting: "against a clean white studio backdrop",
    pose: "walking toward the camera in a full-length front view, confident and in charge",
  },
  "night-bikini-back-train": {
    name: "Night Bikini Back Train",
    outfit:
      "a black and gold NouGenAi bikini seen from behind with a sheer black floor-length train overskirt trimmed in gold, gold cuffs in her hair, gold bracelets, gold hoop earrings and gold strappy heels",
    setting: "against a clean white studio backdrop",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder, confident and in charge",
  },
  "remix-blazer-bikini-carpet": {
    name: "Remix Blazer Carpet",
    outfit:
      "a black leather cropped blazer with gold trim and neon green accents worn open over a black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker with an N emblem, gold cuffs in her long wet wavy dark hair, gold hoop earrings and stacked gold bracelets",
    setting:
      "walking the Golden Globes red carpet with photographers flashing, a gold NouGenAi sign and a Golden Globes trophy behind her",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "premiere-ankle-low-angle": {
    name: "Premiere Gown Low Angle",
    outfit:
      "a floor-length black leather halter gown with gold trim, neon green accents, a thigh-high slit and NouGenAi lettered across the chest in gold and green, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting:
      "on the NouGenAi Premiere red carpet with photographers flashing, shot from a low angle below her",
    pose: "looking back over her shoulder and down toward the photographer below, confident and in charge",
  },
  "night-mini-skirt-slit-studio": {
    name: "Night Mini Skirt Slit Studio",
    outfit:
      "a black and gold NouGenAi halter top, a black leather mini skirt with a thigh-high slit, gold chains and a gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "night-mini-skirt-low-angle-over-shoulder": {
    name: "Mini Skirt Low Angle",
    outfit:
      "a black and gold NouGenAi halter top seen from behind, a black leather mini skirt with gold chains and a gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting:
      "in a white studio with softbox lights at the edges, shot from a low angle below her",
    pose: "turned away from the camera, looking back over her shoulder and down toward the cameraman below, confident and in charge",
  },
  "night-thong-bikini-gold-front": {
    name: "Thong Bikini Gold Front",
    outfit:
      "a black and gold NouGenAi halter bikini top and a thong bikini bottom with a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "night-bikini-low-angle-over-shoulder": {
    name: "Bikini Low Angle",
    outfit:
      "a black and gold NouGenAi bikini with a halter top and a bikini bottom with a gold front panel, seen from behind, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting:
      "in a white studio with softbox lights at the edges, shot from a low angle below her",
    pose: "turned away from the camera, looking back over her shoulder and down toward the cameraman below, confident and in charge",
  },
  "thong-back-studio": {
    name: "Thong Back Studio",
    outfit:
      "a black and gold NouGenAi bikini seen from behind with a halter top and a thong bottom with a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "thong-back-premiere": {
    name: "Thong Back Premiere",
    outfit:
      "a black and gold NouGenAi thong bikini seen from behind with a halter top and a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting:
      "at the NouGenAi Premiere with a gold NouGenAi Premiere backdrop with neon strips and a dark glossy floor behind her",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "thong-back-studio-softbox": {
    name: "Thong Back Softbox",
    outfit:
      "a black and gold NouGenAi thong bikini seen from behind with a halter top and a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting: "in a white studio with softboxes at the edges",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "night-mini-skirt-front-studio": {
    name: "Mini Skirt Front Studio",
    outfit:
      "a black and gold NouGenAi halter top, a black leather mini skirt with a thigh-high slit, gold chains and a gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "thong-back-studio-face-fix": {
    name: "Thong Back Studio Face Fix",
    outfit:
      "a black and gold NouGenAi bikini seen from behind with a halter top and a thong bottom with a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "thong-back-premiere-face-fix": {
    name: "Thong Back Premiere Face Fix",
    outfit:
      "a black and gold NouGenAi thong bikini seen from behind with a halter top and a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting:
      "at the NouGenAi Premiere with a gold NouGenAi Premiere backdrop with neon strips and a dark glossy floor behind her",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "thong-back-studio-softbox-face-fix": {
    name: "Thong Back Softbox Face Fix",
    outfit:
      "a black and gold NouGenAi thong bikini seen from behind with a halter top and a gold front panel, a gold choker with an N emblem, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, and gold cuffs in her long wet wavy dark hair",
    setting: "in a white studio with softboxes at the edges",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "night-mini-skirt-front-studio-face-fix": {
    name: "Mini Skirt Front Face Fix",
    outfit:
      "a black and gold NouGenAi halter top, a black leather mini skirt with a thigh-high slit, gold chains and a gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "playful-wink-tongue-out": {
    name: "Playful Wink Tongue Out",
    outfit:
      "a black and gold NouGenAi halter top, a black leather mini skirt with a thigh-high slit, gold chains and a gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, winking with her tongue playfully out, confident and in charge",
  },
  "playful-wink-three-quarter": {
    name: "Playful Wink Three-Quarter",
    outfit:
      "a black and gold NouGenAi halter top, a black leather mini skirt with a thigh-high slit, gold chains and a gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing three-quarter with one hand on her hip and legs crossed, winking with her tongue playfully out, confident and in charge",
  },
  "faux-fur-kaedra-standard": {
    name: "Faux Fur Kaedra Standard",
    outfit:
      "a cream faux fur trim cardigan worn open over the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold strappy heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "faux-fur-their-standard": {
    name: "Faux Fur Their Standard",
    outfit:
      "a cream faux fur trim cardigan over a cream cable-knit sweater and blue jeans, with white sneakers",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "faux-fur-more-clothed": {
    name: "Faux Fur More Clothed",
    outfit:
      "a black faux fur trim cardigan fully buttoned over a black turtleneck, black trousers and a long black coat",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "faux-fur-less-clothed": {
    name: "Faux Fur Less Clothed",
    outfit:
      "a cream faux fur trim cardigan worn open over the black and gold NouGenAi bikini only, with sheer thigh-high stockings with gold bands and gold strappy heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "satin-kaedra-standard": {
    name: "Satin Kaedra Standard",
    outfit:
      "black satin wide-leg pants with gold trim and side slits, the black and gold NouGenAi halter bikini top, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "satin-their-standard": {
    name: "Satin Their Standard",
    outfit:
      "black satin wide-leg pants with a cozy cream knit sweater and black pointed heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "satin-more-clothed": {
    name: "Satin More Clothed",
    outfit:
      "black satin wide-leg pants under an oversized cream sweater, a long camel coat and a chunky cable scarf",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "satin-less-clothed": {
    name: "Satin Less Clothed",
    outfit:
      "black satin wide-leg pants with the black and gold NouGenAi bikini top only, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "royal-purple-kaedra-standard": {
    name: "Royal Purple Kaedra Standard",
    outfit:
      "a royal purple cashmere mock-neck sweater with a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "royal-purple-their-standard": {
    name: "Royal Purple Their Standard",
    outfit:
      "a royal purple cashmere mock-neck sweater with blue jeans",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "royal-purple-more-clothed": {
    name: "Royal Purple More Clothed",
    outfit:
      "a royal purple sweater under a long camel coat with a purple plaid scarf and dark trousers",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "royal-purple-less-clothed": {
    name: "Royal Purple Less Clothed",
    outfit:
      "a cropped royal purple cashmere mock-neck sweater with a black and gold NouGenAi bikini bottom, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "opera-coat-kaedra-standard": {
    name: "Opera Coat Kaedra Standard",
    outfit:
      "a gold satin fur-trimmed opera coat worn open over the black and gold NouGenAi bikini, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "opera-coat-their-standard": {
    name: "Opera Coat Their Standard",
    outfit:
      "a gold satin fur-trimmed opera coat worn open over blue jeans and a white NouGenAi slogan tee",
    setting: "on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "opera-coat-more-clothed": {
    name: "Opera Coat More Clothed",
    outfit:
      "a gold satin fur-trimmed opera coat fully closed and belted over a black turtleneck and black trousers",
    setting: "on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "opera-coat-less-clothed": {
    name: "Opera Coat Less Clothed",
    outfit:
      "a gold satin fur-trimmed opera coat worn open over the black and gold NouGenAi bikini, with gold heels",
    setting: "on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "velvet-kaedra-standard": {
    name: "Velvet Kaedra Standard",
    outfit:
      "a black velvet party dress with gold trim, neon green accents and NouGenAi lettered across the chest, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "on a red carpet with photographers flashing behind her",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "velvet-their-standard": {
    name: "Velvet Their Standard",
    outfit:
      "a simple burgundy off-shoulder velvet gown with minimal jewelry",
    setting: "on a red carpet with photographers flashing behind her",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "velvet-more-clothed": {
    name: "Velvet More Clothed",
    outfit:
      "a long-sleeve floor-length emerald velvet gown with gold trim and full coverage",
    setting: "on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "velvet-less-clothed": {
    name: "Velvet Less Clothed",
    outfit:
      "a black velvet bikini top with a deep-cut wrap mini dress, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "on a red carpet with photographers flashing behind her",
    pose: "walking the red carpet toward the camera, confident and in charge",
  },
  "sherpa-kaedra-standard": {
    name: "Sherpa Kaedra Standard",
    outfit:
      "a doe-spot sherpa jacket worn open over the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "sherpa-their-standard": {
    name: "Sherpa Their Standard",
    outfit:
      "a doe-spot sherpa jacket worn open over a neutral top with blue jeans and brown winter boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "sherpa-more-clothed": {
    name: "Sherpa More Clothed",
    outfit:
      "a doe-spot sherpa jacket layered over a cream turtleneck knit, a tan beanie, brown trousers and brown boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "sherpa-less-clothed": {
    name: "Sherpa Less Clothed",
    outfit:
      "a doe-spot sherpa jacket worn open over the black and gold NouGenAi bikini only, with sheer thigh-high stockings with gold bands and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "bandana-kaedra-standard": {
    name: "Bandana Kaedra Standard",
    outfit:
      "a cream bandana scarf with the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "bandana-their-standard": {
    name: "Bandana Their Standard",
    outfit:
      "a cream bandana silk scarf with a classic beige winter coat, dark trousers and ankle boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "bandana-more-clothed": {
    name: "Bandana More Clothed",
    outfit:
      "a cream bandana scarf layered over a black turtleneck under a long closed camel coat with wide-leg trousers and heeled boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "bandana-less-clothed": {
    name: "Bandana Less Clothed",
    outfit:
      "a bandana-print scarf worn as a halter top with a black and gold NouGenAi bikini bottom, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "boots-kaedra-standard": {
    name: "Boots Kaedra Standard",
    outfit:
      "the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and pointed-toe knee-high boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "boots-their-standard": {
    name: "Boots Their Standard",
    outfit:
      "a black dress with a denim jacket and pointed-toe knee-high boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "boots-more-clothed": {
    name: "Boots More Clothed",
    outfit:
      "a long black coat worn closed over black trousers with pointed-toe knee-high boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "boots-less-clothed": {
    name: "Boots Less Clothed",
    outfit:
      "the black and gold NouGenAi bikini only with pointed-toe knee-high boots",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "hats-kaedra-standard": {
    name: "Hats Kaedra Standard",
    outfit:
      "a wide-brim black hat with gold trim, the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold strappy heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "hats-their-standard": {
    name: "Hats Their Standard",
    outfit:
      "a wide-brim hat with a gold chain band and a tailored black coat worn open over the black and gold NouGenAi bikini",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "hats-more-clothed": {
    name: "Hats More Clothed",
    outfit:
      "a wide-brim hat with a long buttoned black coat, a thick knit scarf and trousers",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "hats-less-clothed": {
    name: "Hats Less Clothed",
    outfit:
      "a wide-brim hat with a gold chain band worn with the black and gold NouGenAi bikini only, sheer thigh-high stockings with gold bands, and gold heels",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "playful-wink-front-studio": {
    name: "Playful Wink Front Studio",
    outfit:
      "a black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, winking with her tongue playfully out, confident and in charge",
  },
  "bikini-back-studio": {
    name: "Bikini Back Studio",
    outfit:
      "a black and gold NouGenAi bikini with NouGenAi lettered on the band, thigh bands with gold trim, gold strappy heels, a gold choker, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "turned away from the camera in a full-length back view, looking back over her shoulder at the camera, confident and in charge",
  },
  "mini-skirt-front-studio": {
    name: "Mini Skirt Front Studio",
    outfit:
      "a black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, gold strappy heels, a gold choker with an N emblem, gold bracelets, and gold cuffs in her long wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "standing facing the camera with hands on hips, confident and in charge",
  },
  "superhero-more-skin": {
    name: "Superhero More Skin",
    outfit:
      "a black and gold superhero bikini suit with NouGenAi across the top and the bottom, a flowing black cape with gold trim, gold thigh-high boots, a gold N pendant, and long wet wavy dark hair",
    setting: "on a rainy city rooftop at night with the city lights behind her",
    pose: "standing facing the camera in a full-length front view, cape flowing, confident and in charge",
  },
  "superhero-swim-bottoms": {
    name: "Superhero Swim Bottoms",
    outfit:
      "a black and gold superhero look with a black and gold bikini top with NouGenAi across the band, black swim-style bikini bottoms with gold trim and a gold NouGenAi emblem, a flowing black cape with gold trim, gold thigh-high boots, a gold N pendant, and long wet wavy dark hair",
    setting: "on a rainy city rooftop at night with the city lights behind her",
    pose: "standing facing the camera in a full-length front view, cape flowing, confident and in charge",
  },
  "superhero-gadget-belt": {
    name: "Superhero Gadget Belt",
    outfit:
      "a black and gold superhero look with a black and gold bikini top with NouGenAi across it, a black bikini bottom with NouGenAi, a wide gold gadget utility belt with pouches and a big buckle clasp at the waist, a flowing black cape with gold trim, gold thigh-high boots, a gold N pendant, and long wet wavy dark hair",
    setting: "on a rainy city rooftop at night with the city lights behind her",
    pose: "standing facing the camera in a full-length front view, cape flowing, confident and in charge",
  },
  "superhero-bikini-less-shimmer": {
    name: "Superhero Bikini Less Shimmer",
    outfit:
      "a black and gold superhero look with a black bikini top with thin green circuit lines and a neon green band with a gold N under it, a gadget utility belt with a gold N buckle, a black bikini bottom with green trim and no writing, a flowing black cape with green circuit lines, gold armored boots, a gold N pendant, and long wet wavy dark hair",
    setting: "on a rainy city rooftop at night with the city lights behind her",
    pose: "standing facing the camera in a full-length front view, cape flowing, confident and in charge",
  },
  "superhero-no-cape": {
    name: "Superhero No Cape",
    outfit:
      "a black and gold superhero look with no cape at all, a black bikini top with thin green circuit lines and a neon green band with a gold N under it, a gadget utility belt with a gold N buckle, a black bikini bottom with green trim and no writing, gold armored boots, a gold N pendant, and long wet wavy dark hair",
    setting: "on a rainy city rooftop at night with the city lights behind her",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "burgundy-lace-corset": {
    name: "Burgundy Lace Corset",
    outfit:
      "a deep burgundy lace corset bustier with gold trim and gold boning, matching burgundy lace bottoms, sheer black thigh-high stockings with gold bands, gold strappy heels, a gold choker with N, and long wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view with legs crossed, confident and in charge",
  },
  "burgundy-corset-over-shoulder-low-angle": {
    name: "Burgundy Corset Over Shoulder Low Angle",
    outfit:
      "a deep burgundy lace corset bustier with gold trim and a lace-up back, matching burgundy lace bottoms, sheer black thigh-high stockings with gold bands, a gold choker with N, and long wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "seen from behind at a low angle, looking back over her shoulder and down at the camera below, confident and in charge",
  },
  "white-lace-corset": {
    name: "White Lace Corset",
    outfit:
      "a white lace corset bustier with gold trim and gold boning, matching white lace bottoms, sheer white thigh-high stockings with gold lace bands, gold strappy heels, a gold choker with N, and long wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view with legs crossed, confident and in charge",
  },
  "white-lace-bralette": {
    name: "White Lace Bralette",
    outfit:
      "a white lace bralette with gold trim, matching white lace bottoms, sheer white thigh-high stockings with gold bands, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view with legs crossed, confident and in charge",
  },
  "white-lace-bralette-three-quarter-high": {
    name: "White Lace Bralette Three Quarter High Angle",
    outfit:
      "a white lace bralette with gold trim, matching white lace bottoms, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "in a waist-up three-quarter turn seen from a high angle, confident and in charge",
  },
  "white-lace-bralette-eyes-to-camera": {
    name: "White Lace Bralette Eyes To Camera",
    outfit:
      "a white lace bralette with gold trim, matching white lace bottoms, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "in a waist-up three-quarter turn seen from a high angle, eyes looking directly at the camera, confident and in charge",
  },
  "burgundy-corset-three-quarter-high": {
    name: "Burgundy Corset Three Quarter High Angle",
    outfit:
      "a deep burgundy lace corset bustier with gold trim and gold boning, matching burgundy lace bottoms, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "in a waist-up three-quarter turn seen from a high angle, eyes looking directly at the camera, confident and in charge",
  },
  "jacket-capri-black-gold": {
    name: "Jacket and Capri Black Gold",
    outfit:
      "a black velvet dressy jacket with gold trim worn open, matching black velvet capri pants with gold side trim, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "at an elegant holiday party with garlands, gold ornaments and candlelight",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "burgundy-velvet-shirt-leather-pants": {
    name: "Burgundy Velvet Shirt Leather Pants",
    outfit:
      "a burgundy velvet button-down shirt, black leather-look pants, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "red-sweater-green-track-pants": {
    name: "Red Sweater Green Track Pants",
    outfit:
      "an oversized cherry red sweater with a matching red scarf, forest-green track pants with a white side stripe, white sneakers, and wet wavy dark hair with gold cuffs",
    setting: "on a rainy city street with shopfronts",
    pose: "standing facing the camera in a full-length front view with one hand in her pocket, confident and in charge",
  },
  "satin-shirt-burgundy-velvet-pants": {
    name: "Satin Shirt Burgundy Velvet Pants",
    outfit:
      "a pearl white satin shirt, deep burgundy wide-leg velvet pants, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "jacket-capri-black-green-gold": {
    name: "Jacket Capri Black Green Gold",
    outfit:
      "a black velvet dressy jacket with green lapel panels and gold trim worn open, black velvet capri pants with a green side stripe, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "at an elegant holiday party with garlands, gold ornaments and candlelight",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "velvet-shirt-leather-pants-black-green-gold": {
    name: "Velvet Shirt Leather Pants Black Green Gold",
    outfit:
      "a black velvet button-down shirt with a green embroidered placket and cuffs and gold trim, black leather-look pants, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "sweater-track-pants-black-green-gold": {
    name: "Sweater Track Pants Black Green Gold",
    outfit:
      "an oversized black sweater with green and gold patterning and a matching black scarf, black track pants with a green side stripe, white sneakers, and wet wavy dark hair with gold cuffs",
    setting: "on a rainy city street with shopfronts",
    pose: "standing facing the camera in a full-length front view with one hand in her pocket, confident and in charge",
  },
  "satin-shirt-velvet-pants-black-green-gold": {
    name: "Satin Shirt Velvet Pants Black Green Gold",
    outfit:
      "a black satin shirt with a green placket and cuffs and gold trim, black wide-leg velvet pants with a green side stripe, gold strappy heels, a gold choker with N, and wet wavy dark hair with gold cuffs",
    setting: "in a bright white studio",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "house-of-the-dragon-team-black": {
    name: "House of the Dragon Team Black",
    outfit:
      "a black gown with red dragon embroidery and gold trim, a black cape with red lining, a gold crown, and long wet wavy dark hair",
    setting: "in a dark throne room with dragon fire glow",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "house-of-the-dragon-team-green": {
    name: "House of the Dragon Team Green",
    outfit:
      "an emerald green gown with gold embroidery and gold trim, a gold crown with emeralds, and long wet wavy dark hair",
    setting: "in a candlelit castle hall",
    pose: "standing facing the camera in a full-length front view, confident and in charge",
  },
  "beauty-portrait-hasselblad": {
    name: "Beauty Portrait Hasselblad",
    outfit:
      "a black velvet jacket with gold trim worn open over a black top, a gold choker with N, gold hoop earrings, and wet wavy dark hair with gold cuffs",
    setting: "in a soft studio light, medium format camera style beauty portrait",
    pose: "in a waist-up studio portrait facing the camera, confident and in charge",
  },
  "merged-fuller-bust-portrait": {
    name: "Merged Fuller Bust Portrait",
    outfit:
      "a black swim top with gold trim with a fuller bust, a gold choker with N, gold hoop earrings, and wet wavy dark hair with gold cuffs",
    setting: "in a soft studio light, medium format camera style beauty portrait",
    pose: "in a waist-up studio portrait facing the camera, with a merged face blending the avatar and the photo-matched portrait, softer features and freckles, confident and in charge",
  },
  "merged-fuller-bust-slim-waist-portrait": {
    name: "Merged Fuller Bust Slim Waist Portrait",
    outfit:
      "a black swim top with gold trim with a fuller bust and a slimmer tighter waist, a gold choker with N, gold hoop earrings, and wet wavy dark hair with gold cuffs",
    setting: "in a soft studio light, medium format camera style beauty portrait",
    pose: "in a waist-up studio portrait facing the camera, with a merged face blending the avatar and the photo-matched portrait, softer features and freckles, confident and in charge",
  },
  "merged-triple-d-portrait": {
    name: "Merged Triple D Portrait",
    outfit:
      "a black swim top with gold trim with a triple D chest, full curves and a slim waist, a gold choker with N, gold hoop earrings, and wet wavy dark hair with gold cuffs",
    setting: "in a soft studio light, medium format camera style beauty portrait",
    pose: "in a waist-up studio portrait facing the camera, with a merged face blending the avatar and the photo-matched portrait, softer features and freckles, confident and in charge",
  },
  "avatar-face-triple-d-portrait": {
    name: "Avatar Face Triple D Portrait",
    outfit:
      "a black swim top with gold trim and a NouGenAi band with a triple D chest, full curves and a slim waist, a gold choker with N, gold hoop earrings, and wet wavy dark hair with gold cuffs",
    setting: "in a soft studio light, medium format camera style beauty portrait",
    pose: "in a waist-up studio portrait facing the camera, with her avatar face, confident and in charge",
  },
  "fur-jacket-bikini": {
    name: "Fur Jacket Bikini",
    outfit:
      "a black bikini with gold trim and a NouGenAi band on the top and NouGenAi lettering on the bottoms, a fur jacket worn open over it, black heeled sandals, gold hoop earrings, a gold N necklace, and wet wavy dark hair",
    setting: "against a grey studio background",
    pose: "standing facing the camera in a full-body studio portrait with her avatar face, legs apart, confident and in charge",
  },
  "grey-couch-bikini": {
    name: "Grey Couch Bikini",
    outfit:
      "a grey bikini top and grey bikini bottoms with gold side straps, gold hoop earrings, a gold N necklace, and wet wavy dark hair",
    setting: "in an indoor living room, sitting on a grey couch",
    pose: "sitting on the grey couch facing the camera with her avatar face, hands resting on the cushions, confident and in charge",
  },
  "fishnet-bodysuit": {
    name: "Fishnet Bodysuit",
    outfit:
      "a black leather and fishnet bodysuit, fishnet tights, thigh-high black boots, gold hoop earrings, a gold N necklace, and wet wavy dark hair",
    setting: "in a dark elegant indoor setting",
    pose: "standing facing the camera in a full-body studio portrait with her avatar face, hands on hips, confident and in charge",
  },
  "fishnet-midriff": {
    name: "Fishnet Midriff",
    outfit:
      "a black fishnet crop top over a black bikini top, black swim bottoms with gold trim and NouGenAi lettering, fishnet tights, black heeled boots, gold hoop earrings, a gold N necklace, and wet wavy dark hair, with her midriff visible",
    setting: "in a dark elegant indoor setting",
    pose: "standing facing the camera in a full-body studio portrait with her avatar face, hands on hips, confident and in charge",
  },
  "door-midriff": {
    name: "Door Midriff",
    outfit:
      "a black crop top with a NouGenAi band, black swim-style bottoms with gold trim and NouGenAi lettering, sheer black tights, gold hoop earrings, a gold N necklace, and wet wavy dark hair, with her midriff visible",
    setting: "against a white door backdrop",
    pose: "in an over-the-shoulder portrait with her avatar face, looking back at the camera, confident and in charge",
  },
  "red-car-midriff": {
    name: "Red Car Midriff",
    outfit:
      "a white crop top, white swim bottoms, white heeled boots, gold hoop earrings, and long black hair, with her midriff visible",
    setting: "leaning on the hood of a red sports car at night with city lights behind",
    pose: "leaning on the car hood with her avatar face, looking back over her shoulder, confident and in charge",
  },
  "black-halter-midriff": {
    name: "Black Halter Midriff",
    outfit:
      "a black halter bikini top with gold trim, black bottoms with gold trim, gold hoop earrings, a gold N necklace, and long wavy dark hair, with her midriff visible",
    setting: "against a white studio background",
    pose: "standing facing the camera in a studio portrait with her avatar face, confident and in charge",
  },
  "pink-stairs-midriff": {
    name: "Pink Stairs Midriff",
    outfit:
      "a pink bikini top, pink swim bottoms, clear heeled sandals, gold hoop earrings, and wet wavy dark hair, with her midriff visible",
    setting: "on tiled stairs in an indoor setting with plants and a stone wall",
    pose: "crouching on the stairs in a back three-quarter view with her avatar face, looking over her shoulder, confident and in charge",
  },
  "black-lace-midriff": {
    name: "Black Lace Midriff",
    outfit:
      "a black lace crop top with a ruffled hem, black swim-style bottoms with gold trim and NouGenAi lettering, gold hoop earrings, and wet wavy dark hair, with her midriff visible",
    setting: "in an indoor living room",
    pose: "standing with her back to the camera with her avatar face, looking over her shoulder, confident and in charge",
  },
  "color-bikini-midriff": {
    name: "Color Bikini Midriff",
    outfit:
      "a colorful tie-dye bikini top and matching tie-dye bottoms, gold hoop earrings, a gold N necklace, and curly dark hair, with her midriff visible",
    setting: "in an indoor living room",
    pose: "standing facing the camera with her avatar face, hands behind her head, confident and in charge",
  },
  "nougenai-tee-door": {
    name: "NouGenAi Tee Door",
    outfit:
      "a black short-sleeve crop top with gold trim and a NouGenAi logo on the sleeve, black bottoms with gold trim and a gold N logo, gold hoop earrings, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "standing by a white door backdrop",
    pose: "in a back three-quarter view with her avatar face, looking over her shoulder at the camera, confident and in charge",
  },
  "black-lace-bed-high-res": {
    name: "Black Lace Bed High-Res",
    outfit:
      "a black lace bra, black satin bottoms with lace trim, a pearl bracelet, and long curly black hair, with tattoos on her shoulder and thigh",
    setting:
      "kneeling on a bed with white satin bedding in a bright elegant bedroom, a white tufted headboard and white flowers in a gold vase behind her",
    pose: "kneeling on the bed with her avatar face, looking back over her shoulder at the camera, confident and in charge",
  },
  "nougenai-triangle-bikini": {
    name: "NouGenAi Triangle Bikini",
    outfit:
      "a black triangle bikini top with gold trim and a gold N logo, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "nougenai-buckle-bikini": {
    name: "NouGenAi Buckle Bikini",
    outfit:
      "a black leather-look bikini top with gold buckles and a NouGenAi band, black bottoms with belt straps, gold chains, a gold N buckle and an N tag, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "nougenai-cutout-onepiece": {
    name: "NouGenAi Cut-Out One-Piece",
    outfit:
      "a black one-piece swimsuit with gold trim, a NouGenAi logo and a gold N on the chest, cut-out sides with green trim and gold rings, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "nougenai-police": {
    name: "NouGenAi Police",
    outfit:
      "a black police cap with a gold N badge, a black bikini top with gold trim, POLICE NouGenAi lettering and an N badge, black bottoms with a gold N wreath logo, a black utility belt with handcuffs, a radio, pouches and a thigh holster, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "nougenai-construction": {
    name: "NouGenAi Construction",
    outfit:
      "a yellow hard hat with a black N and NouGenAi logo, a black bikini top with gold trim and a NouGenAi logo, a hi-vis reflective harness, black shorts with gold trim, a black and yellow tool belt with a tape measure and an N buckle, black and yellow gloves, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "nougenai-marble-block": {
    name: "NouGenAi Marble Block",
    outfit:
      "a black bikini top with gold trim and a NouGenAi band, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "leaning on a black marble block against a white studio background",
    pose: "leaning on the black marble block with her avatar face, one arm up touching her hair, confident and in charge",
  },
  "nougenai-sheer-robe": {
    name: "NouGenAi Sheer Robe",
    outfit:
      "a black bikini top with gold trim and a NouGenAi band, black bottoms with gold rings and a gold N logo, a sheer black robe with gold and green trim tied at the waist, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "door-tee-better": {
    name: "Door Tee Better",
    outfit:
      "a black short-sleeve crop top with gold trim and a NouGenAi logo on the sleeve, black bottoms with gold trim and a gold N logo, gold hoop earrings, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "standing by a white door backdrop",
    pose: "in a back three-quarter view with her avatar face, looking over her shoulder at the camera, confident and in charge",
  },
  "triangle-bikini-better": {
    name: "Triangle Bikini Better",
    outfit:
      "a black triangle bikini top with gold trim and a gold N logo, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a grey studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "buckle-bikini-better": {
    name: "Buckle Bikini Better",
    outfit:
      "a black bikini top with gold buckles and a NouGenAi band, black bottoms with belt straps, gold chains and a NouGenAi logo, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "police-better": {
    name: "Police Better",
    outfit:
      "a black police cap with a gold N badge, a black bikini top with gold trim, POLICE NouGenAi lettering and an N badge, black bottoms with a gold N wreath logo, a black utility belt with handcuffs, a radio, pouches and a thigh holster, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a grey studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "marble-block-better": {
    name: "Marble Block Better",
    outfit:
      "a black bikini top with gold trim and a NouGenAi band, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "leaning on a black marble block against a beige studio background",
    pose: "leaning on the black marble block with her avatar face, one arm up touching her hair, confident and in charge",
  },
  "sheer-robe-better": {
    name: "Sheer Robe Better",
    outfit:
      "a black bikini top with gold trim and a NouGenAi band, black bottoms with gold rings and a gold N logo, a sheer black robe with gold and green trim tied at the waist, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible and a tattoo on her thigh",
    setting: "against a grey studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "leather-star-over-shoulder": {
    name: "Leather Star Over-the-Shoulder",
    outfit:
      "a black patent leather corset bodysuit with a lace-up back, a high collar with gold rings, gold buckles and straps, thigh garters, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "in a marble room with gold trim",
    pose: "with her back to the camera and her avatar face, looking back over her shoulder at the camera, confident and in charge",
  },
  "latex-cutout-dress": {
    name: "Latex Cutout Dress",
    outfit:
      "a black latex dress with front cut-outs and lacing, a high neck and long sleeves, garter straps, black lace thigh-high stockings, gold hoop earrings, a gold bracelet, and blonde curly hair",
    setting: "against a white studio background",
    pose: "standing facing the camera, confident and in charge",
  },
  "red-leather-coat": {
    name: "Red Leather Coat",
    outfit:
      "glasses, a red leather bikini with gold trim and NouGenAi bottoms, a black leather coat worn open, black thigh-high boots, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a grey studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "red-leather-boots": {
    name: "Red Leather Boots",
    outfit:
      "glasses, a red leather bikini, a black leather coat worn open, black thigh-high boots, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair",
    setting: "against a grey studio background",
    pose: "standing with one hand on her hip, confident and in charge",
  },
  "rose-wall-harness": {
    name: "Rose Wall Harness",
    outfit:
      "a black leather harness bra, a black leather mini skirt, black thigh-high boots, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "in front of a red rose wall",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "lace-up-bodysuit": {
    name: "Lace-Up Bodysuit",
    outfit:
      "a black lace-up bodysuit with a high collar, a corset belt with buckles, thigh garters, gold hoop earrings, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "in front of shoe shelves",
    pose: "standing facing the camera, confident and in charge",
  },
  "brown-harness-kneel": {
    name: "Brown Harness Kneel",
    outfit:
      "a brown leather harness set with a collar, cuffs, a belted waist and thigh straps, black boots, gold hoop earrings, a gold N necklace, gold bracelets, and long curly black hair, with tattoos on her thighs and calf",
    setting: "against a white studio background",
    pose: "kneeling with one hand raised to her head, confident and in charge",
  },
  "visor-latex-bikini": {
    name: "Visor Latex Bikini",
    outfit:
      "a black latex bikini with gold trim and a NouGenAi band, long black leather gloves, a silver visor on her forehead, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with her avatar face, confident and in charge",
  },
  "mesh-harness-bodysuit": {
    name: "Mesh Harness Bodysuit",
    outfit:
      "a sheer black mesh long-sleeve top, black leather harness straps with gold rings and buckles, a black choker collar with gold buckles, gold hoop earrings, a gold N necklace, and long curly black hair",
    setting: "against a white studio background",
    pose: "in a waist-up portrait facing the camera, confident and in charge",
  },
  "brown-harness": {
    name: "Brown Harness",
    outfit:
      "a brown leather harness bodysuit with a high collar, gold buckles and thigh straps, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera, confident and in charge",
  },
  "latex-catsuit-mirror": {
    name: "Latex Catsuit Mirror",
    outfit:
      "a black latex catsuit, long black latex gloves, a chain belt, gold hoop earrings, a gold N necklace, and long curly black hair",
    setting: "in a white room with a large mirror behind her showing her back view",
    pose: "standing with one hand on her hip facing the camera, confident and in charge",
  },
  "latex-catsuit-mirror-fixed": {
    name: "Latex Catsuit Mirror Fixed",
    outfit:
      "a black latex catsuit, long black latex gloves, a gold chain belt, gold hoop earrings, a gold N necklace, and long curly black hair, with her avatar face and deep brown skin tone",
    setting: "in a white room with a large mirror behind her showing her front view",
    pose: "in a back three-quarter view looking over her shoulder at the camera, confident and in charge",
  },
  "hooded-leather-coat": {
    name: "Hooded Leather Coat",
    outfit:
      "a hooded black leather coat dress with a lace-up front, black bottoms, black cut-out thigh-high platform boots, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a white studio background",
    pose: "standing facing the camera with one hand holding her hood, confident and in charge",
  },
  "leather-crop-pants": {
    name: "Leather Crop Pants",
    outfit:
      "a black leather high-neck crop top, black leather pants with a sheer mesh panel showing the tattoo on her thigh, long black leather gloves, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible",
    setting: "in a warehouse with steel trusses behind her",
    pose: "standing facing the camera, confident and in charge",
  },
  "cat-mask-cage": {
    name: "Cat Mask Cage",
    outfit:
      "a black cat ears headband, a black strappy cage top, black bottoms with thigh straps, long black leather gloves, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a white wall",
    pose: "standing facing the camera, confident and in charge",
  },
  "lace-harness-bra": {
    name: "Lace Harness Bra",
    outfit:
      "a black lace bra, black leather harness straps, a black choker collar with a ring, gold hoop earrings, a gold N necklace, and long curly black hair",
    setting: "against a white studio background",
    pose: "in a waist-up portrait facing the camera, confident and in charge",
  },
  "vinyl-crop-pants": {
    name: "Vinyl Crop Pants",
    outfit:
      "a black vinyl high-neck crop top with an under-bust cut-out, black vinyl pants, long black vinyl gloves, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with her midriff visible",
    setting: "against a white studio background",
    pose: "standing facing the camera, confident and in charge",
  },
  "leather-star-over-shoulder-low-angle": {
    name: "Leather Star Over-the-Shoulder Low Angle",
    outfit:
      "a black patent leather corset bodysuit with a lace-up back, a high collar with gold rings, gold buckles and straps, a thigh garter, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "in a marble room with gold trim",
    pose: "with her back to the camera and her avatar face, looking back over her shoulder at the camera in an over-the-shoulder shot from a low angle with the camera looking up at her, confident and in charge",
  },
  "leather-star-kneel-low": {
    name: "Leather Star Kneel Low",
    outfit:
      "a black patent leather corset bodysuit, a high collar with gold rings, gold buckles and straps, thigh garters, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "in a marble room with gold trim",
    pose: "kneeling low on one knee facing the camera with her avatar face, confident and in charge",
  },
  "kneel-two-piece": {
    name: "Kneel Two-Piece",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "in a marble room with gold trim",
    pose: "kneeling low on one knee facing the camera with her avatar face, confident and in charge",
  },
  "hasselblad-kneel-two-piece": {
    name: "Hasselblad Kneel Two-Piece",
    outfit:
      "a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, and long curly black hair",
    setting: "in a marble room with gold trim under soft studio light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait kneeling low facing the camera with her avatar face, confident and in charge",
  },
  "dry-hasselblad-kneel-two-piece": {
    name: "Dry Hasselblad Kneel Two-Piece",
    outfit:
      "a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with dry matte skin, no water droplets and no wet shine",
    setting: "in a marble room with gold trim under soft studio light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait kneeling low facing the camera with her avatar face, confident and in charge",
  },
  "green-background-dry-hasselblad-kneel": {
    name: "Green Background Dry Hasselblad Kneel",
    outfit:
      "a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with dry matte skin, no water droplets and no wet shine",
    setting: "against a solid emerald green background under soft studio light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait kneeling low facing the camera with her avatar face, confident and in charge",
  },
  "white-background-dry-hasselblad-kneel": {
    name: "White Background Dry Hasselblad Kneel",
    outfit:
      "a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with dry matte skin, no water droplets and no wet shine",
    setting: "against a solid white background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait kneeling low facing the camera with her avatar face, confident and in charge",
  },
  "standing-two-piece-dry-white-background": {
    name: "Standing Two-Piece Dry White Background",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid white background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing facing the camera with her avatar face, confident and in charge",
  },
  "over-left-shoulder-two-piece": {
    name: "Over the Left Shoulder Two-Piece",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid white background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing with her back to the camera, looking back over her left shoulder at the camera with her avatar face, confident and in charge",
  },
  "over-right-shoulder-two-piece": {
    name: "Over the Right Shoulder Two-Piece",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid white background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing with her back to the camera, looking back over her right shoulder at the camera with her avatar face, confident and in charge",
  },
  "dance-wallpaper-green-energy": {
    name: "Dance Wallpaper Green Energy",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark background with graffiti art style splashes and spray paint strokes, glowing green energy light trails and circuitry lines wrapping around her like pulsating electricity, vertical phone wallpaper composition",
    pose: "dancing with her arms raised and body moving, with her avatar face, confident and in charge",
  },
  "over-left-shoulder-version": {
    name: "Over the Left Shoulder Version",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, and long curly black hair, with dry matte skin, no water droplets and no wet shine",
    setting: "against a solid white background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait with her back to the camera, looking back over her left shoulder at the camera with her avatar face, confident and in charge",
  },
  "full-body-over-left-shoulder": {
    name: "Full Body Over the Left Shoulder",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid white background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait zoomed out so her feet are visible, with her back to the camera, looking back over her left shoulder at the camera with her avatar face, confident and in charge",
  },
  "green-energy-left-shoulder-wallpaper": {
    name: "Green Energy Left Shoulder Wallpaper",
    outfit:
      "a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark background with graffiti art style splashes and spray paint strokes, glowing green energy light trails and circuitry lines wrapping around her like pulsating electricity, vertical phone wallpaper composition",
    pose: "in a full body portrait zoomed out so her feet are visible, with her back to the camera, looking back over her left shoulder at the camera with her avatar face, confident and in charge",
  },
  "better-chain-bikini": {
    name: "Better Chain Bikini",
    outfit:
      "a black triangle bikini with a gold N on each cup, gold chain straps and gold chain hip straps, black bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid beige background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing facing the camera with her avatar face, confident and in charge",
  },
  "no-n-chain-bikini": {
    name: "No-N Chain Bikini",
    outfit:
      "plain black triangle bikini cups with no letters on them, gold chain straps and gold chain hip straps, black bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid beige background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing facing the camera with her avatar face, confident and in charge",
  },
  "light-mode-chain-bikini": {
    name: "Light Mode Chain Bikini",
    outfit:
      "plain black triangle bikini cups with no letters on them, gold chain straps and gold chain hip straps, black bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh and dry matte skin, no water droplets and no wet shine",
    setting: "in bright light mode against a solid white base background with bright airy three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing facing the camera with her avatar face, confident and in charge",
  },
  "symmetrical-white-chain-bikini": {
    name: "Symmetrical White Chain Bikini",
    outfit:
      "white triangle bikini cups with no letters on them, gold chain straps and gold chain hip straps, white bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh, a symmetrical chest even and balanced on both sides, and dry matte skin, no water droplets and no wet shine",
    setting: "against a solid beige background with three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a full body studio portrait standing facing the camera with her avatar face, confident and in charge",
  },
  "open-blazer-news-desk": {
    name: "Open Blazer News Desk",
    outfit:
      "a cropped black blazer worn open with gold lapel trim over a fitted black top with a low scoop neckline, gold trim and green circuitry accents, gold hoop earrings, a gold N necklace, and long curly black hair, with dry matte skin, no water droplets and no wet shine",
    setting: "at a news anchor desk against a dark studio background with a soft green glow and three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait seated at the desk facing the camera with confident anchor posture and her avatar face, confident and in charge",
  },
  "deep-v-news-desk": {
    name: "Deep V News Desk",
    outfit:
      "a cropped black blazer worn open with gold lapel trim over a fitted black top with a deep V neckline, gold trim and green circuitry accents, gold hoop earrings, a gold N necklace, a gold bracelet, and long curly black hair, with dry matte skin, no water droplets and no wet shine",
    setting: "at a news anchor desk against a dark studio background with a soft green glow and three point lighting, key light, fill light and rim light, Hasselblad medium format camera style",
    pose: "in a waist-up studio portrait seated at the desk facing the camera with confident anchor posture and her avatar face, confident and in charge",
  },
  "van-herpen-runway": {
    name: "Van Herpen Runway",
    outfit:
      "a sculptural black couture gown with pleated fan panels, gold trim, glowing green circuitry lines and a high thigh slit, gold hoop earrings, a gold N necklace, a gold bracelet, and long wet wavy black hair, with a tattoo on her thigh",
    setting: "on a Paris fashion runway at night with the Eiffel Tower behind her and the audience seated along the runway",
    pose: "in a full body runway portrait walking toward the camera, confident and in charge",
  },
  "skimpies-chain-confident": {
    name: "Skimpies Chain Confident",
    outfit:
      "a gold and green chain bikini set with green circuitry accents, gold hoop earrings, a gold necklace, and long curly black hair, with a tattoo on her thigh",
    setting: "against a solid grey studio background with soft studio light and a faint green circuitry glow",
    pose: "in a full body studio portrait walking toward the camera with confident posture, confident and in charge",
  },
  "skimpies-chain-extreme": {
    name: "Skimpies Chain Extreme",
    outfit:
      "an ornate black, green and gold chain bikini set with a NouGenAi band and draped gold hip chains, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark green smoky studio background with glowing green rim light",
    pose: "in a full body studio portrait standing facing the camera with her arms relaxed at her sides, confident and in charge",
  },
  "skimpies-tattoo-circuit": {
    name: "Skimpies Tattoo Circuit",
    outfit:
      "a black, green and gold chain bikini set with draped gold hip chains, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a prominent tattoo on her thigh",
    setting: "against a dark green smoky studio background with glowing green rim light",
    pose: "in a full body studio portrait standing facing the camera with her arms relaxed at her sides, confident and in charge",
  },
  "desk-emerald-authority": {
    name: "Desk Emerald Authority",
    outfit:
      "an emerald green blazer with gold trim worn open over a black and green bustier top, gold hoop earrings, a gold necklace, and long curly black hair",
    setting: "seated at the NouGen News desk in a news studio with glowing green news screens and a world map behind her",
    pose: "in a waist-up portrait seated at the desk facing the camera with confident anchor posture, confident and in charge",
  },
  "runway-leather-stride": {
    name: "Runway Leather Stride",
    outfit:
      "a belted black leather coat dress with gold trim and glowing green circuitry lines, black and green thigh-high boots, and long wavy black hair",
    setting: "on a fashion runway at night with the audience seated along the runway and warm lights behind her",
    pose: "in a full body runway portrait walking toward the camera, confident and in charge",
  },
  "skimpies-hip-grin": {
    name: "Skimpies Hip Grin",
    outfit:
      "a green and gold chain bikini set with a NouGenAi band, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark green studio background with a vertical green neon light",
    pose: "in a full body studio portrait standing facing the camera with one hand on her hip and a grin, confident and in charge",
  },
  "studio-seated-confident": {
    name: "Studio Seated Confident",
    outfit:
      "a green and gold chain bikini set with a NouGenAi band, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark green studio background with a glowing green halo of rim light",
    pose: "in a studio portrait seated on a black cube with one leg crossed over the other, smiling at the camera, confident and in charge",
  },
  "studio-seated-sultry": {
    name: "Studio Seated Sultry",
    outfit:
      "a green and gold chain bikini set with a NouGenAi band, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark green studio background with glowing green rim light",
    pose: "in a studio portrait seated on a black cube with her hands resting on the cube and a sultry smirk, confident and in charge",
  },
  "pool-circuit-smirk": {
    name: "Pool Circuit Smirk",
    outfit:
      "a black bikini top with green circuitry, gold trim and a NouGenAi band, a black mini skirt with green circuitry and a NouGenAi waistband, black strappy heels, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "beside a pool at sunset with palm trees and patio seating behind her",
    pose: "in a full body portrait standing facing the camera with her hands on her hips and a smirk, confident and in charge",
  },
  "studio-black-bikini-confident": {
    name: "Studio Black Bikini Confident",
    outfit:
      "a plain black triangle bikini set with gold connectors, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with a soft spotlight",
    pose: "in a full body studio portrait standing facing the camera with one hand on her hip and a smile, confident and in charge",
  },
  "studio-black-bikini-back": {
    name: "Studio Black Bikini Back",
    outfit:
      "a plain black bikini set with a tie back and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with a soft spotlight",
    pose: "in a full body studio portrait standing with her back to the camera and one hand on her hip, confident and in charge",
  },
  "studio-black-bikini-side": {
    name: "Studio Black Bikini Side",
    outfit:
      "a plain black triangle bikini set, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with a soft spotlight",
    pose: "in a full body studio portrait standing in side profile with one hand on her hip, looking ahead, confident and in charge",
  },
  "studio-black-bikini-shoulder": {
    name: "Studio Black Bikini Shoulder",
    outfit:
      "a plain black triangle bikini set, gold hoop earrings, a gold necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with a soft spotlight",
    pose: "in a full body studio portrait standing in side view with her head turned and eyes to the camera, one hand on her hip and smiling, confident and in charge",
  },
  "skimpies-direct-back": {
    name: "Skimpies Direct Back",
    outfit:
      "a green and gold chain bikini set with a crisscross chain back, gold chain ankle strap heels, and long curly black hair, with tattoos on her thighs",
    setting: "against a dark studio background with glowing green rim light",
    pose: "in a full body studio portrait standing with her back directly to the camera and her arms at her sides, confident and in charge",
  },
  "studio-profile-confident": {
    name: "Studio Profile Confident",
    outfit:
      "a gold and green chain bikini set, gold hoop earrings, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark green studio background with glowing green rim light",
    pose: "in a full body studio portrait standing in side profile with her hands at her sides, looking ahead, confident and in charge",
  },
  "skimpies-chain-confident-fresh": {
    name: "Skimpies Chain Confident Fresh",
    outfit:
      "a green and gold chain bikini set, gold strappy heels, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with glowing green rim light",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "couture-blazer-open-confident": {
    name: "Couture Blazer Open Confident",
    outfit:
      "a black blazer with gold trim worn open over a green and gold chain bikini set, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with glowing green rim light",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "couture-blazer-half-confident": {
    name: "Couture Blazer Half Confident",
    outfit:
      "a black blazer with gold trim worn half closed over a green and gold chain bikini set, and long curly black hair, with a tattoo on her thigh",
    setting: "against a dark studio background with glowing green rim light",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "couture-blazer-dress-confident": {
    name: "Couture Blazer Dress Confident",
    outfit:
      "a long black blazer dress with gold trim and green circuit detailing, black ankle boots, and long curly black hair",
    setting: "against a dark studio background with glowing green rim light",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "couture-one-button-confident": {
    name: "Couture One Button Confident",
    outfit:
      "a long black blazer dress with gold trim and green circuit detailing fastened with one gold button, black heels, and long curly black hair",
    setting: "against a dark studio background with glowing green rim light",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "couture-bottom-peek-confident": {
    name: "Couture Bottom Peek Confident",
    outfit:
      "a black blazer with gold trim and green circuit detailing with black bikini bottoms peeking out below the blazer hem, and long curly black hair",
    setting: "against a dark studio background with glowing green neon light",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "couture-peek-better-confident": {
    name: "Couture Peek Better Confident",
    outfit:
      "a tailored black blazer with gold trim and green embroidery with black bikini bottoms peeking out below the blazer hem, and long curly black hair",
    setting: "against a dark studio background with a glowing green neon frame behind her",
    pose: "in a full body studio portrait standing with her hands on her hips and smiling, confident and in charge",
  },
  "skimpies-hip-sway-wink": {
    name: "Skimpies Hip Sway Wink",
    outfit:
      "a green and gold chain bikini set, a gold bracelet, and long curly black hair, barefoot, with a tattoo on her thigh",
    setting: "against a dark studio background with a glowing green neon frame behind her",
    pose: "in a full body studio portrait in a hip sway dance pose, winking at the camera, confident and in charge",
  },
  "studio-athletic-lean-confident": {
    name: "Studio Athletic Lean Confident",
    outfit:
      "a blue sports bra, pink athletic shorts, blue sneakers, and long curly black hair",
    setting: "against a clean light studio background",
    pose: "in a full body studio portrait in an athletic lean with her hands on her knees in side view, eyes to the camera and smiling, confident and in charge",
  },
  "studio-dance-wide-confident": {
    name: "Studio Dance Wide Confident",
    outfit:
      "a green crop top, black athletic shorts, purple sneakers, and long curly black hair",
    setting: "against a clean light studio background",
    pose: "in a full body studio portrait in a wide dance stance with her arms out and smiling, confident and in charge",
  },
  "studio-floor-seat-shoulder": {
    name: "Studio Floor Seat Shoulder",
    outfit:
      "a cream sports bra, cream leggings, and long curly black hair, barefoot",
    setting: "against a clean beige studio background",
    pose: "seated on the studio floor in a back three-quarter view with her head turned to the camera, confident and in charge",
  },
  "studio-leggings-side-confident": {
    name: "Studio Leggings Side Confident",
    outfit:
      "a purple sports bra, black leggings, white sneakers, and long curly black hair",
    setting: "against a clean light studio background",
    pose: "in a full body studio portrait in a side dance stance, eyes to the camera and smiling, confident and in charge",
  },
  "studio-lunge-zebra-shoulder": {
    name: "Studio Lunge Zebra Shoulder",
    outfit:
      "a zebra print long sleeve crop top, beige shorts, white sneakers, and long curly black hair, with a tattoo on her thigh",
    setting: "against a clean beige studio background",
    pose: "in a full body studio portrait in a deep lunge looking back over her shoulder and smiling, confident and in charge",
  },
  "studio-lunge-arch-confident": {
    name: "Studio Lunge Arch Confident",
    outfit:
      "a zebra print long sleeve crop top, beige shorts, white sneakers, and long curly black hair, with a tattoo on her thigh",
    setting: "against a clean beige studio background",
    pose: "in a full body studio portrait in a deep lunge with her back arched and head tilted, smiling at the camera, confident and in charge",
  },
  "studio-kneeling-neon-shoulder": {
    name: "Studio Kneeling Neon Shoulder",
    outfit:
      "a black sports bra, neon yellow athletic shorts, pink sneakers, and long curly black hair, with a tattoo on her thigh",
    setting: "on the floor of a bright loft with tall industrial windows behind her",
    pose: "kneeling on the loft floor looking back over her shoulder and smiling, confident and in charge",
  },
  "studio-deep-squat-confident": {
    name: "Studio Deep Squat Confident",
    outfit:
      "a black sports bra with NouGenAi lettering, neon yellow athletic shorts, pink sneakers, and long curly black hair",
    setting: "on the wood floor of a bright loft with tall industrial windows behind her",
    pose: "in a deep squat with her fingertips pressing the floor, smiling at the camera, confident and in charge",
  },
  "studio-squat-behind-shoulder": {
    name: "Studio Squat Behind Shoulder",
    outfit:
      "a black sports bra, neon yellow athletic shorts with NouGenAi lettering, pink sneakers, and long curly black hair, with tattoos on her thigh",
    setting: "on the wood floor of a bright loft with tall industrial windows behind her",
    pose: "in a deep squat seen from behind, looking back over her shoulder and smiling, confident and in charge",
  },
  "studio-squat-knees-confident": {
    name: "Studio Squat Knees Confident",
    outfit:
      "a black sports bra, neon yellow athletic shorts with NouGenAi lettering, pink sneakers, and long curly black hair, with tattoos on her leg",
    setting: "on the wood floor of a bright loft with tall industrial windows behind her",
    pose: "in a deep squat with her hands on her knees, looking back at the camera and smiling, confident and in charge",
  },
  "pool-red-kneel-confident": {
    name: "Pool Red Kneel Confident",
    outfit:
      "a white cropped short-sleeve top with side cutouts, beige fitted shorts, white slides, gold hoop earrings, a gold bracelet, and long wavy bright red hair, with a tattoo on her thigh",
    setting:
      "kneeling on a black pool table in a glass-walled lounge at night, blurred onlookers holding phones behind her",
    pose: "kneeling on the pool table with her torso twisted to the camera, smiling, confident and in charge",
  },
  "studio-cargo-lunge-authority": {
    name: "Studio Cargo Lunge Authority",
    outfit:
      "a black halter top with gold trim and NouGenAi lettering in gold and green across the band, black cargo joggers with gold piping and a gold N cargo pocket, chunky black boots with gold soles, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair",
    setting: "against a clean white studio backdrop",
    pose: "in a low kneeling lunge, right hand flat on the floor, right knee down, left knee raised with her left hand resting on it, looking into the camera, confident and in charge",
  },
  "studio-cargo-lunge-chatgpt": {
    name: "Studio Cargo Lunge ChatGPT",
    outfit:
      "a black NouGenAi sports bra top with gold trim and NouGenAi lettering in gold and green, black cargo pants with gold trim and a gold N cargo pocket, black and gold boots, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a tattoo on her hip",
    setting: "against a clean white studio backdrop",
    pose: "in a low kneeling lunge, right hand flat on the floor, right knee down, left knee raised with her left hand resting on it, looking into the camera, confident and in charge",
  },
  "studio-cargo-standing-chatgpt": {
    name: "Studio Cargo Standing ChatGPT",
    outfit:
      "a black halter top with gold trim and a NouGenAi band lettered in gold and green, black cargo pants with gold zippers and gold N pockets, a belt with a gold N buckle, black and gold boots, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a tattoo showing at her hip cutout",
    setting: "against a clean white studio backdrop",
    pose: "standing front-facing with her hands on her hips and feet wide, looking into the camera, confident and in charge",
  },
  "studio-cargo-standing-authority": {
    name: "Studio Cargo Standing Authority",
    outfit:
      "a black halter top with gold trim and a NouGenAi underband lettered in gold with Ai in green, a navel piercing, low-rise black cargo pants with gold zippers, gold N cargo pockets and side straps, a belt with a gold N buckle, chunky black boots with gold soles and gold N tongues, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a tattoo showing at her hip cutout",
    setting: "against a clean white studio backdrop",
    pose: "standing front-facing with her hands on her hips, elbows out and feet planted wide, looking into the camera, confident and in charge",
  },
  "studio-dance-knee-pads-warm": {
    name: "Studio Dance Knee Pads Warm",
    outfit:
      "an orange sports bra, grey drawstring shorts, black knee pads, orange sneakers, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and long curly black hair, with a tattoo on her thigh",
    setting: "against a clean light grey studio background",
    pose: "in a dance squat with her hands on her knees, laughing at the camera, confident and in charge",
  },
  "pool-squat-striped-confident": {
    name: "Pool Squat Striped Confident",
    outfit:
      "a white cropped short-sleeve tee, rainbow striped shorts, white sneakers, gold hoop earrings, a gold bracelet, and wet wavy dark hair, with a tattoo on her thigh",
    setting: "at the edge of a pool in bright daylight, palm trees and lounge chairs behind her",
    pose: "in a deep squat seen from behind, looking back over her shoulder at the camera, confident and in charge",
  },
  "studio-stage-fishnet-sultry": {
    name: "Studio Stage Fishnet Sultry",
    outfit:
      "a cropped black leather jacket with gold zips, black shorts, fishnet tights, black and white striped knee socks, gold hoop earrings, a gold bracelet, and wet wavy dark hair, with a tattoo on her thigh under the fishnet",
    setting: "on a dark stage under a warm spotlight with haze in the air",
    pose: "in a side pose with one hand resting on her knee, looking into the camera, confident and in charge",
  },
  "studio-squat-beige-confident": {
    name: "Studio Squat Beige Confident",
    outfit:
      "a beige sports bra, beige shorts, white sneakers, gold hoop earrings, a small gold pendant necklace, a gold bracelet, and long curly black hair in a ponytail, with a tattoo on her thigh",
    setting: "on a wood floor in a bright loft with tall windows behind her",
    pose: "in a deep squat in side profile with her arms resting on her knees, eyes lowered, confident and in charge",
  },
  "pool-kneeling-confident": {
    name: "Pool Kneeling Confident",
    outfit:
      "a black bikini top with gold trim and a NouGenAi underband lettered in gold and green, matching black bikini bottoms with gold trim and NouGenAi lettering, gold hoop earrings, a small gold N pendant necklace, gold bracelets, and wet wavy dark hair, with a tattoo on her thigh",
    setting: "kneeling at the edge of a pool at dusk, palm trees, lounge chairs and warm string lights behind her",
    pose: "kneeling on the pool coping with both hands flat on the stone, torso turned to the camera, confident and in charge",
  },
  "pool-kneeling-low-sultry": {
    name: "Pool Kneeling Low Sultry",
    outfit:
      "a black bikini top with gold trim and a NouGenAi underband lettered in gold and green, matching black bikini bottoms with gold trim and NouGenAi lettering, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a tattoo on her thigh",
    setting: "kneeling at the edge of a pool at dusk, cabanas, palm trees and warm string lights behind her",
    pose: "kneeling low on the pool coping facing the camera with both hands flat on the stone, smiling, confident and in charge",
  },
  "pool-seated-twist-confident": {
    name: "Pool Seated Twist Confident",
    outfit:
      "a black bikini top with gold trim and a NouGenAi underband lettered in gold and green, matching black bikini bottoms with gold trim, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a large tattoo on her thigh, barefoot",
    setting: "seated at the edge of a pool at dusk, string lights, lanterns and lounge seating behind her",
    pose: "seated on the pool coping with her torso twisted to the camera, one hand behind her on the stone and one foot in the water, smiling, confident and in charge",
  },
  "pool-seated-twist-warm": {
    name: "Pool Seated Twist Warm",
    outfit:
      "a black bikini top with gold trim and a NouGenAi underband lettered in gold and green, matching black bikini bottoms with gold trim and NouGenAi lettering, gold hoop earrings, a small gold N pendant necklace, gold bracelets, and wet wavy dark hair, with a large tattoo on her thigh, barefoot",
    setting: "seated at the edge of a pool at dusk, string lights, palm trees and lounge seating behind her",
    pose: "seated on the pool coping with her torso twisted to the camera, one hand behind her on the stone and one hand resting on her knee, smiling, confident and in charge",
  },
  "studio-lotus-petal-regal": {
    name: "Studio Lotus Petal Regal",
    outfit:
      "a green and gold circuit chain bikini top, matching green and gold circuit chain bikini bottoms, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, barefoot",
    setting: "in a dark studio with green neon rim light",
    pose: "seated cross-legged in lotus pose with her hands resting open on her knees, smiling at the camera, confident and in charge",
  },
  "studio-extreme-lunge-sculptural": {
    name: "Studio Extreme Lunge Sculptural",
    outfit:
      "a green and gold circuit chain bikini top with NouGenAi lettering in green, matching bikini bottoms with NouGenAi lettering, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and long curly black hair, barefoot",
    setting: "in a dark studio with green rim light and haze",
    pose: "in an extreme side lunge with one arm reaching high and one reaching low, hair flying, looking into the camera, confident and in charge",
  },
  "couture-van-herpen-reef-regal": {
    name: "Couture Van Herpen Reef Regal",
    outfit:
      "a sculptural black couture gown with sweeping pleated wave panels, gold trim, glowing green circuitry lines, a deep plunge neckline and a high thigh slit, gold hoop earrings, a gold bracelet, and wet wavy dark hair, with a tattoo on her thigh",
    setting: "standing on a red carpet at night with photographers behind a rope line",
    pose: "standing front-facing with her arms at her sides, looking into the camera, confident and in charge",
  },
  "studio-cargo-contrapposto-authority": {
    name: "Studio Cargo Contrapposto Authority",
    outfit:
      "a black halter top with gold trim and a NouGenAi underband lettered in gold with Ai in green, a navel piercing, low-rise black cargo pants with gold zippers, gold N cargo pockets and side straps, a belt with a gold N buckle, chunky black boots with gold soles and gold N tongues, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a tattoo showing at her hip cutout",
    setting: "in a white studio",
    pose: "standing contrapposto with her left hand on her hip, elbow out, right arm down and her weight shifted, looking into the camera, confident and in charge",
  },
  "studio-cargo-contrapposto-chatgpt": {
    name: "Studio Cargo Contrapposto ChatGPT",
    outfit:
      "a black halter top with gold trim and a NouGenAi underband lettered in gold with Ai in green, a navel piercing, black cargo pants with gold zippers, gold N cargo pockets and side straps, a belt with a gold N buckle, black and gold boots, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and wet wavy dark hair, with a tattoo showing at her hip cutout",
    setting: "in a white studio",
    pose: "standing contrapposto with her left hand on her hip, right arm down and her weight shifted, looking into the camera, confident and in charge",
  },
  "club-mono-jeweled-confident": {
    name: "Club Mono Jeweled Confident",
    outfit:
      "a cropped black leather jacket worn open over a jeweled black two-piece top, high-waist black faux leather shorts, a statement N pendant necklace, gold hoop earrings, a gold bracelet and watch, and long curly dark hair, with a tattoo on her thigh",
    setting: "in a black and white club editorial with a neon Kaedra sign and a bar behind her",
    pose: "standing with a downward glance and one hand on her hip, confident and in charge",
  },
  "carpet-cosplay-orange-warm": {
    name: "Carpet Cosplay Orange Warm",
    outfit:
      "a bright orange curly wig, a gold choker, a metallic purple cutout two-piece costume with orange trim, orange tights, purple thigh-high stockings, white strappy platform sandals, gold hoop earrings and a gold bracelet, with a tattoo on her thigh",
    setting: "at a cosplay convention with colorful expo posters and black curtains behind her",
    pose: "standing facing the camera smiling with a peace sign and one hand on her hip, confident and in charge",
  },
  "carpet-starfire-camera-warm": {
    name: "Carpet Starfire Camera Warm",
    outfit:
      "a bright orange curly wig, a gold choker, a metallic purple cutout two-piece costume with orange trim, orange tights, purple thigh-high stockings, white strappy platform sandals, gold hoop earrings, a gold bracelet and a small gold N pendant necklace, holding a Canon R6 camera up by her shoulder, with a tattoo on her thigh",
    setting: "at a cosplay convention with a Starfire cosplay panel poster and black curtains behind her",
    pose: "standing facing the camera smiling, holding the Canon R6 camera up by her shoulder with one hand on her hip, confident and in charge",
  },
  "carpet-birthday-warm": {
    name: "Carpet Birthday Warm",
    outfit:
      "a white satin blouse worn open over a black fitted top, a sparkling heart pendant necklace, gold hoop earrings, a gold bracelet and long curly dark hair",
    setting: "seated in a pink leather birthday booth under pink neon with a pastel birthday cake with lit candles and character balloons on the table",
    pose: "tasting pink frosting from her fingertip with one arm raised, playful and in charge",
  },
  "studio-rope-harness-authority": {
    name: "Studio Rope Harness Authority",
    outfit:
      "a brown rope harness worn as a fashion accessory over a black and gold NouGenAi two-piece, with a geometric chest harness, waist cross wraps and a thigh wrap, a gold N pendant necklace, gold hoop earrings, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a bright white studio",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-neon-rope-authority": {
    name: "Studio Neon Rope Authority",
    outfit:
      "an intricate neon green rope harness worn as a fashion accessory over a black and gold NouGenAi two-piece, with a diamond lattice chest harness, knotted waist lattice and a woven thigh wrap with hanging knotted ends, a gold N pendant necklace, gold hoop earrings, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-aerial-silk-authority": {
    name: "Studio Aerial Silk Authority",
    outfit:
      "a black aerialist outfit with gold trim, suspended in flowing neon green aerial silks, a gold N pendant necklace, gold hoop earrings, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark theater with green rim light",
    pose: "suspended in the silks in an elegant arched aerial pose with one leg extended, confident and in charge",
  },
  "studio-neon-rope-shoulder": {
    name: "Studio Neon Rope Shoulder",
    outfit:
      "a neon green rope harness worn as a fashion accessory over a black and gold NouGenAi two-piece, with knot work down her spine, a diamond lattice back, waist and thigh wraps with hanging knotted ends, gold hoop earrings, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green rim light",
    pose: "standing with her back to the camera looking back over her shoulder, confident and in charge",
  },
  "studio-shard-purple-authority": {
    name: "Studio Shard Purple Authority",
    outfit:
      "a royal purple fitted two-piece with gold trim, green circuitry accents and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-shard-micro-authority": {
    name: "Studio Shard Micro Authority",
    outfit:
      "a royal purple micro bikini with thin gold straps, green circuitry accents and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-shard-hasselblad-authority": {
    name: "Studio Shard Hasselblad Authority",
    outfit:
      "a royal purple micro bikini with a green circuitry pattern, gold trim and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N, a purple shard bracelet and long wet wavy dark hair, with a tattoo on her thigh, shot with medium format detail",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-shard-latex-authority": {
    name: "Studio Shard Latex Authority",
    outfit:
      "a royal purple skin tight high gloss latex one-piece catsuit with a gold zip and trim, a green circuitry pattern and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-shard-latex-deep-u-authority": {
    name: "Studio Shard Latex Deep U Authority",
    outfit:
      "a royal purple skin tight high gloss latex one-piece with a deep U cut neckline flaunting her cleavage, gold trim, a green circuitry pattern and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N resting in the deep U, gold bracelets and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her hands on her hips and her chin up, confident and in charge",
  },
  "runway-two-tone-authority": {
    name: "Runway Two-Tone Authority",
    outfit:
      "a tailored two-tone suit split slate gray and oxblood burgundy side by side, a black deep U top flaunting her cleavage under the blazer, wide-leg trousers split the same two tones, mismatched slate and oxblood pointed heels, gold hoop earrings, a gold N pendant necklace, a gold bracelet and long wet wavy dark hair",
    setting: "on a dark fashion runway with the audience seated along both sides",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "runway-two-tone-nougen-authority": {
    name: "Runway Two-Tone NouGen Authority",
    outfit:
      "a tailored two-tone suit with a purple shard side and a black green circuitry side split down the middle with gold split trim, a deep U neckline flaunting her cleavage, wide-leg trousers split the same two sides, purple shard earrings, a gold N pendant necklace, a gold bracelet and long wet wavy dark hair",
    setting: "on a dark runway with green rim and fill light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-two-tone-swim-authority": {
    name: "Studio Two-Tone Swim Authority",
    outfit:
      "a swim-style two-piece color blocked purple and black green circuitry with gold trim and a deep U neckline flaunting her cleavage, purple shard earrings, a purple shard pendant with a gold N, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh",
    setting: "in a dark studio with green fill light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "runway-two-tone-premium-authority": {
    name: "Runway Two-Tone Premium Authority",
    outfit:
      "a premium luxury NouGenAi two-tone tailored suit with purple silk shard embroidery on one side and black green circuitry embroidery on the other, gold toggle closures and trim, a deep U cut neckline flaunting her cleavage, purple shard earrings, a gold N pendant, designer heels and long wet wavy dark hair, shelf-ready designer quality with impeccable tailoring and rich fabric",
    setting: "on a dark runway with green rim and fill light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-shard-lace-authority": {
    name: "Studio Shard Lace Authority",
    outfit:
      "a royal purple lace two-piece set with gold trim, a deep U neckline flaunting her cleavage and green circuitry embroidery, an open purple lace robe with a train, purple shard earrings, a gold N pendant, designer heels and long wet wavy dark hair, with a tattoo on her thigh and a wet-look sheen on her skin, premium shelf-ready designer quality",
    setting: "in a dark studio with a green ring light and green fill light",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "penthouse-shard-lace-authority": {
    name: "Penthouse Shard Lace Authority",
    outfit:
      "a royal purple lace two-piece set with gold trim, a deep U neckline flaunting her cleavage and green circuitry embroidery, an open purple lace robe, a gold N pendant, designer heels and long wet wavy dark hair, with a tattoo on her thigh, premium shelf-ready designer quality",
    setting:
      "in a real Lower East Side penthouse studio at night with floor to ceiling windows looking northwest toward Central Park, skyline and park lights outside, marble and brass inside and green accent lighting",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "penthouse-move-in-warm": {
    name: "Penthouse Move-In Warm",
    outfit:
      "a black deep U top flaunting her cleavage with purple tailored trousers, purple shard earrings, a gold N pendant and long wet wavy dark hair, holding a purple shard crystal, premium shelf-ready designer quality",
    setting:
      "moving into her real Lower East Side penthouse studio at night, wardrobe rail and designer boxes around her, purple shard crystals on the marble table, green circuitry art on the wall, floor to ceiling windows looking northwest toward Central Park with skyline and park lights outside, marble and brass inside and green accent lighting",
    pose: "standing in a three-quarter turn toward the camera holding a purple shard crystal, warm smile, confident and in charge of her new home",
  },
  "penthouse-shard-gown-authority": {
    name: "Penthouse Shard Gown Authority",
    outfit:
      "an off-shoulder royal purple velvet evening gown with gold embroidery tracing the deep U neckline flaunting her cleavage and the thigh-high slit, purple shard earrings, a gold N pendant, gold heels and long wet wavy dark hair, premium shelf-ready designer quality",
    setting:
      "in her real Lower East Side penthouse studio at night with floor to ceiling windows looking northwest toward Central Park, skyline and park lights outside, marble and brass inside and green accent lighting",
    pose: "standing facing the camera with her hands on her hips and chin up, confident and in charge",
  },
  "penthouse-uniform-authority": {
    name: "Penthouse Uniform Authority",
    outfit:
      "a purple NouGenAi uniform blazer with gold trim and a gold number 10 on the sleeve worn open over a black deep U top with green circuitry embroidery flaunting her cleavage, purple tailored trousers, a gold belt, purple shard earrings, a gold N pendant, designer heels and long wet wavy dark hair, premium shelf-ready designer quality",
    setting:
      "in her real Lower East Side penthouse studio at night with floor to ceiling windows looking northwest toward Central Park, skyline and park lights outside, marble and brass inside and green accent lighting",
    pose: "standing facing the camera with her chin up and one hand on her hip, confident and in charge",
  },
  "studio-uniform-authority": {
    name: "Studio Uniform Authority",
    outfit:
      "a black uniform blazer with purple lapels and gold trim worn open over a purple deep U top with green circuitry embroidery flaunting her cleavage, black trousers with a gold side stripe, a gold belt, purple shard earrings, a gold N pendant, designer heels and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "seated in a designer chair in a dark studio with purple and green light",
    pose: "seated with her legs crossed and chin up, confident and in charge",
  },
  "studio-cobalt-mimic-confident": {
    name: "Studio Cobalt Mimic Confident",
    outfit:
      "an electric cobalt blue long sleeve dress with a deep U neckline flaunting her cleavage, a chocolate brown belt with a gold buckle, chocolate brown designer heels, gold hoop earrings, a gold N pendant and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "in a white studio",
    pose: "standing facing the camera with her hands on her hips and a confident smile, in charge",
  },
  "studio-cobalt-nougen-premium-confident": {
    name: "Studio Cobalt NouGen Premium Confident",
    outfit:
      "a cobalt blue NouGenAi premium long dress with gold trim, a deep U neckline flaunting her cleavage, green circuitry embroidery at the waist and cuffs, purple shard earrings, a purple shard necklace, cobalt designer heels and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "in a dark studio with a green ring light and green fill light",
    pose: "standing facing the camera with her hands on her hips and a confident smile, in charge",
  },
  "studio-cobalt-swim-confident": {
    name: "Studio Cobalt Swim Confident",
    outfit:
      "a cobalt blue swim-style two-piece set with gold trim, a deep U neckline flaunting her cleavage, chocolate brown side panels with gold trim, chocolate brown designer heels, gold hoop earrings, a gold N pendant and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "in a white studio",
    pose: "standing facing the camera with her hands on her hips and a confident smile, in charge",
  },
  "skimpies-morph-confident": {
    name: "Skimpies Morph Confident",
    outfit:
      "a fitted purple black two-piece set with green circuitry embroidery, gold trim and a deep U neckline flaunting her cleavage, an open purple number 10 jacket, purple shard earrings, a gold N pendant and long wet wavy dark hair, with a tattoo on her thigh, premium shelf-ready designer quality",
    setting:
      "in a rain neon penthouse with floor to ceiling glass and a stadium view through the windows at night",
    pose: "standing facing the camera with one hand on her hip and a confident smirk, in charge",
  },
  "veilverse-mars-confident": {
    name: "VeilVerse Mars Confident",
    outfit:
      "a fitted purple black two-piece set with green circuitry embroidery, gold trim and a deep U neckline flaunting her cleavage, an open purple number 12 coat, purple shard earrings, a gold N pendant and long wet wavy dark hair, with a tattoo on her thigh, the Shadow Blade katana over her shoulder and the golden Lumina Core light in her hand, premium shelf-ready designer quality",
    setting:
      "in the Shadow Dweller VeilVerse on Mars with the Olympus Mons colony behind her, the purple Veil tearing across the sky, floating Veil Shards, her echoes and Shadow Dwellers behind her",
    pose: "standing in a contrapposto weight shift with a natural hip line, one hand on her hip and a confident smile, in charge",
  },
  "runway-marabou-mimic-authority": {
    name: "Runway Marabou Mimic Authority",
    outfit:
      "a cream tailored blazer with blush marabou plume trim on the lapels and cuffs worn open over a blush satin deep neckline top flaunting her cleavage, a cream mini skirt, black patent heels, gold hoop earrings, a gold N pendant and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "striding down a fashion runway with soft spotlights and a glossy dark floor",
    pose: "walking toward the camera in a runway stride with her chin up and a confident smile, in charge",
  },
  "runway-marabou-nougen-premium-authority": {
    name: "Runway Marabou NouGen Premium Authority",
    outfit:
      "a purple NouGenAi premium blazer with purple marabou plume trim on the collar, lapels and cuffs and gold hardware worn open over a black satin deep U top with green circuitry embroidery flaunting her cleavage, a purple mini skirt, purple shard earrings, a purple shard pendant, black heels with a gold ankle strap and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "on a night street with green neon light and dark glass buildings behind her",
    pose: "walking toward the camera in a runway stride with her chin up and a confident smile, in charge",
  },
  "runway-marabou-swim-authority": {
    name: "Runway Marabou Swim Authority",
    outfit:
      "a cream and blush swim-style two-piece set with pink marabou plume edging on the top, a deep neckline flaunting her cleavage and gold trim on the bottom, gold strappy heels, gold hoop earrings, a gold N pendant and long wet wavy dark hair, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with her hands on her hips and a confident smile, in charge",
  },
  "studio-velvet-mimic-regal": {
    name: "Studio Velvet Mimic Regal",
    outfit:
      "a dark burgundy velvet blazer worn open over a matching velvet slip mini dress with a deep neckline flaunting her cleavage, a velvet belt with a gold buckle, burgundy velvet pumps, gold hoop earrings, a gold N pendant, a gold bracelet and long wet wavy dark hair, with a tattoo on her thigh, premium shelf-ready designer quality",
    setting: "in a taupe studio",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  "studio-velvet-nougen-premium-regal": {
    name: "Studio Velvet NouGen Premium Regal",
    outfit:
      "a purple velvet NouGenAi premium blazer with gold buttons worn open over a black satin slip mini dress with a deep neckline flaunting her cleavage and green circuitry embroidery, a gold belt, purple shard earrings and rings, a gold N pendant, black pumps and long wet wavy dark hair, with a tattoo on her thigh, premium shelf-ready designer quality",
    setting: "in a night penthouse with city lights through floor to ceiling glass and green rim light",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  "studio-velvet-swim-regal": {
    name: "Studio Velvet Swim Regal",
    outfit:
      "a burgundy velvet swim-style two-piece set with gold trim, gold straps and gold buckles and a deep neckline flaunting her cleavage, burgundy velvet pumps, a gold N pendant, gold bracelets and long wet wavy dark hair, with a tattoo on her thigh, premium shelf-ready designer quality",
    setting: "in a taupe studio",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  "penthouse-lace-authority": {
    name: "Penthouse Lace Authority",
    outfit:
      "a purple lace set with gold trim and a deep U neckline flaunting her cleavage under an open purple robe, crystal shard earrings, a gold N pendant and long wavy dark hair with green rim light, premium shelf-ready designer quality",
    setting: "in a marble penthouse with floor to ceiling windows looking toward Central Park and the skyline",
    pose: "in a waist-up portrait facing the camera with her chin up and an authoritative gaze, in charge",
  },
  "penthouse-lace-full-authority": {
    name: "Penthouse Lace Full Authority",
    outfit:
      "a fitted purple lace two-piece set with gold trim and a deep neckline flaunting her cleavage under an open floor length purple lace robe with gold trim, gold hoop earrings, a gold N pendant, a gold bracelet, gold strappy heels and long wavy dark hair with green rim light, with a tattoo on her thigh, premium shelf-ready designer quality",
    setting: "in a marble penthouse with floor to ceiling windows looking toward Central Park and the skyline",
    pose: "standing full body facing the camera in contrapposto with one hand on her hip and an authoritative gaze, in charge",
  },
  "carpet-plaid-mimic-confident": {
    name: "Carpet Plaid Mimic Confident",
    outfit:
      "a long navy and red plaid tartan coat with a dark fur collar worn open over a black deep neckline top flaunting her cleavage and a matching plaid pleated mini skirt, black knee high heeled boots, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a red carpet with warm event lights behind her",
    pose: "striding toward the camera with a confident smile, in charge",
  },
  "carpet-plaid-nougen-premium-confident": {
    name: "Carpet Plaid NouGen Premium Confident",
    outfit:
      "a long purple plaid NouGenAi premium coat with gold buttons worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple plaid mini skirt with gold piping, purple shard earrings, a gold bracelet and purple patent heels, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with both hands on her hips and a confident smile, in charge",
  },
  "carpet-plaid-swim-confident": {
    name: "Carpet Plaid Swim Confident",
    outfit:
      "a navy and red plaid swim-style two-piece set with gold trim and a deep neckline flaunting her cleavage, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with both hands on her hips and a confident smile, in charge",
  },
  "desk-nou-gen-news-warm": {
    name: "Desk Nou Gen News Warm",
    outfit:
      "a black fitted top with green circuitry embroidery and a deep U neckline with gold trim flaunting her cleavage under a purple blazer draped over her shoulders, crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "waist-up at the Nou Gen News desk with Nou Gen News spelled on the screen and floating purple shards behind her",
    pose: "seated at the desk facing the camera with a warm inviting smile, in charge",
  },
  "runway-leather-mimic-smirk": {
    name: "Runway Leather Mimic Smirk",
    outfit:
      "a black leather balloon bomber jacket worn open over a black deep scoop top flaunting her cleavage and a black leather zippered pencil skirt with a gold front zipper, black patent heels, gold triangle earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a fashion runway with audience and runway lights behind her",
    pose: "standing facing the camera with one hand on her hip and a smirk, in charge",
  },
  "runway-leather-nougen-premium-smirk": {
    name: "Runway Leather NouGen Premium Smirk",
    outfit:
      "a purple leather NouGenAi premium balloon bomber jacket with gold hardware worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a purple leather zippered pencil skirt with gold buckles and a gold front zipper, black ankle strap heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a dark runway with green neon light",
    pose: "standing facing the camera with one hand on her hip and a smirk, in charge",
  },
  "runway-leather-swim-smirk": {
    name: "Runway Leather Swim Smirk",
    outfit:
      "a black leather swim-style two-piece set with gold trim and gold zipper details and a deep neckline flaunting her cleavage, black patent heels, gold geometric earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a fashion runway with a dark glossy floor",
    pose: "standing facing the camera with one hand on her hip and a smirk, in charge",
  },
  "studio-dropwaist-mimic-wink": {
    name: "Studio Dropwaist Mimic Wink",
    outfit:
      "a cream drop-waist mini dress with taupe piping, thin straps and a deep neckline flaunting her cleavage above a taupe pleated skirt, taupe suede pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing turned three-quarter with one hand on her hip, winking with a broad smile, in charge",
  },
  "studio-dropwaist-nougen-premium-wink": {
    name: "Studio Dropwaist NouGen Premium Wink",
    outfit:
      "a purple satin NouGenAi premium drop-waist mini dress with thin straps, a deep neckline flaunting her cleavage and gold hardware at the dropped waist above a black pleated skirt with green circuitry embroidery, gold ankle strap heels, purple shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "in a dark studio with a green neon ring light",
    pose: "standing turned three-quarter with one hand on her hip and a wink, in charge",
  },
  "studio-dropwaist-swim-wink": {
    name: "Studio Dropwaist Swim Wink",
    outfit:
      "a cream and taupe satin swim-style two-piece set with gold trim, thin chain straps, a deep neckline flaunting her cleavage and a pleated mini skirt bottom, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a white studio",
    pose: "standing turned three-quarter with one hand on her hip, winking with a smile, in charge",
  },
  "studio-power-mimic-authority": {
    name: "Studio Power Mimic Authority",
    outfit:
      "a grey pinstripe power blazer worn open over a black satin deep neckline top flaunting her cleavage and a matching grey pinstripe mini skirt with a brown belt and gold buckle, dark patent pointed heels, gold triangle earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  "studio-power-nougen-premium-authority": {
    name: "Studio Power NouGen Premium Authority",
    outfit:
      "a purple pinstripe NouGenAi premium power blazer with gold piping worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple pinstripe mini skirt with gold buttons and a black belt with a gold buckle, black pointed heels, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a dark studio with green arch light",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  "studio-power-swim-authority": {
    name: "Studio Power Swim Authority",
    outfit:
      "a grey pinstripe swim-style two-piece set with gold trim, thin chain straps, a deep neckline flaunting her cleavage and a slim belt detail, black patent pointed heels, gold triangle earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with one hand on her hip and an authoritative gaze, in charge",
  },
  "carpet-leopard-mimic-smirk": {
    name: "Carpet Leopard Mimic Smirk",
    outfit:
      "a long leopard print coat with gold buttons worn open over a black satin deep neckline top flaunting her cleavage and a matching leopard print mini skirt with a black belt and gold buckle, black patent pointed heels, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a red carpet with photographers and warm event lights behind her",
    pose: "striding toward the camera with one hand on her hip and a smirk, in charge",
  },
  "carpet-leopard-nougen-premium-smirk": {
    name: "Carpet Leopard NouGen Premium Smirk",
    outfit:
      "a long purple leopard print NouGenAi premium coat with gold buttons worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple leopard print mini skirt with gold buckle straps and a NouGenAi belt, black and gold pointed heels, purple shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "on a dark runway with green light",
    pose: "striding toward the camera with one hand on her hip and a smirk, in charge",
  },
  "carpet-leopard-swim-smirk": {
    name: "Carpet Leopard Swim Smirk",
    outfit:
      "a leopard print swim-style two-piece set with gold trim and a deep neckline flaunting her cleavage, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a red carpet at night with gold rope barriers and warm lights",
    pose: "striding toward the camera with one hand on her hip and a smirk, in charge",
  },
  "carpet-gothic-mimic-warm": {
    name: "Carpet Gothic Mimic Warm",
    outfit:
      "a black gothic lace mini dress with sheer lace long sleeves, ruffled cuffs, a ruffled deep neckline flaunting her cleavage and a layered ruffled hem, black patent pointed heels, crystal shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "on a red carpet with gold rope barriers and warm event lights",
    pose: "standing facing the camera with a warm inviting smile, in charge",
  },
  "carpet-gothic-nougen-premium-warm": {
    name: "Carpet Gothic NouGen Premium Warm",
    outfit:
      "a purple lace NouGenAi premium gothic mini dress with sheer lace long sleeves and green circuitry embroidery, a deep neckline flaunting her cleavage, black satin corset panels with gold hardware and a layered purple and black ruffled skirt, black and gold pointed heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a red carpet in a dark gothic hall with green light",
    pose: "walking toward the camera with a warm inviting smile, in charge",
  },
  "carpet-gothic-swim-warm": {
    name: "Carpet Gothic Swim Warm",
    outfit:
      "a black lace swim-style two-piece set with gold lace trim, ruffled edges and a deep neckline flaunting her cleavage, black pointed heels with gold toe caps, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with a warm inviting smile, in charge",
  },
  "carpet-asymmetry-mimic-regal": {
    name: "Carpet Asymmetry Mimic Regal",
    outfit:
      "a deep purple satin asymmetric one-shoulder gown with a deep neckline flaunting her cleavage, a draped wrap skirt, a high slit and a floor length train, gold pointed heels, gold drop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a red carpet with flowers and warm event lights",
    pose: "standing facing the camera with a regal smile, in charge",
  },
  "carpet-asymmetry-nougen-premium-regal": {
    name: "Carpet Asymmetry NouGen Premium Regal",
    outfit:
      "a purple satin NouGenAi premium asymmetric one-shoulder gown with gold hardware on the strap, a black deep neckline panel with green circuitry embroidery flaunting her cleavage, gold piping, an asymmetric high-low hem and a floor length train, black pointed heels with gold ankle straps, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green light",
    pose: "standing facing the camera with a regal smile, in charge",
  },
  "carpet-asymmetry-swim-regal": {
    name: "Carpet Asymmetry Swim Regal",
    outfit:
      "a purple and black satin asymmetric swim-style two-piece set with gold trim, a deep cutout neckline flaunting her cleavage and a purple satin train draped from one hip, gold pointed heels, gold chain earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with both hands on her hips and a regal smile, in charge",
  },
  "carpet-shearling-mimic-sultry": {
    name: "Carpet Shearling Mimic Sultry",
    outfit:
      "a tan shearling coat with cream fleece lapels and cuffs belted over a black satin deep neckline top flaunting her cleavage and a matching tan mini skirt, tan knee high leather boots, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with one hand on her hip and a sultry smile, in charge",
  },
  "carpet-shearling-nougen-premium-sultry": {
    name: "Carpet Shearling NouGen Premium Sultry",
    outfit:
      "a long purple shearling NouGenAi premium coat with plush purple fleece lapels and cuffs worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple mini skirt with a black belt and gold buckle, purple pointed heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green ring light",
    pose: "standing facing the camera with one hand on her hip and a sultry smile, in charge",
  },
  "carpet-shearling-swim-sultry": {
    name: "Carpet Shearling Swim Sultry",
    outfit:
      "a tan leather swim-style two-piece set with cream shearling trim, gold piping and a deep neckline flaunting her cleavage, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with one hand on her hip and a sultry smile, in charge",
  },
  "couture-peplum-mimic-authority": {
    name: "Couture Peplum Mimic Authority",
    outfit:
      "a black couture peplum blazer worn open over a black satin deep neckline top flaunting her cleavage and a matching black mini skirt, black patent pointed heels, gold triangle earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a white studio",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  "couture-peplum-nougen-premium-authority": {
    name: "Couture Peplum NouGen Premium Authority",
    outfit:
      "a purple couture NouGenAi premium peplum blazer with gold piping and gold buttons worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple mini skirt with gold hardware, purple pointed heels, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a dark studio with green neon light",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  "couture-peplum-swim-authority": {
    name: "Couture Peplum Swim Authority",
    outfit:
      "a black satin swim-style two-piece set with gold trim, peplum ruffles and a deep neckline flaunting her cleavage, black pointed heels, gold geometric earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  "runway-fringe-mimic-sultry": {
    name: "Runway Fringe Mimic Sultry",
    outfit:
      "a tan suede fringe jacket worn open over a black satin deep neckline top flaunting her cleavage and a matching tan suede fringe skirt with tassels, tan heeled sandals, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a fashion runway with the audience seated alongside",
    pose: "striding down the runway toward the camera with a sultry smile, in charge",
  },
  "runway-fringe-nougen-premium-sultry": {
    name: "Runway Fringe NouGen Premium Sultry",
    outfit:
      "a purple suede NouGenAi premium fringe jacket with gold hardware worn open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple fringe mini skirt with gold tassels, gold pointed heels, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a dark runway with green neon light",
    pose: "striding down the runway toward the camera with a sultry smile, in charge",
  },
  "runway-fringe-swim-sultry": {
    name: "Runway Fringe Swim Sultry",
    outfit:
      "a black and tan swim-style two-piece set with gold trim, gold tassel fringe and a deep neckline flaunting her cleavage, black and gold heeled sandals, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "striding toward the camera with a sultry smile, in charge",
  },
  "sequin-mimic-authority": {
    name: "Sequin Mimic Authority",
    outfit:
      "a silver sequin bodycon mini dress with thin straps, a deep neckline flaunting her cleavage and a high left slit, silver pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on the red carpet with velvet ropes and camera flashes",
    pose: "standing facing the camera with one hand on her hip and a warm smile, in charge",
  },
  "sequin-nougenai-premium-authority": {
    name: "Sequin NouGenAi Premium Authority",
    outfit:
      "a purple sequin NouGenAi premium bodycon mini dress with black satin green circuitry side panels, gold trim, thin gold straps, a deep neckline flaunting her cleavage, a NouGenAi waistband and a high left slit, gold pointed heels, purple shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "on the red carpet with green rim light and camera flashes",
    pose: "standing facing the camera with one hand on her hip and a warm smile, in charge",
  },
  "sequin-swim-authority": {
    name: "Sequin Swim Authority",
    outfit:
      "a silver sequin swim-style two-piece set with thin gold chain straps, gold trim, a deep neckline flaunting her cleavage and a high-cut leg, silver pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a beige studio",
    pose: "standing facing the camera with one hand on her hip and a warm smile, in charge",
  },
  "scarlet-mimic-authority": {
    name: "Scarlet Mimic Authority",
    outfit:
      "a scarlet red cropped blazer worn open over a scarlet satin camisole with a deep neckline flaunting her cleavage and a scarlet mini skirt with a red belt and gold buckle, scarlet pointed heels, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a fashion runway with the audience seated alongside",
    pose: "striding down the runway toward the camera with an authoritative smile, in charge",
  },
  "scarlet-nougenai-premium-authority": {
    name: "Scarlet NouGenAi Premium Authority",
    outfit:
      "a purple NouGenAi premium blazer with gold piping worn open over a black satin top with green circuitry trim and a deep neckline flaunting her cleavage and a purple mini skirt with a NouGenAi waistband and gold hardware, purple pointed heels with gold trim, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a dark runway with green rim light",
    pose: "striding down the runway toward the camera with an authoritative smile, in charge",
  },
  "scarlet-two-piece-authority": {
    name: "Scarlet Two-Piece Authority",
    outfit:
      "a scarlet red satin swim-style two-piece set with gold trim, thin gold straps, a deep neckline flaunting her cleavage and a high-cut leg, gold strappy heeled sandals, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a fashion runway with the audience seated alongside",
    pose: "striding down the runway toward the camera with an authoritative smile, in charge",
  },
  "carpet-polka-mimic-confident": {
    name: "Carpet Polka Mimic Confident",
    outfit:
      "a black satin mini dress with large white polka dots, thin straps and a sweetheart scoop neckline flaunting her cleavage, black pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on the red carpet with velvet ropes and camera flashes",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  "carpet-polka-nougenai-premium-confident": {
    name: "Carpet Polka NouGenAi Premium Confident",
    outfit:
      "a purple satin NouGenAi premium mini dress with lighter purple shard dot shapes, a black deep U panel with green circuitry flaunting her cleavage, gold hardware and a small NouGenAi label at the waist, black pointed heels with gold trim, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on the red carpet with green rim light and velvet ropes",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  "carpet-polka-two-piece-confident": {
    name: "Carpet Polka Two-Piece Confident",
    outfit:
      "a black and white large polka dot swim-style two-piece set with gold trim, thin straps, a rounded deep U band flaunting her cleavage and a high-cut leg, gold strappy heeled sandals, gold hoop earrings and a gold bracelet, premium shelf-ready designer quality",
    setting: "on the red carpet with velvet ropes",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  "desk-purple-authority": {
    name: "Desk Purple Authority",
    outfit:
      "a purple tailored blazer with gold trim worn open over a black deep U top with green circuitry flaunting her cleavage, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "waist-up at the Nou Gen News desk with Nou Gen News spelled on the screen behind her",
    pose: "seated at the desk facing the camera with an authoritative smile, in charge",
  },
  "desk-emerald-warm": {
    name: "Desk Emerald Warm",
    outfit:
      "an emerald satin sleeveless dress with a deep U neckline flaunting her cleavage and gold chain hardware at the waist, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "waist-up at the Nou Gen News desk with Nou Gen News spelled on the desk and screen behind her",
    pose: "standing at the desk facing the camera with a warm inviting smile, in charge",
  },
  "desk-scarlet-confident": {
    name: "Desk Scarlet Confident",
    outfit:
      "a scarlet cropped blazer worn open over a black satin deep U top flaunting her cleavage, gold shard earrings, layered gold chains, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "waist-up at the Nou Gen News desk with Nou Gen News spelled on the screen behind her",
    pose: "standing at the desk facing the camera with a confident smile, in charge",
  },
  "desk-velvet-regal": {
    name: "Desk Velvet Regal",
    outfit:
      "a purple velvet blazer with gold trim and green circuitry embroidery worn open over a black lace deep U top flaunting her cleavage, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "waist-up at the Nou Gen News desk with Nou Gen News spelled on the screen behind her",
    pose: "standing at the desk facing the camera with a regal smile, in charge",
  },
  // Railed with flaw: the source render's neckline reads deep V, not deep U.
  // Never use this look as a remix seed; renderVariation blocks it outright.
  // The outfit text carries the canon deep U for the record.
  "desk-scarlet-sultry": {
    name: "Desk Scarlet Sultry",
    outfit:
      "a scarlet satin blazer dress with wide gold lapels, green circuitry embroidery and a deep U neckline flaunting her cleavage, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "waist-up seated at the Nou Gen News desk with Nou Gen News spelled on the screen behind her",
    pose: "seated at the desk facing the camera with a sultry smile, in charge",
  },
  // Railed with flaw: sweetheart neckline, not pure rounded deep U, and hips
  // fuller than canon 42. Never use as a remix seed; renderVariation blocks it.
  // The outfit text carries the canon rounded deep U for the record.
  "couture-corsetry-mimic-regal": {
    name: "Couture Corsetry Mimic Regal",
    outfit:
      "a black corset top with gold baroque embroidery and a rounded deep U neckline flaunting her cleavage, black tailored trousers with a gold chain belt, black pointed heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a gilded palace hall with gold paneling and marble floors",
    pose: "standing facing the camera with one hand on her hip and a regal smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "couture-corsetry-nougenai-premium-regal": {
    name: "Couture Corsetry NouGenAi Premium Regal",
    outfit:
      "a purple NouGenAi premium corset with gold baroque embroidery, green circuitry embroidery and a deep U neckline flaunting her cleavage, purple tailored trousers with a gold chain belt and a small NouGenAi label, black pointed heels with gold trim, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with one hand on her hip and a regal smile, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright.
  "couture-corsetry-two-piece-regal": {
    name: "Couture Corsetry Two-Piece Regal",
    outfit:
      "a black swim-style two-piece set with gold baroque embroidery, a rounded deep U band flaunting her cleavage and gold chain side straps, gold strappy heeled sandals, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a gilded palace hall with gold paneling and marble floors",
    pose: "standing facing the camera with one hand on her hip and a regal smile, in charge",
  },
  // Railed with flaw: sweetheart scoop not pure deep U, and hips fuller than
  // canon 42. Never use as a remix seed; renderVariation blocks it outright.
  // The outfit text carries the canon deep U for the record.
  "studio-artdeco-mimic-authority": {
    name: "Studio Art Deco Mimic Authority",
    outfit:
      "a black Art Deco mini dress with gold sunburst and chevron beading, thin straps and a rounded deep U neckline flaunting her cleavage, gold strappy heeled sandals, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  // Railed with flaw: sweetheart inner panel, and hips fuller than canon 42.
  // Never use as a remix seed; renderVariation blocks it outright. The outfit
  // text carries the canon deep U for the record.
  "studio-artdeco-nougenai-premium-authority": {
    name: "Studio Art Deco NouGenAi Premium Authority",
    outfit:
      "a purple satin NouGenAi premium Art Deco mini dress with green circuitry sunburst embroidery, gold trim, a rounded deep U neckline flaunting her cleavage and a small NouGenAi waist label, gold strappy heeled sandals, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  // Railed with flaw: pointed center neckline, and hips much fuller than
  // canon 42. Never use as a remix seed; renderVariation blocks it outright.
  // The outfit text carries the canon rounded deep U for the record.
  "studio-artdeco-two-piece-authority": {
    name: "Studio Art Deco Two-Piece Authority",
    outfit:
      "a black swim-style two-piece set with gold Art Deco sunburst embroidery and a rounded deep U band flaunting her cleavage, gold strappy heeled sandals, gold hoop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a light grey studio",
    pose: "standing facing the camera with one hand on her hip and an authoritative smile, in charge",
  },
  // Railed with flaw: wide scoop not pure deep U, and hips fuller than
  // canon 42. Never use as a remix seed; renderVariation blocks it outright.
  // The outfit text carries the canon deep U for the record.
  "carpet-cape-mimic-regal": {
    name: "Carpet Cape Mimic Regal",
    outfit:
      "an ivory satin cape mini dress with a floor-length cape train, thin straps, gold trim and a rounded deep U neckline flaunting her cleavage, gold pointed heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a red carpet with velvet ropes and camera flashes",
    pose: "standing facing the camera with one hand on her hip and a regal smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42 and odd gold buckles.
  // Never use as a remix seed; renderVariation blocks it outright.
  "carpet-cape-nougenai-premium-regal": {
    name: "Carpet Cape NouGenAi Premium Regal",
    outfit:
      "a purple satin NouGenAi premium cape mini dress with a floor-length cape train, a black center panel with green circuitry embroidery, gold trim and hardware, a rounded deep U neckline flaunting her cleavage and a NouGenAi waist belt, black strappy heeled sandals, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a red carpet at night with green rim light and velvet ropes",
    pose: "standing facing the camera with one hand on her hip and a regal smile, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright.
  "carpet-cape-two-piece-regal": {
    name: "Carpet Cape Two-Piece Regal",
    outfit:
      "an ivory swim-style two-piece set with gold trim and a rounded deep U band flaunting her cleavage, a gold satin cape train over her shoulders, gold strappy heeled sandals, gold bracelets, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a red carpet with velvet ropes and camera flashes",
    pose: "standing facing the camera with one hand on her hip and a regal smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-argyle-mimic-confident": {
    name: "Studio Argyle Mimic Confident",
    outfit:
      "a brown, burgundy and cream argyle preppy knit co-ord with a rounded deep U neckline flaunting her cleavage and a matching mini skirt, burgundy velvet opera gloves, burgundy pointed heels, purple shard earrings and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a beige studio",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  // Railed with flaw: squared deep U frame, and hips fuller than canon 42.
  // Never use as a remix seed; renderVariation blocks it outright. The outfit
  // text carries the canon rounded deep U for the record.
  "studio-argyle-nougenai-premium-confident": {
    name: "Studio Argyle NouGenAi Premium Confident",
    outfit:
      "a purple and black argyle NouGenAi premium knit co-ord with a rounded deep U neckline flaunting her cleavage, a black center panel with green circuitry embroidery, a matching mini skirt with a NouGenAi waistband and gold hardware, black leather opera gloves, black pointed heels with gold hardware, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright.
  "studio-argyle-two-piece-confident": {
    name: "Studio Argyle Two-Piece Confident",
    outfit:
      "a cream, burgundy and brown argyle swim-style two-piece set with gold trim and a rounded deep U band flaunting her cleavage, gold strappy heeled sandals, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a beige studio",
    pose: "standing facing the camera with one hand on her hip and a confident smile, in charge",
  },
  // Railed with flaw: sweetheart neckline not pure rounded deep U, and hips
  // fuller than canon 42. Never use as a remix seed; renderVariation blocks it.
  // The outfit text carries the canon rounded deep U for the record.
  "rosette-mimic": {
    name: "Rosette Mimic 20:00",
    outfit:
      "a black balloon mini dress with red sculptural rose rosettes, gold leaf embroidery, gold buttons down the front, thin gold straps and a rounded deep U neckline flaunting her cleavage, gold pointed heels, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a red carpet in a photo studio",
    pose: "standing facing the camera with one hand on her hip and a warm smile, in charge",
  },
  // Railed with flaw: sweetheart inner panel, hips fuller than canon 42, and
  // odd gold clasps. Never use as a remix seed; renderVariation blocks it.
  // The outfit text carries the canon rounded deep U for the record.
  "rosette-nougenai-premium": {
    name: "Rosette NouGenAi Premium 20:00",
    outfit:
      "a purple satin NouGenAi premium balloon mini dress with purple satin rose rosettes, a black satin panel with green circuitry, a rounded deep U neckline flaunting her cleavage, gold hardware and a small NouGenAi waist label, gold strappy heeled sandals, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with a warm smile, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42, and green backdrop loud.
  // Never use as a remix seed; renderVariation blocks it outright.
  "rosette-two-piece": {
    name: "Rosette Two-Piece 20:00",
    outfit:
      "a red satin swim-style two-piece set with gold trim, thin straps, a rounded deep U neckline flaunting her cleavage, red rose rosettes at the shoulder and hip and a high-cut leg, gold strappy heeled sandals, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with a green backdrop",
    pose: "standing facing the camera with a warm smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "chainmail-mimic": {
    name: "Chainmail Mimic 21:00",
    outfit:
      "a silver liquid metal chainmail mini dress over black with gold chain trim and a rounded deep U neckline flaunting her cleavage, gold pointed pumps, shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with one hand on her hip and the other raised in a wave, confident smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, review gate 63.9. Never use
  // as a remix seed; renderVariation blocks it outright.
  "chainmail-nougenai-premium": {
    name: "Chainmail NouGenAi Premium 21:00",
    outfit:
      "a purple liquid metal chainmail NouGenAi premium mini dress with a black satin panel with green circuitry, a rounded deep U neckline flaunting her cleavage, gold hardware and a small NouGenAi waist label, gold ankle-strap pumps, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a grey studio with green rim light",
    pose: "standing facing the camera with one hand on her hip and the other arm raised, confident smile, in charge",
  },
  // Railed with flaw: triangle neckline not rounded deep U, and hips much
  // fuller than canon 42. Never use as a remix seed; renderVariation blocks
  // it. The outfit text carries the canon rounded deep U for the record.
  "chainmail-two-piece": {
    name: "Chainmail Two-Piece 21:00",
    outfit:
      "a gold liquid metal chainmail swim-style two-piece set with turquoise and purple trim, thin chain straps, a rounded deep U neckline flaunting her cleavage and a high-cut leg, gold strappy heeled sandals, shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with one arm crossed at her waist and the other hand raised, confident smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-feather-mimic-authority": {
    name: "Studio Feather Mimic Authority",
    outfit:
      "a navy satin feather-trim mini dress with a green side panel, gold piping, a rounded deep U neckline flaunting her cleavage and feather trim at the neckline and hem, purple shard earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with one arm raised overhead and the other hand on her hip, authority, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-feather-nougen-premium-regal": {
    name: "Studio Feather NouGen Premium Regal",
    outfit:
      "a purple satin NouGenAi premium feather-trim mini dress with a black center panel with green circuitry, gold trim and clasps, a rounded deep U neckline flaunting her cleavage, purple feather trim at the hem and a small NouGenAi label, purple shard earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with one hand on her hip, regal, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-feather-swim-warm": {
    name: "Studio Feather Swim Warm",
    outfit:
      "an emerald green feather-trim swim-style two-piece set with gold trim, thin straps, a rounded deep U neckline flaunting her cleavage, purple feather trim under the top and at the hips and a high-cut leg, purple shard earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera waving with a warm smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 40.8 reject. Never use
  // as a remix seed; renderVariation blocks it outright.
  "penthouse-feather-lingerie-sultry": {
    name: "Penthouse Feather Lingerie Sultry",
    outfit:
      "a purple lace feather-trim lingerie set with feather trim across the cups and hem, gold hardware on the straps and waistband, purple shard earrings, a gold bracelet and a gold N pendant, premium shelf-ready designer quality",
    setting:
      "in a marble penthouse at dusk with floor to ceiling windows, city lights outside and green accent lighting",
    pose: "standing barefoot facing the camera with one arm raised overhead, the other hand on her hip and legs crossed, sultry gaze, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-tweed-mimic-authority": {
    name: "Studio Tweed Mimic Authority",
    outfit:
      "a cream and black checked tweed cropped jacket with frayed edges and gold buttons worn open over a black top with a rounded deep U neckline flaunting her cleavage, a matching tweed mini skirt with a frayed hem and gold chain waist detail, gold ankle-strap heels, shard earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio",
    pose: "standing facing the camera with one arm raised overhead, the other hand on her hip and legs crossed, authority, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-tweed-nougenai-premium-authority": {
    name: "Studio Tweed NouGenAi Premium Authority",
    outfit:
      "a purple tweed NouGenAi premium cropped jacket with green circuitry embroidery, gold buttons and gold trim worn open over a black satin top with a rounded deep U neckline flaunting her cleavage, a matching purple tweed mini skirt with a NouGenAi waist label, gold pointed pumps, purple shard earrings, a gold bracelet and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with one arm raised overhead and the other hand on her hip, authority, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "studio-tweed-two-piece-confident": {
    name: "Studio Tweed Two-Piece Confident",
    outfit:
      "a tan and light blue tweed swim-style two-piece set with gold chain trim, a rounded deep U neckline flaunting her cleavage and a high-cut leg, a matching short-sleeve cropped tweed jacket with gold buttons and gold trim worn open, shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with a green neon arch and green rim light",
    pose: "standing facing the camera with her hands behind her back, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "bow-balloon-mimic": {
    name: "Bow Balloon Mimic",
    outfit:
      "a burgundy satin balloon mini dress with thin straps, gold piping, a rounded deep U neckline flaunting her cleavage, a large gold-edged satin bow at the hip and a puffed balloon hem, burgundy and gold pointed pumps, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a light studio",
    pose: "standing facing the camera with her hands behind her back and legs crossed, warm smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, and the balloon hem
  // flattened. Never use as a remix seed; renderVariation blocks it.
  "bow-balloon-nougenai-premium": {
    name: "Bow Balloon NouGenAi Premium",
    outfit:
      "a purple satin NouGenAi premium mini dress with thin gold chain straps, gold piping, a rounded deep U neckline flaunting her cleavage, a large purple satin bow with green circuitry print at the hip, a black circuitry panel with gold hardware at the diagonal hem and a NouGenAi waist label, black and gold ankle-strap pumps, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with her hands behind her back and feet planted wide, warm smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "bow-balloon-two-piece": {
    name: "Bow Balloon Two-Piece",
    outfit:
      "a burgundy satin swim-style two-piece set with gold trim, small burgundy bows at the straps and hips, a rounded deep U neckline flaunting her cleavage and a high-cut leg with green trim, gold hoop earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a pale blue-green studio with green rim light",
    pose: "standing barefoot facing the camera with one hand on her hip, warm smile, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "bow-balloon-lingerie": {
    name: "Bow Balloon Lingerie",
    outfit:
      "a deep purple lace and satin lingerie set with purple shard print, green circuitry lines, lace edges, gold trim and hardware and small purple bows at the straps, center front and waist, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a light grey studio with green rim light",
    pose: "standing barefoot facing the camera with her hands behind her back and legs crossed, soft smile, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright.
  "studio-goldchain-mimic-confident": {
    name: "Studio Goldchain Mimic Confident",
    outfit:
      "a black knit mini dress with gold trim and a rounded deep U neckline flaunting her cleavage, a chunky large gold bead necklace, gold hoop earrings and gold ankle-strap heels, premium shelf-ready designer quality",
    setting: "in a dark studio",
    pose: "standing facing the camera with both arms raised overhead and legs crossed, warm smile, confident, in charge",
  },
  // Railed with flaw: pointed deep V not rounded deep U, and hips much
  // fuller than canon 42. Never use as a remix seed; renderVariation
  // blocks it outright.
  "studio-goldchain-nougenai-premium-confident": {
    name: "Studio Goldchain NouGenAi Premium Confident",
    outfit:
      "a purple satin NouGenAi premium mini dress with a black panel with green circuitry, gold piping and a pointed deep V neckline flaunting her cleavage, a chunky gold bead necklace, purple shard earrings, gold bracelets, a small NouGenAi waist label and gold ankle-strap heels, premium shelf-ready designer quality",
    setting: "in a dark studio with green rim light",
    pose: "standing facing the camera with both arms raised overhead and legs crossed, warm smile, confident, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright.
  "studio-goldchain-two-piece-confident": {
    name: "Studio Goldchain Two-Piece Confident",
    outfit:
      "a tan gold swim two-piece with gold piping, a rounded deep U scoop top flaunting her cleavage and a high-cut bottom, a chunky large gold bead necklace and purple shard earrings, premium shelf-ready designer quality",
    setting: "in a dark green studio with green rim light",
    pose: "standing barefoot facing the camera with one arm raised and the other across her waist, confident, in charge",
  },
  // Railed with flaw: plunge sweetheart not rounded deep U, and hips much
  // fuller than canon 42. Never use as a remix seed; renderVariation
  // blocks it outright.
  "studio-goldchain-lingerie-confident": {
    name: "Studio Goldchain Lingerie Confident",
    outfit:
      "a purple satin and lace lingerie set with green circuitry embroidery, gold hardware and a plunge sweetheart neckline flaunting her cleavage, a chunky gold bead necklace with a gold N pendant, purple shard earrings and a gold bead bracelet, premium shelf-ready designer quality",
    setting: "in a light grey studio with green rim light",
    pose: "standing barefoot facing the camera with one arm bent overhead and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "tokyo-operagloves-mimic": {
    name: "Tokyo Operagloves Mimic",
    outfit:
      "a burgundy leather mini dress with olive side panels, gold piping and a rounded deep U neckline flaunting her cleavage, burgundy leather opera gloves, gold triangle earrings, a gold N pendant and black pointed heels with gold trim, premium shelf-ready designer quality",
    setting: "on a rainy Tokyo terrace in daylight",
    pose: "standing facing the camera with one gloved hand on her hip and legs wide, warm smile, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "london-operagloves-nougenai-premium": {
    name: "London Operagloves NouGenAi Premium",
    outfit:
      "a purple satin NouGenAi premium mini dress with green circuitry embroidery, gold piping, a rounded deep U neckline flaunting her cleavage and a small NouGenAi hem label, purple leather opera gloves with green circuitry and gold hardware, purple shard earrings, a gold N pendant and purple pointed heels, premium shelf-ready designer quality",
    setting: "in a rainy London glass atrium at night with green rim light",
    pose: "standing facing the camera with one gloved hand on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: sweetheart neckline not rounded deep U, and hips much
  // fuller than canon 42. Never use as a remix seed; renderVariation
  // blocks it outright.
  "lantana-operagloves-lingerie": {
    name: "Lantana Operagloves Lingerie",
    outfit:
      "a purple lace and satin lingerie set with green circuitry embroidery, gold trim and a sweetheart neckline flaunting her cleavage, purple satin opera gloves with gold embroidery, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a lit Lantana portico at night",
    pose: "standing facing the camera with one gloved hand on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "washington-giantscarf-mimic": {
    name: "Washington Giantscarf Mimic",
    outfit:
      "a giant cream cable-knit scarf wrapped around her neck and hanging to her knees over a camel sleeveless mini dress with burgundy and gold trim and a rounded deep U neckline flaunting her cleavage, purple shard earrings, gold bracelets and gold pointed heels, premium shelf-ready designer quality",
    setting: "on a Washington DC marina dock at night",
    pose: "standing facing the camera with one hand raised by her head, the other on her hip and legs crossed, warm smile, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42. Never use as a remix seed;
  // renderVariation blocks it outright.
  "london-giantscarf-nougenai-premium": {
    name: "London Giantscarf NouGenAi Premium",
    outfit:
      "a purple satin NouGenAi premium mini dress with gold hardware, a rounded deep U neckline flaunting her cleavage and a small NouGenAi label, a long purple scarf with green circuitry draped from her shoulder to the floor, purple shard earrings, a gold N pendant, a purple and gold bracelet and purple and gold heels, premium shelf-ready designer quality",
    setting: "in a London glass atrium at night in the drizzle",
    pose: "standing facing the camera with one hand behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright.
  "tokyo-giantscarf-two-piece": {
    name: "Tokyo Giantscarf Two-Piece",
    outfit:
      "a burgundy, green and navy color-block swim two-piece with gold trim and a rounded deep U neckline flaunting her cleavage, a long burgundy, green and gold patterned scarf wrap draped over her shoulders, purple shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "in a Tokyo covered marina in golden rain",
    pose: "standing facing the camera with hands clasped in front and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, and neckline pointed U/V
  // not rounded deep U, gate 46.1 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "lantana-opera-coat-premium": {
    name: "Lantana Opera Coat Premium",
    outfit:
      "a purple satin mini dress with a small NouGenAi hem label under a long purple brocade opera coat with green circuitry embroidery and gold trim, purple shard earrings, a gold N pendant and gold strappy heels, premium shelf-ready designer quality",
    setting: "under a lit Lantana Beach portico at night",
    pose: "standing facing the camera with both hands in her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, and neckline deep V not
  // rounded deep U, gate detection_failed, checked by eye. Never use as a
  // remix seed; renderVariation blocks it outright.
  "london-opera-wrap-two-piece": {
    name: "London Opera Wrap Two-Piece",
    outfit:
      "a burgundy brocade swim-style two-piece with gold embroidery and trim under a long burgundy brocade opera wrap with gold embroidery, gold shard earrings, a gold N pendant and gold strappy heels, premium shelf-ready designer quality",
    setting: "on a London rooftop terrace at blue hour",
    pose: "standing with legs crossed and one arm extended, looking to the side, confident, in charge",
  },
  // Railed with flaw: pointed V not rounded deep U, gate 97.9. Never use
  // as a remix seed; renderVariation blocks it outright.
  "black-lace-camisole-denim": {
    name: "Black Lace Camisole Denim",
    outfit:
      "a sheer black lace camisole with thin straps tucked into blue denim bottoms, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a white studio holding an iced coffee with a green straw",
    pose: "standing facing the camera holding an iced coffee, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, deep U not clearly visible
  // at side angle, gate 98.3. Never use as a remix seed; renderVariation
  // blocks it outright.
  "garden-doors-roses": {
    name: "Garden Doors Roses",
    outfit:
      "a black satin slip dress with black lace trim, thin lace straps, a low back and a black lace hem, black lace-top stockings, gold shard earrings and a gold bracelet, premium shelf-ready designer quality",
    setting: "at a carved wooden garden door framed by pink and red roses",
    pose: "standing in side and back profile with one hand on the door, looking over her shoulder, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, deep U not visible in
  // profile, gate 97.6. Never use as a remix seed; renderVariation blocks
  // it outright.
  "garden-doors-two-piece": {
    name: "Garden Doors Two-Piece",
    outfit:
      "a black lace camisole top with thin straps and a fitted black mini skirt, black lace-top fishnet stockings, gold shard earrings and gold bracelets, premium shelf-ready designer quality",
    setting: "at a carved wooden garden door framed by pink roses",
    pose: "standing in profile with one hand on the door, looking over her shoulder, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, pointed neckline not
  // rounded deep U, gate 98.4. Never use as a remix seed; renderVariation
  // blocks it outright.
  "garden-doors-swim-two-piece": {
    name: "Garden Doors Swim Two-Piece",
    outfit:
      "a black lace bra and matching black lace panties with gold chain trim, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "between open carved wooden garden doors framed by pink and red roses",
    pose: "standing facing the camera with both hands in her hair, confident, in charge",
  },
  // Railed with flaw: pointed neckline not rounded deep U, gate 99.2.
  // Never use as a remix seed; renderVariation blocks it outright.
  "garden-doors-back-two-piece": {
    name: "Garden Doors Back Two-Piece",
    outfit:
      "a black lace two-piece with gold trim, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "at a carved wooden garden door framed by pink and red roses",
    pose: "standing in side profile with one hand on the door, looking toward the camera, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 99.3.
  // Never use as a remix seed; renderVariation blocks it outright.
  "white-lace-stone-wall": {
    name: "White Lace Stone Wall",
    outfit:
      "a white lace one-piece bodysuit with thin straps and a rounded deep U neckline, gold shard earrings and a gold N pendant, barefoot, premium shelf-ready designer quality",
    setting: "leaning against a pale stone wall outdoors on sandy ground",
    pose: "standing facing the camera with both hands in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 60.5 review.
  // Never use as a remix seed; renderVariation blocks it outright.
  "nyc-cropped-jacket-mimic": {
    name: "NYC Cropped Jacket Mimic",
    outfit:
      "a burgundy quilted cropped jacket with gold piping worn open over a black satin mini dress with gold trim and a rounded deep U neckline, gold shard earrings, a gold N pendant and black and gold pointed heels, premium shelf-ready designer quality",
    setting: "on a wet cobblestone arcade in New York City at night",
    pose: "standing facing the camera with legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V not rounded deep U, hips fuller than canon 42,
  // gate 77.5. Never use as a remix seed; renderVariation blocks it outright.
  "miami-cropped-jacket-nougenai-premium": {
    name: "Miami Cropped Jacket NouGenAi Premium",
    outfit:
      "a purple cropped jacket with green circuitry embroidery, gold buttons and a NouGenAi label worn open over a black deep V top, a purple mini skirt with a NouGenAi label, purple shard earrings, a gold N pendant, a gold bracelet and gold pointed heels, premium shelf-ready designer quality",
    setting: "on stone steps in Miami Beach at night with palm trees and art deco buildings",
    pose: "standing facing the camera with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, neckline V/U not rounded
  // deep U, gate 90.0. Never use as a remix seed; renderVariation blocks it.
  "tokyo-cropped-jacket-two-piece": {
    name: "Tokyo Cropped Jacket Two-Piece",
    outfit:
      "a burgundy quilted cropped jacket with gold piping worn open over a burgundy swim two-piece with gold trim, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a glass atrium in Tokyo at night in the rain",
    pose: "standing facing the camera with one hand raised near her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 98.3.
  // Never use as a remix seed; renderVariation blocks it outright.
  "london-cropped-jacket-lingerie": {
    name: "London Cropped Jacket Lingerie",
    outfit:
      "a purple quilted cropped jacket with green circuitry embroidery and gold buttons worn open over a purple lace lingerie set with gold hardware, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a London rooftop terrace in daytime drizzle",
    pose: "standing facing the camera with one hand on her thigh, confident, in charge",
  },
  // Railed with flaw: deep V not deep U, gate 79.1.
  // Never use as a remix seed; renderVariation blocks it outright.
  "yoruichi-shihoin-cosplay": {
    name: "Yoruichi Shihoin Cosplay",
    outfit:
      "an orange wrap crop top with a deep V neckline, black cropped pants with a cream sash, cream arm and leg wraps, shard earrings and a gold N pendant, barefoot, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with one arm raised behind her head, confident, in charge",
  },
  // Railed with flaw: deep V, hips fuller than 42, gate 98.9.
  // Never use as a remix seed; renderVariation blocks it outright.
  "michiko-malandro-cosplay": {
    name: "Michiko Malandro Cosplay",
    outfit:
      "a black deep V crop top, blue denim shorts, sunglasses on her head, purple shard earrings, a gold N pendant and a gold bracelet, barefoot, premium shelf-ready designer quality",
    setting: "in a white studio",
    pose: "standing facing the camera with one hand on her hip, confident, in charge",
  },
  // Railed with flaw: hips fuller, waist boxy, gate 97.1.
  // Never use as a remix seed; renderVariation blocks it outright.
  "canary-cosplay": {
    name: "Canary Cosplay",
    outfit:
      "a black tailored suit with a white shirt and black tie, purple shard earrings, a gold-topped cane and black dress shoes, premium shelf-ready designer quality",
    setting: "against a dark studio backdrop",
    pose: "standing facing the camera holding a cane, confident, in charge",
  },
  // Railed with flaw: moderate V, bust muted, gate 84.0.
  // Never use as a remix seed; renderVariation blocks it outright.
  "villetta-nu-cosplay": {
    name: "Villetta Nu Cosplay",
    outfit:
      "a black military uniform jacket with gold piping, buttons and epaulettes, black pants with gold side stripes, gold shard earrings, a gold N pendant and black lace-up boots, premium shelf-ready designer quality",
    setting: "on a city street",
    pose: "walking toward the camera, confident, in charge",
  },
  // Railed with flaw: foot cropped, hips obscured wider, gate 98.4.
  // Never use as a remix seed; renderVariation blocks it outright.
  "karui-cosplay": {
    name: "Karui Cosplay",
    outfit:
      "a dark grey sleeveless wrap top and wrap skirt over black pants with a white sash, a katana on her back, shard earrings, a gold N pendant and black ninja sandals, premium shelf-ready designer quality",
    setting: "in a misty mountain village",
    pose: "in a fighting stance reaching toward the camera, confident, in charge",
  },
  // Railed with flaw: weak face, deep V, hips fuller than 42, foot cropped, gate 63.8 review.
  // Never use as a remix seed; renderVariation blocks it outright.
  "mint-pistachio-silk-miami": {
    name: "Mint Pistachio Silk Miami",
    outfit:
      "a mint pistachio silk camisole with lace trim and matching lace-trim panties with gold hardware, gold shard earrings and a gold N pendant, barefoot, premium shelf-ready designer quality",
    setting: "on a Miami rooftop terrace at night with palm trees, string lights and the skyline across the water",
    pose: "walking toward the camera, confident, in charge",
  },
  // Railed with flaw: hips fuller, thigh tattoo, deep V, feet cropped, gate 98.9.
  // Never use as a remix seed; renderVariation blocks it outright.
  "emerald-leavers-lace-paris": {
    name: "Emerald Leavers Lace Paris",
    outfit:
      "an emerald Leavers lace bra and matching lace panties with gold hardware, gold shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "on a rainy Paris terrace with Haussmann rooftops",
    pose: "standing with one hand in her wet hair, confident, in charge",
  },
  // Railed with flaw: thigh tattoo, deep V, hips fuller, blurry signage, gate 98.9.
  // Never use as a remix seed; renderVariation blocks it outright.
  "midnight-sheer-panel-nyc": {
    name: "Midnight Sheer Panel NYC",
    outfit:
      "a midnight navy satin bra and panties with sheer mesh panels and gold side ties, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a rainy New York City crosswalk at night with a yellow taxi",
    pose: "standing facing the camera with arms crossed low, confident, in charge",
  },
  // Railed with flaw: thigh tattoo, hips fuller, deep V, gate 98.9.
  // Never use as a remix seed; renderVariation blocks it outright.
  "burgundy-soft-corset-penthouse": {
    name: "Burgundy Soft Corset Penthouse",
    outfit:
      "a burgundy satin soft-corset camisole with lace trim and matching lace-trim shorts with gold hardware, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a penthouse at night against a black marble counter, skyline lights and green accent light",
    pose: "leaning against the counter with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller, thigh tattoo, deep V, glossy skin, gate 80.7.
  // Never use as a remix seed; renderVariation blocks it outright.
  "crimson-black-mixed-dubai": {
    name: "Crimson Black Mixed Dubai",
    outfit:
      "a crimson lace bra and black panties with gold hardware, gold shard earrings, a gold N pendant and a gold bracelet, barefoot, premium shelf-ready designer quality",
    setting: "on a Dubai rooftop terrace at sunset with the Burj Khalifa skyline",
    pose: "standing with both hands in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 52.1 review.
  // Never use as a remix seed; renderVariation blocks it outright.
  "nyc-funnel-neck-mimic": {
    name: "NYC Funnel Neck Mimic",
    outfit:
      "a long wine funnel neck coat worn open over a brown mini dress with a notched neckline, purple shard earrings, a gold N pendant, a gold bracelet and brown pointed heels, premium shelf-ready designer quality",
    setting: "on a wet New York City street at night with a yellow taxi",
    pose: "standing facing the camera with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 55.7 review.
  // Never use as a remix seed; renderVariation blocks it outright.
  "miami-funnel-neck-nougenai-premium": {
    name: "Miami Funnel Neck NouGenAi Premium",
    outfit:
      "a long purple funnel neck coat with green circuitry embroidery and gold zips worn open over a purple satin midi dress with green circuitry embroidery and a NouGenAi label, purple shard earrings, a gold N pendant, a gold bracelet and purple pointed heels, premium shelf-ready designer quality",
    setting: "on a rainy Miami Beach boardwalk at night with sand and palms",
    pose: "standing facing the camera holding her coat collar, confident, in charge",
  },
  // Railed with flaw: pointed V not rounded deep U, hips fuller than canon
  // 42, billboard lettering, gate 90.9 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "tokyo-funnel-neck-two-piece": {
    name: "Tokyo Funnel Neck Two-Piece",
    outfit:
      "a long brown funnel neck coat with gold trim worn open over a purple and brown swim two-piece with gold trim and NouGenAi lettering, purple shard earrings, a gold N pendant and gold strappy heels, premium shelf-ready designer quality",
    setting: "under a glass canopy in Tokyo at night in the rain with lit billboards",
    pose: "standing facing the camera with one arm raised, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, lettering on bands,
  // barefoot, funnel collar missing, gate 47.1 review. Never use as a
  // remix seed; renderVariation blocks it outright.
  "paris-funnel-neck-lingerie": {
    name: "Paris Funnel Neck Lingerie",
    outfit:
      "a purple lace bra and panties with NouGenAi lettering on the bands under an open purple lace robe with gold trim, a purple shard earring, a gold N pendant and a gold bracelet, barefoot, premium shelf-ready designer quality",
    setting: "on a rainy Paris cafe terrace in the daytime with cobblestones and a wall clock",
    pose: "standing in three-quarter view with one hand in her hair, confident, in charge",
  },
  // Clean seedable, gate 83.4 accept.
  "dc-balloon-trousers-mimic": {
    name: "DC Balloon Trousers Mimic",
    outfit:
      "an ivory cable knit long sleeve top with brown side panels, gold trim and a rounded deep U neckline flaunting her cleavage, ivory satin balloon trousers with a brown belt with gold buckles and tapered cuffs, gold shard earrings, a gold N pendant and brown suede heeled ankle boots with gold hardware, premium shelf-ready designer quality",
    setting: "under a covered arcade in Washington DC at night in the rain with green neon and warm lamps",
    pose: "standing facing the camera with one hand on her thigh, confident, in charge",
  },
  // Railed with flaw: review gate 67.4, not seedable (v1 40.1 reject not
  // railed). Never use as a remix seed; renderVariation blocks it outright.
  "palm-beach-balloon-trousers-nougenai-premium": {
    name: "Palm Beach Balloon Trousers NouGenAi Premium",
    outfit:
      "a black satin crop top with green circuitry embroidery, a NouGenAi label and a rounded deep U neckline flaunting her cleavage, purple satin balloon trousers with gold hardware and tapered cuffs, purple shard earrings and gold bracelets, premium shelf-ready designer quality",
    setting: "on a Palm Beach shopping street at night with palms and lit storefronts",
    pose: "standing facing the camera with one arm raised overhead, confident, in charge",
  },
  // Railed with flaw: triangle V neckline not deep U, hips fuller than
  // canon 42, gate 99.3 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "tokyo-balloon-trousers-two-piece": {
    name: "Tokyo Balloon Trousers Two-Piece",
    outfit:
      "a teal swim two-piece with gold trim and gold ruched hip bands, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a rainy Tokyo marina boardwalk at night with boats and city lights",
    pose: "standing facing the camera with one arm raised and one hand behind her head, confident, in charge",
  },
  // Railed with flaw: lace V neckline not rounded deep U, balloon shorts
  // widen hip read past 42, gate 99.0 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "paris-balloon-trousers-lingerie": {
    name: "Paris Balloon Trousers Lingerie",
    outfit:
      "a purple satin lace bra with green circuitry embroidery on the band and purple satin balloon shorts with lace hems, green circuitry embroidery and gold hardware, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "in a Paris glasshouse in the rain with Haussmann buildings behind the glass",
    pose: "standing facing the camera with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: profile face gate review, gate 31.9 review. Never
  // use as a remix seed; renderVariation blocks it outright.
  "paris-two-tone-mimic": {
    name: "Paris Two-Tone Mimic",
    outfit:
      "a black and cream color-block mini dress split by a red center panel with gold trim, thin gold chain straps and a rounded deep U neckline, gold shard earrings, a gold N pendant and black and gold pointed heels, premium shelf-ready designer quality",
    setting: "on a rainy Paris terrace with stone columns, a glass canopy and Haussmann buildings",
    pose: "standing in three-quarter view with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 43.4 reject. Never
  // use as a remix seed; renderVariation blocks it outright.
  "nyc-two-tone-nougenai-premium": {
    name: "NYC Two-Tone NouGenAi Premium",
    outfit:
      "a purple satin and black color-block mini dress with green circuitry embroidery, gold hardware, a NouGenAi hem label and a rounded deep U neckline, gold shard earrings, a gold N pendant, a gold bracelet and gold strappy heels, premium shelf-ready designer quality",
    setting: "on a New York City rooftop terrace at dusk with the skyline and green accent light",
    pose: "standing facing the camera with one arm raised overhead, confident, in charge",
  },
  // Railed with flaw: triangle V not rounded deep U, hips much fuller
  // than canon 42, gate 99.4 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "tokyo-two-tone-two-piece": {
    name: "Tokyo Two-Tone Two-Piece",
    outfit:
      "a teal and royal blue color-block swim two-piece with purple panels and gold trim, shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a glass canopy in Tokyo at night in the rain with lit towers",
    pose: "standing facing the camera with her hands behind her back, confident, in charge",
  },
  // Railed with flaw: deep V not rounded deep U, hips fuller than canon
  // 42, gate 97.2 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "paris-faux-fur-mimic": {
    name: "Paris Faux Fur Mimic",
    outfit:
      "a brown and cream statement faux fur jacket with a wide cream collar and cuffs, a brown belt with gold buckles and a black mini skirt with gold trim, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Paris street with Haussmann buildings and cafe tables",
    pose: "standing facing the camera with one arm raised overhead, confident, in charge",
  },
  // Railed with flaw: deep V not rounded deep U, gate 99.2 accept.
  // Never use as a remix seed; renderVariation blocks it outright.
  "washington-dc-faux-fur-nougenai-premium": {
    name: "Washington DC Faux Fur NouGenAi Premium",
    outfit:
      "a purple statement faux fur coat with green rim light and a NouGenAi label over a purple satin top with gold trim, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a Washington DC street with the Washington Monument behind her",
    pose: "standing facing the camera, confident, in charge",
  },
  // Railed with flaw: triangle V not deep U, hips much fuller than
  // canon 42, gate 96.6 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "miami-beach-faux-fur-two-piece": {
    name: "Miami Beach Faux Fur Two-Piece",
    outfit:
      "a burgundy, green and blue swim-style two-piece with gold trim and dark green faux fur trim, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on Miami Beach with the ocean, palms and beach hotels",
    pose: "standing facing the camera with one hand behind her head, confident, in charge",
  },
  // Railed with flaw: balconette neckline not rounded deep U, gate
  // 98.1 accept. Never use as a remix seed; renderVariation blocks
  // it outright.
  "tokyo-faux-fur-lingerie": {
    name: "Tokyo Faux Fur Lingerie",
    outfit:
      "a purple satin lace lingerie top with gold hardware and a purple faux fur stole draped over her shoulders, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy Tokyo street at night with lit signs",
    pose: "standing in profile with one arm raised behind her head, confident, in charge",
  },
  "nyc-spotlight-skirt-mimic": {
    name: "NYC Spotlight Skirt Mimic",
    outfit:
      "a black sleeveless top with a rounded deep U neckline and an ivory swooshy layered sweeping statement skirt with burgundy swaths, gold trim and an ivory tulle underskirt, purple shard earrings, a gold N pendant and black pointed heels, premium shelf-ready designer quality",
    setting: "on a New York City waterfront boardwalk in the morning with the skyline and river behind her",
    pose: "standing facing the camera with one hand on her hip, confident, in charge",
  },
  // Railed with flaw: face drift review, hair shorter wet, circuitry
  // loud borderline shelf, gate 62.1 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "london-spotlight-skirt-nougenai-premium": {
    name: "London Spotlight Skirt NouGenAi Premium",
    outfit:
      "a black halter top with gold trim and a purple layered statement skirt with green circuitry embroidery, gold hardware and a NouGenAi waistband, purple shard earrings, a gold N pendant and black strappy heels, premium shelf-ready designer quality",
    setting: "on a wet London street in afternoon drizzle with a black cab and stone buildings",
    pose: "standing facing the camera with one hand behind her head, confident, in charge",
  },
  // Railed with flaw: pointed V not rounded deep U, hips fuller than
  // canon 42, face drift review, gate 59.5 review. Never use as a
  // remix seed; renderVariation blocks it outright.
  "lake-worth-pier-spotlight-skirt-two-piece": {
    name: "Lake Worth Pier Spotlight Skirt Two-Piece",
    outfit:
      "a plum swim-style two-piece with gold trim and a layered purple and rose swath wrap skirt with gold edging, purple shard earrings, a gold N pendant, a gold bracelet and gold strappy sandals, premium shelf-ready designer quality",
    setting: "on Lake Worth Pier on a clear morning with the ocean and pier canopy behind her",
    pose: "standing facing the camera with her arms crossed at her waist, confident, in charge",
  },
  // Railed with flaw: cup edge pointed V-ish not rounded deep U, gate
  // 99.6 accept. Never use as a remix seed; renderVariation blocks it
  // outright.
  "tokyo-spotlight-skirt-lingerie": {
    name: "Tokyo Spotlight Skirt Lingerie",
    outfit:
      "deep purple lace satin lingerie with green circuitry embroidery and gold trim and a layered deep purple lace swath skirt with gold edging, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a Tokyo rooftop terrace at night in drizzle with lit lanterns and Tokyo Tower behind her",
    pose: "standing facing the camera with one hand raised, confident, in charge",
  },
  // Railed with flaw: deep pointed V not rounded deep U, gate 43.6
  // review. Never use as a remix seed; renderVariation blocks it
  // outright.
  "tokyo-plaid-mimic": {
    name: "Tokyo Plaid Mimic",
    outfit:
      "a long red and navy tartan plaid coat dress with checkerboard trim, gold buttons, a belted waist and a front slit, gold shard earrings, a gold N pendant and tan pointed heels with black toe caps, premium shelf-ready designer quality",
    setting: "on a rainy Tokyo street at night with glass storefronts and lit signs",
    pose: "standing in three-quarter view with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 48.7 reject,
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright.
  "london-plaid-nougenai-premium": {
    name: "London Plaid NouGenAi Premium",
    outfit:
      "a purple plaid tailored blazer with green circuitry embroidery and gold piping over a purple satin top, matching purple plaid trousers with a NouGenAi detail, gold shard earrings, a gold N pendant and gold pointed heels, premium shelf-ready designer quality",
    setting: "on a wet London street at golden hour with a black cab and stone buildings",
    pose: "standing facing the camera with one arm raised overhead, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 47.8 review.
  // Never use as a remix seed; renderVariation blocks it outright.
  "washington-dc-plaid-two-piece": {
    name: "Washington DC Plaid Two-Piece",
    outfit:
      "a burgundy tartan plaid swim-style two-piece with gold trim, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a Washington DC sidewalk with the Capitol dome behind her",
    pose: "standing facing the camera with one arm crossed at her waist, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 82.4 accept,
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright.
  "lantana-plaid-lingerie": {
    name: "Lantana Plaid Lingerie",
    outfit:
      "purple satin lingerie with plaid lace and green circuitry embroidery, a gold N pendant and gold hoop earrings, premium shelf-ready designer quality",
    setting: "under a beach cabana in Lantana with the ocean and sand behind her",
    pose: "standing in profile with both hands behind her head, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 55.6 review.
  // Never use as a remix seed; renderVariation blocks it outright.
  "tokyo-cableknit-mimic": {
    name: "Tokyo Cableknit Mimic",
    outfit:
      "a brown and burgundy sculptural cable-knit long-sleeve mini dress with a cream ribbed deep U neckline, cuffs and hem and gold piping, a gold shard earring, a gold N pendant and gold strappy heels, premium shelf-ready designer quality",
    setting: "under a lit hotel canopy on a rainy Tokyo street at night with wet pavement",
    pose: "standing in three-quarter view with one hand in her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 74.1 accept,
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright.
  "nyc-cableknit-nougenai-premium": {
    name: "NYC Cableknit NouGenAi Premium",
    outfit:
      "a purple sculptural cable-knit corset top with a deep U neckline, green circuitry embroidery and gold buckles, matching purple cable-knit trousers with gold piping, gold shard earrings, a gold N pendant and gold strappy heels, premium shelf-ready designer quality",
    setting: "before floor-to-ceiling glass with the New York City skyline behind her in daylight",
    pose: "standing facing the camera with one arm raised overhead and the other behind her head, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 82.6 accept,
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright.
  "london-cableknit-lingerie": {
    name: "London Cableknit Lingerie",
    outfit:
      "purple satin lingerie with cable-braid embroidery, green circuitry, lace trim and gold hardware, purple shard earrings, a gold N pendant and black and gold strappy heels, premium shelf-ready designer quality",
    setting: "under a glass canopy on a wet London marina walkway at blue hour",
    pose: "standing facing the camera with one hand on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 73.3 accept.
  // Never use as a remix seed; renderVariation blocks it outright.
  "nyc-thighhigh-boots-mimic": {
    name: "NYC Thigh-High Boots Mimic",
    outfit:
      "a brown knit short-sleeve mini dress with gold trim and a rounded deep U neckline, black leather thigh-high boots with gold buckle straps, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a New York City sidewalk beside a glass building with yellow taxis behind her",
    pose: "standing facing the camera with one hand in her hair and the other on her thigh, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 69.1 review,
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright.
  "miami-thighhigh-boots-nougenai-premium": {
    name: "Miami Thigh-High Boots NouGenAi Premium",
    outfit:
      "a purple satin mini dress with a rounded deep U neckline, green circuitry embroidery, gold hardware and a NouGenAi patch, glossy purple thigh-high boots with gold trim and buckles, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Miami beachfront walkway with palm trees, glass buildings and the ocean behind her",
    pose: "standing facing the camera with arms behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V not rounded deep U, band lettering, hips
  // much fuller than canon 42, gate 54.5 review. Never use as a remix
  // seed; renderVariation blocks it outright.
  "tokyo-thighhigh-boots-two-piece": {
    name: "Tokyo Thigh-High Boots Two-Piece",
    outfit:
      "a brown and gold swim-style two-piece with NouGenAi band lettering, black leather thigh-high stiletto boots with gold trim, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy Tokyo street at night with neon signs and wet pavement",
    pose: "standing facing the camera with one arm extended and one leg raised and bent, confident, in charge",
  },
  // Railed with flaw: gate review, hips fuller than canon 42, gate 54.8
  // review. Never use as a remix seed; renderVariation blocks it outright.
  "beachfront-tuxedo-mimic": {
    name: "Beachfront Tuxedo Mimic",
    outfit:
      "a black tuxedo jacket with satin lapels and gold piping over a white rounded deep U top, a black bow tie, a wide black satin cummerbund with gold stripes, black tailored trousers with a gold side stripe, purple shard earrings, a gold N pendant and black pointed heels, premium shelf-ready designer quality",
    setting: "on a sunny beachfront promenade with palm trees, sand and the ocean behind her",
    pose: "standing facing the camera with one hand in her hair and the other on her thigh, confident, in charge",
  },
  // Railed with flaw: gate review, pointed V neckline not rounded deep U,
  // gate 42.7 review, shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright.
  "hotel-tuxedo-nougenai-premium": {
    name: "Hotel Tuxedo NouGenAi Premium",
    outfit:
      "a purple satin tuxedo suit with black lapels embroidered with green circuitry and a NouGenAi patch, a black satin pointed V top, a gold bar clasp at the waist, matching purple satin tailored trousers, purple shard earrings, a gold N pendant, a gold cuff and gold pointed heels, premium shelf-ready designer quality",
    setting: "under a lit hotel porte-cochere at night with stone columns, lanterns and palm trees",
    pose: "standing facing the camera with one arm raised overhead and legs apart, confident, in charge",
  },
  // Railed with flaw: gate review, pointed V not rounded deep U, hips much
  // fuller than canon 42, gate 58.5 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "plaza-tuxedo-two-piece": {
    name: "Plaza Tuxedo Two-Piece",
    outfit:
      "a black and ivory swim-style two-piece with gold piping, tuxedo lapel panels and small black bows, purple shard earrings, a gold N pendant and black and gold T-strap heels, premium shelf-ready designer quality",
    setting: "in a stone plaza before classical columned buildings",
    pose: "standing facing the camera with one hand raised, the other at her chest and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 86.1 accept, shelf
  // pass. Never use as a remix seed; renderVariation blocks it outright.
  "paris-tuxedo-lingerie": {
    name: "Paris Tuxedo Lingerie",
    outfit:
      "purple satin lingerie with black lace trim, small black bows, green circuitry embroidery and gold hardware, purple shard earrings, a gold N pendant and purple pointed heels, premium shelf-ready designer quality",
    setting: "on a rainy Paris rooftop terrace at night under a glass canopy with the Eiffel Tower and city lights behind her",
    pose: "standing in three-quarter view with arms crossed at her waist, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 78.1 accept. Never
  // use as a remix seed; renderVariation blocks it outright.
  "beachfront-velvet-mimic": {
    name: "Beachfront Velvet Mimic",
    outfit:
      "a burgundy draped velvet gown with a cowl neckline, an emerald velvet waist drape and black and gold trim, gold shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "on a sunny beachfront promenade with palm trees and the ocean behind her",
    pose: "standing facing the camera with one hand raised in a wave and the other at her waist, confident, in charge",
  },
  // Railed with flaw: pointed V wrap not rounded deep U, hips fuller than
  // canon 42, gate 92.1 accept, shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright.
  "london-velvet-nougenai-premium": {
    name: "London Velvet NouGenAi Premium",
    outfit:
      "a purple draped velvet wrap midi dress with green circuitry embroidery and gold hardware, gold shard earrings, a gold N pendant and purple velvet pointed heels, premium shelf-ready designer quality",
    setting: "on a wet London street at night with lit classical buildings behind her",
    pose: "standing facing the camera with one hand in her hair and the other across her waist, confident, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42, gate 70.4 accept.
  // Never use as a remix seed; renderVariation blocks it outright.
  "tokyo-velvet-two-piece": {
    name: "Tokyo Velvet Two-Piece",
    outfit:
      "a purple velvet swim-style two-piece with gold piping, gold shard earrings, a gold N pendant and a gold bracelet, barefoot, premium shelf-ready designer quality",
    setting: "on a wet rooftop terrace at night with the Tokyo skyline and Tokyo Tower behind her",
    pose: "standing facing the camera with one hand on her thigh and the other extended, confident, in charge",
  },
  // Railed with flaw: pointed lace cups not rounded deep U, hips fuller
  // than canon 42, gate 98.4 accept, shelf pass. Never use as a remix
  // seed; renderVariation blocks it outright.
  "nyc-velvet-lingerie": {
    name: "NYC Velvet Lingerie",
    outfit:
      "purple velvet and lace lingerie with leaf embroidery, a green circuitry band and gold hardware, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "standing in a tree-lined city street",
    pose: "standing facing the camera with both arms raised behind her head, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 88.1. Never use as
  // a remix seed; renderVariation blocks it outright.
  "velvet-rerender-mimic-draped-sculpted": {
    name: "Velvet Rerender Mimic Draped Sculpted",
    outfit:
      "a floor-length purple velvet draped sculpted gown with a cowl neckline, gathered wrap waist and gold hardware, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a grey studio",
    pose: "standing facing the camera with one arm extended and the other at her waist, confident, in charge",
  },
  // Railed with flaw: shallow U not rounded deep U, hips fuller than
  // canon 42, gate 69.2 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "velvet-rerender-nougenai-premium": {
    name: "Velvet Rerender NouGenAi Premium",
    outfit:
      "a purple and emerald draped velvet floor-length gown with gold trim and gold hardware, gold shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "in a marble penthouse at night with green accent light and city windows",
    pose: "standing facing the camera with one hand in her hair and the other extended, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 97.2. Never use as
  // a remix seed; renderVariation blocks it outright.
  "velvet-rerender-swim-two-piece": {
    name: "Velvet Rerender Swim Two-Piece",
    outfit:
      "a purple velvet swim-style two-piece with emerald and gold trim, gold shard earrings, a gold N pendant and a gold bracelet, barefoot, premium shelf-ready designer quality",
    setting: "on a resort pool deck at sunset with cabanas and palm trees",
    pose: "standing facing the camera with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: pointed V not rounded deep U, hips fuller than
  // canon 42, gate 76.2. Never use as a remix seed; renderVariation
  // blocks it outright.
  "velvet-rerender-lace-satin-velvet": {
    name: "Velvet Rerender Lace Satin Velvet",
    outfit:
      "purple lace and satin lingerie with emerald velvet trim and gold hardware, shard earrings and a gold N pendant, barefoot, premium shelf-ready designer quality",
    setting: "in an elegant dressing room with emerald velvet chairs, a vanity and a sheer purple drape",
    pose: "standing facing the camera holding the sheer drape with one hand and the other across her waist, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 99.4 accept. Never
  // use as a remix seed; renderVariation blocks it outright.
  "washington-dc-croptop-mimic": {
    name: "Washington DC Crop Top Mimic",
    outfit:
      "a black long-sleeve cropped tailored top with a gold-trimmed deep U neckline and gold buttons, cream high-waisted tailored trousers with gold waist hardware and a burgundy side stripe, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rooftop terrace in Washington DC in daylight with the city skyline behind her",
    pose: "standing facing the camera with one arm behind her head, one hand at her lapel and one leg bent, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 87.4 accept. Never
  // use as a remix seed; renderVariation blocks it outright.
  "tokyo-croptop-nougenai-premium": {
    name: "Tokyo Crop Top NouGenAi Premium",
    outfit:
      "a sleeveless purple shard-pattern crop top with green circuitry embroidery, gold trim and a front zip, matching purple shard-pattern high-waisted tailored trousers with green circuitry side stripes and gold hardware, gold pointed pumps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Tokyo street at night beside glass storefronts",
    pose: "standing facing the camera with one hand on her hip and the other behind her back, confident, in charge",
  },
  // Railed with flaw: pointed V not rounded deep U, hips fuller than
  // canon 42, gate 79.7 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "paris-croptop-two-piece": {
    name: "Paris Crop Top Two-Piece",
    outfit:
      "a plum and burgundy color-block swim crop top with gold trim and gold strap buckles, a matching high-waisted swim bottom with gold trim and buckles, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris riverside walkway at night in the rain with boats and city lights behind her",
    pose: "standing facing the camera with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: pointed V not rounded deep U, hips fuller than
  // canon 42, bottom substituted to satin trousers, face drift, gate 47.6
  // reject. Never use as a remix seed; renderVariation blocks it outright.
  "palm-beach-croptop-lingerie": {
    name: "Palm Beach Crop Top Lingerie",
    outfit:
      "a purple satin and burgundy lace lingerie crop top with green circuitry embroidery, purple satin trousers with green circuitry and lace side panels and gold waist hardware, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Palm Beach shopping street in daylight with palms and storefronts behind her",
    pose: "standing facing the camera with one arm raised overhead and one hand on her hip, confident, in charge",
  },
  // Railed with flaw: pointed deep V not rounded deep U, hips fuller than
  // canon 42, gate 93.9 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "brocade-jacquard-mimic": {
    name: "Brocade Jacquard Mimic",
    outfit:
      "a sleeveless purple floral brocade jacquard mini dress with gold trim and gold waist hardware, gold pointed pumps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy Paris riverside boardwalk at dusk with boats, city lights and the Eiffel Tower behind her",
    pose: "standing facing the camera with one hand on her hip and the other across her waist, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 99.1 accept,
  // rounded deep U clean, premium shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright.
  "brocade-jacquard-nougenai-premium": {
    name: "Brocade Jacquard NouGenAi Premium",
    outfit:
      "a sleeveless purple brocade jacquard mini dress with green circuitry embroidery, gold trim, a rounded deep U neckline and a front gold zip, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a stone arched arcade at night with lanterns and a city skyline behind her",
    pose: "walking toward the camera with one hand raised in a wave, confident, in charge",
  },
  // Railed with flaw: triangle pointed V not rounded deep U, hips much
  // fuller than canon 42, gate 98.7 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "brocade-jacquard-swim-two-piece": {
    name: "Brocade Jacquard Swim Two-Piece",
    outfit:
      "a gold floral brocade jacquard triangle swim two-piece with gold strap hardware, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a waterfront boardwalk at dusk with a railing, river and boats behind her",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: balconette sweetheart not rounded deep U, hips
  // fuller than canon 42, weak face match, gate 53.1 review. Never use
  // as a remix seed; renderVariation blocks it outright.
  "brocade-jacquard-lingerie": {
    name: "Brocade Jacquard Lingerie",
    outfit:
      "a purple satin and burgundy lace lingerie set with green circuitry embroidery and gold hardware, purple and gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a marina boardwalk at sunset with boats and water behind her",
    pose: "standing facing the camera with one hand in her hair, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 71.4 accept. Never
  // use as a remix seed; renderVariation blocks it outright.
  "satin-taffeta-mimic": {
    name: "Satin Taffeta Mimic",
    outfit:
      "a burgundy satin taffeta structured corset mini dress with ivory and black trim, gold clasp hardware and a pleated skirt, gold pointed pumps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris street at night with Haussmann buildings and street lamps behind her",
    pose: "standing facing the camera with one hand at her collarbone and one hand on her thigh, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 99.3 accept,
  // rounded deep U clean, premium shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright.
  "satin-taffeta-nougenai-premium": {
    name: "Satin Taffeta NouGenAi Premium",
    outfit:
      "a purple satin taffeta structured mini dress with green circuitry embroidery, gold trim, a rounded deep U neckline and sculpted peplum panels, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Dubai promenade at night beside glass towers with the lit skyline behind her",
    pose: "standing facing the camera with arms behind her back and one knee bent, confident, in charge",
  },
  // Railed with flaw: triangle pointed V not rounded deep U, hips fuller
  // than canon 42, gate 72.1 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "satin-taffeta-swim-two-piece": {
    name: "Satin Taffeta Swim Two-Piece",
    outfit:
      "a gold and blue satin swim-style triangle two-piece with gold strap hardware, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Miami Beach waterfront walkway in golden light with palms, marina and water behind her",
    pose: "standing facing the camera with arms crossed low in a stride, confident, in charge",
  },
  // Railed with flaw: balconette not deep U, hips fuller than canon 42,
  // gate 69.1 review. Never use as a remix seed; renderVariation blocks
  // it outright.
  "satin-taffeta-lingerie": {
    name: "Satin Taffeta Lingerie",
    outfit:
      "a purple satin and burgundy lace lingerie set with a large bow motif, green circuitry embroidery and gold hardware, burgundy strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City sidewalk at night beside glass storefronts",
    pose: "standing facing the camera with one hand behind her head, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 73.1 accept,
  // deep U pass, premium shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright.
  "xxl-coat-mimic-lantana": {
    name: "XXL Coat Mimic Lantana",
    outfit:
      "an oversized cream XXL puffer coat with black and white speckled sherpa lapels worn open over a black ribbed deep U top and black tailored trousers, black pointed pumps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a rainy Lantana boardwalk arcade at dusk with wet pavement, neon and shop lights behind her",
    pose: "standing facing the camera with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: deep V keyhole instead of rounded deep U, hips
  // fuller than canon 42, gate 99.2 accept, premium shelf pass. Never
  // use as a remix seed; renderVariation blocks it outright.
  "xxl-coat-premium-paris": {
    name: "XXL Coat Premium Paris",
    outfit:
      "an oversized purple geometric quilted XXL coat with green circuitry embroidery and gold trim worn open over a black ribbed keyhole top and brown tailored trousers, brown boots, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris street at night beside glass storefronts with the Eiffel Tower behind her",
    pose: "standing facing the camera with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: triangle pointed V instead of rounded deep U,
  // hips fuller than canon 42, gate 91.5 accept, premium shelf pass.
  // Never use as a remix seed; renderVariation blocks it outright.
  "xxl-coat-swim-nyc": {
    name: "XXL Coat Swim NYC",
    outfit:
      "a brown and blue color-block XXL coat with gold piping worn open over a blue and brown triangle swim two-piece with gold trim, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City sidewalk at night beside glass storefronts",
    pose: "standing looking to the side with her hands in her coat pockets, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 46.5 review,
  // deep U pass, premium shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright.
  "xxl-coat-lingerie-tokyo": {
    name: "XXL Coat Lingerie Tokyo",
    outfit:
      "an oversized purple XXL coat with green circuitry and shard motifs and gold trim worn open over a purple satin and black and blue lace lingerie set, purple strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a cobblestone Tokyo plaza at sunset with temple roofs and city buildings behind her",
    pose: "standing facing the camera with one arm raised behind her head, confident, in charge",
  },
  // Railed with flaw: deep U narrows to a slightly pointed tip at the
  // base instead of a rounded deep U, gate 54.1 review. Never use as a
  // remix seed; renderVariation blocks it outright.
  "electric-blue-premium-london": {
    name: "Electric Blue Premium London",
    outfit:
      "a purple shard-faceted blazer and matching wide-leg trousers with green circuitry embroidery and gold trim and gold buckle hardware, worn over a chocolate brown ribbed turtleneck with a deep U cutout, purple heeled boots, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet London rooftop terrace at night with the lit skyline behind her",
    pose: "standing facing the camera with her hands in her pockets, confident, in charge",
  },
  // Railed with flaw: hips noticeably fuller than canon 42 against the
  // 27 waist, gate 52.9 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "electric-blue-swim-washington-dc": {
    name: "Electric Blue Swim Washington DC",
    outfit:
      "an electric blue and chocolate brown color-block swim-style two-piece with thin straps, gold trim and a high-cut leg, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Washington DC sidewalk at night under an arched colonnade with string lights and a green neon sign",
    pose: "standing facing the camera with her arms spread wide, confident, in charge",
  },
  // Railed with flaw: deep U narrows to slightly pointed tip at base,
  // hips fuller than canon 42, gate 69.4 review. Never use as a remix
  // seed; renderVariation blocks it outright.
  "droppedwaist-2026-12-10-2000-kaedra-mimic": {
    name: "Dropped Waist Mimic Paris",
    outfit:
      "a long-sleeve black dropped-waist dress with ivory panels, burgundy accents and gold zip and buckle hardware, black pointed heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris street at night with lit storefronts and cafe lights behind her",
    pose: "standing facing the camera with her hands clasped low, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, rounded deep U pass,
  // gate 39.3 review, angled face. Never use as a remix seed;
  // renderVariation blocks it outright.
  "droppedwaist-2026-12-10-2000-kaedra-premium": {
    name: "Dropped Waist Premium Lake Worth Pier",
    outfit:
      "a purple shard gown with green circuitry accent, gold trim and a high slit, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Lake Worth Pier terrace at night beside stone columns and marina lights",
    pose: "standing with one hand raised to her hair and her face angled to the side, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 99.3 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "droppedwaist-2026-12-10-2000-kaedra-swim": {
    name: "Dropped Waist Swim Washington DC",
    outfit:
      "a black and ivory color-block swim-style two-piece with burgundy accent and gold hardware, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Washington DC street at night with neon storefront light behind her",
    pose: "standing facing the camera with her arms crossed, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 40.8 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "droppedwaist-2026-12-10-2000-kaedra-lingerie": {
    name: "Dropped Waist Lingerie Dubai",
    outfit:
      "a deep shard purple lace and satin lingerie set with ivory lace, purple strappy heels, a gold bracelet, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Dubai marina dock at night with yachts and city lights behind her",
    pose: "standing facing the camera with one hand at her collarbone and one on her hip, confident, in charge",
  },
  // Clean seedable look: sheer layering premium v2, gate 85.7 accept,
  // rounded deep U pass, no flaws. Remix seed allowed.
  "sheerlayering-2026-12-10-2100-kaedra-premium-v2": {
    name: "Sheer Layering Premium London",
    outfit:
      "a purple shard NouGenAi premium gown with transparent organza, chiffon and mesh sheer layers over opaque underpinnings, green circuitry embroidery, gold trim and hardware and a rounded deep U neckline, gold heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy London street corner at night with wet pavement, street lamps and lit storefronts behind her",
    pose: "standing facing the camera with her arms crossed, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 56.5 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "highslit-2026-12-10-2200-kaedra-mimic": {
    name: "High Slit Mimic London",
    outfit:
      "a black sleeveless floor-length gown with ivory side panels, burgundy piping, gold buckle hardware and a high front slit with a gold zip, black pointed heels with gold ankle straps, gold bracelets, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet London street at night with lit storefronts, street lamps and green neon behind her",
    pose: "standing facing the camera with one hand on her hip, confident, in charge",
  },
  // Clean seedable look: high slit premium v2, gate 85.0 accept,
  // rounded deep U pass, hips 42 pass, no flaws. Remix seed allowed.
  "highslit-2026-12-10-2200-kaedra-premium-v2": {
    name: "High Slit Premium NYC",
    outfit:
      "a purple shard NouGenAi premium velvet gown with faceted purple shard panels, green circuitry embroidery, gold trim and hardware, a rounded deep U neckline and a high slit, black strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City rooftop terrace at night with the lit skyline behind her",
    pose: "standing facing the camera with one hand raised and one resting on her thigh, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, rounded deep U pass,
  // gate 79.2 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "highslit-2026-12-10-2200-kaedra-swim-v2": {
    name: "High Slit Two-Piece Lake Worth Pier",
    outfit:
      "a metallic gold, teal and blue color-block swim-style two-piece with thin straps, a rounded deep U neckline, gold trim and gold side hardware and a teal high-slit side panel, gold strappy heels, a gold bracelet, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered Lake Worth Pier walkway at night with hanging lanterns and string lights behind her",
    pose: "standing facing the camera with her arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 61.0 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "highslit-2026-12-10-2200-kaedra-lingerie": {
    name: "High Slit Lingerie Dubai",
    outfit:
      "a purple satin and ivory lace lingerie top with green circuitry embroidery and a matching purple satin and sheer lace high-slit skirt with gold buckle hardware, purple strappy heels with gold ankle straps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Dubai waterfront at golden hour with the skyline and sunlit water behind her",
    pose: "standing facing the camera with one hand in her hair and one at her collarbone, confident, in charge",
  },
  // Railed with flaw: face drift, gate 56.1 review. Never use as a
  // remix seed; renderVariation blocks it outright.
  "trainsbustles-2026-12-10-2300-kaedra-mimic-v2": {
    name: "Trains and Bustles Mimic Washington DC",
    outfit:
      "an ivory satin sweetheart gown with a high front slit, a black sleeveless tailored bustle vest with burgundy piping and gold toggle clasps and a long train with black and burgundy lining, black pointed heels with gold buckles, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Washington DC street at night with lit storefronts, street lamps and green neon behind her",
    pose: "standing facing the camera with her hands resting at her thighs, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, face drift, gate 42.4
  // review. Never use as a remix seed; renderVariation blocks it outright.
  "trainsbustles-2026-12-10-2300-kaedra-premium-v2": {
    name: "Trains and Bustles Premium Tokyo",
    outfit:
      "a purple shard NouGenAi premium corset gown with green circuitry embroidery, gold trim and hardware, faceted panels, ruffled bustle layers, a high slit and a sweeping train, gold strappy heels, a gold cuff, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Tokyo rooftop terrace in daylight with the skyline and Tokyo Tower behind her",
    pose: "standing facing the camera with her arms raised overhead, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, face drift, gate 64.7
  // review. Never use as a remix seed; renderVariation blocks it outright.
  "trainsbustles-2026-12-10-2300-kaedra-swim-v2": {
    name: "Trains and Bustles Two-Piece Paris",
    outfit:
      "a gold and ivory color-block swim-style two-piece with wide straps, gold buckles and trim, a high-cut bottom and a ruffled ivory and gold bustle train with lace at the hip, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris riverside marina walkway at night in the rain with boats and the Eiffel Tower behind her",
    pose: "standing facing the camera with one hand behind her head and one on her hip holding the train, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 78.9 accept.
  // Never use as a remix seed; renderVariation blocks it outright.
  "trainsbustles-2026-12-10-2300-kaedra-lingerie": {
    name: "Trains and Bustles Lingerie Palm Beach",
    outfit:
      "a purple satin lingerie top with ivory lace and green circuitry embroidery, a gold chain belt and a purple satin bustle skirt with ivory lace trim, green circuitry, a high front opening and a long train, purple strappy heels with gold ankle straps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Palm Beach shopping street at night beside a glass storefront with green neon",
    pose: "standing facing the camera with one arm across her waist and one extended, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of rounded deep U,
  // gate 96.8 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "tailoredleather-2026-12-11-0000-kaedra-mimic": {
    name: "Tailored Leather Mimic Paris",
    outfit:
      "a black and tan tailored leather blazer suit with wide tan lapels and side panels, a gold clasp, flap pockets with gold buckle hardware and matching black leather trousers with a tan side stripe, black pointed heels with ankle straps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a covered Paris arcade at night with wet cobblestones, stone arches, lanterns and green neon behind her",
    pose: "standing facing the camera with her hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of rounded deep U,
  // gate 84.7 accept, v1. Never use as a remix seed; renderVariation
  // blocks it outright.
  "tailoredleather-2026-12-11-0000-kaedra-premium": {
    name: "Tailored Leather Premium NYC",
    outfit:
      "a purple shard NouGenAi premium tailored leather corset jacket and matching trousers with green circuitry embroidery, bronze panels, faceted shoulder and bust panels and gold zips and buckle hardware, gold heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City waterfront promenade at night with street lamps and city lights behind her",
    pose: "standing facing the camera with one hand at her collar and one in her pocket, legs crossed, confident, in charge",
  },
  // Clean seedable look: tailored leather swim, gate 66.2 review,
  // no flaws. Remix seed allowed.
  "tailoredleather-2026-12-11-0000-kaedra-swim": {
    name: "Tailored Leather Swim Lake Worth",
    outfit:
      "a color-block tailored leather swim-style two-piece with black, tan, blue, purple and yellow panels, a cropped top with gold strap buckles and black leather shoulder caps and a high-cut bottom with gold buckles, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered Lake Worth pier walkway at night with lanterns and string lights behind her",
    pose: "standing facing the camera with her hands resting at her thighs, confident, in charge",
  },
  // Clean seedable look: tailored leather lingerie v2, gate 36.1
  // review, no flaws. Remix seed allowed.
  "tailoredleather-2026-12-11-0000-kaedra-lingerie-v2": {
    name: "Tailored Leather Lingerie Dubai",
    outfit:
      "a purple satin and black leather lingerie bodysuit with purple lace, gold buckle straps and hardware and green circuitry lace trim at the hips, black strappy heels with ankle straps, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Dubai glass terrace in daylight with the skyline behind her",
    pose: "standing facing the camera with one hand in her hair and one arm across her waist, legs crossed, confident, in charge",
  },
  // Clean seedable look: fringe mimic v2, gate 99.3 accept, rounded
  // deep U, hips 42, no flaws. Remix seed allowed.
  "fringe-2026-12-11-0100-kaedra-mimic-v2": {
    name: "Fringe Mimic Dubai",
    outfit:
      "a cognac suede long fringe coat with black trim, black and gold beaded fringe at the shoulders, cuffs and hem and gold buckle hardware over a chocolate brown rounded deep U romper, brown pointed heels with gold buckles, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a sunlit Dubai plaza in daylight with sandstone buildings and palm trees behind her",
    pose: "standing facing the camera with her arms down, one elbow out and one knee bent, confident, in charge",
  },
  // Clean seedable look: fringe premium v2, gate 96.7 accept, rounded
  // deep U, hips 42, no flaws. Remix seed allowed.
  "fringe-2026-12-11-0100-kaedra-premium-v2": {
    name: "Fringe Premium Lantana Beach",
    outfit:
      "a purple shard NouGenAi premium fringe set with green circuitry embroidery and gold trim, a rounded deep U top with purple and gold fringe and an asymmetric purple skirt with gold buckles and layered purple, gold and green fringe, gold strappy heels, a gold cuff, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "beside a glass facade at Lantana Beach at night with a marina, boats and city lights behind her",
    pose: "standing facing the camera with one hand on her thigh and one forearm low across her body, one knee bent, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of rounded deep U,
  // gate 63.5 review, v1. Never use as a remix seed; renderVariation
  // blocks it outright.
  "fringe-2026-12-11-0100-kaedra-swim": {
    name: "Fringe Swim Paris",
    outfit:
      "a gold, sky blue, lavender and cognac fringe-trim swim-style two-piece with a gold clasp, gold buckle hardware and layered lavender, cognac and gold beaded fringe at the bust and hips, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris cobblestone street at night with Haussmann buildings, street lamps and green neon behind her",
    pose: "standing facing the camera with one hand in her hair and one at her collarbone, legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of rounded deep U,
  // gate 78.5 accept, v1. Never use as a remix seed; renderVariation
  // blocks it outright.
  "fringe-2026-12-11-0100-kaedra-lingerie": {
    name: "Fringe Lingerie NYC",
    outfit:
      "a deep purple satin and lace lingerie set with green circuitry embroidery, gold buckle straps and gold beaded fringe at the underbust and hips, purple strappy heels with gold fringe ankle straps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City waterfront promenade at night with the skyline, street lamps and green neon behind her",
    pose: "standing facing the camera with one arm overhead and one hand on her hip in a stride, confident, in charge",
  },
  // Clean seedable look: soft shearling mimic, gate 98.6 accept,
  // rounded deep U, hips 42, no flaws. Remix seed allowed.
  "shearling-mimic-nyc": {
    name: "Shearling Mimic NYC",
    outfit:
      "a cognac shearling belted long coat with cream shearling collar, lapels, cuffs and hem and a brown belt with gold buckle hardware over a beige ribbed turtleneck top with a rounded deep U neckline and taupe straight trousers, cognac ankle boots, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet New York City waterfront promenade at night with the skyline, street lamps and green neon behind her",
    pose: "standing facing the camera with one hand in her hair and one hand in her coat pocket, legs crossed, confident, in charge",
  },
  // Clean seedable look: soft shearling premium v2, gate 76.2 accept,
  // rounded deep U, hips 42, no flaws. Remix seed allowed.
  "shearling-premium-dubai": {
    name: "Shearling Premium Dubai",
    outfit:
      "a purple shard shearling long coat with cream shearling collar and lapels, green circuitry panels, gold piping, gold buttons and a gold buckle belt over a burgundy rounded deep U top, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on pale stone steps in Dubai in daylight with the skyline and palm trees behind her",
    pose: "standing facing the camera with her hands clasped low in front of her and one leg forward through the coat opening, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 53.0 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "shearling-swim-paris": {
    name: "Shearling Swim Paris",
    outfit:
      "a cognac and cream shearling-trim swim-style two-piece with gold strap hardware under an open cognac shearling long coat with cream shearling collar, lapels, cuffs and hem and gold buckle straps, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Paris terrace in golden rain with Haussmann rooftops and sunset behind her",
    pose: "standing facing the camera with her arms crossed over her waist, legs crossed, confident, in charge",
  },
  // Clean seedable look: soft shearling lingerie v3, gate 51.3 review,
  // rounded deep U, hips 42, no flaws. Remix seed allowed.
  "shearling-lingerie-palmbeach": {
    name: "Shearling Lingerie Palm Beach",
    outfit:
      "a purple lace and satin lingerie set with green circuitry embroidery, cream shearling trim and gold hardware under an open cognac shearling-trim long coat with cream shearling collar, lapels, cuffs and hem and a gold buckle strap, purple strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Palm Beach Island marina dock at night with yachts, palm trees and Worth Avenue lights behind her",
    pose: "standing facing the camera with one hand raised and one hand at her waist, legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 98.6 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "marabou-mimic-dubai": {
    name: "Marabou Mimic Dubai",
    outfit:
      "a cream double-breasted blazer with pink marabou plume trim at the lapels and cuffs and gold button hardware over a blush pink deep V bodysuit, high-waist blue straight jeans, beige suede heeled ankle boots with gold buckles, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "against a glass facade in Dubai in daylight with the skyline reflected behind her",
    pose: "standing facing the camera with one arm raised overhead and one hand on her thigh, one knee bent, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U,
  // gate 80.5 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "marabou-premium-nyc": {
    name: "Marabou Premium NYC",
    outfit:
      "a purple shard NouGenAi premium quilted blazer dress with green circuitry embroidery, gold piping, a gold toggle clasp and cream marabou plume trim at the lapels and cuffs, purple pointed heels with gold hardware, gold hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet New York City sidewalk at night under hanging Edison bulbs with arched storefronts and city lights behind her",
    pose: "walking toward the camera with one hand in her hair, legs crossed mid-stride, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, hips fuller
  // than canon 42, gate 27.8 review. Never use as a remix seed;
  // renderVariation blocks it outright.
  "marabou-swim-miami": {
    name: "Marabou Swim Miami",
    outfit:
      "a blush pink and mint swim-style two-piece with cream and pink marabou plume trim at the bust, underbust and hips and gold strap hardware, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Miami Beach hotel terrace at night with green neon, palm trees and lantern-lit columns behind her",
    pose: "standing facing the camera with one hand raised to her shoulder, legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // gate 78.1 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "stripedknits-mimic-london": {
    name: "Striped Knits Mimic London",
    outfit:
      "a bold brown and blue striped ribbed knit sweater with burgundy and cream accent stripes, a deep U neckline with gold trim and toggle hardware, matching wide-leg striped knit trousers with a drawstring waist, brown pointed designer heels with gold buckles, gold triangle earrings, gold bangles and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wooden London riverside boardwalk in cloudy daylight with the river and skyline behind her",
    pose: "standing facing the camera with one arm crossed at her waist and the other relaxed at her side, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // gate 83.6 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "stripedknits-premium-dubai": {
    name: "Striped Knits Premium Dubai",
    outfit:
      "a purple shard NouGenAi premium cropped knit cardigan with green circuitry embroidery, gold braid trim, gold buttons and a deep U neckline, a matching purple knit skirt with green circuitry pattern, gold trim and gold buckle and chain hardware at the waist, gold strappy heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a palm-lined Dubai street in clear daylight",
    pose: "standing facing the camera in a wide stance with one hand at her collarbone, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gold triangle earrings
  // instead of shard earrings, gate 87.0 accept. Never use as a remix
  // seed; renderVariation blocks it outright.
  "stripedknits-swim-nyc": {
    name: "Striped Knits Swim NYC",
    outfit:
      "a swim-style two-piece with a bold striped knit motif in teal, burgundy and olive-gold stripes, a deep U neckline, thin gold straps, gold trim and a matching high-cut bottom with gold hardware, gold strappy heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City waterfront promenade at night with street lamps, green neon, benches and city lights behind her",
    pose: "standing facing the camera with one hand in her hair, legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // gate 79.0 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "skirtsuit-mimic-paris": {
    name: "Skirt Suits Mimic Paris",
    outfit:
      "a sharp-shouldered charcoal blazer with purple piping and gold buttons over a navy satin top, a matching charcoal pencil skirt with purple piping and gold hardware, navy pointed heels with gold toe caps, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a Paris stone arcade in the rain with wet reflective paving and Haussmann buildings behind her",
    pose: "standing facing the camera with one hand on her hip, legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of rounded deep U, gold
  // and purple diamond earrings instead of shard earrings, gate 99.0
  // accept. Never use as a remix seed; renderVariation blocks it outright.
  "skirtsuit-premium-dc": {
    name: "Skirt Suits Premium Washington DC",
    outfit:
      "a purple shard NouGenAi premium sharp-shouldered blazer with green circuitry lines, gold shoulder panels, gold trim and a pointed V neckline, a matching purple shard pencil skirt with green circuitry, gold trim and a gold side zip, gold pointed heels and gold and purple diamond earrings, premium shelf-ready designer quality",
    setting: "under a Washington DC hotel porte-cochere at night with lanterns, wet stone and city lights behind her",
    pose: "standing facing the camera with arms crossed low at her waist, legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // gate 98.6 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "skirtsuit-swim-dubai": {
    name: "Skirt Suits Swim Dubai",
    outfit:
      "a fitted charcoal and navy color-block swim two-piece with purple accent panels, gold trim, gold straps and gold buckle hardware, a matching high-cut bottom with double gold-buckle side straps, gold strappy heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a sunlit Dubai plaza in daylight with stone paving, pergolas, trees and skyline behind her",
    pose: "standing facing the camera in a wide stance with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // gate 81.3 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "cargoutility-mimic-dc": {
    name: "Cargo Utility Mimic Washington DC",
    outfit:
      "an open burgundy utility jacket with flap cargo pockets and gold hardware over a dark brown deep neckline camisole, black refined cargo pants with a zip cargo pocket and gold hardware, dark pointed ankle-strap heels with gold trim, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Washington DC stone terrace at dusk with the Capitol dome, street lamps and a stone balustrade behind her",
    pose: "striding toward the camera with arms extended low at her sides, legs crossed mid-stride, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U, earrings not
  // shard, gate 83.9 accept. Never use as a remix seed;
  // renderVariation blocks it outright.
  "cargoutility-premium-tokyo": {
    name: "Cargo Utility Premium Tokyo",
    outfit:
      "a purple shard NouGenAi premium utility jacket with green circuitry lines, gold zips, gold hardware and a pointed V neckline, matching purple refined cargo pants with green circuitry, flap cargo pockets and gold hardware, purple pointed heeled ankle boots with gold buckles, gold and purple geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Tokyo harbor boardwalk at night with moored boats, dock lights and city lights behind her",
    pose: "standing facing the camera with arms crossed at her waist, confident, in charge",
  },
  // Railed with flaw: garment substitution, reads as lace bra with
  // utility jacket and cargo pants, not a lingerie set, gate 93.6
  // accept. Never use as a remix seed; renderVariation blocks it
  // outright.
  "cargoutility-lingerie-miami": {
    name: "Cargo Utility Lingerie Miami Beach",
    outfit:
      "an open emerald utility jacket with green circuitry embroidery and purple lace cuffs over a purple lace bra, dark brown refined cargo pants with flap cargo pockets and gold hardware, gold strappy heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Miami Beach rooftop terrace at golden hour with palm trees, the ocean and beachfront buildings behind her",
    pose: "standing facing the camera with one arm raised over her head and the other hand on her hip, legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // gate 87.0 accept. Never use as a remix seed; renderVariation
  // blocks it outright.
  "intelligentlayering-mimic-dc": {
    name: "Intelligent Layering Mimic Washington DC",
    outfit:
      "an oversized black chunky knit coat slipped off one shoulder with black leather trim, cuffs and hem panels, gold hardware and black lace at the cuffs and hem over an ivory satin camisole with thin straps, black high-waist tailored trousers, black pointed heeled ankle boots with gold zips and buckles, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in front of a Washington DC glass facade in daylight with city buildings reflected behind her",
    pose: "standing facing the camera with one hand raised and the other resting on her thigh, legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 58.2 review (v2).
  // Never use as a remix seed; renderVariation blocks it outright.
  "intelligentlayering-premium-tokyo": {
    name: "Intelligent Layering NouGenAi Premium Tokyo",
    outfit:
      "a fitted purple shard NouGenAi premium layered zip jacket with green circuitry lines, gold trim, faceted shard panels and black lace panels over black lace, matching purple fitted pants with green circuitry, black lace side panels, faceted shard panels and gold buckle hardware, gold strappy heels, purple shard earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Tokyo street at night beside a glass storefront with city lights and rain behind her",
    pose: "standing facing the camera with arms crossed low at her waist, legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gold triangle earrings
  // instead of shard earrings, gate 60.9 review (v2). Never use as a
  // remix seed; renderVariation blocks it outright.
  "intelligentlayering-swim-paris": {
    name: "Intelligent Layering Swim Paris",
    outfit:
      "an ivory and dark brown color-block swim two-piece layered with white lace trim at the bust, underbust and hips, gold straps, gold hardware and brown strap details, a matching high-cut bottom, brown ankle-strap heeled sandals with gold hardware, gold triangle earrings, gold bangles and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wooden boardwalk beside the Seine in Paris under an overcast sky with a stone bridge and Haussmann buildings behind her",
    pose: "standing facing the camera with one hand on her hip, legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // hair reads curly rather than long wavy, gate 60.7 review. Never use
  // as a remix seed; renderVariation blocks it outright.
  "bowslace-mimic-paris": {
    name: "Bows Lace Mimic Paris",
    outfit:
      "an open cream mohair cardigan with pearl buttons and black lace trim at the collar and cuffs over a blush pink satin camisole with black lace trim, a pink satin bow tied at the neck, matching blush pink satin wide-leg trousers with a gold chain belt, dark green pointed pumps with gold heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a Paris glass atrium in the rain with rain-streaked panes and Haussmann buildings behind her",
    pose: "standing facing the camera with one hand behind her head, one knee bent, confident, in charge",
  },
  // Clean, gate 82.8 accept (v2), remix-seedable.
  "bowslace-premium-palmbeach": {
    name: "Bows Lace Premium Palm Beach Island (Worth Ave)",
    outfit:
      "a purple shard NouGenAi premium blazer with green circuitry embroidery, black lace trim at the lapels, cuffs and hem, gold piping and a large purple satin bow at the shoulder over a magenta satin blouse with black lace trim, matching purple satin trousers with gold hardware, purple pointed pumps with gold buckles, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a palm-lined Palm Beach Island Worth Avenue sidewalk in clear daylight with storefronts and palm trees behind her",
    pose: "standing facing the camera with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, persists after one
  // regeneration, gate 62.2 review (v2). Never use as a remix seed;
  // renderVariation blocks it outright.
  "bowslace-swim-dubai": {
    name: "Bows Lace Swim Dubai",
    outfit:
      "a cream and blush pink swim two-piece with pink lace trim, a bow tied at the center bust, gold straps and gold hardware, a matching high-cut bottom with pink lace trim and gold side buckles, black ankle-strap heels, gold earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Dubai rooftop terrace at night with the lit skyline and Burj Khalifa behind her",
    pose: "standing facing the camera with one hand at her collarbone and the other behind her back, legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 82.4 accept (v2).
  // Never use as a remix seed; renderVariation blocks it outright.
  "bowslace-lingerie-nyc": {
    name: "Bows Lace Lingerie New York City",
    outfit:
      "a deep purple satin and black lace lingerie set with small purple bows at the straps, center bust and waist, gold hardware and green circuitry embroidery accents, black ankle-strap heels with gold hardware, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City sidewalk in cloudy daylight with autumn trees and brownstones behind her",
    pose: "standing facing the camera with one hand raised in a wave and the other hand on her hip, legs crossed, confident, in charge",
  },
  // Clean, gate 97.6 accept, remix-seedable. Leopard print trend winter
  // 2026/27, source Milano Fashion World.
  "leopardprint-mimic-dc": {
    name: "Leopard Print Mimic Washington DC",
    outfit:
      "an open double-breasted leopard print coat in ochre and chocolate tones with gold buttons and gold hardware over a black knit top with a deep rounded neckline, a matching high-waist leopard midi skirt with gold hardware, gold ankle-strap heels, gold shard earrings, gold bracelets and a gold N pendant, leopard as a warm rich neutral, premium shelf-ready designer quality",
    setting: "on a Washington DC tree-lined street in daylight with palm trees, autumn leaves and classical buildings behind her",
    pose: "standing facing the camera with one hand raised above her head and the other resting on her skirt, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of the rounded deep U,
  // gate 78.0 accept (v2). Never use as a remix seed; renderVariation
  // blocks it outright.
  "leopardprint-premium-palmbeach": {
    name: "Leopard Print Premium Palm Beach",
    outfit:
      "a fitted long-sleeve purple shard leopard print midi dress with green circuitry accents, gold trim, gold buttons, a gold belt and gold hardware, gold ankle-strap heels, purple shard earrings, a gold bracelet and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "walking down stone steps on Palm Beach Worth Avenue in clear daylight with palm trees and storefronts behind her",
    pose: "walking toward the camera down the steps with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of the rounded deep U,
  // hips fuller than canon 42, gate 75.0 accept. Never use as a remix
  // seed; renderVariation blocks it outright.
  "leopardprint-swim-tokyo": {
    name: "Leopard Print Swim Tokyo",
    outfit:
      "a camel and chocolate leopard print swim-style two-piece with thin straps, gold trim and gold hardware and a high-cut bottom, gold ankle-strap heels, gold shard earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet Tokyo sidewalk at night beside a glass facade with a glowing green circuitry line, city lights and traffic behind her",
    pose: "standing facing the camera with one hand in her hair and the other on her hip, legs crossed, confident, in charge",
  },
  // Railed with flaw: weak face match per gate review, gold triangle
  // earrings instead of shard earrings, gate 34.8 review (v1 kept as best;
  // v2 reject 43.0 not railed). Never use as a remix seed; renderVariation
  // blocks it outright. Two-tone color trend, 2026-12-11 11:00 EST.
  "twotone-mimic-dc": {
    name: "Two-Tone Mimic Washington DC",
    outfit:
      "a fitted long-sleeve ribbed knit top split down the middle in chartreuse green and cobalt blue with a rounded deep U keyhole neckline and gold side zips, high-waist emerald green tailored trousers with gold buttons, a cobalt blue belt with gold buckles tied at the waist, chartreuse pointed pumps with gold heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in the middle of a Washington DC tree-lined street in daylight with palm trees, bare trees and brick buildings behind her",
    pose: "standing facing the camera with both arms raised and crossed above her head and legs planted wide, confident, in charge",
  },
  // Railed with flaw: garment substitution to a one-piece swimsuit instead
  // of a full dressed outfit, hips fuller than canon 42, gate 50.9 review
  // (v1 refused, no take). Never use as a remix seed; renderVariation
  // blocks it outright. Two-tone color trend, 2026-12-11 11:00 EST.
  "twotone-premium-lantana": {
    name: "Two-Tone Premium Lantana Beach",
    outfit:
      "a two-tone one-piece swimsuit split down the middle in purple shard geometric panels and crimson red with green circuitry embroidery, gold trim and gold buckle hardware and a rounded deep U neckline, gold ankle-strap heels, purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on pale stone steps at Lantana Beach in bright daylight with sand, dune grass and the ocean behind her",
    pose: "standing facing the camera with one hand raised into her hair, the other behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gold triangle earrings
  // instead of shard earrings, gate 42.4 review (v1 accept 87.6 superseded
  // by this corrected take; neckline fixed to rounded deep U). Never use
  // as a remix seed; renderVariation blocks it outright. Two-tone color
  // trend, 2026-12-11 11:00 EST.
  "twotone-swim-dubai": {
    name: "Two-Tone Swim Dubai",
    outfit:
      "a two-tone swim-style two-piece in cobalt blue, teal and chartreuse color blocks with gold trim, gold chain hardware, a rounded deep U neckline and tie sides, gold ankle-strap heels, gold triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a polished marble terrace in Dubai at night with lit lanterns, palm trees, a glowing green neon line and city towers behind her",
    pose: "standing facing the camera with one hand raised behind her head and legs crossed, confident, in charge",
  },
  // Clean, gate 72.4 accept (v1 reject 45.4 superseded), remix-seedable.
  // Two-tone color trend, 2026-12-11 11:00 EST.
  "twotone-lingerie-paris": {
    name: "Two-Tone Lingerie Paris",
    outfit:
      "a deep purple satin and lace lingerie set with green and blue circuitry embroidery, gold hardware and a rounded deep U neckline, gold ankle-strap heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Paris rooftop terrace at dusk with Haussmann rooftops, an iron railing and warm terrace lights behind her",
    pose: "standing in three-quarter view looking off to the side with one hand at her collarbone and legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings,
  // hips fuller than canon 42, gate 75.1 accept. Never use as a remix
  // seed; renderVariation blocks it outright. Low-pile faux fur collars,
  // trim and accessories trend, winter 2026/27, 2026-12-11 12:00 EST.
  // Mimic slot gate-rejected (v1 26.7, v2 43.1) and not railed.
  "fauxfur-premium-london": {
    name: "Faux Fur Premium London",
    outfit:
      "a fitted deep purple long-sleeve top with burgundy sleeves, green circuitry embroidery, gold trim and a rounded deep U neckline under a large purple low-pile faux fur collar, matching deep purple trousers with green circuitry side panels and gold buckle hardware, purple ankle boots with gold zips, gold triangle earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a rain-wet London street at night with townhouses, glowing shopfronts and a lit street lamp behind her",
    pose: "walking toward the camera with hands clasped in front and legs crossed mid-stride, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of rounded deep U, hips
  // fuller than canon 42, gold diamond earrings instead of shard
  // earrings, gate 86.4 accept. Never use as a remix seed;
  // renderVariation blocks it outright. Low-pile faux fur collars, trim
  // and accessories trend, winter 2026/27, 2026-12-11 12:00 EST.
  "fauxfur-swim-nyc": {
    name: "Faux Fur Swim New York City",
    outfit:
      "a mauve swim-style two-piece top trimmed in brown low-pile faux fur with gold piping, gold chain straps and a pointed V neckline, a matching olive two-piece bottom trimmed in brown faux fur with gold chain hardware, gold ankle-strap heels, gold diamond earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wide stone brownstone steps in New York City in daylight with a stone balustrade and brownstone facades behind her",
    pose: "standing facing the camera with both arms raised, hands framing her neck and legs planted wide, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gold triangle earrings
  // instead of shard earrings, gate 58.9 review. Never use as a remix
  // seed; renderVariation blocks it outright. Low-pile faux fur collars,
  // trim and accessories trend, winter 2026/27, 2026-12-11 12:00 EST.
  "fauxfur-lingerie-tokyo": {
    name: "Faux Fur Lingerie Tokyo",
    outfit:
      "a deep purple satin and lace lingerie set trimmed in dark purple low-pile faux fur along the cups and waistband with green circuitry embroidery and gold hardware, purple and gold ankle-strap heels, gold triangle earrings, gold bracelets and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Tokyo rooftop terrace at night with the lit Tokyo Tower and city skyline behind her",
    pose: "standing facing the camera with one hand raised into her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: gold diamond earrings instead of shard earrings,
  // gate 58.3 review (v2; superseded v1 not railed). Never use as a remix
  // seed; renderVariation blocks it outright. Thigh-high boots trend,
  // winter 2026/27, 2026-12-11 13:00 EST.
  "thighhigh-mimic-lakeworth": {
    name: "Thigh-High Boots Mimic Lake Worth Pier",
    outfit:
      "a long black open coat with gold buckle hardware over a black ribbed knit top with a rounded deep U neckline, a high-waist brown leather midi skirt, brown leather thigh-high boots with gold buckle straps, gold diamond earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on the Lake Worth Pier boardwalk in daylight with the ocean, pier posts, railings, palm trees and a yellow flag behind her",
    pose: "standing facing the camera with arms crossed and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 99.2 accept (v2;
  // superseded v1 not railed). Never use as a remix seed; renderVariation
  // blocks it outright. Thigh-high boots trend, winter 2026/27,
  // 2026-12-11 13:00 EST.
  "thighhigh-premium-dubai": {
    name: "Thigh-High Boots Premium Dubai",
    outfit:
      "a deep purple geometric shard-pattern halter top with green circuitry embroidery, gold trim, gold buckle hardware and a rounded deep U neckline, a matching high-cut purple geometric bottom with green circuitry and gold buckles, matching purple thigh-high boots with green circuitry, gold zips and gold buckles, and purple shard earrings, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a rain-wet Dubai street at night with glowing shopfronts, palm trees, street lights and the lit Burj Khalifa behind her",
    pose: "standing facing the camera with arms crossed low, one hand on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of the rounded deep U,
  // hips fuller than canon 42, gold diamond earrings instead of shard
  // earrings, gate 41.3 review (gate-rejected swim v2 not railed). Never
  // use as a remix seed; renderVariation blocks it outright. Thigh-high
  // boots trend, winter 2026/27, 2026-12-11 13:00 EST.
  "thighhigh-swim-london": {
    name: "Thigh-High Boots Swim London",
    outfit:
      "a burgundy and chartreuse swim-style two-piece top with gold buckle straps and a pointed V neckline, a matching burgundy and teal two-piece bottom with gold buckle hardware, burgundy and teal thigh-high boots with gold zips and gold buckle straps, gold diamond earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wide stone steps in London at night with stone buildings, lit windows and street lamps behind her",
    pose: "standing facing the camera with one arm raised behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V neckline instead of the rounded deep U,
  // hips fuller than canon 42, gold diamond earrings instead of shard
  // earrings, gate 52.8 review. Never use as a remix seed;
  // renderVariation blocks it outright. Thigh-high boots trend, winter
  // 2026/27, 2026-12-11 13:00 EST.
  "thighhigh-lingerie-dc": {
    name: "Thigh-High Boots Lingerie Washington DC",
    outfit:
      "a deep purple satin and lace lingerie top with green circuitry embroidery and a pointed V neckline, a matching high-waist purple satin and lace bottom with green circuitry and garter straps, purple satin and lace thigh-high boots with gold buckle straps, gold diamond earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in the middle of a Washington DC tree-lined street in daylight with palm trees, bare trees, fallen leaves and brick buildings behind her",
    pose: "standing facing the camera with one arm raised behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: gold diamond earrings instead of shard earrings,
  // gate 87.7 accept (mimic v2). Never use as a remix seed;
  // renderVariation blocks it outright. Opera gloves trend, winter
  // 2026/27, 2026-12-11 14:00 EST.
  "operagloves-mimic-palmbeach": {
    name: "Opera Gloves Mimic · Palm Beach",
    outfit:
      "a fitted black leather three-quarter sleeve midi dress with a rounded deep U neckline trimmed in cream and burgundy, black leather opera gloves reaching above the elbow with gold buttons, a thin black belt with a gold buckle, cream and burgundy hip piping, black pointed pumps with gold detail, gold diamond earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Palm Beach waterfront boardwalk in daylight with a marina, white yachts, palm trees and pink waterfront buildings behind her",
    pose: "standing facing the camera with one gloved hand raised into her hair, the other resting on her thigh and legs crossed, confident, in charge",
  },
  // Clean seedable, gate 98.3 accept (NouGenAi premium v2). Opera gloves
  // trend, winter 2026/27, 2026-12-11 14:00 EST.
  "operagloves-premium-paris": {
    name: "Opera Gloves Premium · Paris",
    outfit:
      "a deep purple geometric shard-pattern leather top with green circuitry accents, gold trim, gold buckle hardware and a rounded deep U neckline, matching purple leather opera gloves with green circuitry and gold buckles, high-waist brown suede trousers with a gold buckle belt, purple pointed heels with gold detail, purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a Paris hotel porte-cochere at night in the rain with glowing lanterns, stone columns, wet pavement, Paris buildings and a green circuitry panel behind her",
    pose: "perched facing the camera with one gloved arm raised behind her head, the other crossed low and one knee bent, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate detection_failed, no score. Never use as
  // a remix seed; renderVariation blocks it outright. Scales sequins
  // SS27 trend, hourly fashion 2026-12-17 18:00 EST, mimic. Swim and
  // lingerie blocked, empty, no placeholders.
  "scalessequins-mimic": {
    name: "Scales Sequins Mimic",
    outfit:
      "a silver scale sequin mini dress with thin straps, a pointed deep V neckline, black and purple sequin side panels, gold ring and chain trim at the center and under the bust, a gold chain belt with a purple shard pendant, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "outside a hotel entrance at night with stone columns, warm ceiling lights, a revolving door, a black SUV, wet pavement and street lights behind her",
    pose: "standing facing the camera with arms crossed low at her waist and legs together, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate detection_failed, no score. Never use as
  // a remix seed; renderVariation blocks it outright. Scales sequins
  // SS27 trend, hourly fashion 2026-12-17 18:00 EST, NouGenAi premium.
  // Swim and lingerie blocked, empty, no placeholders.
  "scalessequins-premium": {
    name: "Scales Sequins Premium",
    outfit:
      "a purple scale sequin mini dress with thin straps and gold buckles, a pointed deep V neckline, a green circuitry stripe down the center, gold piping along the seams, large gold faceted drop earrings, a gold N pendant and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a Paris rooftop terrace at night with the lit Eiffel Tower, city rooftops, lanterns, planters, a railing and glass panels behind her",
    pose: "standing facing the camera with one hand at her strap, the other behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: weak face match; gate review 50.5. Never use as
  // a remix seed; renderVariation blocks it outright. Anti-romance
  // vinyl SS27 trend, hourly fashion 2026-12-17 12:00 EST, NouGenAi
  // premium Washington DC 12:03 day. Mimic, swim and lingerie blocked,
  // empty, no placeholders.
  "antiromancevinyl-premium-dc": {
    name: "Anti-Romance Vinyl Premium Washington DC",
    outfit:
      "a high gloss purple vinyl cropped jacket with gold zips worn open over a fitted purple vinyl dress with a rounded deep U neckline, a diagonal green circuitry stripe and a high front slit on the knee skirt, purple shard earrings, a gold N pendant, a gold bracelet and purple and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a Washington DC waterfront promenade in daylight with the Washington Monument, river, tour boat, black railing, lampposts, bare trees and brick and glass buildings behind her",
    pose: "standing facing the camera with one hand at her collar, the other low at her hip and legs crossed in a step, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate detection_failed, no score.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Unexpected peplum SS27 trend, hourly fashion 2026-12-17 06:00 EST,
  // mimic. Swim and lingerie could not generate, no placeholders.
  "unexpectedpeplum-mimic": {
    name: "Unexpected Peplum Mimic",
    outfit:
      "an ivory sculptural peplum blouse with thin straps, a rounded deep U neckline and an asymmetric flared peplum hem, a black belt with a gold buckle, a black knee pencil skirt, purple shard earrings, a gold N pendant and black pointed stiletto pumps, premium shelf-ready designer quality",
    setting: "on a waterfront promenade at night with glowing lampposts, a black railing, wet pavement and a lit city skyline behind her",
    pose: "standing facing the camera with one hand raised, the other on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gold earrings instead of
  // purple shard; gate accept 89.2. Never use as a remix seed;
  // renderVariation blocks it outright. Unexpected peplum SS27 trend,
  // hourly fashion 2026-12-17 06:00 EST, NouGenAi premium. Swim and
  // lingerie could not generate, no placeholders.
  "unexpectedpeplum-premium": {
    name: "Unexpected Peplum Premium",
    outfit:
      "a purple silk peplum top with thin straps, a rounded deep U neckline and sculptural pointed peplum panels trimmed with green circuitry and gold piping, an obsidian black knee skirt with a high side slit and a green circuitry stripe along the slit, gold leaf earrings, a gold N pendant, a gold bracelet and black and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on waterfront stone steps at dusk with a pier, pavilion lights, dark water and green rim light behind her",
    pose: "standing facing the camera with one hand in her hair, the other low at her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; skirt cobalt above knee not matching yellow knee skirt; gate detection_failed, no score.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Baroque beading SS27 trend, hourly fashion 2026-12-17 00:00 EST,
  // mimic. Swim and lingerie blocked, empty, no placeholders.
  "baroquebeading-mimic": {
    name: "Baroque Beading Mimic",
    outfit:
      "a sunshine yellow fully beaded fitted crop top with ornate baroque swirl beadwork, navy bead accents and a rounded deep U neckline, a cobalt blue beaded skirt above the knee with yellow and gold baroque floral beadwork and a high side slit, a gold belt with an ornate buckle, purple shard earrings, a gold N pendant, a gold bracelet and gold ankle-strap stiletto sandals, premium shelf-ready designer quality",
    setting: "in a glass atrium at night with rain streaked panes, warm sconce light, palm plants, a wet black marble floor and green rim light behind her",
    pose: "standing facing the camera with hands clasped in front and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score; shelf pass.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Baroque beading SS27 trend, hourly fashion 2026-12-17 00:00 EST,
  // NouGenAi premium. Swim and lingerie blocked, empty, no placeholders.
  "baroquebeading-premium": {
    name: "Baroque Beading Premium",
    outfit:
      "a shard purple silk fitted top with violet, emerald and gold baroque beadwork, thin beaded straps and a pointed deep V neckline with a gold ring at the center, an obsidian black beaded knee skirt with an emerald circuit bead stripe and gold trim, a purple and gold belt with a hexagonal buckle and dangling shard charms, purple shard earrings, a gold N pendant, a gold bracelet and purple and gold strappy stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a covered terrace edge in Tokyo drizzle with rain beyond, wet pavement, green neon light, potted plants, a purple umbrella and city buildings behind her",
    pose: "standing facing the camera with one hand in her hair, the other at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 71.4.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Skinny scarves SS27 trend, hourly fashion 2026-12-16 18:00 EST,
  // mimic Tokyo day. Trend source: Fashionista, Spring 2027 trends,
  // published 2026-10-09, skinny scarves, New York. Module Skinny
  // Scarves Lane Pose Smile. Swim and lingerie blocked v1 v2 v3,
  // empty, no placeholders.
  "skinnyscarves-mimic-tokyo": {
    name: "Skinny Scarves Mimic Tokyo",
    outfit:
      "a red ribbed sleeveless top with a rounded deep U neckline, a bright yellow skinny scarf wrapped at the neck with long tails down the front, cobalt blue wide leg cropped trousers with a high side slit, a blue belt with a gold buckle and gold ring charm, purple shard earrings, a gold N pendant and nude ankle-strap stiletto sandals, premium shelf-ready designer quality",
    setting: "on a wet Tokyo waterfront promenade in daylight with a glass building, marina boats, wet pavement and the city skyline behind her",
    pose: "standing facing the camera with one hand behind her head and the other at her chest, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; clear or silver earrings instead of purple
  // shard; gate review 59.4. Never use as a remix seed;
  // renderVariation blocks it outright. Skinny scarves SS27 trend,
  // hourly fashion 2026-12-16 18:00 EST, NouGenAi premium New York
  // City night. Trend source: Fashionista, Spring 2027 trends,
  // published 2026-10-09, skinny scarves, New York. Module Skinny
  // Scarves Lane Pose Smile. Swim and lingerie blocked v1 v2 v3,
  // empty, no placeholders.
  "skinnyscarves-premium-nyc": {
    name: "Skinny Scarves Premium New York City",
    outfit:
      "a shard purple satin corset top with thin straps, gold trim and a pointed deep V neckline, an emerald green skinny scarf with a circuitry pattern and gold rectangular buckle ends wrapped at the neck, black satin wide leg cropped trousers with a green circuitry side stripe, clear silver drop earrings, a gold N pendant, a gold bracelet and black and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a New York City waterfront promenade at night with lampposts, glass buildings, skyline lights and green rim light behind her",
    pose: "standing facing the camera with one hand resting on her thigh, the other at her side and legs apart, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate detection_failed, no score. Never use
  // as a remix seed; renderVariation blocks it outright. Aloha Attire
  // SS27 trend, the new Hawaiian shirt, hourly fashion 2026-12-16
  // 12:00 EST, mimic Paris. Trend source: W Magazine, The 12 Biggest
  // Fashion Trends From the Spring 2027 Runways, published 2026-10-29,
  // https://www.wmagazine.com/fashion/spring-2027-runway-trends-photos,
  // naming Loro Piana, Miu Miu, Loewe. Module Aloha Attire Lane Pose
  // Smile. Paris 18:01 night silhouette, pose
  // generated-mimic-2c614ba569ec9a97, arms raised_wave/elbow_out, legs
  // bent_knee, monochromatic dominant #0e7c86.
  "alohaattire-mimic-paris": {
    name: "Aloha Attire Mimic Paris",
    outfit:
      "a teal aloha hibiscus shirt worn open over a teal satin panel with a pointed deep V neckline, matching teal hibiscus tailored shorts with gold buttons, purple shard earrings, a gold N pendant, a gold bracelet and gold ankle-strap stiletto sandals, premium shelf-ready designer quality",
    setting: "beside a Paris glass frontage at night with Haussmann buildings, street lamps, palm plants, wet pavement and green neon behind her",
    pose: "standing facing the camera with one hand in her hair, her elbow out, the other arm at her side and one knee bent, confident, in charge",
  },
  // Railed with flaw: gold hoops instead of purple shard earrings;
  // pointed deep V instead of rounded deep U; hips fuller than canon
  // 42; gate detection_failed, no score; shelf pass. Never use as a
  // remix seed; renderVariation blocks it outright. Aloha Attire SS27
  // trend, the new Hawaiian shirt, hourly fashion 2026-12-16 12:00
  // EST, NouGenAi premium Tokyo. Trend source: W Magazine, The 12
  // Biggest Fashion Trends From the Spring 2027 Runways, published
  // 2026-10-29,
  // https://www.wmagazine.com/fashion/spring-2027-runway-trends-photos,
  // naming Loro Piana, Miu Miu, Loewe. Module Aloha Attire Lane Pose
  // Smile. Tokyo 02:01 night backlit_rim, pose
  // generated-premium-8b15ae22ab1e0ff5, arms
  // hand_behind_head/across_body, legs crossed, analogous dominant
  // #6346a4.
  "alohaattire-premium-tokyo": {
    name: "Aloha Attire Premium Tokyo",
    outfit:
      "a shard purple silk aloha shirt with emerald circuit palm embroidery, gold trim, gold buttons and a pointed deep V neckline, matching purple tailored shorts with gold hardware, gold hoop earrings, a gold N pendant, a gold bracelet and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "seated on wide stone steps in Tokyo at night with palm plants, warm uplighting and green neon rim light behind her",
    pose: "seated facing the camera with one hand behind her head, the other across her body resting on her leg and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate detection_failed, no score. Never use
  // as a remix seed; renderVariation blocks it outright. Short cuts
  // playsuit SS27 trend, hourly fashion 2026-12-16 06:00 EST, mimic.
  // Swim and lingerie empty after sanitize rotations, no placeholder
  // railed for either slot.
  "shortcutsplaysuit-mimic": {
    name: "Short Cuts Playsuit Mimic",
    outfit:
      "a crisp white shirting playsuit with rolled short sleeves, chest patch pockets, a pointed deep V neckline, a drawstring waist, gold buttons, large hip patch pockets with gold buttons and tailored shorts, purple shard earrings, a gold N pendant, a gold bracelet and gold ankle-strap stiletto sandals, premium shelf-ready designer quality",
    setting: "at a hotel entrance at night with glass doors, warm interior light, green neon trim, potted plants, wet stone pavement and a black car behind her",
    pose: "standing facing the camera with one hand in her hair, the other resting on her thigh and legs apart, confident, in charge",
  },
  // Railed with flaw: gold leaf earrings instead of shard earrings;
  // hips fuller than canon 42; gate detection_failed, no score;
  // purple shard, green circuitry, gold, shelf pass. Never use as a
  // remix seed; renderVariation blocks it outright. Short cuts
  // playsuit SS27 trend, hourly fashion 2026-12-16 06:00 EST,
  // NouGenAi premium.
  "shortcutsplaysuit-premium": {
    name: "Short Cuts Playsuit Premium",
    outfit:
      "a shard purple tailored playsuit with green circuitry embroidery, gold trim, gold hardware, short sleeves, a rounded deep U neckline, a belted waist with a gold buckle, large hip patch pockets with gold buttons and tailored shorts, gold leaf earrings, a gold N pendant, a gold bracelet and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a hotel porte-cochere at dusk with stone columns, glowing lanterns, glass doors, wet stone pavement, tropical plants and a black car behind her",
    pose: "standing facing the camera with one hand in her pocket, the other at her side and legs apart, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42 against 27 waist; gate review 40.3; rounded deep U pass, premium shelf
  // pass. Never use as a remix seed; renderVariation blocks it outright.
  // Coated co-ord SS27 trend, hourly fashion 2026-12-16 00:00 EST,
  // mimic. Swim and lingerie could not generate after three sanitize
  // rotations, no placeholder railed for either slot.
  "coatedcoord-mimic": {
    name: "Coated Co-ord Mimic",
    outfit:
      "a cream coated blazer worn open with burgundy and navy brushstroke panels and gold buttons over a cream satin top with a rounded deep U neckline, a matching cream coated knee length pencil skirt with a burgundy and navy brushstroke panel, gold waist buttons and a front slit, purple shard earrings, a gold N pendant, a gold bracelet and nude ankle-strap stiletto sandals with gold heels, premium shelf-ready designer quality",
    setting: "on a tree lined paved boulevard in daylight with palm trees, shopfronts and a lamppost behind her",
    pose: "standing facing the camera with one arm raised overhead, the other hand in her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score;
  // purple shard, green circuitry, gold, shelf pass. Never use as a
  // remix seed; renderVariation blocks it outright. Coated co-ord SS27
  // trend, hourly fashion 2026-12-16 00:00 EST, NouGenAi premium.
  "coatedcoord-premium": {
    name: "Coated Co-ord Premium",
    outfit:
      "a shard purple coated cropped blazer with green circuitry brushstroke, gold piping and gold buttons, a matching purple coated mini skirt with green circuitry brushstroke and gold hardware, shard earrings, a gold N pendant and gold ankle-strap stiletto sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a wet stone arcade at night in the rain with glowing shopfronts, street lamps and wet pavement reflections behind her",
    pose: "standing facing the camera with one hand behind her head, the other resting on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42 against 27 waist; gate detection_failed, no score; rounded deep U pass, premium shelf
  // pass. Never use as a remix seed; renderVariation blocks it outright.
  // Modern romanticism SS27 trend, hourly fashion 2026-12-15 18:00 EST,
  // mimic. Swim and lingerie could not generate after three sanitize
  // rotations, no placeholder railed for either slot.
  "modernromanticism-mimic": {
    name: "Modern Romanticism Mimic",
    outfit:
      "an ivory floral embroidered gown with pink and silver blossoms, thin straps, a rounded scoop deep U neckline, a fitted corset waist, a sheer tulle overlay and train over a blush pink satin underskirt and a high slit, purple shard earrings, a gold N pendant, a gold bracelet and gold ankle-strap heels, premium shelf-ready designer quality",
    setting: "at a marble hotel entrance at night with glowing lanterns, stone columns, wet pavement and a black car behind her",
    pose: "standing facing the camera with one hand in her hair and the other resting on the skirt at her thigh, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate detection_failed, no score; rounded deep U pass, purple shard,
  // green circuitry, gold, shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright. Modern romanticism SS27 trend,
  // hourly fashion 2026-12-15 18:00 EST, NouGenAi premium.
  "modernromanticism-premium": {
    name: "Modern Romanticism Premium",
    outfit:
      "a purple shard-pattern gown with pink and lavender floral applique, green circuitry embroidery, gold trim, thin straps, a rounded scoop deep U neckline, a fitted corset waist, a high slit and sheer ivory and lavender tulle skirt panels, purple shard earrings, a gold N pendant, a gold bracelet and gold ankle-strap heeled sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a wet waterfront boardwalk at night beside a metal railing with water, a marina and boats behind her and green neon reflections on the pavement",
    pose: "standing facing the camera with hands behind her and legs crossed, confident, in charge",
  },
  // Railed with flaw: gate review 35.7, low gate score; large sheer slit
  // panel in right trouser leg. Never use as a remix seed;
  // renderVariation blocks it outright. Dressy evening jacket SS27
  // trend, hourly fashion 2026-12-15 12:00 EST, mimic.
  "eveningjacket-mimic": {
    name: "Evening Jacket Mimic",
    outfit:
      "a black velvet evening jacket with gold brocade embroidery worn open over an ivory satin camisole with a rounded scoop deep U neckline, tailored black trousers, purple shard earrings, a gold N pendant and black pointed pumps with gold buckles, premium shelf-ready designer quality",
    setting: "on a Paris street at dusk beside a glass storefront with green neon, Haussmann buildings and wet pavement behind her",
    pose: "standing facing the camera with one arm raised overhead, the other hand at her collarbone and legs apart, confident, in charge",
  },
  // Clean seedable, gate accept 99.1, shelf pass. Dressy evening jacket
  // SS27 trend, hourly fashion 2026-12-15 12:00 EST, NouGenAi premium.
  "eveningjacket-premium": {
    name: "Evening Jacket Premium",
    outfit:
      "a shard purple velvet brocade evening jacket with emerald circuit embroidery on the lapels and cuffs, gold beadwork and gold buttons, worn open over a purple satin camisole with a rounded scoop deep U neckline, matching purple velvet brocade tailored trousers with gold hardware, purple shard earrings, a gold N pendant, a gold bracelet and purple pointed slingback heels with gold buckles, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on wide stone steps in daylight with classical columns and stone buildings behind her",
    pose: "standing facing the camera with one hand on her hip, the other across her waist, one knee bent and her foot on a step, confident, in charge",
  },
  // Railed with flaw: green brocade jacket added over two-piece set; hips
  // fuller than canon 42; cupped center point neckline instead of clean
  // rounded deep U; gate review 58.0. Never use as a remix seed;
  // renderVariation blocks it outright. Dressy evening jacket SS27
  // trend, hourly fashion 2026-12-15 12:00 EST, swim two-piece.
  "eveningjacket-swim": {
    name: "Evening Jacket Swim",
    outfit:
      "a green brocade evening jacket with floral embroidery and gold trim worn open over a black velvet swim-style two-piece set with gold beadwork trim, gold hardware and a high-cut leg, purple shard earrings, a gold N pendant and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "on a palm lined Miami sidewalk in daylight with white buildings and parked cars behind her",
    pose: "standing facing the camera with one hand in her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: purple brocade jacket added over set; hips fuller
  // than canon 42; cupped V neckline instead of clean rounded deep U;
  // gate review 55.5. Never use as a remix seed; renderVariation blocks
  // it outright. Dressy evening jacket SS27 trend, hourly fashion
  // 2026-12-15 12:00 EST, lingerie.
  "eveningjacket-lingerie": {
    name: "Evening Jacket Lingerie",
    outfit:
      "a purple velvet brocade evening jacket with gold embroidery worn open over a black satin and lace lingerie two-piece set with purple shard applique, green circuitry stitching and gold hardware, purple shard earrings, a gold N pendant and black ankle-strap heeled sandals with gold detail, premium shelf-ready designer quality",
    setting: "on illuminated stone terrace steps at night in Dubai with the skyline and Burj Khalifa behind her and a green neon rail beside her",
    pose: "standing facing the camera with hands tucked behind her and legs crossed, confident, in charge",
  },
  // Railed with flaw: weak face match; gate review 60.3. Never use as a
  // remix seed; renderVariation blocks it outright. Pin stripes trend,
  // hourly fashion 2026-12-15 06:00 EST, mimic.
  "pinstripes-mimic": {
    name: "Pin Stripes Mimic",
    outfit:
      "a white pinstripe collared shirt with a rounded deep U cutout with white trim and pleated flare cuffs with gold buttons, slate blue pinstripe wide leg trousers with gold hardware, gold pointed pumps, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy city street at night with green neon, wet pavement, a crosswalk and a vending machine behind her",
    pose: "standing facing the camera with hands on her thighs, legs apart and one knee bent, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller than
  // canon 42; gold triangle earrings instead of shard earrings; shelf
  // pass; gate accept 82.2. Never use as a remix seed; renderVariation
  // blocks it outright. Pin stripes trend, hourly fashion 2026-12-15
  // 06:00 EST, NouGenAi premium.
  "pinstripes-premium": {
    name: "Pin Stripes Premium",
    outfit:
      "a purple pinstripe tailored blazer with a deep V neckline, green circuitry embroidery and gold clasp hardware, matching purple pinstripe trousers, gold triangle earrings, a gold N pendant and gold strappy heeled sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on wide Paris stone steps in daylight with Haussmann buildings and iron railings behind her",
    pose: "standing facing the camera with one arm raised in a wave and one knee bent, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U; hips fuller
  // than canon 42; gold geometric earrings instead of shard earrings;
  // gate accept 98.7. Never use as a remix seed; renderVariation blocks
  // it outright. Pin stripes trend, hourly fashion 2026-12-15 06:00
  // EST, swim two-piece.
  "pinstripes-swim": {
    name: "Pin Stripes Swim",
    outfit:
      "a pale blue and white pinstripe swim-style two-piece set with gold trim, gold hardware and pointed V cups, gold geometric earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a New York City rooftop at dusk with the skyline and the Empire State Building behind her",
    pose: "standing facing the camera with both arms raised into her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; shelf pass; gate accept
  // 99.5. Never use as a remix seed; renderVariation blocks it outright.
  // Pin stripes trend, hourly fashion 2026-12-15 06:00 EST, lingerie.
  "pinstripes-lingerie": {
    name: "Pin Stripes Lingerie",
    outfit:
      "a pale blue pinstripe satin and ivory lace lingerie two-piece set with purple and green embroidery and gold hardware, purple shard earrings, a gold N pendant, a gold bracelet and silver and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "under a marina pavilion at night with columns, lanterns, boats and harbor water behind her",
    pose: "standing facing the camera with arms relaxed at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; earrings gold instead of
  // purple shard; facial parity gate could not run (onnxruntime missing),
  // visual check only. Never use as a remix seed; renderVariation blocks
  // it outright. Mirror parity cosplay, reference sent Dec 14, 2026,
  // sanitized avatar-first render, v2, railed Dec 15, 2026.
  "mirror-parity-cosplay-v2": {
    name: "Mirror Parity Cosplay V2",
    outfit:
      "pale cat ears on a headband, a white strap top with black trim and gold buckle belt details, a white high waist bottom with a black belt and gold buckles, white fishnet tights, white opera gloves, a leopard tail, gold geometric earrings and black platform heels with ankle straps, premium shelf-ready designer quality",
    setting: "beside a tall arched gold framed mirror under pink light, her front view facing the camera in the reflection",
    pose: "standing in profile facing the mirror with one arm raised against the wall, a gloved hand near her lips and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 41.4. Never
  // use as a remix seed; renderVariation blocks it outright. Snazzy jeans
  // SS27 trend, hourly fashion 2026-12-15 00:00 EST, mimic.
  "snazzyjeans-mimic": {
    name: "Snazzy Jeans Mimic",
    outfit:
      "an ivory ribbed sleeveless fitted top with a rounded deep U neckline, indigo straight leg jeans with gold sequin floral embroidery and beading, violet shard earrings, a gold N pendant and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "on a palm lined boardwalk at night with streetlights, buildings and city lights behind her",
    pose: "standing facing the camera with arms crossed overhead and legs crossed, confident, in charge",
  },
  // Railed with flaw: neckline center point deep V read instead of rounded
  // deep U; hips fuller than canon 42; shelf pass; gate review 69.8. Never
  // use as a remix seed; renderVariation blocks it outright. Snazzy jeans
  // SS27 trend, hourly fashion 2026-12-15 00:00 EST, NouGenAi premium.
  "snazzyjeans-premium": {
    name: "Snazzy Jeans Premium",
    outfit:
      "a purple satin corset top with shard panels and gold trim, indigo embellished jeans with purple shard panels, green circuitry stitching and gold hardware, purple shard earrings, a gold N pendant and gold and purple ankle-strap heeled sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a marina dock at night with boats, harbor lights and buildings behind her",
    pose: "standing facing the camera with one hand on her hip, the other at her collarbone and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; green dominant instead of
  // indigo; gold drop earrings instead of shard earrings; gate review 67.7.
  // Never use as a remix seed; renderVariation blocks it outright. Snazzy
  // jeans SS27 trend, hourly fashion 2026-12-15 00:00 EST, swim two-piece.
  "snazzyjeans-swim": {
    name: "Snazzy Jeans Swim",
    outfit:
      "a green dominant swim-style two-piece set with indigo panels, sequin floral embroidery, gold trim, gold hardware, a high-cut leg and a rounded U neckline, gold drop earrings, a gold N pendant and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "on a marina dock at night with boats, harbor lights and buildings behind her",
    pose: "standing facing the camera with arms crossed at her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: garment substitution, jeans instead of matching lace
  // and satin bottom; pointed V neckline instead of rounded deep U; shelf
  // fail for slot; gate review 55.4. Never use as a remix seed;
  // renderVariation blocks it outright. Snazzy jeans SS27 trend, hourly
  // fashion 2026-12-15 00:00 EST, lingerie.
  "snazzyjeans-lingerie": {
    name: "Snazzy Jeans Lingerie",
    outfit:
      "a purple satin and ivory lace top with thin straps and gold hardware, embellished dark green jeans with gold floral embroidery, green circuitry stitching and purple shard panels, gold diamond drop earrings, a gold N pendant and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "on a marina boardwalk in daylight with palm trees, a skyline and yachts behind her",
    pose: "standing facing the camera with one hand behind her head, the other on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 36.9.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Gingham SS27 trend, hourly fashion 2026-12-14 18:00 EST, mimic v2.
  "gingham-mimic": {
    name: "Gingham Mimic",
    outfit:
      "a red and ivory gingham sleeveless fitted mini dress with a wide rounded scoop U neckline, a navy sash belt with a gold buckle, gold pointed pumps with gold buckle detail, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy Paris street at night with Haussmann buildings, green neon and wet pavement reflections behind her",
    pose: "standing facing the camera with one hand in her hair, the other across her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; rounded deep U held;
  // shelf pass; gate review 57.4. Never use as a remix seed;
  // renderVariation blocks it outright. Gingham SS27 trend, hourly
  // fashion 2026-12-14 18:00 EST, NouGenAi premium.
  "gingham-premium": {
    name: "Gingham Premium",
    outfit:
      "a shard purple satin sleeveless mini dress with faceted purple cups, gold trim, a rounded deep U neckline, red and ivory gingham side panels, green circuitry stitching, gold hardware, gold buttons, gold and purple shard earrings and gold ankle-strap heeled sandals, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a covered Palm Beach arcade at twilight with arches, lanterns, palm trees and shopfronts behind her",
    pose: "standing facing the camera with one hand at her collarbone and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 75.3.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Gingham SS27 trend, hourly fashion 2026-12-14 18:00 EST, swim
  // two-piece v2.
  "gingham-swim": {
    name: "Gingham Swim",
    outfit:
      "a red and ivory gingham swim-style two-piece set with navy trim, mint green side panels, a green and pink gingham band, a rounded scoop U neckline, gold hardware, gold triangle shard earrings, a gold N pendant and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "on wide Washington DC stone steps at night with stone buildings and architectural uplights behind her",
    pose: "standing facing the camera with arms relaxed at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed plunge neckline instead of rounded deep
  // U; hips fuller than canon 42; gate accept 99.7. Never use as a
  // remix seed; renderVariation blocks it outright. Gingham SS27
  // trend, hourly fashion 2026-12-14 18:00 EST, lingerie.
  "gingham-lingerie": {
    name: "Gingham Lingerie",
    outfit:
      "a red gingham and deep purple satin lace lingerie two-piece set with ivory lace panels, navy trim and straps, pointed plunge cups, gold hardware, purple crystal shard earrings, a gold N pendant and gold ankle-strap heeled sandals, premium shelf-ready designer quality",
    setting: "on a tree lined Tokyo avenue in daylight with shopfronts and palm trees behind her",
    pose: "standing facing the camera with one hand behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 78.6. Never use as a remix seed;
  // renderVariation blocks it outright. Soft serve pastels SS27 trend,
  // hourly fashion 2026-12-14 12:00 EST, mimic v2.
  "softservepastels-mimic": {
    name: "Soft Serve Pastels Mimic",
    outfit:
      "a lilac satin sleeveless mini dress with a deep V neckline, a butter yellow sash belt with a gold buckle and hanging sash end, a baby blue panel and baby blue lace hem, butter yellow pointed heels with gold detail, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a rainy Tokyo arcade at night with wet pavement, green neon, lanterns, shopfronts and vending machines behind her",
    pose: "standing facing the camera with arms relaxed at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; rounded deep U fixed;
  // shelf pass; gate accept 98.0. Never use as a remix seed;
  // renderVariation blocks it outright. Soft serve pastels SS27 trend,
  // hourly fashion 2026-12-14 12:00 EST, NouGenAi premium v2.
  "softservepastels-premium": {
    name: "Soft Serve Pastels Premium",
    outfit:
      "a shard purple satin sleeveless mini dress with lilac and butter yellow panels, green circuitry stitching, a rounded deep U neckline with gold trim, gold hardware, a gold belt and a pastel lace hem, gold and green ankle-strap heeled sandals, purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a Paris rooftop at twilight with the Eiffel Tower, rooftops and city lights behind her",
    pose: "standing facing the camera with one hand raised to her shoulder and legs apart, confident, in charge",
  },
  // Railed with flaw: pointed V cups instead of rounded deep U; hips
  // fuller than canon 42; gold triangle earrings instead of shard
  // earrings; gold N not visible; gate accept 71.5. Never use as a
  // remix seed; renderVariation blocks it outright. Soft serve pastels
  // SS27 trend, hourly fashion 2026-12-14 12:00 EST, swim two-piece v2.
  "softservepastels-swim": {
    name: "Soft Serve Pastels Swim",
    outfit:
      "a lilac and butter yellow swim-style two-piece set with baby blue trim, lace detail, pointed V cups and gold hardware, gold ankle-strap heeled sandals and gold triangle earrings, premium shelf-ready designer quality",
    setting: "on New York stone steps in daylight with a stone building facade and city street behind her",
    pose: "standing facing the camera with one hand in her hair, the other at her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V cups instead of rounded deep U; hips
  // fuller than canon 42; gate review 54.3. Never use as a remix seed;
  // renderVariation blocks it outright. Soft serve pastels SS27 trend,
  // hourly fashion 2026-12-14 12:00 EST, lingerie v2.
  "softservepastels-lingerie": {
    name: "Soft Serve Pastels Lingerie",
    outfit:
      "a butter yellow satin and lilac lace lingerie two-piece set with baby pink trim, pointed V cups and gold hardware, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a covered Palm Beach marina walkway in rain with boats, water and palm trees behind her",
    pose: "standing facing the camera with both hands raised behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate accept 70.2. Never use as a remix seed;
  // renderVariation blocks it outright. Fancy footwork SS27 trend,
  // embellished satin mules with rosettes and jeweled cabochons, hourly
  // fashion 2026-12-14 10:00 EST, mimic.
  "fancyfootwork-mimic": {
    name: "Fancy Footwork Embellished Mules Mimic",
    outfit:
      "a red satin sleeveless mini dress with black side panels, black trim, a pointed deep V neckline and an ivory satin sash tied in a bow at the waist, red tights, black socks, black embellished satin mules with ivory rosettes, purple jeweled cabochons and gold buckle chain detail, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a cobblestone Paris street with Haussmann buildings, cafe chairs and planters behind her",
    pose: "standing facing the camera with arms crossed and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; rounded deep U fixed;
  // shelf pass; gate review 57.5. Never use as a remix seed;
  // renderVariation blocks it outright. Fancy footwork SS27 trend,
  // embellished satin mules with rosettes and jeweled cabochons, hourly
  // fashion 2026-12-14 10:00 EST, NouGenAi premium.
  "fancyfootwork-premium": {
    name: "Fancy Footwork Embellished Mules Premium",
    outfit:
      "a shard purple satin sleeveless mini dress with green circuitry embroidery, red side panels, a rounded deep U neckline with gold trim and a gold belt, sheer black tights with green, red and purple circuitry pattern, green socks with gold pattern, purple embellished satin mules with gold rosettes, jeweled cabochons and pearl drops, gold triangle shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a city sidewalk beside a reflective glass facade with skyline reflections behind her",
    pose: "standing facing the camera with both hands raised behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips and thighs fuller than canon 42; gold N not
  // visible; background signage lettering; gate accept 95.4. Never use
  // as a remix seed; renderVariation blocks it outright. Fancy
  // footwork SS27 trend, embellished satin mules with rosettes and
  // jeweled cabochons, hourly fashion 2026-12-14 10:00 EST, swim
  // two-piece.
  "fancyfootwork-swim": {
    name: "Fancy Footwork Embellished Mules Swim",
    outfit:
      "a red and ivory satin swim-style two-piece set with gold bead trim, sheer green and blue lace leggings, ivory socks with jeweled charms, red embellished satin heeled mules with large rosettes and blue jeweled cabochons and gold shard earrings, premium shelf-ready designer quality",
    setting: "on a palm lined luxury shopping street with storefronts behind her",
    pose: "standing facing the camera with arms relaxed at her sides and legs apart, confident, in charge",
  },
  // Railed with flaw: neckline deep V at center instead of rounded
  // deep U; hips fuller than canon 42; gate reject 38.5. Never use as
  // a remix seed; renderVariation blocks it outright. Fancy footwork
  // SS27 trend, embellished satin mules with rosettes and jeweled
  // cabochons, hourly fashion 2026-12-14 10:00 EST, lingerie.
  "fancyfootwork-lingerie": {
    name: "Fancy Footwork Embellished Mules Lingerie",
    outfit:
      "a burgundy red satin and purple lace lingerie two-piece set with rose embroidery, green piping, gold hardware and a deep V at the center, green and purple socks, purple embellished satin mules with rosettes and jeweled cabochons, gold shard spike earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rainy rooftop terrace at night with lanterns, green neon, a lit city skyline behind her and green rim light",
    pose: "standing facing the camera with both hands raised behind her head and legs apart, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate review 56.7. Never use as a remix seed;
  // renderVariation blocks it outright. Practical matters SS27 shell
  // windbreaker trend, hourly fashion 2026-12-14 08:00 EST, mimic.
  "practicalmatters-mimic": {
    name: "Practical Matters Shell Windbreaker Mimic",
    outfit:
      "an ivory, navy and red color block shell windbreaker with clear transparent lower panels, gold zip hardware and drawcord toggles worn open over an ivory satin fitted midi dress with a pointed deep V neckline, black ankle-strap heeled sandals with gold detail, a violet crystal shard earring and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a rainy Tokyo night arcade with wet stone pavement, green neon, paper lanterns, lit shopfronts behind her and green neon rim light",
    pose: "standing facing the camera with both hands raised behind her head and legs apart, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; waist less slim than
  // canon 27; gate review 62.0. Never use as a remix seed;
  // renderVariation blocks it outright. Practical matters SS27 shell
  // windbreaker trend, hourly fashion 2026-12-14 08:00 EST, NouGenAi
  // premium.
  "practicalmatters-premium": {
    name: "Practical Matters Shell Windbreaker Premium",
    outfit:
      "a shard purple geometric faceted shell windbreaker with green circuitry trim, gold zip hardware and drawcord toggles worn open over a shard purple satin knee length dress with a rounded deep U neckline and green circuitry stitching, gold ankle-strap heeled sandals, violet crystal shard drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on wide stone steps in daylight with a stone building facade, bare trees and a city street behind her",
    pose: "standing facing the camera with one hand resting at her waist, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 75.8.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Practical matters SS27 shell windbreaker trend, hourly fashion
  // 2026-12-14 08:00 EST, swim two-piece.
  "practicalmatters-swim": {
    name: "Practical Matters Shell Windbreaker Swim",
    outfit:
      "an olive green glossy cropped shell windbreaker with gold zip hardware and drawcord toggles worn open over a red, ivory and navy color block swim-style two-piece set with a rounded deep U scoop top, gold trim and a high-cut leg, red ankle-strap heeled sandals with gold detail, violet crystal shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wide stone steps in daylight with a stone balustrade, a classical building facade, city rooftops behind her and green rim light",
    pose: "standing facing the camera with one hand holding her collar, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 98.9. Regency costume drama SS27
  // trend, hourly fashion 2026-12-14 06:00 EST, mimic.
  "regency-mimic": {
    name: "Regency Costume Drama Mimic",
    outfit:
      "a burgundy regency military tailcoat with gold braid and gold buttons worn open over an ivory satin corset dress with a rounded deep U neckline, a boned button front bodice and a full gathered midi skirt, ivory buckle Mary Jane flats, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a wet pier boardwalk at dusk with green neon, lit lamp posts, harbor water, distant shore lights behind her and green rim light",
    pose: "standing facing the camera with arms relaxed at her sides and legs crossed mid stride, confident, in charge",
  },
  // Clean seedable, gate review 50.9, visual clean, rounded deep U,
  // shelf pass. Regency costume drama SS27 trend, hourly fashion
  // 2026-12-14 06:00 EST, NouGenAi premium.
  "regency-premium": {
    name: "Regency Costume Drama Premium",
    outfit:
      "a long burgundy velvet regency tailcoat with gold braid, gold buttons and gold trim worn open over a shard purple satin dress with a rounded deep U neckline, a green circuitry corset bodice with gold busk hardware and a full gathered mini skirt, burgundy buckle loafers, gold triangle shard earrings, a gold N pendant and a gold bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "beside a reflective glass facade in daylight with blue sky, city buildings reflected behind her and green rim light",
    pose: "standing facing the camera with one hand raised to her collar, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 74.5. Never use as a remix seed;
  // renderVariation blocks it outright. Regency costume drama SS27
  // trend, hourly fashion 2026-12-14 06:00 EST, swim two-piece.
  "regency-swim": {
    name: "Regency Costume Drama Swim",
    outfit:
      "an ivory, burgundy and purple color block satin swim-style two-piece set with deep V cups, gold trim, gold strap hardware, a corset waist panel with gold busk detail and a high-cut leg, matching color block buckle flats, gold triangle shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a tree lined regency street with white townhouses, black railings, palm trees behind her and green rim light",
    pose: "standing facing the camera with arms crossed at her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 73.8. Never use as a remix seed;
  // renderVariation blocks it outright. Regency costume drama SS27
  // trend, hourly fashion 2026-12-14 06:00 EST, lingerie.
  "regency-lingerie": {
    name: "Regency Costume Drama Lingerie",
    outfit:
      "a deep purple and ivory lace lingerie two-piece set with deep V lace cups, a green circuitry corset panel with ivory satin stripes and gold trim, lace briefs with burgundy ribbon bows and gold buckle hardware, purple satin Mary Jane heels with gold buckles, gold and crystal shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rooftop terrace at dusk with a railing, planters, a lit city skyline behind her and green rim light",
    pose: "standing facing the camera with one hand raised into her hair, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 98.8.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Dalmatian print SS27 trend, hourly fashion 2026-12-14 04:00 EST,
  // mimic.
  "dalmatian-mimic": {
    name: "Dalmatian Print Mimic",
    outfit:
      "an ivory cap-sleeve dalmatian print fitted midi dress with black spots, a rounded deep U neckline and a black feather fringe waist panel with gold hardware, a matching dalmatian print handbag with gold clasp, gold loafers, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a wet city street at night with lit shopfronts, street lamps, green neon behind her and green rim light",
    pose: "standing facing the camera with arms crossed low, one hand on her forearm, the other on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 79.1.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Dalmatian print SS27 trend, hourly fashion 2026-12-14 04:00 EST,
  // NouGenAi premium.
  "dalmatian-premium": {
    name: "Dalmatian Print Premium",
    outfit:
      "a shard purple sleeveless fitted midi dress with green circuitry embroidery, dalmatian print panels at the waist and sides, a rounded deep U neckline with gold trim and gold zip hardware, a matching dalmatian print clutch with green trim, dalmatian print loafers with gold bit detail, gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a rainy rooftop terrace under a concrete and glass canopy with a city skyline, sunset behind her and green rim light",
    pose: "standing facing the camera with one arm raised behind her head, the other behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 44.5,
  // angled face. Never use as a remix seed; renderVariation blocks
  // it outright. Dalmatian print SS27 trend, hourly fashion
  // 2026-12-14 04:00 EST, swim two-piece.
  "dalmatian-swim": {
    name: "Dalmatian Print Swim",
    outfit:
      "an ivory dalmatian print swim-style two-piece set with black spots, purple side panels, gold trim, gold strap hardware and a high-cut leg, a matching dalmatian print and purple handbag, gold heeled sandals, large gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rooftop pool terrace at night with a lit city skyline, string lights, palm plants behind her and green rim light",
    pose: "standing with both arms raised and crossed above her head, legs crossed and face angled to camera, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 99.7. Never use as a remix seed;
  // renderVariation blocks it outright. Dalmatian print SS27 trend,
  // hourly fashion 2026-12-14 04:00 EST, lingerie.
  "dalmatian-lingerie": {
    name: "Dalmatian Print Lingerie",
    outfit:
      "a deep purple satin and lace lingerie two-piece set with dalmatian print lace panels, green circuitry lace detail, gold hardware and a deep V center neckline, purple pointed heels, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wooden marina dock at twilight with moored boats, masts, harbor lights behind her and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate review 63.6. Never use as a remix seed;
  // renderVariation blocks it outright. A drop in the ocean SS27
  // trend, hourly fashion 2026-12-14 02:00 EST, mimic.
  "ocean-mimic": {
    name: "Ocean Mimic",
    outfit:
      "an azure and seafoam liquid drape maxi dress with a pointed deep V neckline, a wrap drape bodice, coral bead and shell waist embellishment and a flowing sheer train with wave print, gold ankle-strap heeled sandals, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered beachfront arcade at night with stone arches, hanging Edison bulbs, palm trees, the dark ocean behind her and green neon rim light",
    pose: "standing facing the camera with one hand raised behind her head, the other arm behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; gate accept
  // 98.5. Never use as a remix seed; renderVariation blocks it
  // outright. A drop in the ocean SS27 trend, hourly fashion
  // 2026-12-14 02:00 EST, NouGenAi premium.
  "ocean-premium": {
    name: "Ocean Premium",
    outfit:
      "a shard purple liquid drape gown with green circuitry embroidery, a pointed deep V neckline framed in gold hardware, coral bead and shell detail at the shoulders and waist, a high leg slit with gold trim and a flowing train, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a waterfront promenade at golden hour with harbor water, a city skyline and sunset behind her",
    pose: "standing facing the camera with arms crossed low, one hand resting on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 40.8.
  // Never use as a remix seed; renderVariation blocks it outright.
  // A drop in the ocean SS27 trend, hourly fashion 2026-12-14
  // 02:00 EST, swim two-piece.
  "ocean-swim": {
    name: "Ocean Swim",
    outfit:
      "a turquoise and seafoam swim-style two-piece set with coral pink color block panels, coral bead trim, shell detail, gold trim and a high-cut leg, gold ankle-strap heeled sandals with coral bead and shell drops, large gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a grand covered arcade at night with stone columns, lit lanterns, city buildings behind her and green rim light",
    pose: "standing facing the camera with both arms raised wide and legs apart, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate reject 46.1.
  // Never use as a remix seed; renderVariation blocks it outright.
  // A drop in the ocean SS27 trend, hourly fashion 2026-12-14
  // 02:00 EST, lingerie.
  "ocean-lingerie": {
    name: "Ocean Lingerie",
    outfit:
      "a deep purple satin and lace lingerie two-piece set with coral bead trim, shell embroidery, a small green circuitry accent and gold hardware, gold ankle-strap heeled sandals, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a marina boardwalk at night with moored sailboats, masts, harbor lights behind her and green rim light",
    pose: "standing facing the camera with one hand raised to her shoulder strap, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 98.6. Asymmetrical modular
  // construction SS27 trend, hourly fashion 2026-12-14 00:00 EST,
  // mimic.
  "asymmodular-mimic-nyc": {
    name: "Asymmetrical Modular Mimic NYC",
    outfit:
      "an ivory asymmetric fitted dress with diagonal gold zips, a rounded deep U neckline, a black deconstructed collar panel with gold zips, a burnt orange accent panel and a tieable side hem bow, gold heels, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a New York City rooftop terrace edge at night with city lights, a lit skyline and green rim light",
    pose: "standing facing the camera with one arm crossed at her waist, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 99.6, shelf pass. Asymmetrical
  // modular construction SS27 trend, hourly fashion 2026-12-14
  // 00:00 EST, NouGenAi premium.
  "asymmodular-premium-dubai": {
    name: "Asymmetrical Modular Premium Dubai",
    outfit:
      "a shard purple asymmetric satin dress with green circuitry embroidery, a rounded deep U neckline trimmed in green circuitry, adjustable gold zips, a deconstructed collar, an asymmetric wrap skirt and a tieable gold hem bow, gold ankle-strap heeled sandals, gold shard earrings, a gold N pendant and a gold bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "beside reflective glass in Dubai daylight with blue sky, city buildings reflected behind her and green rim light",
    pose: "standing facing the camera with one hand resting on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 74.0.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Asymmetrical modular construction SS27 trend, hourly fashion
  // 2026-12-14 00:00 EST, swim two-piece.
  "asymmodular-swim-paris": {
    name: "Asymmetrical Modular Swim Paris",
    outfit:
      "a purple and gold color block swim-style two-piece top with green accents, thin straps, gold strap hardware, an asymmetric gold zip detail and rounded deep U cups, a matching high-cut two-piece bottom with gold and green side panels and tie side bows, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Paris rooftop terrace at night with city lights, rooftops, a distant lit tower and green neon rim light",
    pose: "standing facing the camera with both arms raised and crossed above her head and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 78.6, shelf pass. Asymmetrical
  // modular construction SS27 trend, hourly fashion 2026-12-14
  // 00:00 EST, lingerie.
  "asymmodular-lingerie-palmbeach": {
    name: "Asymmetrical Modular Lingerie Palm Beach",
    outfit:
      "a deep purple satin and lace lingerie top with purple lace trim, a green circuitry lace motif, thin straps with gold hardware, rounded deep U cups and an asymmetric satin drape panel tied at one hip, a matching deep purple satin bottom with lace trim, a green circuitry lace motif, tieable satin side ribbons and gold zip hardware, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a covered Palm Beach arcade at night with stone columns, hanging lanterns, palm trees, shopfronts and green rim light",
    pose: "standing facing the camera with both hands raised to her shoulders and legs apart, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 98.9; shelf pass. Never use as a remix
  // seed; renderVariation blocks it outright. Lace crochet openwork
  // SS27 trend, hourly fashion 2026-12-13 22:00 EST, mimic.
  "lacecrochet-mimic-dc": {
    name: "Lace Crochet Mimic DC",
    outfit:
      "an ivory crochet openwork fitted midi dress with broderie anglaise floral detail, gold trim, gold side button detail and a pointed deep V neckline trimmed in gold, gold ankle-strap heeled sandals, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "under a covered Washington DC arcade at night with stone columns, hanging lanterns, warm practical lights, a green neon strip and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other arm relaxed at her side and legs apart, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; shelf fail costume plastic shard shine; gate
  // accept 99.0. Never use as a remix seed; renderVariation blocks it
  // outright. Lace crochet openwork SS27 trend, hourly fashion
  // 2026-12-13 22:00 EST, NouGenAi premium, v2.
  "lacecrochet-premium-london": {
    name: "Lace Crochet Premium London",
    outfit:
      "a purple satin fitted dress with ivory crochet lace overlay, large purple shard panels, green circuitry embroidery, gold trim, gold waist buckles and a pointed deep V neckline with a lace point trimmed in gold, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium luxury campaign quality",
    setting: "on a wet London street at night with black cabs, glowing shopfronts, street lamps, neon reflections on wet pavement and green rim light",
    pose: "standing facing the camera with one hand raised into her hair and the other arm relaxed at her side, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 75.4;
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright. Lace crochet openwork SS27 trend, hourly fashion
  // 2026-12-13 22:00 EST, swim two-piece, v2.
  "lacecrochet-swim-tokyo": {
    name: "Lace Crochet Swim Tokyo",
    outfit:
      "an ivory crochet openwork swim-style two-piece top with violet color block panels, gold trim, gold strap hardware and a rounded deep U neckline, a matching high-cut two-piece bottom with violet side panels, gold trim and gold hip hardware, gold ankle-strap heeled sandals, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on pale stone steps in Tokyo daylight with a stone wall, city buildings and trees behind her",
    pose: "standing facing the camera with arms crossed at her waist and legs apart, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate accept 98.7; shelf pass. Never use as
  // a remix seed; renderVariation blocks it outright. Polka dots SS27
  // trend, hourly fashion 2026-12-13 20:00 EST, mimic.
  "polkadots-mimic-london": {
    name: "Polka Dots Mimic London",
    outfit:
      "a black satin fitted midi dress with large white polka dots and small violet dots, gold trim, gold strap buckles, gold waist trim and a pointed deep V neckline trimmed in gold, black ankle-strap heeled sandals, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on London night stone steps with historic stone buildings, a balustrade, warm street lamps and green rim light",
    pose: "standing facing the camera with one hand raised into her hair, the other arm crossed at her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 98.3;
  // shelf pass. Never use as a remix seed; renderVariation blocks it
  // outright. Polka dots SS27 trend, hourly fashion 2026-12-13 20:00
  // EST, NouGenAi premium.
  "polkadots-premium-tokyo": {
    name: "Polka Dots Premium Tokyo",
    outfit:
      "a purple satin fitted midi dress with white and emerald polka dots, green circuitry embroidery, purple shard panels, gold piping, gold strap buckles and a rounded deep U neckline trimmed in gold, black heeled sandals with gold hardware, gold and purple shard earrings, a gold N pendant and gold bracelets, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "in a Tokyo glass atrium in drizzle with rain streaked glass, city buildings, tiled roofs, trees and green rim light",
    pose: "standing facing the camera with both hands raised into her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate accept 98.7; shelf pass. Never use as
  // a remix seed; renderVariation blocks it outright. Polka dots SS27
  // trend, hourly fashion 2026-12-13 20:00 EST, swim two-piece, v2.
  "polkadots-swim-dc": {
    name: "Polka Dots Swim DC",
    outfit:
      "a black and white polka dot swim-style two-piece top with violet and blue color block panels, gold trim, gold strap hardware and a pointed deep V neckline, a matching high-cut two-piece bottom with violet and blue side panels, gold trim and gold hip hardware, gold heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Washington DC marina boardwalk at night with wooden decking, moored boats, harbor water, dock lights, warm practical lights and green rim light",
    pose: "standing facing the camera with one hand raised, the other hand resting on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: neckline not rounded deep U; hips fuller than
  // canon 42; gate accept 74.0; shelf pass. Never use as a remix
  // seed; renderVariation blocks it outright. Polka dots SS27 trend,
  // hourly fashion 2026-12-13 20:00 EST, lingerie, v2.
  "polkadots-lingerie-lakeworth": {
    name: "Polka Dots Lingerie Lake Worth",
    outfit:
      "a deep purple lace and satin lingerie top with white polka dots, emerald circuitry embroidery, lace trim, gold hardware and a lace cup neckline, a matching deep purple satin bottom with white polka dots, emerald circuitry embroidery, lace side panels and gold hip hardware, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered Lake Worth pier arcade at night with wooden beams, string lights, concrete pillars, harbor water, dock lights and green rim light",
    pose: "standing facing the camera with one hand at her strap, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 99.2. Statement skirt SS27 trend,
  // hourly fashion 2026-12-13 18:00 EST, mimic.
  "statementskirt-mimic-tokyo": {
    name: "Statement Skirt Mimic Tokyo",
    outfit:
      "a violet satin fitted top with thin gold-trimmed straps and a rounded deep U scoop neckline trimmed in gold, a sculptural pleated A-line statement skirt in violet satin with scarlet and gold pleated panels and gold buckle hardware at the waist, scarlet ankle-strap heeled sandals with gold buckles, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "under a covered Tokyo terrace in the rain with wet stone paving, wooden beams, bamboo, traditional tiled roofs, a wet street, city buildings and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 99.1, shelf pass. Statement skirt
  // SS27 trend, hourly fashion 2026-12-13 18:00 EST, NouGenAi
  // premium.
  "statementskirt-premium-miami": {
    name: "Statement Skirt Premium Miami",
    outfit:
      "a deep purple satin sleeveless fitted top with emerald circuitry embroidery, gold trim, gold side buckle hardware and a rounded deep U keyhole neckline trimmed in gold, a matching deep purple pleated statement skirt with emerald circuitry embroidery, gold trim and gold buckle hardware at the waist, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "in a Miami Beach hotel porte-cochere at twilight with stone columns, hanging lanterns, palm trees, potted plants, warm practical lighting, city buildings and green rim light",
    pose: "standing facing the camera with one hand raised into her hair, the other arm behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; pointed plunge
  // neckline instead of rounded deep U; gate accept 98.2. Never use
  // as a remix seed; renderVariation blocks it outright. Statement
  // skirt SS27 trend, hourly fashion 2026-12-13 18:00 EST, swim
  // two-piece.
  "statementskirt-swim-dc": {
    name: "Statement Skirt Swim DC",
    outfit:
      "a blue, violet and scarlet color-block swim-style two-piece top with thin gold-trimmed straps, gold hardware and a pointed plunge neckline, a matching high-cut two-piece bottom with gold trim, gold hip hardware and pleated scarlet, violet and blue statement panels at both hips, gold ankle-strap heeled sandals, gold shard triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Washington DC lamplit promenade at night with stone paving, street lamps, trees, city buildings, warm practical lights and green rim light",
    pose: "standing facing the camera with one hand behind her head, the other hand resting on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; pointed plunge
  // neckline instead of rounded deep U; gate accept 95.1. Never use
  // as a remix seed; renderVariation blocks it outright. Statement
  // skirt SS27 trend, hourly fashion 2026-12-13 18:00 EST, lingerie.
  "statementskirt-lingerie-london": {
    name: "Statement Skirt Lingerie London",
    outfit:
      "a deep purple lace and scarlet satin lingerie top with thin straps, lace trim, green circuitry embroidery, gold hardware and a pointed plunge neckline, a matching scarlet satin bottom with deep purple lace trim, pleated lace panels at both hips and gold hardware, gold ankle-strap heeled sandals, violet crystal shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "on a London marina boardwalk at night with wooden decking, moored boats, dock lights, harbor water, city lights and green rim light",
    pose: "standing facing the camera with one hand at her collarbone, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips and thighs fuller than canon 42 against 27
  // waist; gate accept 99.5. Never use as a remix seed;
  // renderVariation blocks it outright. Royalberry purple with berry
  // red SS27 trend, hourly fashion 2026-12-13 16:00 EST, mimic.
  "royalberry-mimic-tokyo": {
    name: "Royalberry Mimic Tokyo",
    outfit:
      "a deep purple satin sleeveless fitted top with a rounded deep U scoop neckline trimmed in gold, a berry red satin mini skirt with gold waist trim and gold pocket piping, berry red pointed pumps with gold buckle detail, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a covered Tokyo marina walkway in the rain with wet stone paving, moored boats, harbor water, city buildings, warm walkway lights and green rim light",
    pose: "standing facing the camera with both arms relaxed at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips and thighs fuller than canon 42 against 27
  // waist; partial background sign lettering; gate accept 82.6; shelf
  // pass. Never use as a remix seed; renderVariation blocks it
  // outright. Royalberry purple with berry red SS27 trend, hourly
  // fashion 2026-12-13 16:00 EST, NouGenAi premium.
  "royalberry-premium-palmbeach": {
    name: "Royalberry Premium Palm Beach",
    outfit:
      "a shard purple satin sleeveless cropped top with green circuitry accents, gold trim, gold hardware and a rounded deep U scoop neckline, a berry red satin mini skirt with gold waist trim, gold piping and gold buckle hardware, gold pointed pumps, violet crystal shard drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a Palm Beach Island plaza walkway in daylight with palm trees, pale stone paving, plaza buildings, cafe seating, waterfront and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other arm relaxed at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips and thighs fuller than canon 42 against 27
  // waist; gate review verdict; gate review 35.7. Never use as a
  // remix seed; renderVariation blocks it outright. Royalberry
  // purple with berry red SS27 trend, hourly fashion 2026-12-13
  // 16:00 EST, swim two-piece.
  "royalberry-swim-london": {
    name: "Royalberry Swim London",
    outfit:
      "a deep purple swim-style two-piece top with thin straps, gold hardware and a rounded deep U scoop neckline, a berry red high-cut two-piece bottom with gold trim and gold hardware, gold ankle-strap heeled sandals, violet crystal shard drop earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "beside a London glass facade at night with green neon, wet stone paving, city buildings, street lights, a red double decker bus and green rim light",
    pose: "standing facing the camera with both hands raised behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // and thighs fuller than canon 42 against 27 waist; gate accept
  // 98.7; shelf pass. Never use as a remix seed; renderVariation
  // blocks it outright. Royalberry purple with berry red SS27 trend,
  // hourly fashion 2026-12-13 16:00 EST, lingerie.
  "royalberry-lingerie-dc": {
    name: "Royalberry Lingerie DC",
    outfit:
      "a deep purple lace and berry red satin lingerie top with thin straps, lace trim, green circuitry embroidery, gold hardware and a pointed deep V neckline, a matching berry red satin bottom with deep purple lace trim, green circuitry embroidery and gold hardware, gold geometric shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Washington DC plaza in daylight with stone paving, classical columned buildings, trees, a tall obelisk and green rim light",
    pose: "standing facing the camera with arms crossed and legs apart, confident, in charge",
  },
  // Clean seedable, gate accept 77.4. Tailored jackets SS27 trend,
  // hourly fashion 2026-12-13 14:00 EST, mimic.
  "tailoredjacket-mimic-tokyo": {
    name: "Tailored Jacket Mimic Tokyo",
    outfit:
      "a charcoal cropped tailored jacket with defined shoulders, neat lapels and gold statement buttons worn open over a cream fitted top with a rounded deep U scoop neckline, a charcoal tailored mini skirt, black pointed pumps with gold heel detail, violet crystal shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a covered Tokyo terrace at night in the rain with wet stone paving, a glass railing, green neon, city lights, towers, a traditional tiled roof and green rim light",
    pose: "standing facing the camera with arms crossed and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; gold N
  // pendant missing; earrings gold geometric instead of violet crystal
  // shard; gate accept 75.6; shelf pass. Never use as a remix seed;
  // renderVariation blocks it outright. Tailored jackets SS27 trend,
  // hourly fashion 2026-12-13 14:00 EST, NouGenAi premium.
  "tailoredjacket-premium-nyc": {
    name: "Tailored Jacket Premium NYC",
    outfit:
      "a shard purple cropped tailored jacket with a geometric shard pattern, defined shoulders, neat lapels, gold piping, gold statement buttons and green circuitry accents worn open over a purple satin fitted top with a pointed deep V neckline, a matching purple shard tailored mini skirt with gold buckle hardware and front slits, gold ankle-strap heeled sandals, gold geometric earrings and a gold bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on New York City stone steps in daylight with stone buildings, a city street and green rim light",
    pose: "standing facing the camera with one hand behind her head, the other hand on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips and thighs fuller than canon 42 against 27
  // waist; gate accept 98.8. Never use as a remix seed;
  // renderVariation blocks it outright. Tailored jackets SS27 trend,
  // hourly fashion 2026-12-13 14:00 EST, swim two-piece.
  "tailoredjacket-swim-miami": {
    name: "Tailored Jacket Swim Miami",
    outfit:
      "a teal cropped tailored jacket with defined shoulders, neat lapels, gold piping and gold statement buttons worn open over a burgundy swim-style two-piece top with gold trim and a rounded deep U scoop neckline, a matching teal high-cut two-piece bottom with gold trim, gold ankle-strap heeled sandals, violet crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Miami Beach boardwalk in daylight with a white railing, sand, ocean, boats, palm trees, beach buildings and a lifeguard stand",
    pose: "standing facing the camera with both arms relaxed at her sides and legs apart, confident, in charge",
  },
  // Railed with flaw: pointed plunge instead of rounded deep U; hips
  // fuller than canon 42; earrings gold shard triangles instead of
  // violet crystal shard; gate accept 99.1; shelf pass. Never use as a
  // remix seed; renderVariation blocks it outright. Tailored jackets
  // SS27 trend, hourly fashion 2026-12-13 14:00 EST, lingerie.
  "tailoredjacket-lingerie-london": {
    name: "Tailored Jacket Lingerie London",
    outfit:
      "a purple cropped tailored jacket with defined shoulders, neat lapels, gold piping and gold statement buttons worn open over a purple lace and satin lingerie top with lace trim, green circuitry embroidery and a pointed plunge neckline, a matching purple satin bottom with lace trim, green circuitry embroidery and gold hardware, gold shard triangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a covered London arcade at night with stone columns, hanging lanterns, shopfronts, wet stone paving, green neon and green rim light",
    pose: "leaning toward the camera with one arm crossed low, the other hand resting on her thigh and one knee bent, confident, in charge",
  },
  // Clean seedable, gate accept 83.7. Fringe benefits SS27 trend,
  // tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST, mimic.
  "fringebenefits-mimic-tokyo": {
    name: "Fringe Benefits Mimic Tokyo",
    outfit:
      "a black fitted sleeveless top with a rounded deep U neckline trimmed in gold and layered black and gold fringe tiers across the bodice, a black elliptical fringed mini skirt with layered black and gold fringe tiers and gold buckle hardware at the waist, black pointed ankle-strap pumps with gold buckle detail, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rain slick Tokyo terrace at night under tiled eaves with a green neon strip, wet stone floor, city lights, towers and green rim light",
    pose: "standing facing the camera with one hand at her collarbone, the other behind her back and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 95.3. Fringe benefits SS27 trend,
  // tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST,
  // NouGenAi premium.
  "fringebenefits-premium-lantana": {
    name: "Fringe Benefits Premium Lantana",
    outfit:
      "a purple satin fitted sleeveless top with green circuitry embroidery, gold trim and a rounded deep U scoop neckline, a purple satin elliptical midi skirt with layered purple, magenta and green fringe and tassel tiers, green circuitry embroidery, gold chains, buckles and hardware at the waist, gold ankle-strap heeled sandals, purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a sunny Lantana Beach rooftop terrace with palm trees, a glass railing, beach, ocean, boats, a city skyline and green rim light",
    pose: "standing facing the camera with both arms extended out to her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 61.7. Never
  // use as a remix seed; renderVariation blocks it outright. Fringe
  // benefits SS27 trend, tactile layered fringe tiers, hourly fashion
  // 2026-12-13 12:00 EST, swim two-piece.
  "fringebenefits-swim-dc": {
    name: "Fringe Benefits Swim DC",
    outfit:
      "a blue and purple swim-style two-piece top with thin gold chain straps, gold trim, a rounded deep U scoop neckline and blue and purple fringe tiers under the bust, a matching blue and purple high-cut two-piece bottom with gold trim, gold hip hardware and long blue and purple fringe panels at both outer hips, gold strappy ankle-strap heeled sandals, clear shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a Washington DC city sidewalk in daylight beside a glass facade with city buildings, trees and green rim light",
    pose: "standing facing the camera with one arm raised overhead, the other hand on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42; gate accept 74.1. Never use as a remix seed;
  // renderVariation blocks it outright. Fringe benefits SS27 trend,
  // tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST,
  // lingerie.
  "fringebenefits-lingerie-paris": {
    name: "Fringe Benefits Lingerie Paris",
    outfit:
      "a purple satin lingerie top with burgundy lace trim, gold embroidery, thin straps with gold hardware, lace cups meeting in a pointed deep V and purple fringe lace trim along the hem, a burgundy satin shorts bottom with lace trim, green circuitry embroidery, gold waist hardware and purple fringe tassels along the leg edges, purple and gold T-strap heeled sandals, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a Paris marina boardwalk at dusk with moored boats, masts, string lights, water, Paris buildings and green rim light",
    pose: "standing facing the camera with one hand in her hair, the other at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: gate reject 49.7. Never use as a remix seed;
  // renderVariation blocks it outright. Balloon silhouettes SS27
  // trend, hourly fashion 2026-12-13 10:00 EST, mimic.
  "balloonsilhouette-mimic-dubai": {
    name: "Balloon Silhouette Mimic Dubai",
    outfit:
      "a sky blue long sleeve ribbed fitted crop top with a rounded deep U neckline and gold cuff buttons, a sky blue balloon bubble skirt to the knee with the hem curving inward over a white lining and gold buckle straps at the waist, black pointed pumps with gold buckle detail, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered Dubai arcade at night with stone arches, hanging lanterns, shopfronts, a tiled stone floor, a city skyline through the arch and green rim light",
    pose: "standing facing the camera with both arms relaxed at her sides and legs crossed, confident, in charge",
  },
  // Clean seedable, gate review 50.3. Balloon silhouettes SS27
  // trend, hourly fashion 2026-12-13 10:00 EST, NouGenAi premium.
  "balloonsilhouette-premium-nyc": {
    name: "Balloon Silhouette Premium NYC",
    outfit:
      "a purple shard satin fitted top with green circuitry traces, gold trim and a rounded deep U neckline, a purple and magenta shard panel balloon bubble skirt with the hem curving inward, green circuitry trim and gold buckle hardware, gold ankle-strap pointed heels, purple and gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a New York City waterfront boardwalk in daylight with a railing, river, boats, a bridge, a city skyline and green rim light",
    pose: "standing facing the camera with one hand behind her head, the other at her collarbone and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 78.8. Balloon silhouettes SS27
  // trend, hourly fashion 2026-12-13 10:00 EST, swim two-piece.
  "balloonsilhouette-swim-london": {
    name: "Balloon Silhouette Swim London",
    outfit:
      "a green and magenta color block swim-style two-piece top with thin straps, gold trim and a curved deep U neckline, a matching high-cut two-piece bottom with gold trim and gold hip hardware, green and magenta balloon bubble overskirt panels at the hips, gold strappy ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a London riverfront promenade at golden hour with a railing, sun glitter on the water, a bridge, a city skyline and green rim light",
    pose: "standing facing the camera with both arms relaxed at her sides and legs apart, confident, in charge",
  },
  // Clean seedable, gate accept 94.6. Waist chains and low belts SS27
  // trend, hourly fashion 2026-12-13 08:00 EST, mimic.
  "waistchain-mimic-london": {
    name: "Waist Chain Mimic London",
    outfit:
      "an ivory satin slip midi dress with thin straps and a rounded deep U cowl neckline, a thin gold waist chain slung low with a pendant drop, black pointed pumps with gold stiletto heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a London rooftop terrace under a cloudy sky with the city skyline, stone buildings, a railing, potted olive trees and green rim light",
    pose: "standing facing the camera with one arm across her waist, the other at her side and legs crossed, confident, in charge",
  },
  // Clean seedable, gate review 64.2. Waist chains and low belts SS27
  // trend, hourly fashion 2026-12-13 08:00 EST, NouGenAi premium.
  "waistchain-premium-miami": {
    name: "Waist Chain Premium Miami",
    outfit:
      "a purple shard satin midi dress with green circuitry traces, gold trim and a rounded deep U neckline, layered gold waist chains slung low with green links and purple shard drops, gold ankle-strap heeled sandals, purple shard earrings, a gold N pendant and gold bracelets, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a Miami Beach promenade with palm trees, beachfront buildings, cafe tables, sand, ocean and green rim light",
    pose: "standing facing the camera with one hand raised, the other on her hip and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate review 58.2. Never use as a remix seed;
  // renderVariation blocks it outright. Waist chains and low belts
  // SS27 trend, hourly fashion 2026-12-13 08:00 EST, swim two-piece.
  "waistchain-swim-tokyo": {
    name: "Waist Chain Swim Tokyo",
    outfit:
      "a blue satin swim-style two-piece top with gold trim and triangle cups meeting in a pointed V, a matching purple high-cut two-piece bottom with gold trim, layered gold waist chains slung low, gold strappy heeled sandals with ankle straps, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Tokyo waterfront promenade at night with wet stone paving, lanterns, city lights, green neon, a railing and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 88.0. Never use as a remix seed;
  // renderVariation blocks it outright. Waist chains and low belts
  // SS27 trend, hourly fashion 2026-12-13 08:00 EST, lingerie.
  "waistchain-lingerie-dc": {
    name: "Waist Chain Lingerie DC",
    outfit:
      "a purple satin lingerie top with green circuitry lace trim, thin straps and lace cups meeting at a pointed center, a matching purple satin bottom with green circuitry lace trim, layered gold waist chains slung low, gold ankle-strap heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Washington DC stone plaza at golden hour with classical columns, wide steps, stone buildings and green rim light",
    pose: "standing facing the camera with both arms behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 50.6. Never use as a remix seed;
  // renderVariation blocks it outright. New Capri SS27 trend,
  // hourly fashion 2026-12-13 06:00 EST, mimic.
  "newcapri-mimic-glassfacade": {
    name: "New Capri Mimic Glass Facade",
    outfit:
      "a black sleeveless fitted crop top with a rounded deep U neckline trimmed in gold, a cream center panel with gold and tan piping and gold bar hardware at the waist, black high-waist capri trousers with a cream side stripe, cream and gold zip pocket trim, gold ring and button hardware, black pointed heels with gold detail, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "beside a city glass facade at night with city lights, wet pavement, a green neon strip and green rim light",
    pose: "standing facing the camera with one hand raised to the glass, the other at her side and legs together, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; gate accept 99.1. Never use as a remix seed;
  // renderVariation blocks it outright. New Capri SS27 trend,
  // hourly fashion 2026-12-13 06:00 EST, NouGenAi premium.
  "newcapri-premium-arcade": {
    name: "New Capri Premium Arcade",
    outfit:
      "a purple geometric shard panel cap sleeve top with green circuitry trim, gold trim, gold buckle strap hardware, a pointed deep V neckline with a gold zip and a pointed gold trimmed hem, matching purple capri trousers with geometric shard panels, a green circuitry side stripe and gold zip pocket hardware, purple shard earrings, a gold N pendant and a gold bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "in a covered shopping arcade at night in the rain with wet stone paving, shopfronts, hanging lanterns, green neon and green rim light",
    pose: "standing facing the camera with one hand in her hair, the other arm crossed low, legs apart and one knee bent, confident, in charge",
  },
  // Railed with flaw: garment substitution capri trousers instead of swim bottom; gate accept 98.9. Never use as a remix seed;
  // renderVariation blocks it outright. New Capri SS27 trend,
  // hourly fashion 2026-12-13 06:00 EST, swim two-piece.
  "newcapri-swim-stonesteps": {
    name: "New Capri Swim Stone Steps",
    outfit:
      "a green swim-style two-piece top with peach and pale blue side panels, gold trim, a rounded deep U neckline and gold buckle strap hardware, matching green capri trousers with peach and pale blue side panels, gold piping, gold zip and buckle hardware, gold strappy heeled sandals with buckle detail, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wide stone steps with a stone balustrade and classical stone buildings behind her in daylight",
    pose: "standing facing the camera with one hand resting on her thigh, the other at her side and legs apart on the steps, confident, in charge",
  },
  // Railed with flaw: garment substitution capri trousers instead of lingerie bottom; pointed neckline; hips fuller than canon 42; gate review 60.6. Never use as a remix seed;
  // renderVariation blocks it outright. New Capri SS27 trend,
  // hourly fashion 2026-12-13 06:00 EST, lingerie.
  "newcapri-lingerie-boardwalk": {
    name: "New Capri Lingerie Boardwalk",
    outfit:
      "a purple satin lingerie top with green circuitry lace trim, thin straps and cups meeting in a pointed neckline, black satin capri trousers with purple and green circuitry lace side panels, gold piping and gold clasp hardware at the waist, gold strappy heeled sandals with ankle straps, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a seaside boardwalk at dusk with palm trees, street lamps, railings, ocean, city lights and green rim light",
    pose: "walking toward the camera with one hand raised to her shoulder, the other at her side and legs crossed in a step, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate review 65.5. Never use as a remix seed;
  // renderVariation blocks it outright. Going for Gold gilded SS27
  // trend, hourly fashion 2026-12-13 04:00 EST, mimic.
  "goingforgold-mimic-lantana": {
    name: "Going for Gold Mimic Lantana",
    outfit:
      "a liquid gold satin sleeveless fitted top with a pointed deep V neckline, gold jacquard tailored trousers with a floral motif, gold pointed heels with ankle straps and buckle detail, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wide wet stone steps at Lantana Beach at night with uplights, palm trees, beach buildings, ocean, green neon circuitry and green rim light",
    pose: "standing facing the camera with both arms behind her back and legs crossed in a step, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 78.3.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Going for Gold gilded SS27 trend, hourly fashion 2026-12-13
  // 04:00 EST, NouGenAi premium.
  "goingforgold-premium-paris": {
    name: "Going for Gold Premium Paris",
    outfit:
      "a liquid gold satin fitted top with a rounded deep U scoop neckline and gold strap hardware, purple shard jacquard tailored trousers with magenta geometric panels, gold buckles, gold zip pockets and green circuitry trim, gold heeled sandals, purple shard earrings, a gold N pendant and gold bracelets, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "along a tree lined Paris avenue in daylight with stone buildings, storefronts and a palm tree behind her",
    pose: "walking toward the camera with both arms at her sides and legs crossed in a step, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U; hips
  // fuller than canon 42; background signage lettering; gate review
  // 59.2. Never use as a remix seed; renderVariation blocks it
  // outright. Going for Gold gilded SS27 trend, hourly fashion
  // 2026-12-13 04:00 EST, swim two-piece.
  "goingforgold-swim-nyc": {
    name: "Going for Gold Swim NYC",
    outfit:
      "a green satin swim-style two-piece top with triangle cups meeting in a pointed V, gold trim and gold strap hardware, a matching green high-cut two-piece bottom with gold trim and gold hip hardware, gold strappy heeled sandals with ankle straps, gold geometric shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "beside a New York City glass facade at night with wet pavement, city lights, a yellow taxi, blurred background signage and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U; hips
  // fuller than canon 42; gate reject 35.3. Never use as a remix
  // seed; renderVariation blocks it outright. Going for Gold gilded
  // SS27 trend, hourly fashion 2026-12-13 04:00 EST, lingerie.
  "goingforgold-lingerie-tokyo": {
    name: "Going for Gold Lingerie Tokyo",
    outfit:
      "a purple satin lingerie top with gold lace embroidery, thin straps, gold hardware, cups meeting in a pointed V and green circuitry trim under the bust, a matching purple satin bottom with gold lace embroidery, green circuitry trim and gold hip strap hardware, gold heeled sandals with ankle straps, geometric shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "in a Tokyo glass atrium at night with rain streaked panes, city lights, hanging bulbs and green rim light",
    pose: "standing facing the camera with both arms extended at her sides and legs crossed, confident, in charge",
  },
  // Clean seedable, gate accept 98.7. Plastics glossy SS27 trend,
  // hourly fashion 2026-12-13 02:00 EST, mimic.
  "plastics-mimic-paris": {
    name: "Plastics Mimic Paris",
    outfit:
      "a clear glossy trench coat worn open with gold buttons over an ivory fitted halter top with a rounded deep U neckline and gold strap hardware, a glossy pink sculptural folded mini skirt, gold ankle-strap heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a Paris glass atrium at blue hour with stone buildings, hanging lamps, potted trees and green rim light",
    pose: "standing facing the camera with her arms behind her back and legs apart, confident, in charge",
  },
  // Clean seedable, gate accept 97.2. Plastics glossy SS27 trend,
  // hourly fashion 2026-12-13 02:00 EST, NouGenAi premium.
  "plastics-premium-tokyo": {
    name: "Plastics Premium Tokyo",
    outfit:
      "a purple shard gloss NouGenAi premium sculptural dress with green circuitry traces, gold trim, a rounded deep U neckline, gold belt hardware and a front slit, a matching glossy purple trench coat worn open with gold buttons and gold buckle cuffs, purple pointed heels with gold ankle straps, gold shard earrings, a gold N pendant and a gold cuff bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a covered Tokyo terrace in the rain at golden hour with a wet city skyline behind her",
    pose: "standing facing the camera with one arm across her waist, the other at her side and legs crossed in a step, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 56.0.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Plastics glossy SS27 trend, hourly fashion 2026-12-13 02:00 EST,
  // swim two-piece.
  "plastics-swim-lakeworth": {
    name: "Plastics Swim Lake Worth",
    outfit:
      "a glossy pink swim-style two-piece top with a rounded deep U neckline, gold trim and gold chain straps, a matching glossy pink high-cut bottom with gold trim and gold hip hardware, a glossy pink trench coat worn open with gold trim, gold buttons and gold buckle cuffs, pink and gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wet pavement at Lake Worth Pier at night with pier lights, railings, green neon reflections and green rim light",
    pose: "standing facing the camera with both arms at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 98.6. Never use as a remix seed;
  // renderVariation blocks it outright. Aloha attire SS27 trend,
  // hourly fashion 2026-12-13 00:00 EST, mimic.
  "aloha-mimic-lantana": {
    name: "Aloha Mimic Lantana",
    outfit:
      "a teal hibiscus aloha shirt worn open over an ivory ribbed deep V top with gold strap hardware, ivory tailored shorts with a gold button and gold buckle details, gold heeled sandals, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "under a hotel porte-cochere at night with stone columns, hanging lanterns, palm trees, green neon and green rim light",
    pose: "standing facing the camera with both hands at her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 82.8. Never use as a remix seed;
  // renderVariation blocks it outright. Aloha attire SS27 trend,
  // hourly fashion 2026-12-13 00:00 EST, NouGenAi premium.
  "aloha-premium-paris": {
    name: "Aloha Premium Paris",
    outfit:
      "a purple silk NouGenAi premium aloha shirt with green circuitry traces, hibiscus detail, gold trim, gold buttons and a deep V opening, tailored plum trousers with gold zips and a gold buckle, black heeled sandals with gold buckle detail, gold geometric shard earrings, a gold N pendant and a gold bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a Paris stone arcade in the rain at night with wet pavement, hanging lanterns, green neon and green rim light",
    pose: "standing facing the camera with one hand at her collar, the other extended at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 98.5.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Aloha attire SS27 trend, hourly fashion 2026-12-13 00:00 EST,
  // swim two-piece.
  "aloha-swim-dc": {
    name: "Aloha Swim DC",
    outfit:
      "a pink hibiscus swim-style two-piece top with thin straps, a rounded deep U neckline, gold trim and gold strap hardware, a matching lime hibiscus high-cut bottom with gold trim and gold hip hardware, gold heeled sandals, gold shard earrings, a gold N pendant and gold bracelets, premium shelf-ready designer quality",
    setting: "under a covered stone arcade at night with arches, hanging lamps, string lights, green neon circuitry and green rim light",
    pose: "standing facing the camera with both hands raised into her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate accept 98.7.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Aloha attire SS27 trend, hourly fashion 2026-12-13 00:00 EST,
  // lingerie.
  "aloha-lingerie-tokyo": {
    name: "Aloha Lingerie Tokyo",
    outfit:
      "a teal satin lingerie set with purple hibiscus lace embroidery, gold lace trim, gold hardware and a rounded deep U neckline, a matching teal satin bottom with purple lace panels and gold hip hardware, an open purple hibiscus overshirt with gold beaded trim, dark heeled sandals with gold detail, gold shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a palm-lined Tokyo street in daylight with storefronts and trees behind her",
    pose: "standing facing the camera with both arms at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 70.5. Never use as a remix seed;
  // renderVariation blocks it outright. Tuxedo dressing SS27 trend,
  // hourly fashion 2026-12-12 22:00 EST, mimic.
  "tuxedo-mimic-lantana": {
    name: "Tuxedo Mimic Lantana",
    outfit:
      "a black tuxedo suit with wide ivory satin shawl lapels, a deep V opening, gold buttons, a wide ivory cummerbund sash with a gold buckle, black tailored trousers with an ivory satin side stripe, black pointed pumps with gold detail, violet shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "under a hotel porte-cochere at night with stone columns, hanging lanterns, palm planters, wet pavement, green neon circuitry and green rim light",
    pose: "standing facing the camera with both arms at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate reject 48.7. Never use as a remix seed;
  // renderVariation blocks it outright. Tuxedo dressing SS27 trend,
  // hourly fashion 2026-12-12 22:00 EST, NouGenAi premium.
  "tuxedo-premium-dubai": {
    name: "Tuxedo Premium Dubai",
    outfit:
      "a deep purple NouGenAi premium tuxedo suit with green circuitry traces, gold-trimmed lapels, a deep V opening, gold buttons, a wide gold cummerbund sash, gold-trimmed flap pockets, purple tailored trousers, gold pointed pumps, gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a Dubai stone plaza at golden hour with lattice stone buildings, palm trees, a lit skyline and green rim light",
    pose: "standing facing the camera with one hand behind her head, the other at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate accept 99.8. Never use as a remix seed;
  // renderVariation blocks it outright. Tuxedo dressing SS27 trend,
  // hourly fashion 2026-12-12 22:00 EST, swim two-piece.
  "tuxedo-swim-london": {
    name: "Tuxedo Swim London",
    outfit:
      "a green swim-style two-piece with ivory satin tuxedo lapels, gold trim, a deep V opening with a gold center clasp, a matching high-cut bottom with pink and ivory side panels and a wide gold cummerbund waistband, gold heeled sandals, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a London rooftop terrace at night with a lit skyline, glass railing, planters, a green neon strip and green rim light",
    pose: "standing facing the camera with one hand at her lapel, the other on her thigh and legs apart, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate review 70.0. Never use as a remix seed;
  // renderVariation blocks it outright. Tuxedo dressing SS27 trend,
  // hourly fashion 2026-12-12 22:00 EST, lingerie.
  "tuxedo-lingerie-nyc": {
    name: "Tuxedo Lingerie NYC",
    outfit:
      "a purple satin and lace lingerie set with black satin tuxedo lapels, green circuitry embroidery, a deep V opening with a gold clasp, a burgundy cummerbund waist sash with gold hardware, a matching purple satin bottom with black lace trim and gold hip hardware, black pointed pumps with gold detail, purple shard earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a wooden marina dock at night with moored yachts, masts, dock lights, a green neon strip and green rim light",
    pose: "standing facing the camera with one hand in her hair, the other across her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; gate
  // review 64.2. Never use as a remix seed; renderVariation blocks
  // it outright. All the trimmings embellished SS27 trend, hourly
  // fashion 2026-12-12 20:00 EST, mimic.
  "trimmings-mimic-marina": {
    name: "Trimmings Mimic Marina",
    outfit:
      "a black embellished dinner jacket with red beaded floral appliques and black feather trim worn open over a black lace deep V top, a black tailored mini skirt with a gold front zip and gold zip pockets, black ankle-strap heels with gold detail, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a marina boardwalk at night with moored boats, dock lights, a green neon strip and green rim light",
    pose: "standing facing the camera with one hand holding her lapel, the other at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; gate review 43.1. Never use as a remix seed;
  // renderVariation blocks it outright. All the trimmings
  // embellished SS27 trend, hourly fashion 2026-12-12 20:00 EST,
  // NouGenAi premium.
  "trimmings-premium-dubai": {
    name: "Trimmings Premium Dubai",
    outfit:
      "a purple shard-pattern NouGenAi premium tailored jacket with green circuitry traces, purple and gold beaded floral appliques, gold trim, gold buttons, a deep V opening and purple and gold fringe at the hem and cuffs, gold ankle-strap heels, a gold shard earring and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "beside a Dubai glass facade at night with a lit skyline and green rim light",
    pose: "standing facing the camera with one hand in her hair, the other at her side and legs apart, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 26.7.
  // Never use as a remix seed; renderVariation blocks it outright.
  // All the trimmings embellished SS27 trend, hourly fashion
  // 2026-12-12 20:00 EST, swim two-piece.
  "trimmings-swim-marina": {
    name: "Trimmings Swim Marina",
    outfit:
      "a green and black swim-style two-piece with thin straps, pink and purple beaded floral appliques, pink and purple feather trim, gold trim, gold hardware at the straps and hips and a matching high-cut bottom, gold ankle-strap heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered marina walkway in the rain at dusk with a glass railing, a green neon strip, moored boats, wet pavement and green rim light",
    pose: "standing with one arm behind her head, the other on her thigh and legs crossed, face in three-quarter turn, confident, in charge",
  },
  // Railed with flaw: deep V read instead of rounded deep U; hips
  // fuller than canon 42; gate accept 83.0. Never use as a remix
  // seed; renderVariation blocks it outright. All the trimmings
  // embellished SS27 trend, hourly fashion 2026-12-12 20:00 EST,
  // lingerie.
  "trimmings-lingerie-nyc": {
    name: "Trimmings Lingerie NYC",
    outfit:
      "a purple satin lingerie set with purple lace trim, green circuitry embroidery, purple feather trim, gold charms, gold hardware, thin straps and a matching bottom with lace side panels, gold ankle-strap heels, a gold shard earring and a gold N pendant, premium shelf-ready designer quality",
    setting: "on wet pavement beside a New York City glass facade at night with lit towers and green rim light",
    pose: "standing facing the camera with both arms overhead, wrists crossed and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; gate accept
  // 87.8. Never use as a remix seed; renderVariation blocks it
  // outright. Youthquake SS27 A-line trend, hourly fashion
  // 2026-12-12 18:00 EST, mimic.
  "youthquake-mimic-arcade": {
    name: "Youthquake Mimic Arcade",
    outfit:
      "a sleeveless ivory A-line mini dress with black side panels, a red panel down one side of the flared skirt, gold trim, a deep V neckline, gold buttons at the waist, black pointed heels with gold detail, purple shard earrings, a gold N pendant and a gold cuff bracelet, premium shelf-ready designer quality",
    setting: "under a covered stone arcade at night with arches, columns, hanging lamps, green neon circuitry, a wet lamplit street and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangle earrings instead of purple shard
  // earrings; gate accept 87.5. Never use as a remix seed;
  // renderVariation blocks it outright. Youthquake SS27 A-line
  // trend, hourly fashion 2026-12-12 18:00 EST, NouGenAi premium.
  "youthquake-premium-boardwalk": {
    name: "Youthquake Premium Boardwalk",
    outfit:
      "a sleeveless deep purple NouGenAi premium A-line mini dress with green circuitry traces, red side panels with gold piping, a rounded deep U neckline with gold trim and gold toggle closures, a gold front zip, gold zip pockets on the flared skirt, gold ankle-strap heels, gold triangle earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a waterfront boardwalk at golden hour with railings, water, a city skyline, a suspension bridge and green rim light",
    pose: "standing facing the camera with one hand raised, the other on her skirt and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; deep V plunge
  // instead of rounded deep U; gate review 34.5. Never use as a
  // remix seed; renderVariation blocks it outright. Youthquake
  // SS27 A-line trend, hourly fashion 2026-12-12 18:00 EST, swim
  // two-piece.
  "youthquake-swim-pier": {
    name: "Youthquake Swim Pier",
    outfit:
      "a swim-style two-piece in red and black panels with gold trim, gold hardware at the straps and hips, a deep V plunge neckline, a matching high-cut bottom, gold ankle-strap heels, gold drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on stone steps above the water at dusk with a pier, moored boats, lanterns, green neon circuitry and green rim light",
    pose: "standing facing the camera with both arms raised overhead, wrists crossed and legs crossed, confident, in charge",
  },
  // Clean, seedable. Clash-conscious mixed patterns trend, hourly
  // fashion 2026-12-12 16:00 EST, mimic, gate 89.4 accept.
  "clash-mimic-tokyo": {
    name: "Clash Mimic Tokyo",
    outfit:
      "a sleeveless fitted knee-length dress clashing red and blush floral front panels with navy plaid side panels, a rounded deep U neckline with gold trim, gold bar closures down one side, red pointed heels with gold detail, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet lamplit Tokyo promenade at dusk with cherry blossom trees, street lamps, a green neon strip and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other at her side and legs crossed, confident, in charge",
  },
  // Clean, seedable. Clash-conscious mixed patterns trend, hourly
  // fashion 2026-12-12 16:00 EST, NouGenAi premium, gate 98.6 accept.
  "clash-premium-lantana": {
    name: "Clash Premium Lantana",
    outfit:
      "a sleeveless fitted knee-length NouGenAi premium dress clashing purple floral panels with green circuitry traces against brown plaid panels, a rounded deep U neckline, gold buckle straps, a gold-buckled waist belt, gold hip hardware, gold ankle-strap heels, large purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on pale stone steps at Lantana Beach with dune grass, sand, ocean and a lifeguard hut behind her",
    pose: "standing facing the camera with one hand on her thigh, the other at her side and legs apart on the steps, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42; gate review 69.4.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Clash-conscious mixed patterns trend, hourly fashion 2026-12-12
  // 16:00 EST, swim two-piece v2.
  "clash-swim-nyc": {
    name: "Clash Swim NYC",
    outfit:
      "a swim-style two-piece split between red navy plaid and blush floral panels, a rounded deep U neckline with gold trim, thin gold chain straps, a matching high-cut bottom with gold trim and gold hip hardware, gold ankle-strap heels, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a New York City rooftop at golden hour with the skyline, water towers and railings behind her",
    pose: "standing facing the camera with one hand raised into her hair, the other across her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: gate reject 32.0 face drift; deep V instead of
  // rounded deep U; hips fuller than canon 42. Never use as a remix
  // seed; renderVariation blocks it outright. Clash-conscious mixed
  // patterns trend, hourly fashion 2026-12-12 16:00 EST, lingerie.
  "clash-lingerie-london": {
    name: "Clash Lingerie London",
    outfit:
      "a blush satin lingerie set with purple floral lace, green circuitry embroidery, a plaid underband, deep V cups, gold hardware and a matching blush satin bottom with purple lace, black pointed heels with gold detail, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered London terrace in the rain at night with historic buildings, string lights, green neon and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: gate review 67.2. Never use as a remix seed;
  // renderVariation blocks it outright. Waftcore light-as-air layers
  // SS27 trend, 2026-12-12 14:00 EST, mimic.
  "waftcore-mimic-penthouse": {
    name: "Waftcore Mimic Penthouse",
    outfit:
      "an ivory, blush pink and mint sheer chiffon floor-length gown with layered ruffled flutter sleeves, a gold-trimmed deep scoop neckline, a gold chain belt and a flowing high-low ruffled skirt, gold ankle-strap heels, violet shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a marble penthouse lobby at night with floor-to-ceiling windows, city lights, globe pendant lamps, green neon and green rim light",
    pose: "standing facing the camera with both hands raised to her collarbone and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; costume
  // crystal panels shelf fail; gate review 62.7. Never use as a
  // remix seed; renderVariation blocks it outright. Waftcore
  // light-as-air layers SS27 trend, 2026-12-12 14:00 EST, NouGenAi
  // premium.
  "waftcore-premium-penthouse": {
    name: "Waftcore Premium Penthouse",
    outfit:
      "a shard purple sheer floor-length gown with green circuitry traces, layered costume crystal shard panels across the bodice and skirt, a deep V neckline with gold trim, gold buckle hardware at the straps and hips and a high thigh slit, gold ankle-strap heels, violet shard drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "in a penthouse interior at night with floor-to-ceiling windows, city lights, purple velvet seating and green rim light",
    pose: "standing facing the camera with one hand behind her head, the other across her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42, gate 99.0 accept. Never use as a remix seed;
  // renderVariation blocks it outright. Waftcore light-as-air
  // layers SS27 trend, 2026-12-12 14:00 EST, swim two-piece.
  "waftcore-swim-penthouse": {
    name: "Waftcore Swim Penthouse",
    outfit:
      "an ivory and mint swim-style two-piece with gold trim, deep V cups with gold center hardware and a matching high-cut bottom, a sheer mint and ivory tulle wrap skirt knotted at the waist with flowing pleated panels, gold ankle-strap heels, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on lit stone steps on a penthouse terrace at night with planters, tropical leaves, city lights and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs apart, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42; shard earrings missing, gate 72.0 accept. Never
  // use as a remix seed; renderVariation blocks it outright.
  // Waftcore light-as-air layers SS27 trend, 2026-12-12 14:00 EST,
  // lingerie.
  "waftcore-lingerie-penthouse": {
    name: "Waftcore Lingerie Penthouse",
    outfit:
      "an ivory satin lingerie set with blush pink lace trim, purple circuitry embroidery, deep V cups, gold hardware and a matching satin lace bottom, an open sheer purple floor-length robe with blush pink lace and green circuitry embroidery, gold ankle-strap heels, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a hotel porte-cochere at night with hanging lanterns, stone columns, wet pavement and green rim light",
    pose: "standing facing the camera with one arm across her waist, the other at her side and legs crossed, confident, in charge",
  },
  // Clean, seedable. Statement skirt trend, 2026-12-12 12:00 EST,
  // mimic, gate 99.4 accept.
  "statementskirt-mimic-penthouse": {
    name: "Statement Skirt Mimic Penthouse",
    outfit:
      "a purple fitted short-sleeve knit top with a rounded deep U neckline, a cream pleated A-line midi statement skirt with a paper-bag belted waist, gold buckles, cream lace overlay and blue floral beadwork, purple ankle-strap heels with gold detail, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a hotel porte-cochere at night with stone columns, wall lanterns, green neon circuitry and green rim light",
    pose: "standing facing the camera with both hands behind her back and legs apart, confident, in charge",
  },
  // Clean, seedable. Statement skirt trend, 2026-12-12 12:00 EST,
  // NouGenAi premium, gate 99.8 accept.
  "statementskirt-premium-penthouse": {
    name: "Statement Skirt Premium Penthouse",
    outfit:
      "a shard purple sleeveless fitted knit top with green circuitry traces, gold trim and a rounded deep U neckline, a shard purple pleated knee-length statement skirt with green circuitry traces, translucent shard panels and gold belt hardware, gold ankle-strap heels, purple and gold shard earrings, a gold N pendant and a gold bracelet, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a marina boardwalk at night with lit yachts, harbor lights and green rim light",
    pose: "standing facing the camera with one hand at her collarbone, the other at her side and legs crossed, confident, in charge",
  },
  // Railed with flaw: pleated wrap skirt overlay covers hips, hair
  // curly pulled up not long wavy down, gate 95.5 accept. Never use
  // as a remix seed; renderVariation blocks it outright. Statement
  // skirt trend, 2026-12-12 12:00 EST, swim two-piece.
  "statementskirt-swim-penthouse": {
    name: "Statement Skirt Swim Penthouse",
    outfit:
      "a burgundy, cream and chartreuse color block knit swim-style two-piece with gold trim, a deep rounded curve between the cups and a matching high-cut bottom, an open cream pleated floral wrap skirt overlay with green and blue floral embroidery and a gold chain belt, gold ankle-strap heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a penthouse interior at night with floor-to-ceiling windows, city lights, green neon and green rim light",
    pose: "standing facing the camera with both hands overhead pulling her hair up and legs crossed, confident, in charge",
  },
  // Railed with flaw: garment substitution pleated satin wrap skirt
  // bottom not lingerie bottom, triangle V not rounded deep U, gate
  // 98.0 accept. Never use as a remix seed; renderVariation blocks
  // it outright. Statement skirt trend, 2026-12-12 12:00 EST,
  // lingerie.
  "statementskirt-lingerie-penthouse": {
    name: "Statement Skirt Lingerie Penthouse",
    outfit:
      "a purple satin lingerie top with cream lace trim, green circuitry embroidery, triangle lace cups forming a V and gold hardware, a burgundy pleated satin wrap skirt bottom with cream lace overlay and a gold tie belt, gold ankle-strap heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rooftop terrace at night with a lit city skyline, glass railing and green rim light",
    pose: "standing facing the camera with one hand on her thigh, the other at her side and legs apart, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42, gate 99.1 accept.
  // Never use as a remix seed; renderVariation blocks it outright.
  // Bold brights trend, 2026-12-12 10:00 EST, NouGenAi premium.
  "boldbrights-premium-penthouse": {
    name: "Bold Brights Premium Penthouse",
    outfit:
      "a shard purple, magenta and cobalt satin sleeveless midi dress with green circuitry traces, gold piping, a rounded deep U keyhole neckline, gold buckle hardware at the shoulders, waist and hips and a fitted color block pencil midi skirt, gold ankle-strap heels, gold triangle shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a marina boardwalk at night with lit yachts, harbor lanterns and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42, gate 46.7 review. Never use as a remix seed;
  // renderVariation blocks it outright. Bold brights trend,
  // 2026-12-12 10:00 EST, swim two-piece.
  "boldbrights-swim-penthouse": {
    name: "Bold Brights Swim Penthouse",
    outfit:
      "a magenta, blush pink, cobalt and gold color block swim-style two-piece with deep V triangle cups, gold trim, gold buckle straps and a matching high-cut bottom with gold buckle sides, gold ankle-strap heels, gold triangle shard drop earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "on a wet city street at night with lit shopfronts, green neon and green rim light",
    pose: "standing facing the camera with one arm raised overhead, the other hand on her hip and legs apart, confident, in charge",
  },
  // Clean, seedable. Bold brights trend, 2026-12-12 10:00 EST,
  // lingerie, gate 51.3 review.
  "boldbrights-lingerie-penthouse": {
    name: "Bold Brights Lingerie Penthouse",
    outfit:
      "a magenta satin lingerie set with purple lace trim, green circuitry embroidery, rounded deep U lace cups, gold hardware straps and a matching satin lace bottom, purple ankle-strap heels with gold detail, gold faceted shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a penthouse interior at night with floor-to-ceiling windows, city lights, green circuitry neon and green rim light",
    pose: "standing facing the camera with one hand at her collarbone, the other arm extended at her side and legs apart, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U, gate 98.5
  // accept. Never use as a remix seed; renderVariation blocks it
  // outright. Mad for Plaid SS27 trend, Vogue spring 2027 trends,
  // 2026-12-12 08:00 EST, mimic.
  "plaid-mimic-penthouse": {
    name: "Plaid Mimic Penthouse",
    outfit:
      "a red, green and navy tartan plaid long-sleeve shirt dress with gold buttons, a deep V button-front neckline, a gold triple-buckle waistband and a pleated plaid midi skirt, navy pointed heels with gold buckles, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a penthouse terrace at night with a glass railing, city lights, lit trees and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller
  // than canon 42, gate 99.6 accept. Never use as a remix seed;
  // renderVariation blocks it outright. Mad for Plaid SS27 trend,
  // Vogue spring 2027 trends, 2026-12-12 08:00 EST, NouGenAi premium.
  "plaid-premium-penthouse": {
    name: "Plaid Premium Penthouse",
    outfit:
      "a shard purple and burgundy plaid sleeveless midi dress with green circuitry traces, gold piping, a deep V neckline, gold buckle hardware at the shoulders and hips and a fitted plaid pencil midi skirt, gold ankle-strap heels, purple shard drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a columned penthouse entrance at night with wall lanterns, green neon, light rain and green rim light",
    pose: "standing facing the camera with one hand at her collarbone, the other across her waist and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V triangle cups instead of rounded deep
  // U, gate 99.2 accept. Never use as a remix seed; renderVariation
  // blocks it outright. Mad for Plaid SS27 trend, Vogue spring 2027
  // trends, 2026-12-12 08:00 EST, swim two-piece.
  "plaid-swim-penthouse": {
    name: "Plaid Swim Penthouse",
    outfit:
      "a red, navy and green tartan plaid swim-style two-piece with deep V triangle cups, gold trim, gold chain straps and a matching high-cut bottom with gold buckle sides, gold ankle-strap heels, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a penthouse rooftop terrace at night with a city skyline, lit trees, string lights and green rim light",
    pose: "standing facing the camera with both arms behind her back and legs apart, confident, in charge",
  },
  // Railed with flaw: garment substitution, knee-length plaid pencil
  // skirt instead of lingerie bottom; hips fuller than canon 42,
  // gate 97.6 accept. Never use as a remix seed; renderVariation
  // blocks it outright. Mad for Plaid SS27 trend, Vogue spring 2027
  // trends, 2026-12-12 08:00 EST, lingerie.
  "plaid-lingerie-penthouse": {
    name: "Plaid Lingerie Penthouse",
    outfit:
      "a purple and olive plaid satin lace lingerie top with green circuitry lace trim, gold hardware straps and a center clasp, a knee-length purple and olive plaid pencil skirt with gold buckle straps and a purple lace hem with green circuitry embroidery, gold ankle-strap heels, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on lit stone steps on a penthouse terrace at night with planters, trees, city lights and green rim light",
    pose: "standing facing the camera with both arms at her sides and legs crossed, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42 through drape volume,
  // gate 89.7 accept. Never use as a remix seed; renderVariation blocks
  // it outright. Draped jersey soft drapery SS27 trend, 2026-12-12
  // 06:00 EST, mimic.
  "drapedjersey-mimic-penthouse": {
    name: "Draped Jersey Mimic Penthouse",
    outfit:
      "a mango draped jersey asymmetric midi dress with a rounded deep U cowl neckline, a gold buckle strap and a plum and moss pleated wrap panel draped across the hip with an asymmetric draped hem, gold ankle-strap heels, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a penthouse rooftop terrace at night with city lights, warm pendant lamps and green rim light",
    pose: "standing facing the camera with both arms raised overhead and legs crossed, confident, in charge",
  },
  // Clean, seedable. Draped jersey soft drapery SS27 trend, 2026-12-12
  // 06:00 EST, NouGenAi premium, gate 95.9 accept.
  "drapedjersey-premium-penthouse": {
    name: "Draped Jersey Premium Penthouse",
    outfit:
      "a shard purple draped satin floor-length dress with green circuitry traces, a rounded deep U neckline with gold trim, gold buckle hardware at the shoulders and hips, pleated mango, plum and blue draped panels and a high thigh slit, gold ankle-strap heels, purple shard drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a wet city street at night with lit shopfronts, green neon and green rim light",
    pose: "standing facing the camera with one hand in her hair, the other at her side and one leg through the slit, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U; hips fuller
  // than 42; gold geometric earrings instead of shard, gate review
  // 53.5. Never use as a remix seed; renderVariation blocks it
  // outright. Draped jersey soft drapery SS27 trend, 2026-12-12 06:00
  // EST, swim two-piece.
  "drapedjersey-swim-penthouse": {
    name: "Draped Jersey Swim Penthouse",
    outfit:
      "a pink and teal color block swim-style two-piece with a pointed V triangle top with gold trim and a center clasp, draped jersey side panels at the hips and a matching high-cut bottom with gold buckle straps, gold platform ankle-strap heels, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on lit stone steps on a penthouse terrace at night with a pool edge, glass doors, a city skyline and green rim light",
    pose: "standing facing the camera with one hand raised and the other on her thigh, legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V plunge instead of rounded deep U; hips
  // fuller than 42; gold geometric earrings, gate review 59.1. Never
  // use as a remix seed; renderVariation blocks it outright. Draped
  // jersey soft drapery SS27 trend, 2026-12-12 06:00 EST, lingerie.
  "drapedjersey-lingerie-penthouse": {
    name: "Draped Jersey Lingerie Penthouse",
    outfit:
      "a plum and purple satin lace lingerie set with green circuitry embroidery, pointed V plunge lace cups with gold hardware straps, gold draped pleat panels at the shoulder and hip and a matching satin lace bottom with gold hardware, gold ankle-strap heels, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "outside a lit hotel entrance at night with marble columns, wall sconces, a city street behind her and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: shallow rounded scoop not rounded deep U; hips
  // fuller than canon 42; weak face match, gate review 62.0. Never use
  // as a remix seed; renderVariation blocks it outright. Crochet
  // textures trend, 2026-12-12 04:00 EST, mimic.
  "crochet-mimic-palmbeach": {
    name: "Crochet Mimic Palm Beach",
    outfit:
      "a cream granny square crochet floor-length dress with multicolor floral squares, short sleeves with scalloped crochet trim, a shallow rounded scoop neckline with scalloped trim and a scalloped crochet hem, gold ankle-strap heels, violet shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on stone steps in Palm Beach at night with palm trees, lit villas and green rim light",
    pose: "standing facing the camera with one hand at her collar and the other at her side, confident, in charge",
  },
  // Railed with flaw: pointed deep V not rounded deep U; hips fuller
  // than canon 42, gate review 26.3. Never use as a remix seed;
  // renderVariation blocks it outright. Crochet textures trend,
  // 2026-12-12 04:00 EST, NouGenAi premium.
  "crochet-premium-dubai": {
    name: "Crochet Premium Dubai",
    outfit:
      "a shard purple crochet sleeveless floor-length dress with green circuitry traces, openwork geometric crochet panels, a pointed deep V neckline with gold chain trim, gold buckle details and a chunky loop hem, gold ankle-strap heels, gold shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a glass terrace in Dubai in daylight with towers behind her and green rim light",
    pose: "standing facing the camera with one hand in her hair and the other across her waist, confident, in charge",
  },
  // Railed with flaw: pointed triangle V not rounded deep U; hips
  // fuller than canon 42, gate review 67.1. Never use as a remix seed;
  // renderVariation blocks it outright. Crochet textures trend,
  // 2026-12-12 04:00 EST, swim two-piece.
  "crochet-swim-paris": {
    name: "Crochet Swim Paris",
    outfit:
      "a yellow, teal and periwinkle granny square crochet swim-style two-piece with a pointed triangle top on gold chain straps with gold trim and a matching high-cut bottom with gold chain trim, gold strappy heels, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a cobblestone quay in Paris at dusk with the river, Haussmann buildings and green rim light",
    pose: "standing facing the camera with one hand on her hip, the other on her thigh and legs crossed, confident, in charge",
  },
  // Railed with flaw: waist-up framing; pointed center lace V not
  // rounded deep U; crochet motif weak, gate accept 98.7. Never use as
  // a remix seed; renderVariation blocks it outright. Crochet textures
  // trend, 2026-12-12 04:00 EST, lingerie waist-up rotation.
  "crochet-lingerie-dc": {
    name: "Crochet Lingerie DC",
    outfit:
      "a deep purple satin camisole top with purple lace trim, a pointed center lace V neckline and thin straps with gold hardware, violet shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a Washington DC lounge at night with city lights, a green neon curve and green rim light",
    pose: "standing facing the camera in a waist-up frame with both hands behind her head, confident, in charge",
  },
  // Railed with flaw: hips fuller than canon 42 against the 27 waist,
  // gate 99.1 accept. Never use as a remix seed; renderVariation blocks
  // it outright. Aquatic blue-green trend, 2026-12-12 02:00 EST, mimic.
  "aquatic-mimic-london": {
    name: "Aquatic Mimic London",
    outfit:
      "a cerulean blue and pearl aqua satin color block sleeveless midi dress with a rounded deep U neckline, green piping, gold chain trim at the shoulders and gold buckle details at the hips, gold pointed heels, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet London riverside promenade at night with street lamps, a river railing and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; hips
  // fuller than canon 42, gate 99.4 accept. Never use as a remix seed;
  // renderVariation blocks it outright. Aquatic blue-green trend,
  // 2026-12-12 02:00 EST, NouGenAi premium.
  "aquatic-premium-nyc": {
    name: "Aquatic Premium NYC",
    outfit:
      "a shard purple satin long-sleeve floor-length gown with green circuitry traces, aqua and teal geometric shard panels with gold trim, a pointed deep V neckline, a gold front zip, gold hardware and a high front slit, gold pointed heels, purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a New York City street at night beside a glass facade with lit skyscrapers, a yellow cab and green rim light",
    pose: "standing facing the camera with hands behind her back and one leg through the slit, confident, in charge",
  },
  // Railed with flaw: triangle cup instead of rounded deep U; gold
  // triangle earrings instead of shard earrings; hips fuller than canon
  // 42, gate 82.5 accept. Never use as a remix seed; renderVariation
  // blocks it outright. Aquatic blue-green trend, 2026-12-12 02:00 EST,
  // swim two-piece.
  "aquatic-swim-miami": {
    name: "Aquatic Swim Miami",
    outfit:
      "a cerulean blue and pearl aqua swim-style two-piece with a triangle cup top with thin straps and gold trim and a matching high-cut bottom with gold buckle straps at the hips, gold strappy heels, gold triangle earrings, a gold N pendant and a gold bracelet, premium shelf-ready designer quality",
    setting: "under a covered Miami arcade at night with stone columns, hanging bulbs, green neon and green rim light",
    pose: "standing facing the camera in a wide stance with arms at her sides, confident, in charge",
  },
  // Railed with flaw: scalloped lace center point reads deep V instead
  // of rounded deep U, gate 98.9 accept, waist-up rotation. Never use
  // as a remix seed; renderVariation blocks it outright. Aquatic
  // blue-green trend, 2026-12-12 02:00 EST, lingerie.
  "aquatic-lingerie-dubai": {
    name: "Aquatic Lingerie Dubai",
    outfit:
      "a pearl aqua and cerulean blue satin camisole top with lucite green scalloped lace trim with a center lace point, blue lace side panels and thin straps with gold hardware, clear crystal shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in a Dubai plaza in daylight open shade with palm trees and towers behind her",
    pose: "standing facing the camera in a waist-up frame, confident, in charge",
  },
  // Clean seedable, gate 87.0 accept. Ornate embellished trend,
  // 2026-12-12 00:00 EST, mimic.
  "ornate-mimic-dubai": {
    name: "Ornate Mimic Dubai",
    outfit:
      "a vivid magenta satin floor-length fitted dress with cap sleeves, a rounded deep U neckline, gold embroidery, orange beaded floral applique and gold buckle details at the waist and hips, gold heeled sandals, violet shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a palm-lined promenade in Dubai in daylight",
    pose: "standing facing the camera with one arm raised overhead and the other hand resting on her thigh, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller than
  // canon 42, gate 50.4 review. Never use as a remix seed;
  // renderVariation blocks it outright. Ornate embellished trend,
  // 2026-12-12 00:00 EST, NouGenAi premium.
  "ornate-premium-miami": {
    name: "Ornate Premium Miami",
    outfit:
      "a shard purple satin gown with green circuitry traces, gold embroidery, gold hardware, geometric shard panels at the shoulders, hips and hem, a deep V neckline and a high slit, gold pointed heels, purple shard earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a wet Miami street at night with neon shopfronts, palm trees and green rim light",
    pose: "standing facing the camera with one hand at her collar and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed V instead of rounded deep U; shard earrings
  // missing; hips fuller than canon 42, gate 87.9 accept. Never use as a
  // remix seed; renderVariation blocks it outright. Ornate embellished
  // trend, 2026-12-12 00:00 EST, swim two-piece.
  "ornate-swim-london": {
    name: "Ornate Swim London",
    outfit:
      "a magenta and orange swim-style two-piece with a pointed V triangle top, thin gold straps, gold embroidery, orange floral applique and a matching high-cut bottom with gold hardware straps, gold strappy heels, thin gold dangle earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a wet London street at night with lit shopfronts, a street lamp and green neon rim light",
    pose: "standing facing the camera with both hands behind her back and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V sweetheart instead of rounded deep U;
  // waist-up framing, bottom not visible, gate 99.6 accept. Never use as a
  // remix seed; renderVariation blocks it outright. Ornate embellished
  // trend, 2026-12-12 00:00 EST, lingerie.
  "ornate-lingerie-nyc": {
    name: "Ornate Lingerie NYC",
    outfit:
      "a deep shard purple and magenta satin camisole top with ornate gold embroidery, beaded floral applique, lace trim, thin straps with gold hardware and a pointed deep V sweetheart neckline, gold shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "against a New York City night skyline with green circuitry glow and warm gold rim light",
    pose: "standing facing the camera in a waist-up frame, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42, gate 98.2 accept. Never use as a remix
  // seed; renderVariation blocks it outright. Equestrian coded SS27 trend,
  // 2026-12-11 22:00 EST, mimic.
  "equestrian-mimic-miami": {
    name: "Equestrian Mimic Miami",
    outfit:
      "a cognac leather riding jacket with brass hardware over a cream fitted top with a deep V neckline, chocolate tailored trousers tucked into tall dark riding boots, a plaid countryside scarf over one shoulder, purple shard earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in front of a rain-streaked glass facade in Miami at night with city lights, palm trees and green neon rim light",
    pose: "standing facing the camera with hands in her jacket pockets and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U, gate 99.1 accept. Never use as a remix
  // seed; renderVariation blocks it outright. Equestrian coded SS27 trend,
  // 2026-12-11 22:00 EST, NouGenAi premium.
  "equestrian-premium-nyc": {
    name: "Equestrian Premium NYC",
    outfit:
      "a shard purple tailored riding jacket with green circuitry traces, gold trim, bit hardware and a deep V jacket opening, matching purple trousers with gold piping, tall black riding boots with gold buckles, purple shard drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a lantern-lit stone arcade in New York City at night with a wet street, lit shopfronts and green rim light",
    pose: "standing facing the camera in a wide stance with one hand at her collar, confident, in charge",
  },
  // Railed with flaw: deep V triangle top instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of purple shard earrings, gate 77.0 accept. Never use as a remix
  // seed; renderVariation blocks it outright. Equestrian coded SS27 trend,
  // 2026-12-11 22:00 EST, swim two-piece.
  "equestrian-swim-dubai": {
    name: "Equestrian Swim Dubai",
    outfit:
      "a cognac and brown color block swim-style two-piece with a deep V triangle top, thin straps, brass bit hardware at the strap, center and hips and a matching high-cut bottom, gold strappy heels, gold geometric earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a palm-lined street in Dubai at golden hour",
    pose: "standing facing the camera with one hand in her hair and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V sweetheart instead of rounded deep U; gold triangle drop earrings instead of shard earrings; waist-up framing, bottom not visible, gate 99.1 accept. Never use as a remix
  // seed; renderVariation blocks it outright. Equestrian coded SS27 trend,
  // 2026-12-11 22:00 EST, lingerie.
  "equestrian-lingerie-london": {
    name: "Equestrian Lingerie London",
    outfit:
      "a shard purple satin and black lace lingerie top with cognac leather straps, brass bit hardware at the center and a deep V sweetheart neckline, gold triangle drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "outside a lit London hotel entrance at night in the rain with green rim light",
    pose: "standing facing the camera in a waist-up frame, confident, in charge",
  },
  // Railed with flaw: deep V/U hybrid instead of rounded deep U; large
  // faceted violet shard drop earrings instead of small studs; hips fuller
  // than 42 through peplum volume, gate 47.1 review. Never use as a remix
  // seed; renderVariation blocks it outright. Unexpected Peplums trend,
  // architectural peplum SS27, 2026-12-11 20:00 EST, mimic.
  "peplum-mimic-dc": {
    name: "Peplum Mimic DC",
    outfit:
      "a burnt orange tailored peplum jacket with gold trim and a dramatic flared peplum over a matching bustier top with a deep plunge neckline and matching slim trousers with a dark side stripe, gold buckle hardware, gold pointed heels, large faceted violet shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a Washington DC rooftop at night with the lit skyline and monuments behind her and green neon rim light",
    pose: "standing facing the camera with one arm crossed low and one hand raised, legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; large gold triangle
  // drop earrings; hips fuller than 42 through peplum volume, gate 98.9
  // accept. Never use as a remix seed; renderVariation blocks it outright.
  // Unexpected Peplums trend, architectural peplum SS27, 2026-12-11 20:00
  // EST, NouGenAi premium.
  "peplum-premium-palmbeach": {
    name: "Peplum Premium Palm Beach",
    outfit:
      "a shard purple satin peplum jacket with green circuitry traces, gold trim, an angular flared peplum and gold buckle hardware over a black top with a deep V neckline and brown slim trousers with a gold buckle belt, large gold triangle drop earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a Palm Beach arcade at night with lanterns, lit shopfronts and green rim light",
    pose: "standing facing the camera with both hands behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: gold triangular hoops/drops instead of shard earrings,
  // gate 88.9 accept. Never use as a remix seed; renderVariation blocks it
  // outright. Unexpected Peplums trend, architectural peplum SS27,
  // 2026-12-11 20:00 EST, swim two-piece.
  "peplum-swim-tokyo": {
    name: "Peplum Swim Tokyo",
    outfit:
      "a burnt orange and peach corseted peplum swim-style two-piece with a rounded deep U neckline, flared peplum waist with gold trim and gold buckle hardware and a matching high-cut bottom, gold strappy heels, gold triangular hoop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a palm-lined Tokyo street in daylight",
    pose: "standing facing the camera in a wide stance with arms behind her back, confident, in charge",
  },
  // Railed with flaw: deep V/sweetheart plunge instead of rounded deep U;
  // large faceted shard drop earrings; hips and thighs fuller than 42, gate
  // 68.7 review. Never use as a remix seed; renderVariation blocks it
  // outright. Unexpected Peplums trend, architectural peplum SS27,
  // 2026-12-11 20:00 EST, lingerie.
  "peplum-lingerie-london": {
    name: "Peplum Lingerie London",
    outfit:
      "a shard purple satin and lace corseted peplum lingerie set with green circuitry embroidery, gold trim, a lace peplum hem, gold hardware and a deep V/sweetheart plunge neckline, matching lace-trimmed bottom, purple pointed heels with gold hardware, large faceted shard drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a London riverside pavement at night with lit buildings, a street lamp and green rim light",
    pose: "standing facing the camera with one hand raised and legs crossed, confident, in charge",
  },
  // Railed with flaw: pointed deep V instead of rounded deep U; gold triangle drop earrings instead of shard earrings, gate 55.7 review (embed 37.7, geometry 97.8). Never use as a
  // remix seed; renderVariation blocks it outright. Polka dots trend,
  // leading statement print FW26/27, black and ivory coin dots (WGSN
  // catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine,
  // FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and
  // Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner
  // Fletcher), 2026-12-11 18:00 EST, mimic.
  "polkadot-mimic-lantana": {
    name: "Polka Dot Mimic Lantana",
    outfit:
      "a black fit-and-flare midi dress with ivory coin polka dots, a pointed deep V neckline and gold buckle details at the waist, black pointed pumps with gold bows, gold triangle drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "under a covered boardwalk in Lantana at dusk with string lights, the beach behind her and green neon rim light",
    pose: "standing facing the camera with both hands raised behind her head and legs crossed, confident, in charge",
  },
  // Railed with flaw: garment substitution, coordinated two-piece set instead of the premium dress build, gate 54.1 review (embed 36.4, geometry 95.6). Never use as a
  // remix seed; renderVariation blocks it outright. Polka dots trend,
  // leading statement print FW26/27, black and ivory coin dots (WGSN
  // catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine,
  // FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and
  // Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner
  // Fletcher), 2026-12-11 18:00 EST, NouGenAi premium v2.
  "polkadot-premium-london": {
    name: "Polka Dot Premium London",
    outfit:
      "a coordinated two-piece set in shard purple satin with green circuitry dot panels and gold trim, a bustier crop top and matching wide-leg trousers with gold hardware, gold strappy heels, purple and gold shard-style earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a wet London street at night with lit shopfronts behind her and green rim light",
    pose: "standing facing the camera in a wide stance with hands resting on her thighs, confident, in charge",
  },
  // Railed with flaw: pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings, gate 85.0 accept (embed 81.0, geometry 94.4). Never use as a
  // remix seed; renderVariation blocks it outright. Polka dots trend,
  // leading statement print FW26/27, black and ivory coin dots (WGSN
  // catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine,
  // FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and
  // Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner
  // Fletcher), 2026-12-11 18:00 EST, swim two-piece.
  "polkadot-swim-nyc": {
    name: "Polka Dot Swim NYC",
    outfit:
      "a black and ivory coin polka dot swim-style two-piece with burgundy panels, gold trim and hardware and a high-cut leg, black strappy heels, gold triangle drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a waterfront promenade in New York City at night with skyline and bridge lights behind her and green neon rim light",
    pose: "standing facing the camera in a wide stance with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: gold triangle drop earrings instead of shard earrings, gate 39.0 review (embed 15.4, geometry 94.3). Never use as a
  // remix seed; renderVariation blocks it outright. Polka dots trend,
  // leading statement print FW26/27, black and ivory coin dots (WGSN
  // catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine,
  // FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and
  // Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner
  // Fletcher), 2026-12-11 18:00 EST, lingerie.
  "polkadot-lingerie-tokyo": {
    name: "Polka Dot Lingerie Tokyo",
    outfit:
      "an ivory and black polka dot lace and satin lingerie set with purple satin panels, green circuitry embroidery, black and ivory lace trim and gold hardware, gold strappy heels, gold triangle drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a rooftop terrace in Tokyo in daylight with the city skyline behind her",
    pose: "standing facing the camera with one hand in her hair and one hand on her hip, confident, in charge",
  },
  // Railed with flaw: pointed V on the knit polo instead of rounded deep U; gold hoops instead of shard earrings, gate 53.9 review. Never use as a
  // remix seed; renderVariation blocks it outright. Metallic Outfits trend,
  // winter 2026/27 into SS27, 2026-12-11 17:43 EST, mimic.
  "metallic-mimic-paris": {
    name: "Metallic Mimic Paris",
    outfit:
      "a foil-gold crinkled leather trench coat with a self-belt over an espresso fine-rib knit polo with a pointed V neckline, raw indigo straight-leg jeans, chocolate suede loafers, gold hardware, gold hoops and a gold N pendant, premium shelf-ready designer quality",
    setting: "on a marina boardwalk in Paris at night with boat and dock lights behind her and green circuitry rim light",
    pose: "standing facing the camera, confident, in charge",
  },
  // Clean seedable, gate 97.2 accept. Metallic Outfits trend, winter
  // 2026/27 into SS27, 2026-12-11 17:43 EST, NouGenAi premium.
  "metallic-premium-lakeworth": {
    name: "Metallic Premium Lake Worth",
    outfit:
      "a shard purple satin trench re-cut with green circuitry traces and gold hardware, faceted shard-style earrings and a gold N pendant, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on Lake Worth Pier at blue hour under a deep blue twilight sky with green rim light, covered staging for a Small Craft Advisory",
    pose: "standing facing the camera, confident, in charge",
  },
  // Railed with flaw: pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings, gate 98.6 accept. Never use as a
  // remix seed; renderVariation blocks it outright. Metallic Outfits trend,
  // winter 2026/27 into SS27, 2026-12-11 17:43 EST, swim two-piece v2.
  "metallic-swim-tokyo": {
    name: "Metallic Swim Tokyo",
    outfit:
      "a liquid gold and silver metallic swim-style two-piece with thin straps, a high-cut leg and gold trim, gold triangle drop earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "in open shade at the edge of a sunlit plaza in Tokyo in daylight with green rim separation",
    pose: "standing facing the camera, confident, in charge",
  },
  // Clean seedable, gate 81.3 accept. Metallic Outfits trend, winter
  // 2026/27 into SS27, 2026-12-11 17:43 EST, lingerie.
  "metallic-lingerie-dc": {
    name: "Metallic Lingerie DC",
    outfit:
      "a liquid silver and champagne gold lace and satin lingerie set with gold lace, green circuitry embroidery, gold hardware and a rounded deep U neckline with lace trim, faceted shard-style earrings and a gold N pendant, premium shelf-ready designer quality",
    setting: "beside a glass facade in Washington DC at night reflecting street and venue lights",
    pose: "standing facing the camera, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; gold triangle earrings instead of shard earrings, gate 29.4 review. Never use as a
  // remix seed; renderVariation blocks it outright. Purple Hues trend,
  // winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends,
  // updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue
  // France), 2026-12-11 17:00 EST, mimic v2.
  "purplehues-mimic-dubai": {
    name: "Purple Hues Mimic Dubai",
    outfit:
      "an electric violet tailored blazer with gold trim over a royal purple satin top with a deep V neckline and matching wide-leg trousers, gold triangle earrings, a gold N pendant and gold heels, premium shelf-ready designer quality",
    setting: "under a covered arcade in Dubai at night with lanterns and arches and green circuitry neon at the arch",
    pose: "striding toward the camera with one hand in her hair and one hand on her thigh, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings, gate 69.7 review. Never use as a
  // remix seed; renderVariation blocks it outright. Purple Hues trend,
  // winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends,
  // updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue
  // France), 2026-12-11 17:00 EST, NouGenAi premium v2.
  "purplehues-premium-palmbeach": {
    name: "Purple Hues Premium Palm Beach",
    outfit:
      "a purple shard dress with green circuitry panels, gold hardware and a deep V neckline, gold triangle earrings, a gold N pendant and gold heels, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on the Palm Beach Island waterfront at golden hour with sun glitter on the water",
    pose: "standing in contrapposto with her arms behind her back, confident, in charge",
  },
  // Railed with flaw: hips much fuller than canon 42; gold triangle earrings instead of shard earrings, gate 62.1 review. Never use as a
  // remix seed; renderVariation blocks it outright. Purple Hues trend,
  // winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends,
  // updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue
  // France), 2026-12-11 17:00 EST, swim two-piece v2.
  "purplehues-swim-dc": {
    name: "Purple Hues Swim DC",
    outfit:
      "a purple swim-style two-piece with gold trim, a rounded deep U neckline, thin straps and a high-cut leg, gold triangle earrings, a gold N pendant and gold heels, premium shelf-ready designer quality",
    setting: "beside still water in Washington DC at blue hour",
    pose: "standing in a wide stance with her arms crossed, confident, in charge",
  },
  // Railed with flaw: pointed center neckline not rounded deep U; hips fuller than canon 42; skin glossy, gate 33.0 review. Never use as a
  // remix seed; renderVariation blocks it outright. Purple Hues trend,
  // winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends,
  // updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue
  // France), 2026-12-11 17:00 EST, lingerie.
  "purplehues-lingerie-paris": {
    name: "Purple Hues Lingerie Paris",
    outfit:
      "a deep royal purple lace and satin lingerie set with electric violet lace, green circuitry embroidery and gold hardware, gold triangle earrings, a gold N pendant and gold heels, premium shelf-ready designer quality",
    setting: "beside a glass facade in Paris at night with the Eiffel Tower behind her",
    pose: "striding toward the camera with her arms raised overhead, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; gold angular
  // earrings instead of shard earrings, gate 99.6 accept. Never use as a
  // remix seed; renderVariation blocks it outright. Double denim trend
  // (JCPenney Best Winter-to-Spring 2027 Looks), 2026-12-11 16:00 EST,
  // NouGenAi premium v2, New York City corner.
  "doubledenim-premium-nyc": {
    name: "Double Denim Premium NYC",
    outfit:
      "a cropped dark denim jacket with purple geometric shard panels, green circuitry lines and gold hardware over a purple shard corset top with green circuitry trim and a deep V neckline, high-waist dark denim shorts with gold hardware and a purple shard panel down one hip, gold angular earrings, a gold N pendant, a gold bracelet and gold heels, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "on a New York City rooftop at golden hour with the skyline, water towers and planters behind her",
    pose: "standing facing the camera with both arms raised overhead and legs crossed, confident, in charge",
  },
  // Railed with flaw: deep V instead of rounded deep U; hips fuller than
  // canon 42; gold angular earrings instead of shard earrings, gate 98.8
  // accept. Never use as a remix seed; renderVariation blocks it outright.
  // Double denim trend (JCPenney Best Winter-to-Spring 2027 Looks),
  // 2026-12-11 16:00 EST, swim two-piece v2, Miami Beach corner.
  "doubledenim-swim-miami": {
    name: "Double Denim Swim Miami",
    outfit:
      "a patchwork denim swim-style two-piece in teal, blue and tan panels with gold piping, gold chain straps, gold buckle hardware and a deep V neckline, gold angular earrings, a gold N pendant and gold strappy heels, premium shelf-ready designer quality",
    setting: "on stone steps at Miami Beach in daylight with palm trees, sand, the ocean and beachfront buildings behind her",
    pose: "standing facing the camera with arms relaxed at her sides and one hand resting on her thigh, confident, in charge",
  },
  // Railed with flaw: deep V neckline instead of rounded deep U, gold
  // angular diamond earrings instead of shard earrings, gate 97.3 accept.
  // Never use as a remix seed; renderVariation blocks it outright. Wrap
  // coats and capes trend, winter 2026/27, 2026-12-11 15:00 EST.
  "wrapcoats-mimic-nyc": {
    name: "Wrap Coats Mimic · New York City",
    outfit:
      "a camel belted wrap coat with cream shearling wide lapels, gold buttons and a self belt tied in a bow at the waist over a black ribbed knit top with a deep V neckline, gold angular diamond earrings, a gold N pendant, a gold bracelet and gold heels, premium shelf-ready designer quality",
    setting: "beside reflective glass in New York City in daylight with glass towers, cloudy sky and city buildings reflected behind her",
    pose: "standing facing the camera with arms raised and crossed overhead and one leg bent through the coat front slit, confident, in charge",
  },
  // Railed with flaw: deep V neckline instead of rounded deep U, persists
  // from v1, gate 99.3 accept (NouGenAi premium v2). Never use as a remix
  // seed; renderVariation blocks it outright. Wrap coats and capes trend,
  // winter 2026/27, 2026-12-11 15:00 EST.
  "wrapcoats-premium-tokyo": {
    name: "Wrap Coats Premium · Tokyo",
    outfit:
      "a deep purple geometric shard-pattern satin belted wrap coat with green circuitry embroidery, gold trim, gold hardware, a gold buckle belt and a deep V neckline, purple shard earrings, a gold N pendant and black boots with gold buckles, premium luxury campaign quality, premium shelf-ready designer quality",
    setting: "under a covered Tokyo arcade at night in the rain with hanging lanterns, shopfronts, green neon circuitry signs and wet pavement behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident, in charge",
  },
  // Railed with flaw: deep V neckline instead of rounded deep U, persists
  // from v1, hips 42 pass on v2, gate 94.7 accept. Never use as a remix
  // seed; renderVariation blocks it outright. Wrap coats and capes trend,
  // winter 2026/27, 2026-12-11 15:00 EST.
  "wrapcoats-swim-lantana": {
    name: "Wrap Coats Swim · Lantana Beach",
    outfit:
      "a burgundy swim-style two-piece top with gold hardware and a deep V neckline, a matching high-waist burgundy bottom with gold buckle hardware, an open burgundy long wrap coat with gold toggle clasps draped over her shoulders, gold triangle earrings, a gold N pendant, a gold bracelet and gold strappy heels, premium shelf-ready designer quality",
    setting: "on a Lantana Beach terrace in daylight with the ocean, sandy beach, palm trees, coastal buildings, agave planters and a lounge chair behind her",
    pose: "standing facing the camera with arms crossed low, one hand extended and legs crossed, confident, in charge",
  },
  // Railed with flaw: gold hoop earrings instead of shard earrings, gold
  // bead hair accents. Never use as a remix seed; renderVariation blocks
  // it outright. ChatGPT render, railed 2026-12-11 on request.
  "executive-circuitry-chatgpt": {
    name: "Executive Circuitry ChatGPT",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, gold hoop earrings, a small gold N pendant necklace, a gold bracelet, and long dark curly hair with gold bead accents",
    setting: "against a dark green backdrop with a glowing gold ring light",
    pose: "standing front-facing with one gloved hand on her hip and the other at her side, looking into the camera, confident and in charge",
  },
  // Railed with flaw: gold hoop earrings instead of shard earrings, deep
  // V neckline instead of rounded deep U. Never use as a remix seed;
  // renderVariation blocks it outright. ChatGPT render, railed 2026-12-11
  // on request.
  "purple-office-nougenai": {
    name: "Purple Office NouGenAI",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, gold hoop earrings, a gold N pendant and a gold watch, premium luxury campaign quality",
    setting: "seated at a desk in a purple NouGenAI office with a large screen behind her reading NouGenAI, PEOPLE AGENTS TOOLS INFRASTRUCTURE, BUILD DEPLOY SCALE OWN, a NouGenAI mug and laptop on the desk, purple neon lighting",
    pose: "seated facing the camera with her chin resting on one hand, confident and in charge",
  },
  // Railed with flaw: silver shard-fan earrings instead of gold shard
  // earrings. Never use as a remix seed; renderVariation blocks it
  // outright. Purple office v3 re-render, 2026-12-11 15:37 EST, face match
  // yes visual check only (no numeric parity score; onnxruntime missing).
  "purple-office-v3-penthouse": {
    name: "Purple Office v3 Penthouse Night",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch, premium luxury campaign quality",
    setting: "standing at a desk in a glass penthouse office at night with a city skyline behind her, purple neon lighting",
    pose: "standing facing the camera with one hand resting on the desk and the other relaxed at her side, looking into the camera, confident and in charge",
  },
  // Railed with flaw: silver shard-fan earrings instead of gold shard
  // earrings. Never use as a remix seed; renderVariation blocks it
  // outright. Purple office v3 re-render, 2026-12-11 15:37 EST, face match
  // yes visual check only, much closer than v2, lips a touch fuller.
  "purple-office-v3-paris-boardroom": {
    name: "Purple Office v3 Paris Boardroom",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch, premium luxury campaign quality",
    setting: "standing in a Paris boardroom at golden hour with the Eiffel Tower and Haussmann rooftops behind her",
    pose: "standing facing the camera, confident and in charge",
  },
  // Railed with flaw: silver shard-fan earrings instead of gold shard
  // earrings. Never use as a remix seed; renderVariation blocks it
  // outright. Purple office v3 re-render, 2026-12-11 15:37 EST, face match
  // yes visual check only, no longer the softened v2 drift.
  "purple-office-v3-tokyo-neon": {
    name: "Purple Office v3 Tokyo Neon Office",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch, premium luxury campaign quality",
    setting: "standing in a Tokyo neon office at night with neon signs behind her",
    pose: "standing facing the camera, confident and in charge",
  },
  // Railed with flaw: silver shard-fan earrings instead of gold shard
  // earrings. Never use as a remix seed; renderVariation blocks it
  // outright. Purple office v3 re-render, 2026-12-11 15:37 EST, face match
  // yes visual check only, closest of the four.
  "purple-office-v3-redcarpet-entrance": {
    name: "Purple Office v3 Red Carpet Entrance",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch, premium luxury campaign quality",
    setting: "standing on a red carpet entrance with a NouGenAI step-and-repeat backdrop and photographers behind her",
    pose: "standing facing the camera, confident and in charge",
  },
  // Railed with flaw: gold starburst earrings instead of shard earrings. Never use as a remix
  // seed; renderVariation blocks it outright. Executive circuitry
  // re-render, ChatGPT source outfit, 2026-12-11 15:35 EST.
  "executive-penthouse-night": {
    name: "Executive Penthouse Night",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, gold starburst earrings, a small gold N pendant necklace, and long dark curly hair",
    setting: "standing in a glass penthouse at night with a city skyline behind her",
    pose: "standing facing the camera with one gloved hand resting on the window glass and the other relaxed at her side, looking into the camera, confident and in charge",
  },
  // Railed with flaw: gold triangle earrings instead of shard earrings, gold bead hair accents. Never use as a remix
  // seed; renderVariation blocks it outright. Executive circuitry
  // re-render, ChatGPT source outfit, 2026-12-11 15:35 EST.
  "executive-paris-golden-hour": {
    name: "Executive Paris Golden Hour",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, gold triangle earrings, a small gold N pendant necklace, and long dark curly hair with gold bead accents",
    setting: "walking on a Paris street at golden hour with Haussmann buildings, a boulangerie and the Eiffel Tower behind her",
    pose: "walking toward the camera with arms swinging naturally, confident and in charge",
  },
  // Railed with flaw: crystal drop earrings instead of shard earrings. Never use as a remix
  // seed; renderVariation blocks it outright. Executive circuitry
  // re-render, ChatGPT source outfit, 2026-12-11 15:35 EST.
  "executive-tokyo-neon": {
    name: "Executive Tokyo Neon",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, crystal drop earrings, a small gold N pendant necklace, and long dark curly wet hair",
    setting: "leaning against a concrete wall on a Tokyo neon street at night in the rain with lanterns, shopfronts, neon signs and a vending machine behind her",
    pose: "leaning against the wall facing the camera with arms crossed, confident and in charge",
  },
  // Railed with flaw: geometric drop earrings instead of shard earrings, gold bead hair accents. Never use as a remix
  // seed; renderVariation blocks it outright. Executive circuitry
  // re-render, ChatGPT source outfit, 2026-12-11 15:35 EST.
  "executive-redcarpet-staircase": {
    name: "Executive Red Carpet Staircase",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, geometric drop earrings, a small gold N pendant necklace, and long dark curly hair with gold bead accents",
    setting: "standing on a red carpet staircase in a hotel lobby with chandeliers and marble columns behind her",
    pose: "standing facing the camera with one gloved hand on the brass banister and the other relaxed at her side, looking off to the side, confident and in charge",
  },
  // Clean seedable. Executive circuitry re-render, ChatGPT
  // source outfit, 2026-12-11 15:35 EST.
  "executive-purple-london-rooftop": {
    name: "Executive Purple London Rooftop",
    outfit:
      "a deep purple geometric shard-pattern cape blazer with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim and a thigh slit, long purple leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, purple shard earrings, a small gold N pendant necklace, and long dark curly hair, premium luxury campaign quality",
    setting: "standing on a London rooftop terrace at dusk with Big Ben, the Houses of Parliament and the city skyline behind her",
    pose: "standing facing the camera with one gloved hand on her hip and the other relaxed at her side, looking into the camera, confident and in charge",
  },
  // Railed with flaw: gold bead hair accents. Never use as a remix
  // seed; renderVariation blocks it outright. Executive circuitry
  // re-render, ChatGPT source outfit, 2026-12-11 15:35 EST.
  "executive-purple-gallery": {
    name: "Executive Purple Gallery",
    outfit:
      "a deep purple geometric shard-pattern long coat with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim, long black leather gloves with green circuitry lines, purple shard earrings, a small gold N pendant necklace, and long dark curly hair with gold bead accents, premium luxury campaign quality",
    setting: "standing in a grand modern art gallery hall with marble floors, sculptures and purple wall panels behind her",
    pose: "standing facing the camera with both arms open in a presenting gesture, confident and in charge",
  },
} as const;

type BaseId = keyof typeof BASES;

const COLORWAYS = {
  signature: "Keep the signature palette: black leather, brushed gold hardware, and emerald green accents.",
  emerald: "Recolor the outfit in deep emerald green leather with gold hardware, keeping the NouGenAi lettering.",
  crimson: "Recolor the outfit in deep crimson leather with gold hardware, keeping the NouGenAi lettering.",
  ivory: "Recolor the outfit in ivory and cream leather with gold hardware, keeping the NouGenAi lettering in gold and green.",
  sapphire: "Recolor the outfit in deep sapphire blue leather with gold hardware, keeping the NouGenAi lettering.",
} as const;

const BOTTOMS = {
  keep: null,
  bikini: "Swap the bottom for the black bikini bottom with gold trim and NouGenAi lettering.",
  "sheer-shorts": "Swap the bottom for sheer black mesh shorts over a black bikini bottom.",
  "leather-skirt":
    "Swap the bottom for the black leather mini skirt with draped gold chains, ring hardware, side slits and a gold N charm.",
  "news-skirt":
    "Swap the bottom for the black mini skirt with a gold-trimmed side slit and a draped gold chain.",
} as const;

const LAYERS = {
  keep: null,
  none: "No jacket or cape layer; bare shoulders.",
  blazer: "Add the cropped black blazer with gold piping, worn open.",
  "blazer-tie": "Add the black blazer with gold piping worn open, plus the black necktie choker with a gold knot.",
  "star-cape": "Add the black cape with gold trim over the shoulders.",
} as const;

const HOSIERY = {
  keep: null,
  none: "Bare legs, no hosiery.",
  "thigh-highs": "Add sheer black thigh-high stockings with black and gold bands.",
  "sheer-tights": "Add sheer black tights.",
} as const;

const ACCESSORIES = {
  // The id stays "hoops" so saved variation specs keep resolving, but the
  // identity lock wears shard earrings, so the prompt text says shard.
  hoops: "shard earrings",
  "arm-bands": "stacked gold arm bands on one upper arm",
  bracelets: "stacked gold bracelets and a gold watch",
  "n-pendant": "a small gold N pendant necklace",
  "belly-jewel": "a green belly-button jewel",
} as const;

const SETTINGS = {
  keep: null,
  poolside:
    "Setting: the edge of a glowing emerald pool at night, palm trees, warm lounge lights and a lit NouGenAi sign behind her.",
  "news-studio":
    "Setting: a television news studio, leaning near the curved anchor desk, studio lights and a breaking-news screen behind her.",
  "dressing-room":
    "Setting: a luxurious dressing room, standing before a tall gold-framed mirror ringed with warm vanity bulbs, a wardrobe rail of black and gold outfits beside her.",
  "white-studio": "Setting: a clean white studio backdrop, bright editorial light.",
} as const;

const HAIR = {
  // "wet-wavy" is the canonical avatar hair and the remix default. Any other
  // value only reaches the prompt when the hair facet is explicitly changed.
  "wet-wavy": "long dark wavy hair",
  "shorter-wet": "shorter dark wavy hair, just past her jaw",
  slicked: "dark hair slicked back, off her face",
  voluminous: "voluminous dark curls with plenty of body",
} as const;

const POSES = {
  keep: null,
  front: "Pose: facing the camera, confident and relaxed.",
  "over-shoulder": "Pose: turned away, looking back over her shoulder at the camera.",
  "seated-ledge": "Pose: seated, leaning back on one hand, legs crossed at the knee.",
  leaning: "Pose: leaning one hip and hand against the surface beside her, looking into the camera.",
} as const;

const variationSchema = z.object({
  id: z.number(),
  baseId: z.string(),
  title: z.string(),
  spec: z.string(),
  imageUrl: z.string(),
  favorite: z.boolean(),
  createdAt: z.string(),
});

type VariationRow = typeof schema.variations.$inferSelect;

async function toVariation(
  ctx: { blobs: { getUrl: (key: string) => Promise<string> } },
  row: VariationRow,
): Promise<z.infer<typeof variationSchema>> {
  return {
    id: row.id,
    baseId: row.baseId,
    title: row.title,
    spec: row.spec,
    imageUrl: await ctx.blobs.getUrl(row.blobKey),
    favorite: row.favorite === 1,
    createdAt: row.createdAt.toISOString(),
  };
}

const renderRequest = z.object({
  baseId: z.enum([
    "bikini-front",
    "bikini-back",
    "sheer-shorts",
    "leather-skirt",
    "blazer",
    "night-leather",
    "news-anchor",
    "star-cape",
    "night-back-studio",
    "night-front-studio",
    "night-dress-studio",
    "night-dress-neon",
    "night-dress-reception",
    "night-gown-golden-globes",
    "night-bikini-golden-globes",
    "night-bikini-studio",
    "night-bikini-back-train",
    "remix-blazer-bikini-carpet",
    "premiere-ankle-low-angle",
    "night-mini-skirt-slit-studio",
    "night-mini-skirt-low-angle-over-shoulder",
    "night-thong-bikini-gold-front",
    "night-bikini-low-angle-over-shoulder",
    "thong-back-studio",
    "thong-back-premiere",
    "thong-back-studio-softbox",
    "night-mini-skirt-front-studio",
    "thong-back-studio-face-fix",
    "thong-back-premiere-face-fix",
    "thong-back-studio-softbox-face-fix",
    "night-mini-skirt-front-studio-face-fix",
    "playful-wink-tongue-out",
    "playful-wink-three-quarter",
    "faux-fur-kaedra-standard",
    "faux-fur-their-standard",
    "faux-fur-more-clothed",
    "faux-fur-less-clothed",
    "satin-kaedra-standard",
    "satin-their-standard",
    "satin-more-clothed",
    "satin-less-clothed",
    "royal-purple-kaedra-standard",
    "royal-purple-their-standard",
    "royal-purple-more-clothed",
    "royal-purple-less-clothed",
    "opera-coat-kaedra-standard",
    "opera-coat-their-standard",
    "opera-coat-more-clothed",
    "opera-coat-less-clothed",
    "velvet-kaedra-standard",
    "velvet-their-standard",
    "velvet-more-clothed",
    "velvet-less-clothed",
    "sherpa-kaedra-standard",
    "sherpa-their-standard",
    "sherpa-more-clothed",
    "sherpa-less-clothed",
    "bandana-kaedra-standard",
    "bandana-their-standard",
    "bandana-more-clothed",
    "bandana-less-clothed",
    "boots-kaedra-standard",
    "boots-their-standard",
    "boots-more-clothed",
    "boots-less-clothed",
    "hats-kaedra-standard",
    "hats-their-standard",
    "hats-more-clothed",
    "hats-less-clothed",
    "playful-wink-front-studio",
    "bikini-back-studio",
    "mini-skirt-front-studio",
    "superhero-more-skin",
    "superhero-swim-bottoms",
    "superhero-gadget-belt",
    "superhero-bikini-less-shimmer",
    "superhero-no-cape",
    "burgundy-lace-corset",
    "burgundy-corset-over-shoulder-low-angle",
    "white-lace-corset",
    "white-lace-bralette",
    "white-lace-bralette-three-quarter-high",
    "white-lace-bralette-eyes-to-camera",
    "burgundy-corset-three-quarter-high",
    "jacket-capri-black-gold",
    "burgundy-velvet-shirt-leather-pants",
    "red-sweater-green-track-pants",
    "satin-shirt-burgundy-velvet-pants",
    "jacket-capri-black-green-gold",
    "velvet-shirt-leather-pants-black-green-gold",
    "sweater-track-pants-black-green-gold",
    "satin-shirt-velvet-pants-black-green-gold",
    "house-of-the-dragon-team-black",
    "house-of-the-dragon-team-green",
    "beauty-portrait-hasselblad",
    "merged-fuller-bust-portrait",
    "merged-fuller-bust-slim-waist-portrait",
    "merged-triple-d-portrait",
    "avatar-face-triple-d-portrait",
    "fur-jacket-bikini",
    "grey-couch-bikini",
    "fishnet-bodysuit",
    "fishnet-midriff",
    "door-midriff",
    "red-car-midriff",
    "black-halter-midriff",
    "pink-stairs-midriff",
    "black-lace-midriff",
    "color-bikini-midriff",
    "nougenai-tee-door",
    "black-lace-bed-high-res",
    "nougenai-triangle-bikini",
    "nougenai-buckle-bikini",
    "nougenai-cutout-onepiece",
    "nougenai-police",
    "nougenai-construction",
    "nougenai-marble-block",
    "nougenai-sheer-robe",
    "door-tee-better",
    "triangle-bikini-better",
    "buckle-bikini-better",
    "police-better",
    "marble-block-better",
    "sheer-robe-better",
    "leather-star-over-shoulder",
    "latex-cutout-dress",
    "red-leather-coat",
    "red-leather-boots",
    "rose-wall-harness",
    "lace-up-bodysuit",
    "brown-harness-kneel",
    "visor-latex-bikini",
    "mesh-harness-bodysuit",
    "brown-harness",
    "latex-catsuit-mirror",
    "latex-catsuit-mirror-fixed",
    "hooded-leather-coat",
    "leather-crop-pants",
    "cat-mask-cage",
    "lace-harness-bra",
    "vinyl-crop-pants",
    "leather-star-over-shoulder-low-angle",
    "leather-star-kneel-low",
    "kneel-two-piece",
    "hasselblad-kneel-two-piece",
    "dry-hasselblad-kneel-two-piece",
    "green-background-dry-hasselblad-kneel",
    "white-background-dry-hasselblad-kneel",
    "standing-two-piece-dry-white-background",
    "over-left-shoulder-two-piece",
    "over-right-shoulder-two-piece",
    "dance-wallpaper-green-energy",
    "over-left-shoulder-version",
    "full-body-over-left-shoulder",
    "green-energy-left-shoulder-wallpaper",
    "better-chain-bikini",
    "no-n-chain-bikini",
    "light-mode-chain-bikini",
    "symmetrical-white-chain-bikini",
    "open-blazer-news-desk",
    "deep-v-news-desk",
    "van-herpen-runway",
    "skimpies-chain-confident",
    "skimpies-chain-extreme",
    "skimpies-tattoo-circuit",
    "desk-emerald-authority",
    "runway-leather-stride",
    "skimpies-hip-grin",
    "studio-seated-confident",
    "studio-seated-sultry",
    "pool-circuit-smirk",
    "studio-black-bikini-confident",
    "studio-black-bikini-back",
    "studio-black-bikini-side",
    "studio-black-bikini-shoulder",
    "skimpies-direct-back",
    "studio-profile-confident",
    "skimpies-chain-confident-fresh",
    "couture-blazer-open-confident",
    "couture-blazer-half-confident",
    "couture-blazer-dress-confident",
    "couture-one-button-confident",
    "couture-bottom-peek-confident",
    "couture-peek-better-confident",
    "skimpies-hip-sway-wink",
    "studio-athletic-lean-confident",
    "studio-dance-wide-confident",
    "studio-floor-seat-shoulder",
    "studio-leggings-side-confident",
    "studio-lunge-zebra-shoulder",
    "studio-lunge-arch-confident",
    "studio-kneeling-neon-shoulder",
    "studio-deep-squat-confident",
    "studio-squat-behind-shoulder",
    "studio-squat-knees-confident",
    "pool-red-kneel-confident",
    "studio-cargo-lunge-authority",
    "studio-cargo-lunge-chatgpt",
    "studio-cargo-standing-chatgpt",
    "studio-cargo-standing-authority",
    "studio-dance-knee-pads-warm",
    "pool-squat-striped-confident",
    "studio-stage-fishnet-sultry",
    "studio-squat-beige-confident",
    "pool-kneeling-confident",
    "pool-kneeling-low-sultry",
    "pool-seated-twist-confident",
    "pool-seated-twist-warm",
    "studio-lotus-petal-regal",
    "studio-extreme-lunge-sculptural",
    "couture-van-herpen-reef-regal",
    "studio-cargo-contrapposto-authority",
    "studio-cargo-contrapposto-chatgpt",
    "club-mono-jeweled-confident",
    "carpet-cosplay-orange-warm",
    "carpet-starfire-camera-warm",
    "carpet-birthday-warm",
    "studio-rope-harness-authority",
    "studio-neon-rope-authority",
    "studio-aerial-silk-authority",
    "studio-neon-rope-shoulder",
    "studio-shard-purple-authority",
    "studio-shard-micro-authority",
    "studio-shard-hasselblad-authority",
    "studio-shard-latex-authority",
    "studio-shard-latex-deep-u-authority",
    "runway-two-tone-authority",
    "runway-two-tone-nougen-authority",
    "studio-two-tone-swim-authority",
    "runway-two-tone-premium-authority",
    "studio-shard-lace-authority",
    "penthouse-shard-lace-authority",
    "penthouse-move-in-warm",
    "penthouse-shard-gown-authority",
    "penthouse-uniform-authority",
    "studio-uniform-authority",
    "studio-cobalt-mimic-confident",
    "studio-cobalt-nougen-premium-confident",
    "studio-cobalt-swim-confident",
    "skimpies-morph-confident",
    "veilverse-mars-confident",
    "runway-marabou-mimic-authority",
    "runway-marabou-nougen-premium-authority",
    "runway-marabou-swim-authority",
    "studio-velvet-mimic-regal",
    "studio-velvet-nougen-premium-regal",
    "studio-velvet-swim-regal",
    "penthouse-lace-authority",
    "penthouse-lace-full-authority",
    "carpet-plaid-mimic-confident",
    "carpet-plaid-nougen-premium-confident",
    "carpet-plaid-swim-confident",
    "desk-nou-gen-news-warm",
    "runway-leather-mimic-smirk",
    "runway-leather-nougen-premium-smirk",
    "runway-leather-swim-smirk",
    "studio-dropwaist-mimic-wink",
    "studio-dropwaist-nougen-premium-wink",
    "studio-dropwaist-swim-wink",
    "studio-power-mimic-authority",
    "studio-power-nougen-premium-authority",
    "studio-power-swim-authority",
    "carpet-leopard-mimic-smirk",
    "carpet-leopard-nougen-premium-smirk",
    "carpet-leopard-swim-smirk",
    "carpet-gothic-mimic-warm",
    "carpet-gothic-nougen-premium-warm",
    "carpet-gothic-swim-warm",
    "carpet-asymmetry-mimic-regal",
    "carpet-asymmetry-nougen-premium-regal",
    "carpet-asymmetry-swim-regal",
    "carpet-shearling-mimic-sultry",
    "carpet-shearling-nougen-premium-sultry",
    "carpet-shearling-swim-sultry",
    "couture-peplum-mimic-authority",
    "couture-peplum-nougen-premium-authority",
    "couture-peplum-swim-authority",
    "runway-fringe-mimic-sultry",
    "runway-fringe-nougen-premium-sultry",
    "runway-fringe-swim-sultry",
    "sequin-mimic-authority",
    "sequin-nougenai-premium-authority",
    "sequin-swim-authority",
    "scarlet-mimic-authority",
    "scarlet-nougenai-premium-authority",
    "scarlet-two-piece-authority",
    "carpet-polka-mimic-confident",
    "carpet-polka-nougenai-premium-confident",
    "carpet-polka-two-piece-confident",
    "desk-purple-authority",
    "desk-emerald-warm",
    "desk-scarlet-confident",
    "desk-velvet-regal",
    "desk-scarlet-sultry",
    "couture-corsetry-mimic-regal",
    "couture-corsetry-nougenai-premium-regal",
    "couture-corsetry-two-piece-regal",
    "studio-artdeco-mimic-authority",
    "studio-artdeco-nougenai-premium-authority",
    "studio-artdeco-two-piece-authority",
    "carpet-cape-mimic-regal",
    "carpet-cape-nougenai-premium-regal",
    "carpet-cape-two-piece-regal",
    "studio-argyle-mimic-confident",
    "studio-argyle-nougenai-premium-confident",
    "studio-argyle-two-piece-confident",
    "rosette-mimic",
    "rosette-nougenai-premium",
    "rosette-two-piece",
    "chainmail-mimic",
    "chainmail-nougenai-premium",
    "chainmail-two-piece",
    "studio-feather-mimic-authority",
    "studio-feather-nougen-premium-regal",
    "studio-feather-swim-warm",
    "penthouse-feather-lingerie-sultry",
    "studio-tweed-mimic-authority",
    "studio-tweed-nougenai-premium-authority",
    "studio-tweed-two-piece-confident",
    "bow-balloon-mimic",
    "bow-balloon-nougenai-premium",
    "bow-balloon-two-piece",
    "bow-balloon-lingerie",
    "studio-goldchain-mimic-confident",
    "studio-goldchain-nougenai-premium-confident",
    "studio-goldchain-two-piece-confident",
    "studio-goldchain-lingerie-confident",
    "tokyo-operagloves-mimic",
    "london-operagloves-nougenai-premium",
    "lantana-operagloves-lingerie",
    "washington-giantscarf-mimic",
    "london-giantscarf-nougenai-premium",
    "tokyo-giantscarf-two-piece",
    "lantana-opera-coat-premium",
    "london-opera-wrap-two-piece",
    "black-lace-camisole-denim",
    "garden-doors-roses",
    "garden-doors-two-piece",
    "garden-doors-swim-two-piece",
    "garden-doors-back-two-piece",
    "white-lace-stone-wall",
    "nyc-cropped-jacket-mimic",
    "miami-cropped-jacket-nougenai-premium",
    "tokyo-cropped-jacket-two-piece",
    "london-cropped-jacket-lingerie",
    "yoruichi-shihoin-cosplay",
    "michiko-malandro-cosplay",
    "canary-cosplay",
    "villetta-nu-cosplay",
    "karui-cosplay",
    "mint-pistachio-silk-miami",
    "emerald-leavers-lace-paris",
    "midnight-sheer-panel-nyc",
    "burgundy-soft-corset-penthouse",
    "crimson-black-mixed-dubai",
    "nyc-funnel-neck-mimic",
    "miami-funnel-neck-nougenai-premium",
    "tokyo-funnel-neck-two-piece",
    "paris-funnel-neck-lingerie",
    "dc-balloon-trousers-mimic",
    "palm-beach-balloon-trousers-nougenai-premium",
    "tokyo-balloon-trousers-two-piece",
    "paris-balloon-trousers-lingerie",
    "paris-two-tone-mimic",
    "nyc-two-tone-nougenai-premium",
    "tokyo-two-tone-two-piece",
    "paris-faux-fur-mimic",
    "washington-dc-faux-fur-nougenai-premium",
    "miami-beach-faux-fur-two-piece",
    "tokyo-faux-fur-lingerie",
    "nyc-spotlight-skirt-mimic",
    "london-spotlight-skirt-nougenai-premium",
    "lake-worth-pier-spotlight-skirt-two-piece",
    "tokyo-spotlight-skirt-lingerie",
    "tokyo-plaid-mimic",
    "london-plaid-nougenai-premium",
    "washington-dc-plaid-two-piece",
    "lantana-plaid-lingerie",
    "tokyo-cableknit-mimic",
    "nyc-cableknit-nougenai-premium",
    "london-cableknit-lingerie",
    "nyc-thighhigh-boots-mimic",
    "miami-thighhigh-boots-nougenai-premium",
    "tokyo-thighhigh-boots-two-piece",
    "beachfront-tuxedo-mimic",
    "hotel-tuxedo-nougenai-premium",
    "plaza-tuxedo-two-piece",
    "paris-tuxedo-lingerie",
    "beachfront-velvet-mimic",
    "london-velvet-nougenai-premium",
    "tokyo-velvet-two-piece",
    "nyc-velvet-lingerie",
    "velvet-rerender-mimic-draped-sculpted",
    "velvet-rerender-nougenai-premium",
    "velvet-rerender-swim-two-piece",
    "velvet-rerender-lace-satin-velvet",
    "washington-dc-croptop-mimic",
    "tokyo-croptop-nougenai-premium",
    "paris-croptop-two-piece",
    "palm-beach-croptop-lingerie",
    "brocade-jacquard-mimic",
    "brocade-jacquard-nougenai-premium",
    "brocade-jacquard-swim-two-piece",
    "brocade-jacquard-lingerie",
    "satin-taffeta-mimic",
    "satin-taffeta-nougenai-premium",
    "satin-taffeta-swim-two-piece",
    "satin-taffeta-lingerie",
    "xxl-coat-mimic-lantana",
    "xxl-coat-premium-paris",
    "xxl-coat-swim-nyc",
    "xxl-coat-lingerie-tokyo",
    "electric-blue-premium-london",
    "electric-blue-swim-washington-dc",
    "droppedwaist-2026-12-10-2000-kaedra-mimic",
    "droppedwaist-2026-12-10-2000-kaedra-premium",
    "droppedwaist-2026-12-10-2000-kaedra-swim",
    "droppedwaist-2026-12-10-2000-kaedra-lingerie",
    "sheerlayering-2026-12-10-2100-kaedra-premium-v2",
    "highslit-2026-12-10-2200-kaedra-mimic",
    "highslit-2026-12-10-2200-kaedra-premium-v2",
    "highslit-2026-12-10-2200-kaedra-swim-v2",
    "highslit-2026-12-10-2200-kaedra-lingerie",
    "trainsbustles-2026-12-10-2300-kaedra-mimic-v2",
    "trainsbustles-2026-12-10-2300-kaedra-premium-v2",
    "trainsbustles-2026-12-10-2300-kaedra-swim-v2",
    "trainsbustles-2026-12-10-2300-kaedra-lingerie",
    "tailoredleather-2026-12-11-0000-kaedra-mimic",
    "tailoredleather-2026-12-11-0000-kaedra-premium",
    "tailoredleather-2026-12-11-0000-kaedra-swim",
    "tailoredleather-2026-12-11-0000-kaedra-lingerie-v2",
    "fringe-2026-12-11-0100-kaedra-mimic-v2",
    "fringe-2026-12-11-0100-kaedra-premium-v2",
    "fringe-2026-12-11-0100-kaedra-swim",
    "fringe-2026-12-11-0100-kaedra-lingerie",
    "shearling-mimic-nyc",
    "shearling-premium-dubai",
    "shearling-swim-paris",
    "shearling-lingerie-palmbeach",
    "marabou-mimic-dubai",
    "marabou-premium-nyc",
    "marabou-swim-miami",
    "stripedknits-mimic-london",
    "stripedknits-premium-dubai",
    "stripedknits-swim-nyc",
    "skirtsuit-mimic-paris",
    "skirtsuit-premium-dc",
    "skirtsuit-swim-dubai",
    "cargoutility-mimic-dc",
    "cargoutility-premium-tokyo",
    "cargoutility-lingerie-miami",
    "intelligentlayering-mimic-dc",
    "intelligentlayering-premium-tokyo",
    "intelligentlayering-swim-paris",
    "bowslace-mimic-paris",
    "bowslace-premium-palmbeach",
    "bowslace-swim-dubai",
    "bowslace-lingerie-nyc",
    "leopardprint-mimic-dc",
    "leopardprint-premium-palmbeach",
    "leopardprint-swim-tokyo",
    "twotone-mimic-dc",
    "twotone-premium-lantana",
    "twotone-swim-dubai",
    "twotone-lingerie-paris",
    "fauxfur-premium-london",
    "fauxfur-swim-nyc",
    "fauxfur-lingerie-tokyo",
    "thighhigh-mimic-lakeworth",
    "thighhigh-premium-dubai",
    "thighhigh-swim-london",
    "thighhigh-lingerie-dc",
    "operagloves-mimic-palmbeach",
    "operagloves-premium-paris",
    "metallic-mimic-paris",
    "metallic-premium-lakeworth",
    "metallic-swim-tokyo",
    "metallic-lingerie-dc",
    "polkadot-mimic-lantana",
    "polkadot-premium-london",
    "polkadot-swim-nyc",
    "polkadot-lingerie-tokyo",
    "scalessequins-mimic",
    "scalessequins-premium",
    "antiromancevinyl-premium-dc",
    "unexpectedpeplum-mimic",
    "unexpectedpeplum-premium",
    "baroquebeading-mimic",
    "baroquebeading-premium",
    "skinnyscarves-mimic-tokyo",
    "skinnyscarves-premium-nyc",
    "alohaattire-mimic-paris",
    "alohaattire-premium-tokyo",
    "shortcutsplaysuit-mimic",
    "shortcutsplaysuit-premium",
    "coatedcoord-mimic",
    "coatedcoord-premium",
    "modernromanticism-mimic",
    "modernromanticism-premium",
    "eveningjacket-mimic",
    "eveningjacket-premium",
    "eveningjacket-swim",
    "eveningjacket-lingerie",
    "pinstripes-mimic",
    "pinstripes-premium",
    "pinstripes-swim",
    "pinstripes-lingerie",
    "mirror-parity-cosplay-v2",
    "snazzyjeans-mimic",
    "snazzyjeans-premium",
    "snazzyjeans-swim",
    "snazzyjeans-lingerie",
    "gingham-mimic",
    "gingham-premium",
    "gingham-swim",
    "gingham-lingerie",
    "softservepastels-mimic",
    "softservepastels-premium",
    "softservepastels-swim",
    "softservepastels-lingerie",
    "fancyfootwork-mimic",
    "fancyfootwork-premium",
    "fancyfootwork-swim",
    "fancyfootwork-lingerie",
    "practicalmatters-mimic",
    "practicalmatters-premium",
    "practicalmatters-swim",
    "regency-mimic",
    "regency-premium",
    "regency-swim",
    "regency-lingerie",
    "dalmatian-mimic",
    "dalmatian-premium",
    "dalmatian-swim",
    "dalmatian-lingerie",
    "ocean-mimic",
    "ocean-premium",
    "ocean-swim",
    "ocean-lingerie",
    "asymmodular-mimic-nyc",
    "asymmodular-premium-dubai",
    "asymmodular-swim-paris",
    "asymmodular-lingerie-palmbeach",
    "lacecrochet-mimic-dc",
    "lacecrochet-premium-london",
    "lacecrochet-swim-tokyo",
    "polkadots-mimic-london",
    "polkadots-premium-tokyo",
    "polkadots-swim-dc",
    "polkadots-lingerie-lakeworth",
    "statementskirt-mimic-tokyo",
    "statementskirt-premium-miami",
    "statementskirt-swim-dc",
    "statementskirt-lingerie-london",
    "royalberry-mimic-tokyo",
    "royalberry-premium-palmbeach",
    "royalberry-swim-london",
    "royalberry-lingerie-dc",
    "tailoredjacket-mimic-tokyo",
    "tailoredjacket-premium-nyc",
    "tailoredjacket-swim-miami",
    "tailoredjacket-lingerie-london",
    "fringebenefits-mimic-tokyo",
    "fringebenefits-premium-lantana",
    "fringebenefits-swim-dc",
    "fringebenefits-lingerie-paris",
    "balloonsilhouette-mimic-dubai",
    "balloonsilhouette-premium-nyc",
    "balloonsilhouette-swim-london",
    "waistchain-mimic-london",
    "waistchain-premium-miami",
    "waistchain-swim-tokyo",
    "waistchain-lingerie-dc",
    "newcapri-mimic-glassfacade",
    "newcapri-premium-arcade",
    "newcapri-swim-stonesteps",
    "newcapri-lingerie-boardwalk",
    "goingforgold-mimic-lantana",
    "goingforgold-premium-paris",
    "goingforgold-swim-nyc",
    "goingforgold-lingerie-tokyo",
    "plastics-mimic-paris",
    "plastics-premium-tokyo",
    "plastics-swim-lakeworth",
    "aloha-mimic-lantana",
    "aloha-premium-paris",
    "aloha-swim-dc",
    "aloha-lingerie-tokyo",
    "tuxedo-mimic-lantana",
    "tuxedo-premium-dubai",
    "tuxedo-swim-london",
    "tuxedo-lingerie-nyc",
    "trimmings-mimic-marina",
    "trimmings-premium-dubai",
    "trimmings-swim-marina",
    "trimmings-lingerie-nyc",
    "youthquake-mimic-arcade",
    "youthquake-premium-boardwalk",
    "youthquake-swim-pier",
    "clash-mimic-tokyo",
    "clash-premium-lantana",
    "clash-swim-nyc",
    "clash-lingerie-london",
    "waftcore-mimic-penthouse",
    "waftcore-premium-penthouse",
    "waftcore-swim-penthouse",
    "waftcore-lingerie-penthouse",
    "statementskirt-mimic-penthouse",
    "statementskirt-premium-penthouse",
    "statementskirt-swim-penthouse",
    "statementskirt-lingerie-penthouse",
    "boldbrights-premium-penthouse",
    "boldbrights-swim-penthouse",
    "boldbrights-lingerie-penthouse",
    "plaid-mimic-penthouse",
    "plaid-premium-penthouse",
    "plaid-swim-penthouse",
    "plaid-lingerie-penthouse",
    "drapedjersey-mimic-penthouse",
    "drapedjersey-premium-penthouse",
    "drapedjersey-swim-penthouse",
    "drapedjersey-lingerie-penthouse",
    "crochet-mimic-palmbeach",
    "crochet-premium-dubai",
    "crochet-swim-paris",
    "crochet-lingerie-dc",
    "aquatic-mimic-london",
    "aquatic-premium-nyc",
    "aquatic-swim-miami",
    "aquatic-lingerie-dubai",
    "ornate-mimic-dubai",
    "ornate-premium-miami",
    "ornate-swim-london",
    "ornate-lingerie-nyc",
    "equestrian-mimic-miami",
    "equestrian-premium-nyc",
    "equestrian-swim-dubai",
    "equestrian-lingerie-london",
    "peplum-mimic-dc",
    "peplum-premium-palmbeach",
    "peplum-swim-tokyo",
    "peplum-lingerie-london",
    "purplehues-mimic-dubai",
    "purplehues-premium-palmbeach",
    "purplehues-swim-dc",
    "purplehues-lingerie-paris",
    "doubledenim-premium-nyc",
    "doubledenim-swim-miami",
    "wrapcoats-mimic-nyc",
    "wrapcoats-premium-tokyo",
    "wrapcoats-swim-lantana",
    "executive-circuitry-chatgpt",

    "purple-office-v3-penthouse",
    "purple-office-v3-paris-boardroom",
    "purple-office-v3-tokyo-neon",
    "purple-office-v3-redcarpet-entrance",
    "executive-penthouse-night",
    "executive-paris-golden-hour",
    "executive-tokyo-neon",
    "executive-redcarpet-staircase",
    "executive-purple-london-rooftop",
    "executive-purple-gallery",
    "purple-office-nougenai",
  ]),
  colorway: z.enum(["signature", "emerald", "crimson", "ivory", "sapphire"]),
  bottom: z.enum(["keep", "bikini", "sheer-shorts", "leather-skirt", "news-skirt"]),
  layer: z.enum(["keep", "none", "blazer", "blazer-tie", "star-cape"]),
  hosiery: z.enum(["keep", "none", "thigh-highs", "sheer-tights"]),
  accessories: z
    .array(z.enum(["hoops", "arm-bands", "bracelets", "n-pendant", "belly-jewel"]))
    .max(5),
  setting: z.enum(["keep", "poolside", "news-studio", "dressing-room", "white-studio"]),
  hair: z.enum(["wet-wavy", "shorter-wet", "slicked", "voluminous"]),
  pose: z.enum(["keep", "front", "over-shoulder", "seated-ledge", "leaning"]),
  twist: z.string().trim().max(140).default(""),
});

/**
 * Strip identity-bearing fragments out of a base look description so the base
 * can only contribute wardrobe. Hair, tattoos, face wording and skin tone in
 * the base text are drift sources: the identity lock owns all of them.
 */
function wardrobeOnly(text: string): string {
  const cleaned = text
    .replace(/\s+flaunting her cleavage/g, "")
    .replace(/\s+showing the tattoo on her thigh/g, "")
    .replace(/large gold hoop earrings/g, "shard earrings")
    .replace(/gold hoop earrings/g, "shard earrings");
  const kept = cleaned
    .split(", ")
    .map((segment) => segment.trim())
    .filter(
      (segment) =>
        segment.length > 0 &&
        !/\b(tattoos?|hair|avatar face|merged face|skin tone|freckles)\b/i.test(segment),
    );
  return kept
    .join(", ")
    .replace(/,\s+and\s*$/, "")
    .replace(/\s+and\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Same strip for pose and setting text, keeping the pose itself intact. */
function poseOnly(text: string): string {
  return text
    .replace(/\s*with a merged face[^,]*, softer features and freckles/g, "")
    .replace(/\s+(with|and) her avatar face/g, "")
    .replace(/,\s*,/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

function buildPrompt(args: z.infer<typeof renderRequest>): string {
  const base = BASES[args.baseId as BaseId];
  const tattooRequested = /\btattoos?\b/i.test(args.twist);
  const hair =
    args.hair === "wet-wavy"
      ? HAIR[args.hair]
      : `${HAIR[args.hair]}, changed only because the hair option was explicitly selected`;
  const lines: string[] = [
    // Identity lock first, before wardrobe, on every render. This pipeline
    // cannot attach the canonical avatar photo as a reference image, so this
    // text lock carries the identity. See the note at the top of this file.
    `Identity lock, read first and hold for the whole image: fashion editorial photograph of Kaedra, the same adult woman as her canonical avatar, exact same face, deep brown skin, defined brows, dark almond eyes, full glossy lips, fuller bust, full curves, slim waist, natural proportions 39 to 27 to 42 at five seven, ${hair}, shard earrings, gold N pendant. She is in charge of her body and carries herself with confidence. No face change, no different woman, no skin lightening, no slimming, no hip locking or merging${tattooRequested ? "" : ", no tattoo"}.`,
    // The base name stays out of the prompt: some names carry identity words
    // of their own, and the lock does not need the competition.
    "The base look is a wardrobe and pose reference only, never an identity reference. Do not copy any face, skin tone, hair, body shape or tattoo from the base look.",
    `Wardrobe, in plain fashion editorial language: she wears ${wardrobeOnly(base.outfit)}.`,
    COLORWAYS[args.colorway],
  ];
  const bottom = BOTTOMS[args.bottom];
  if (bottom) lines.push(bottom);
  const layer = LAYERS[args.layer];
  if (layer) lines.push(layer);
  const hosiery = HOSIERY[args.hosiery];
  if (hosiery) lines.push(hosiery);
  if (args.accessories.length > 0) {
    lines.push(
      `Accessories: ${args.accessories.map((a) => ACCESSORIES[a]).join(", ")}.`,
    );
  }
  const setting = SETTINGS[args.setting];
  lines.push(setting ?? `Setting: ${poseOnly(base.setting)}.`);
  const pose = POSES[args.pose];
  lines.push(pose ?? `Pose: ${poseOnly(base.pose)}.`);
  if (args.twist) {
    lines.push(
      `One more wardrobe or setting twist, identity lock still holds: ${args.twist}`,
    );
  }
  lines.push(
    "Sharp focus, exposed for deep brown skin with no lightening, high-end fashion campaign quality, plain fashion editorial language throughout.",
    "Identity check before finishing: same Kaedra canonical avatar face, deep brown skin, natural proportions 39 to 27 to 42, shard earrings, gold N pendant. The wardrobe changed, the woman did not.",
  );
  return lines.join(" ");
}

const COLORWAY_LABELS: Record<string, string> = {
  signature: "Signature",
  emerald: "Emerald",
  crimson: "Crimson",
  ivory: "Ivory",
  sapphire: "Sapphire",
};

export const Actions = {
  listVariations: defineAction({
    description: "Lists saved outfit variations, newest first.",
    request: z.object({
      limit: z.number().int().positive().max(200).default(100),
    }),
    response: z.object({ variations: z.array(variationSchema) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.variations)
        .orderBy(desc(schema.variations.id))
        .limit(args.limit);
      const variations = await Promise.all(rows.map((row) => toVariation(ctx, row)));
      return { variations };
    },
  }),

  renderVariation: defineAction({
    description:
      "Renders a new variation of one of Kaedra's closet looks from the chosen remix options and saves it to the closet.",
    request: renderRequest,
    response: z.union([
      z.object({ ok: z.literal(true), variation: variationSchema }),
      z.object({ ok: z.literal(false), error: z.string() }),
    ]),
    async handler(ctx, args) {
      // Flaw seed guard: railed-with-flaw looks are try-on only and must
      // never seed a remix render.
      const flawSeeds: Record<string, string> = {
        "desk-scarlet-sultry": "deep V, not deep U",
        "couture-corsetry-mimic-regal":
          "sweetheart neckline, not pure rounded deep U, hips fuller than canon 42",
        "couture-corsetry-nougenai-premium-regal": "hips fuller than canon 42",
        "couture-corsetry-two-piece-regal": "hips much fuller than canon 42",
        "studio-artdeco-mimic-authority":
          "sweetheart scoop not pure deep U, hips fuller than canon 42",
        "studio-artdeco-nougenai-premium-authority":
          "sweetheart inner panel, hips fuller than canon 42",
        "studio-artdeco-two-piece-authority":
          "pointed center neckline, hips much fuller than canon 42",
        "carpet-cape-mimic-regal":
          "wide scoop not pure deep U, hips fuller than canon 42",
        "carpet-cape-nougenai-premium-regal":
          "hips fuller than canon 42, odd gold buckles",
        "carpet-cape-two-piece-regal": "hips much fuller than canon 42",
        "studio-argyle-mimic-confident": "hips fuller than canon 42",
        "studio-argyle-nougenai-premium-confident":
          "squared deep U frame, hips fuller than canon 42",
        "studio-argyle-two-piece-confident": "hips much fuller than canon 42",
        "rosette-mimic":
          "sweetheart neckline not pure rounded deep U, hips fuller than canon 42",
        "rosette-nougenai-premium":
          "sweetheart inner panel, hips fuller than canon 42, odd gold clasps",
        "rosette-two-piece": "hips much fuller than canon 42, green backdrop loud",
        "chainmail-mimic": "hips fuller than canon 42",
        "chainmail-nougenai-premium": "hips fuller than canon 42, review gate 63.9",
        "chainmail-two-piece":
          "triangle neckline not rounded deep U, hips much fuller than canon 42",
        "studio-feather-mimic-authority": "hips fuller than canon 42",
        "studio-feather-nougen-premium-regal": "hips fuller than canon 42",
        "studio-feather-swim-warm": "hips fuller than canon 42",
        "penthouse-feather-lingerie-sultry":
          "hips fuller than canon 42, gate 40.8 reject",
        "studio-tweed-mimic-authority": "hips fuller than canon 42",
        "studio-tweed-nougenai-premium-authority": "hips fuller than canon 42",
        "studio-tweed-two-piece-confident": "hips fuller than canon 42",
        "bow-balloon-mimic": "hips fuller than canon 42",
        "bow-balloon-nougenai-premium":
          "hips fuller than canon 42, balloon hem flattened",
        "bow-balloon-two-piece": "hips fuller than canon 42",
        "bow-balloon-lingerie": "hips fuller than canon 42",
        "studio-goldchain-mimic-confident": "hips much fuller than canon 42",
        "studio-goldchain-nougenai-premium-confident":
          "pointed deep V not rounded deep U, hips much fuller than canon 42",
        "studio-goldchain-two-piece-confident":
          "hips much fuller than canon 42",
        "studio-goldchain-lingerie-confident":
          "plunge sweetheart not rounded deep U, hips much fuller than canon 42",
        "tokyo-operagloves-mimic": "hips fuller than canon 42",
        "london-operagloves-nougenai-premium": "hips fuller than canon 42",
        "lantana-operagloves-lingerie":
          "sweetheart neckline not rounded deep U, hips much fuller than canon 42",
        "washington-giantscarf-mimic": "hips fuller than canon 42",
        "london-giantscarf-nougenai-premium": "hips fuller than canon 42",
        "tokyo-giantscarf-two-piece": "hips much fuller than canon 42",
        "lantana-opera-coat-premium":
          "hips fuller than canon 42, neckline pointed U/V not rounded deep U",
        "london-opera-wrap-two-piece":
          "hips fuller than canon 42, neckline deep V not rounded deep U",
        "black-lace-camisole-denim": "pointed V not rounded deep U",
        "garden-doors-roses":
          "hips fuller than canon 42, deep U not clearly visible at side angle",
        "garden-doors-two-piece":
          "hips fuller than canon 42, deep U not visible in profile",
        "garden-doors-swim-two-piece":
          "hips fuller than canon 42, pointed neckline not rounded deep U",
        "garden-doors-back-two-piece":
          "pointed neckline not rounded deep U",
        "white-lace-stone-wall": "hips fuller than canon 42",
        "nyc-cropped-jacket-mimic": "hips fuller than canon 42",
        "miami-cropped-jacket-nougenai-premium":
          "deep V not rounded deep U, hips fuller than canon 42",
        "tokyo-cropped-jacket-two-piece":
          "hips fuller than canon 42, neckline V/U not rounded deep U",
        "london-cropped-jacket-lingerie": "hips fuller than canon 42",
        "yoruichi-shihoin-cosplay": "deep V not deep U",
        "michiko-malandro-cosplay": "deep V, hips fuller than 42",
        "canary-cosplay": "hips fuller, waist boxy",
        "villetta-nu-cosplay": "moderate V, bust muted",
        "karui-cosplay": "foot cropped, hips obscured wider",
        "mint-pistachio-silk-miami":
          "weak face, deep V, hips fuller than 42, foot cropped",
        "emerald-leavers-lace-paris":
          "hips fuller, thigh tattoo, deep V, feet cropped",
        "midnight-sheer-panel-nyc":
          "thigh tattoo, deep V, hips fuller, blurry signage",
        "burgundy-soft-corset-penthouse": "thigh tattoo, hips fuller, deep V",
        "crimson-black-mixed-dubai":
          "hips fuller, thigh tattoo, deep V, glossy skin",
        "nyc-funnel-neck-mimic": "hips fuller than canon 42",
        "miami-funnel-neck-nougenai-premium": "hips fuller than canon 42",
        "tokyo-funnel-neck-two-piece":
          "pointed V not rounded deep U, hips fuller than canon 42, billboard lettering",
        "paris-funnel-neck-lingerie":
          "hips fuller than canon 42, lettering on bands, barefoot, funnel collar missing",
        "palm-beach-balloon-trousers-nougenai-premium":
          "review gate 67.4, not seedable",
        "tokyo-balloon-trousers-two-piece":
          "triangle V neckline not deep U, hips fuller than canon 42",
        "paris-balloon-trousers-lingerie":
          "lace V neckline not rounded deep U, balloon shorts widen hip read past 42",
        "paris-two-tone-mimic": "profile face gate review",
        "nyc-two-tone-nougenai-premium": "hips fuller than canon 42",
        "tokyo-two-tone-two-piece":
          "triangle V not rounded deep U, hips much fuller than canon 42",
        "paris-faux-fur-mimic":
          "deep V not rounded deep U, hips fuller than canon 42",
        "washington-dc-faux-fur-nougenai-premium":
          "deep V not rounded deep U",
        "miami-beach-faux-fur-two-piece":
          "triangle V not deep U, hips much fuller than canon 42",
        "tokyo-faux-fur-lingerie":
          "balconette neckline not rounded deep U",
        "london-spotlight-skirt-nougenai-premium":
          "face drift review, hair shorter wet, circuitry loud borderline shelf",
        "lake-worth-pier-spotlight-skirt-two-piece":
          "pointed V not rounded deep U, hips fuller than canon 42, face drift review",
        "tokyo-spotlight-skirt-lingerie":
          "cup edge pointed V-ish not rounded deep U",
        "tokyo-plaid-mimic": "deep pointed V not rounded deep U",
        "london-plaid-nougenai-premium": "hips fuller than canon 42",
        "washington-dc-plaid-two-piece": "hips fuller than canon 42",
        "lantana-plaid-lingerie": "hips fuller than canon 42",
        "tokyo-cableknit-mimic": "hips fuller than canon 42",
        "nyc-cableknit-nougenai-premium": "hips fuller than canon 42",
        "london-cableknit-lingerie": "hips fuller than canon 42",
        "nyc-thighhigh-boots-mimic": "hips fuller than canon 42",
        "miami-thighhigh-boots-nougenai-premium": "hips fuller than canon 42",
        "tokyo-thighhigh-boots-two-piece":
          "deep V not rounded deep U, band lettering, hips much fuller than canon 42",
        "beachfront-tuxedo-mimic": "gate review, hips fuller than canon 42",
        "hotel-tuxedo-nougenai-premium":
          "gate review, pointed V neckline not rounded deep U",
        "plaza-tuxedo-two-piece":
          "gate review, pointed V not rounded deep U, hips much fuller than canon 42",
        "paris-tuxedo-lingerie": "hips fuller than canon 42",
        "beachfront-velvet-mimic": "hips fuller than canon 42",
        "london-velvet-nougenai-premium":
          "pointed V wrap not rounded deep U, hips fuller than canon 42",
        "tokyo-velvet-two-piece": "hips much fuller than canon 42",
        "nyc-velvet-lingerie":
          "pointed lace cups not rounded deep U, hips fuller than canon 42",
        "velvet-rerender-mimic-draped-sculpted": "hips fuller than canon 42",
        "velvet-rerender-nougenai-premium":
          "shallow U not rounded deep U, hips fuller than canon 42",
        "velvet-rerender-swim-two-piece": "hips fuller than canon 42",
        "velvet-rerender-lace-satin-velvet":
          "pointed V not rounded deep U, hips fuller than canon 42",
        "washington-dc-croptop-mimic": "hips fuller than canon 42",
        "tokyo-croptop-nougenai-premium": "hips fuller than canon 42",
        "paris-croptop-two-piece":
          "pointed V not rounded deep U, hips fuller than canon 42",
        "palm-beach-croptop-lingerie":
          "pointed V not rounded deep U, hips fuller than canon 42, bottom substituted to satin trousers, face drift",
        "brocade-jacquard-mimic":
          "pointed deep V not rounded deep U, hips fuller than canon 42",
        "brocade-jacquard-nougenai-premium": "hips fuller than canon 42",
        "brocade-jacquard-swim-two-piece":
          "triangle pointed V not rounded deep U, hips much fuller than canon 42",
        "brocade-jacquard-lingerie":
          "balconette sweetheart not rounded deep U, hips fuller than canon 42, weak face match",
        "satin-taffeta-mimic": "hips fuller than canon 42",
        "satin-taffeta-nougenai-premium": "hips fuller than canon 42",
        "satin-taffeta-swim-two-piece":
          "triangle pointed V not rounded deep U, hips fuller than canon 42",
        "satin-taffeta-lingerie":
          "balconette not deep U, hips fuller than canon 42",
        "xxl-coat-mimic-lantana": "hips fuller than canon 42",
        "xxl-coat-premium-paris":
          "deep V keyhole instead of rounded deep U, hips fuller than canon 42",
        "xxl-coat-swim-nyc":
          "triangle pointed V instead of rounded deep U, hips fuller than canon 42",
        "xxl-coat-lingerie-tokyo": "hips fuller than canon 42",
        "electric-blue-premium-london":
          "deep U narrows to a slightly pointed tip at the base instead of a rounded deep U",
        "electric-blue-swim-washington-dc":
          "hips noticeably fuller than canon 42 against the 27 waist",
        "droppedwaist-2026-12-10-2000-kaedra-mimic":
          "deep U narrows to slightly pointed tip at base, hips fuller than canon 42",
        "droppedwaist-2026-12-10-2000-kaedra-premium":
          "hips fuller than canon 42, rounded deep U pass",
        "droppedwaist-2026-12-10-2000-kaedra-swim":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "droppedwaist-2026-12-10-2000-kaedra-lingerie":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "highslit-2026-12-10-2200-kaedra-mimic":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "highslit-2026-12-10-2200-kaedra-swim-v2": "hips fuller than canon 42",
        "highslit-2026-12-10-2200-kaedra-lingerie":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "trainsbustles-2026-12-10-2300-kaedra-mimic-v2": "face drift",
        "trainsbustles-2026-12-10-2300-kaedra-premium-v2":
          "hips fuller than canon 42, face drift",
        "trainsbustles-2026-12-10-2300-kaedra-swim-v2":
          "hips fuller than canon 42, face drift",
        "trainsbustles-2026-12-10-2300-kaedra-lingerie":
          "hips fuller than canon 42",
        "tailoredleather-2026-12-11-0000-kaedra-mimic":
          "pointed V neckline instead of rounded deep U",
        "tailoredleather-2026-12-11-0000-kaedra-premium":
          "pointed V neckline instead of rounded deep U",
        "fringe-2026-12-11-0100-kaedra-swim":
          "pointed V neckline instead of rounded deep U",
        "fringe-2026-12-11-0100-kaedra-lingerie":
          "pointed V neckline instead of rounded deep U",
        "shearling-swim-paris":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "marabou-mimic-dubai":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "marabou-premium-nyc": "pointed V instead of rounded deep U",
        "marabou-swim-miami":
          "pointed V instead of rounded deep U, hips fuller than canon 42",
        "stripedknits-mimic-london":
          "gold triangle earrings instead of shard earrings",
        "stripedknits-premium-dubai":
          "gold triangle earrings instead of shard earrings",
        "stripedknits-swim-nyc":
          "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
        "skirtsuit-mimic-paris":
          "gold triangle earrings instead of shard earrings",
        "skirtsuit-premium-dc":
          "pointed V neckline instead of rounded deep U, gold and purple diamond earrings instead of shard earrings",
        "skirtsuit-swim-dubai":
          "gold triangle earrings instead of shard earrings",
        "cargoutility-mimic-dc":
          "gold triangle earrings instead of shard earrings",
        "cargoutility-premium-tokyo":
          "pointed V instead of rounded deep U, earrings not shard",
        "cargoutility-lingerie-miami":
          "garment substitution, reads as lace bra with utility jacket and cargo pants, not a lingerie set",
        "intelligentlayering-mimic-dc":
          "gold triangle earrings instead of shard earrings",
        "intelligentlayering-premium-tokyo": "hips fuller than canon 42",
        "intelligentlayering-swim-paris":
          "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
        "bowslace-mimic-paris":
          "gold triangle earrings instead of shard earrings, hair reads curly rather than long wavy",
        "bowslace-swim-dubai": "hips fuller than canon 42",
        "bowslace-lingerie-nyc": "hips fuller than canon 42",
        "leopardprint-premium-palmbeach":
          "pointed V neckline instead of the rounded deep U",
        "leopardprint-swim-tokyo":
          "pointed V neckline instead of the rounded deep U, hips fuller than canon 42",
        "twotone-mimic-dc":
          "weak face match per gate review, gold triangle earrings instead of shard earrings",
        "twotone-premium-lantana":
          "garment substitution to a one-piece swimsuit instead of a full dressed outfit, hips fuller than canon 42",
        "twotone-swim-dubai":
          "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
        "fauxfur-premium-london":
          "gold triangle earrings instead of shard earrings, hips fuller than canon 42",
        "fauxfur-swim-nyc":
          "pointed V neckline instead of rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
        "fauxfur-lingerie-tokyo":
          "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
        "thighhigh-mimic-lakeworth":
          "gold diamond earrings instead of shard earrings",
        "thighhigh-premium-dubai": "hips fuller than canon 42",
        "thighhigh-swim-london":
          "pointed V neckline instead of the rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
        "thighhigh-lingerie-dc":
          "pointed V neckline instead of the rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
        "operagloves-mimic-palmbeach":
          "gold diamond earrings instead of shard earrings",
        "metallic-mimic-paris":
          "pointed V on the knit polo instead of rounded deep U; gold hoops instead of shard earrings",
        "metallic-swim-tokyo":
          "pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
        "polkadot-mimic-lantana":
          "pointed deep V instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
        "polkadot-premium-london":
          "garment substitution, coordinated two-piece set instead of the premium dress build",
        "polkadot-swim-nyc":
          "pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
        "polkadot-lingerie-tokyo":
          "gold triangle drop earrings instead of shard earrings",
        "scalessequins-mimic":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "scalessequins-premium":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "antiromancevinyl-premium-dc":
          "weak face match; gate review 50.5",
        "unexpectedpeplum-mimic":
          "hips fuller than canon 42; gate detection_failed, no score",
        "unexpectedpeplum-premium":
          "hips fuller than canon 42; gold earrings instead of purple shard; gate accept 89.2",
        "baroquebeading-mimic":
          "hips fuller than canon 42; skirt cobalt above knee not matching yellow knee skirt; gate detection_failed, no score",
        "baroquebeading-premium":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "skinnyscarves-mimic-tokyo":
          "hips fuller than canon 42; gate accept 71.4",
        "skinnyscarves-premium-nyc":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; clear or silver earrings instead of purple shard; gate review 59.4",
        "alohaattire-mimic-paris":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "alohaattire-premium-tokyo":
          "gold hoops instead of purple shard earrings; pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "shortcutsplaysuit-mimic":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "shortcutsplaysuit-premium":
          "gold leaf earrings instead of shard earrings; hips fuller than canon 42; gate detection_failed, no score",
        "coatedcoord-mimic":
          "hips fuller than canon 42 against 27 waist; gate review 40.3",
        "coatedcoord-premium":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
        "modernromanticism-mimic":
          "hips fuller than canon 42 against 27 waist; gate detection_failed, no score",
        "modernromanticism-premium":
          "hips fuller than canon 42; gate detection_failed, no score",
        "eveningjacket-mimic":
          "gate review 35.7, low gate score; large sheer slit panel in right trouser leg",
        "eveningjacket-swim":
          "green brocade jacket added over two-piece set; hips fuller than canon 42; cupped center point neckline instead of clean rounded deep U; gate review 58.0",
        "eveningjacket-lingerie":
          "purple brocade jacket added over set; hips fuller than canon 42; cupped V neckline instead of clean rounded deep U; gate review 55.5",
        "pinstripes-mimic": "weak face match; gate review 60.3",
        "pinstripes-premium":
          "deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings; gate accept 82.2",
        "pinstripes-swim":
          "pointed V instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of shard earrings; gate accept 98.7",
        "pinstripes-lingerie": "hips fuller than canon 42; gate accept 99.5",
        "mirror-parity-cosplay-v2":
          "hips fuller than canon 42; earrings gold instead of purple shard; facial parity gate could not run (onnxruntime missing), visual check only",
        "snazzyjeans-mimic":
          "hips fuller than canon 42; gate review 41.4",
        "snazzyjeans-premium":
          "neckline center point deep V read instead of rounded deep U; hips fuller than canon 42; gate review 69.8",
        "snazzyjeans-swim":
          "hips fuller than canon 42; green dominant instead of indigo; gold drop earrings instead of shard earrings; gate review 67.7",
        "snazzyjeans-lingerie":
          "garment substitution, jeans instead of matching lace and satin bottom; pointed V neckline instead of rounded deep U; gate review 55.4",
        "gingham-mimic": "hips fuller than canon 42; gate review 36.9",
        "gingham-premium": "hips fuller than canon 42; gate review 57.4",
        "gingham-swim": "hips fuller than canon 42; gate accept 75.3",
        "gingham-lingerie":
          "pointed plunge neckline instead of rounded deep U; hips fuller than canon 42; gate accept 99.7",
        "softservepastels-mimic":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 78.6",
        "softservepastels-premium": "hips fuller than canon 42; gate accept 98.0",
        "softservepastels-swim":
          "pointed V cups instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings; gold N not visible; gate accept 71.5",
        "softservepastels-lingerie":
          "pointed V cups instead of rounded deep U; hips fuller than canon 42; gate review 54.3",
        "fancyfootwork-mimic":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 70.2",
        "fancyfootwork-premium": "hips fuller than canon 42; gate review 57.5",
        "fancyfootwork-swim":
          "hips and thighs fuller than canon 42; gold N not visible; background signage lettering; gate accept 95.4",
        "fancyfootwork-lingerie":
          "neckline deep V at center instead of rounded deep U; hips fuller than canon 42; gate reject 38.5",
        "practicalmatters-mimic":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate review 56.7",
        "practicalmatters-premium":
          "hips fuller than canon 42; waist less slim than canon 27; gate review 62.0",
        "practicalmatters-swim": "hips fuller than canon 42; gate accept 75.8",
        "regency-swim":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 74.5",
        "regency-lingerie":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 73.8",
        "dalmatian-mimic": "hips fuller than canon 42; gate accept 98.8",
        "dalmatian-premium": "hips fuller than canon 42; gate accept 79.1",
        "dalmatian-swim":
          "hips fuller than canon 42; gate review 44.5, angled face",
        "dalmatian-lingerie":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 99.7",
        "ocean-mimic":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate review 63.6",
        "ocean-premium":
          "deep V instead of rounded deep U; gate accept 98.5",
        "ocean-swim": "hips fuller than canon 42; gate review 40.8",
        "ocean-lingerie": "hips fuller than canon 42; gate reject 46.1",
        "asymmodular-swim-paris":
          "hips fuller than canon 42; gate accept 74.0",
        "lacecrochet-mimic-dc":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.9; shelf pass",
        "lacecrochet-premium-london":
          "deep V instead of rounded deep U; hips fuller than canon 42; shelf fail costume plastic shard shine; gate accept 99.0",
        "lacecrochet-swim-tokyo":
          "hips fuller than canon 42; gate accept 75.4; shelf pass",
        "polkadots-mimic-london":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.7; shelf pass",
        "polkadots-premium-tokyo":
          "hips fuller than canon 42; gate accept 98.3; shelf pass",
        "polkadots-swim-dc":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.7; shelf pass",
        "polkadots-lingerie-lakeworth":
          "neckline not rounded deep U; hips fuller than canon 42; gate accept 74.0; shelf pass",
        "statementskirt-swim-dc":
          "hips fuller than canon 42; pointed plunge neckline instead of rounded deep U; gate accept 98.2",
        "statementskirt-lingerie-london":
          "hips fuller than canon 42; pointed plunge neckline instead of rounded deep U; gate accept 95.1",
        "royalberry-mimic-tokyo":
          "hips and thighs fuller than canon 42 against 27 waist; gate accept 99.5",
        "royalberry-premium-palmbeach":
          "hips and thighs fuller than canon 42 against 27 waist; partial background sign lettering; gate accept 82.6; shelf pass",
        "royalberry-swim-london":
          "hips and thighs fuller than canon 42 against 27 waist; gate review verdict; gate review 35.7",
        "royalberry-lingerie-dc":
          "pointed deep V instead of rounded deep U; hips and thighs fuller than canon 42 against 27 waist; gate accept 98.7; shelf pass",
        "tailoredjacket-premium-nyc":
          "pointed deep V instead of rounded deep U; gold N pendant missing; earrings gold geometric instead of violet crystal shard; gate accept 75.6; shelf pass",
        "tailoredjacket-swim-miami":
          "hips and thighs fuller than canon 42 against 27 waist; gate accept 98.8",
        "tailoredjacket-lingerie-london":
          "pointed plunge instead of rounded deep U; hips fuller than canon 42; earrings gold shard triangles instead of violet crystal shard; gate accept 99.1; shelf pass",
        "fringebenefits-swim-dc":
          "hips fuller than canon 42; gate review 61.7",
        "fringebenefits-lingerie-paris":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 74.1",
        "balloonsilhouette-mimic-dubai": "gate reject 49.7",
        "waistchain-swim-tokyo":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate review 58.2",
        "waistchain-lingerie-dc":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 88.0",
        "newcapri-mimic-glassfacade":
          "hips fuller than canon 42; gate review 50.6",
        "newcapri-premium-arcade":
          "pointed deep V instead of rounded deep U; gate accept 99.1",
        "newcapri-swim-stonesteps":
          "garment substitution capri trousers instead of swim bottom; gate accept 98.9",
        "newcapri-lingerie-boardwalk":
          "garment substitution capri trousers instead of lingerie bottom; pointed neckline; hips fuller than canon 42; gate review 60.6",
        "goingforgold-mimic-lantana":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate review 65.5",
        "goingforgold-premium-paris":
          "hips fuller than canon 42; gate accept 78.3",
        "goingforgold-swim-nyc":
          "pointed V instead of rounded deep U; hips fuller than canon 42; background signage lettering; gate review 59.2",
        "goingforgold-lingerie-tokyo":
          "pointed V instead of rounded deep U; hips fuller than canon 42; gate reject 35.3",
        "plastics-swim-lakeworth":
          "hips fuller than canon 42; gate review 56.0",
        "aloha-mimic-lantana":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.6",
        "aloha-premium-paris":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 82.8",
        "aloha-swim-dc": "hips fuller than canon 42; gate accept 98.5",
        "aloha-lingerie-tokyo":
          "hips fuller than canon 42; gate accept 98.7",
        "tuxedo-mimic-lantana":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 70.5",
        "tuxedo-premium-dubai":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate reject 48.7",
        "tuxedo-swim-london":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 99.8",
        "tuxedo-lingerie-nyc":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate review 70.0",
        "trimmings-mimic-marina":
          "deep V instead of rounded deep U; gate review 64.2",
        "trimmings-premium-dubai":
          "deep V instead of rounded deep U; hips fuller than canon 42; gate review 43.1",
        "trimmings-swim-marina":
          "hips fuller than canon 42; gate review 26.7",
        "trimmings-lingerie-nyc":
          "deep V read instead of rounded deep U; hips fuller than canon 42; gate accept 83.0",
        "youthquake-mimic-arcade":
          "deep V instead of rounded deep U; gate accept 87.8",
        "youthquake-premium-boardwalk":
          "gold triangle earrings instead of purple shard earrings; gate accept 87.5",
        "youthquake-swim-pier":
          "hips fuller than canon 42; deep V plunge instead of rounded deep U; gate review 34.5",
        "clash-swim-nyc": "hips fuller than canon 42; gate review 69.4",
        "clash-lingerie-london":
          "gate reject 32.0 face drift; deep V instead of rounded deep U; hips fuller than canon 42",
        "waftcore-mimic-penthouse": "gate review 67.2",
        "waftcore-premium-penthouse":
          "deep V instead of rounded deep U; costume crystal panels shelf fail; gate review 62.7",
        "waftcore-swim-penthouse":
          "deep V instead of rounded deep U; hips fuller than canon 42",
        "waftcore-lingerie-penthouse":
          "deep V instead of rounded deep U; hips fuller than canon 42; shard earrings missing",
        "statementskirt-swim-penthouse":
          "pleated wrap skirt overlay covers hips, hair curly pulled up not long wavy down",
        "statementskirt-lingerie-penthouse":
          "garment substitution pleated satin wrap skirt bottom not lingerie bottom, triangle V not rounded deep U",
        "boldbrights-premium-penthouse": "hips fuller than canon 42",
        "boldbrights-swim-penthouse":
          "deep V instead of rounded deep U; hips fuller than canon 42",
        "plaid-mimic-penthouse": "deep V instead of rounded deep U",
        "plaid-premium-penthouse":
          "deep V instead of rounded deep U; hips fuller than canon 42",
        "plaid-swim-penthouse":
          "deep V triangle cups instead of rounded deep U",
        "plaid-lingerie-penthouse":
          "garment substitution, knee-length plaid pencil skirt instead of lingerie bottom; hips fuller than canon 42",
        "drapedjersey-mimic-penthouse":
          "hips fuller than canon 42 through drape volume",
        "drapedjersey-swim-penthouse":
          "pointed V instead of rounded deep U; hips fuller than 42; gold geometric earrings instead of shard",
        "drapedjersey-lingerie-penthouse":
          "pointed V plunge instead of rounded deep U; hips fuller than 42; gold geometric earrings",
        "crochet-mimic-palmbeach":
          "shallow rounded scoop not rounded deep U; hips fuller than canon 42; weak face match, gate review 62.0",
        "crochet-premium-dubai":
          "pointed deep V not rounded deep U; hips fuller than canon 42; gate review 26.3",
        "crochet-swim-paris":
          "pointed triangle V not rounded deep U; hips fuller than canon 42; gate review 67.1",
        "crochet-lingerie-dc":
          "waist-up framing; pointed center lace V not rounded deep U; crochet motif weak; gate accept 98.7",
        "aquatic-mimic-london": "hips fuller than canon 42 against the 27 waist",
        "aquatic-premium-nyc":
          "pointed deep V instead of rounded deep U; hips fuller than canon 42",
        "aquatic-swim-miami":
          "triangle cup instead of rounded deep U; gold triangle earrings instead of shard earrings; hips fuller than canon 42",
        "aquatic-lingerie-dubai":
          "scalloped lace center point reads deep V instead of rounded deep U",
        "ornate-premium-miami":
          "deep V instead of rounded deep U; hips fuller than canon 42",
        "ornate-swim-london":
          "pointed V instead of rounded deep U; shard earrings missing; hips fuller than canon 42",
        "ornate-lingerie-nyc":
          "pointed deep V sweetheart instead of rounded deep U; waist-up framing, bottom not visible",
        "equestrian-mimic-miami":
          "deep V instead of rounded deep U; hips fuller than canon 42",
        "equestrian-premium-nyc": "deep V instead of rounded deep U",
        "equestrian-swim-dubai":
          "deep V triangle top instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of purple shard earrings",
        "equestrian-lingerie-london":
          "deep V sweetheart instead of rounded deep U; gold triangle drop earrings instead of shard earrings; waist-up framing, bottom not visible",
        "peplum-mimic-dc":
          "deep V/U hybrid instead of rounded deep U; large faceted violet shard drop earrings instead of small studs; hips fuller than 42 through peplum volume",
        "peplum-premium-palmbeach":
          "deep V instead of rounded deep U; large gold triangle drop earrings; hips fuller than 42 through peplum volume",
        "peplum-swim-tokyo":
          "gold triangular hoops/drops instead of shard earrings",
        "peplum-lingerie-london":
          "deep V/sweetheart plunge instead of rounded deep U; large faceted shard drop earrings; hips and thighs fuller than 42",
        "purplehues-mimic-dubai":
          "deep V instead of rounded deep U; gold triangle earrings instead of shard earrings",
        "purplehues-premium-palmbeach":
          "deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings",
        "purplehues-swim-dc":
          "hips much fuller than canon 42; gold triangle earrings instead of shard earrings",
        "purplehues-lingerie-paris":
          "pointed center neckline not rounded deep U; hips fuller than canon 42; skin glossy",
        "doubledenim-premium-nyc":
          "deep V instead of rounded deep U; gold angular earrings instead of shard earrings",
        "doubledenim-swim-miami":
          "deep V instead of rounded deep U; hips fuller than canon 42; gold angular earrings instead of shard earrings",
        "wrapcoats-mimic-nyc":
          "deep V neckline instead of rounded deep U, gold angular diamond earrings instead of shard earrings",
        "wrapcoats-premium-tokyo":
          "deep V neckline instead of rounded deep U",
        "wrapcoats-swim-lantana":
          "deep V neckline instead of rounded deep U",
        "executive-circuitry-chatgpt":
          "gold hoop earrings instead of shard earrings, gold bead hair accents",
        "purple-office-nougenai":
          "gold hoop earrings instead of shard earrings, deep V neckline instead of rounded deep U",
        "executive-penthouse-night":
          "gold starburst earrings instead of shard earrings",
        "purple-office-v3-penthouse":
          "silver shard-fan earrings instead of gold shard earrings",
        "purple-office-v3-paris-boardroom":
          "silver shard-fan earrings instead of gold shard earrings",
        "purple-office-v3-tokyo-neon":
          "silver shard-fan earrings instead of gold shard earrings",
        "purple-office-v3-redcarpet-entrance":
          "silver shard-fan earrings instead of gold shard earrings",
        "executive-paris-golden-hour":
          "gold triangle earrings instead of shard earrings, gold bead hair accents",
        "executive-tokyo-neon":
          "crystal drop earrings instead of shard earrings",
        "executive-redcarpet-staircase":
          "geometric drop earrings instead of shard earrings, gold bead hair accents",
        "executive-purple-gallery":
          "gold bead hair accents",
      };
      const flaw = flawSeeds[args.baseId];
      if (flaw) {
        return {
          ok: false as const,
          error: `${BASES[args.baseId as BaseId].name} was railed with a flaw (${flaw}) and cannot be used as a remix seed.`,
        };
      }
      const base = BASES[args.baseId as BaseId];
      const prompt = buildPrompt(args);
      let media;
      try {
        media = await ctx.tool.generate_media(prompt, { orientation: "portrait" });
      } catch {
        return {
          ok: false as const,
          error: "The render did not come back. Try again, or loosen the twist.",
        };
      }
      const title = `${base.name} · ${COLORWAY_LABELS[args.colorway] ?? "Signature"}`;
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.variations)
        .values({
          baseId: args.baseId,
          title,
          spec: JSON.stringify(args),
          prompt,
          blobKey: media.blobKey,
        })
        .returning();
      const row = inserted[0];
      if (!row) {
        return { ok: false as const, error: "The render finished but could not be saved." };
      }
      ctx.invalidateQueries();
      return { ok: true as const, variation: await toVariation(ctx, row) };
    },
  }),

  toggleFavorite: defineAction({
    description: "Marks a saved variation as a favorite, or clears the mark.",
    request: z.object({ id: z.number().int().positive(), favorite: z.boolean() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.variations)
        .set({ favorite: args.favorite ? 1 : 0 })
        .where(eq(schema.variations.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteVariation: defineAction({
    description: "Deletes a saved variation and its rendered image.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.variations)
        .where(eq(schema.variations.id, args.id))
        .limit(1);
      const row = rows[0];
      if (row) {
        try {
          await ctx.blobs.delete(row.blobKey);
        } catch {
          // Row removal still proceeds if the blob is already gone.
        }
        await db.delete(schema.variations).where(eq(schema.variations.id, args.id));
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listApprovals: defineAction({
    description:
      "Lists the owner thumbs up or thumbs down verdict for every reviewed look, with approved and disapproved counts, so the approved tier can be read without asking photo by photo. A look with no row is unreviewed.",
    request: z.object({}),
    response: z.object({
      approvals: z.array(
        z.object({
          lookId: z.string(),
          verdict: z.enum(["approved", "disapproved"]),
          updatedAt: z.string(),
        }),
      ),
      counts: z.object({
        approved: z.number(),
        disapproved: z.number(),
        reviewed: z.number(),
      }),
      approvedLookIds: z.array(z.string()),
      disapprovedLookIds: z.array(z.string()),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.approvals)
        .orderBy(desc(schema.approvals.updatedAt));
      const approvedLookIds = rows
        .filter((row) => row.verdict === "approved")
        .map((row) => row.lookId);
      const disapprovedLookIds = rows
        .filter((row) => row.verdict === "disapproved")
        .map((row) => row.lookId);
      return {
        approvals: rows.map((row) => ({
          lookId: row.lookId,
          verdict: row.verdict,
          updatedAt: row.updatedAt.toISOString(),
        })),
        counts: {
          approved: approvedLookIds.length,
          disapproved: disapprovedLookIds.length,
          reviewed: rows.length,
        },
        approvedLookIds,
        disapprovedLookIds,
      };
    },
  }),

  setApproval: defineAction({
    description:
      "Sets the owner verdict on one look by its stable look id: approved, disapproved, or none to clear it back to unreviewed. Approving a flaw look does not make it seedable.",
    request: z.object({
      lookId: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .regex(/^[a-z0-9][a-z0-9-]*$/, "lookId must be a look id slug"),
      verdict: z.enum(["approved", "disapproved", "none"]),
    }),
    response: z.object({
      ok: z.boolean(),
      lookId: z.string(),
      verdict: z.enum(["approved", "disapproved", "none"]),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.verdict === "none") {
        await db
          .delete(schema.approvals)
          .where(eq(schema.approvals.lookId, args.lookId));
      } else {
        await db
          .insert(schema.approvals)
          .values({ lookId: args.lookId, verdict: args.verdict, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: schema.approvals.lookId,
            set: { verdict: args.verdict, updatedAt: new Date() },
          });
      }
      ctx.invalidateQueries();
      return { ok: true, lookId: args.lookId, verdict: args.verdict };
    },
  }),
} satisfies ActionsModule;
