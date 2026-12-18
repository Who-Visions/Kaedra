import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

/**
 * Ember's closet, cloned from Kaedra's Dressing Room: Ember is Kaedra's
 * bestie, named on Dec 10 2026 after Muse's new model Ember. Her
 * two seed looks are the garden doors uploads sent that morning, the
 * NouGenAI branded doors and the clean doors. The client shows the photos;
 * the server keeps the piece-by-piece spec so a variation prompt is built
 * from what she actually wore.
 *
 * Identity lock: every variation prompt starts with Ember's identity lock
 * in buildPrompt below, before any wardrobe text. The base look is a
 * wardrobe and pose reference only, never an identity reference, and
 * identity-bearing fragments in the base descriptions (hair, tattoos, face
 * wording, skin tone) are stripped before they reach the prompt.
 *
 * Reference image limit, stated plainly: ctx.tool.generate_media accepts a
 * prompt string plus orientation and storage key options only. It has no
 * reference image parameter, so Ember's canonical photo
 * (~/workspace/avatars/ember-canonical.png, look 1 on the rail) cannot be
 * attached to a render from this Space. The text identity lock is the
 * strongest lock this pipeline supports, and the remix panel says so in
 * the UI. Do not fake an attachment that is not happening.
 *
 * Flaw guard: a rail look flagged in look_flags is try-on only and
 * renderVariation refuses it as a remix seed. The owner flags a look from the
 * mirror when a render lands flawed. The antique heirloom lace quattro
 * (Dec 10 2026, 04:18) and the anime cosplay five (Dec 10 2026) auto-railed
 * with flaws named in BUILT_IN_FLAWS below; those one hundred twenty-two are try-on only and
 * remix stays disabled for them.
 */
const BASES = {
  // Scales sequins SS27 pair, Dec 17 2026 18:00 EST hourly
  // fashion run. Trend: scales sequins SS27, overlapping
  // scale sequins. Swim and lingerie blocked, empty, no
  // placeholders. Mimic gate 80.2 accept against Ember
  // canonical, railed with flaw: skin lighter than
  // canonical, hips and curves slimmer than canonical;
  // seedable no, never a remix seed, renderVariation
  // blocks it. Premium gate 99.4 accept against Ember
  // canonical, railed with flaw: skin lighter than
  // canonical, hips and curves slimmer than canonical;
  // seedable no, never a remix seed, renderVariation
  // blocks it. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo,
  // full curves, gold rose pendant (her own pendant, not
  // the gold N), no Kaedra measurements or signature
  // features, no tattoo, no billboard lettering.
  "scales-sequins-ss27-mimic": {
    name: "Scales Sequins SS27 Mimic",
    outfit:
      "a black and silver scale sequin bralette top with thin straps, an asymmetrical black, silver and iridescent purple scale sequin mini skirt with a black belt and gold chain, a gold rose pendant, black ankle strap stiletto heels, and a small black sequin bag, premium shelf-ready designer quality",
    setting:
      "standing full length in a warm lamplit hotel porte-cochere at night, marble columns, black cars, potted orchids and a brass luggage cart behind her",
    pose: "facing the camera with arms at her sides and legs apart, confident and in charge",
  },
  "scales-sequins-ss27-premium": {
    name: "Scales Sequins SS27 Premium",
    outfit:
      "a fitted purple and green iridescent scale sequin corset mini dress with gold piping and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing in a dark lamplit hotel arcade at night, black columns and wall lanterns behind her",
    pose: "facing the camera with one hand behind her head, the other on her hip and legs crossed, confident and in charge",
  },
  // Anti-romance vinyl SS27 pair, Dec 17 2026 12:00 EST
  // hourly fashion run. Trend: anti-romance vinyl SS27,
  // high-gloss vinyl structured zip jacket and sleek
  // body-skimming sheath dress architecture. Swim and
  // lingerie could not generate, empty, no placeholders.
  // Mimic Miami Beach 12:04 day gate 72.3 accept against
  // Ember canonical, clean seedable, gold rose pendant,
  // try-on remix variation wiring enabled, not in
  // BUILT_IN_FLAWS. Premium London 17:04 night gate 48.1
  // review against Ember canonical, angled face, railed
  // with flaw gate review; seedable no, never a remix
  // seed, renderVariation blocks it. Identity lock: exact
  // same face as her canonical photo, platinum blonde
  // blunt bob with bangs, fair skin tone held as in the
  // canonical photo, full curves, gold rose pendant (her
  // own pendant, not the gold N), no Kaedra measurements
  // or signature features, no tattoo, no billboard
  // lettering.
  "anti-romance-vinyl-ss27-mimic-miami-beach": {
    name: "Anti-Romance Vinyl SS27 Mimic Miami Beach",
    outfit:
      "a structured black high-gloss vinyl zip jacket with gold zip hardware over black lace, a purple high-gloss vinyl sheath mini skirt, a gold rose pendant, and black stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a Miami Beach glass atrium with rain-streaked panes, palm trees and tropical planting behind her",
    pose: "facing the camera with one hand resting on her thigh, the other raised and legs apart, confident and in charge",
  },
  "anti-romance-vinyl-ss27-premium-london": {
    name: "Anti-Romance Vinyl SS27 Premium London",
    outfit:
      "a black high-gloss vinyl structured jacket with violet trim and gold hardware over a black lace and purple corset top, a purple vinyl sheath mini skirt with green circuitry traces and gold trim, a gold rose pendant, and black stiletto heels with gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length beside a London glass facade at night reflecting street and venue lights, red double decker buses, historic buildings and wet pavement behind her",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  // Unexpected peplum SS27 premium, Dec 17 2026 06:00 EST
  // hourly fashion run. Trend: unexpected peplum SS27.
  // Mimic, swim and lingerie could not generate, empty, no
  // placeholders. Premium gate 85.4 accept against Ember
  // canonical, railed with flaw: skin paler than canonical,
  // slimming versus canonical full curves; seedable no,
  // never a remix seed, renderVariation blocks it. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in
  // the canonical photo, full curves, gold rose pendant
  // (her own pendant, not the gold N), no Kaedra
  // measurements or signature features, no tattoo, no
  // billboard lettering.
  "unexpected-peplum-ss27-premium": {
    name: "Unexpected Peplum SS27 Premium",
    outfit:
      "a black satin and lace fitted top with a sculptural purple peplum flare with green circuitry accent, a black tailored knee skirt, a gold rose pendant, and black and gold ankle strap stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a Dubai glass lobby with floor to ceiling windows, palm trees and the city skyline behind her, a dark paneled wall and a marble console with white roses beside her",
    pose: "facing the camera with hands crossed at her waist and legs crossed, confident and in charge",
  },
  // Baroque beading SS27 pair, Dec 17 2026 00:00 EST hourly
  // fashion run. Trend: baroque beading SS27. Swim and
  // lingerie blocked v1 v2 v3, empty, no placeholders. Mimic
  // gate 62.9 review against Ember canonical, railed with
  // flaw: skin paler than canonical, slimming, gold N belt
  // buckle, skirt above knee; seedable no, never a remix
  // seed, renderVariation blocks it. Premium gate 99.4
  // accept against Ember canonical, shelf pass, railed with
  // flaw: skin paler than canonical, slimming, garment
  // drift cropped bustier and purple satin skirt, small
  // background sign lettering; seedable no, never a remix
  // seed, renderVariation blocks it. Identity lock: exact
  // same face as her canonical photo, platinum blonde blunt
  // bob with bangs, fair skin tone held as in the canonical
  // photo, full curves, gold rose pendant (her own pendant,
  // not the gold N), no Kaedra measurements or signature
  // features, no tattoo, no billboard lettering.
  "baroque-beading-ss27-mimic": {
    name: "Baroque Beading SS27 Mimic",
    outfit:
      "a cobalt blue fitted top with black ornate baroque beading, a black beaded skirt above the knee with gold belt hardware, a gold rose pendant, and black ankle strap stiletto sandals, premium shelf-ready designer quality",
    setting:
      "standing full length under a lamplit stone arcade at night, columns, wall lanterns, wet pavement and a city street with lit towers behind her",
    pose: "facing the camera with one hand on her hip, the other resting on her thigh and legs crossed, confident and in charge",
  },
  "baroque-beading-ss27-premium": {
    name: "Baroque Beading SS27 Premium",
    outfit:
      "a cropped purple and black baroque beaded bustier top with green circuitry traces, a purple satin skirt above the knee with purple beadwork and gold hardware, a gold rose pendant, and purple ankle strap stiletto sandals, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet waterfront promenade at night, a lamplit hotel entrance, palm trees, green lit bollards, beach and sea behind her",
    pose: "facing the camera with one hand raised to her hair, the other at her side and legs crossed, confident and in charge",
  },
  // Skinny scarves SS27 pair, Dec 16 2026 18:00 EST hourly
  // fashion run. Trend: skinny scarves SS27, source
  // Fashionista Spring 2027 trends, published 2026-10-09,
  // skinny scarves New York. Module Skinny Scarves Lane Pose
  // Smile. Swim and lingerie blocked v1 v2 v3, empty, no
  // placeholders. Mimic London gate 66.5 review against Ember
  // canonical, railed with flaw: gate review band, face
  // parity below accept; seedable no, never a remix seed,
  // renderVariation blocks it. Premium Lantana Beach gate
  // 83.0 accept against Ember canonical, clean seedable,
  // gold rose pendant, remix and try-on variation wiring
  // enabled, not in BUILT_IN_FLAWS. Identity lock: exact same
  // face as her canonical photo, platinum blonde blunt bob
  // with bangs, fair skin tone held as in the canonical
  // photo, full curves, gold rose pendant (her own pendant,
  // not the gold N), no Kaedra measurements or signature
  // features, no tattoo, no billboard lettering.
  "skinny-scarves-ss27-mimic-london": {
    name: "Skinny Scarves SS27 Mimic London",
    outfit:
      "a black lace trim fitted crop top, primary red oversized wide leg culottes with a black belt, a long narrow cobalt blue skinny scarf looped at the neck with a trailing end, a gold rose pendant, and black ankle strap stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing full length on stone steps outside a lamplit London building at night, iron railings, potted shrubs, a street lamp and a red double decker bus behind her",
    pose: "facing the camera with one hand resting on her thigh and legs apart on the steps, confident and in charge",
  },
  "skinny-scarves-ss27-premium-lantana-beach": {
    name: "Skinny Scarves SS27 Premium Lantana Beach",
    outfit:
      "a deep purple and green circuitry embroidered fitted corset top with black lace trim, black oversized wide leg culottes with a black belt and gold hardware, a long narrow violet silk skinny scarf with gold tips looped at the neck, a gold rose pendant, and black ankle strap stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a covered Lantana Beach waterfront terrace at night, green circuitry neon overhead, a lit boutique interior, palm trees and marina water behind her",
    pose: "facing the camera with one hand on her hip and legs apart, confident and in charge",
  },
  // Aloha attire SS27 mimic, Dec 16 2026 12:00 EST hourly
  // fashion run. Trend: Aloha Attire SS27, the new Hawaiian
  // shirt, source W Magazine The 12 Biggest Fashion Trends
  // From the Spring 2027 Runways, published 2026-10-29,
  // https://www.wmagazine.com/fashion/spring-2027-runway-trends-photos
  // naming Loro Piana, Miu Miu and Loewe. Module Aloha Attire
  // Lane Pose Smile. Mimic Tokyo gate 68.1 review against
  // Ember canonical, railed with flaw: skin tone shift paler
  // and cooler than canonical plus slimming hips and bust
  // narrower than canonical full curves; seedable no, never a
  // remix seed, renderVariation blocks it. Pose
  // generated-mimic-d689dce7cb578625, arms extended_side and
  // hand_behind_head, legs step_forward, triadic dominant
  // #111111, Tokyo 02:02 night backlit_rim. Identity lock:
  // exact same face as her canonical photo, platinum blonde
  // blunt bob with bangs, fair skin tone held as in the
  // canonical photo, full curves, gold rose pendant (her own
  // pendant, not the gold N), no Kaedra measurements or
  // signature features, no tattoo, no billboard lettering.
  "aloha-attire-ss27-mimic-tokyo": {
    name: "Aloha Attire SS27 Mimic Tokyo",
    outfit:
      "a black aloha floral button-down shirt with orange hibiscus print and gold buttons, black tailored shorts with lace trim, a gold rose pendant, and black ankle-strap stiletto sandals, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet Tokyo street at night, lamplit storefronts, planters, trees, parked cars and neon reflections on the pavement behind her, backlit rim light",
    pose: "facing the camera with one arm extended at her side, the other hand behind her head and one leg stepped forward, confident and in charge",
  },
  // Short cuts playsuit SS27 pair, Dec 16 2026 06:00 EST hourly
  // fashion run. Trend: short cuts playsuit SS27. Swim and
  // lingerie empty, no placeholder. Mimic gate 69.1 review
  // against Ember canonical, railed with flaw: skin tone paler
  // than canonical, body slimmed against canonical full curves,
  // face parity review; never a remix seed, renderVariation
  // blocks it. Premium gate 96.7 accept against Ember canonical,
  // clean seedable, gold rose pendant, remix and try-on
  // variation wiring enabled, not in BUILT_IN_FLAWS. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in
  // the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo,
  // no billboard lettering.
  "short-cuts-playsuit-ss27-mimic": {
    name: "Short Cuts Playsuit SS27 Mimic",
    outfit:
      "a blush pink collared short-sleeve polo top with black side panels, black lace trim and a small gold N, matching blush high-waisted shorts with oversized flap pockets, gold hardware and black lace trim, a gold rose pendant, and black pointed stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Paris stone terrace beside a glass facade, the Eiffel Tower, Haussmann buildings and a planter of pink roses behind her",
    pose: "facing the camera with one hand at her waistband and legs apart, confident and in charge",
  },
  "short-cuts-playsuit-ss27-premium": {
    name: "Short Cuts Playsuit SS27 Premium",
    outfit:
      "a deep purple belted short-sleeve playsuit with burgundy panels, green circuitry embroidery, gold buttons, a gold belt buckle and a small refined gold N, a gold rose pendant, and black ankle-strap stiletto sandals, premium shelf-ready designer quality",
    setting:
      "standing full length on a marina boardwalk at night, moored yachts, a lit city skyline, string lights and a green neon pillar behind her",
    pose: "facing the camera with one hand on her hip, the other at her collar and legs apart, confident and in charge",
  },
  // Coated co-ord SS27 premium, Dec 16 2026 00:00 EST hourly
  // fashion run. Trend: coated co-ord SS27. Mimic, swim and
  // lingerie could not generate, no placeholder. Premium gate
  // 98.7 accept against Ember canonical, shelf pass, railed
  // with flaw: small gold N lettering on background pillar;
  // never a remix seed, renderVariation blocks it. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in
  // the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo,
  // no billboard lettering.
  "coated-coord-ss27-premium": {
    name: "Coated Co-ord SS27 Premium",
    outfit:
      "a black tailored blazer and matching mini skirt set with painted violet panels, gold buttons and black lace trim, a gold rose pendant, and black ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet pier-side terrace at night, harbor lights, a pier and green neon trim behind her",
    pose: "facing the camera with one hand behind her head and legs apart, confident and in charge",
  },
  // Modern romanticism SS27 pair, Dec 15 2026 18:00 EST hourly
  // fashion run. Trend: modern romanticism SS27. Swim and
  // lingerie could not generate after three sanitize rotations,
  // no placeholder. Mimic gate 98.9 accept against Ember
  // canonical, railed with flaw: skin paler than canonical,
  // slimming vs full curves, N NOUGENAI lettering on glass;
  // never a remix seed, renderVariation blocks it. Premium gate
  // 97.7 accept, shelf pass, railed with flaw: skin paler than
  // canonical, curves slimmer than canonical; never a remix
  // seed, renderVariation blocks it. Identity lock: exact same
  // face as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold
  // rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "modern-romanticism-ss27-mimic": {
    name: "Modern Romanticism SS27 Mimic",
    outfit:
      "a blush floral embroidered layered chiffon evening dress over ivory satin with black lace trim, thin straps, a corset bodice and a high slit, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a rain-streaked glass atrium at night, harbor lights and a green circuitry strip behind her",
    pose: "facing the camera with one hand behind her head and legs crossed, confident and in charge",
  },
  "modern-romanticism-ss27-premium": {
    name: "Modern Romanticism SS27 Premium",
    outfit:
      "a black lace corset gown with deep purple and ivory tulle layers, green trim, gold bead detail, thin straps and a high slit, a gold rose pendant, a small black bag with gold hardware, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a lamplit waterfront promenade at night, a bridge and city skyline behind her, green rim light on her hair",
    pose: "facing the camera with one hand raised in a wave and legs crossed, confident and in charge",
  },
  // Dressy evening jacket SS27 trio, Dec 15 2026 12:00 EST
  // hourly fashion run. Trend: dressy evening jacket SS27.
  // Premium slot could not generate, no placeholder. Mimic
  // gate 98.8 accept against Ember canonical, clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Swim gate 77.6
  // accept, actual matching two-piece set, clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Lingerie gate 76.1
  // accept, railed with flaw: purple evening jacket added
  // over the matching black lace and ivory brocade satin set;
  // never a remix seed, renderVariation blocks it. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in
  // the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo,
  // no billboard lettering.
  "dressy-evening-jacket-ss27-mimic": {
    name: "Dressy Evening Jacket SS27 Mimic",
    outfit:
      "a fitted ivory beaded evening jacket with gold brocade cuffs and embroidery and a small refined gold N on the jacket, worn over a black lace top, dark denim trousers, a gold rose pendant, and black pointed heels, premium shelf-ready designer quality",
    setting:
      "walking full length toward camera through a Tokyo covered arcade at night, lanterns, shopfronts and green neon behind her",
    pose: "facing the camera with both hands raised to her bob and legs crossed mid-stride, confident and in charge",
  },
  "dressy-evening-jacket-ss27-swim": {
    name: "Dressy Evening Jacket SS27 Swim",
    outfit:
      "an actual matching ivory and gold brocade swim-style two-piece set with burgundy and teal trim, black lace detail, thin straps, gold hardware and a high-cut leg, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a Miami Beach plaza in daylight, palm trees, concrete pillars and a marina behind her",
    pose: "facing the camera with one hand at her pendant and the other on her thigh, confident and in charge",
  },
  "dressy-evening-jacket-ss27-lingerie": {
    name: "Dressy Evening Jacket SS27 Lingerie",
    outfit:
      "a purple evening jacket with green circuitry embroidery, gold trim and a small refined gold N on the jacket, worn open over a matching black lace and ivory brocade satin lingerie two-piece set with thin straps, lace trim and gold hardware, a gold rose pendant, black lace-top stockings, and black heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a London lamplit promenade at night, street lamps and classical buildings behind her, green rim light on her hair and hip",
    pose: "facing the camera with both hands raised to her bob and legs crossed, confident and in charge",
  },
  // Earn your pin stripes SS27 trio, Dec 15 2026 06:00 EST hourly
  // fashion run. Trend: earn your pin stripes SS27. Lingerie slot
  // could not generate after sanitize rotation, no placeholder.
  // Mimic gate 64.1 review against Ember canonical, railed with
  // flaw: face drift risk; never a remix seed, renderVariation
  // blocks it. Premium gate 99.3 accept, shelf pass, clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Swim gate 99.0
  // accept, actual matching two-piece, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Identity lock: exact same face
  // as her canonical photo, platinum blonde blunt bob with bangs,
  // fair skin tone held as in the canonical photo, gold rose
  // pendant (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "pin-stripes-ss27-mimic": {
    name: "Pin Stripes SS27 Mimic",
    outfit:
      "a pink pin stripe glossy satin shirt with an exaggerated white collar and deep burgundy fan pleated cuffs with gold buttons, matching pink pin stripe trousers with black lace trim, a gold rose pendant, and black ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "posed on a rooftop parapet at night, ocean, beach, palm avenue and city lights behind her, green neon glow at the edge",
    pose: "facing the camera with one foot raised on the parapet and one hand on her hip, confident and in charge",
  },
  "pin-stripes-ss27-premium": {
    name: "Pin Stripes SS27 Premium",
    outfit:
      "a pale pin stripe satin shirt with black lace, deep purple satin sleeves and a white collar, deep purple pin stripe trousers with gold hardware, a small refined gold N, a gold rose pendant, and black heels with gold detail, premium shelf-ready designer quality",
    setting:
      "standing full length on a rooftop terrace at night, lit city skyline and domed capitol building behind her",
    pose: "facing the camera with both hands raised to her bob and legs crossed, confident and in charge",
  },
  "pin-stripes-ss27-swim": {
    name: "Pin Stripes SS27 Swim",
    outfit:
      "an actual matching pink pin stripe swim-style two-piece set with burgundy trim, gold hardware, thin straps and a high-cut leg, a small gold N on the bottom, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting: "standing full length on a palm-lined avenue in daylight",
    pose: "facing the camera with arms raised and crossed overhead and legs crossed, confident and in charge",
  },
  // Snazzy jeans SS27 quattro, Dec 15 2026 00:00 EST hourly fashion
  // run. Trend: snazzy jeans SS27, embellished indigo denim.
  // Mimic gate 67.3 review against Ember canonical, no visual
  // flaw, clean seedable, remix enabled, not in BUILT_IN_FLAWS.
  // Premium gate 99.0 accept, shelf pass, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Swim gate 73.9 accept, railed
  // with flaw: garment substitution, jeans worn open over
  // matching bottom instead of actual swim-style two-piece set;
  // never a remix seed, renderVariation blocks it. Lingerie gate
  // 98.5 accept, shelf fail for slot, railed with flaw: garment
  // substitution, corset top with embellished jeans instead of
  // actual lingerie two-piece set, repeated small N marks on
  // waistband, unreadable background awning lettering; never a
  // remix seed, renderVariation blocks it. Identity lock: exact
  // same face as her canonical photo, platinum blonde blunt bob
  // with bangs, fair skin tone held as in the canonical photo,
  // gold rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "snazzy-jeans-ss27-mimic": {
    name: "Snazzy Jeans SS27 Mimic",
    outfit:
      "a black lace fitted top with a sheer lace midriff, indigo straight leg jeans with silver sequin floral embroidery and beading, a small refined gold N on the bodice, a gold rose pendant, and black knee boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing in a rainy glass pavilion at night, lit Paris buildings behind her, green neon glow at the edge",
    pose: "facing the camera with arms crossed at her waist and one hand on her thigh, confident and in charge",
  },
  "snazzy-jeans-ss27-premium": {
    name: "Snazzy Jeans SS27 Premium",
    outfit:
      "a black lace and deep purple silk top with emerald and green circuitry trim, indigo embellished jeans with purple shard sequins, gold beading and hardware and green circuitry side trim, a small refined gold N on the bodice, a gold rose pendant, and black lace heels with gold ankle hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a rainy wooden pier boardwalk at night, warm string lights and water behind her",
    pose: "facing the camera with both hands raised to her bob, confident and in charge",
  },
  "snazzy-jeans-ss27-swim": {
    name: "Snazzy Jeans SS27 Swim",
    outfit:
      "a lace trimmed quilted top with green floral embroidery, embellished straight leg jeans worn open over a matching bottom with gold and green floral embroidery, a small gold N on the jeans, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on sunlit stone steps, palm trees and a city skyline behind her",
    pose: "facing the camera with one arm crossed at her waist, confident and in charge",
  },
  "snazzy-jeans-ss27-lingerie": {
    name: "Snazzy Jeans SS27 Lingerie",
    outfit:
      "a black lace and deep purple satin corset top with gold circuitry embroidery, embellished straight leg jeans with gold and green circuitry embroidery, a gold rose pendant, and black heels, premium shelf-ready designer quality",
    setting:
      "standing full length outside a lit hotel entrance at night, green neon circuitry column and awning behind her",
    pose: "facing the camera with hands behind her back and legs crossed, confident and in charge",
  },
  // Gingham SS27 quattro, Dec 14 2026 18:00 EST hourly fashion
  // run. Trend: gingham SS27, red and ivory gingham satin panels.
  // Mimic v2 gate 87.1 accept against Ember canonical, railed
  // with flaw: slimming, silhouette, waist, hips and legs read
  // slimmer than canonical full curves, skin tone shift, skin
  // reads paler than canonical; never a remix seed,
  // renderVariation blocks it. Premium gate 83.2 accept, shelf
  // pass, railed with flaw: slimming, silhouette and legs read
  // slimmer than canonical full curves; never a remix seed,
  // renderVariation blocks it. Swim gate 77.5 accept, clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Lingerie v2
  // gate 86.2 accept, clean seedable, shelf pass, remix
  // enabled, not in BUILT_IN_FLAWS. Identity lock: exact same
  // face as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold
  // rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "gingham-ss27-mimic": {
    name: "Gingham SS27 Mimic",
    outfit:
      "a black lace long-sleeve midi dress with a navy satin panel, a red and ivory gingham satin sash tied in a bow at the waist, a small refined gold N on the bodice, a gold rose pendant, black lace stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet Paris street at night, lit shopfronts, bicycles and warm street lamps behind her, green neon glow at the edge",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and in charge",
  },
  "gingham-ss27-premium": {
    name: "Gingham SS27 Premium",
    outfit:
      "a black lace and deep purple silk long-sleeve dress with green circuitry trim, gingham satin skirt panels, gold hardware, a small refined gold N on the bodice, a gold rose pendant, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a seaside promenade at dusk, ocean and railing beside her, lampposts and cafe lights behind her",
    pose: "facing the camera with one arm across her waist and legs crossed, confident and in charge",
  },
  "gingham-ss27-swim": {
    name: "Gingham SS27 Swim",
    outfit:
      "a red gingham fitted swim-style two-piece set with ivory trim, black lace edging, thin straps, high-cut leg, gold hardware and a small refined gold N on the bottom, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet city street at night, green circuitry neon wall and lit shopfronts behind her",
    pose: "facing the camera with arms at her sides and legs crossed, confident and in charge",
  },
  "gingham-ss27-lingerie": {
    name: "Gingham SS27 Lingerie",
    outfit:
      "a black lace and red and ivory gingham satin lingerie two-piece set with ivory lace trim, thin straps, gold hardware and small refined gold N marks, a gold rose pendant, black lace top stockings with ivory lace bands, and black ankle-strap heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet city street at night in light rain, green circuitry neon wall and skyline lights behind her",
    pose: "facing the camera with both hands raised by her hair and legs crossed, confident and in charge",
  },
  // Soft serve pastels SS27 trio, Dec 14 2026 12:00 EST hourly
  // fashion run. Trend: soft serve pastels SS27, lilac and butter
  // yellow pastel panels. Swim slot could not generate, no
  // placeholder. Mimic gate 84.2 accept against Ember canonical,
  // railed with flaw: skin reads fairer than canonical; never a
  // remix seed, renderVariation blocks it. Premium gate 80.7
  // accept, clean seedable, shelf borderline noted, remix
  // enabled, not in BUILT_IN_FLAWS. Lingerie gate 93.4 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "soft-serve-pastels-ss27-mimic": {
    name: "Soft Serve Pastels SS27 Mimic",
    outfit:
      "a black lace mini dress with a lilac satin sash bow at the waist, a butter yellow satin panel, a small refined gold N on the bodice, a gold rose pendant, and black lace ankle boots with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a covered marina boardwalk in light rain, boats and water behind her, green neon strip overhead",
    pose: "facing the camera with hands behind her back and legs crossed, confident and in charge",
  },
  "soft-serve-pastels-ss27-premium": {
    name: "Soft Serve Pastels SS27 Premium",
    outfit:
      "a purple satin and black lace dress with lilac and butter yellow pastel panels, emerald and gold trim, a small refined gold N on the bodice, a gold rose pendant, and black ankle-strap heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a covered marina boardwalk at night in the rain, boats, water and city lights behind her, green circuitry neon wall beside her",
    pose: "facing the camera with arms crossed in front and legs apart, confident and in charge",
  },
  "soft-serve-pastels-ss27-lingerie": {
    name: "Soft Serve Pastels SS27 Lingerie",
    outfit:
      "a black lace and lilac satin lingerie set with butter yellow trim, thin straps, gold hardware, a small refined gold N on the strap, a gold rose pendant, black lace top stockings with lilac lace bands, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a stone arcade at dusk, cafe lights and cobblestones behind her, green neon strip on a pillar",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and in charge",
  },
  // Fancy footwork SS27 quattro, Dec 14 2026 10:00 EST hourly
  // fashion run. Trend: fancy footwork SS27, embellished satin
  // mules with rosettes and jeweled cabochons. Mimic gate 85.1
  // accept against Ember canonical, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Premium gate 78.2 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Swim v2 gate 97.4 accept, clean seedable,
  // shelf pass, remix enabled, not in BUILT_IN_FLAWS. Lingerie
  // v2 gate 74.6 accept, shelf pass, railed with flaw: tiny
  // tattoo-like mark on raised right wrist; never a remix seed,
  // renderVariation blocks it. Identity lock: exact same face
  // as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold
  // rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "fancy-footwork-mimic": {
    name: "Fancy Footwork Mimic",
    outfit:
      "a black lace mini dress with an ivory satin sash bow at the waist, a small refined gold N on the bodice, a gold rose pendant, black lace tights, and black satin mules with scarlet rosettes, jeweled centers and gold bead charms, premium shelf-ready designer quality",
    setting:
      "standing full length on a tree-lined Paris cobblestone avenue at golden hour, classical stone buildings and lampposts behind her",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  "fancy-footwork-premium": {
    name: "Fancy Footwork Premium",
    outfit:
      "a black lace and deep purple silk dress with emerald trim, green circuitry detail, a small refined gold N on the bodice, a gold rose pendant, purple patterned tights, and black satin mules with purple rosettes, jeweled cabochons and bead charms, premium shelf-ready designer quality",
    setting:
      "standing full length on a coastal terrace with a glass railing, palm trees, beach and ocean behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "fancy-footwork-swim": {
    name: "Fancy Footwork Swim",
    outfit:
      "a scarlet, ivory and teal fitted swim-style two-piece set with scarlet rosette trim, thin straps, high-cut leg, gold trim and a small refined gold N, a gold rose pendant, black lace ankle socks, and black satin mules with rosettes and jeweled cabochons, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet Tokyo arcade street at night, lanterns, shopfronts and a green circuitry pillar behind her",
    pose: "facing the camera with one hand on her hip, the other raised by her hair, and legs crossed, confident and in charge",
  },
  "fancy-footwork-lingerie": {
    name: "Fancy Footwork Lingerie",
    outfit:
      "a black lace and ivory satin lingerie two-piece set with scarlet rosette motif, thin straps, lace trim and gold hardware, a gold rose pendant, black lace ankle socks, and black satin mules with rosettes and jeweled cabochons, premium shelf-ready designer quality",
    setting:
      "standing full length on a New York terrace in daylight, glass railing, olive trees and the skyline behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  // Practical matters SS27 shell windbreaker trio, Dec 14 2026
  // 08:00 EST hourly fashion run. Trend: practical matters SS27
  // shell windbreaker. Mimic slot empty, no placeholder railed.
  // Premium gate 97.3 accept against Ember canonical, clean
  // seedable, shelf pass, gold rose pendant, remix enabled, not
  // in BUILT_IN_FLAWS. Swim gate 69.3 review, railed with flaw:
  // skin tone shift, body reads tanned and bronzed against fair
  // canonical skin, weak face match; never a remix seed,
  // renderVariation blocks it. Lingerie gate 77.9 accept, clean
  // seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "shell-windbreaker-premium": {
    name: "Shell Windbreaker Premium",
    outfit:
      "a black glossy shell windbreaker jacket with green circuitry trim, gold hardware and a small refined gold N on the jacket, open over a purple satin and black lace dress, a gold rose pendant, black lace stockings, and black buckled boots, premium shelf-ready designer quality",
    setting:
      "standing on a pier terrace by the water under a cloudy sky, railing, palm trees and coastal buildings behind her",
    pose: "facing the camera with both hands in her hair, confident and in charge",
  },
  "shell-windbreaker-swim": {
    name: "Shell Windbreaker Swim",
    outfit:
      "a cropped teal glossy shell windbreaker jacket with green circuitry trim and a small refined gold N on the jacket, worn open over the shoulders, a red and teal fitted swim-style two-piece set with black lace trim, thin straps, high-cut leg and gold hardware, a gold rose pendant, and black strappy heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Washington DC rooftop at golden light, Capitol dome and Washington Monument behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "shell-windbreaker-lingerie": {
    name: "Shell Windbreaker Lingerie",
    outfit:
      "a purple glossy shell windbreaker jacket with green circuitry trim and a small refined gold N on the jacket, worn open over the shoulders, an ivory satin and black lace lingerie two-piece set with red ribbon motif, a gold rose pendant, black lace-top stockings, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a London terrace with potted olive trees, a glass railing, the river and the London skyline behind her",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  // Regency costume drama SS27 trio, Dec 14 2026 06:00 EST
  // hourly fashion run. Trend: regency costume drama SS27.
  // Swim slot empty, no placeholder railed. Mimic v2 gate 80.9
  // accept against Ember canonical, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Premium gate 95.6 accept,
  // clean seedable, shelf pass, gold rose pendant, remix
  // enabled, not in BUILT_IN_FLAWS. Lingerie gate 69.6 review,
  // railed with flaw: garment substitution, corset with lace
  // peplum overskirt instead of clearly separate two-piece set;
  // never a remix seed, renderVariation blocks it. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in the
  // canonical photo, gold rose pendant (her own pendant, not
  // the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "regency-mimic": {
    name: "Regency Mimic",
    outfit:
      "an ivory frock coat jacket with gold frogging and a small refined gold N on the jacket over a black lace corseted puffball dress with a tiered black lace skirt, a gold rose pendant, black sheer stockings, and black buckled loafers, premium shelf-ready designer quality",
    setting:
      "standing full length on a tree-lined Paris avenue in daylight, classical stone buildings and lampposts behind her, green rim light on her hair",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  "regency-premium": {
    name: "Regency Premium",
    outfit:
      "a purple corseted puffball dress with a burgundy satin center panel, green circuitry panels, gold buckles, black lace short sleeves, a gold rose pendant, and burgundy buckled loafers, premium shelf-ready designer quality",
    setting:
      "standing full length on a rooftop terrace at night, glass railing, planters with purple flowers, a lantern, city and coastal lights behind her, green rim light on her hair and arm",
    pose: "facing the camera with one hand on her hip, the other arm extended, confident and in charge",
  },
  "regency-lingerie": {
    name: "Regency Lingerie",
    outfit:
      "an ivory and black lace corset with burgundy bows, gold clasps, green circuitry and purple shard detail and a lace peplum overskirt over a black lace bottom, garter straps, black stockings with ivory lace bands and burgundy bows, a gold rose pendant, and a black buckled heel, premium shelf-ready designer quality",
    setting:
      "leaning against a stone pillar in a sunlit arched plaza, palm trees and classical buildings behind her",
    pose: "facing the camera with one hand at her chest, the other on her thigh and legs crossed, confident and in charge",
  },
  // Dalmatian print SS27 trio, Dec 14 2026 04:00 EST hourly
  // fashion run. Trend: dalmatian print SS27. Swim slot empty
  // after rotation, no placeholder railed. Mimic v2 gate 88.8
  // accept against Ember canonical, clean seedable, shelf pass,
  // remix enabled, not in BUILT_IN_FLAWS. Premium gate 98.0
  // accept, clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Lingerie gate 91.2 accept, shelf pass,
  // railed with flaw: gold N pendant at neck instead of gold
  // rose pendant; never a remix seed, renderVariation blocks
  // it. Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held as
  // in the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "dalmatian-mimic": {
    name: "Dalmatian Mimic",
    outfit:
      "a black dalmatian spot fitted midi dress with black lace long sleeves, a deep lace-trimmed neckline, an ivory spotted pony-hair waist panel, a small refined gold N on the bodice, a gold rose pendant, a spotted clutch, and scarlet loafers with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Dubai marina boardwalk in daylight, yachts, a metal railing and the city skyline behind her, green rim light on her hair and arm",
    pose: "facing the camera with both hands behind her back and legs crossed, confident and in charge",
  },
  "dalmatian-premium": {
    name: "Dalmatian Premium",
    outfit:
      "a black lace bodice and long lace sleeves with a deep purple satin skirt with ivory dalmatian spot panels, green circuitry trim, gold hardware, a small refined gold N on the lapel, a gold rose pendant, a spotted handbag with gold hardware, and black loafers with spotted heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a wooden pier shelter at night in the rain, green circuitry neon, hanging bulbs, wet boards, dark water and moored boats behind her",
    pose: "facing the camera with one hand behind her head, the other at her chest and legs crossed, confident and in charge",
  },
  "dalmatian-lingerie": {
    name: "Dalmatian Lingerie",
    outfit:
      "a black and deep purple lace lingerie two-piece set with a dalmatian spot motif, garter straps, gold hardware, black lace stockings, a spotted handbag with a gold rose charm, and black loafers with spotted toes, premium shelf-ready designer quality",
    setting:
      "standing full length inside a glass conservatory in the rain, green circuitry frames, planters and classical buildings behind her",
    pose: "facing the camera with both hands in her hair and legs apart, confident and in charge",
  },
  // A drop in the ocean SS27 quattro, Dec 14 2026 02:00 EST
  // hourly fashion run. Trend: a drop in the ocean SS27.
  // Mimic gate 87.2 accept against Ember canonical, clean
  // seedable, shelf pass, remix enabled, not in BUILT_IN_FLAWS.
  // Premium gate 98.5 accept, clean seedable, shelf pass, remix
  // enabled, not in BUILT_IN_FLAWS. Swim v2 gate 85.0 accept,
  // shelf pass, railed with flaw: faint tattoo-like mark on
  // raised right wrist; never a remix seed, renderVariation
  // blocks it. Lingerie gate 98.7 accept, shelf pass, railed
  // with flaw: gold rose pendant not visible, faint tattoo-like
  // wrist marks; never a remix seed, renderVariation blocks it.
  // Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held as
  // in the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "ocean-mimic": {
    name: "Ocean Mimic",
    outfit:
      "a black liquid satin drape fitted dress with rippling drape, an aquamarine side panel, a black lace bodice, coral bead and shell detail, a small refined gold N on the bodice, a gold rose pendant, and scarlet pointed heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a marina boardwalk at night, moored boats, dock lights, string bulbs and dark water behind her, green rim light on her hair and arm",
    pose: "facing the camera with both arms behind her back and legs crossed, confident and in charge",
  },
  "ocean-premium": {
    name: "Ocean Premium",
    outfit:
      "a deep purple satin and black lace liquid drape dress with green circuitry accent, gold hardware, a coral bead hem, shell detail, a gold rose pendant, and black ankle-strap heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length under a covered stone arcade at night, hanging lanterns, columns, a green circuitry light panel and wet pavement behind her",
    pose: "facing the camera with one hand on her hip, the other on her thigh and legs crossed, confident and in charge",
  },
  "ocean-swim": {
    name: "Ocean Swim",
    outfit:
      "a black, turquoise and coral color block swim-style two-piece set with coral bead trim, shell detail, gold trim, thin straps, a high-cut leg, a small refined gold N on the top, a gold rose pendant, and black strappy heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Dubai terrace in daylight, glass railing, planters and the city skyline behind her",
    pose: "facing the camera with one hand raised to her hair, the other across her waist and legs apart, confident and in charge",
  },
  "ocean-lingerie": {
    name: "Ocean Lingerie",
    outfit:
      "a black lace lingerie two-piece set with a purple liquid satin drape panel, coral bead trim, shell detail, garter straps, black lace-top stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a marina boardwalk at night, moored boats, dock lights, string bulbs, a life ring and a green light strip behind her",
    pose: "facing the camera with both arms raised overhead and legs crossed, confident and in charge",
  },
  // Asymmetrical modular construction SS27 trio, Dec 14 2026
  // 00:00 EST hourly fashion run. Trend: asymmetrical modular
  // construction SS27. Mimic slot empty after rotation, no
  // placeholder railed. Premium gate 99.6 accept against Ember
  // canonical, clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Swim gate 92.3 accept, shelf pass, railed
  // with flaw: tattoo mark on inner raised wrist; never a remix
  // seed, renderVariation blocks it. Lingerie gate 89.9 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "asymmetrical-modular-ss27-premium-nyc": {
    name: "Asymmetrical Modular Premium NYC",
    outfit:
      "an asymmetric black lace and deep purple satin modular dress with diagonal gold zips, purple shard panels, green circuitry embroidery, a deconstructed shoulder panel, a tieable side hem, a small refined gold N on the bodice, a gold rose pendant, and black ankle-strap heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length under a New York City stone arcade at night, arches, hanging bulbs, green neon trim and wet pavement behind her",
    pose: "facing the camera with one arm raised overhead, hand above her head, the other hand on her thigh and legs crossed, confident and in charge",
  },
  "asymmetrical-modular-ss27-swim-lantana": {
    name: "Asymmetrical Modular Swim Lantana",
    outfit:
      "a coral pink, chartreuse and teal color block swim-style two-piece set with an asymmetric diagonal gold zip, gold rose chain detail, black lace trim, thin straps, tie sides, a high-cut leg, a small refined gold N on the bottom, a gold rose pendant, and black ankle-strap heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Lantana Beach marina boardwalk at night, moored boats, dock lights, string bulbs, dark water and a green circuitry light panel behind her, green rim light on her hair and leg",
    pose: "facing the camera with one hand raised in a wave, the other relaxed at her side and legs apart, confident and in charge",
  },
  "asymmetrical-modular-ss27-lingerie-tokyo": {
    name: "Asymmetrical Modular Lingerie Tokyo",
    outfit:
      "a black lace and satin lingerie set with thin straps, gold zip hardware, lace trim and garter straps, an asymmetric deep purple satin drape panel with green circuitry embroidery, gold zip hardware, tieable ribbons and a small refined gold N on the drape, a gold rose pendant, black lace-top stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Tokyo rooftop terrace in daylight, glass railing, planters, green light strip, city skyline and tiled temple roof behind her",
    pose: "facing the camera with arms crossed in front and legs crossed, confident and in charge",
  },
  // Lace crochet openwork SS27 quattro, Dec 13 2026 22:00 EST
  // hourly fashion run. Trend: lace and crochet openwork SS27.
  // Mimic gate 95.1 accept against Ember canonical, clean
  // seedable, shelf pass, remix enabled, not in BUILT_IN_FLAWS.
  // Premium gate 99.0 accept, clean seedable, shelf pass, remix
  // enabled, not in BUILT_IN_FLAWS. Swim v2 gate 84.9 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS; the v1 swim take was superseded and not
  // railed. Lingerie v2 gate 71.2 accept, clean seedable, shelf
  // pass, remix enabled, not in BUILT_IN_FLAWS; the v1 lingerie
  // take was superseded and not railed. Identity lock: exact
  // same face as her canonical photo, platinum blonde blunt bob
  // with bangs, fair skin tone held as in the canonical photo,
  // gold rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "lacecrochet-ss27-mimic-dc": {
    name: "Lace Crochet Mimic DC",
    outfit:
      "a black lace fitted midi dress with ivory crochet openwork panels, broderie anglaise detail, red floral detail, short ivory crochet sleeves, a small refined gold N on the bodice, a gold rose pendant, and scarlet ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing full length on wide illuminated stone steps in Washington DC at night, classical buildings and street lamps behind her, green rim light on her hair and arm",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "lacecrochet-ss27-premium-lakeworth": {
    name: "Lace Crochet Premium Lake Worth",
    outfit:
      "a deep purple satin fitted dress with ivory crochet openwork side panels, green circuitry trim, a gold front zipper, a gold belt, gold hardware, a small refined gold N on the bodice, a gold rose pendant, and gold thigh straps, premium shelf-ready designer quality",
    setting:
      "standing under a covered Lake Worth pier arcade at night, wooden posts, hanging bulbs, green neon light and dark water behind her, green rim light on her hair",
    pose: "facing the camera with both hands raised to her hair, confident and in charge",
  },
  "lacecrochet-ss27-swim-london": {
    name: "Lace Crochet Swim London",
    outfit:
      "a black, ivory and scarlet lace and crochet openwork swim-style two-piece set with thin straps, gold chain, gold trim and a high-cut leg, a small refined gold N on the bottom, a gold rose pendant, and black ankle-strap heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length beside a London glass facade at night, green neon reflections, wet pavement, street lamps and a red bus behind her, green rim light on her hair and leg",
    pose: "facing the camera with one hand in her hair, the other across her waist and legs crossed, confident and in charge",
  },
  "lacecrochet-ss27-lingerie-dubai": {
    name: "Lace Crochet Lingerie Dubai",
    outfit:
      "a black lace and satin lingerie set with ivory crochet openwork and deep purple floral embroidery, thin straps, lace trim, gold hardware and small refined gold N details, a gold rose pendant, black lace-top stockings, and black ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Dubai terrace at blue hour, planters, lanterns and the city skyline behind her, green rim light on her hair and arm",
    pose: "facing the camera with one hand raised in a wave, the other on her thigh and legs crossed, confident and in charge",
  },
  // Polka dots SS27 quattro, Dec 13 2026 20:00 EST hourly
  // fashion run. Trend: polka dots SS27. Mimic gate 91.9 accept
  // against Ember canonical, clean seedable, shelf pass, remix
  // enabled, not in BUILT_IN_FLAWS. Premium gate 58.8 review,
  // shelf pass, railed with flaw: gate review face parity below
  // accept; never a remix seed, renderVariation blocks it. Swim
  // gate 89.1 accept, shelf pass, railed with flaw: skin warmer
  // and more bronzed than canonical fair, hips exaggerated full;
  // never a remix seed, renderVariation blocks it. Lingerie gate
  // 76.1 accept, clean seedable, shelf pass, remix enabled, not
  // in BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "polkadots-ss27-mimic-nyc": {
    name: "Polka Dots Mimic NYC",
    outfit:
      "a black lace fitted dress with large white polka dots and small scarlet dot accents, thin straps with gold hardware, a gold rose pendant, and scarlet pointed heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a New York City hotel porte-cochere at night, stone pillars, wall lanterns, planters, wet pavement and city lights behind her, green rim light on her hair",
    pose: "facing the camera with one hand at her pendant, the other on her hip and legs crossed, confident and in charge",
  },
  "polkadots-ss27-premium-lantana": {
    name: "Polka Dots Premium Lantana",
    outfit:
      "a deep purple satin fitted dress with white and green polka dots, black lace sleeves and neckline trim, green circuitry piping, a front gold zip, a thin gold belt, a small refined gold N on the bodice, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing under a Lantana covered arcade at night, stone arches, columns, hanging lanterns, palm trees and the ocean behind her, green rim light on her hair",
    pose: "facing the camera with both hands raised to her hair, confident and in charge",
  },
  "polkadots-ss27-swim-tokyo": {
    name: "Polka Dots Swim Tokyo",
    outfit:
      "a black lace swim-style two-piece set with small white polka dots and scarlet, purple and green color block panels, thin straps, gold hardware and a high-cut leg, a gold rose pendant, black lace-top stockings, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a Tokyo covered marina walkway in daylight rain, concrete pillars, wet pavement, moored boats, water and city buildings behind her, green rim light on her hair",
    pose: "facing the camera with arms extended to her sides and legs crossed, confident and in charge",
  },
  "polkadots-ss27-lingerie-london": {
    name: "Polka Dots Lingerie London",
    outfit:
      "a deep purple and black lace and satin lingerie two-piece set with a small white and purple polka dot motif, gold hardware and garter straps, a gold rose pendant, and black polka dot lace-top stockings, premium shelf-ready designer quality",
    setting:
      "standing on a London rooftop terrace at night, string bulbs, a green circuitry panel, planters, lavender, railings and the lit city skyline behind her",
    pose: "facing the camera with both hands behind her back and legs together, confident and in charge",
  },
  // Statement skirt SS27 quattro, Dec 13 2026 18:00 EST hourly
  // fashion run. Trend: statement skirt SS27. Mimic gate 84.6
  // accept against Ember canonical, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Premium gate 98.4 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Swim gate 87.9 accept, railed with flaw:
  // garment substitution, bottom reads as pleated skirt so
  // actual two-piece bottom not visible, small N marks on
  // skirt and heels; never a remix seed, renderVariation
  // blocks it. Lingerie gate 99.1 accept, clean seedable,
  // shelf pass, remix enabled, not in BUILT_IN_FLAWS.
  // Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held
  // as in the canonical photo, gold rose pendant (her own
  // pendant, not the gold N), no slimming, no hip locking,
  // no tattoo, no billboard lettering.
  "statementskirt-ss27-mimic-nyc": {
    name: "Statement Skirt SS27 Mimic NYC",
    outfit:
      "a simple black lace fitted top with lace straps, a sculptural pleated violet A-line statement skirt with scarlet pleated panels and gold zip and buckle hardware, a gold rose pendant, and scarlet ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a New York City rooftop terrace at night, string lights, railings, planters and the lit skyline behind her, green rim light on her hair and arm",
    pose: "facing the camera with arms relaxed at her sides, confident and in charge",
  },
  "statementskirt-ss27-premium-tokyo": {
    name: "Statement Skirt SS27 Premium Tokyo",
    outfit:
      "a black lace fitted corset top with green trim, a sculptural pleated deep purple satin statement skirt with shard panels, green circuitry embroidery, gold buttons and a high slit, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a Tokyo covered terrace in the rain, wooden pillars, bonsai trees, wet stone and the city behind her",
    pose: "facing the camera with both arms raised overhead and legs crossed, confident and in charge",
  },
  "statementskirt-ss27-swim-palmbeach": {
    name: "Statement Skirt SS27 Swim Palm Beach",
    outfit:
      "a black lace and violet scarlet color block top with thin straps and gold trim, a pleated violet and scarlet skirt, a gold rose pendant at the top center, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Palm Beach lamplit promenade at night, palm trees, shopfronts, awnings and cafe tables behind her, green rim light on her hair and arm",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "statementskirt-ss27-lingerie-paris": {
    name: "Statement Skirt SS27 Lingerie Paris",
    outfit:
      "a black lace and deep purple satin lingerie set with pleated statement panel detail, scarlet pleated hem, lace trim and gold hardware, a gold rose pendant, and black lace-top stockings, premium shelf-ready designer quality",
    setting:
      "standing beside a Paris glass facade at night, green circuitry reflections, a wet street, lit buildings and the Eiffel Tower in the distance behind her, green rim light on her hair and arm",
    pose: "facing the camera with arms crossed in front and one hand on her thigh, confident and in charge",
  },
  // Royalberry quattro, Dec 13 2026 16:00 EST hourly fashion
  // run. Trend: royalberry purple with berry red SS27. Mimic gate
  // 83.6 accept against Ember canonical, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Premium gate 98.4 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Swim gate 85.3 accept, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Lingerie gate 76.9 accept,
  // clean seedable, shelf pass, remix enabled, not in
  // BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "royalberry-mimic-london": {
    name: "Royalberry Mimic London",
    outfit:
      "a royalberry purple satin fitted top with black lace trim and thin straps, a berry red satin mini skirt, a gold rose pendant, black lace-top stockings, and berry red heels with gold ankle detail, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet London cobblestone street at night, lampposts, lit shopfronts, trees and a green neon storefront behind her, green rim light on her hair and arm",
    pose: "facing the camera with both hands raised behind her head and legs crossed, confident and in charge",
  },
  "royalberry-premium-tokyo": {
    name: "Royalberry Premium Tokyo",
    outfit:
      "a deep royalberry purple satin premium corset top with black lace trim, green circuitry accent trim, gold piping, gold buttons and a small refined gold N on the garment, a berry red satin mini skirt with black lace trim and gold buckle and zip hardware, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on a Tokyo covered terrace at night in the rain, hanging lanterns, a green circuitry light panel and the city skyline behind her, green rim light on her hair and arm",
    pose: "facing the camera with both hands behind her back and legs crossed, confident and in charge",
  },
  "royalberry-swim-nyc": {
    name: "Royalberry Swim NYC",
    outfit:
      "a royalberry purple and berry red fitted swim-style two-piece set with black lace trim, thin straps, gold trim, a high-cut leg and small refined gold N details on the straps, a gold rose pendant, and black strappy heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a New York City rooftop terrace in golden light, potted olive trees, glass railing and the city skyline behind her",
    pose: "facing the camera with both hands raised to her hair and legs crossed, confident and in charge",
  },
  "royalberry-lingerie-lantana": {
    name: "Royalberry Lingerie Lantana",
    outfit:
      "a royalberry purple satin and black lace lingerie set with berry red satin, thin straps, lace trim, gold hardware and a small refined gold N at the center, a gold rose pendant, black lace-top stockings, and black lace heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Lantana Beach oceanfront terrace in daylight, palm trees, beach, ocean, sailboats and coastal buildings behind her, green rim light on her hair and arm",
    pose: "facing the camera with one hand on her hip, the other relaxed at her side and legs crossed, confident and in charge",
  },
  // Tailored jackets pair, Dec 13 2026 14:00 EST hourly fashion
  // run. Trend: tailored jackets SS27. Mimic and premium slots
  // empty after rotation, no placeholders. Swim gate 66.6 review
  // against Ember canonical, railed with flaw: weak face match;
  // never a remix seed, renderVariation blocks it. Lingerie gate
  // 84.0 accept, clean seedable, shelf pass, remix enabled, not
  // in BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "tailoredjacket-swim-lakeworth": {
    name: "Tailored Jacket Swim Lake Worth",
    outfit:
      "a navy double-breasted tailored jacket with gold piping, gold buttons and a small refined gold N on the chest worn open over a gold swim-style two-piece set with black lace trim, blue side panels and a high-cut leg, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "walking full length toward camera on a Lake Worth waterfront promenade in daylight, wooden posts, rope railing, water, a pier and moored boats behind her, green rim light on her jacket",
    pose: "facing the camera with both hands holding the jacket fronts and legs crossed mid-stride, confident and in charge",
  },
  "tailoredjacket-lingerie-nyc": {
    name: "Tailored Jacket Lingerie NYC",
    outfit:
      "a purple cropped double-breasted tailored jacket with green circuitry lapels and pattern, gold trim and gold buttons worn open over a black lace lingerie set with thin straps, lace trim and gold hardware, a gold rose pendant, black lace-top stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on New York City brownstone steps in golden light, stone stoops, planters, trees and the street behind her, green rim light on her jacket",
    pose: "facing the camera with one arm crossed at her waist, the other hand on her thigh and legs crossed, confident and in charge",
  },
  // Fringe benefits quattro, Dec 13 2026 12:00 EST hourly fashion
  // run. Trend: fringe benefits SS27, tactile layered fringe tiers.
  // Mimic gate 87.2 accept against Ember canonical, clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Premium gate 83.2 accept,
  // clean seedable, remix enabled, not in BUILT_IN_FLAWS. Swim gate
  // 97.6 accept, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Lingerie gate 93.7 accept, clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Identity lock: exact same
  // face as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold rose
  // pendant (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "fringebenefits-mimic-nyc": {
    name: "Fringe Benefits Mimic NYC",
    outfit:
      "a black lace fitted top with lace trim, a black and pink elliptical skirt with layered tactile fringe tiers, gold chain detail and a small refined gold N at the waistband, a gold rose pendant, and black pointed heels with gold heel detail, premium shelf-ready designer quality",
    setting:
      "standing full length on a New York City plaza in daylight, stone buildings, bare trees and towers behind her, green rim light on her hair and arm",
    pose: "facing the camera with both hands raised behind her head and legs crossed, confident and in charge",
  },
  "fringebenefits-premium-lakeworth": {
    name: "Fringe Benefits Premium Lake Worth",
    outfit:
      "a deep purple silk and black lace premium top with emerald trim, thin straps and gold hardware, a layered purple fringe tier skirt over black lace with emerald trim and small refined gold N details at the waistband, a gold rose pendant, black lace-top stockings, and black strappy heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on the Lake Worth Pier boardwalk in daylight, wooden rails, water and boats behind her",
    pose: "facing the camera with both hands raised to her hair and legs apart, confident and in charge",
  },
  "fringebenefits-swim-paris": {
    name: "Fringe Benefits Swim Paris",
    outfit:
      "a burgundy and teal fitted swim-style two-piece set with black lace detail, thin straps, gold trim, a high-cut leg and a small refined gold N on the top, layered fringe side panels at both hips with gold tassel tips, a gold rose pendant, black lace-top stockings, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Paris street at night, wet pavement, lit shopfronts, cafe lights and green neon reflections behind her",
    pose: "facing the camera with arms crossed in front of her and legs crossed, confident and in charge",
  },
  "fringebenefits-lingerie-tokyo": {
    name: "Fringe Benefits Lingerie Tokyo",
    outfit:
      "a black lace and satin lingerie set with purple tones, thin straps, lace trim, gold hardware and a green circuitry accent, a layered fringe lace overskirt panel with purple and green circuitry detail, a gold rose pendant, black lace-top stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length on a Tokyo covered terrace at night in the rain, lanterns, a green circuitry light panel and the city skyline behind her",
    pose: "facing the camera with both hands raised to her hair and legs crossed, confident and in charge",
  },
  // Balloon silhouette trio, Dec 13 2026 10:00 EST hourly fashion
  // run. Trend: balloon silhouettes SS27. Premium slot could not
  // generate and stays empty, no placeholder. Mimic gate 90.2
  // accept against Ember canonical, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Swim gate 89.8 accept, clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Lingerie v2
  // gate 81.7 accept, railed with flaw: tiny tattoo-like mark on
  // wrist and forearm, pseudo-script embroidery on bra cups
  // reading as lettering; never a remix seed, renderVariation
  // blocks it. Identity lock: exact same face as her canonical
  // photo, platinum blonde blunt bob with bangs, fair skin tone
  // held as in the canonical photo, gold rose pendant (her own
  // pendant, not the gold N), no slimming, no hip locking, no
  // tattoo, no billboard lettering.
  "balloonsilhouette-mimic-dubai": {
    name: "Balloon Silhouette Mimic Dubai",
    outfit:
      "a black lace fitted top with thin straps and a small refined gold N on the top, a sky blue balloon bubble skirt with the hem curving inward, a gold rose pendant, black sheer stockings, and black pointed heels, premium shelf-ready designer quality",
    setting:
      "standing full length before a Dubai glass facade at night, city towers and lights behind her, green rim light on her hair, arm and skirt",
    pose: "facing the camera with one hand raised to her hair, the other at her chest and legs crossed, confident and in charge",
  },
  "balloonsilhouette-swim-dc": {
    name: "Balloon Silhouette Swim DC",
    outfit:
      "a gold fitted swim-style two-piece set with black lace trim, thin straps, gold trim, a high-cut leg and a small refined gold N on the top, teal balloon bubble overskirt panels at both hips with the hem curving inward, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on wide Washington DC stone steps in daylight, classical stone buildings and trees behind her",
    pose: "facing the camera with hands clasped in front of her and legs together, confident and in charge",
  },
  "balloonsilhouette-lingerie-paris": {
    name: "Balloon Silhouette Lingerie Paris",
    outfit:
      "a black lace and satin lingerie set with thin straps, lace trim, satin finish, gold hardware and green circuitry embroidery, a black balloon bubble lace overskirt panel with the hem curving inward and a small refined gold N on the overskirt, a gold rose pendant, black lace-top stockings with garter straps, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Paris terrace in golden light, stone balustrade, potted olive trees and lavender, rooftops and the Eiffel Tower behind her, green rim light on her hair and overskirt",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  // Waist chain trio, Dec 13 2026 08:00 EST hourly fashion run.
  // Trend: waist chains low belts SS27. Mimic slot could not
  // generate and stays empty, no placeholder. Premium gate 81.8
  // accept against Ember canonical, railed with flaw: hair length
  // drift past shoulders, blunt bob lost, bangs held; never a
  // remix seed, renderVariation blocks it. Swim gate 94.3 accept,
  // railed with flaw: bottom reads as fitted mid-thigh shorts
  // rather than high-cut swim-style bottom; never a remix seed,
  // renderVariation blocks it. Lingerie gate 67.1 review, clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in the
  // canonical photo, gold rose pendant (her own pendant, not
  // the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "waistchain-premium-lantana": {
    name: "Waist Chain Premium Lantana",
    outfit:
      "a purple satin slip dress with black lace panels, emerald trim, thin straps and a small refined gold N on the bodice, layered gold waist chains slung low over the hips with a gold rose pendant at the chain center, and black ankle strap heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Lantana Beach rooftop terrace, stone planters, purple flowers, ocean, beach and coastal skyline behind her",
    pose: "facing the camera with arms relaxed at her sides, confident and in charge",
  },
  "waistchain-swim-nyc": {
    name: "Waist Chain Swim NYC",
    outfit:
      "a purple and magenta fitted two-piece set with black lace side panels, thin straps, gold trim and a small refined gold N on the top, layered gold waist chains slung low over the hips with a gold rose pendant at the chain center, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a tree lined New York City brownstone street in golden light, palm trees and stoops behind her",
    pose: "facing the camera with one hand on her hip, the other raised to her shoulder and legs crossed, confident and in charge",
  },
  "waistchain-lingerie-london": {
    name: "Waist Chain Lingerie London",
    outfit:
      "a black satin and lace lingerie set with purple and green lace trim, thin straps, gold hardware and a small refined gold N on the cup, layered gold waist chains slung low with a gold rose pendant at the chain center, black lace-top stockings with garter straps, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a tree lined London street, white townhouses, lampposts and palm trees behind her",
    pose: "facing the camera with arms extended to her sides and one leg crossed over the other, confident and in charge",
  },
  // New Capri trio, Dec 13 2026 06:00 EST hourly fashion run.
  // Trend: New Capri SS27. Premium slot empty and not railed, no
  // placeholder. Mimic gate 92.4 accept against Ember canonical,
  // clean seedable, remix enabled, not in BUILT_IN_FLAWS. Swim
  // gate 93.5 accept, railed with flaw: garment substitution,
  // capri leggings instead of swim two-piece bottom; never a
  // remix seed, renderVariation blocks it. Lingerie gate 89.3
  // accept, railed with flaw: garment substitution, satin lace
  // capri trousers instead of lingerie bottom; never a remix
  // seed, renderVariation blocks it. Identity lock: exact same
  // face as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold
  // rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "newcapri-mimic-harbor": {
    name: "New Capri Mimic Harbor",
    outfit:
      "a fitted black lace top with a small refined gold N on the top, slim black capri trousers ending below the knee with a gold rose belt detail and gold hardware, a gold rose pendant, and black pointed heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet harbor pier at night in the rain, moored boats, water, city lights and a green neon circuitry panel behind her, green rim light on her hair and arm",
    pose: "facing the camera with one hand raised to her head, the other on her thigh and legs crossed, confident and in charge",
  },
  "newcapri-swim-pier": {
    name: "New Capri Swim Pier",
    outfit:
      "a blue and purple bra style top with black lace trim, gold hardware and a small refined gold N on the cup, blue and purple capri leggings ending below the knee with purple lace cuffs and gold piping, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length beside a glass pavilion with green neon trim on a pier at dusk, water, a wooden pier and lampposts behind her, green rim light on her hair",
    pose: "facing the camera with arms relaxed at her sides and legs in a wide stance, confident and in charge",
  },
  "newcapri-lingerie-paris": {
    name: "New Capri Lingerie Paris",
    outfit:
      "a dark purple satin and black lace bra top with thin straps and gold hardware, purple satin and lace capri trousers ending below the knee with black lace side panels and a small refined gold N at the waistband, a gold rose pendant, and black pointed heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Paris rooftop terrace, stone balustrade, potted olive trees, rooftops and the Eiffel Tower behind her, green rim light on her hair and arms",
    pose: "facing the camera with both hands on her hips and legs crossed, confident and in charge",
  },
  // Going for Gold pair, Dec 13 2026 04:00 EST hourly fashion
  // run. Trend: Going for Gold gilded SS27. Premium and lingerie
  // slots empty after v2 and not railed, no placeholders. Mimic
  // v2 gate 92.7 accept (embed 91.0, geometry 96.8, cosine
  // 0.4139) against Ember canonical, railed with flaw: small
  // faint tattoo-like mark on inner forearm; never a remix
  // seed, renderVariation blocks it. Swim gate 85.5 accept
  // (embed 80.5, geometry 97.2, cosine 0.3718), clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Identity lock: exact
  // same face as her canonical photo, platinum blonde blunt bob
  // with bangs, fair skin tone held as in the canonical photo,
  // gold rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "goingforgold-mimic-steps": {
    name: "Going for Gold Mimic Steps",
    outfit:
      "a liquid gold satin fitted top with black lace detail and a small refined gold N on the top, gold jacquard tailored trousers with black lace panels and gold hardware, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length on wide stone steps at night, warm step uplights, a stone wall and a green neon circuitry panel behind her, green rim light on her hair and arm",
    pose: "facing the camera with one hand raised behind her head, the other at her side and legs crossed, confident and in charge",
  },
  "goingforgold-swim-glasshouse": {
    name: "Going for Gold Swim Glasshouse",
    outfit:
      "a liquid gold satin swim-style two-piece set with gold jacquard motif, thin straps with black lace trim, high-cut leg, gold trim and gold hardware, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a glass conservatory at night, rain on the glass, city lights and street lamps beyond, potted plants, hanging greenery and a green neon circuitry panel, green rim light on her hair and leg",
    pose: "facing the camera with arms behind her back and legs crossed, confident and in charge",
  },
  // Plastics glossy trio, Dec 13 2026 02:00 EST hourly fashion
  // run. Trend: the Plastics glossy sculptural SS27. Premium
  // slot empty and not railed, no placeholder. Mimic gate 90.9
  // accept (embed 89.3, geometry 94.5, cosine 0.4073) against
  // Ember canonical, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Swim v2 gate 78.6 accept (embed 71.0,
  // geometry 96.5, cosine 0.3339), clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Lingerie v2 gate 95.2
  // accept (embed 94.4, geometry 97.2, cosine 0.4276), clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Identity
  // lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in the
  // canonical photo, gold rose pendant (her own pendant, not
  // the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "plastics-mimic-pier": {
    name: "Plastics Mimic Pier",
    outfit:
      "a black lace fitted top, a glossy technical pink sculptural skirt, a rigid glossy clear trench overlay worn open with gold hardware, black lace-top stockings, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length beside a glass facade with green neon trim on a pier at night, water, moored boats, pier lights and city lights behind her",
    pose: "facing the camera with both hands raised to her hair and legs crossed, confident and in charge",
  },
  "plastics-swim-marina": {
    name: "Plastics Swim Marina",
    outfit:
      "a glossy pink swim-style two-piece set with black lace trim, gold trim and a high-cut floral apron lace bottom, a glossy pink trench worn open over the set with gold hardware, a gold rose pendant, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a marina boardwalk at night, moored boats, masts, rope railings and warm dock lights behind her, green rim light on her hair",
    pose: "facing the camera with arms relaxed at her sides and legs in a wide stance, confident and in charge",
  },
  "plastics-lingerie-steps": {
    name: "Plastics Lingerie Steps",
    outfit:
      "a black satin and pink floral lace lingerie set with thin straps and gold hardware, a purple glossy trench with green circuitry accent worn open over the set, floral lace-top stockings, a gold rose pendant, and black heels with gold detail, premium shelf-ready designer quality",
    setting:
      "standing full length on wide stone steps at night, warm uplights and classical stone buildings behind her, green rim light on her hair",
    pose: "facing the camera with one hand raised and legs crossed, confident and in charge",
  },
  // Aloha attire swim look, Dec 13 2026 00:00 EST hourly fashion
  // run. Trend: aloha attire SS27. Swim v2 gate 63.3 review
  // (embed 48.1, geometry 98.5, cosine 0.2425) against Ember
  // canonical, railed with flaw: face drift and warm skin tone
  // shift from fair canonical; never a remix seed,
  // renderVariation blocks it. Mimic, premium and lingerie slots
  // empty after v2 rotation and not railed, no placeholders.
  // Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held as
  // in the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "aloha-swim-nyc": {
    name: "Aloha Swim NYC",
    outfit:
      "a pink hibiscus and teal palm print swim-style two-piece set with thin straps, high-cut leg, gold trim and gold hardware on the straps and hip sides, a small refined gold N on the cup, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a lamplit New York City waterfront promenade at night, railings, river, bridge lights and skyline behind her, green rim light on her hair and leg",
    pose: "facing the camera with both hands raised behind her head and legs crossed, confident and in charge",
  },
  // Tuxedo dressing quattro, Dec 12 2026 22:00 EST hourly fashion
  // run. Trend: tuxedo dressing SS27. Mimic v2 gate 99.4 accept
  // (embed 100.0, geometry 97.8, cosine 0.8072) against Ember
  // canonical, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Premium gate 99.1 accept (embed 100.0,
  // geometry 96.9, cosine 0.577), clean seedable, remix enabled,
  // not in BUILT_IN_FLAWS. Swim v2 gate 95.7 accept (embed 100.0,
  // geometry 85.7, cosine 0.4661), railed with flaw: tattoo
  // sneaking in, small dark mark on inner right wrist; never a
  // remix seed, renderVariation blocks it. Lingerie gate 99.7
  // accept (embed 100.0, geometry 99.0, cosine 0.4506), clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Identity
  // lock: exact same face as her canonical photo, platinum blonde
  // blunt bob with bangs, fair skin tone held as in the canonical
  // photo, gold rose pendant (her own pendant, not the gold N),
  // no slimming, no hip locking, no tattoo, no billboard
  // lettering.
  "tuxedo-mimic-dc": {
    name: "Tuxedo Mimic DC",
    outfit:
      "a black tailored tuxedo suit with satin lapels worn closed over an ivory blouse, a wide ivory satin cummerbund sash, tailored trousers with a gold side stripe, gold buttons and gold hardware, a small refined gold N on the lapel, a gold rose pendant, and black designer heels, premium shelf-ready designer quality",
    setting:
      "standing in a Washington DC stone arcade at night, arches, columns and warm hanging lanterns behind her",
    pose: "facing the camera with both hands raised behind her head and legs crossed, confident and in charge",
  },
  "tuxedo-premium-lakeworth": {
    name: "Tuxedo Premium Lake Worth",
    outfit:
      "a deep purple tailored tuxedo jacket with satin lapels, gold trim and green circuitry traces over black lace visible at the opening, a wide gold cummerbund waist sash, tailored purple trousers, a small refined gold N on the lapel, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on a Lake Worth pier boardwalk at night, lampposts, railings, water and distant shoreline lights behind her, a green circuitry panel at the side",
    pose: "facing the camera with both hands raised to her hair, confident and in charge",
  },
  "tuxedo-swim-dubai": {
    name: "Tuxedo Swim Dubai",
    outfit:
      "a purple and gold swim-style two-piece set with a satin lapel collar detail, a gold waist band, black lace trim and gold hardware, a small refined gold N on the top, a gold rose pendant, and black heels with gold detail, premium shelf-ready designer quality",
    setting:
      "standing full length on a Dubai rooftop terrace in golden light, olive trees, planters and the Dubai skyline behind her",
    pose: "facing the camera with both hands raised to her hair and legs crossed, confident and in charge",
  },
  "tuxedo-lingerie-paris": {
    name: "Tuxedo Lingerie Paris",
    outfit:
      "a black satin and lace lingerie set with a purple satin lapel collar detail, green circuitry trim, a purple cummerbund waist sash with a gold buckle, lace trim, gold hardware, a small refined gold N on the collar, a gold rose pendant, garter straps, black lace-top stockings, and black heels with gold detail, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet Paris marina dock at night in the rain, moored yachts, dock lights, wet boards and a green neon panel behind her",
    pose: "facing the camera with one hand at her collar, the other hand on her thigh and legs in a wide stance, confident and in charge",
  },
  // All the trimmings embellished trio, Dec 12 2026 20:00 EST
  // hourly fashion run. Premium slot empty and not railed, no
  // placeholder. Trend: all the trimmings embellished SS27. Mimic
  // v2 gate 83.4 accept (embed 77.1, geometry 98.1, cosine 0.3583)
  // against Ember canonical, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Swim gate 98.1 accept (embed 97.8, geometry
  // 98.6, cosine 0.4412), clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Lingerie gate 88.7 accept (embed 85.6,
  // geometry 95.8, cosine 0.3925), clean seedable, remix enabled,
  // not in BUILT_IN_FLAWS. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant
  // (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "trimmings-mimic-palmbeach": {
    name: "Trimmings Mimic Palm Beach",
    outfit:
      "a black tailored embellished jacket with red and ivory beaded floral detail, gold buttons and trim and a small gold N on the jacket, a black lace-trim top, black tailored trousers, a gold rose pendant, and black designer heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet Palm Beach Island Worth Avenue street at night, palm trees, string lights, warm storefronts and neon and streetlight reflections on wet pavement behind her",
    pose: "facing the camera with arms relaxed at her sides and one leg stepped forward, confident and in charge",
  },
  "trimmings-swim-dubai": {
    name: "Trimmings Swim Dubai",
    outfit:
      "a red swim-style two-piece set with white beaded floral appliques, black lace trim, feather detail and gold trim, a gold rose pendant, black lace-top stockings, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a Dubai porte-cochere at night, hanging lanterns, marble pillars with small gold N marks, a green circuitry panel and city towers behind her",
    pose: "facing the camera with both hands raised behind her head and legs crossed, confident and in charge",
  },
  "trimmings-lingerie-london": {
    name: "Trimmings Lingerie London",
    outfit:
      "a black satin and purple lace lingerie set with purple lace applique, feather fringe trim, thin straps, gold hardware and a small refined gold N on the cup, a gold rose pendant, black and purple floral lace-top stockings, and black heels with gold detail, premium shelf-ready designer quality",
    setting:
      "standing full length in a London stone arcade at night in the rain, wet pavement reflections, hanging lanterns and a green circuitry panel behind her",
    pose: "facing the camera with both hands raised to her hair and legs crossed, confident and in charge",
  },
  // Youthquake trio, Dec 12 2026 18:00 EST hourly fashion run.
  // Mimic slot empty and not railed, no placeholder. Trend:
  // youthquake SS27 A-line. Premium gate 73.8 accept against Ember
  // canonical, railed with flaw: small tattoo-like mark on inner
  // right wrist; never a remix seed, renderVariation blocks it.
  // Swim gate 77.7 accept, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Lingerie v2 gate 97.7 accept, railed with flaw:
  // garment substitution, A-line dress silhouette not a two-piece
  // set; never a remix seed, renderVariation blocks it. Identity
  // lock: exact same face as her canonical photo, platinum blonde
  // blunt bob with bangs, fair skin tone held as in the canonical
  // photo, gold rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "youthquake-premium-pier": {
    name: "Youthquake Premium Pier",
    outfit:
      "a purple satin A-line mini dress with black lace trim at the neckline and hem, emerald circuitry traces, gold buttons, gold trim and gold hardware, a gold rose pendant, black stockings, and black ankle boots with gold hardware, premium shelf-ready designer quality",
    setting:
      "leaning against a wooden post under a covered pier boardwalk at dusk, hanging lanterns, a green neon strip, cloudy sky and water behind her",
    pose: "facing the camera three-quarter with one hand raised to her hair, the other arm relaxed at her side and legs crossed, confident and in charge",
  },
  "youthquake-swim-city": {
    name: "Youthquake Swim City",
    outfit:
      "a magenta and deep red swim-style two-piece set with black lace trim, gold trim and gold hardware, a small gold pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet city sidewalk at night beside a glass facade with green neon trim and a small gold N on the glass, city lights behind her",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  "youthquake-lingerie-paris": {
    name: "Youthquake Lingerie Paris",
    outfit:
      "an ivory satin A-line dress with black lace panels, shard purple and green circuitry trim, a poppy red ribbon at the waist, gold hardware, a gold rose pendant, black lace-top stockings, and black designer heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a wet Paris street at night beside a glass storefront with the lit Eiffel Tower reflected in the glass and warm street lamps behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  // Ember premium black lace test, Dec 12 2026. Owner approved the
  // Ember premium override and railing this exact test look. Visual
  // check only, no numeric gate score, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Premium override: the trend
  // build translated into her black lace premium, black lace, deep
  // purple silk, emerald accent trim, gold trim and hardware, gold
  // rose pendant, premium luxury campaign quality. Trend:
  // statement skirt, season of the skirt SS27. Identity lock:
  // exact same face as her canonical photo, platinum blonde blunt
  // bob with bangs, fair skin tone held as in the canonical photo,
  // gold rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "premium-black-lace-test": {
    name: "Ember Premium Black Lace Test",
    outfit:
      "a fitted black lace short-sleeve top with emerald accent trim and gold hardware, a deep purple pleated statement skirt with a paper-bag waist, black lace belt detail, emerald trim and a small gold N on the skirt, a gold rose pendant, black lace stockings, and black designer heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length at a hotel porte-cochere at night with warm gold practical lighting, stone pillars, lanterns and potted topiary",
    pose: "standing three-quarter editorial pose facing the camera with arms relaxed at her sides and one leg taking her weight, confident and in charge",
  },
  // Clash-conscious mixed patterns trio, Dec 12 2026 16:00 EST
  // hourly fashion run. Lingerie slot empty and not railed, no
  // placeholder. Trend: clash-conscious mixed patterns. Mimic
  // gate 99.3 accept (embed 100.0, geometry 97.6, cosine 0.5178)
  // against Ember's own canonical photo, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Premium gate 83.2 accept
  // (embed 77.7, geometry 96.0, cosine 0.3606), clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Swim v2 gate 71.4
  // accept (embed 64.5, geometry 87.7, cosine 0.3078), clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS; the v1 swim
  // slot was empty and not railed. Identity lock: exact same
  // face as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold
  // rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "clash-mimic-london": {
    name: "Clash Mimic London",
    outfit:
      "a navy plaid fitted dress with blush pink floral panels sharing a red thread, black lace trim, gold buttons down the front and gold hardware, a small gold N on the garment, a gold rose pendant, and black designer heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing full length in a London stone arcade at night on wet pavement, warm lamps and green circuitry neon signage in the environment behind her",
    pose: "facing the camera with arms crossed and legs crossed, confident and in charge",
  },
  "clash-premium-dubai": {
    name: "Clash Premium Dubai",
    outfit:
      "a shard purple plaid and floral clash dress with green circuitry traces, a black lace collar, gold hardware, a small gold N on the garment, a gold rose pendant, black lace-top stockings, and black designer heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a Dubai porte-cochere at night, hanging lanterns, gold-trimmed stone pillars, palm trees and green circuitry neon behind her",
    pose: "facing the camera with both hands raised to her collar and legs crossed, confident and in charge",
  },
  "clash-swim-dc": {
    name: "Clash Swim DC",
    outfit:
      "a navy plaid and blush pink floral color-block clash swim-style two-piece set with thin straps, a high-cut leg, gold trim, black lace edges, a small gold N on the garment, a gold rose pendant, and gold designer heels, premium shelf-ready designer quality",
    setting:
      "standing full length on a Washington DC waterfront boardwalk in daylight, a railing, river and city buildings behind her",
    pose: "facing the camera with both hands behind her back and legs crossed, confident and in charge",
  },
  // Waftcore quattro, Dec 12 2026 14:00 EST hourly fashion run.
  // Trend: waftcore light-as-air layers SS27. Mimic gate 98.6 accept
  // (embed 99.3, geometry 96.9, cosine 0.4474) against Ember's own
  // canonical photo, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Premium gate 71.0 accept (embed 59.5, geometry
  // 97.8, cosine 0.2881), clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Swim v2 gate 89.7 accept (embed 86.6, geometry
  // 96.8, cosine 0.3965), clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS; the v1 swim slot could not generate and was not
  // railed. Lingerie v2 gate 87.7 accept (embed 84.2, geometry 95.9,
  // cosine 0.3866), clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS; the v1 lingerie take was superseded and not
  // railed. Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held as in
  // the canonical photo, gold rose pendant (her own pendant, not
  // the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "waftcore-mimic-penthouse": {
    name: "Waftcore Mimic Penthouse",
    outfit:
      "a blush pink satin bodice with sheer ivory and pale aqua chiffon bell sleeves, a layered high-low chiffon and organza skirt over an opaque satin underlayer with black lace trim, gold buttons and gold hardware, a gold rose pendant, and black lace heels with gold heels, premium shelf-ready designer quality",
    setting:
      "standing full length under a hotel archway at night, brass lanterns, green neon circuitry trim and a small gold N on the wall behind her",
    pose: "facing the camera with one hand on her hip, the other arm relaxed at her side and legs crossed, confident and in charge",
  },
  "waftcore-premium-penthouse": {
    name: "Waftcore Premium Penthouse",
    outfit:
      "a shard purple layered chiffon wrap dress over an opaque underlayer with glowing green circuitry traces, black lace trim, gold trim and gold hardware, a small refined gold N on the garment, a gold rose pendant, and black lace-up heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a penthouse rooftop terrace at night, string lights, olive trees, lanterns and a lit skyline behind her",
    pose: "facing the camera with one hand in her hair, the other arm across her waist and one knee bent, confident and in charge",
  },
  "waftcore-swim-penthouse": {
    name: "Waftcore Swim Penthouse",
    outfit:
      "a pale aqua, ivory and blush color-block swim-style two-piece set with thin gold chain straps, a high-cut leg, black lace trim, gold trim and gold hardware, floaty pale chiffon wrap panels falling from the shoulders, a small gold pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing full length on uplighted marble penthouse steps at night, olive trees, lanterns, green neon circuitry trim and a small gold N on a pillar behind her",
    pose: "facing the camera with both arms overhead and legs crossed, confident and in charge",
  },
  "waftcore-lingerie-penthouse": {
    name: "Waftcore Lingerie Penthouse",
    outfit:
      "a pale aqua satin camisole with ivory lace trim and thin straps, a deep purple satin bottom with ivory and black lace trim, a floaty purple chiffon robe panel with green circuitry accents, black lace trim and gold hardware, a gold rose pendant, and gold ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a marble hotel lobby at night, glass walls, pendant lights, green neon circuitry trim and small gold N marks on the walls behind her",
    pose: "facing the camera with one hand behind her head, the other hand on her thigh and legs crossed, confident and in charge",
  },
  // Statement skirt pair, Dec 12 2026 12:00 EST hourly fashion run.
  // Premium and swim slots empty and not railed, no placeholders.
  // Trend: statement skirt. Mimic gate 89.8 accept against Ember's
  // own canonical photo, railed with flaw: skin fairer than
  // canonical, faint tattoo-like forearm marks; never a remix seed,
  // renderVariation blocks it. Lingerie gate 80.6 accept, railed
  // with flaw: garment substitution bra top plus cardigan over
  // pleated midi skirt not lingerie set bottom, fair skin shift,
  // slimmer waist and legs; never a remix seed, renderVariation
  // blocks it. Identity lock: exact same face as her canonical
  // photo, platinum blonde blunt bob with bangs, fair skin tone
  // held as in the canonical photo, gold rose pendant (her own
  // pendant, not the gold N), no slimming, no hip locking, no
  // tattoo, no billboard lettering.
  "statementskirt-mimic-penthouse": {
    name: "Statement Skirt Mimic Penthouse",
    outfit:
      "a black fitted knit top with a sheer black lace neckline and lace cap sleeves, a pleated statement midi skirt with alternating black pleats and ivory lace panels with purple floral embroidery, gold bow and tassel details, a small gold N at the waistband, a gold rose pendant, black patterned stockings, and black designer heels with gold heel detail, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, yachts, harbor water, string lights and lanterns behind her",
    pose: "facing the camera with both hands behind her head, elbows out and legs crossed, confident and in charge",
  },
  "statementskirt-lingerie-penthouse": {
    name: "Statement Skirt Lingerie Penthouse",
    outfit:
      "a black satin bra top with purple lace trim and gold hardware under an open black ribbed cardigan, a purple pleated statement midi skirt with a purple floral lace hem, a waist tie and small gold N marks at the waistband, a gold rose pendant, black and purple floral lace tights, and black designer heels with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a penthouse rooftop terrace at night, glass railing, green neon trim, lounge seating, lanterns and city skyline behind her",
    pose: "facing the camera with one hand on her hip, the other arm relaxed at her side and legs in a stride, confident and in charge",
  },
  // Bold brights trio, Dec 12 2026 10:00 EST hourly fashion run.
  // Premium slot empty and not railed, no placeholder. Trend: bold
  // brights SS27, color outside the lines. Mimic gate 90.8 accept
  // against Ember's own canonical photo, clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Swim gate 99.2 accept, clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Lingerie gate
  // 96.8 accept, railed with flaw: gold rose pendant absent, faint
  // tattoo-like forearm marks; never a remix seed,
  // renderVariation blocks it. Identity lock: exact same face as
  // her canonical photo, platinum blonde blunt bob with bangs,
  // fair skin tone held as in the canonical photo, gold rose
  // pendant (her own pendant, not the gold N), no slimming, no
  // hip locking, no tattoo, no billboard lettering.
  "boldbrights-mimic-penthouse": {
    name: "Bold Brights Mimic Penthouse",
    outfit:
      "a saturated cobalt tailored silk dress with a fuchsia color-block panel, black lace trim at the neckline, waist, hip and hem, gold buckle details, a gold rose pendant, and black designer heels with gold ankle straps, premium shelf-ready designer quality",
    setting:
      "standing before a penthouse glass facade at night, city skyline and green neon trim behind her",
    pose: "facing the camera with one hand on her thigh, the other arm behind her back and one leg weighted, confident and in charge",
  },
  "boldbrights-swim-penthouse": {
    name: "Bold Brights Swim Penthouse",
    outfit:
      "a teal and fuchsia color-block swim-style two-piece set with thin straps, a high-cut leg, black lace trim, gold trim, small refined gold N details, a gold rose pendant at the neckline and a second small rose charm at center front, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, yachts, harbor water and string lights behind her",
    pose: "facing the camera with one hand resting on a railing and the other arm relaxed at her side, confident and in charge",
  },
  "boldbrights-lingerie-penthouse": {
    name: "Bold Brights Lingerie Penthouse",
    outfit:
      "a cobalt satin two-piece set with fuchsia lace trim, thin straps, a satin finish, gold hardware, green circuitry embroidery accents, small gold N house branding on the garment, garter straps, black lace-top stockings, and dark heels, premium shelf-ready designer quality",
    setting:
      "standing full length in a covered arcade at night, stone arches, hanging bulbs and green circuitry neon behind her",
    pose: "facing the camera with both arms overhead, hands in her hair and legs crossed, confident and in charge",
  },
  // Mad for Plaid mimic, Dec 12 2026 08:00 EST hourly fashion run.
  // Premium, swim and lingerie could not generate this run and were
  // not railed, no placeholders. Trend: Mad for Plaid SS27, Vogue
  // spring 2027 trends, https://www.vogue.com/article/spring-2027-fashion-trends
  // EYE fallback penthouse, night interior. Gate 92.5 accept against
  // Ember's own canonical photo. Railed with flaw, never a remix
  // seed, renderVariation blocks it: slimming against canonical full
  // curves, gold rose pendant present but rose not legible, small
  // wrist mark that could read as a tiny tattoo. Identity lock:
  // exact same face as her canonical photo, platinum blonde blunt bob
  // with bangs, fair skin tone held as in the canonical photo, gold
  // rose pendant (her own pendant, not the gold N), no slimming, no
  // hip locking, no tattoo, no billboard lettering.
  "plaid-mimic-penthouse": {
    name: "Plaid Mimic Penthouse",
    outfit:
      "a black satin long-sleeve button shirt tucked into a red, navy and green plaid pleated midi skirt with a gold buckle belt, a small refined gold N on the skirt, a gold rose pendant, and black lace heels with gold ankle straps, premium shelf-ready designer quality",
    setting:
      "standing on a penthouse terrace at night, string lights, lanterns, a stone balustrade, green circuitry glass and city skyline behind her",
    pose: "facing the camera with both arms raised and crossed overhead at the wrists and legs crossed, confident and in charge",
  },
  // Draped jersey trio, Dec 12 2026 06:00 EST hourly fashion run.
  // Mimic slot could not generate and was not railed. Trend: draped
  // jersey soft drapery SS27. All three railed with flaw, never remix
  // seeds, renderVariation blocks them: premium gate 89.6 accept (embed
  // 87.4, geometry 94.9, cosine 0.3995), skin paler than canonical,
  // mild slimming read; swim gate 59.8 review (embed 44.0, geometry
  // 96.9, cosine 0.2259), waist-up rotation, bronzed skin shift, gate
  // review; lingerie gate 97.8 accept (embed 98.8, geometry 95.5,
  // cosine 0.4453), skin paler than canonical, faint possible forearm
  // tattoo mark. Identity lock: exact same face as her canonical
  // photo, platinum blonde blunt bob with bangs, fair skin tone held
  // as in the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo, no
  // billboard lettering.
  "drapedjersey-premium-penthouse": {
    name: "Draped Jersey Premium Penthouse",
    outfit:
      "a shard purple draped satin dress with soft jersey drapery, an asymmetric pleated skirt, plum, butter yellow and blue pleated panels, green circuitry traces, gold hardware, a small refined gold N on the shoulder, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet city street at night, cafe terraces, string lights and neon reflections on wet pavement behind her",
    pose: "facing the camera with legs crossed and arms relaxed behind the drape, confident and in charge",
  },
  "drapedjersey-swim-penthouse": {
    name: "Draped Jersey Swim Penthouse",
    outfit:
      "a plum and periwinkle draped jersey swim-style top with soft crossover drapery, black lace trim, gold trim, a draped shoulder panel, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "waist-up on a penthouse terrace at night, string lights, olive trees, lanterns and city skyline behind her",
    pose: "facing the camera waist-up with arms relaxed at her sides, confident and in charge",
  },
  "drapedjersey-lingerie-penthouse": {
    name: "Draped Jersey Lingerie Penthouse",
    outfit:
      "a plum lace and satin lingerie set with thin straps, lace trim, gold hardware, a butter yellow draped jersey sash across the torso and hip, black lace-top stockings, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere at night, marble pillars, lanterns and green circuitry traces behind her",
    pose: "facing the camera with both arms raised, elbows bent and legs crossed, confident and in charge",
  },
  // Crochet textures trio, Dec 12 2026 04:00 EST hourly fashion run.
  // Mimic slot could not generate and was not railed. Trend: crochet
  // textures SS27 (Primark SS27 fashion trend guide Dec 9 2026 by Tamara
  // Tavares, updated Dec 10 2026). Premium gate 99.6 accept (embed 100.0,
  // geometry 98.7, cosine 0.5607) against Ember canonical, clean
  // seedable, remix enabled, not in BUILT_IN_FLAWS. Swim gate 57.5 review
  // (embed 42.2, geometry 93.4, cosine 0.2187), railed with flaw: face
  // drift weak match, bronzed glossy skin, gate review 57.5; never a
  // remix seed, renderVariation blocks it. Lingerie gate 87.5 accept
  // (embed 82.7, geometry 98.7, cosine 0.3809), clean seedable, remix
  // enabled, not in BUILT_IN_FLAWS. Identity lock: exact same face as
  // her canonical photo, platinum blonde blunt bob with bangs, fair
  // skin tone held as in the canonical photo, gold rose pendant (her
  // own pendant, not the gold N), no slimming, no hip locking, no
  // tattoo, no billboard lettering.
  "crochet-premium-tokyo": {
    name: "Crochet Premium Tokyo",
    outfit:
      "a shard purple fine crochet lace dress with chunky loop trim and hexagonal crochet panels, green circuitry traces in the stitchwork, gold hardware, gold trim, small refined gold N garment marks, a gold rose pendant, and red heels, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere in Tokyo at night with gold practical lighting, lanterns, wet stone and green circuitry neon",
    pose: "facing the camera with arms crossed overhead and legs crossed, confident and in charge",
  },
  "crochet-swim-london": {
    name: "Crochet Swim London",
    outfit:
      "a crochet swim-style two-piece set with granny square color panels in gold, green and periwinkle, thin straps, a high-cut leg, gold trim, a small refined gold N on the top, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing beside a reflective glass facade in London in low sun with blue sky bounce",
    pose: "facing the camera with one knee bent, one hand on her thigh and the other across her body, confident and in charge",
  },
  "crochet-lingerie-nyc": {
    name: "Crochet Lingerie NYC",
    outfit:
      "a shard purple lace and satin lingerie set with a fine crochet lace stitch motif, thin straps, lace trim, satin finish, gold hardware, black lace-top stockings, a gold rose pendant, and black heels, premium shelf-ready designer quality",
    setting:
      "standing on wide stone steps in New York City at night lit from below by architectural uplights, with green circuitry neon beside her",
    pose: "facing the camera with both hands raised to her temples and legs together, confident and in charge",
  },
  // Rooftop Black Lace Coffee, Dec 12 2026, owner-directed rail of the
  // sanitized waist-up render. Visual gate PASS against Ember canonical:
  // platinum blonde blunt bob with bangs, black lace top, gold rose
  // pendant (her own pendant, not the gold N), iced coffee, rooftop glass
  // railing and city skyline, no gold N, no tattoo. Clean seedable, remix
  // enabled, deliberately absent from BUILT_IN_FLAWS.
  "rooftop-black-lace-coffee": {
    name: "Rooftop Black Lace Coffee",
    outfit:
      "a black lace top with scalloped lace trim and thin lace straps, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "waist-up on a rooftop terrace with a glass railing and city skyline behind her in daylight, holding an iced coffee with a green straw",
    pose: "facing the camera waist-up with one hand in her hair and the other holding her iced coffee, confident and in charge",
  },
  // Aquatic blue-green quattro, Dec 12 2026 02:00 EST hourly fashion run.
  // Trend: blue-green aquatic hues SS27, Pearl Aqua and Cerulean Blue
  // aquatic luminosity to Lucite Green freshness (Heuritech Women Spring
  // Summer 2027 Fashion Weeks Report). Mimic gate 99.1 accept (embed
  // 100.0, geometry 96.8) against Ember's own canonical photo, railed
  // with flaw: bronzed leg skin shift from fair canonical; never a remix
  // seed, renderVariation blocks it. Premium gate 97.2 accept (cosine
  // 0.4395, geometry 96.8), clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Swim gate 78.8 accept (cosine 0.3422, geometry 92.2),
  // clean seedable, remix enabled, not in BUILT_IN_FLAWS. Lingerie gate
  // 62.5 review (embed 48.4, geometry 95.4), railed with flaw: weak face
  // match, gate review 62.5, bronzed skin shift from fair canonical,
  // waist-up camisole framing; never a remix seed, renderVariation
  // blocks it. Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held as in the
  // canonical photo, gold rose pendant (her own pendant, not the gold
  // N), no slimming, no hip locking, no tattoo, no billboard lettering.
  "aquatic-mimic-nyc": {
    name: "Aquatic Mimic NYC",
    outfit:
      "a cerulean blue tailored coat dress with pearl aqua satin lapels and vertical satin panels, lucite green trim notes, black lace energy, gold buttons, gold hardware, a gold rose pendant, and nude designer heels, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit pedestrian street in New York City at night, cafe terraces and string lights behind her",
    pose: "facing the camera mid-stride with one hand on her hip, confident and in charge",
  },
  "aquatic-premium-palmbeach": {
    name: "Aquatic Premium Palm Beach",
    outfit:
      "a shard purple satin tailored dress with cerulean and pearl aqua panels, glowing green circuitry traces, gold buckle hardware, gold trim, a gold rose pendant, and black platform heels, premium shelf-ready designer quality",
    setting:
      "standing on Worth Avenue in Palm Beach at night, palm trees, boutique windows and green neon glow behind her",
    pose: "facing the camera mid-stride with arms relaxed at her sides, confident and in charge",
  },
  "aquatic-swim-london": {
    name: "Aquatic Swim London",
    outfit:
      "a cerulean blue and pearl aqua swim-style two-piece set with black lace trim, thin straps, a high-cut leg, gold trim, a small refined gold N on the bottom, a gold rose pendant, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a rain-slicked London street at nautical twilight, shop lights, a red bus and teal reflections behind her",
    pose: "facing the camera with one hand in her hair, the other at her strap and legs crossed, confident and in charge",
  },
  "aquatic-lingerie-dubai": {
    name: "Aquatic Lingerie Dubai",
    outfit:
      "a plain editorial pearl aqua satin camisole with black lace trim, thin lace straps and gold hardware notes, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing waist-up on a sunlit stone street in Dubai, cafe umbrellas and potted olive trees behind her",
    pose: "facing the camera waist-up with arms relaxed at her sides, confident and in charge",
  },
  // Ornate embellished quattro, Dec 12 2026 00:00 EST hourly fashion run.
  // Trend: ornate and embellished SS27, embroidery, embellishment,
  // decorative surfaces and vivid color (Tasoni SS27 Runway Report;
  // Marie Adam-Leenaerdt, Dries Van Noten, Loewe, Conner Ives).
  // Mimic gate 79.5 accept (embed 72.2, geometry 96.5) against Ember's own
  // canonical photo, railed with flaw: small dark tattoo-like mark on
  // inner right wrist; never a remix seed, renderVariation blocks it.
  // Premium gate 99.1 accept (embed 100.0, geometry 97.0), railed with
  // flaw: slimming, full curves reduced, waist and hips read narrower
  // than canonical; never a remix seed, renderVariation blocks it.
  // Swim gate 94.8 accept (embed 92.9, geometry 99.2), railed with flaw:
  // skin tone shift toward bronzed tan, fair canonical tone not held,
  // gold pendant rose not clearly readable; never a remix seed,
  // renderVariation blocks it. Lingerie gate 98.2 accept (embed 100.0,
  // geometry 93.8), clean seedable, remix enabled, not in BUILT_IN_FLAWS.
  // Identity lock: exact same face as her canonical photo, platinum
  // blonde blunt bob with bangs, fair skin tone held as in the canonical
  // photo, gold rose pendant (her own pendant, not the gold N), no
  // slimming, no hip locking, no tattoo, no billboard lettering.
  "ornate-mimic-tokyo": {
    name: "Ornate Mimic Tokyo",
    outfit:
      "a vivid magenta tailored dress with gold embroidery, purple floral applique, a beaded embellished surface, black lace energy and a small refined gold N on the garment, a gold rose pendant, and designer heels, premium shelf-ready designer quality",
    setting:
      "standing on pale stone steps in Tokyo in daylight, hard sun and deep shade geometry, cloudy sky behind her",
    pose: "facing the camera with arms extended to the side, elbows out and one knee bent, confident and in charge",
  },
  "ornate-premium-miami": {
    name: "Ornate Premium Miami",
    outfit:
      "a shard purple satin tailored dress with fine gold embroidery, beaded floral applique, green circuitry traces, purple shard panels, gold trim, gold hardware and small refined gold N garment marks, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on wide stone steps in Miami Beach at night lit from below by architectural uplights, green circuitry rim light on her hair",
    pose: "facing the camera mid-stride with one arm overhead and one hand at her collarbone, confident and in charge",
  },
  "ornate-swim-dc": {
    name: "Ornate Swim DC",
    outfit:
      "a purple swim-style two-piece set with ornate gold and orange floral applique, black lace trim, thin straps, a high-cut leg, gold hardware, gold trim and a small refined gold N on the bottom, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit promenade in Washington DC at night, practical lights bokeh behind her",
    pose: "facing the camera with one hand behind her head, one hand on her hip and legs crossed, confident and in charge",
  },
  "ornate-lingerie-paris": {
    name: "Ornate Lingerie Paris",
    outfit:
      "a plain editorial black and purple lace and satin lingerie set with purple floral embroidery, ornate gold embroidery and beaded floral applique detail, thin straps, lace trim, a green circuitry accent and gold hardware, lace-top stockings, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing in a hotel porte-cochere in Paris at night with gold practical lighting behind her",
    pose: "facing the camera with one hand on her thigh, the other arm across her body and legs crossed, confident and in charge",
  },
  // Equestrian coded quattro, Dec 11 2026 22:00 EST hourly fashion run.
  // Trend: equestrian coded SS27 (Tasoni SS27 Runway Report; JW Anderson,
  // Marie Adam-Leenaerdt, Loewe). Mimic gate 72.5 accept (embed 61.8,
  // geometry 97.5) against Ember's own canonical photo, clean seedable,
  // remix enabled, not in BUILT_IN_FLAWS. Premium gate 57.8 review (embed
  // 42.2, geometry 94.2), railed with flaw: gate review 57.8 against canonical; never a remix
  // seed, renderVariation blocks it. Swim gate 72.8 accept (embed 63.8,
  // geometry 93.8), railed with flaw: skin bronzed shift from fair canonical, faint tattoo-like marks; never a remix seed,
  // renderVariation blocks it. Lingerie gate 65.0 review (embed 52.1,
  // geometry 95.0), railed with flaw: gate review 65.0, faint tattoo-like mark on forearm; never a remix seed,
  // renderVariation blocks it. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair skin tone
  // held as in the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo, no billboard
  // lettering.
  "equestrian-mimic-palmbeach": {
    name: "Equestrian Mimic Palm Beach",
    outfit:
      "a cognac leather double-breasted riding jacket with brass buttons and a small refined gold N on the chest over a cream fitted shirt with a patterned countryside scarf, chocolate tailored trousers tucked into tall black polished riding boots, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing under a covered stone arcade in Palm Beach at night, warm lanterns, arches, palm trees and green circuitry neon behind her",
    pose: "facing the camera with both hands raised to her hair, confident and in charge",
  },
  "equestrian-premium-london": {
    name: "Equestrian Premium London",
    outfit:
      "a shard purple satin riding jacket with green circuitry traces, gold trim and gold bit hardware over a cream fitted shirt, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on a London marina boardwalk at night, moored boats and dock lights behind her, green rim light on her hair",
    pose: "facing the camera, confident and in charge",
  },
  "equestrian-swim-tokyo": {
    name: "Equestrian Swim Tokyo",
    outfit:
      "a cognac and cream swim-style two-piece set with thin straps, gold trim, brass bit hardware at the underbust and hips and a small refined gold N on the top, a gold rose pendant, and brown buckle sandals, premium shelf-ready designer quality",
    setting:
      "standing on a bright Tokyo rooftop terrace in daylight, planters, a glass rail, the skyline and Tokyo Skytree behind her",
    pose: "facing the camera with both hands raised to her hair and legs crossed, confident and in charge",
  },
  "equestrian-lingerie-dc": {
    name: "Equestrian Lingerie DC",
    outfit:
      "a plain editorial shard purple and cognac lace and satin lingerie set with thin straps, lace trim, gold bit hardware and a small refined gold N on the bottom, black lace-top stockings, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing beside a glass facade in Washington DC at night, street lights and green neon behind her",
    pose: "facing the camera with both hands behind her head, confident and in charge",
  },
  // Unexpected Peplums quattro, Dec 11 2026 20:00 EST hourly fashion run.
  // Trend: Unexpected Peplums, architectural peplum Spring/Summer 2027
  // (Tasoni SS27 Runway Report; News Fashion Blog Paris Fashion Week
  // Spring 2027 trend report; Givenchy, Balenciaga, Loewe).
  // Mimic gate 76.5 accept (embed 69.2, geometry 93.4) against Ember's own
  // canonical photo, no flaws, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Premium v2 gate 69.3 review (embed 57.6, geometry
  // 96.4), no named flaw, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS; the v1 premium take was superseded and not railed.
  // Swim gate 77.1 accept (embed 69.9, geometry 94.1), railed with flaw:
  // skin reads tanned and bronzed with glossy sheen, a shift from fair
  // canonical, feet cropped at bottom edge; never a remix seed,
  // renderVariation blocks it. Lingerie gate 88.5 accept (embed 85.2,
  // geometry 96.4), railed with flaw: small dark mark on right inner
  // wrist reads as a possible small tattoo; never a remix seed,
  // renderVariation blocks it. Identity lock: exact same face as her
  // canonical photo, platinum blonde blunt bob with bangs, fair skin tone
  // held as in the canonical photo, gold rose pendant (her own pendant,
  // not the gold N), no slimming, no hip locking, no tattoo, no billboard
  // lettering.
  "peplum-mimic-paris": {
    name: "Peplum Mimic Paris",
    outfit:
      "a burnt orange structured peplum jacket with a flared architectural hem, gold zip and toggle hardware, dark brown cuffs and a small refined gold N on the chest, matching burnt orange straight-leg trousers, a gold rose pendant, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a Paris rooftop terrace at night, Haussmann rooftops, city lights and the Eiffel Tower behind her, a green circuitry neon panel at the side",
    pose: "facing the camera with one hand in her hair, the other at her collar and legs crossed, confident and in charge",
  },
  "peplum-premium-nyc": {
    name: "Peplum Premium New York City",
    outfit:
      "a purple shard peplum jacket with green circuitry traces, gold hardware, a flared architectural hem and a small refined gold N on the chest over a brown corset top, brown leather trousers, a gold rose pendant, and black ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk in New York City at night, moored yachts, dock lights and the lit skyline behind her",
    pose: "facing the camera with arms crossed low and legs crossed, confident and in charge",
  },
  "peplum-swim-dubai": {
    name: "Peplum Swim Dubai",
    outfit:
      "an orange swim-style two-piece set with turquoise and green panels, thin straps with gold hardware, a structured corset top opening into a flared peplum waist, a matching high-cut bottom with gold buckle hardware, a gold rose pendant, and gold ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing in front of a glass facade in Dubai at night, city lights, palm trees and green neon behind her",
    pose: "facing the camera with hands behind her back and legs crossed, confident and in charge",
  },
  "peplum-lingerie-miami": {
    name: "Peplum Lingerie Miami Beach",
    outfit:
      "a plain editorial deep purple lace and satin lingerie set with thin straps, gold hardware and a flared peplum hem with lace overlay, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on a Miami Beach rooftop terrace at night, string lights, palm trees and the lit skyline behind her",
    pose: "facing the camera with both hands raised to her hair, confident and in charge",
  },
  // Polka dots pair, Dec 11 2026 18:00 EST hourly fashion run. Trend:
  // Polka dots, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher).
  // Mimic gate 82.0 accept (embed 76.5, geometry 95.0) against Ember's own
  // canonical photo, clean seedable, remix enabled, not in BUILT_IN_FLAWS.
  // Swim gate 64.3 review (embed 51.5, geometry 94.2) against Ember's own
  // canonical photo, railed with flaw: framing, feet cut at the bottom edge, full silhouette not held;
  // never a remix seed, renderVariation blocks it. Identity lock: exact
  // same face as her canonical photo, platinum blonde blunt bob with
  // bangs, fair skin tone held as in the canonical photo, gold rose
  // pendant (her own pendant, not the gold N), no slimming, no hip
  // locking, no tattoo, no billboard lettering.
  "polkadot-mimic-lantana": {
    name: "Polka Dot Mimic Lantana",
    outfit:
      "a black sleeveless square-neck fit-and-flare midi dress with ivory coin polka dots and a small refined gold N on the bodice, a gold rose pendant, and black pointed heels with bow and gold stud detail, premium shelf-ready designer quality",
    setting:
      "standing on a rooftop terrace at night in Lantana, pink lantana flowers, a green neon rail and a lit city and water skyline behind her",
    pose: "facing the camera with arms relaxed at her sides and legs crossed, confident and in charge",
  },
  "polkadot-swim-london": {
    name: "Polka Dot Swim London",
    outfit:
      "a black and ivory polka dot swim-style two-piece set with burgundy side panels, gold trim, gold chain straps, ring hardware and small refined gold N hardware, a gold rose pendant, and gold ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing on a rainy London street at night, wet pavement, street lamps and teal neon behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  // Metallic Outfits swim single, Dec 11 2026 17:43 EST hourly-fashion
  // test cycle. Gate 85.4 accept, clean seedable, remix enabled, not in
  // BUILT_IN_FLAWS. Identity lock: exact same face as her canonical photo,
  // platinum blonde blunt bob with bangs, fair skin tone held as in the
  // canonical photo, gold rose pendant (her own pendant, not the gold N),
  // no slimming, no hip locking, no tattoo, no billboard lettering. The
  // small gold N hardware on the top straps is the refined branding from
  // the compiled prompt, not billboard lettering.
  "metallic-swim-paris": {
    name: "Metallic Swim Paris",
    outfit:
      "a metallic gold, silver and pink swim-style two-piece top with a deep U neckline, thin straps and small refined gold N hardware on the top straps, a matching high-cut leg bottom with gold trim, and a gold rose pendant, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk in Paris at night, the Eiffel Tower and dock lights behind her, green rim light on her hair",
    pose: "facing the camera, confident and in charge",
  },
  // Purple Hues trio, Dec 11 2026 17:00 EST hourly fashion quattro.
  // Mimic gate 67.6 review, clean seedable. Premium gate 87.4 accept,
  // clean seedable. Swim gate 95.4 accept, railed with flaw: small tattoo
  // mark on right forearm; never a remix seed, renderVariation blocks it.
  // Identity lock: exact same face as her canonical photo, platinum blonde
  // blunt bob with bangs, full curves, fair skin tone held as in the
  // canonical photo, gold rose pendant (her own pendant, Dec 11 2026
  // 16:20 EST), no skin tone shift, no slimming, no tattoo, no billboard
  // lettering.
  "purplehues-mimic-miami": {
    name: "Purple Hues Mimic Miami",
    outfit:
      "an electric violet tailored blazer with a royal purple satin top and matching wide-leg trousers, small gold N branding, a gold rose pendant and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on the Miami Beach waterfront at golden hour, sun glitter on the water behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "purplehues-premium-dc": {
    name: "Purple Hues Premium DC",
    outfit:
      "a purple shard wrap dress with green circuitry lines and gold hardware, lace-top stockings, a gold rose pendant and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a Washington DC rooftop at blue hour, the Capitol dome behind her",
    pose: "facing the camera with one hand at her collarbone and one step forward, confident and in charge",
  },
  "purplehues-swim-dubai": {
    name: "Purple Hues Swim Dubai",
    outfit:
      "a fitted purple and gold swim-style two-piece set with thin straps and a high-cut leg, a gold rose pendant and gold heels, premium shelf-ready designer quality",
    setting:
      "standing under a covered arcade in Dubai at night, lanterns behind her",
    pose: "facing the camera with one hand in her hair, the other hand on her thigh and one step forward, confident and in charge",
  },
  "doubledenim-mimic-lantana": {
    name: "Double Denim Mimic Lantana",
    outfit:
      "a dark indigo denim button-up shirt with gold buttons and a small refined gold N emblem tucked into dark indigo high-waisted straight-leg jeans with a brown leather belt and gold N buckle, a light-wash denim jacket draped over her shoulders, and dark navy ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing on a stone terrace at Lantana Beach at golden hour, olive trees, pink flowers, a coastal town and the ocean behind her",
    pose: "facing the camera with both hands behind her head and legs apart, confident and in charge",
  },
  "doubledenim-premium-dubai": {
    name: "Double Denim Premium Dubai",
    outfit:
      "a dark indigo denim jacket with purple geometric shard panels, green circuitry lines, gold hardware and a small refined gold N emblem over a magenta lace-trim top, dark indigo jeans with matching purple shard and green circuitry panels, a black belt with a gold buckle, and purple heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "walking a lamplit Dubai promenade at night, palm trees, storefronts and lit towers behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident and in charge",
  },
  // Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes
  // visual check only. Railed with flaw: skin tone shift from canonical,
  // tanned bronze body. Never use as a remix seed; renderVariation blocks
  // it outright. Flag for owner review: small gold N pendant is Kaedra's signature
  // jewelry; Ember's own pendant pending owner call.
  "purple-office-ember-penthouse": {
    name: "Purple Office Ember Penthouse Night",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small refined gold N pendant and a gold watch, premium shelf-ready designer quality",
    setting:
      "seated at a desk in a glass penthouse office at night with a city skyline behind her, purple neon lighting",
    pose: "seated facing the camera with one hand resting on the desk and the other arm relaxed at her side, confident and in charge",
  },
  // Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes
  // visual check only. Clean seedable. Flag for owner review: small gold N pendant
  // is Kaedra's signature jewelry; Ember's own pendant pending owner call.
  "purple-office-ember-paris-boardroom": {
    name: "Purple Office Ember Paris Boardroom",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small refined gold N pendant and a gold watch, premium shelf-ready designer quality",
    setting:
      "standing in a Paris boardroom at golden hour, Eiffel Tower and Haussmann rooftops behind her",
    pose: "standing facing the camera, confident and in charge",
  },
  // Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes
  // visual check only. Railed with flaw: skin tone shift from canonical,
  // tanned bronze body. Never use as a remix seed; renderVariation blocks
  // it outright. Flag for owner review: small gold N pendant is Kaedra's signature
  // jewelry; Ember's own pendant pending owner call.
  "purple-office-ember-tokyo-neon": {
    name: "Purple Office Ember Tokyo Neon Office",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small refined gold N pendant and a gold watch, premium shelf-ready designer quality",
    setting:
      "leaning against a concrete pillar in a Tokyo neon office at night, neon signs behind her",
    pose: "leaning against the pillar with arms crossed, facing the camera, confident and in charge",
  },
  // Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes
  // visual check only. Railed with flaw: skin tone shift from canonical,
  // tanned bronze body. Never use as a remix seed; renderVariation blocks
  // it outright. Flag for owner review: small gold N pendant is Kaedra's signature
  // jewelry; Ember's own pendant pending owner call.
  "purple-office-ember-redcarpet-entrance": {
    name: "Purple Office Ember Red Carpet Entrance",
    outfit:
      "a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small refined gold N pendant and a gold watch, premium shelf-ready designer quality",
    setting:
      "standing on a red carpet entrance with a NouGenAI step-and-repeat backdrop and photographers behind her",
    pose: "standing facing the camera, confident and in charge",
  },
  "executive-penthouse-night": {
    name: "Executive Penthouse Night",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, premium shelf-ready designer quality",
    setting:
      "standing in a glass penthouse at night with a city skyline behind her",
    pose: "facing the camera with one gloved hand on her hip and the other arm relaxed at her side, confident and in charge",
  },
  "executive-paris-golden": {
    name: "Executive Paris Golden Hour",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, premium shelf-ready designer quality",
    setting:
      "walking on a Paris street at golden hour, cafe tables, Haussmann buildings and passersby behind her",
    pose: "walking toward the camera with arms slightly out at her sides, confident and in charge",
  },
  "executive-tokyo-neon": {
    name: "Executive Tokyo Neon",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, premium shelf-ready designer quality",
    setting:
      "standing on a neon-lit Tokyo street at night, ramen signs, lanterns and vending machines behind her",
    pose: "facing the camera with one gloved hand raised to her hair and the other arm relaxed at her side, confident and in charge",
  },
  "executive-redcarpet-staircase": {
    name: "Executive Red Carpet Staircase",
    outfit:
      "a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, premium shelf-ready designer quality",
    setting:
      "standing on a red-carpeted grand staircase in a marble hotel lobby with a brass banister beside her",
    pose: "facing the camera with one gloved hand on her hip and the other resting on the banister, confident and in charge",
  },
  "executive-purple-london-rooftop": {
    name: "Executive Purple London Rooftop",
    outfit:
      "a deep purple geometric shard-pattern long coat with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim and long purple leather gloves with green circuitry lines, premium shelf-ready designer quality",
    setting:
      "standing on a London rooftop at dusk with Big Ben, Parliament and the Thames skyline behind her",
    pose: "facing the camera with both gloved hands raised to her collar, confident and in charge",
  },
  "executive-purple-dubai-marina": {
    name: "Executive Purple Dubai Marina",
    outfit:
      "a deep purple geometric shard-pattern long coat with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim and long purple leather gloves with green circuitry lines, a small refined gold N pendant, premium shelf-ready designer quality",
    setting:
      "standing on a Dubai marina promenade at night, yachts, palm trees and lit towers behind her",
    pose: "facing the camera with arms crossed, confident and in charge",
  },
  "wrapcoats-premium-nyc": {
    name: "Wrap Coats Premium · New York City",
    outfit:
      "a deep purple shard faceted belted wrap coat with green circuitry lines, gold hardware, a gold belt buckle, a small refined gold N emblem and a high front slit over black lace-top stockings, and black ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a stone plaza in New York City in daylight, bare trees, benches, planters, brownstones and a columned building behind her",
    pose: "facing the camera with both hands behind her head and legs apart, confident and in charge",
  },
  "wrapcoats-swim-dubai": {
    name: "Wrap Coats Swim · Dubai",
    outfit:
      "a fitted swim-style two-piece set in mauve and olive green with teal trim and gold buckle hardware, with an olive and mauve wrap cape with gold trim, gold toggle hardware and a small refined gold N emblem draped over her shoulders, premium shelf-ready designer quality",
    setting:
      "standing on lamplit stone steps in Dubai at night, a green neon line, stone walls and lit towers behind her",
    pose: "facing the camera with arms crossed low, hands resting on her thigh and legs crossed, confident and in charge",
  },
  "operagloves-premium-paris": {
    name: "Opera Gloves Premium · Paris",
    outfit:
      "a deep purple shard faceted leather catsuit with a deep zip neckline, green circuitry lines, gold strap and buckle hardware and a gold N emblem, long matching purple opera gloves with gold cuffs, and purple boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit Paris marina dock at night, moored boats, string lights, Haussmann buildings and the Eiffel Tower behind her",
    pose: "facing the camera with one hand on her hip, the other arm extended to the side and legs crossed, confident and in charge",
  },
  "operagloves-swim-dc": {
    name: "Opera Gloves Swim · Washington DC",
    outfit:
      "a fitted swim-style two-piece set in mauve and olive green with teal trim, gold buckle hardware and a small refined gold N emblem, long olive and mauve opera gloves with gold buttons, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on wide marble steps in Washington DC in daylight, classical columns, a stone balustrade and a columned building behind her under a cloudy sky",
    pose: "facing the camera with hands behind her back and legs apart, confident and in charge",
  },
  "thighhigh-mimic-london": {
    name: "Thigh-High Boots Mimic London",
    outfit:
      "a long black belted tailored coat with gold hardware and a small refined gold N emblem over a brown skirt, and brown leather thigh-high boots with gold ankle buckles, premium shelf-ready designer quality",
    setting:
      "standing on a London rooftop terrace at night, green circuitry neon, string lights, a metal railing, the river and the lit city skyline behind her",
    pose: "facing the camera with one hand in her coat pocket and legs apart, confident and in charge",
  },
  "thighhigh-premium-lakeworth": {
    name: "Thigh-High Boots Premium Lake Worth Pier",
    outfit:
      "a deep purple shard faceted sleeveless bodysuit with green circuitry lines, a gold front zip, gold buckle hardware and a gold N emblem, and matching purple shard thigh-high boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing beside reflective glass at Lake Worth Pier in daylight, the wooden pier, ocean, palm trees and beachfront buildings behind her",
    pose: "facing the camera with one knee raised, one hand at her hair and the other at her collar, confident and in charge",
  },
  "thighhigh-swim-dubai": {
    name: "Thigh-High Boots Swim Dubai",
    outfit:
      "a burgundy leather swim-style two-piece set with gold trim, gold buckle hardware, teal side panels and a small refined gold N emblem, and burgundy leather thigh-high platform boots with gold zips and buckles, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit Dubai promenade at night, palm trees, green circuitry neon, lanterns and lit towers behind her",
    pose: "facing the camera with hands resting on her thighs and legs apart, confident and in charge",
  },
  "thighhigh-lingerie-dc": {
    name: "Thigh-High Boots Lingerie Washington DC",
    outfit:
      "a plain editorial deep purple satin and lace lingerie set with green circuitry embroidery, gold hardware and a small refined gold N emblem, and matching purple lace and satin thigh-high boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a tree-lined Washington DC street in daylight, brownstones, palm trees, street lamps and green trees behind her",
    pose: "facing the camera with one hand on her hip, the other behind her head and legs crossed, confident and in charge",
  },
  "fauxfur-premium-lakeworth": {
    name: "Faux Fur Premium Lake Worth Pier",
    outfit:
      "a long deep purple tailored coat with a low-pile purple faux fur collar, green circuitry embroidery, gold trim, gold hardware and a small refined gold N emblem over a deep purple plunging jumpsuit with purple lace stockings and purple ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "walking the Lake Worth Pier boardwalk in daylight, wooden railings, palm trees, beachfront buildings and the ocean behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  "fauxfur-swim-dc": {
    name: "Faux Fur Swim Washington DC",
    outfit:
      "a fitted swim-style two-piece set in tan, sage green and deep teal color block with low-pile sage faux fur trim, gold chain straps, a high-cut leg, a small refined gold N emblem, and navy strappy heels with gold N hardware, premium shelf-ready designer quality",
    setting:
      "standing in a Washington DC plaza in daylight, classical stone buildings, bare trees, planters, a fountain and the Capitol dome behind her",
    pose: "facing the camera with both arms extended wide and legs apart, confident and in charge",
  },
  "fauxfur-lingerie-dubai": {
    name: "Faux Fur Lingerie Dubai",
    outfit:
      "a plain editorial deep purple satin and lace lingerie set with low-pile purple faux fur shoulder and hip trim, green circuitry embroidery, a small refined gold N emblem, garter straps, purple lace-top stockings, gold hardware, and purple heels, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit Dubai promenade at night, palm trees, green neon light, lanterns and lit towers behind her",
    pose: "facing the camera with hands resting on her thighs and legs apart, confident and in charge",
  },
  "twotone-mimic-miami": {
    name: "Two-Tone Mimic Miami Beach",
    outfit:
      "a chartreuse crew-neck knit with a bright blue contrast collar and cuffs and a small refined gold N emblem, forest green tailored trousers, and a bright blue sash belt with gold buckle hardware, premium shelf-ready designer quality",
    setting:
      "standing beside reflective glass in Miami Beach in daylight, blue sky bounce, palm trees, white architecture and the ocean behind her",
    pose: "facing the camera with both arms raised overhead and hands clasped, confident and in charge",
  },
  "twotone-premium-nyc": {
    name: "Two-Tone Premium New York City",
    outfit:
      "a two-tone quilted tailored jumpsuit split down the middle in shard purple and deep red with green circuitry embroidery, gold hardware, a gold N emblem, and purple ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a New York City rooftop terrace in daylight, planters, olive trees, a glass railing and the city skyline behind her",
    pose: "facing the camera with one hand on her hip and legs apart, confident and in charge",
  },
  "twotone-swim-tokyo": {
    name: "Two-Tone Swim Tokyo",
    outfit:
      "a fitted swim-style two-piece set in navy and bright blue two-tone color block with chartreuse trim, thin straps, a high-cut leg, gold ring hardware, a small refined gold N emblem, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on wide lamplit Tokyo stone steps at night, a stone wall with a green circuitry neon line, bamboo, traditional shopfronts and wet pavement behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "twotone-lingerie-london": {
    name: "Two-Tone Lingerie London",
    outfit:
      "a plain editorial lace and satin lingerie set in deep shard purple with chartreuse and bright blue two-tone embroidery, garter straps, purple lace stockings, gold hardware, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing in a London glass atrium at blue hour, twilight blue glass, warm interior light, hanging lamps and planters behind her",
    pose: "facing the camera with arms crossed low and legs crossed, confident and in charge",
  },
  "leopardprint-swim-tokyo": {
    name: "Leopard Print Swim Tokyo",
    outfit:
      "a fitted swim-style two-piece set with a camel and chocolate leopard print motif, thin straps, a high-cut leg, olive trim bands, gold buckle hardware, a small refined gold N emblem, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing under a lamplit Tokyo hotel porte-cochere at night, dark stone pillars, hanging lanterns, green circuitry neon, bonsai planters, wet stone paving and the city skyline behind her",
    pose: "facing the camera with both hands at her straps and legs crossed, confident and in charge",
  },
  "bowslace-mimic-paris": {
    name: "Bows Lace Mimic Paris",
    outfit:
      "a cream fuzzy buttoned cardigan with a black lace bow at the collar, black delicate lace cuffs, gold buttons and a gold N emblem, pink satin wide-leg trousers, and dark green pointed heels, premium shelf-ready designer quality",
    setting:
      "standing under a rainy Paris stone arcade in daylight, wet reflective pavement, cafe awnings and Haussmann buildings behind her",
    pose: "facing the camera with hands behind her back and legs apart, confident and in charge",
  },
  "bowslace-premium-nyc": {
    name: "Bows Lace Premium New York City",
    outfit:
      "a purple shard faceted blazer with black delicate lace trim, gold buttons, a purple satin bow brooch and a gold N emblem over a purple satin blouse with black lace trim, olive gold satin trousers with green circuitry lines, and black ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "walking down a New York City street in daylight, bare trees, palm trees, stone buildings and parked cars behind her",
    pose: "walking toward the camera with one hand at her hair and legs crossed, confident and in charge",
  },
  "bowslace-swim-palmbeach": {
    name: "Bows Lace Swim Palm Beach Island (Worth Ave)",
    outfit:
      "a gold and ivory swim-style two-piece outfit with delicate ivory lace trim, a gold satin bow at the center front, gold buckle hardware, gold N emblems, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing under a sunny Palm Beach Island stone arcade, shop awnings, stone columns and palm trees behind her",
    pose: "facing the camera with both hands behind her head and legs apart, confident and in charge",
  },
  "bowslace-lingerie-dubai": {
    name: "Bows Lace Lingerie Dubai",
    outfit:
      "a deep purple satin and delicate lace lingerie set with small purple bows at the hips, garter straps, purple floral lace stockings with bow-topped lace bands, gold hardware, and strappy heels, premium shelf-ready designer quality",
    setting:
      "standing under a lamplit Dubai hotel porte-cochere at night, hanging lanterns, palm trees, green circuitry neon light and the city skyline behind her",
    pose: "facing the camera with arms at her sides and legs apart, confident and in charge",
  },
  "intelligentlayering-mimic-miami": {
    name: "Intelligent Layering Mimic Miami Beach",
    outfit:
      "a chunky charcoal cable knit cardigan with cream trim layered with a black leather long coat with a gold N emblem and gold zip over a black satin lace-trim shirt, high-waist charcoal tailored trousers with gold buttons, and black pointed heels with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a Miami Beach boardwalk in daylight, palm trees, a marina railing, yachts and white buildings behind her",
    pose: "facing the camera with both arms raised overhead and legs apart, confident and in charge",
  },
  "intelligentlayering-premium-nyc": {
    name: "Intelligent Layering NouGenAi Premium New York City",
    outfit:
      "a long purple shard coat with green circuitry lines, gold piping, gold hardware and a gold N emblem over a purple deep neckline tailored layered suit with black leather panels, green circuitry embroidery, a black belt with gold buckle, and purple heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing in the middle of a New York City street, brownstones, bare trees, palm trees and parked cars behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  "intelligentlayering-swim-london": {
    name: "Intelligent Layering Swim London",
    outfit:
      "a swim-style two-piece set in tan and turquoise panels with lavender lace trim, brown straps, gold buckle hardware and gold N strap emblems, and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "walking on a London rooftop terrace, olive trees in planters and the city skyline behind her under an overcast sky",
    pose: "walking toward the camera with both hands in her hair and legs crossed, confident and in charge",
  },
  "cargoutility-mimic-dubai": {
    name: "Cargo Utility Mimic Dubai",
    outfit:
      "a burgundy utility jacket with dark green trim, flap pockets, gold hardware and a gold N emblem over a black lace-trim camisole, chocolate brown refined cargo pants with dark green cargo pockets, and black heeled ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a Dubai plaza at golden hour, stone paving, palm trees, cafe terraces and the lit skyline behind her",
    pose: "facing the camera with hands behind her back and legs apart, confident and in charge",
  },
  "cargoutility-premium-lakeworth": {
    name: "Cargo Utility Premium Lake Worth Pier",
    outfit:
      "an open purple shard utility jacket with faceted panels, green circuitry lines, flap pockets, gold hardware and a gold N emblem over a black lace bra, burgundy refined cargo pants with purple shard panels, green circuitry, gold zips and buckles, and black and gold heeled boots, premium shelf-ready designer quality",
    setting:
      "standing on the Lake Worth Pier boardwalk at golden hour, wooden pilings, calm water, moored boats and palm trees behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "cargoutility-lingerie-paris": {
    name: "Cargo Utility Lingerie Paris",
    outfit:
      "an open dark utility jacket with gold hardware and a gold N emblem over a purple lace bra, purple refined cargo pants with lace panels and gold hardware, and purple heeled boots, premium shelf-ready designer quality",
    setting:
      "walking a rainy covered Paris riverside walkway, wet cobblestones, moored boats, the river and Haussmann buildings behind her",
    pose: "walking toward the camera holding her jacket collar with both hands and legs crossed, confident and in charge",
  },
  "skirtsuit-swim-dc": {
    name: "Skirt Suits Swim Washington DC",
    outfit:
      "a fitted swim-style two-piece set in triadic terracotta, green and periwinkle color block panels with periwinkle piping, gold trim, gold buckle hardware and a small gold N emblem, premium shelf-ready designer quality",
    setting:
      "standing on a Washington DC rooftop terrace at night, stone balustrade, planters, green light and the lit city skyline behind her",
    pose: "facing the camera with arms at her sides and legs together, confident and in charge",
  },
  "skirtsuit-lingerie-tokyo": {
    name: "Skirt Suits Lingerie Tokyo",
    outfit:
      "a deep shard purple satin blazer and pencil skirt with lace panels, green circuitry embroidery, a gold front zip and a gold N emblem over a deep purple lace bra, sheer black stockings, and purple heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a Tokyo marina boardwalk at night, yachts, harbor water, mooring posts and lamplight behind her",
    pose: "facing the camera with hands in her blazer pockets and legs crossed, confident and in charge",
  },
  "stripedknits-mimic-lakeworth": {
    name: "Striped Knits Mimic Lake Worth Pier",
    outfit:
      "a bold striped knit sweater in brown and blue stripes with burgundy and cream accents, gold buttons and a small gold N emblem, wide-leg denim, and gold designer heels, premium shelf-ready designer quality",
    setting:
      "standing on lamplit stone steps at Lake Worth Pier at night, wooden pier, dark water, mooring posts and green circuitry light behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "stripedknits-premium-tokyo": {
    name: "Striped Knits Premium Tokyo",
    outfit:
      "a bold striped knit sweater and matching knit skirt set in purple shards with magenta diagonal stripes, green circuitry accents, gold trim and gold hardware, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet Tokyo street at night beside glass towers with green circuitry light, lamplit shops and the city skyline behind her",
    pose: "facing the camera with both hands at her hair and legs crossed, confident and in charge",
  },
  "stripedknits-swim-dc": {
    name: "Striped Knits Swim Washington DC",
    outfit:
      "a swim-style two-piece outfit with a bold striped knit motif, thin straps, a high-cut leg, brown and blue stripe color block with burgundy bands, gold trim and gold N hardware, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing in a rainy Washington DC street at night, lamplit stone buildings, street lamps and wet pavement reflections behind her",
    pose: "facing the camera with arms crossed and legs apart, confident and in charge",
  },
  "stripedknits-lingerie-london": {
    name: "Striped Knits Lingerie London",
    outfit:
      "a plain editorial lace and satin lingerie set in deep shard purple with a bold stripe motif in the lace embroidery, garter straps, purple lace-top stockings, and gold hardware with gold N heels, premium shelf-ready designer quality",
    setting:
      "leaning on a stone balustrade on a London rooftop terrace in the day, cloudy skyline, spires and historic rooftops behind her",
    pose: "facing the camera with one hand raised behind her shoulder and legs crossed, confident and in charge",
  },
  "marabou-premium-nyc": {
    name: "Marabou Premium NYC",
    outfit:
      "a fitted purple shard tailored jacket with green circuitry lines, gold trim, gold buttons and a pale pink marabou plume collar and marabou cuffs over a black lace lingerie set, sheer black lace-top stockings, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a New York City rooftop terrace at night, lit lanterns, planters and the lit city skyline behind her",
    pose: "facing the camera with both hands at her hips and legs apart, confident and in charge",
  },
  "marabou-lingerie-paris": {
    name: "Marabou Lingerie Paris",
    outfit:
      "a purple satin and lace lingerie set with green circuitry embroidery, gold N hardware and pale pink marabou plume trim at the underbust and leg openings, sheer black lace-top stockings, and purple heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing beside reflective glass in Paris in the day, Haussmann buildings, trees and a bright sky reflected behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed at the knee, confident and in charge",
  },
  "shearling-premium-paris": {
    name: "Shearling Premium Paris",
    outfit:
      "a long purple quilted shard shearling coat with a cream shearling collar, cuffs and hem, red lapel lining, green circuitry lines, gold hardware, a small refined gold N on the lapel, and a brown belt with a gold buckle over black leggings, with purple ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "walking a covered Paris riverside boardwalk in golden morning rain, wet wooden decking, boats on the river, Haussmann buildings and low golden sun behind her",
    pose: "walking toward the camera with one hand resting on her thigh and legs crossed, confident and in charge",
  },
  "shearling-swim-nyc": {
    name: "Shearling Swim NYC",
    outfit:
      "a mauve and cream shearling-trim swim-style two-piece outfit with a gold N emblem and gold chain hardware under an open long brown shearling coat with cream shearling lining, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "descending lamplit stone steps in New York City at night, city towers, street lamps and green neon light behind her",
    pose: "facing the camera with one hand at her coat collar, the other arm extended and legs crossed, confident and in charge",
  },
  "shearling-lingerie-miami": {
    name: "Shearling Lingerie Miami Beach",
    outfit:
      "a purple lace lingerie set with green embroidery and garter straps with cream shearling thigh bands under a belted tan shearling-trim coat with a cream shearling collar, cuffs and hem and a small gold N on the lapel, and purple heels with gold N hardware, premium shelf-ready designer quality",
    setting:
      "standing in a lamplit Miami Beach arched colonnade at night, stone columns with green circuitry light, string lights and palm trees behind her",
    pose: "facing the camera with both arms raised overhead, hands clasped and legs crossed, confident and in charge",
  },
  "fringe-mimic-miami": {
    name: "Fringe Mimic Miami Beach",
    outfit:
      "a long cognac and chocolate brown suede fringe coat with black fringe trim, gold buttons, gold hardware and a gold N emblem worn open over a black lace lingerie set, black lace-top stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a wet Miami Beach street at night, palm trees, green neon, lamplit art deco buildings and reflections on the pavement behind her",
    pose: "facing the camera with one hand raised in a wave and one knee bent, confident and in charge",
  },
  "fringe-premium-dc": {
    name: "Fringe Premium Washington DC",
    outfit:
      "a purple shard fringed jacket with faceted purple shard panels, green circuitry lines, gold trim, a gold N emblem, and purple and gold fringe at the shoulders, sleeves and hem, premium shelf-ready designer quality",
    setting:
      "standing under a lamplit Washington DC stone arcade at night, arched columns, hanging lanterns and historic stone facades behind her",
    pose: "facing the camera with one hand in her hair and one arm across her waist, confident and in charge",
  },
  "fringe-two-piece-tokyo": {
    name: "Fringe Two-Piece Tokyo",
    outfit:
      "a gold and periwinkle blue swim-style two-piece outfit with beaded gold fringe trim, gold ring hardware, a gold N clasp, a high-cut leg, and gold fringe ankle heels, premium shelf-ready designer quality",
    setting:
      "standing beside reflective glass in Tokyo in the day, blue sky bounce, rooftops and the city skyline behind her",
    pose: "facing the camera with arms behind her back and one knee bent, confident and in charge",
  },
  "fringe-lingerie-london": {
    name: "Fringe Lingerie London",
    outfit:
      "a deep shard purple satin and lace lingerie set with gold beaded fringe trim, green circuitry embroidery, gold hardware and gold N emblems, purple lace stockings with garter straps, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on wide lamplit London stone steps at night, historic stone facades and architectural uplights behind her",
    pose: "facing the camera with arms extended to her sides and legs crossed, confident and in charge",
  },
  "tailored-leather-premium-dc": {
    name: "Tailored Leather Premium DC",
    outfit:
      "a tailored purple shard leather jacket with green circuitry lines, gold zips, gold hardware and a gold N emblem over a matching purple leather bralette, fitted purple leather trousers with shard hip panels, and black thigh-high boots with gold N buckles, premium shelf-ready designer quality",
    setting:
      "standing on a Washington DC rooftop at night, the Washington Monument, the Capitol dome and the lit city skyline behind her",
    pose: "facing the camera with both hands raised to her hair, confident and in charge",
  },
  "tailored-leather-lingerie-paris": {
    name: "Tailored Leather Lingerie Paris",
    outfit:
      "a black and purple tailored leather lingerie set with lace trim, green circuitry embroidery, gold hardware and a gold N emblem, sheer black lace-top stockings, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a wet Paris marina boardwalk at night, moored boats, masts, lamplit Haussmann buildings and street lamps behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "trains-bustles-premium-tokyo": {
    name: "Trains and Bustles Premium Tokyo",
    outfit:
      "a purple velvet tailored jacket with gold trim, a gold N emblem and green circuitry embroidery over a bustled purple gown with black lace panels, a high slit and a sweeping purple shard floor train, and purple heels with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on a sunlit Tokyo waterfront boardwalk, harbor water, boats and the city skyline behind her",
    pose: "facing the camera with one hand at her collar, the other on her thigh and one leg forward through the slit, confident and in charge",
  },
  "trains-bustles-lingerie-dc": {
    name: "Trains and Bustles Lingerie Washington DC",
    outfit:
      "a purple satin and ivory lace lingerie set with gold N emblems and green circuitry embroidery, a bustled purple overskirt with ivory lace trim and a floor train, sheer black lace-top stockings, and gold heels, premium shelf-ready designer quality",
    setting:
      "walking through a lamplit Washington DC stone arcade at night, arched columns and the Capitol dome behind her",
    pose: "walking toward the camera with legs crossed, confident and in charge",
  },
  "high-slit-mimic-london": {
    name: "High Slit Mimic London",
    outfit:
      "a black long-sleeve high-slit gown with white side panels, gold buckle belt and hardware, a gold N emblem, burgundy velvet slit lining, and black heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a London rooftop terrace at night, the lit skyline, river and historic rooftops behind her, green circuitry neon light at the edge",
    pose: "facing the camera with both hands behind her head and one leg crossed through the high slit, confident and in charge",
  },
  "high-slit-premium-tokyo": {
    name: "High Slit Premium Tokyo",
    outfit:
      "a purple shard faceted sleeveless gown with a deep plunge neckline, green circuitry lines, gold buckle belt and hardware, a gold N emblem, a high slit and a floor train, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing in a sunlit Tokyo plaza, modern glass buildings, stone paving and city towers behind her",
    pose: "facing the camera with hands at her hips and one leg forward through the high slit, confident and in charge",
  },
  "high-slit-two-piece-dc": {
    name: "High Slit Two-Piece Washington DC",
    outfit:
      "a gold ribbed swim-style two-piece outfit with blue, black and lilac trim, gold N hardware, a high-cut leg, and black sheer ankle heels with gold N hardware, premium shelf-ready designer quality",
    setting:
      "standing on a rainy covered marina pier at night in Washington DC, boats, wet wooden decking, string lights and green neon light behind her",
    pose: "facing the camera with one arm behind her head, the other hand at her shoulder and legs crossed, confident and in charge",
  },
  "sheer-layering-lingerie-nyc": {
    name: "Sheer Layering Lingerie NYC",
    outfit:
      "a deep shard purple satin and ivory lace lingerie set with sheer mesh layering over opaque underpinnings, gold hardware, purple lace stockings with ivory lace tops, and burgundy heels, premium shelf-ready designer quality",
    setting:
      "walking a lamplit New York City waterfront promenade at night, skyline towers and street lamps behind her",
    pose: "walking toward the camera with legs crossed, confident and in charge",
  },
  "electric-blue-premium-lantana": {
    name: "Electric Blue Premium Lantana",
    outfit:
      "a purple shard tailored blazer and wide-leg trousers with green circuitry lines, gold trim, and a gold N emblem over a chocolate brown turtleneck with black heeled boots, premium shelf-ready designer quality",
    setting:
      "standing on a wet Lantana Beach promenade at night, ocean, street lamps and lit beachfront buildings behind her",
    pose: "facing the camera with one arm raised behind her head and legs crossed, confident and in charge",
  },
  "electric-blue-swim-nyc": {
    name: "Electric Blue Swim NYC",
    outfit:
      "an electric blue and chocolate brown color-block swim-style two-piece outfit with a deep U neckline, thin straps, high-cut leg, gold trim, a gold N emblem, and strappy heels, premium shelf-ready designer quality",
    setting:
      "standing under a gilded hotel porte-cochere in New York City at night, lanterns, green neon circuitry light and a yellow cab behind her",
    pose: "facing the camera with arms behind her back and legs crossed, confident and in charge",
  },
  "electric-blue-lingerie-paris": {
    name: "Electric Blue Lingerie Paris",
    outfit:
      "an electric blue satin lace two-piece set with black lace trim, purple shard motifs, green circuitry accents, gold trim, a gold N emblem, black lace-top stockings, and black heels, premium shelf-ready designer quality",
    setting:
      "standing on a Paris rooftop terrace at night, Haussmann rooftops and the Eiffel Tower in the distance behind her",
    pose: "facing the camera with both hands at her shoulders and legs crossed, confident and in charge",
  },
  "garden-doors-branded": {
    name: "Garden Doors Branded",
    outfit:
      "a black swim-style two-piece outfit with lace trim, sheer black hosiery with lace bands, a small gold N pendant necklace, and gold bracelets, premium shelf-ready designer quality",
    setting:
      "standing between carved wooden garden doors with glowing gold N emblems and a gold and neon green NouGenAI sign overhead, pink and red roses framing the doors",
    pose: "facing the camera with both hands raised to her temples, confident and in charge",
  },
  "garden-doors-clean": {
    name: "Garden Doors Clean",
    outfit:
      "a black swim-style two-piece outfit with lace trim, sheer black hosiery with lace bands, a small gold N pendant necklace, and gold bracelets, premium shelf-ready designer quality",
    setting:
      "standing between weathered carved wooden garden doors framed by pink and red roses, green garden behind her",
    pose: "facing the camera with both hands raised to her temples, confident and in charge",
  },
  "antique-lace-mimic": {
    name: "Antique Lace Mimic",
    outfit:
      "an ivory antique heirloom lace mini dress with cap sleeves, gold buttons and a gold-buckled belt, an ivory lace headscarf, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing at a lantern-lit stone hotel entrance in DC at night, marble columns and warm wall lanterns",
    pose: "standing in three-quarter view with one hand behind her head, confident and in charge",
  },
  "antique-lace-premium": {
    name: "Antique Lace Premium",
    outfit:
      "a purple antique heirloom lace mini dress with green circuit embroidery and cap sleeves, a purple lace headscarf, and black heels with gold ankle straps, premium shelf-ready designer quality",
    setting:
      "standing before a palm-lined hotel porte-cochere in Palm Beach at night, warm lanterns and green accent light",
    pose: "walking toward the camera, confident and in charge",
  },
  "antique-lace-two-piece": {
    name: "Antique Lace Two-Piece",
    outfit:
      "a purple antique heirloom lace swim-style two-piece outfit with gold trim, sheer black hosiery with purple lace bands, and a purple lace headscarf, premium shelf-ready designer quality",
    setting:
      "standing in a rainy glasshouse above the Tokyo skyline at night, rain on the glass, green neon accent light and bonsai trees",
    pose: "facing the camera with arms crossed low, confident and in charge",
  },
  "antique-lace-lingerie": {
    name: "Antique Lace Lingerie",
    outfit:
      "a purple antique heirloom lace swim-style two-piece outfit with green circuit embroidery and gold hardware, sheer black hosiery with purple lace bands, and a purple lace headscarf, premium shelf-ready designer quality",
    setting:
      "walking a wet stone London street, historic facades and a red bus behind her",
    pose: "mid-stride toward the camera, one arm extended, confident and in charge",
  },
  "boa-hancock-cosplay": {
    name: "Boa Hancock Cosplay",
    outfit:
      "a red and purple satin qipao-style gown with snake embroidery, a high slit, gold trim and gold snake earrings, premium shelf-ready designer quality",
    setting:
      "standing on marble temple steps between snake-carved stone columns, cherry blossoms and palm trees, sea in the distance",
    pose: "facing the camera with one hand on her hip, confident and in charge",
  },
  "yor-forger-cosplay": {
    name: "Yor Forger Cosplay",
    outfit:
      "a black dress with red lining, puff sleeves, a buttoned bodice and a flowing open skirt, black stockings, black heels and a red rose hair ornament, premium shelf-ready designer quality",
    setting: "walking through an elegant living room with a green velvet sofa and framed paintings",
    pose: "walking toward the camera, confident and in charge",
  },
  "makima-cosplay": {
    name: "Makima Cosplay",
    outfit:
      "a white button-down shirt, a black necktie, black tailored trousers and a long black trench coat worn over the shoulders, premium shelf-ready designer quality",
    setting: "walking down a tree-lined city sidewalk",
    pose: "walking toward the camera, confident and in charge",
  },
  "nami-cosplay": {
    name: "Nami Cosplay",
    outfit:
      "a green and white striped bikini top, blue jeans with a brown belt and stacked gold bracelets, premium shelf-ready designer quality",
    setting: "standing barefoot on a sunny wooden marina dock with sailboats and palm trees behind her",
    pose: "facing the camera with one hand on her hip, confident and in charge",
  },
  "tsunade-cosplay": {
    name: "Tsunade Cosplay",
    outfit:
      "a grey wrap top with a wide dark sash, navy trousers, a long green haori coat and dark sandals, premium shelf-ready designer quality",
    setting: "standing on a stone path in a Japanese garden before a wooden torii gate",
    pose: "facing the camera with both hands on her hips, confident and in charge",
  },
  "pistachio-silk-paris": {
    name: "Pistachio Silk Paris",
    outfit:
      "a pistachio green silk two-piece lingerie set with lace trim and gold hardware, and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a rainy stone balcony in Paris, Haussmann rooftops and chimneys behind her",
    pose: "facing the camera with one hand raised to her hair, confident and in charge",
  },
  "emerald-leavers-lace-dc": {
    name: "Emerald Leavers Lace DC",
    outfit:
      "an emerald green Leavers lace two-piece lingerie set with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit cobblestone plaza in DC at night, columned stone buildings behind her",
    pose: "standing in three-quarter view with arms crossed low, confident and in charge",
  },
  "midnight-sheer-panel-lantana": {
    name: "Midnight Sheer Panel Lantana",
    outfit:
      "a midnight blue satin two-piece lingerie set with sheer lace panels and gold hardware, and sheer black hosiery with lace bands, premium shelf-ready designer quality",
    setting:
      "walking a lantern-lit palm-lined hotel courtyard in Lantana at night, string lights overhead",
    pose: "walking toward the camera with one arm raised overhead, confident and in charge",
  },
  "burgundy-soft-corset-tokyo": {
    name: "Burgundy Soft Corset Tokyo",
    outfit:
      "a burgundy satin soft corset lingerie set with lace trim and gold hardware, and sheer black hosiery with lace bands, premium shelf-ready designer quality",
    setting:
      "standing in a rainy glasshouse above the Tokyo skyline at night, neon city lights through the glass",
    pose: "facing the camera with one arm arched overhead, confident and in charge",
  },
  "crimson-black-mixed-london": {
    name: "Crimson Black Mixed London",
    outfit:
      "a crimson lace lingerie top with gold hardware and a black lingerie bottom with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a stone hotel balcony in London at dusk, the city skyline and clock tower behind her",
    pose: "standing in three-quarter view with one hand behind her head, confident and in charge",
  },
  "funnel-neck-mimic-paris": {
    name: "Funnel-Neck Mimic Paris",
    outfit:
      "a brown double-breasted funnel-neck coat with burgundy trim and gold buttons over a burgundy mini dress, sheer black tights and black ankle-strap heels, premium shelf-ready designer quality",
    setting:
      "standing in Paris day rain before a covered market arcade with a glass roof and wet stone",
    pose: "facing the camera with legs crossed at the knee and one arm extended, confident and in charge",
  },
  "funnel-neck-premium-lake-worth": {
    name: "Funnel-Neck Premium Lake Worth",
    outfit:
      "a long purple funnel-neck coat with gold hardware and a gold N emblem over a burgundy satin dress with green trim, sheer black lace stockings and black ankle boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on Lake Worth Pier at night, wooden pilings, dark water and green accent light",
    pose: "facing the camera with one hand raised to her hair and legs apart, confident and in charge",
  },
  "funnel-neck-two-piece-nyc": {
    name: "Funnel-Neck Two-Piece NYC",
    outfit:
      "a burgundy funnel-neck cropped jacket with gold trim and gold embroidery over a matching burgundy swim-style two-piece outfit with gold trim, sheer black hosiery with lace bands and black heels, premium shelf-ready designer quality",
    setting: "standing against a dark NYC night backdrop",
    pose: "facing the camera with one hand raised and the other resting on her thigh, confident and in charge",
  },
  "funnel-neck-lingerie-tokyo": {
    name: "Funnel-Neck Lingerie Tokyo",
    outfit:
      "a purple two-piece lingerie set with gold N detail and gold embroidery, a black lace funnel collar shrug, sheer black hosiery with lace bands and black heels, premium shelf-ready designer quality",
    setting:
      "standing on a rainy neon Tokyo street at night, wet pavement reflections and purple signage",
    pose: "standing in profile looking to the side with one hand at her collar, confident and in charge",
  },
  "balloon-mimic-tokyo": {
    name: "Balloon Trousers Mimic Tokyo",
    outfit:
      "a black lace bustier top, cream balloon trousers with a gold N waistband and gathered ankle cuffs, and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a rainy covered waterfront promenade in Tokyo at night, hanging lanterns, wet stone and city lights across the water",
    pose: "facing the camera with one arm arched overhead and the other hand in her trouser pocket, confident and in charge",
  },
  "balloon-premium-paris": {
    name: "Balloon Trousers Premium Paris",
    outfit:
      "a black lace top, purple satin balloon trousers with geometric embroidery, gold N detail and gathered ankle cuffs, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a rainy Paris riverfront colonnade, wet stone, the river and Haussmann facades behind her",
    pose: "facing the camera with one hand raised to her hair and the other on her hip, confident and in charge",
  },
  "balloon-two-piece-palm-beach": {
    name: "Balloon Two-Piece Palm Beach",
    outfit:
      "an antique gold satin swim-style two-piece outfit with ruffled balloon hip panels and gold heels, premium shelf-ready designer quality",
    setting:
      "walking an arched palm-lined Palm Beach walkway at night, string lights overhead and green accent light",
    pose: "walking toward the camera with one hand behind her head and the other raised, confident and in charge",
  },
  "balloon-lingerie-dc": {
    name: "Balloon Lingerie DC",
    outfit:
      "a purple satin two-piece lingerie set with lace trim and gold hardware, and sheer black lace stockings, premium shelf-ready designer quality",
    setting:
      "standing in a lantern-lit columned stone arcade in DC at night, wet pavement and rain",
    pose: "facing the camera with one hand at her chest and the other on her hip, legs crossed at the knee, confident and in charge",
  },
  "two-tone-two-piece": {
    name: "Two-Tone Two-Piece",
    outfit:
      "a royal blue and metallic gold two-tone color-blocked swim-style two-piece outfit with gold trim, premium shelf-ready designer quality",
    setting:
      "standing in a rainy covered arcade at night, hanging lanterns, wet reflective stone, planters and city lights",
    pose: "in side profile with one arm raised overhead, confident and in charge",
  },
  "faux-fur-mimic-lake-worth": {
    name: "Faux Fur Mimic Lake Worth",
    outfit:
      "a belted brown statement faux fur coat over a cream ribbed dress with gold trim, premium shelf-ready designer quality",
    setting:
      "standing on Lake Worth Pier in daylight, wooden pier, water, boats and palm trees behind her",
    pose: "facing the camera waving with one hand raised, confident and in charge",
  },
  "faux-fur-premium-tokyo": {
    name: "Faux Fur Premium Tokyo",
    outfit:
      "a purple statement faux fur cropped jacket with green circuit embroidery and a gold N emblem over a black satin mini dress, and sheer black hosiery with lace bands, premium shelf-ready designer quality",
    setting:
      "standing on a rainy Tokyo street at night, lanterns, neon signs and wet pavement reflections",
    pose: "facing the camera with one arm arched overhead and the other hand on her hip, confident and in charge",
  },
  "faux-fur-two-piece-dc": {
    name: "Faux Fur Two-Piece DC",
    outfit:
      "a burgundy swim-style two-piece outfit with statement faux fur trim and gold trim, premium shelf-ready designer quality",
    setting:
      "standing on a wet Washington DC street, the Capitol dome and columned buildings behind her",
    pose: "in side profile with both arms raised to her head, confident and in charge",
  },
  "spotlight-skirt-mimic-tokyo": {
    name: "Spotlight Skirt Mimic Tokyo",
    outfit:
      "a black camisole top with a gold N emblem, an ivory layered sweeping statement skirt with burgundy swath panels and gold embroidered trim, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a lantern-lit wooden veranda in Tokyo at night in drizzle, wet stone and city lights behind her",
    pose: "turned in three-quarter view with one arm extended, confident and in charge",
  },
  "spotlight-skirt-premium-london": {
    name: "Spotlight Skirt Premium London",
    outfit:
      "a purple satin top with a gold N emblem, a purple layered statement skirt with green circuitry embroidery, gold chain detail and magenta swath panels, and sheer black hosiery with lace bands, premium shelf-ready designer quality",
    setting:
      "standing under a glass-roofed stone colonnade in London in drizzle, wet pavement, hanging lamps and potted plants",
    pose: "facing the camera with one arm arched overhead and one knee raised through the skirt slit, confident and in charge",
  },
  "spotlight-skirt-two-piece-palm-beach": {
    name: "Spotlight Skirt Two-Piece Palm Beach",
    outfit:
      "a burgundy swim-style two-piece outfit with gold trim and gold N detail, and a burgundy layered sheer swath skirt with gold embroidered trim, premium shelf-ready designer quality",
    setting:
      "standing on a sunny cobblestone Palm Beach street, stone storefronts, palm trees and potted plants behind her",
    pose: "standing in three-quarter view with one hand on her hip and the other at her collarbone, confident and in charge",
  },
  "spotlight-skirt-lingerie-dc": {
    name: "Spotlight Skirt Lingerie DC",
    outfit:
      "a black lace and satin two-piece lingerie set with gold hardware, a purple layered swath skirt with green circuitry embroidery and black lace trim, and sheer black hosiery with lace bands, premium shelf-ready designer quality",
    setting:
      "walking a Washington DC street under cloudy skies, columned stone buildings, street lamps and the Capitol dome behind her",
    pose: "walking toward the camera waving with one hand raised, confident and in charge",
  },
  "plaid-mimic-nyc": {
    name: "NYC Plaid Mimic",
    outfit:
      "a navy and red plaid tartan double-breasted belted midi coat dress with gold buttons and black stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing on stone brownstone steps in New York City, iron railings and a tree-lined sidewalk behind her",
    pose: "standing in three-quarter view with arms crossed, confident and in charge",
  },
  "plaid-premium-lake-worth": {
    name: "Lake Worth Plaid Premium",
    outfit:
      "a purple plaid tartan double-breasted suit with green circuit embroidery, gold piping, gold buttons and a gold N emblem over a black top, and black stiletto heels, premium shelf-ready designer quality",
    setting:
      "standing on a covered wooden pier in Lake Worth, water and cloudy sky beyond the railings",
    pose: "facing the camera with one arm raised overhead, confident and in charge",
  },
  "plaid-two-piece-tokyo": {
    name: "Tokyo Plaid Two-Piece",
    outfit:
      "a red plaid tartan swim-style two-piece outfit with gold trim and gold chain straps, premium shelf-ready designer quality",
    setting:
      "standing in a rainy covered Tokyo arcade at night, lanterns, wet stone and warm shop lights behind her",
    pose: "facing the camera with arms crossed low, confident and in charge",
  },
  "cable-knit-mimic-miami": {
    name: "Cable Knit Mimic Miami",
    outfit:
      "a brown and burgundy sculptural cable knit midi dress with cream trim, strong shoulders, a small gold N emblem and dark heels, premium shelf-ready designer quality",
    setting:
      "standing on a Miami Beach balcony in daylight, glass railing, palm trees and the bay behind her",
    pose: "facing the camera with arms crossed low and one hand at her collar, confident and in charge",
  },
  "cable-knit-premium-dubai": {
    name: "Cable Knit Premium Dubai",
    outfit:
      "a purple sculptural cable knit midi dress with green circuit embroidery, gold N emblem, gold buckle detail, black lace hem and purple heels, premium shelf-ready designer quality",
    setting:
      "standing in a lantern-lit arched Dubai arcade at night, carved stone arches and green accent light",
    pose: "standing in three-quarter view with arms relaxed at her sides, confident and in charge",
  },
  "cable-knit-two-piece-london": {
    name: "Cable Knit Two-Piece London",
    outfit:
      "a burgundy and teal cable knit swim-style two-piece outfit with gold trim, gold N detail and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing in a rainy glass-roofed London arcade, wet reflective stone and blue drizzle light",
    pose: "facing the camera with legs crossed at the knee and one hand resting on her thigh, confident and in charge",
  },
  "thigh-high-mimic": {
    name: "Thigh-High Boots Mimic",
    outfit:
      "a brown double-breasted blazer mini dress with gold piping and gold buttons, and black leather thigh-high boots with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on stone steps on a palm-lined shopping promenade, cafe terraces and cream storefronts behind her",
    pose: "facing the camera waving with one hand raised, legs crossed at the knee, confident and in charge",
  },
  "thigh-high-premium": {
    name: "Thigh-High Boots Premium",
    outfit:
      "a purple satin mini dress with green circuit embroidery, gold trim and NouGenAI lettering, and purple leather thigh-high boots with gold zips, premium shelf-ready designer quality",
    setting:
      "standing in a glass tower plaza at night, lit skyscrapers and green accent light behind her",
    pose: "facing the camera with one hand on her hip and the other arm extended, confident and in charge",
  },
  "thigh-high-lingerie": {
    name: "Thigh-High Boots Lingerie",
    outfit:
      "a dark purple lace two-piece lingerie set with green circuit embroidery and gold hardware, and black leather thigh-high boots with gold zips, premium shelf-ready designer quality",
    setting:
      "standing in a rainy lantern-lit stone arcade at night, wet reflective pavement and historic facades behind her",
    pose: "facing the camera with arms crossed and legs crossed at the knee, confident and in charge",
  },
  "tuxedo-mimic": {
    name: "Tuxedo Mimic",
    outfit:
      "a black tuxedo suit with satin lapels and gold piping, white dress shirt, black bow tie, gold N emblem, black trousers with satin stripe, black lace stockings and black patent heels, premium shelf-ready designer quality",
    setting:
      "standing in a rainy covered shopping arcade at night, wet reflective pavement and lit storefronts behind her",
    pose: "facing the camera waving with one hand raised and legs crossed at the knee, confident and in charge",
  },
  "tuxedo-two-piece": {
    name: "Tuxedo Two-Piece",
    outfit:
      "a black, white and gold tuxedo style swim-style two-piece outfit with bow detail and gold N emblem, black lace stockings and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing in a lantern-lit stone arcade at dusk, wet reflective pavement and arched facades behind her",
    pose: "facing the camera with one hand behind her head and legs crossed at the knee, confident and in charge",
  },
  "velvet-mimic": {
    name: "Velvet Mimic",
    outfit:
      "a burgundy draped sculpted velvet gown with gold embroidery and NouGenAI lettering and black patent heels, premium shelf-ready designer quality",
    setting:
      "standing in a rainy Parisian covered arcade at dusk, wet reflective pavement and stone columns behind her",
    pose: "facing the camera with one hand at her shoulder and legs crossed at the knee, confident and in charge",
  },
  "velvet-premium": {
    name: "Velvet Premium",
    outfit:
      "a purple long-sleeve draped velvet wrap gown with magenta embroidery, green circuitry and NouGenAI lettering and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a beach boardwalk with palm trees, sand and ocean behind her",
    pose: "facing the camera waving with one arm raised, confident and in charge",
  },
  "velvet-two-piece": {
    name: "Velvet Two-Piece",
    outfit:
      "a plum velvet swim-style two-piece outfit with black lace trim, gold hardware and NouGenAI lettering and black lace stockings, premium shelf-ready designer quality",
    setting:
      "standing on stone steps at night, lit city skyline and palm trees behind her",
    pose: "facing the camera with one hand behind her head, confident and in charge",
  },
  "velvet-lingerie": {
    name: "Velvet Lingerie",
    outfit:
      "a black and purple velvet lace two-piece lingerie set with gold N emblems and black stockings with purple velvet lace bands, premium shelf-ready designer quality",
    setting:
      "standing on a tree-lined city street, stone facades behind her",
    pose: "facing the camera with one arm raised overhead, confident and in charge",
  },
  "velvet-rerender-dress": {
    name: "Velvet Rerender Dress",
    outfit:
      "a deep purple draped sculpted velvet strapless gown with a floor-length train, premium shelf-ready designer quality",
    setting: "standing against a plain light studio backdrop",
    pose: "facing the camera with both arms raised overhead, confident and in charge",
  },
  "velvet-rerender-premium": {
    name: "Velvet Rerender Premium",
    outfit:
      "a purple and emerald green draped velvet gown with gold buckle hardware and black heels, premium shelf-ready designer quality",
    setting: "standing against a plain light studio backdrop",
    pose: "facing the camera with one arm extended to the side, confident and in charge",
  },
  "velvet-rerender-swim": {
    name: "Velvet Rerender Swim",
    outfit:
      "a purple and emerald velvet motif swim-style two-piece outfit with gold embroidery, premium shelf-ready designer quality",
    setting: "standing against a plain light studio backdrop",
    pose: "facing the camera with one hand on her hip, confident and in charge",
  },
  "velvet-rerender-lace-satin": {
    name: "Velvet Rerender Lace Satin",
    outfit:
      "a purple satin and emerald velvet lace two-piece set with gold leaf embroidery and purple lace stockings, premium shelf-ready designer quality",
    setting: "standing against a plain light studio backdrop",
    pose: "facing the camera with hands clasped in front, confident and in charge",
  },
  "crop-top-premium-paris": {
    name: "Crop Top Premium Paris",
    outfit:
      "a purple geometric crop top with green circuitry trim and a gold N emblem, high-waisted olive green trousers with gold hardware, and black heels, premium shelf-ready designer quality",
    setting: "standing under a rainy Paris arcade at night, wet cobblestones and cafe lights behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  "crop-top-swim-palm-beach": {
    name: "Crop Top Swim Palm Beach",
    outfit:
      "a burgundy ribbed crop top swim-style two-piece outfit with gold strap hardware and a gold N emblem and gold strappy heels, premium shelf-ready designer quality",
    setting: "walking on a Palm Beach terrace in daylight, palm trees and waterfront skyline behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident and in charge",
  },
  "crop-top-lingerie-dubai": {
    name: "Crop Top Lingerie Dubai",
    outfit:
      "a purple satin lace-trim crop top with a gold N emblem, olive satin shorts with purple lace embroidery and lace hems, sheer black stockings, and gold strappy heels, premium shelf-ready designer quality",
    setting: "standing on a Dubai marina dock at night, yachts and string lights behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "brocade-mimic": {
    name: "Brocade Mimic",
    outfit:
      "a purple and gold floral brocade jacquard mini dress with a mandarin collar, gold buttons, a peplum waist, a gold N emblem, and black heels with gold N hardware, premium shelf-ready designer quality",
    setting: "standing beside a glass waterfront pier walkway at sunset, wooden railing and water behind her",
    pose: "facing the camera with both arms raised above her head and legs crossed, confident and in charge",
  },
  "brocade-premium": {
    name: "Brocade Premium",
    outfit:
      "a purple and black geometric brocade jacquard mini dress with green circuitry trim, gold piping, gold buttons, a gold N emblem, and black heels, premium shelf-ready designer quality",
    setting: "standing on a rainy riverside quay at night, boats, chain railing and green neon light behind her",
    pose: "facing the camera with hands behind her back and legs crossed, confident and in charge",
  },
  "brocade-swim": {
    name: "Brocade Swim",
    outfit:
      "a blue and gold floral brocade jacquard swim-style two-piece outfit with gold strap hardware and gold strappy heels, premium shelf-ready designer quality",
    setting: "standing on a rooftop terrace at golden hour, city skyline and water towers behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  "brocade-lingerie": {
    name: "Brocade Lingerie",
    outfit:
      "a dark purple brocade jacquard lace two-piece set with green embroidery and gold hardware, sheer black stockings with gold lace bands, and black heels, premium shelf-ready designer quality",
    setting: "standing on a lantern-lit cherry blossom street at dusk, traditional facades behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and in charge",
  },
  "satin-taffeta-premium-dc": {
    name: "Satin Taffeta Premium DC",
    outfit:
      "a purple satin taffeta structured mini dress with magenta circuitry panels, gold piping, a front zip, gold strap hardware, and a gold N belt buckle, premium shelf-ready designer quality",
    setting:
      "standing in a glass penthouse lounge in Washington DC at blue hour, green neon light and a city skyline behind her",
    pose: "facing the camera with arms crossed, confident and in charge",
  },
  "satin-taffeta-swim-london": {
    name: "Satin Taffeta Swim London",
    outfit:
      "a gold satin swim-style two-piece outfit with a small gold N emblem and gold strappy heels with N hardware, premium shelf-ready designer quality",
    setting:
      "standing on a lamplit London riverside promenade at night, historic facades and a bridge behind her",
    pose: "facing the camera in a wide stance with hands resting on her thighs, confident and in charge",
  },
  "satin-taffeta-lingerie-lantana": {
    name: "Satin Taffeta Lingerie Lantana",
    outfit:
      "a deep purple satin lace two-piece set with green embroidery, a small gold N emblem, and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a stone oceanfront terrace at Lantana Beach at golden hour, purple flowers and the sea behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  "xxl-coat-mimic-lantana": {
    name: "XXL Coat Mimic Lantana",
    outfit:
      "a cream oversized XXL coat with a black and white houndstooth faux fur collar, gold toggle closures, and a gold N emblem over a black turtleneck and black trousers with black heels, premium shelf-ready designer quality",
    setting:
      "standing on a covered marina pier in Lantana at dusk in the rain, boats, lanterns and green neon light behind her",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and in charge",
  },
  "xxl-coat-premium-tokyo": {
    name: "XXL Coat Premium Tokyo",
    outfit:
      "a purple faceted geometric oversized XXL coat with green circuitry lines, gold trim, gold buttons, and a gold N emblem over a black turtleneck and black trousers with lace hems and black heels, premium shelf-ready designer quality",
    setting: "standing on a rooftop terrace in Tokyo, glass railing and city skyline behind her",
    pose: "facing the camera with one arm behind her head and the other extended, confident and in charge",
  },
  "xxl-coat-two-piece-dc": {
    name: "XXL Coat Swim DC",
    outfit:
      "an open brown oversized XXL coat with gold piping and a gold N emblem over a blue and brown swim-style two-piece outfit with gold trim and gold heels, premium shelf-ready designer quality",
    setting:
      "standing outside a glass building in Washington DC at night, city lights and reflections behind her",
    pose: "facing the camera with both hands raised to her head and legs crossed, confident and in charge",
  },
  "xxl-coat-lingerie-london": {
    name: "XXL Coat Lingerie London",
    outfit:
      "an open purple oversized XXL coat with embroidered lapels, gold trim, gold clasps, and a gold N emblem over a black and blue lace two-piece set with lace-top stockings and black heels, premium shelf-ready designer quality",
    setting: "standing on a rainy London street at dusk, historic facades and lamplight behind her",
    pose: "facing the camera with both hands at her collar and legs crossed, confident and in charge",
  },
} as const;

/**
 * Auto-railed with flaw: Dec 10 2026 antique heirloom lace quattro plus
 * the anime cosplay five, and the Dec 10 2026 04:51 fresh-fashion lingerie five, and the Dec 10 2026 05:00 funnel-neck coat quattro mimic and premium, and the Dec 10 2026 06:00 balloon trousers quattro mimic and lingerie, the Dec 10 2026 07:00 two-tone color blocking two-piece, the Dec 10 2026 08:00 statement faux fur trio, the Dec 10 2026 09:00 Spotlight Skirts quattro, and the Dec 10 2026 10:00 plaid tartan checks trio (lingerie could not generate after sanitize rotation, no placeholder). The Dec 10 2026 11:00 sculptural cable knit trio is clean seedable, not in this map. The Dec 10 2026 12:00 thigh-high boots quattro mimic is in this map (swim two-piece could not generate, no placeholder; premium and lingerie are clean seedable, not in this map). The Dec 10 2026 13:00 tuxedo dressing two-piece is in this map (premium and lingerie could not generate, no placeholder; mimic is clean seedable, not in this map). The Dec 10 2026 14:00 velvet draped sculpted quattro is in this map. The Dec 10 2026 14:00 velvet rerender swim is in this map (dress, premium and lace satin are clean seedable, not in this map). The Dec 10 2026 15:00 crop top trio is in this map (mimic could not generate after regeneration, no placeholder). The Dec 10 2026 16:00 brocade jacquard heirloom quattro is in this map. The Dec 10 2026 17:00 satin taffeta premium is in this map (mimic could not generate, no placeholder; swim and lingerie are clean seedable, not in this map). The Dec 10 2026 18:00 XXL coat quattro is clean seedable, not in this map. The Dec 10 2026 19:00 electric blue trio is clean seedable, not in this map (mimic could not generate, no placeholder). The Dec 10 2026 21:00 sheer layering lingerie look is clean seedable, not in this map. The Dec 10 2026 22:00 high slit two-piece is in this map (mimic and premium are clean seedable, not in this map; lingerie was not generated and the superseded swim version was not railed, no placeholder). The Dec 10 2026 23:00 trains and bustles premium and lingerie looks are clean seedable, not in this map (mimic and swim did not generate, no placeholder). The Dec 11 2026 01:00 fringe mimic is in this map (premium, two-piece and lingerie are clean seedable, not in this map). The Dec 11 2026 03:00 soft shearling premium, swim and lingerie looks are clean seedable, not in this map. The Dec 11 2026 04:00 marabou lingerie look is in this map (premium is clean seedable, not in this map; mimic and swim did not generate, no placeholder). The Dec 11 2026 05:00 striped knits quattro is clean seedable, not in this map. The Dec 11 2026 06:00 skirt suits lingerie look is in this map (swim is clean seedable, not in this map; mimic and premium were refused by the image tool, no placeholder). The Dec 11 2026 07:00 cargo utility lingerie look is in this map (mimic and premium are clean seedable, not in this map; swim was not railed, gate review face drift and refused re-render, no placeholder). The Dec 11 2026 08:00 intelligent layering mimic, premium and swim looks are clean seedable, not in this map (lingerie was not generated, image tool refused it, no placeholder). The Dec 11 2026 09:00 bows and delicate lace trim swim look is in this map (mimic, premium and lingerie are clean seedable, not in this map; superseded premium version was not railed, no placeholder). The Dec 11 2026 10:00 leopard print swim look is clean seedable, not in this map. The Dec 11 2026 11:00 two-tone color quattro is clean seedable, not in this map. The Dec 11 2026 12:00 low-pile faux fur swim look is in this map (premium and lingerie are clean seedable, not in this map; mimic could not generate, no placeholder). The Dec 11 2026 13:00 thigh-high boots premium look is in this map (mimic, swim and lingerie are clean seedable, not in this map; superseded lingerie v1 was not railed, no placeholder). The Dec 11 2026 14:00 opera gloves premium and swim looks are clean seedable, not in this map (mimic and lingerie were refused by the image tool, no placeholder). The Dec 11 2026 15:00 wrap coats swim look is in this map (premium is clean seedable, not in this map). The Dec 11 2026 15:35 executive circuitry six are in this map. The Dec 11 2026 15:37 purple office Ember trio (penthouse, Tokyo, red carpet) are in this map (Paris is clean seedable, not in this map). The Dec 11 2026 17:00 Purple Hues swim look is in this map (mimic and premium are clean seedable, not in this map). The Dec 11 2026 17:43 Metallic Outfits swim look is clean seedable, not in this map. The Dec 11 2026 18:00 polka dots swim look is in this map (mimic is clean seedable, not in this map). The Dec 11 2026 20:00 Unexpected Peplums swim and lingerie looks are in this map (mimic and premium v2 are clean seedable, not in this map; premium v1 was superseded and not railed). The Dec 11 2026 22:00 equestrian coded premium, swim and lingerie looks are in this map (mimic is clean seedable, not in this map). The Dec 12 2026 00:00 ornate embellished mimic, premium and swim looks are in this map (lingerie is clean seedable, not in this map). The Dec 12 2026 02:00 aquatic blue-green mimic and lingerie looks are in this map (premium and swim are clean seedable, not in this map). The Dec 12 2026 Rooftop Black Lace Coffee look is clean seedable, not in this map. The Dec 12 2026 04:00 crochet swim look is in this map (premium and lingerie are clean seedable, not in this map; mimic could not generate, no placeholder). The Dec 12 2026 06:00 draped jersey premium, swim and lingerie looks are in this map (mimic could not generate, no placeholder). The Dec 12 2026 08:00 mad for plaid mimic look is in this map (premium, swim and lingerie could not generate, no placeholder). The Dec 12 2026 10:00 bold brights lingerie look is in this map (mimic and swim are clean seedable, not in this map; premium slot empty, no placeholder). The Dec 12 2026 12:00 statement skirt mimic and lingerie looks are in this map (premium and swim slots empty, no placeholders). The Dec 12 2026 14:00 waftcore quattro is clean seedable, not in this map. The Dec 12 2026 16:00 clash-conscious mixed patterns trio is clean seedable, not in this map (lingerie slot empty, no placeholder). The Dec 12 2026 18:00 youthquake premium and lingerie looks are in this map (swim is clean seedable, not in this map; mimic slot empty, no placeholder). The Dec 12 2026 20:00 all the trimmings embellished trio is clean seedable, not in this map (premium slot empty, no placeholder). The Dec 12 2026 22:00 tuxedo dressing swim look is in this map (mimic v2, premium and lingerie are clean seedable, not in this map). The Dec 13 2026 00:00 aloha attire swim look is in this map (mimic, premium and lingerie slots empty after v2 rotation, no placeholders). The Dec 13 2026 14:00 tailored jackets swim look is in this map (lingerie is clean seedable, not in this map; mimic and premium slots empty after rotation, no placeholders). The Dec 13 2026 18:00 statement skirt SS27 swim look is in this map (mimic, premium and lingerie are clean seedable, not in this map). The Dec 14 2026 02:00 a drop in the ocean SS27 swim and lingerie looks are in this map (mimic and premium are clean seedable, not in this map). The Dec 14 2026 04:00 dalmatian print SS27 lingerie look is in this map (mimic and premium are clean seedable, not in this map; swim slot empty after rotation, no placeholder). The Dec 14 2026 06:00 regency costume drama SS27 lingerie look is in this map (mimic and premium are clean seedable, not in this map; swim slot empty, no placeholder). The Dec 14 2026 08:00 practical matters SS27 shell windbreaker swim look is in this map (premium and lingerie are clean seedable, not in this map; mimic slot empty, no placeholder). The Dec 14 2026 10:00 fancy footwork SS27 lingerie v2 look is in this map (mimic, premium and swim v2 are clean seedable, not in this map). The Dec 14 2026 12:00 soft serve pastels SS27 mimic look is in this map (premium and lingerie are clean seedable, not in this map; swim slot could not generate, no placeholder). The Dec 14 2026 18:00 gingham SS27 mimic v2 and premium looks are in this map (swim and lingerie v2 are clean seedable, not in this map). The Dec 15 2026 00:00 snazzy jeans SS27 swim and lingerie looks are in this map (mimic and premium are clean seedable, not in this map). The Dec 15 2026 06:00 earn your pin stripes SS27 mimic look is in this map (premium and swim are clean seedable, not in this map; lingerie slot could not generate after sanitize rotation, no placeholder). The Dec 15 2026 12:00 dressy evening jacket SS27 lingerie look is in this map (mimic and swim are clean seedable, not in this map; premium slot could not generate, no placeholder). The Dec 15 2026 18:00 modern romanticism SS27 mimic and premium looks are in this map (swim and lingerie could not generate after three sanitize rotations, no placeholder). The Dec 16 2026 00:00 coated co-ord SS27 premium look is in this map (mimic, swim and lingerie could not generate, no placeholder). The Dec 16 2026 06:00 short cuts playsuit SS27 mimic look is in this map (premium is clean seedable, not in this map; swim and lingerie empty, no placeholder). The Dec 16 2026 18:00 skinny scarves SS27 mimic look is in this map (premium is clean seedable, not in this map; swim and lingerie blocked v1 v2 v3, empty, no placeholders). The Dec 17 2026 00:00 baroque beading SS27 mimic and premium looks are in this map (swim and lingerie blocked v1 v2 v3, empty, no placeholders). The Dec 17 2026 06:00 unexpected peplum SS27 premium look is in this map (mimic, swim and lingerie could not generate, empty, no placeholders). The Dec 17 2026 12:00 anti-romance vinyl SS27 premium look is in this map (mimic is clean seedable, not in this map; swim and lingerie could not generate, empty, no placeholders). The Dec 17 2026 18:00 scales sequins SS27 mimic and premium looks are in this map (swim and lingerie blocked, empty, no placeholders). These one hundred twenty-two looks are try-on only;
 * renderVariation refuses them as remix seeds and the flag cannot be
 * cleared from the mirror.
 */
const BUILT_IN_FLAWS: Partial<Record<BaseId, string>> = {
  "scales-sequins-ss27-mimic":
    "skin lighter than canonical, hips and curves slimmer than canonical, gate 80.2 accept against Ember canonical",
  "scales-sequins-ss27-premium":
    "skin lighter than canonical, hips and curves slimmer than canonical, gate 99.4 accept against Ember canonical",
  "anti-romance-vinyl-ss27-premium-london":
    "gate review 48.1 angled face, gate review against Ember canonical",
  "unexpected-peplum-ss27-premium":
    "skin paler than canonical, slimming versus canonical full curves, gate 85.4 accept against Ember canonical",
  "baroque-beading-ss27-mimic":
    "skin paler than canonical, slimming, gold N belt buckle, skirt above knee, gate 62.9 review against Ember canonical",
  "baroque-beading-ss27-premium":
    "skin paler than canonical, slimming, garment drift cropped bustier and purple satin skirt, small background sign lettering, gate 99.4 accept against Ember canonical",
  "skinny-scarves-ss27-mimic-london":
    "gate review band, face parity below accept, gate 66.5 review against Ember canonical",
  "aloha-attire-ss27-mimic-tokyo":
    "skin tone shift paler and cooler than canonical, slimming hips and bust narrower than canonical full curves, gate 68.1 review against Ember canonical",
  "short-cuts-playsuit-ss27-mimic":
    "skin tone paler than canonical, body slimmed against canonical full curves, face parity review, gate 69.1 review against Ember canonical",
  "coated-coord-ss27-premium": "small gold N lettering on background pillar",
  "modern-romanticism-ss27-mimic":
    "skin paler than canonical, slimming vs full curves, N NOUGENAI lettering on glass",
  "modern-romanticism-ss27-premium":
    "skin paler than canonical, curves slimmer than canonical",
  "dressy-evening-jacket-ss27-lingerie":
    "purple evening jacket added over the matching black lace and ivory brocade satin set",
  "pin-stripes-ss27-mimic":
    "face drift risk, gate review 64.1 against Ember canonical",
  "snazzy-jeans-ss27-swim":
    "garment substitution, jeans worn open over matching bottom instead of actual swim-style two-piece set",
  "snazzy-jeans-ss27-lingerie":
    "garment substitution, corset top with embellished jeans instead of actual lingerie two-piece set, repeated small N marks on waistband, unreadable background awning lettering",
  "gingham-ss27-mimic":
    "slimming, silhouette, waist, hips and legs read slimmer than canonical full curves, skin tone shift, skin reads paler than canonical",
  "gingham-ss27-premium":
    "slimming, silhouette and legs read slimmer than canonical full curves",
  "soft-serve-pastels-ss27-mimic": "skin reads fairer than canonical",
  "fancy-footwork-lingerie": "tiny tattoo-like mark on raised right wrist",
  "shell-windbreaker-swim":
    "skin tone shift, body reads tanned and bronzed against fair canonical skin, gate review 69.3 weak face match",
  "regency-lingerie":
    "garment substitution, corset with lace peplum overskirt instead of clearly separate two-piece set, gate review 69.6",
  "dalmatian-lingerie": "gold N pendant at neck instead of gold rose pendant",
  "ocean-swim": "faint tattoo-like mark on raised right wrist",
  "ocean-lingerie":
    "gold rose pendant not visible, faint tattoo-like wrist marks",
  "asymmetrical-modular-ss27-swim-lantana":
    "tattoo mark on inner raised wrist",
  "polkadots-ss27-premium-lantana": "gate review face parity below accept, gate review 58.8",
  "polkadots-ss27-swim-tokyo":
    "skin warmer and more bronzed than canonical fair, hips exaggerated full",
  "statementskirt-ss27-swim-palmbeach":
    "garment substitution, bottom reads as pleated skirt so actual two-piece bottom not visible, small N marks on skirt and heels",
  "tailoredjacket-swim-lakeworth": "weak face match, gate review 66.6",
  "balloonsilhouette-lingerie-paris":
    "tiny tattoo-like mark on wrist and forearm, pseudo-script embroidery on bra cups reading as lettering",
  "waistchain-premium-lantana":
    "hair length drift past shoulders, blunt bob lost, bangs held",
  "waistchain-swim-nyc":
    "bottom reads as fitted mid-thigh shorts rather than high-cut swim-style bottom",
  "newcapri-swim-pier":
    "garment substitution, capri leggings instead of swim two-piece bottom",
  "newcapri-lingerie-paris":
    "garment substitution, satin lace capri trousers instead of lingerie bottom",
  "goingforgold-mimic-steps": "small faint tattoo-like mark on inner forearm",
  "aloha-swim-nyc":
    "face drift and warm skin tone shift from fair canonical, gate review 63.3",
  "tuxedo-swim-dubai": "tattoo sneaking in, small dark mark on inner right wrist",
  "youthquake-premium-pier": "small tattoo-like mark on inner right wrist",
  "youthquake-lingerie-paris":
    "garment substitution, A-line dress silhouette not a two-piece set",
  "statementskirt-mimic-penthouse":
    "skin fairer than canonical, faint tattoo-like forearm marks",
  "statementskirt-lingerie-penthouse":
    "garment substitution bra top plus cardigan over pleated midi skirt not lingerie set bottom, fair skin shift, slimmer waist and legs",
  "boldbrights-lingerie-penthouse":
    "gold rose pendant absent, faint tattoo-like forearm marks",
  "plaid-mimic-penthouse":
    "slimming against canonical full curves, gold rose pendant present but rose not legible, small wrist mark that could read as a tiny tattoo",
  "drapedjersey-premium-penthouse": "skin paler than canonical, mild slimming read",
  "drapedjersey-swim-penthouse": "waist-up rotation, bronzed skin shift, gate review 59.8",
  "drapedjersey-lingerie-penthouse":
    "skin paler than canonical, faint possible forearm tattoo mark",
  "crochet-swim-london": "face drift weak match, bronzed glossy skin, gate review 57.5",
  "aquatic-mimic-nyc": "bronzed leg skin shift from fair canonical",
  "aquatic-lingerie-dubai":
    "weak face match, gate review 62.5, bronzed skin shift from fair canonical, waist-up camisole framing",
  "ornate-mimic-tokyo": "small dark tattoo-like mark on inner right wrist",
  "ornate-premium-miami":
    "slimming, full curves reduced, waist and hips read narrower than canonical",
  "ornate-swim-dc":
    "skin tone shift toward bronzed tan, fair canonical tone not held, gold pendant rose not clearly readable",
  "equestrian-premium-london": "gate review 57.8 against canonical",
  "equestrian-swim-tokyo": "skin bronzed shift from fair canonical, faint tattoo-like marks",
  "equestrian-lingerie-dc": "gate review 65.0, faint tattoo-like mark on forearm",
  "peplum-swim-dubai":
    "skin reads tanned and bronzed with glossy sheen, a shift from fair canonical, feet cropped at bottom edge",
  "peplum-lingerie-miami":
    "small dark mark on right inner wrist reads as a possible small tattoo",
  "polkadot-swim-london": "framing, feet cut at the bottom edge, full silhouette not held",
  "purplehues-swim-dubai": "small tattoo mark on right forearm",
  "executive-penthouse-night": "skin tone shift from canonical, tanned bronze body",
  "purple-office-ember-penthouse": "skin tone shift from canonical, tanned bronze body",
  "purple-office-ember-tokyo-neon": "skin tone shift from canonical, tanned bronze body",
  "purple-office-ember-redcarpet-entrance": "skin tone shift from canonical, tanned bronze body",
  "executive-paris-golden": "skin tone shift from canonical, tanned bronze body",
  "executive-tokyo-neon": "skin tone shift from canonical, tanned bronze body",
  "executive-redcarpet-staircase": "skin tone shift from canonical, tanned bronze body",
  "executive-purple-london-rooftop": "skin tone shift from canonical, tanned bronze body, no visible N pendant",
  "executive-purple-dubai-marina": "skin tone shift from canonical, tanned bronze body",
  "wrapcoats-swim-dubai": "skin tone shift from canonical, tanned bronze body",
  "thighhigh-premium-lakeworth": "small tattoo mark on right wrist",
  "fauxfur-swim-dc": "small tattoo mark on right forearm",
  "bowslace-swim-palmbeach":
    "background shop signage WORTH AVENUE legible in frame; faint mark on right inner wrist reads as a tattoo sneaking in",
  "cargoutility-lingerie-paris":
    "garment substitution, reads as lace bra under open utility jacket with cargo pants, not a lingerie set",
  "skirtsuit-lingerie-tokyo":
    "garment substitution, reads as a blazer and pencil skirt with a lace bra, not a lingerie set",
  "marabou-lingerie-paris": "small dark markings on both inner wrists reading as tattoos",
  "fringe-mimic-miami": "coat worn open over a lingerie set not in the prompt",
  "high-slit-two-piece-dc": "small mark on right inner forearm, tattoo not cleared",
  "antique-lace-mimic": "pointed V neckline",
  "antique-lace-premium": "sweetheart neckline",
  "antique-lace-two-piece": "plunge V, feet cropped",
  "antique-lace-lingerie": "plunge V, crop",
  "boa-hancock-cosplay": "skin lighter than canonical, curves softer",
  "yor-forger-cosplay": "skin paler, curves slimmer",
  "makima-cosplay": "skin paler, face softer",
  "nami-cosplay": "jeans mid-low, face narrower",
  "tsunade-cosplay": "bangs lost, center part, red circle front",
  "pistachio-silk-paris": "skin bronzed not fair, deep V not longline, hip asymmetric",
  "emerald-leavers-lace-dc": "weak face, bronzed skin, deep V, feet cropped",
  "midnight-sheer-panel-lantana": "cropped below knees, bronzed, deep V, stockings added",
  "burgundy-soft-corset-tokyo": "feet cropped, small arm tattoos, stockings added, plunge",
  "crimson-black-mixed-london": "cropped below knees, bronzed, deep V, arm mark",
  "funnel-neck-mimic-paris": "skin paler than canonical",
  "funnel-neck-premium-lake-worth": "skin paler than canonical",
  "balloon-mimic-tokyo": "skin paler than canonical",
  "balloon-lingerie-dc": "balloon doodle marking on thigh, tattoo-like",
  "two-tone-two-piece": "side profile gate review, skin tone tanned darker than canonical",
  "faux-fur-mimic-lake-worth": "face drift review",
  "faux-fur-premium-tokyo": "face drift review, skin tone tanned darker than canonical",
  "faux-fur-two-piece-dc": "skin tone tanned darker than canonical, side profile",
  "spotlight-skirt-mimic-tokyo": "skin warmer tanned vs canonical, faint tattoo-like foot mark",
  "spotlight-skirt-premium-london": "skin tanned darker vs canonical, small wrist tattoo-like mark",
  "spotlight-skirt-two-piece-palm-beach": "face drift review, skin tanned vs canonical, cropped below knees",
  "spotlight-skirt-lingerie-dc": "face drift review, skin tanned vs canonical, small NouGenAI wordmark on band, cropped below knees",
  "plaid-mimic-nyc": "slimming waist cinched hips narrow, caption text bottom",
  "plaid-premium-lake-worth": "tiny tattoo-like wrist mark",
  "plaid-two-piece-tokyo": "cropped mid thigh hips exaggerated background signage",
  "thigh-high-mimic": "gate review face drift risk",
  "tuxedo-two-piece": "skin tone bronzed shift from fair canonical",
  "velvet-mimic": "skin tanned darker than fair canonical",
  "velvet-premium": "small wrist tattoo-like mark",
  "velvet-two-piece": "skin tanned darker, caption text overlay",
  "velvet-lingerie": "skin tanned darker than fair canonical",
  "velvet-rerender-swim": "skin bronzed tanned vs fair canonical",
  "crop-top-premium-paris": "skin tone shift lighter than canonical",
  "crop-top-swim-palm-beach": "skin warmer than fair canonical, mild face drift",
  "crop-top-lingerie-dubai":
    "bottom substituted to satin shorts, skin tone shift, small inner arm tattoo-like mark",
  "brocade-mimic": "tiny tattoo-like mark on raised right wrist",
  "brocade-premium": "mild cooler paler skin shift, hips a touch narrower than canonical",
  "brocade-swim": "tiny tattoo-like mark on left wrist",
  "brocade-lingerie": "small tattoo-like mark on right upper arm",
  "satin-taffeta-premium-dc": "landscape crop, legs cut",
};

type BaseId = keyof typeof BASES;

const COLORWAYS = {
  signature:
    "Keep the signature palette: black lace, brushed gold hardware, and emerald green NouGenAI accents.",
  emerald: "Recolor the outfit in deep emerald green lace with gold hardware, keeping the gold N branding.",
  crimson: "Recolor the outfit in deep crimson lace with gold hardware, keeping the gold N branding.",
  ivory: "Recolor the outfit in ivory and cream lace with gold hardware, keeping the gold N branding.",
  sapphire: "Recolor the outfit in deep sapphire blue lace with gold hardware, keeping the gold N branding.",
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
  "thigh-highs": "Add sheer black hosiery with lace bands.",
  "sheer-tights": "Add sheer black tights.",
} as const;

const ACCESSORIES = {
  "n-pendant": "a small gold N pendant necklace",
  bracelets: "stacked gold bracelets and a gold watch",
  "arm-bands": "stacked gold arm bands on one upper arm",
  hoops: "gold hoop earrings",
  "belly-jewel": "a green belly-button jewel",
} as const;

const SETTINGS = {
  keep: null,
  poolside:
    "Setting: the edge of a glowing emerald pool at night, palm trees, warm lounge lights and a lit NouGenAi sign behind her.",
  penthouse:
    "Setting: a luxury penthouse at night, floor to ceiling glass, skyline lights, marble and brass, green accent light.",
  "dressing-room":
    "Setting: a luxurious dressing room, standing before a tall gold-framed mirror ringed with warm vanity bulbs, a wardrobe rail of black and gold outfits beside her.",
  "white-studio": "Setting: a clean white studio backdrop, bright editorial light.",
} as const;

const HAIR = {
  // "blunt-bob" is Ember's signature hair and the remix default. Any other
  // value only reaches the prompt when the hair facet is explicitly changed.
  "blunt-bob": "platinum blonde blunt bob with bangs",
  "wavy-bob": "platinum blonde wavy bob with bangs",
  "slicked-bob": "platinum blonde bob slicked back, off her face",
  "long-waves": "long platinum blonde waves with bangs",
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
    "scales-sequins-ss27-mimic",
    "scales-sequins-ss27-premium",
    "anti-romance-vinyl-ss27-mimic-miami-beach",
    "anti-romance-vinyl-ss27-premium-london",
    "unexpected-peplum-ss27-premium",
    "baroque-beading-ss27-mimic",
    "baroque-beading-ss27-premium",
    "skinny-scarves-ss27-mimic-london",
    "skinny-scarves-ss27-premium-lantana-beach",
    "aloha-attire-ss27-mimic-tokyo",
    "short-cuts-playsuit-ss27-mimic",
    "short-cuts-playsuit-ss27-premium",
    "coated-coord-ss27-premium",
    "modern-romanticism-ss27-mimic",
    "modern-romanticism-ss27-premium",
    "dressy-evening-jacket-ss27-mimic",
    "dressy-evening-jacket-ss27-swim",
    "dressy-evening-jacket-ss27-lingerie",
    "pin-stripes-ss27-mimic",
    "pin-stripes-ss27-premium",
    "pin-stripes-ss27-swim",
    "snazzy-jeans-ss27-mimic",
    "snazzy-jeans-ss27-premium",
    "snazzy-jeans-ss27-swim",
    "snazzy-jeans-ss27-lingerie",
    "gingham-ss27-mimic",
    "gingham-ss27-premium",
    "gingham-ss27-swim",
    "gingham-ss27-lingerie",
    "soft-serve-pastels-ss27-mimic",
    "soft-serve-pastels-ss27-premium",
    "soft-serve-pastels-ss27-lingerie",
    "fancy-footwork-mimic",
    "fancy-footwork-premium",
    "fancy-footwork-swim",
    "fancy-footwork-lingerie",
    "shell-windbreaker-premium",
    "shell-windbreaker-swim",
    "shell-windbreaker-lingerie",
    "regency-mimic",
    "regency-premium",
    "regency-lingerie",
    "dalmatian-mimic",
    "dalmatian-premium",
    "dalmatian-lingerie",
    "ocean-mimic",
    "ocean-premium",
    "ocean-swim",
    "ocean-lingerie",
    "asymmetrical-modular-ss27-premium-nyc",
    "asymmetrical-modular-ss27-swim-lantana",
    "asymmetrical-modular-ss27-lingerie-tokyo",
    "lacecrochet-ss27-mimic-dc",
    "lacecrochet-ss27-premium-lakeworth",
    "lacecrochet-ss27-swim-london",
    "lacecrochet-ss27-lingerie-dubai",
    "polkadots-ss27-mimic-nyc",
    "polkadots-ss27-premium-lantana",
    "polkadots-ss27-swim-tokyo",
    "polkadots-ss27-lingerie-london",
    "statementskirt-ss27-mimic-nyc",
    "statementskirt-ss27-premium-tokyo",
    "statementskirt-ss27-swim-palmbeach",
    "statementskirt-ss27-lingerie-paris",
    "royalberry-mimic-london",
    "royalberry-premium-tokyo",
    "royalberry-swim-nyc",
    "royalberry-lingerie-lantana",
    "tailoredjacket-swim-lakeworth",
    "tailoredjacket-lingerie-nyc",
    "fringebenefits-mimic-nyc",
    "fringebenefits-premium-lakeworth",
    "fringebenefits-swim-paris",
    "fringebenefits-lingerie-tokyo",
    "balloonsilhouette-mimic-dubai",
    "balloonsilhouette-swim-dc",
    "balloonsilhouette-lingerie-paris",
    "waistchain-premium-lantana",
    "waistchain-swim-nyc",
    "waistchain-lingerie-london",
    "newcapri-mimic-harbor",
    "newcapri-swim-pier",
    "newcapri-lingerie-paris",
    "goingforgold-mimic-steps",
    "goingforgold-swim-glasshouse",
    "plastics-mimic-pier",
    "plastics-swim-marina",
    "plastics-lingerie-steps",
    "aloha-swim-nyc",
    "tuxedo-mimic-dc",
    "tuxedo-premium-lakeworth",
    "tuxedo-swim-dubai",
    "tuxedo-lingerie-paris",
    "trimmings-mimic-palmbeach",
    "trimmings-swim-dubai",
    "trimmings-lingerie-london",
    "youthquake-premium-pier",
    "youthquake-swim-city",
    "youthquake-lingerie-paris",
    "premium-black-lace-test",
    "clash-mimic-london",
    "clash-premium-dubai",
    "clash-swim-dc",
    "waftcore-mimic-penthouse",
    "waftcore-premium-penthouse",
    "waftcore-swim-penthouse",
    "waftcore-lingerie-penthouse",
    "statementskirt-mimic-penthouse",
    "statementskirt-lingerie-penthouse",
    "boldbrights-mimic-penthouse",
    "boldbrights-swim-penthouse",
    "boldbrights-lingerie-penthouse",
    "plaid-mimic-penthouse",
    "drapedjersey-premium-penthouse",
    "drapedjersey-swim-penthouse",
    "drapedjersey-lingerie-penthouse",
    "crochet-premium-tokyo",
    "crochet-swim-london",
    "crochet-lingerie-nyc",
    "rooftop-black-lace-coffee",
    "aquatic-mimic-nyc",
    "aquatic-premium-palmbeach",
    "aquatic-swim-london",
    "aquatic-lingerie-dubai",
    "ornate-mimic-tokyo",
    "ornate-premium-miami",
    "ornate-swim-dc",
    "ornate-lingerie-paris",
    "equestrian-mimic-palmbeach",
    "equestrian-premium-london",
    "equestrian-swim-tokyo",
    "equestrian-lingerie-dc",
    "peplum-mimic-paris",
    "peplum-premium-nyc",
    "peplum-swim-dubai",
    "peplum-lingerie-miami",
    "polkadot-mimic-lantana",
    "polkadot-swim-london",
    "metallic-swim-paris",
    "purplehues-mimic-miami",
    "purplehues-premium-dc",
    "purplehues-swim-dubai",
    "doubledenim-mimic-lantana",
    "doubledenim-premium-dubai",
    "purple-office-ember-penthouse",
    "purple-office-ember-paris-boardroom",
    "purple-office-ember-tokyo-neon",
    "purple-office-ember-redcarpet-entrance",
    "executive-penthouse-night",
    "executive-paris-golden",
    "executive-tokyo-neon",
    "executive-redcarpet-staircase",
    "executive-purple-london-rooftop",
    "executive-purple-dubai-marina",
    "wrapcoats-premium-nyc",
    "wrapcoats-swim-dubai",
    "operagloves-premium-paris",
    "operagloves-swim-dc",
    "thighhigh-mimic-london",
    "thighhigh-premium-lakeworth",
    "thighhigh-swim-dubai",
    "thighhigh-lingerie-dc",
    "fauxfur-premium-lakeworth",
    "fauxfur-swim-dc",
    "fauxfur-lingerie-dubai",
    "twotone-mimic-miami",
    "twotone-premium-nyc",
    "twotone-swim-tokyo",
    "twotone-lingerie-london",
    "leopardprint-swim-tokyo",
    "bowslace-mimic-paris",
    "bowslace-premium-nyc",
    "bowslace-swim-palmbeach",
    "bowslace-lingerie-dubai",
    "intelligentlayering-mimic-miami",
    "intelligentlayering-premium-nyc",
    "intelligentlayering-swim-london",
    "cargoutility-mimic-dubai",
    "cargoutility-premium-lakeworth",
    "cargoutility-lingerie-paris",
    "skirtsuit-swim-dc",
    "skirtsuit-lingerie-tokyo",
    "stripedknits-mimic-lakeworth",
    "stripedknits-premium-tokyo",
    "stripedknits-swim-dc",
    "stripedknits-lingerie-london",
    "marabou-premium-nyc",
    "marabou-lingerie-paris",
    "shearling-premium-paris",
    "shearling-swim-nyc",
    "shearling-lingerie-miami",
    "fringe-mimic-miami",
    "fringe-premium-dc",
    "fringe-two-piece-tokyo",
    "fringe-lingerie-london",
    "tailored-leather-premium-dc",
    "tailored-leather-lingerie-paris",
    "trains-bustles-premium-tokyo",
    "trains-bustles-lingerie-dc",
    "high-slit-mimic-london",
    "high-slit-premium-tokyo",
    "high-slit-two-piece-dc",
    "sheer-layering-lingerie-nyc",
    "electric-blue-premium-lantana",
    "electric-blue-swim-nyc",
    "electric-blue-lingerie-paris",
    "garden-doors-branded",
    "garden-doors-clean",
    "antique-lace-mimic",
    "antique-lace-premium",
    "antique-lace-two-piece",
    "antique-lace-lingerie",
    "boa-hancock-cosplay",
    "yor-forger-cosplay",
    "makima-cosplay",
    "nami-cosplay",
    "tsunade-cosplay",
    "pistachio-silk-paris",
    "emerald-leavers-lace-dc",
    "midnight-sheer-panel-lantana",
    "burgundy-soft-corset-tokyo",
    "crimson-black-mixed-london",
    "funnel-neck-mimic-paris",
    "funnel-neck-premium-lake-worth",
    "funnel-neck-two-piece-nyc",
    "funnel-neck-lingerie-tokyo",
    "balloon-mimic-tokyo",
    "balloon-premium-paris",
    "balloon-two-piece-palm-beach",
    "balloon-lingerie-dc",
    "two-tone-two-piece",
    "faux-fur-mimic-lake-worth",
    "faux-fur-premium-tokyo",
    "faux-fur-two-piece-dc",
    "spotlight-skirt-mimic-tokyo",
    "spotlight-skirt-premium-london",
    "spotlight-skirt-two-piece-palm-beach",
    "spotlight-skirt-lingerie-dc",
    "plaid-mimic-nyc",
    "plaid-premium-lake-worth",
    "plaid-two-piece-tokyo",
    "cable-knit-mimic-miami",
    "cable-knit-premium-dubai",
    "cable-knit-two-piece-london",
    "thigh-high-mimic",
    "thigh-high-premium",
    "thigh-high-lingerie",
    "tuxedo-mimic",
    "tuxedo-two-piece",
    "velvet-mimic",
    "velvet-premium",
    "velvet-two-piece",
    "velvet-lingerie",
    "velvet-rerender-dress",
    "velvet-rerender-premium",
    "velvet-rerender-swim",
    "velvet-rerender-lace-satin",
    "crop-top-premium-paris",
    "crop-top-swim-palm-beach",
    "crop-top-lingerie-dubai",
    "brocade-mimic",
    "brocade-premium",
    "brocade-swim",
    "brocade-lingerie",
    "satin-taffeta-premium-dc",
    "satin-taffeta-swim-london",
    "satin-taffeta-lingerie-lantana",
    "xxl-coat-mimic-lantana",
    "xxl-coat-premium-tokyo",
    "xxl-coat-two-piece-dc",
    "xxl-coat-lingerie-london",
  ]),
  colorway: z.enum(["signature", "emerald", "crimson", "ivory", "sapphire"]),
  bottom: z.enum(["keep", "bikini", "sheer-shorts", "leather-skirt", "news-skirt"]),
  layer: z.enum(["keep", "none", "blazer", "blazer-tie", "star-cape"]),
  hosiery: z.enum(["keep", "none", "thigh-highs", "sheer-tights"]),
  accessories: z
    .array(z.enum(["n-pendant", "bracelets", "arm-bands", "hoops", "belly-jewel"]))
    .max(5),
  setting: z.enum(["keep", "poolside", "penthouse", "dressing-room", "white-studio"]),
  hair: z.enum(["blunt-bob", "wavy-bob", "slicked-bob", "long-waves"]),
  pose: z.enum(["keep", "front", "over-shoulder", "seated-ledge", "leaning"]),
  twist: z.string().trim().max(140).default(""),
});

/**
 * Strip identity-bearing fragments out of a base look description so the
 * base can only contribute wardrobe. Hair, tattoos, face wording and skin
 * tone in the base text are drift sources: the identity lock owns them.
 */
function wardrobeOnly(text: string): string {
  const cleaned = text.replace(/\s+showing the tattoo on her thigh/g, "");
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
    .replace(/\s+(with|and) her avatar face/g, "")
    .replace(/,\s*,/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

type PromptMode = "full" | "catalog" | "waist-up" | "simple";

function buildPrompt(args: z.infer<typeof renderRequest>, mode: PromptMode = "full"): string {
  const base = BASES[args.baseId as BaseId];
  if (mode === "simple") {
    // Last rotation: simplest composition, catalog nouns only.
    return `Editorial fashion photograph of an adult woman model with a platinum blonde blunt bob with bangs, wearing a black two-piece outfit with lace trim, sheer black hosiery and a gold pendant necklace, standing at carved wooden garden doors with roses, magazine lighting, sharp focus.`;
  }
  const tattooRequested = /\btattoos?\b/i.test(args.twist);
  const hair =
    args.hair === "blunt-bob"
      ? HAIR[args.hair]
      : `${HAIR[args.hair]}, changed only because the hair option was explicitly selected`;
  // Identity lock first, before wardrobe, on every render. This pipeline
  // cannot attach Ember's canonical photo as a reference image, so this
  // text lock carries the identity. See the note at the top of this file.
  // The base name stays out of the prompt: names can carry identity words
  // of their own, and the lock does not need the competition.
  // Sanitize-and-render rotation (standing rule): if the full lock
  // wording is refused, retry the same look in plainer catalog language,
  // then waist-up framing, then a simpler composition. The subject,
  // outfit, pose and setting never change across attempts.
  const identityLine =
    mode === "full"
      ? `Identity lock, read first and hold for the whole image: fashion editorial photograph of Ember, Kaedra's bestie, the same adult woman in every render, exact same face, ${hair}, fair skin, full curves with natural proportions, gold rose pendant, gold and neon green NouGenAI branding. She carries herself with confidence. No face change, no different woman, no hair color change, no slimming, no hip locking or merging${tattooRequested ? "" : ", no tattoo"}.`
      : `Fashion catalog photograph of Ember, an adult woman fashion model with ${hair}, fair skin and full curves, wearing a gold rose pendant necklace, confident editorial pose.`;
  const lines: string[] = [
    identityLine,
    ...(mode === "full"
      ? [
          "The base look is a wardrobe and pose reference only, never an identity reference. Do not copy any face, skin tone, hair or body shape from the base look.",
        ]
      : []),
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
  if (mode === "waist-up") {
    lines.push("Waist-up portrait framing, magazine cover composition.");
  }
  lines.push(
    "Sharp focus, high-end fashion campaign quality, plain fashion editorial language throughout.",
  );
  if (mode === "full") {
    lines.push(
      "Identity check before finishing: same Ember face, platinum blonde blunt bob with bangs unless the hair option changed it, fair skin, full curves, gold rose pendant. The wardrobe changed, the woman did not.",
    );
  }
  return lines.join(" ");
}

const COLORWAY_LABELS: Record<string, string> = {
  signature: "Signature",
  emerald: "Emerald",
  crimson: "Crimson",
  ivory: "Ivory",
  sapphire: "Sapphire",
};

const lookFlagSchema = z.object({
  baseId: z.string(),
  flaw: z.string(),
});

const approvalSchema = z.object({
  baseId: z.string(),
  verdict: z.enum(["approved", "disapproved"]),
});

const setApprovalResponse = z.object({
  ok: z.literal(true),
  baseId: z.string(),
  verdict: z.enum(["approved", "disapproved", "unreviewed"]),
});

export const Actions = {
  listVariations: defineAction({
    description: "Lists Ember's saved outfit variations, newest first.",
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

  listLookFlags: defineAction({
    description: "Lists rail looks flagged with a flaw; flagged looks are try-on only and cannot seed a remix.",
    request: z.object({}),
    response: z.object({ flags: z.array(lookFlagSchema) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.lookFlags);
      const merged = new Map<string, string>();
      for (const [baseId, flaw] of Object.entries(BUILT_IN_FLAWS)) {
        if (flaw) merged.set(baseId, flaw);
      }
      for (const row of rows) {
        if (!merged.has(row.baseId)) merged.set(row.baseId, row.flaw);
      }
      return {
        flags: [...merged.entries()].map(([baseId, flaw]) => ({ baseId, flaw })),
      };
    },
  }),

  listApprovals: defineAction({
    description:
      "Lists owner approval verdicts for rail looks; a look with no row is unreviewed.",
    request: z.object({}),
    response: z.object({ approvals: z.array(approvalSchema) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.lookApprovals);
      return {
        approvals: rows
          .filter((row) => row.baseId in BASES)
          .map((row) => ({ baseId: row.baseId, verdict: row.verdict })),
      };
    },
  }),

  setApproval: defineAction({
    description:
      "Sets the owner verdict on one rail look to approved or disapproved, or clears it back to unreviewed; approval never changes seedable or flaw state.",
    request: z.object({
      baseId: z.string().trim().min(1).max(120),
      verdict: z.enum(["approved", "disapproved", "unreviewed"]),
    }),
    response: setApprovalResponse,
    async handler(ctx, args): Promise<z.infer<typeof setApprovalResponse>> {
      if (!(args.baseId in BASES)) {
        throw new Error("That look is not on Ember's rail.");
      }
      const db = ctx.db<typeof schema>();
      if (args.verdict === "unreviewed") {
        await db
          .delete(schema.lookApprovals)
          .where(eq(schema.lookApprovals.baseId, args.baseId));
      } else {
        await db
          .insert(schema.lookApprovals)
          .values({
            baseId: args.baseId,
            verdict: args.verdict,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: schema.lookApprovals.baseId,
            set: { verdict: args.verdict, updatedAt: new Date() },
          });
      }
      ctx.invalidateQueries();
      return { ok: true, baseId: args.baseId, verdict: args.verdict };
    },
  }),

  setLookFlaw: defineAction({
    description: "Flags a rail look with a flaw so it cannot seed a remix, or clears the flag when flaw is empty.",
    request: z.object({
      baseId: z.enum([
        "scales-sequins-ss27-mimic",
        "scales-sequins-ss27-premium",
        "anti-romance-vinyl-ss27-mimic-miami-beach",
        "anti-romance-vinyl-ss27-premium-london",
        "unexpected-peplum-ss27-premium",
        "baroque-beading-ss27-mimic",
        "baroque-beading-ss27-premium",
        "skinny-scarves-ss27-mimic-london",
        "skinny-scarves-ss27-premium-lantana-beach",
        "aloha-attire-ss27-mimic-tokyo",
        "short-cuts-playsuit-ss27-mimic",
        "short-cuts-playsuit-ss27-premium",
        "coated-coord-ss27-premium",
        "modern-romanticism-ss27-mimic",
        "modern-romanticism-ss27-premium",
        "dressy-evening-jacket-ss27-mimic",
        "dressy-evening-jacket-ss27-swim",
        "dressy-evening-jacket-ss27-lingerie",
        "pin-stripes-ss27-mimic",
        "pin-stripes-ss27-premium",
        "pin-stripes-ss27-swim",
        "snazzy-jeans-ss27-mimic",
        "snazzy-jeans-ss27-premium",
        "snazzy-jeans-ss27-swim",
        "snazzy-jeans-ss27-lingerie",
        "gingham-ss27-mimic",
        "gingham-ss27-premium",
        "gingham-ss27-swim",
        "gingham-ss27-lingerie",
        "soft-serve-pastels-ss27-mimic",
        "soft-serve-pastels-ss27-premium",
        "soft-serve-pastels-ss27-lingerie",
        "fancy-footwork-mimic",
        "fancy-footwork-premium",
        "fancy-footwork-swim",
        "fancy-footwork-lingerie",
        "shell-windbreaker-premium",
        "shell-windbreaker-swim",
        "shell-windbreaker-lingerie",
        "regency-mimic",
        "regency-premium",
        "regency-lingerie",
        "dalmatian-mimic",
        "dalmatian-premium",
        "dalmatian-lingerie",
        "ocean-mimic",
        "ocean-premium",
        "ocean-swim",
        "ocean-lingerie",
        "asymmetrical-modular-ss27-premium-nyc",
        "asymmetrical-modular-ss27-swim-lantana",
        "asymmetrical-modular-ss27-lingerie-tokyo",
        "lacecrochet-ss27-mimic-dc",
        "lacecrochet-ss27-premium-lakeworth",
        "lacecrochet-ss27-swim-london",
        "lacecrochet-ss27-lingerie-dubai",
        "polkadots-ss27-mimic-nyc",
        "polkadots-ss27-premium-lantana",
        "polkadots-ss27-swim-tokyo",
        "polkadots-ss27-lingerie-london",
        "statementskirt-ss27-mimic-nyc",
        "statementskirt-ss27-premium-tokyo",
        "statementskirt-ss27-swim-palmbeach",
        "statementskirt-ss27-lingerie-paris",
        "royalberry-mimic-london",
        "royalberry-premium-tokyo",
        "royalberry-swim-nyc",
        "royalberry-lingerie-lantana",
        "tailoredjacket-swim-lakeworth",
        "tailoredjacket-lingerie-nyc",
        "fringebenefits-mimic-nyc",
        "fringebenefits-premium-lakeworth",
        "fringebenefits-swim-paris",
        "fringebenefits-lingerie-tokyo",
        "balloonsilhouette-mimic-dubai",
        "balloonsilhouette-swim-dc",
        "balloonsilhouette-lingerie-paris",
        "waistchain-premium-lantana",
        "waistchain-swim-nyc",
        "waistchain-lingerie-london",
        "newcapri-mimic-harbor",
        "newcapri-swim-pier",
        "newcapri-lingerie-paris",
        "goingforgold-mimic-steps",
        "goingforgold-swim-glasshouse",
        "plastics-mimic-pier",
        "plastics-swim-marina",
        "plastics-lingerie-steps",
        "aloha-swim-nyc",
        "tuxedo-mimic-dc",
        "tuxedo-premium-lakeworth",
        "tuxedo-swim-dubai",
        "tuxedo-lingerie-paris",
        "trimmings-mimic-palmbeach",
        "trimmings-swim-dubai",
        "trimmings-lingerie-london",
        "youthquake-premium-pier",
        "youthquake-swim-city",
        "youthquake-lingerie-paris",
        "premium-black-lace-test",
        "clash-mimic-london",
        "clash-premium-dubai",
        "clash-swim-dc",
        "waftcore-mimic-penthouse",
        "waftcore-premium-penthouse",
        "waftcore-swim-penthouse",
        "waftcore-lingerie-penthouse",
        "statementskirt-mimic-penthouse",
        "statementskirt-lingerie-penthouse",
        "boldbrights-mimic-penthouse",
    "boldbrights-swim-penthouse",
    "boldbrights-lingerie-penthouse",
    "plaid-mimic-penthouse",
        "drapedjersey-premium-penthouse",
        "drapedjersey-swim-penthouse",
        "drapedjersey-lingerie-penthouse",
        "crochet-premium-tokyo",
        "crochet-swim-london",
        "crochet-lingerie-nyc",
        "rooftop-black-lace-coffee",
        "aquatic-mimic-nyc",
        "aquatic-premium-palmbeach",
        "aquatic-swim-london",
        "aquatic-lingerie-dubai",
        "ornate-mimic-tokyo",
        "ornate-premium-miami",
        "ornate-swim-dc",
        "ornate-lingerie-paris",
        "equestrian-mimic-palmbeach",
        "equestrian-premium-london",
        "equestrian-swim-tokyo",
        "equestrian-lingerie-dc",
        "peplum-mimic-paris",
        "peplum-premium-nyc",
        "peplum-swim-dubai",
        "peplum-lingerie-miami",
        "polkadot-mimic-lantana",
        "polkadot-swim-london",
        "metallic-swim-paris",
        "purplehues-mimic-miami",
        "purplehues-premium-dc",
        "purplehues-swim-dubai",
        "doubledenim-mimic-lantana",
    "doubledenim-premium-dubai",
    "purple-office-ember-penthouse",
        "purple-office-ember-paris-boardroom",
        "purple-office-ember-tokyo-neon",
        "purple-office-ember-redcarpet-entrance",
        "executive-penthouse-night",
        "executive-paris-golden",
        "executive-tokyo-neon",
        "executive-redcarpet-staircase",
        "executive-purple-london-rooftop",
        "executive-purple-dubai-marina",
        "wrapcoats-premium-nyc",
        "wrapcoats-swim-dubai",
    "operagloves-premium-paris",
        "operagloves-swim-dc",
        "thighhigh-mimic-london",
        "thighhigh-premium-lakeworth",
        "thighhigh-swim-dubai",
        "thighhigh-lingerie-dc",
        "fauxfur-premium-lakeworth",
        "fauxfur-swim-dc",
        "fauxfur-lingerie-dubai",
        "twotone-mimic-miami",
        "twotone-premium-nyc",
        "twotone-swim-tokyo",
        "twotone-lingerie-london",
        "leopardprint-swim-tokyo",
        "bowslace-mimic-paris",
        "bowslace-premium-nyc",
        "bowslace-swim-palmbeach",
        "bowslace-lingerie-dubai",
        "intelligentlayering-mimic-miami",
        "intelligentlayering-premium-nyc",
        "intelligentlayering-swim-london",
        "cargoutility-mimic-dubai",
        "cargoutility-premium-lakeworth",
        "cargoutility-lingerie-paris",
        "skirtsuit-swim-dc",
        "skirtsuit-lingerie-tokyo",
        "stripedknits-mimic-lakeworth",
        "stripedknits-premium-tokyo",
        "stripedknits-swim-dc",
        "stripedknits-lingerie-london",
        "marabou-premium-nyc",
        "marabou-lingerie-paris",
        "shearling-premium-paris",
        "shearling-swim-nyc",
        "shearling-lingerie-miami",
        "fringe-mimic-miami",
        "fringe-premium-dc",
        "fringe-two-piece-tokyo",
        "fringe-lingerie-london",
        "tailored-leather-premium-dc",
        "tailored-leather-lingerie-paris",
        "trains-bustles-premium-tokyo",
        "trains-bustles-lingerie-dc",
        "high-slit-mimic-london",
        "high-slit-premium-tokyo",
        "high-slit-two-piece-dc",
        "sheer-layering-lingerie-nyc",
        "electric-blue-premium-lantana",
    "electric-blue-swim-nyc",
    "electric-blue-lingerie-paris",
    "garden-doors-branded",
        "garden-doors-clean",
        "antique-lace-mimic",
        "antique-lace-premium",
        "antique-lace-two-piece",
        "antique-lace-lingerie",
        "boa-hancock-cosplay",
        "yor-forger-cosplay",
        "makima-cosplay",
        "nami-cosplay",
        "tsunade-cosplay",
        "pistachio-silk-paris",
        "emerald-leavers-lace-dc",
        "midnight-sheer-panel-lantana",
        "burgundy-soft-corset-tokyo",
        "crimson-black-mixed-london",
        "funnel-neck-mimic-paris",
        "funnel-neck-premium-lake-worth",
        "funnel-neck-two-piece-nyc",
        "funnel-neck-lingerie-tokyo",
        "balloon-mimic-tokyo",
        "balloon-premium-paris",
        "balloon-two-piece-palm-beach",
        "balloon-lingerie-dc",
        "two-tone-two-piece",
        "faux-fur-mimic-lake-worth",
        "faux-fur-premium-tokyo",
        "faux-fur-two-piece-dc",
        "spotlight-skirt-mimic-tokyo",
        "spotlight-skirt-premium-london",
        "spotlight-skirt-two-piece-palm-beach",
        "spotlight-skirt-lingerie-dc",
        "plaid-mimic-nyc",
        "plaid-premium-lake-worth",
        "plaid-two-piece-tokyo",
        "cable-knit-mimic-miami",
        "cable-knit-premium-dubai",
        "cable-knit-two-piece-london",
        "thigh-high-mimic",
        "thigh-high-premium",
        "thigh-high-lingerie",
        "tuxedo-mimic",
        "tuxedo-two-piece",
        "velvet-mimic",
        "velvet-premium",
        "velvet-two-piece",
        "velvet-lingerie",
        "velvet-rerender-dress",
        "velvet-rerender-premium",
        "velvet-rerender-swim",
        "velvet-rerender-lace-satin",
        "crop-top-premium-paris",
        "crop-top-swim-palm-beach",
        "crop-top-lingerie-dubai",
        "brocade-mimic",
        "brocade-premium",
        "brocade-swim",
        "brocade-lingerie",
        "satin-taffeta-premium-dc",
        "satin-taffeta-swim-london",
        "satin-taffeta-lingerie-lantana",
        "xxl-coat-mimic-lantana",
        "xxl-coat-premium-tokyo",
        "xxl-coat-two-piece-dc",
        "xxl-coat-lingerie-london",
      ]),
      flaw: z.string().trim().max(140),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      // Built-in railed-with-flaw looks keep their flag; clearing is a no-op.
      if (!args.flaw && BUILT_IN_FLAWS[args.baseId as BaseId]) {
        return { ok: true };
      }
      if (args.flaw) {
        await db
          .insert(schema.lookFlags)
          .values({ baseId: args.baseId, flaw: args.flaw })
          .onConflictDoUpdate({
            target: schema.lookFlags.baseId,
            set: { flaw: args.flaw },
          });
      } else {
        await db
          .delete(schema.lookFlags)
          .where(eq(schema.lookFlags.baseId, args.baseId));
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  renderVariation: defineAction({
    description:
      "Renders a new variation of one of Ember's closet looks from the chosen remix options and saves it to the closet.",
    request: renderRequest,
    response: z.union([
      z.object({ ok: z.literal(true), variation: variationSchema }),
      z.object({ ok: z.literal(false), error: z.string() }),
    ]),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      // Flaw seed guard: a flagged look is try-on only and must never seed
      // a remix render. Built-in railed-with-flaw looks check first.
      const builtInFlaw = BUILT_IN_FLAWS[args.baseId as BaseId];
      if (builtInFlaw) {
        return {
          ok: false as const,
          error: `${BASES[args.baseId as BaseId].name} was railed with a flaw (${builtInFlaw}) and cannot be used as a remix seed.`,
        };
      }
      const flagRows = await db
        .select()
        .from(schema.lookFlags)
        .where(eq(schema.lookFlags.baseId, args.baseId))
        .limit(1);
      const flag = flagRows[0];
      if (flag) {
        return {
          ok: false as const,
          error: `${BASES[args.baseId as BaseId].name} was railed with a flaw (${flag.flaw}) and cannot be used as a remix seed.`,
        };
      }
      const base = BASES[args.baseId as BaseId];
      // Sanitize-and-render: up to four wording rotations of the same
      // look before giving up, per the standing rule.
      const modes: PromptMode[] = ["full", "catalog", "waist-up", "simple"];
      let media;
      let prompt = "";
      let lastError: unknown = null;
      for (const mode of modes) {
        prompt = buildPrompt(args, mode);
        try {
          media = await ctx.tool.generate_media(prompt, { orientation: "portrait" });
          break;
        } catch (err) {
          lastError = err;
          media = undefined;
        }
      }
      if (!media) {
        return {
          ok: false as const,
          error: `The render did not come back after four wording rotations. Try again, or loosen the twist. (${lastError instanceof Error ? lastError.message : String(lastError)})`,
        };
      }
      const title = `${base.name} · ${COLORWAY_LABELS[args.colorway] ?? "Signature"}`;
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
} satisfies ActionsModule;
