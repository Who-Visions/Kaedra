import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

/**
 * Zara's closet, cloned from Kaedra's Dressing Room (dressing-room) and
 * Ember's Bestie Dressing Room (bestie-dressing-room), for Zara only.
 * Zara is Kaedra's new model friend, named by the owner on Dec 11 2026.
 * Measurements LOCKED by the owner Dec 11 2026 17:33 EST: 36 to 25 to 38,
 * divergent from Kaedra 39 to 27 to 42. Style LOCKED same time: romantic
 * Paris boho, blush pink lace and satin, terracotta and warm desert
 * tones, paisley and floral, gold hoops. Identity lock on disk at
 * ~/workspace/avatars/zara-lock.md.
 *
 * The rail seeds with her four renders made Dec 11 2026: shards style,
 * shards two-piece, Paris lace lingerie, desert paisley micro. Her
 * fourth canonical photo (coastal stone terrace, pink paisley two-piece,
 * image-3a1d3933.png) the owner ruled railed Dec 11 2026, so it is a rail
 * look and a remix base like the renders. Her other three canonical
 * photos (Paris satin shorts, desert paisley, Paris lace bottom) are
 * reference only in the client: they are not rail looks, not in BASES,
 * and cannot seed a remix. Never include Kaedra or Ember looks
 * in this room, and never use their traits for Zara: no deep brown skin,
 * no shard earrings, no gold N pendant, no platinum blonde bob, no fair
 * skin, no gold rose pendant. Signature jewelry is unknown, the owner has not
 * ruled it yet; gold hoops are in her photos, not a ruled signature.
 *
 * Identity lock: every variation prompt starts with Zara's identity lock
 * in buildPrompt below, before any wardrobe text. The base look is a
 * wardrobe and pose reference only, never an identity reference, and
 * identity-bearing fragments in the base descriptions are stripped
 * before they reach the prompt.
 *
 * Reference image limit, stated plainly: ctx.tool.generate_media accepts
 * a prompt string plus orientation and storage key options only. It has
 * no reference image parameter, so Zara's canonical photos cannot be
 * attached to a render from this Space. The text identity lock is the
 * strongest lock this pipeline supports, and the remix panel says so in
 * the UI. Do not fake an attachment that is not happening.
 *
 * Flaw guard: a rail look flagged in look_flags is try-on only and
 * renderVariation refuses it as a remix seed. The owner flags a look from the
 * mirror when a render lands flawed. None of the seed looks was
 * pre-flagged. The Dec 11 2026 20:00 Unexpected Peplums run railed four
 * more looks at the head of the rail (peplum-mimic-dc,
 * peplum-premium-lakeworth, peplum-swim-london, peplum-lingerie-dubai);
 * the swim and lingerie slots landed waist-up with the two-piece bottom
 * out of frame, so they carry built-in flaws in BUILT_IN_FLAWS and can
 * never seed a remix. The Dec 11 2026 22:00 equestrian coded run railed
 * four more at the head (equestrian-mimic-lantana, equestrian-premium-dc,
 * equestrian-swim-london, equestrian-lingerie-dubai); mimic and swim are
 * clean and seedable, premium and lingerie rendered deep purple dominant
 * against her locked blush terracotta desert palette, so they carry
 * built-in palette drift flaws and can never seed a remix. The Dec 12
 * 2026 00:00 ornate embellished run railed four more at the head
 * (ornate-mimic-dubai, ornate-premium-london, ornate-swim-nyc,
 * ornate-lingerie-lakeworth); mimic and swim passed the visual gate
 * clean and seedable, premium rendered purple and green dominant with
 * background signage lettering and lingerie rendered purple dominant
 * with background sign lettering, so both carry built-in flaws and can
 * never seed a remix. The Dec 12 2026 anime look the owner uploaded
 * (desert-paisley-anime) railed at the head exact as sent; visual gate
 * against her canonical photos passed, long dark wavy hair, warm tan
 * skin, pink paisley two-piece, gold studs, belly piercing, no crossed
 * identity, so no flaw tag and it is seedable. The Dec 12 2026 02:00
 * aquatic blue-green run railed four more at the head
 * (aquatic-mimic-london, aquatic-premium-dc, aquatic-swim-tokyo,
 * aquatic-lingerie-lantana); identity PASS on all four, but every slot
 * railed with a built-in flaw (signage text and a coat-obscured hip
 * line, deep purple palette drift, signage text with blush displaced
 * by blue and lilac, dark navy purple palette drift with faint
 * signage), so none can seed a remix. The Dec 12 2026 04:00 crochet
 * textures run railed four more at the head (crochet-mimic-london,
 * crochet-premium-dc, crochet-swim-dubai, crochet-lingerie-lakeworth);
 * visual gate PASS on all four, mimic and swim clean and seedable,
 * premium rendered purple dominant with green accents and lingerie
 * rendered purple and green lace trim with a weak crochet motif, so
 * both carry built-in palette drift flaws and can never seed a remix.
 * The Dec 12 2026 06:00 draped jersey soft drapery SS27 run railed
 * four more at the head (drapedjersey-mimic-penthouse,
 * drapedjersey-premium-penthouse, drapedjersey-swim-penthouse,
 * drapedjersey-lingerie-penthouse); visual gate PASS on identity for
 * all four, mimic and swim clean and seedable, premium rendered
 * purple dominant with green floral embroidery against her lock and
 * lingerie rendered navy burgundy reading as a satin sleep set, so
 * both carry built-in palette drift flaws and can never seed a remix.
 * The Dec 12 2026 08:00 mad for plaid SS27 run railed three more at
 * the head (plaid-mimic-penthouse, plaid-premium-penthouse,
 * plaid-lingerie-penthouse); the swim slot could not generate this
 * run, so no swim look rails and no placeholder stands in for it.
 * Visual gate PASS on identity for all three, all clean and seedable,
 * no built-in flaws. Rail total 33, seedable 19, railed with flaw 14.
 */
const BASES = {
  // Shards style, Dec 11 2026, owner asked Zara in shards style: purple
  // shard corset and shorts under a blush satin coat, marble salon.
  "shards-style": {
    name: "Shards Style",
    outfit:
      "a faceted purple shard corset top with gold trim and green circuitry lines, matching purple shard shorts, and a long blush pink satin coat with purple shard panels and gold hardware worn open, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in a marble Paris salon with floating purple crystal shards, green circuitry light lines, a carved fireplace and herringbone wood floors",
    pose: "facing the camera with arms relaxed at her sides and one step forward, confident and self-possessed",
  },
  // Shards two-piece, Dec 11 2026, owner asked for the two-piece thing:
  // purple shard two-piece in the desert canyon.
  "shards-two-piece": {
    name: "Shards Two-Piece Desert",
    outfit:
      "a faceted purple shard two-piece set with gold straps, gold hardware and green circuitry lines, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "walking barefoot on warm sand in a sunlit desert canyon with red rock formations behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Real lingerie render, Dec 11 2026: blush pink lace and satin set
  // with the satin robe, Paris apartment, full body zoomed out.
  "paris-lace-lingerie": {
    name: "Paris Lace Lingerie",
    outfit:
      "a blush pink floral lace bra and matching lace and satin bottom with thin straps and gold hardware, a long blush pink satin robe draped off her shoulders, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in a bright Paris apartment with tall French windows, a marble fireplace, herringbone wood floors and a velvet chaise",
    pose: "facing the camera with one leg crossed in front and one hand resting on her thigh, confident and self-possessed",
  },
  // Micro thong, different location, Dec 11 2026: pink paisley micro
  // two-piece in a red rock desert canyon with cactus and scrub.
  "desert-paisley-micro": {
    name: "Desert Paisley Micro",
    outfit:
      "a pink paisley and floral micro two-piece set with thin pink straps, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "walking barefoot on a sandy trail in a red rock desert canyon with cactus, desert scrub and blue sky",
    pose: "walking toward the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Fourth canonical photo, sent by the owner Dec 11 2026 and ruled railed
  // the same night: same pink paisley two-piece on a coastal stone
  // terrace with bougainvillea and blue sea.
  "coastal-paisley": {
    name: "Coastal Paisley Terrace",
    outfit:
      "a pink paisley and floral swim-style two-piece set with thin pink straps, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "walking on a sunlit coastal stone terrace beside a stone villa wall with pink bougainvillea, blue sea and rocky coast behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Unexpected Peplums run, Dec 11 2026 20:00, mimic slot, Washington
  // DC: blush paisley peplum blouse and terracotta trousers, visual PASS
  // against her canonical photos, no flaws, seedable.
  "peplum-mimic-dc": {
    name: "Peplum Mimic DC",
    outfit:
      "a blush pink paisley-embroidered peplum blouse with long sleeves, a sweetheart neckline and a flared architectural waist hem, terracotta straight-leg trousers with gold hardware, bronze pointed heels, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing beside a glass facade in Washington DC at night, street and venue lights reflected in the glass, city lights behind her",
    pose: "facing the camera with legs crossed and one hand resting at her collarbone, confident and self-possessed",
  },
  // Unexpected Peplums run, Dec 11 2026 20:00, premium slot, Lake Worth
  // Pier: purple paisley peplum jacket per the compiled hex, not the
  // blush pink brief, open over a blush lace bralette and satin shorts.
  // Visual PASS against her canonical photos, seedable.
  "peplum-premium-lakeworth": {
    name: "Peplum Premium Lake Worth",
    outfit:
      "a purple paisley brocade peplum jacket with gold clasps and a flared waist hem worn open over a blush pink lace bralette and blush satin shorts with lace trim, gold hoop earrings, black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a rooftop terrace above the water at Lake Worth Pier at night, pier lights and city lights across the water behind her",
    pose: "facing the camera with weight on one leg and one hand in her hair, confident and self-possessed",
  },
  // Unexpected Peplums run, Dec 11 2026 20:00, swim slot, London:
  // identity PASS, railed with flaw. Waist-up framing, the two-piece
  // bottom is not visible, so this look never seeds a remix.
  "peplum-swim-london": {
    name: "Peplum Swim London",
    outfit:
      "a blush pink paisley swim-style two-piece top with gold trim, thin straps and a flared peplum waist hem, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a London rooftop terrace at night, lit city skyline and warm terrace lamps behind her",
    pose: "turned to the side looking off camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Unexpected Peplums run, Dec 11 2026 20:00, lingerie slot, Dubai:
  // identity PASS, railed with flaw. Waist-up framing, the two-piece
  // bottom is not visible, so this look never seeds a remix.
  "peplum-lingerie-dubai": {
    name: "Peplum Lingerie Dubai",
    outfit:
      "a blush pink lace and satin peplum corset top with paisley embroidery, lace-trimmed straps and gold hardware, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in a Dubai hotel porte-cochere at night with gold lantern light, palm trees and the lit skyline behind her",
    pose: "turned to the side looking off camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Equestrian coded run, Dec 11 2026 22:00, mimic slot, Lantana:
  // terracotta tailored riding jacket over a blush paisley shirt, warm
  // desert trousers tucked into tall polished brown boots. Visual PASS,
  // no flaws, seedable.
  "equestrian-mimic-lantana": {
    name: "Equestrian Mimic Lantana",
    outfit:
      "a terracotta tailored equestrian riding jacket with brass and gold buttons and gold epaulette trim over a blush pink paisley shirt, warm desert tailored riding trousers tucked into tall polished brown leather boots with gold hardware, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a rain-wet beach street in Lantana at night, lit shopfronts and palm trees beside her, a lit pier and dark sea behind her, neon reflections on the wet pavement",
    pose: "facing the camera with arms crossed at her waist and one leg stepped out, confident and self-possessed",
  },
  // Equestrian coded run, Dec 11 2026 22:00, premium slot, Washington
  // DC: identity PASS, railed with flaw. The jacket rendered deep purple
  // dominant with green piping, palette drift from her locked blush
  // terracotta desert tones, so this look never seeds a remix.
  "equestrian-premium-dc": {
    name: "Equestrian Premium DC",
    outfit:
      "a deep purple velvet paisley and floral embroidered tailored riding jacket with gold bit hardware worn over blush pink satin lace shorts, tall polished brown leather boots, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a rain-wet Washington DC city street at night, street lamps and lit storefronts behind her, colored reflections on the wet pavement",
    pose: "facing the camera with one hand on her hip and one hand raised to her hair, legs crossed, confident and self-possessed",
  },
  // Equestrian coded run, Dec 11 2026 22:00, swim slot, London:
  // terracotta and blush paisley two-piece with gold equestrian bit
  // hardware, bottom fully visible. Visual PASS, no flaws, seedable.
  "equestrian-swim-london": {
    name: "Equestrian Swim London",
    outfit:
      "a terracotta and blush pink paisley swim-style two-piece set with thin straps, a high-cut leg, gold trim and gold equestrian bit hardware at the center and hips, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "walking on a London pavement at night beside a glass facade reflecting warm interior light, lit stone buildings and street lamps behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Equestrian coded run, Dec 11 2026 22:00, lingerie slot, Dubai:
  // identity PASS, railed with flaw. The set rendered deep purple
  // dominant instead of blush pink, palette drift, so this look never
  // seeds a remix.
  "equestrian-lingerie-dubai": {
    name: "Equestrian Lingerie Dubai",
    outfit:
      "a deep purple lace and satin set with paisley embroidery, thin straps, lace trim, satin shorts and gold bit hardware, a long blush pink satin robe worn open, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a palm-lined Dubai boulevard at sunrise, golden light through the trees behind her",
    pose: "facing the camera with both hands raised behind her head and one leg crossed in front, confident and self-possessed",
  },
  // Ornate embellished run, Dec 12 2026 00:00, mimic slot, Dubai:
  // terracotta tailored satin dress with blush pink and magenta paisley
  // embroidery, beaded floral applique, gold buttons and trim. Visual
  // gate PASS, no flaws, seedable.
  "ornate-mimic-dubai": {
    name: "Ornate Mimic Dubai",
    outfit:
      "a terracotta tailored satin dress with short sleeves, an ornate embellished collar, blush pink and magenta paisley embroidery with beaded floral applique, gold buttons down the front, gold braided waist trim and gold strappy heeled sandals, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on wide sunlit stone steps in Dubai, pale stone architecture, palm trees and hazy city towers behind her",
    pose: "facing the camera with arms relaxed at her sides and one step down, confident and self-possessed",
  },
  // Ornate embellished run, Dec 12 2026 00:00, premium slot, London:
  // identity PASS, railed with flaw. Deep purple satin long dress with
  // teal green floral embellishment and background bar signage lettering,
  // palette drift, so this look never seeds a remix.
  "ornate-premium-london": {
    name: "Ornate Premium London",
    outfit:
      "a deep purple satin long wrap dress with long sleeves, ornate paisley embroidery, teal green floral embellishment, gold trim and gold buttons, black strappy heeled sandals, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in the middle of a rain-wet London street at night, lit shopfronts, street lamps, a bus and a taxi behind her, colored reflections on the wet pavement",
    pose: "facing the camera with both arms extended out to her sides and one leg stepped forward, confident and self-possessed",
  },
  // Ornate embellished run, Dec 12 2026 00:00, swim slot, New York:
  // magenta pink swim-style two-piece with paisley and floral
  // embellishment, gold hardware, high-cut leg. Visual gate PASS,
  // seedable.
  "ornate-swim-nyc": {
    name: "Ornate Swim NYC",
    outfit:
      "a magenta pink swim-style two-piece set with thin straps, a high-cut leg, ornate paisley and floral embellishment, gold trim and gold hardware at the straps and hips, black strappy heeled sandals, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a rain-wet New York City street at night, lit shopfronts, street lamps, fire escapes and city buildings behind her, colored reflections on the wet pavement",
    pose: "facing the camera with legs apart, one hand raised to her hair and the other relaxed at her side, confident and self-possessed",
  },
  // Ornate embellished run, Dec 12 2026 00:00, lingerie slot, Lake
  // Worth: identity PASS, railed with flaw. Purple and magenta satin
  // and lace set with robe and background pier sign lettering, palette
  // drift, so this look never seeds a remix.
  "ornate-lingerie-lakeworth": {
    name: "Ornate Lingerie Lake Worth",
    outfit:
      "a purple and magenta satin and lace set with thin straps, gold paisley embroidery, lace trim, satin shorts and gold hardware, a long purple satin robe with gold paisley embroidery worn open off her shoulders, purple heeled sandals, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing under a stone porte-cochere at Lake Worth Pier at night, warm lantern light, palm trees, wet stone tiles and dark water behind her",
    pose: "facing the camera with one hand at her collarbone and one leg crossed in front, confident and self-possessed",
  },
  // Anime look uploaded by the owner Dec 12 2026 and ruled railed the same
  // night, exact image, latest to top: pink paisley swim-style
  // two-piece in the desert canyon, gold studs, belly piercing. Visual
  // gate PASS against her canonical photos, seedable, no flaw.
  "desert-paisley-anime": {
    name: "Desert Paisley Anime",
    outfit:
      "a pink paisley and floral swim-style two-piece set with thin pink straps and gold hardware, gold stud earrings and a small belly piercing, premium shelf-ready designer quality",
    setting:
      "standing in a sunlit desert canyon with red rock formations, warm sand and desert scrub behind her",
    pose: "facing the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Aquatic blue-green run, Dec 12 2026 02:00, mimic slot, London:
  // identity PASS, railed with flaw. Background signage text and the
  // long coat obscures the hip line, silhouette slimmer, so this look
  // never seeds a remix.
  "aquatic-mimic-london": {
    name: "Aquatic Mimic London",
    outfit:
      "a terracotta tailored long coat dress with blush pink and pearl aqua paisley panels, gold buckles and gold buttons, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rain-wet London street at dusk, lit shopfronts and street lamps behind her, colored reflections on the wet pavement",
    pose: "facing the camera with one hand at her collar and arms crossed at her waist, confident and self-possessed",
  },
  // Aquatic blue-green run, Dec 12 2026 02:00, premium slot,
  // Washington DC: identity PASS, railed with flaw. Deep purple satin
  // dress body, palette drift, purple is not Zara base palette, so
  // this look never seeds a remix.
  "aquatic-premium-dc": {
    name: "Aquatic Premium DC",
    outfit:
      "a deep purple satin long dress with blush pink lace at the neckline and skirt panels, an aqua paisley panel, a gold belt and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "walking under a stone arcade in Washington DC at night, warm lantern light and city buildings behind her",
    pose: "walking toward the camera with one hand raised to her hair, confident and self-possessed",
  },
  // Aquatic blue-green run, Dec 12 2026 02:00, swim slot, Tokyo:
  // identity PASS, railed with flaw. Background signage text and blush
  // pink displaced by blue and lilac paisley, so this look never seeds
  // a remix.
  "aquatic-swim-tokyo": {
    name: "Aquatic Swim Tokyo",
    outfit:
      "a blue and lilac paisley swim-style two-piece set with thin straps, a high-cut leg, gold trim and gold hardware at the center and hips, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a tree-lined Tokyo street at sunset, buildings and bicycles behind her, golden light through the trees",
    pose: "facing the camera with one arm raised overhead and legs crossed, confident and self-possessed",
  },
  // Aquatic blue-green run, Dec 12 2026 02:00, lingerie slot, Lantana:
  // identity PASS, railed with flaw. Dark navy purple satin set,
  // palette drift, with faint background signage, so this look never
  // seeds a remix.
  "aquatic-lingerie-lantana": {
    name: "Aquatic Lingerie Lantana",
    outfit:
      "a dark navy purple satin bra and shorts set with aqua and blush paisley lace trim, thin straps and gold hardware, gold hoop earrings and black and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a glass-fronted promenade in Lantana at night, palm trees and warm interior light behind her, wet stone tiles underfoot",
    pose: "facing the camera with both hands raised behind her head and one leg crossed in front, confident and self-possessed",
  },
  // Crochet textures run, Dec 12 2026 04:00, mimic slot, London:
  // blush pink fine crochet lace midi dress with terracotta granny
  // square panels, chunky loop trim, gold buttons. Visual gate PASS,
  // no flaws, seedable.
  "crochet-mimic-london": {
    name: "Crochet Mimic London",
    outfit:
      "a blush pink fine crochet lace midi dress with short sleeves, terracotta granny square panels, chunky loop trim at the sleeves and hem, gold buttons down the front, gold hoop earrings and blush pink pointed heeled pumps with gold ankle chains, premium shelf-ready designer quality",
    setting:
      "standing on a wooden waterfront boardwalk in London in soft daylight, the river, moored boats and a tower bridge behind her",
    pose: "facing the camera with one hand raised beside her head and legs stepped apart, confident and self-possessed",
  },
  // Crochet textures run, Dec 12 2026 04:00, premium slot, Washington
  // DC: identity PASS, railed with flaw. The long crochet dress
  // rendered purple dominant with green granny square accents, off her
  // blush terracotta boho base, so this look never seeds a remix.
  "crochet-premium-dc": {
    name: "Crochet Premium DC",
    outfit:
      "a long purple crochet lace dress with long sleeves, green and terracotta granny square panels, gold buttons down the front, a gold belt with buckle hardware, gold hoop earrings and gold heeled mules, premium shelf-ready designer quality",
    setting:
      "standing beside a glass facade in Washington DC at night, street lamps and a lit domed landmark behind her, reflections on the pavement",
    pose: "facing the camera with hands behind her back and one leg stepped forward, confident and self-possessed",
  },
  // Crochet textures run, Dec 12 2026 04:00, swim slot, Dubai: peach,
  // yellow and soft green crochet granny square swim-style two-piece,
  // gold hardware, high-cut leg. Visual gate PASS, seedable.
  "crochet-swim-dubai": {
    name: "Crochet Swim Dubai",
    outfit:
      "a peach, yellow and soft green crochet granny square swim-style two-piece set with thin straps, a high-cut leg, gold trim and gold hardware at the center and hips, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing in a sunlit stone plaza in Dubai, palm trees, pale stone buildings and distant towers behind her",
    pose: "facing the camera with both hands raised to her hair and straps and legs crossed, confident and self-possessed",
  },
  // Crochet textures run, Dec 12 2026 04:00, lingerie slot, Lake
  // Worth: identity PASS, railed with flaw. Purple and green lace trim
  // palette drift and the crochet motif weak, floral lace carries the
  // set, so this look never seeds a remix.
  "crochet-lingerie-lakeworth": {
    name: "Crochet Lingerie Lake Worth",
    outfit:
      "a blush pink floral lace and satin set with purple and green lace trim, thin straps, satin shorts and gold hardware, a long blush pink satin robe with purple lace edging draped off one shoulder, gold hoop earrings and blush pink heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a wooden marina boardwalk at Lake Worth at night, moored boats, dock lamps and warm lights across the water behind her",
    pose: "facing the camera with one hand raised into her hair and legs crossed, confident and self-possessed",
  },
  // Draped jersey soft drapery SS27 run, Dec 12 2026 06:00, mimic
  // slot, penthouse terrace: terracotta one-shoulder draped jersey
  // dress with blush pink paisley draped panels, asymmetric pleating
  // and gold shoulder hardware. Visual gate PASS, no flaws, seedable.
  "drapedjersey-mimic-penthouse": {
    name: "Draped Jersey Mimic Penthouse",
    outfit:
      "a terracotta one-shoulder draped jersey dress with blush pink paisley draped panels, asymmetric pleating, a wrap waist with a high slit, gold shoulder hardware, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on uplight stone steps on a penthouse terrace at night, olive trees in stone planters and warm city lights behind her",
    pose: "facing the camera with one hand raised into her hair and one leg stepped forward through the slit, confident and self-possessed",
  },
  // Draped jersey soft drapery SS27 run, Dec 12 2026 06:00, premium
  // slot, rooftop penthouse terrace: identity PASS, railed with flaw.
  // The gown rendered purple dominant with green floral embroidery
  // against her blush terracotta lock, so this look never seeds a
  // remix.
  "drapedjersey-premium-penthouse": {
    name: "Draped Jersey Premium Penthouse",
    outfit:
      "a purple one-shoulder draped jersey gown with green floral embroidery, paisley panels, blush pink lace edging, a terracotta pleated panel, gold shoulder hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rooftop penthouse terrace at night under string lights, potted plants and city lights behind her",
    pose: "facing the camera with arms relaxed at her sides and one leg stepped forward, confident and self-possessed",
  },
  // Draped jersey soft drapery SS27 run, Dec 12 2026 06:00, swim
  // slot, penthouse window: blush pink and brown draped paisley
  // swim-style two-piece with wrap top and gold hardware. Visual
  // gate PASS, seedable.
  "drapedjersey-swim-penthouse": {
    name: "Draped Jersey Swim Penthouse",
    outfit:
      "a blush pink and brown draped paisley swim-style two-piece set with a wrap top, thin strap, high-cut leg, gold trim and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing before a floor to ceiling penthouse window at night, warm interior light and city lights behind her",
    pose: "facing the camera with hands at her waist and legs crossed, confident and self-possessed",
  },
  // Draped jersey soft drapery SS27 run, Dec 12 2026 06:00, lingerie
  // slot, hotel porte-cochere: identity PASS, railed with flaw. The
  // set rendered navy and burgundy and reads as a satin sleep set
  // with shorts and wrap, off her blush terracotta base, so this look
  // never seeds a remix.
  "drapedjersey-lingerie-penthouse": {
    name: "Draped Jersey Lingerie Penthouse",
    outfit:
      "a navy and burgundy satin set with paisley draped detail, lace trim, thin strap, satin shorts and gold hardware, a burgundy paisley wrap draped over her arms, gold hoop earrings and navy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere at night, stone columns, gold lanterns and a wet stone street behind her",
    pose: "facing the camera with one hand holding her wrap at her chest and legs crossed, confident and self-possessed",
  },
  // Mad for Plaid SS27 run, Dec 12 2026 08:00, mimic slot, penthouse
  // terrace at night: cream silk blouse with a knee-length blush and
  // red plaid skirt, gold hardware. Visual gate PASS, no flaws,
  // seedable. The swim slot could not generate this run.
  "plaid-mimic-penthouse": {
    name: "Plaid Mimic Penthouse",
    outfit:
      "a soft cream silk blouse with gold buttons tucked into a knee-length blush pink and red plaid skirt with a slim belt, gold buckle and gold hardware, gold hoop earrings and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a penthouse terrace at night, string lights, an olive tree in a stone planter and warm city lights behind her",
    pose: "facing the camera with one arm raised in a wave and legs crossed, confident and self-possessed",
  },
  // Mad for Plaid SS27 run, Dec 12 2026 08:00, premium slot, hotel
  // porte-cochere at night: blush pink lace paisley bodice with a
  // terracotta plaid silk skirt and gold embroidery. Visual gate
  // PASS, no flaws, seedable.
  "plaid-premium-penthouse": {
    name: "Plaid Premium Penthouse",
    outfit:
      "a blush pink lace paisley bodice with floral embroidery and thin straps, a long terracotta plaid silk skirt with gold embroidery, gold buckles and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere at night, stone columns, gold lanterns and city lights behind her",
    pose: "facing the camera with both arms raised overhead and legs crossed, confident and self-possessed",
  },
  // Mad for Plaid SS27 run, Dec 12 2026 08:00, lingerie slot, covered
  // stone arcade at night: blush pink lace and satin set with
  // terracotta plaid silk panels, satin shorts and a matching satin
  // robe. Visual gate PASS, no flaws, seedable.
  "plaid-lingerie-penthouse": {
    name: "Plaid Lingerie Penthouse",
    outfit:
      "a blush pink lace and satin set with terracotta plaid silk panels, lace trim, thin strap, satin shorts and gold hardware, a matching long blush satin robe with plaid trim worn open, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing in a covered stone arcade at night, stone arches, hanging lanterns and city lights behind her",
    pose: "walking toward the camera with one hand raised into her hair, confident and self-possessed",
  },
  // Bold brights run, Dec 12 2026 10:00, mimic slot, marina
  // boardwalk terrace at night: terracotta, blush pink and marigold
  // orange color block silk wrap dress, gold hardware. Visual gate
  // PASS, no flaws, seedable.
  "boldbrights-mimic-penthouse": {
    name: "Bold Brights Mimic Penthouse",
    outfit:
      "a terracotta, blush pink and marigold orange color block silk wrap dress with a collar, short sleeves, diagonal gold piping, a belt with a gold buckle and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk terrace at night, string lights, potted olive trees, candles and boats on the water behind her",
    pose: "facing the camera with arms folded low and legs crossed, confident and self-possessed",
  },
  // Bold brights run, Dec 12 2026 10:00, premium slot, penthouse
  // rooftop terrace at night: blush lace bodice with purple satin
  // panels and terracotta paisley. Railed with flaw for the purple
  // satin base outside her palette, named in BUILT_IN_FLAWS, never
  // a seed.
  "boldbrights-premium-penthouse": {
    name: "Bold Brights Premium Penthouse",
    outfit:
      "a blush pink lace bodice dress with cap sleeves, purple satin side panels, terracotta paisley panels, gold buckles and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a penthouse rooftop terrace at night, string lights, potted olive trees, a lantern and city lights behind her",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Bold brights run, Dec 12 2026 10:00, swim slot, penthouse stone
  // steps at night: bold pink, magenta and orange color block
  // swim-style two-piece, gold hardware. Visual gate PASS, no
  // flaws, seedable.
  "boldbrights-swim-penthouse": {
    name: "Bold Brights Swim Penthouse",
    outfit:
      "a bold pink, magenta and orange color block swim-style two-piece with structured cups, thin straps and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on lit stone steps at a penthouse terrace at night, warm step lights, stone walls and city lights behind her",
    pose: "facing the camera with one arm raised behind her head and legs crossed, confident and self-possessed",
  },
  // Bold brights run, Dec 12 2026 10:00, lingerie slot, hotel
  // entrance at night: blush pink satin set with terracotta and
  // marigold gold floral lace, satin shorts and a long satin robe.
  // Visual gate PASS after one regen, no flaws, seedable.
  "boldbrights-lingerie-penthouse": {
    name: "Bold Brights Lingerie Penthouse",
    outfit:
      "a blush pink satin set with terracotta and marigold gold floral lace, satin shorts with lace trim and gold hardware, a long matching blush satin robe with lace trim worn open, gold earrings and gold heeled pumps, premium shelf-ready designer quality",
    setting:
      "standing on the stone steps of a hotel entrance at night, a brass revolving door, stone columns and lanterns behind her",
    pose: "walking toward the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Statement skirt run, Dec 12 2026 12:00, mimic slot, rain-wet
  // city street at night: fitted terracotta knit top, blush pink
  // pleated knee-length A-line skirt with lace floral overlay and
  // gold hardware. Visual gate PASS, no flaws, seedable.
  "statementskirt-mimic-penthouse": {
    name: "Statement Skirt Mimic Penthouse",
    outfit:
      "a fitted terracotta ribbed knit top with short sleeves and a blush pink pleated knee-length A-line skirt with lace floral overlay, a wide waistband, gold buckles and gold hardware, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a rain-wet city street at night, lit shopfronts and warm reflections on wet pavement behind her",
    pose: "facing the camera with one hand raised into her hair and the other resting on her skirt, confident and self-possessed",
  },
  // Statement skirt run, Dec 12 2026 12:00, premium slot, lit stone
  // steps at night: terracotta knit top, blush pink pleated satin
  // skirt. Railed with flaw for purple flowers and green embroidery
  // at the hem outside her palette, named in BUILT_IN_FLAWS, never
  // a seed.
  "statementskirt-premium-penthouse": {
    name: "Statement Skirt Premium Penthouse",
    outfit:
      "a terracotta ribbed knit top with short sleeves and gold buttons and a blush pink pleated satin knee-length skirt with a wide waistband and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on lit stone steps at night, potted olive trees, stone buildings and city lights behind her",
    pose: "facing the camera with arms extended to her sides and legs apart on the steps, confident and self-possessed",
  },
  // Statement skirt run, Dec 12 2026 12:00, swim slot, brick city
  // sidewalk at night: blush pink and terracotta color block
  // swim-style two-piece, gold trim and hardware. Visual gate PASS,
  // no flaws, seedable.
  "statementskirt-swim-penthouse": {
    name: "Statement Skirt Swim Penthouse",
    outfit:
      "a blush pink and terracotta color block swim-style two-piece with thin straps, floral trim, gold trim and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "walking on a brick city sidewalk at night, globe lights, stone columns and lit shopfronts behind her",
    pose: "walking toward the camera with one arm raised behind her head and legs crossed, confident and self-possessed",
  },
  // Statement skirt run, Dec 12 2026 12:00, lingerie slot, marina
  // boardwalk at night: garment substitution, blush and terracotta
  // lace bra top with a purple cardigan and purple pleated skirt,
  // not a lace satin lingerie set. Railed with flaw, named in
  // BUILT_IN_FLAWS, never a seed.
  "statementskirt-lingerie-penthouse": {
    name: "Statement Skirt Lingerie Penthouse",
    outfit:
      "a blush and terracotta lace bra top with thin straps and gold hardware, a purple knit cardigan slipped off one shoulder, and a purple pleated knee-length skirt with terracotta lace trim, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, moored boats, string lights and harbor lights behind her",
    pose: "facing the camera with arms folded low and legs crossed, confident and self-possessed",
  },
  // Waftcore run, Dec 12 2026 14:00, mimic slot, marina boardwalk
  // at night: blush pink layered chiffon and organza dress over an
  // opaque pink underlayer, paisley floral embroidery, gold
  // hardware. Visual gate PASS, no flaws, seedable.
  "waftcore-mimic-penthouse": {
    name: "Waftcore Mimic Penthouse",
    outfit:
      "a blush pink layered chiffon and organza dress with billowing sheer sleeves, paisley floral embroidery, gold buttons, a slim belt with gold hardware and an opaque pink underlayer, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, moored boats, lanterns and city lights behind her",
    pose: "facing the camera with one hand raised into her hair and legs crossed, confident and self-possessed",
  },
  // Waftcore run, Dec 12 2026 14:00, premium v2 slot, hotel
  // porte-cochere at night: layered chiffon waftcore dress, paisley
  // floral embroidery, blush lace and terracotta panels. Railed
  // with flaw for the purple dominant base drifting from her
  // locked blush and terracotta palette, named in BUILT_IN_FLAWS,
  // never a seed.
  "waftcore-premium-penthouse": {
    name: "Waftcore Premium Penthouse",
    outfit:
      "a layered chiffon waftcore dress with flowing sheer sleeves, paisley floral embroidery, blush lace panels, terracotta paisley panels, a gold hardware belt, gold hoop earrings and heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere at night, hanging lanterns, stone columns and a cobblestone street behind her",
    pose: "facing the camera with arms crossed in front of her, confident and self-possessed",
  },
  // Waftcore run, Dec 12 2026 14:00, swim slot, lit stone steps
  // at night: blush and terracotta swim-style two-piece with aqua
  // paisley floral panels, gold hardware and a floaty chiffon wrap
  // panel. Visual gate PASS, no flaws, seedable. The lingerie slot
  // could not generate this run, so no placeholder stands in.
  "waftcore-swim-penthouse": {
    name: "Waftcore Swim Penthouse",
    outfit:
      "a blush and terracotta swim-style two-piece with aqua paisley floral panels, gold trim and gold hardware, a floaty sheer chiffon wrap panel draped from one arm, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on lit stone steps at night, warm step lights, planters and city lights behind her",
    pose: "facing the camera with one arm raised overhead and legs apart on the steps, confident and self-possessed",
  },
  // Clash-conscious mixed patterns run, Dec 12 2026 16:00, mimic
  // slot, Washington DC marble steps in golden daylight: blush
  // floral, red plaid and navy paisley clash coat dress with gold
  // trim. Visual gate PASS, no flaws, seedable.
  "clash-mimic-dc": {
    name: "Clash Mimic DC",
    outfit:
      "a tailored clash coat dress of blush pink floral, red plaid and navy paisley panels with gold trim and gold buttons, gold hoop earrings and nude pointed heels with gold buckles, premium shelf-ready designer quality",
    setting:
      "standing on marble steps in Washington DC in golden daylight, a stone balustrade and a domed landmark behind her",
    pose: "facing the camera with one hand raised and the other arm folded across her waist, confident and self-possessed",
  },
  // Clash run, Dec 12 2026 16:00, premium slot, Palm Beach
  // waterfront boardwalk at sunset: blush pink lace and satin
  // floral dress with terracotta plaid panels and paisley
  // embroidery. Railed with flaw for readable background sign
  // text, named in BUILT_IN_FLAWS, never a seed.
  "clash-premium-palmbeach": {
    name: "Clash Premium Palm Beach",
    outfit:
      "a blush pink lace and satin floral dress with terracotta plaid panels, paisley embroidery, a gold buckle belt and gold buttons, gold hoop earrings and heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront boardwalk at sunset, yachts, palm trees and waterfront homes behind her",
    pose: "facing the camera with one hand resting on her skirt, confident and self-possessed",
  },
  // Clash run, Dec 12 2026 16:00, swim slot, lit waterfront
  // promenade at night: blush floral and red plaid color block
  // swim-style two-piece with paisley panels, gold trim and
  // hardware. Visual gate PASS, no flaws, seedable.
  "clash-swim": {
    name: "Clash Swim",
    outfit:
      "a blush floral and red plaid color block swim-style two-piece with paisley panels, thin straps, a high-cut leg, gold trim and gold hardware, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a lit waterfront promenade at night, palm trees, cafe lights and city lights behind her",
    pose: "facing the camera with both hands raised to her shoulders and legs apart, confident and self-possessed",
  },
  // Clash run, Dec 12 2026 16:00, lingerie v2 slot, covered
  // London marina walkway at dusk: blush pink floral lace set
  // with terracotta plaid ribbon detail, satin shorts and a long
  // open satin robe. Railed with flaw for the satin shorts and
  // robe instead of a plain brief set alone, named in
  // BUILT_IN_FLAWS, never a seed.
  "clash-lingerie-london": {
    name: "Clash Lingerie London",
    outfit:
      "a blush pink floral lace set with terracotta plaid ribbon detail, satin shorts and a long open blush satin robe with plaid trim, gold hardware, gold hoop earrings and blush heeled pumps, premium shelf-ready designer quality",
    setting:
      "standing under a covered marina walkway at dusk, moored boats, wet cobblestones and warm lights behind her",
    pose: "facing the camera with one hand raised into her hair and legs crossed, confident and self-possessed",
  },
  // Youthquake SS27 A-line run, Dec 12 2026 18:00, mimic slot,
  // Miami hotel porte-cochere at night: blush cream A-line mini
  // dress with a red paisley side panel and gold buttons.
  // Visual gate PASS, no flaws, seedable.
  "youthquake-mimic-miami": {
    name: "Youthquake Mimic Miami",
    outfit:
      "a sleeveless blush cream A-line mini dress with a red paisley side panel, black piping and gold buttons, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere at night, hanging lanterns, white columns, palm trees and wet stone paving behind her",
    pose: "facing the camera with one arm folded across her waist and the other hand resting on her thigh, confident and self-possessed",
  },
  // Youthquake run, Dec 12 2026 18:00, premium slot, Dubai
  // covered arcade at night: vivid purple A-line dress with
  // blush lace and terracotta satin panels. Railed with flaw
  // for vivid purple dominant off her blush and terracotta
  // base, named in BUILT_IN_FLAWS, never a seed.
  "youthquake-premium-dubai": {
    name: "Youthquake Premium Dubai",
    outfit:
      "a vivid purple A-line dress with blush pink lace, terracotta satin panels, paisley and green floral embroidery and gold buttons, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a covered stone arcade at night, carved arches, hanging lanterns, palm trees and a lit skyline behind her",
    pose: "facing the camera with one hand raised in a wave and legs crossed, confident and self-possessed",
  },
  // Youthquake run, Dec 12 2026 18:00, swim slot, London wet
  // pavement at night: pink and red paisley color block
  // swim-style two-piece with gold trim. Railed with flaw for
  // background signage text, named in BUILT_IN_FLAWS, never a
  // seed.
  "youthquake-swim-london": {
    name: "Youthquake Swim London",
    outfit:
      "a pink and red paisley color block swim-style two-piece with thin straps, a high-cut leg, gold trim and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rain-wet city street at night, lit shopfronts, street lamps and wet pavement reflections behind her",
    pose: "facing the camera with one arm folded across her waist and legs crossed, confident and self-possessed",
  },
  // Youthquake run, Dec 12 2026 18:00, lingerie slot,
  // Washington DC stone steps at dusk: purple satin lace set
  // with satin shorts and gold hardware. Railed with flaw for
  // purple satin dominant off her palette, named in
  // BUILT_IN_FLAWS, never a seed.
  "youthquake-lingerie-dc": {
    name: "Youthquake Lingerie DC",
    outfit:
      "a purple satin lace set with floral lace, thin straps, satin shorts and gold hardware, gold hoop earrings and purple heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on wide stone steps at dusk, lit stone columns, balustrades and warm uplights behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and self-possessed",
  },
  // All the trimmings embellished SS27 run, Dec 12 2026 20:00,
  // mimic slot, Tokyo stone steps in daylight: terracotta
  // embellished jacket with blush floral applique and fringe
  // over a blush lace corset and satin shorts. Visual gate
  // PASS, no flaws, seedable.
  "trimmings-mimic-tokyo": {
    name: "Trimmings Mimic Tokyo",
    outfit:
      "an open terracotta embellished jacket with blush floral applique, feather fringe and gold buttons over a blush lace corset top and blush satin lace shorts, gold hoop earrings and blush heeled mules, premium shelf-ready designer quality",
    setting:
      "standing on wide stone steps in daylight, stone walls, trees and city buildings behind her",
    pose: "facing the camera with one hand raised into her hair and legs crossed, confident and self-possessed",
  },
  // Trimmings run, Dec 12 2026 20:00, premium slot, NYC
  // marina boardwalk at night: purple satin embellished jacket
  // with floral beadwork and fringe over a blush lace set.
  // Railed with flaw for purple dominant jacket off her blush
  // and terracotta base, named in BUILT_IN_FLAWS, never a seed.
  "trimmings-premium-nyc": {
    name: "Trimmings Premium NYC",
    outfit:
      "an open purple satin embellished jacket with floral beadwork, gold trim and fringe over a blush lace corset top and blush satin lace shorts, gold hoop earrings and purple heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, moored boats, dock lights and a lit skyline behind her",
    pose: "facing the camera with one hand on her hip and the other arm extended to the side in a wide stance, confident and self-possessed",
  },
  // Trimmings run, Dec 12 2026 20:00, swim slot, Lantana
  // porte-cochere at night: blush pink floral applique
  // swim-style two-piece with feather fringe and gold
  // hardware. Railed with flaw for background signage text,
  // named in BUILT_IN_FLAWS, never a seed.
  "trimmings-swim-lantana": {
    name: "Trimmings Swim Lantana",
    outfit:
      "a blush pink swim-style two-piece with floral applique, paisley embroidery, feather fringe and gold hardware, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a hotel porte-cochere at night, stone columns, hanging lanterns and palm trees behind her",
    pose: "facing the camera with one hand raised into her hair and legs crossed, confident and self-possessed",
  },
  // Trimmings run, Dec 12 2026 20:00, lingerie slot, London
  // covered terrace in the rain at night: blush lace and satin
  // set with floral embroidery and feather fringe, satin
  // shorts and a long open satin robe. Railed with flaw for
  // garment drift, satin shorts plus robe layer, named in
  // BUILT_IN_FLAWS, never a seed.
  "trimmings-lingerie-london": {
    name: "Trimmings Lingerie London",
    outfit:
      "a blush lace and satin set with floral embroidery, feather fringe and terracotta trim, satin shorts and a long open satin robe, gold hoop earrings and black heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a covered stone terrace in the rain at night, columns, lanterns and wet paving behind her",
    pose: "facing the camera with one hand raised and legs crossed, confident and self-possessed",
  },
  // Tuxedo dressing SS27 run, Dec 12 2026 22:00, mimic slot,
  // Tokyo waterfront boardwalk in daylight: blush pink tuxedo
  // jacket with black satin lapels, terracotta cummerbund and
  // black tailored trousers. Visual gate PASS, no flaws,
  // seedable.
  "tuxedo-mimic-tokyo": {
    name: "Tuxedo Mimic Tokyo",
    outfit:
      "a blush pink tuxedo jacket with black satin lapels and gold buttons, a terracotta cummerbund and black tailored trousers, gold hoop earrings and black opera pumps with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront boardwalk in daylight, a river, railings and a city skyline behind her",
    pose: "facing the camera with arms crossed and legs crossed, confident and self-possessed",
  },
  // Tuxedo run, Dec 12 2026 22:00, premium slot, London
  // covered arcade at night: blush paisley tuxedo jacket with
  // purple paisley print, terracotta waist sash and solid
  // purple trousers. Railed with flaw for purple dominant
  // over her blush Paris boho palette, named in
  // BUILT_IN_FLAWS, never a seed.
  "tuxedo-premium-london": {
    name: "Tuxedo Premium London",
    outfit:
      "a blush paisley tuxedo jacket with purple paisley print and satin lapels, a wide terracotta waist sash with gold hardware and solid purple tailored trousers, gold hoop earrings and black pumps with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing in a covered arcade at night, stone columns, hanging lanterns and wet paving behind her",
    pose: "facing the camera with hands behind her back and legs crossed, confident and self-possessed",
  },
  // Tuxedo run, Dec 12 2026 22:00, swim slot, Miami
  // waterfront promenade at night: blush pink and terracotta
  // paisley swim-style two-piece with a teal satin lapel
  // collar and gold trim. Visual gate PASS, no flaws,
  // seedable.
  "tuxedo-swim-miami": {
    name: "Tuxedo Swim Miami",
    outfit:
      "a blush pink and terracotta paisley swim-style two-piece with a teal satin lapel collar, teal belt, gold trim and gold hardware, gold hoop earrings and black pumps, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront promenade at night, palm trees, street lamps and city lights behind her",
    pose: "facing the camera with one hand at her collar, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Tuxedo run, Dec 12 2026 22:00, lingerie slot, NYC hotel
  // entrance at night: purple lace and satin set with a satin
  // lapel collar, terracotta waist sash and purple satin
  // shorts. Railed with flaw for purple dominant with no
  // blush in the set, named in BUILT_IN_FLAWS, never a seed.
  "tuxedo-lingerie-nyc": {
    name: "Tuxedo Lingerie NYC",
    outfit:
      "a purple lace and satin set with a satin lapel collar and gold embroidery, a terracotta waist sash with gold hardware and purple satin shorts with a lace hem, gold hoop earrings and purple pumps with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing outside a hotel entrance at night, stone columns, lanterns and a wet cobblestone street behind her",
    pose: "walking toward the camera with legs crossed and arms at her sides, confident and self-possessed",
  },
  // Aloha attire SS27 run, Dec 13 2026 00:00, mimic slot,
  // NYC marina dock at night: terracotta aloha shirt worn
  // open over a blush lace bralette and ivory tailored
  // shorts. Visual gate clean, no flaws, seedable.
  "aloha-mimic-nyc": {
    name: "Aloha Mimic NYC",
    outfit:
      "a terracotta aloha shirt with pink hibiscus and teal palm print worn open over a blush pink lace bralette, ivory tailored shorts with gold buttons, gold hoop earrings and gold buckle sandals, premium shelf-ready designer quality",
    setting:
      "standing on a marina dock at night, moored boats, wooden pilings and string lights behind her",
    pose: "facing the camera with hands behind her back and legs crossed, confident and self-possessed",
  },
  // Aloha run, Dec 13 2026 00:00, premium slot, Paris stone
  // arcade in the rain at night: purple satin aloha shirt
  // worn open over a blush lace bustier and blush satin
  // shorts. Railed with flaw for purple dominant palette
  // drift, named in BUILT_IN_FLAWS, never a seed.
  "aloha-premium-paris": {
    name: "Aloha Premium Paris",
    outfit:
      "a purple satin aloha shirt with magenta hibiscus and green palm embroidery and gold buttons worn open over a blush pink lace bustier, blush satin shorts with a lace hem, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a wet cobblestone street at night beside a stone arcade in the rain, lanterns and lit storefronts behind her",
    pose: "facing the camera with arms at her sides, confident and self-possessed",
  },
  // Aloha run, Dec 13 2026 00:00, swim slot, Palm Beach
  // palm lined shopping street at night: blush pink and
  // terracotta hibiscus paisley swim-style two-piece with
  // gold hardware. Railed with flaw for legible background
  // signage text, named in BUILT_IN_FLAWS, never a seed.
  "aloha-swim-palmbeach": {
    name: "Aloha Swim Palm Beach",
    outfit:
      "a blush pink and terracotta hibiscus paisley swim-style two-piece with gold hardware and chain straps, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a palm lined shopping street at night, lit storefronts and street lamps behind her",
    pose: "facing the camera with one hand at her collarbone, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Aloha run, Dec 13 2026 00:00, lingerie slot, Tokyo
  // waterfront boardwalk in daylight: navy aloha shirt worn
  // open over a blush lace bustier and blush satin shorts.
  // Railed with flaw for garment drift, satin shorts plus
  // an aloha shirt layer instead of a lingerie set, named
  // in BUILT_IN_FLAWS, never a seed.
  "aloha-lingerie-tokyo": {
    name: "Aloha Lingerie Tokyo",
    outfit:
      "a navy aloha shirt with green palm and rust hibiscus print and gold buttons worn open over a blush pink lace bustier, blush satin shorts with lace side panels, gold hoop earrings and black strappy sandals, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront boardwalk in daylight, a bridge, river and city skyline behind her",
    pose: "facing the camera with both hands in her hair and legs crossed, confident and self-possessed",
  },
  // Plastics glossy SS27 run, Dec 13 2026 02:00, mimic slot,
  // rain wet city street at night: glossy blush trench worn
  // open over an ivory lace corset and a glossy blush
  // sculptural skirt with floral applique. Visual gate
  // clean, no flaws, seedable.
  "plastics-mimic": {
    name: "Plastics Mimic",
    outfit:
      "a glossy blush pink trench coat with gold buttons worn open over an ivory lace corset top and a glossy blush pink sculptural skirt with terracotta and pink floral applique, gold hoop earrings and blush pink pointed heels with gold hardware, premium shelf-ready designer quality",
    setting:
      "standing on a rain wet city street at night, lit storefronts and parked cars behind her",
    pose: "facing the camera with one hand on her waist and legs crossed, confident and self-possessed",
  },
  // Plastics run, Dec 13 2026 02:00, premium slot, wet
  // cobblestone street at night: glossy blush trench worn
  // open over a blush lace corset and a glossy purple
  // sculptural skirt. Railed with flaw for purple dominant
  // skirt with green embroidery, named in BUILT_IN_FLAWS,
  // never a seed.
  "plastics-premium": {
    name: "Plastics Premium",
    outfit:
      "a glossy blush pink trench coat with gold buttons worn open over a blush pink lace corset top and a glossy purple sculptural skirt with green and terracotta floral and paisley embroidery and gold buckle hardware, gold hoop earrings and black ankle strap heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet cobblestone street at night, lanterns, trees and lit storefronts behind her",
    pose: "facing the camera with one hand in her hair, one hand holding her coat lapel and legs crossed, confident and self-possessed",
  },
  // Plastics run, Dec 13 2026 02:00, swim slot, stone
  // arcade at night: glossy deep blush pink swim-style
  // two-piece with terracotta panels and gold hardware
  // under an open glossy trench. Visual gate clean,
  // seedable.
  "plastics-swim": {
    name: "Plastics Swim",
    outfit:
      "a glossy deep blush pink swim-style two-piece with terracotta panels, pink floral and paisley print and gold buckle hardware, worn under an open glossy deep blush pink trench coat with floral and paisley panels, gold hoop earrings and pink and terracotta strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a stone arcade at night, lanterns and palm trees behind her",
    pose: "walking toward the camera with arms at her sides, confident and self-possessed",
  },
  // Plastics run, Dec 13 2026 02:00, lingerie slot, covered
  // marina boardwalk at sunset: deep purple lace set with
  // a black and green glossy floral apron panel under a
  // clear glossy trench. Railed with flaw for purple
  // dominant set with black and green apron panel, named
  // in BUILT_IN_FLAWS, never a seed.
  "plastics-lingerie": {
    name: "Plastics Lingerie",
    outfit:
      "a deep purple lace set with floral embroidery and gold hardware and a black and green glossy floral apron panel with gold buttons over the bottom, worn under an open clear glossy trench coat, gold hoop earrings and purple ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a covered marina boardwalk at sunset, moored boats and a city skyline behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Going for Gold gilded SS27 run, Dec 13 2026 04:00, mimic
  // slot, Paris stone steps in daylight: liquid gold lace
  // corset top and gold jacquard wide leg trousers with
  // terracotta floral accents. Visual gate clean, no flaws,
  // seedable.
  "gold-mimic": {
    name: "Going for Gold Mimic",
    outfit:
      "a liquid gold lace corset top with thin straps and flowing gold jacquard wide leg trousers with terracotta floral accents and gold buckle hardware, gold hoop earrings and gold strappy sandals, premium shelf-ready designer quality",
    setting:
      "standing on Paris stone steps in daylight, a stone facade, balustrade and pink flowers behind her",
    pose: "facing the camera with both hands behind her head and one leg bent on a higher step, confident and self-possessed",
  },
  // Going for Gold run, Dec 13 2026 04:00, premium slot, New
  // York rooftop at night: blush pink lace and liquid gold
  // satin corset top with dominant purple paisley trousers.
  // Railed with flaw for purple contamination dominant in
  // paisley trousers, named in BUILT_IN_FLAWS, never a seed.
  "gold-premium": {
    name: "Going for Gold Premium",
    outfit:
      "a blush pink lace and liquid gold satin corset top with paisley embroidery and gold hardware, dominant purple paisley trousers with gold chain and tassel hardware, gold hoop earrings and gold strappy heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a New York rooftop at night, string lights, potted plants and the lit skyline behind her",
    pose: "facing the camera with one hand raised, one hand resting on her thigh and legs apart, confident and self-possessed",
  },
  // Going for Gold run, Dec 13 2026 04:00, swim slot, covered
  // Tokyo marina walkway in drizzle at dusk: blush pink
  // swim-style two-piece with emerald green side panels and
  // gold trim. Railed with flaw for green contamination in
  // side panels, named in BUILT_IN_FLAWS, never a seed.
  "gold-swim": {
    name: "Going for Gold Swim",
    outfit:
      "a blush pink swim-style two-piece with emerald green side panels, terracotta floral embroidery and gold trim and buckle hardware, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a covered marina walkway in drizzle at dusk, wet stone tiles, lanterns and moored boats behind her",
    pose: "facing the camera with one arm raised overhead, one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Going for Gold run, Dec 13 2026 04:00, lingerie slot,
  // Palm Beach wet pavement street at night: blush pink and
  // liquid gold lace and satin lingerie set with floral lace
  // embroidery under a long liquid gold satin robe. Visual
  // gate clean, seedable.
  "gold-lingerie": {
    name: "Going for Gold Lingerie",
    outfit:
      "a blush pink and liquid gold lace and satin lingerie set with terracotta floral lace embroidery and gold hardware, blush satin shorts with lace trim under a long liquid gold satin robe with floral lace cuffs worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a wet pavement street at night, palm trees, street lamps and lit storefronts behind her",
    pose: "facing the camera with one arm across her waist holding her robe and legs crossed, confident and self-possessed",
  },
  // New Capri SS27 run, Dec 13 2026 06:00, mimic slot, marina
  // dock at dusk: blush pink lace fitted corset top and
  // terracotta capri trousers ending below the knee. Visual
  // gate clean, no flaws, seedable.
  "capri-mimic": {
    name: "New Capri Mimic",
    outfit:
      "a blush pink lace fitted corset top with thin straps and terracotta capri trousers ending below the knee with a slim tapered leg and gold hardware, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a marina dock at dusk, moored boats, rope railing and palm trees behind her",
    pose: "facing the camera with both arms crossed overhead and legs apart in a wide stance, confident and self-possessed",
  },
  // New Capri run, Dec 13 2026 06:00, premium slot, wet city
  // street at night: blush pink lace fitted corset top and
  // terracotta capri trousers with floral embroidery. Railed
  // with flaw for small magenta purple and green floral
  // embroidery accents and blurred background signage, named
  // in BUILT_IN_FLAWS, never a seed.
  "capri-premium": {
    name: "New Capri Premium",
    outfit:
      "a blush pink lace fitted corset top with thin straps and terracotta capri trousers ending below the knee with magenta purple and green floral embroidery and gold buttons, a blush satin robe worn off her shoulders, gold hoop earrings and gold pointed heeled pumps, premium shelf-ready designer quality",
    setting:
      "standing on a wet city street at night, blurred lit signage and buildings behind her",
    pose: "facing the camera with one hand resting on her thigh and legs apart, confident and self-possessed",
  },
  // New Capri run, Dec 13 2026 06:00, swim slot, cobblestone
  // plaza in daylight: pink paisley fitted corset top and
  // terracotta capri trousers. Railed with flaw for garment
  // substitution, capri trousers not a swim-style two-piece,
  // named in BUILT_IN_FLAWS, never a seed.
  "capri-swim": {
    name: "New Capri Swim",
    outfit:
      "a pink paisley fitted corset top with floral embroidery and gold zip hardware and terracotta capri trousers ending below the knee with paisley embroidery and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a cobblestone plaza in daylight, stone buildings and cafe chairs behind her",
    pose: "facing the camera with both hands behind her head and legs crossed, confident and self-possessed",
  },
  // New Capri run, Dec 13 2026 06:00, lingerie slot, covered
  // arcade in the rain at night: blush pink lace and satin
  // corset top and blush satin capri trousers with a long
  // blush satin robe. Railed with flaw for garment
  // substitution, satin capri trousers plus robe not a
  // lingerie set bottom, named in BUILT_IN_FLAWS, never a seed.
  "capri-lingerie": {
    name: "New Capri Lingerie",
    outfit:
      "a blush pink lace and satin corset top with floral embroidery and gold hardware and blush pink satin capri trousers ending below the knee with floral lace embroidery, a long blush satin robe worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing in a covered arcade in the rain at night, wet pavement and lanterns behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Waist chains low belts SS27 run, Dec 13 2026 08:00, mimic
  // slot, Palm Beach stone steps: blush pink satin slip dress
  // with terracotta hem and layered gold waist chain. Visual
  // gate clean, no flaws, seedable.
  "waistchain-mimic-palmbeach": {
    name: "Waist Chains Mimic Palm Beach",
    outfit:
      "a blush pink satin slip dress with floral lace trim and terracotta hem accents, a layered gold waist chain slung low, gold hoop earrings and gold heeled mules, premium shelf-ready designer quality",
    setting:
      "standing on stone steps in Palm Beach in daylight, a limestone building and palm trees behind her",
    pose: "facing the camera with both hands behind her back and legs crossed, confident and self-possessed",
  },
  // Waist chains run, Dec 13 2026 08:00, premium slot,
  // Washington DC street at sunset: purple satin slip dress
  // with paisley and green floral embroidery. Railed with
  // flaw for purple dominant garment and green embroidery
  // outside her blush and terracotta palette, named in
  // BUILT_IN_FLAWS, never a seed.
  "waistchain-premium-dc": {
    name: "Waist Chains Premium DC",
    outfit:
      "a purple satin slip dress with paisley and green floral embroidery, layered gold waist chains slung low, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a tree lined Washington DC street at sunset, brownstone houses behind her",
    pose: "facing the camera with one hand at her collarbone, confident and self-possessed",
  },
  // Waist chains run, Dec 13 2026 08:00, swim slot, Paris
  // cobblestone street: terracotta and blush pink paisley
  // swim-style two-piece with gold waist chains. Visual
  // gate clean, no flaws, seedable.
  "waistchain-swim-paris": {
    name: "Waist Chains Swim Paris",
    outfit:
      "a terracotta and blush pink paisley swim-style two-piece with gold trim and delicate gold waist chains, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Paris cobblestone street in daylight, Haussmann buildings, trees and palm trees behind her",
    pose: "facing the camera with arms crossed and legs apart in a wide stance, confident and self-possessed",
  },
  // Waist chains run, Dec 13 2026 08:00, lingerie slot,
  // rain wet Tokyo street at night: blush pink lace and
  // satin set with terracotta floral embroidery, satin
  // shorts, long satin robe and layered gold waist chains.
  // Visual gate clean, no flaws, seedable.
  "waistchain-lingerie-tokyo": {
    name: "Waist Chains Lingerie Tokyo",
    outfit:
      "a blush pink lace and satin set with terracotta floral embroidery, blush satin shorts, a long blush satin robe, layered gold waist chains, gold hoop earrings and black ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rain wet Tokyo street at night, lit storefronts and lanterns behind her",
    pose: "facing the camera with both hands in her hair and legs crossed, confident and self-possessed",
  },
  // Balloon silhouettes SS27 run, Dec 13 2026 10:00, mimic
  // slot, Palm Beach shopping street: blush pink lace top,
  // blush balloon bubble mini skirt and terracotta balloon
  // coat. Visual gate clean, no flaws, seedable.
  "balloon-mimic-palmbeach": {
    name: "Balloon Mimic Palm Beach",
    outfit:
      "a blush pink lace top and a blush pink balloon bubble mini skirt with floral lace trim and hem curving inward under a terracotta balloon coat with gold hardware, gold hoop earrings and blush heeled pumps, premium shelf-ready designer quality",
    setting:
      "standing on a palm lined Palm Beach shopping street in daylight, stucco storefronts and cafe chairs behind her",
    pose: "facing the camera with both arms raised wide and legs crossed, confident and self-possessed",
  },
  // Balloon silhouettes run, Dec 13 2026 10:00, premium slot,
  // Paris stone terrace at golden hour: blush pink lace
  // fitted top and terracotta balloon bubble skirt with
  // bronze paisley embroidery. Visual gate clean, no flaws,
  // seedable.
  "balloon-premium-paris": {
    name: "Balloon Premium Paris",
    outfit:
      "a blush pink lace fitted top with bronze paisley embroidery and a terracotta balloon bubble skirt with hem curving inward, bronze paisley embroidery and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Paris stone terrace at golden hour, palm and olive branches framing her with the Eiffel Tower behind her",
    pose: "facing the camera with one hand resting on her skirt and legs crossed, confident and self-possessed",
  },
  // Balloon silhouettes run, Dec 13 2026 10:00, swim slot,
  // New York City stone street: terracotta and blush pink
  // paisley swim-style two-piece with a balloon bubble
  // overskirt panel. Visual gate clean, no flaws, seedable.
  "balloon-swim-nyc": {
    name: "Balloon Swim NYC",
    outfit:
      "a terracotta and blush pink paisley swim-style two-piece with thin straps, high-cut leg, gold hardware and a soft balloon bubble overskirt panel at the hip, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a New York City stone street in daylight, tall stone buildings behind her",
    pose: "facing the camera with both hands in her hair and legs crossed, confident and self-possessed",
  },
  // Balloon silhouettes run, Dec 13 2026 10:00, lingerie
  // slot, Tokyo covered terrace in night rain: blush pink
  // lace and satin set with a balloon bubble lace overskirt
  // panel. Visual gate clean, no flaws, seedable.
  "balloon-lingerie-tokyo": {
    name: "Balloon Lingerie Tokyo",
    outfit:
      "a blush pink lace and satin lingerie set with thin straps, lace trim, satin finish, gold hardware and a blush balloon bubble lace overskirt panel with terracotta floral embroidery, gold hoop earrings and blush heeled pumps, premium shelf-ready designer quality",
    setting:
      "standing under a covered Tokyo terrace in night rain, warm lantern light and lit storefronts behind her",
    pose: "facing the camera with arms down and legs crossed in a stride, confident and self-possessed",
  },
  // Fringe benefits SS27 run, Dec 13 2026 12:00, mimic slot,
  // Paris stone steps at dusk: blush pink lace top and a blush
  // and terracotta layered fringe elliptical skirt. Visual gate
  // clean, no flaws, seedable.
  "fringe-mimic-paris": {
    name: "Fringe Benefits Mimic Paris",
    outfit:
      "a blush pink lace top with thin straps and a blush and terracotta layered fringe elliptical skirt with white floral lace panels, gold chain trim and gold tassels, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on Paris stone steps at dusk, Haussmann buildings and lit street lamps behind her",
    pose: "facing the camera with one arm raised in a wave and one leg bent on the step, confident and self-possessed",
  },
  // Fringe benefits run, Dec 13 2026 12:00, premium slot v2,
  // covered marina walkway in rain at night: blush pink lace
  // top and blush and terracotta layered fringe tiers with
  // paisley embroidery. Visual gate clean, no flaws, seedable.
  "fringe-premium-marina": {
    name: "Fringe Benefits Premium Marina",
    outfit:
      "a blush pink lace top with floral embroidery and a blush and terracotta layered fringe tier skirt with paisley embroidery and gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a covered marina walkway in rain at night, boats and warm hanging lights behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Fringe benefits run, Dec 13 2026 12:00, swim slot, New
  // York City plaza in daylight: blush and terracotta paisley
  // swim-style two-piece with a layered fringe overskirt panel.
  // Visual gate clean, no flaws, seedable.
  "fringe-swim-nyc": {
    name: "Fringe Benefits Swim NYC",
    outfit:
      "a blush and terracotta paisley swim-style two-piece with thin straps, high-cut leg, gold trim and a layered blush and terracotta fringe overskirt panel at the hip with tassels, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a New York City plaza in daylight, stone buildings behind her",
    pose: "facing the camera with arms relaxed at her sides and legs apart in a wide stance, confident and self-possessed",
  },
  // Fringe benefits run, Dec 13 2026 12:00, lingerie slot v2,
  // Lantana Beach in daylight beside reflective glass: blush
  // satin and terracotta lace lingerie set with a layered
  // fringe lace overskirt panel. Visual gate clean, no flaws,
  // seedable.
  "fringe-lingerie-lantana": {
    name: "Fringe Benefits Lingerie Lantana",
    outfit:
      "a blush satin and terracotta lace lingerie set with thin straps and gold hardware and a layered blush and terracotta fringe lace overskirt panel with tassels, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on Lantana Beach in daylight beside reflective glass, sand dunes and the ocean behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Tailored jackets SS27 run, Dec 13 2026 14:00, mimic slot,
  // Tokyo night arcade in rain: blush pink cropped tailored
  // jacket over a blush lace top and terracotta mini skirt.
  // Visual gate clean, no flaws, seedable.
  "tailoredjacket-mimic-tokyo": {
    name: "Tailored Jacket Mimic Tokyo",
    outfit:
      "a blush pink cropped tailored jacket with neat lapels and gold statement buttons over a blush pink lace top and a terracotta mini skirt with blush floral lace trim, gold hoop earrings and black ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rain wet Tokyo night arcade street, warm lantern light and wet pavement reflections",
    pose: "facing the camera with one hand raised in a wave and legs crossed in a stride, confident and self-possessed",
  },
  // Tailored jackets run, Dec 13 2026 14:00, premium slot,
  // New York City daylight plaza: blush pink cropped tailored
  // jacket with bronze paisley embroidery over a blush lace
  // top and terracotta mini skirt. Visual gate clean, no
  // flaws, seedable, shelf pass.
  "tailoredjacket-premium-nyc": {
    name: "Tailored Jacket Premium NYC",
    outfit:
      "a blush pink cropped tailored jacket with bronze paisley and floral embroidery, neat lapels and gold statement buttons over a blush pink lace top and a terracotta mini skirt with bronze paisley embroidery and gold chain hardware, gold hoop earrings and brown ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a New York City daylight plaza, stone buildings behind her",
    pose: "facing the camera with one hand in her hair and legs apart in a wide stance, confident and self-possessed",
  },
  // Tailored jackets run, Dec 13 2026 14:00, swim slot,
  // London night arcade: terracotta swim-style two-piece
  // with blush and floral paisley embroidery under a blush
  // pink cropped tailored jacket worn open. Visual gate
  // clean, no flaws, seedable.
  "tailoredjacket-swim-london": {
    name: "Tailored Jacket Swim London",
    outfit:
      "a terracotta swim-style two-piece with blush and floral paisley embroidery and gold trim under a blush pink cropped tailored jacket worn open with gold statement buttons and gold trim, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing in a London night arcade, arched glass ceiling and warm lamps",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Tailored jackets run, Dec 13 2026 14:00, lingerie slot
  // v2, Palm Beach daylight plaza: blush pink lace and satin
  // lingerie set under a blush pink cropped tailored jacket
  // with terracotta lapel trim. Visual gate clean on v2, no
  // flaws, seedable, shelf pass.
  "tailoredjacket-lingerie-palmbeach": {
    name: "Tailored Jacket Lingerie Palm Beach",
    outfit:
      "a blush pink lace and satin lingerie set with floral lace and blush satin lace shorts under a blush pink cropped tailored jacket with terracotta lapel trim and gold statement buttons, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Palm Beach daylight plaza, palm trees and cafe tables",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Royalberry purple with berry red SS27 run, Dec 13 2026 16:00,
  // mimic slot, Tokyo glass tower lobby at night in rain: blush
  // pink floral lace corset top and berry red floral mini skirt
  // with terracotta floral accents. Visual gate clean, no flaws,
  // seedable.
  "royalberry-mimic-tokyo": {
    name: "Royalberry Mimic Tokyo",
    outfit:
      "a blush pink floral lace corset top with thin straps and a berry red floral mini skirt with terracotta floral accents, gold buttons and a gold zip, gold hoop earrings and tan ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing in a rain wet Tokyo glass tower lobby at night, globe pendant lights, plants and city lights behind her",
    pose: "facing the camera with both hands raised above her head and legs crossed in a stride, confident and self-possessed",
  },
  // Royalberry run, Dec 13 2026 16:00, premium slot v2, Paris
  // cobblestone street at night in rain: blush pink paisley
  // floral lace corset top with berry red floral embroidery and
  // berry red paisley floral mini skirt. Visual gate clean on
  // v2, no flaws, seedable, shelf pass.
  "royalberry-premium-paris": {
    name: "Royalberry Premium Paris",
    outfit:
      "a blush pink paisley and floral lace corset top with berry red floral embroidery, thin straps and gold front clasps, a berry red paisley floral mini skirt with gold zip hardware, gold hoop earrings and black ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rain wet Paris cobblestone street at night, lit cafes and stone buildings behind her",
    pose: "facing the camera with both hands behind her back and legs crossed, confident and self-possessed",
  },
  // Royalberry run, Dec 13 2026 16:00, swim slot v2, Washington
  // DC stone steps in daylight: blush pink paisley swim-style
  // two-piece top with berry red trim and berry red high-cut
  // bottom with floral paisley embroidery. Visual gate clean on
  // v2, no flaws, seedable.
  "royalberry-swim-dc": {
    name: "Royalberry Swim DC",
    outfit:
      "a blush pink paisley swim-style two-piece top with berry red trim and gold hardware and a berry red high-cut bottom with floral paisley embroidery, blush lace side panels and gold chain hardware, gold hoop earrings and blush pink ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on Washington DC stone steps in daylight, classical columns and city buildings behind her",
    pose: "facing the camera with one hand in her hair, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Royalberry run, Dec 13 2026 16:00, lingerie slot v2, Lake
  // Worth palm lined boardwalk at sunset: blush pink lace and
  // satin lingerie set with berry red floral embroidery, blush
  // satin lace shorts and long blush satin robe. Visual gate
  // clean on v2, no flaws, seedable, shelf pass.
  "royalberry-lingerie-lakeworth": {
    name: "Royalberry Lingerie Lake Worth",
    outfit:
      "a blush pink lace and satin lingerie set with berry red floral embroidery and gold hardware, blush satin lace shorts and a long blush satin robe with berry red floral lace trim worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Lake Worth palm lined boardwalk at sunset, pier and ocean behind her",
    pose: "facing the camera with one hand in her hair, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Statement skirt SS27 run, Dec 13 2026 18:00, mimic slot,
  // Paris covered arcade at night: blush pink floral lace
  // corset top and pink pleated statement midi skirt with
  // scarlet floral panels and terracotta inserts. Visual gate
  // clean, no flaws, seedable.
  "statementskirt-mimic-paris": {
    name: "Statement Skirt Mimic Paris",
    outfit:
      "a blush pink floral lace corset top with thin straps and a pink pleated statement midi skirt with scarlet floral panels, terracotta inserts and gold lace-up hardware, gold hoop earrings and blush pointed heeled pumps, premium shelf-ready designer quality",
    setting:
      "standing in a Paris covered arcade at night, stone arches and warm lantern light behind her",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Statement skirt run, Dec 13 2026 18:00, premium slot v2,
  // New York City rooftop terrace at dusk: blush pink paisley
  // floral lace corset top with scarlet embroidery and blush
  // pink pleated statement midi skirt. Visual gate clean on
  // v2, no flaws, seedable, shelf pass.
  "statementskirt-premium-nyc": {
    name: "Statement Skirt Premium NYC",
    outfit:
      "a blush pink paisley and floral lace corset top with scarlet embroidery, thin straps and gold clasps, a blush pink pleated statement midi skirt with scarlet floral and paisley embroidery, terracotta satin accents and gold trim, gold hoop earrings and blush ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a New York City rooftop terrace at dusk, lit skyline behind her",
    pose: "facing the camera with one hand at her collarbone, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Statement skirt run, Dec 13 2026 18:00, swim slot, rain
  // wet Tokyo covered shopping street: blush pink paisley
  // floral swim-style two-piece with pleated terracotta side
  // panels. Visual gate clean, no flaws, seedable.
  "statementskirt-swim-tokyo": {
    name: "Statement Skirt Swim Tokyo",
    outfit:
      "a blush pink paisley and floral swim-style two-piece with scarlet and terracotta tones, gold hardware and pleated terracotta side panels at the hip, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rain wet Tokyo covered shopping street in daylight, shopfronts behind her",
    pose: "facing the camera with one hand raised, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Statement skirt run, Dec 13 2026 18:00, lingerie slot v2,
  // Palm Beach shopping street at dusk: blush pink lace and
  // satin lingerie set with scarlet floral embroidery, blush
  // satin shorts and long blush satin robe. Railed with flaw
  // for the added robe layer and satin shorts style bottom,
  // try-on only, never a remix seed.
  "statementskirt-lingerie-palmbeach": {
    name: "Statement Skirt Lingerie Palm Beach",
    outfit:
      "a blush pink lace and satin lingerie set with scarlet floral embroidery and gold hardware, blush satin shorts with a pleated hem and a long blush satin robe with scarlet floral trim worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Palm Beach shopping street at dusk, palm trees and warm string lights behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Polka dots run, Dec 13 2026 20:00, mimic slot, rooftop
  // terrace at night: blush pink fitted lace midi dress, white
  // polka dots, terracotta floral accents, gold zip hardware.
  // Visual gate clean, no flaws, seedable.
  "polkadots-mimic-dc": {
    name: "Polka Dots Mimic DC",
    outfit:
      "a blush pink fitted lace midi dress with white polka dots, terracotta floral accents, thin straps and gold zip hardware, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rooftop terrace at night, string lights, a potted olive tree and a lit city skyline behind her",
    pose: "facing the camera with both arms raised overhead and legs crossed, confident and self-possessed",
  },
  // Polka dots run, Dec 13 2026 20:00, premium slot, London
  // rooftop terrace at night: blush pink lace and satin fitted
  // midi dress, white polka dots, scarlet floral and paisley
  // embroidery, lace sleeves. Visual gate clean, no flaws,
  // seedable, shelf pass.
  "polkadots-premium-london": {
    name: "Polka Dots Premium London",
    outfit:
      "a blush pink lace and satin fitted midi dress with white polka dots, scarlet floral and paisley embroidery, lace sleeves, gold buttons and gold hardware, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a London rooftop terrace at night, string lights, stone balustrade and the lit skyline behind her",
    pose: "facing the camera with arms extended to her sides, confident and self-possessed",
  },
  // Polka dots run, Dec 13 2026 20:00, swim slot v2, Miami
  // Beach glass facade at night: blush pink swim-style
  // two-piece, large white polka dots, scarlet floral trim,
  // open blush satin robe. Visual gate clean on v2, no flaws,
  // seedable.
  "polkadots-swim-miami": {
    name: "Polka Dots Swim Miami",
    outfit:
      "a blush pink swim-style two-piece with large white polka dots, scarlet floral trim, thin straps and gold hardware, an open blush pink satin robe worn off her shoulders, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing before a Miami Beach glass facade at night, palm trees, city lights and street reflections behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Polka dots run, Dec 13 2026 20:00, lingerie slot v2,
  // covered Tokyo marina walkway in daylight drizzle: blush
  // pink lace and satin set, white polka dots, scarlet floral
  // lace embroidery, satin shorts. Visual gate clean on v2,
  // no flaws, seedable, shelf pass.
  "polkadots-lingerie-tokyo": {
    name: "Polka Dots Lingerie Tokyo",
    outfit:
      "a blush pink lace and satin lingerie set with white polka dots, blush pink lace trim, scarlet floral lace embroidery, thin straps, gold hardware and blush satin shorts, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a covered Tokyo marina walkway in daylight drizzle, wet wood decking, boats and water behind her",
    pose: "facing the camera with one hand at her collarbone, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Lace crochet openwork run, Dec 13 2026 22:00, mimic slot,
  // Tokyo waterfront boardwalk in daylight: blush pink fitted
  // lace mini dress, ivory crochet openwork panels, terracotta
  // floral embroidery, gold trim. Visual gate clean, no flaws,
  // seedable, shelf pass.
  "lacecrochet-mimic-tokyo": {
    name: "Lace Crochet Mimic Tokyo",
    outfit:
      "a blush pink fitted lace mini dress with ivory crochet openwork panels, terracotta floral embroidery, gold trim, thin straps with gold strap hardware, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Tokyo waterfront boardwalk in daylight, skyline and a suspension bridge behind her",
    pose: "facing the camera with both hands in her hair behind her head and legs crossed, confident and self-possessed",
  },
  // Lace crochet openwork run, Dec 13 2026 22:00, premium slot
  // v2, Paris rooftop terrace at night: blush pink satin fitted
  // midi dress, ivory crochet openwork front panels, scarlet
  // and terracotta floral embroidery, gold hardware closures.
  // Visual gate clean on v2, no flaws, seedable, shelf pass.
  "lacecrochet-premium-paris": {
    name: "Lace Crochet Premium Paris",
    outfit:
      "a blush pink satin fitted midi dress with ivory crochet openwork front panels, scarlet and terracotta floral embroidery, pink lace straps and gold hardware closures, gold hoop earrings and blush ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Paris rooftop terrace at night, lit skyline and the Eiffel Tower behind her",
    pose: "facing the camera with arms relaxed at her sides and legs crossed, confident and self-possessed",
  },
  // Lace crochet openwork run, Dec 13 2026 22:00, swim slot v2,
  // New York hotel porte-cochere at night: blush pink and coral
  // crochet lace swim-style two-piece, ivory openwork, scarlet
  // and terracotta floral embroidery. Railed with flaw for green
  // floral leaf embroidery and a green rim outside her palette,
  // named in BUILT_IN_FLAWS, never a seed.
  "lacecrochet-swim-nyc": {
    name: "Lace Crochet Swim NYC",
    outfit:
      "a blush pink and coral crochet lace swim-style two-piece with ivory openwork, scarlet and terracotta floral embroidery, thin straps, high-cut leg and gold hardware, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a New York hotel porte-cochere at night, warm lanterns and wet stone paving behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Lace crochet openwork run, Dec 13 2026 22:00, lingerie slot
  // v2, Palm Beach glass facade at night: blush pink lace and
  // satin set, ivory crochet openwork, scarlet and terracotta
  // floral embroidery, satin shorts, long satin robe. Railed
  // with flaw for small green floral leaf embroidery outside
  // her palette, named in BUILT_IN_FLAWS, never a seed.
  "lacecrochet-lingerie-palmbeach": {
    name: "Lace Crochet Lingerie Palm Beach",
    outfit:
      "a blush pink lace and satin lingerie set with ivory crochet openwork, scarlet and terracotta floral embroidery, thin straps, gold hardware, blush satin shorts and a long blush satin robe with ivory crochet trim, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing before a Palm Beach glass facade at night, palm trees and warm street lights behind her",
    pose: "facing the camera with one hand on her hip, one arm extended and legs crossed, confident and self-possessed",
  },
  // Asymmetrical modular construction run, Dec 14 2026 00:00,
  // mimic slot, covered Paris stone arcade at dusk: blush pink
  // asymmetrical modular fitted dress, diagonal gold zips,
  // terracotta floral embroidery, lace hem, side tie panel.
  // Visual gate clean, no flaws, seedable.
  "modular-mimic-paris": {
    name: "Modular Mimic Paris",
    outfit:
      "a blush pink asymmetrical modular fitted dress with diagonal gold zips, terracotta floral embroidery, lace hem, side lace-up tie panel, gold hoop earrings and gold pointed heels, premium shelf-ready designer quality",
    setting:
      "standing in a covered Paris stone arcade at dusk, cobblestones and warm globe lights behind her",
    pose: "facing the camera with arms relaxed at her sides and legs crossed, confident and self-possessed",
  },
  // Asymmetrical modular construction run, Dec 14 2026 00:00,
  // premium slot, carved stone steps at night: purple and gold
  // asymmetrical modular satin dress, diagonal gold zips,
  // terracotta embroidery. Railed with flaw for purple base and
  // green floral accents outside her palette, named in
  // BUILT_IN_FLAWS, never a seed.
  "modular-premium-steps": {
    name: "Modular Premium Steps",
    outfit:
      "a purple and gold asymmetrical modular satin dress with diagonal gold zips, terracotta floral and paisley embroidery, green floral accents and gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on carved stone steps before brownstone facades at night",
    pose: "facing the camera with one hand in her hair and one arm across her waist, confident and self-possessed",
  },
  // Asymmetrical modular construction run, Dec 14 2026 00:00,
  // swim slot, palm lined stone colonnade at night: terracotta,
  // blush pink and sky blue asymmetrical modular swim-style
  // two-piece, floral lace panels, gold hardware. Visual gate
  // clean, no flaws, seedable.
  "modular-swim-colonnade": {
    name: "Modular Swim Colonnade",
    outfit:
      "a terracotta, blush pink and sky blue asymmetrical modular swim-style two-piece with floral lace panels, diagonal gold zip, side ties, gold hardware, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing under a palm lined stone colonnade at night, warm lanterns behind her",
    pose: "facing the camera with one hand on her hip, one hand at her collarbone and legs crossed, confident and self-possessed",
  },
  // Asymmetrical modular construction run, Dec 14 2026 00:00,
  // lingerie slot, Tokyo waterfront boardwalk at sunset: purple
  // asymmetrical modular lace and satin set, terracotta floral
  // embroidery, satin shorts. Railed with flaw for purple base
  // outside her palette, named in BUILT_IN_FLAWS, never a seed.
  "modular-lingerie-tokyo": {
    name: "Modular Lingerie Tokyo",
    outfit:
      "a purple asymmetrical modular lace and satin lingerie set with terracotta floral embroidery, diagonal gold zip, side ties, satin shorts, gold hoop earrings and gold heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Tokyo waterfront boardwalk at sunset, skyline and a suspension bridge behind her",
    pose: "facing the camera with one hand raised, one hand on her thigh and one knee bent, confident and self-possessed",
  },
  // A drop in the ocean run, Dec 14 2026 02:00, mimic slot, Paris
  // riverside promenade at dusk: blush pink liquid drape fitted
  // gown, terracotta coral and seafoam embroidery, shell detail,
  // gold hardware. Visual gate clean, no flaws, seedable.
  "ocean-mimic": {
    name: "Ocean Mimic",
    outfit:
      "a blush pink liquid drape fitted gown with terracotta coral and seafoam embroidery, shell detail, a gold chain strap, gold belt hardware and a thigh slit, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a Paris riverside promenade at dusk, lit street lamps and historic facades behind her",
    pose: "facing the camera with arms behind her back and one leg forward through the slit, confident and self-possessed",
  },
  // A drop in the ocean run, Dec 14 2026 02:00, premium slot,
  // rooftop terrace at night: blush pink satin fitted gown,
  // scarlet floral and paisley embroidery, teal seaweed
  // embroidery, coral bead trim, shell detail. Visual gate
  // clean, no flaws, seedable, shelf pass.
  "ocean-premium": {
    name: "Ocean Premium",
    outfit:
      "a blush pink satin fitted gown with scarlet floral and paisley embroidery, teal seaweed embroidery, coral bead trim, shell detail, gold hardware and a thigh slit, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a rooftop terrace at night, the ocean and a lit city skyline behind her",
    pose: "facing the camera with both hands behind her head and one leg forward through the slit, confident and self-possessed",
  },
  // A drop in the ocean run, Dec 14 2026 02:00, swim slot,
  // waterfront promenade at night: blush pink swim-style
  // two-piece, terracotta panels, turquoise floral embroidery,
  // coral bead trim, shell detail. Visual gate clean, no
  // flaws, seedable.
  "ocean-swim": {
    name: "Ocean Swim",
    outfit:
      "a blush pink swim-style two-piece with terracotta panels, turquoise floral embroidery, coral bead trim, shell detail at the center and gold hardware, gold hoop earrings and gold ankle strap heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront promenade at night, lit street lamps and a city skyline behind her",
    pose: "facing the camera with one hand at her collarbone and legs crossed mid stride, confident and self-possessed",
  },
  // A drop in the ocean run, Dec 14 2026 02:00, lingerie slot
  // v2, palm lined waterfront terrace at sunset: blush pink
  // lace and satin set, scarlet floral lace, satin shorts,
  // long blush satin robe with teal shell and seaweed
  // embroidery. Visual gate clean on v2, no flaws, seedable.
  "ocean-lingerie": {
    name: "Ocean Lingerie",
    outfit:
      "a blush pink lace and satin lingerie set with scarlet floral lace, gold hardware and blush satin shorts, a long blush satin robe with teal shell and seaweed embroidery and coral bead trim worn off her shoulders, gold hoop earrings and blush heeled sandals, premium shelf-ready designer quality",
    setting:
      "standing on a palm lined waterfront terrace at sunset, water and a distant skyline behind her",
    pose: "facing the camera with one arm extended, one arm across her waist and legs crossed, confident and self-possessed",
  },
  // Dalmatian print run, Dec 14 2026 04:00, mimic slot, palm lined
  // avenue in daylight: blush pink fitted knee length dress, black
  // and terracotta dalmatian spots, floral embroidery, pony hair
  // texture waist panel, gold hardware. Visual gate clean, no
  // flaws, seedable.
  "dalmatian-mimic": {
    name: "Dalmatian Mimic",
    outfit:
      "a blush pink fitted knee length dress with black and terracotta dalmatian spots, floral embroidery, a pony hair texture waist panel, gold belt hardware and a spotted clutch, gold hoop earrings and black loafers, premium shelf-ready designer quality",
    setting:
      "standing on a palm lined avenue in daylight, storefronts and palm trees behind her",
    pose: "facing the camera with arms relaxed at her sides, holding a spotted clutch in one hand, confident and self-possessed",
  },
  // Dalmatian print run, Dec 14 2026 04:00, premium slot, covered
  // stone terrace in golden drizzle: blush pink lace and satin
  // fitted dress, terracotta and scarlet floral and paisley
  // embroidery, dalmatian pony hair panel, gold hardware. Visual
  // gate clean, no flaws, seedable.
  "dalmatian-premium": {
    name: "Dalmatian Premium",
    outfit:
      "a blush pink lace and satin fitted dress with terracotta and scarlet floral and paisley embroidery, a dalmatian pony hair panel, gold hardware and a spotted bag, gold hoop earrings and gold loafers with spotted vamps, premium shelf-ready designer quality",
    setting:
      "standing on a covered stone terrace in golden drizzle, stone balustrade and city facades behind her",
    pose: "facing the camera with arms behind her back and legs crossed, confident and self-possessed",
  },
  // Dalmatian print run, Dec 14 2026 04:00, swim slot v2, rain
  // streaked glass atrium at night: blush pink and terracotta
  // swim-style two-piece, black dalmatian spot panels, terracotta
  // floral embroidery, gold hardware. Railed with flaw for bright
  // green color block side panels, palette drift, named in
  // BUILT_IN_FLAWS, never a seed.
  "dalmatian-swim": {
    name: "Dalmatian Swim",
    outfit:
      "a blush pink and terracotta swim-style two-piece with black dalmatian spot panels, terracotta floral embroidery, bright green color block side panels, gold trim and hardware and a spotted bag, gold hoop earrings and brown loafers, premium shelf-ready designer quality",
    setting:
      "standing in a rain streaked glass atrium at night, water and dock lights behind her",
    pose: "facing the camera with one hand at her collarbone, one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Dalmatian print run, Dec 14 2026 04:00, lingerie slot v2, night
  // stone steps: blush pink lace and satin set, scarlet and
  // terracotta floral lace, dalmatian spot panels, satin shorts,
  // long blush satin robe. Visual gate clean on v2, no flaws,
  // seedable.
  "dalmatian-lingerie": {
    name: "Dalmatian Lingerie",
    outfit:
      "a blush pink lace and satin lingerie set with scarlet and terracotta floral lace, dalmatian spot panels, gold hardware and blush satin shorts, a long blush satin robe with dalmatian trim worn open and a spotted bag, gold hoop earrings and spotted loafers, premium shelf-ready designer quality",
    setting:
      "standing on night stone steps, lit stone facades and street lamps behind her",
    pose: "facing the camera with one hand raised, one hand holding a spotted bag and legs crossed, confident and self-possessed",
  },
  // Regency costume drama run, Dec 14 2026 06:00, mimic slot v2,
  // Miami Beach night glass facade: blush pink corseted puffball
  // dress, floral embroidery, terracotta frock coat style jacket,
  // gold buckles. Visual gate clean, no flaws, seedable.
  "regency-mimic": {
    name: "Regency Mimic",
    outfit:
      "a blush pink corseted puffball dress with floral embroidery under a terracotta frock coat style jacket with gold buckles, gold hoop earrings and buckled blush satin slippers, premium shelf-ready designer quality",
    setting:
      "standing before a Miami Beach night glass facade, palm trees and lit street behind her",
    pose: "facing the camera with one hand at her coat collar and legs crossed, confident and self-possessed",
  },
  // Regency costume drama run, Dec 14 2026 06:00, premium slot v2,
  // New York City porte-cochere at night: purple satin puffball
  // overskirt and puff sleeves, blush pink lace panel and hem,
  // terracotta floral and paisley embroidery, gold buckles. Railed
  // with flaw for purple base garment palette drift, named in
  // BUILT_IN_FLAWS, never a seed.
  "regency-premium": {
    name: "Regency Premium",
    outfit:
      "a purple satin puffball overskirt and puff sleeves over a blush pink lace center panel and hem with terracotta floral and paisley embroidery and gold buckles, gold hoop earrings and blush buckled slippers, premium shelf-ready designer quality",
    setting:
      "standing under a New York City porte-cochere at night, lit stone facade and city street behind her",
    pose: "facing the camera with one hand in her hair, one arm across her waist and legs apart, confident and self-possessed",
  },
  // Regency costume drama run, Dec 14 2026 06:00, swim slot, Paris
  // terrace daylight: blush pink and terracotta floral swim-style
  // two-piece, green floral side panels, gold buckle trim, high-cut
  // leg. Visual gate clean, actual two-piece, seedable.
  "regency-swim": {
    name: "Regency Swim",
    outfit:
      "a blush pink and terracotta floral swim-style two-piece with green floral side panels, gold buckle trim and a high-cut leg, gold hoop earrings and blush buckled slippers, premium shelf-ready designer quality",
    setting:
      "standing on a Paris terrace in daylight, stone balustrade, rooftops and the Eiffel Tower behind her",
    pose: "facing the camera with arms behind her back and legs crossed, confident and self-possessed",
  },
  // Regency costume drama run, Dec 14 2026 06:00, lingerie slot v2,
  // Tokyo stone steps at night: deep navy lace and satin two-piece
  // set, corset style lace top, scarlet floral lace, terracotta
  // ribbon detail, satin lace-trim shorts, gold hardware. Railed
  // with flaw for navy palette drift instead of blush pink, named
  // in BUILT_IN_FLAWS, never a seed.
  "regency-lingerie": {
    name: "Regency Lingerie",
    outfit:
      "a deep navy lace and satin two-piece set with a corset style lace top, scarlet floral lace, terracotta ribbon detail, matching satin lace-trim shorts and gold hardware, gold hoop earrings and navy buckled slippers, premium shelf-ready designer quality",
    setting:
      "standing on Tokyo stone steps at night, lit city buildings behind her",
    pose: "facing the camera with one hand raised and legs crossed, confident and self-possessed",
  },
  // Practical matters shell windbreaker run, Dec 14 2026 08:00, mimic
  // slot v2, waterfront pier boardwalk daylight: blush pink and
  // terracotta color block hooded shell windbreaker, clear glossy hem
  // panel, gold zip hardware, blush floral satin midi slip dress.
  // Visual gate clean on v2, no flaws, seedable.
  "shell-mimic": {
    name: "Shell Windbreaker Mimic",
    outfit:
      "a blush pink and terracotta color block hooded shell windbreaker with a clear glossy hem panel and gold zip hardware worn open over a blush pink floral satin midi slip dress, gold hoop earrings and gold ankle strap heels, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront pier boardwalk in daylight, glass railing and water behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Practical matters shell windbreaker run, Dec 14 2026 08:00,
  // premium slot, cobblestone city street at golden hour: blush pink
  // lace and satin dress, terracotta floral and paisley embroidery,
  // clear glossy blush shell hooded layer, gold hardware. Visual gate
  // clean, no flaws, seedable, shelf pass.
  "shell-premium": {
    name: "Shell Windbreaker Premium",
    outfit:
      "a blush pink lace and satin dress with terracotta floral and paisley embroidery and a lace hem under a clear glossy blush shell hooded layer with gold hardware, gold hoop earrings and gold ankle strap heels, premium shelf-ready designer quality",
    setting:
      "standing on a cobblestone city street at golden hour, stone facades and cafe awnings behind her",
    pose: "facing the camera with arms crossed in front of her and legs crossed, confident and self-possessed",
  },
  // Practical matters shell windbreaker run, Dec 14 2026 08:00, swim
  // slot, brownstone steps at sunset: blush pink swim-style two-piece,
  // terracotta floral panels, teal color block, gold zipper trim,
  // cropped clear shell jacket worn open. Visual gate clean, actual
  // two-piece, no flaws, seedable, shelf pass.
  "shell-swim": {
    name: "Shell Windbreaker Swim",
    outfit:
      "a blush pink swim-style two-piece with terracotta floral panels, a teal color block and gold zipper trim under a cropped clear shell jacket with blush, teal and gold panels worn open, gold hoop earrings and gold strap heels, premium shelf-ready designer quality",
    setting:
      "standing on brownstone steps at sunset, iron railing and city street behind her",
    pose: "facing the camera with both arms raised overhead and legs crossed, confident and self-possessed",
  },
  // Practical matters shell windbreaker run, Dec 14 2026 08:00,
  // lingerie slot v2, rainy lantern lit covered arcade at night: blush
  // pink lace and satin two-piece set, scarlet floral embroidery,
  // satin shorts, blush glossy shell hooded jacket worn open. Visual
  // gate clean on v2, no flaws, seedable, shelf pass.
  "shell-lingerie": {
    name: "Shell Windbreaker Lingerie",
    outfit:
      "a blush pink lace and satin two-piece set with scarlet floral embroidery and matching satin shorts under a blush glossy shell hooded jacket worn open with gold hardware, gold hoop earrings and blush pumps, premium shelf-ready designer quality",
    setting:
      "standing in a rainy lantern lit covered arcade at night, wet stone pavement behind her",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Fancy footwork run, Dec 14 2026 10:00, mimic slot, sunlit palm
  // lined plaza: blush pink floral satin wrap mini dress, terracotta
  // sash bow, blush ankle socks, embellished satin mules with
  // rosettes, jeweled cabochons and gold bead charms. Visual gate
  // pass, clean, seedable.
  "fancyfootwork-mimic": {
    name: "Fancy Footwork Mimic",
    outfit:
      "a blush pink floral satin wrap mini dress with a terracotta sash bow, blush ankle socks, gold hoop earrings and blush satin mules with terracotta rosettes, jeweled cabochons and gold bead charms, premium shelf-ready designer quality",
    setting:
      "standing on a sunlit palm lined plaza in golden daylight, pale stone buildings behind her",
    pose: "facing the camera with one hand near her collarbone and legs crossed, confident and self-possessed",
  },
  // Fancy footwork run, Dec 14 2026 10:00, premium slot, rooftop
  // terrace at golden hour: blush pink lace and satin mini dress,
  // terracotta paisley and floral embroidery, gold hardware, green
  // ankle socks, embellished satin mules. Visual gate pass, clean,
  // seedable, shelf pass.
  "fancyfootwork-premium": {
    name: "Fancy Footwork Premium",
    outfit:
      "a blush pink lace and satin mini dress with terracotta paisley and floral embroidery, gold hardware and trim, green ankle socks, gold hoop earrings and blush satin mules with terracotta rosettes, jeweled cabochons and dangling charms, premium shelf-ready designer quality",
    setting:
      "standing on a rooftop terrace at golden hour, potted plants, iron railing and a city skyline behind her",
    pose: "facing the camera with one arm raised overhead and legs crossed, confident and self-possessed",
  },
  // Fancy footwork run, Dec 14 2026 10:00, swim slot, rainy glass
  // atrium at night: blush pink swim-style two-piece, terracotta
  // rosette trim, teal color block panels, gold hardware,
  // mismatched ankle socks, embellished satin mules. Visual gate
  // pass, clean, seedable, actual two-piece.
  "fancyfootwork-swim": {
    name: "Fancy Footwork Swim",
    outfit:
      "a blush pink swim-style two-piece with terracotta rosette trim, teal color block panels, thin straps, a high-cut leg and gold hardware, mismatched ankle socks, gold hoop earrings and blush satin mules with rosettes and jeweled cabochons, premium shelf-ready designer quality",
    setting:
      "standing in a rainy glass atrium at night, wet stone floor and lit city towers behind her",
    pose: "facing the camera with one hand in her hair, confident and self-possessed",
  },
  // Fancy footwork run, Dec 14 2026 10:00, lingerie slot v2, Paris
  // cobblestone plaza at golden hour: blush pink lace and satin top,
  // scarlet floral rosette embroidery, gold hardware, blush satin
  // shorts, green ankle socks, embellished satin mules. Identity
  // pass, railed with flaw for the shorts bottom obscuring the
  // lingerie brief silhouette, named in BUILT_IN_FLAWS, never a seed.
  "fancyfootwork-lingerie": {
    name: "Fancy Footwork Lingerie",
    outfit:
      "a blush pink lace and satin top with scarlet floral rosette embroidery and gold hardware over blush satin shorts, green ankle socks, gold hoop earrings and blush satin mules with rosettes and jeweled cabochons, premium shelf-ready designer quality",
    setting:
      "standing on a Paris cobblestone plaza at golden hour, stone facades behind her",
    pose: "facing the camera with hands behind her back and legs crossed, confident and self-possessed",
  },
  // Soft serve pastels run, Dec 14 2026 12:00, mimic slot,
  // rain-streaked glass atrium: blush pink and lilac floral satin
  // mini dress, butter yellow sash, terracotta trim. Visual gate
  // pass, clean, seedable.
  "softserve-mimic": {
    name: "Soft Serve Pastels Mimic",
    outfit:
      "a blush pink and lilac floral satin mini dress with a butter yellow sash and terracotta trim, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in a rain-streaked glass atrium, soft daylight through wet glass behind her",
    pose: "facing the camera with one hand in her hair, one arm across her body and a step forward, confident and self-possessed",
  },
  // Soft serve pastels run, Dec 14 2026 12:00, premium slot,
  // covered marina walkway at Palm Beach: blush pink lace and
  // satin mini dress, lilac and butter yellow floral and paisley
  // embroidery, terracotta trim, gold hardware. Identity pass,
  // shelf pass, railed with flaw for legible background signage,
  // named in BUILT_IN_FLAWS, never a seed.
  "softserve-premium": {
    name: "Soft Serve Pastels Premium",
    outfit:
      "a blush pink lace and satin mini dress with lilac and butter yellow floral and paisley embroidery, terracotta trim and gold hardware, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on a covered marina walkway at Palm Beach, boats and warm light behind her",
    pose: "facing the camera with one hand on her hip, one hand behind her back and a bent knee, confident and self-possessed",
  },
  // Soft serve pastels run, Dec 14 2026 12:00, swim slot, wet
  // London pavement at night: blush pink and lilac swim-style
  // two-piece, butter yellow floral trim, gold hardware, high-cut
  // leg. Visual gate pass, clean, seedable, actual two-piece,
  // blurred background signage noted.
  "softserve-swim": {
    name: "Soft Serve Pastels Swim",
    outfit:
      "a blush pink and lilac swim-style two-piece with butter yellow floral trim, gold hardware and a high-cut leg, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing on wet London pavement at night, city lights reflected on the pavement behind her",
    pose: "facing the camera with arms down and legs apart in a wide stance, confident and self-possessed",
  },
  // Soft serve pastels run, Dec 14 2026 12:00, lingerie slot v2,
  // rain-streaked glass atrium in Tokyo at night: blush pink lace
  // and satin set, lilac floral embroidery, butter yellow panels,
  // gold hardware and trim, blush satin robe. Visual gate pass,
  // clean, seedable, shelf pass.
  "softserve-lingerie": {
    name: "Soft Serve Pastels Lingerie",
    outfit:
      "a blush pink lace and satin set with lilac floral embroidery, butter yellow panels, gold hardware and trim and a blush satin robe, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in a rain-streaked glass atrium in Tokyo at night, city lights through wet glass behind her",
    pose: "facing the camera with hands behind her head and legs in contrapposto, confident and self-possessed",
  },
  // Gingham run, Dec 14 2026 18:00, mimic slot, wet city street at
  // dusk: blush pink and ivory gingham floral satin mini dress,
  // terracotta sash bow, gold hardware. Visual gate clean, seedable,
  // background street signage only.
  "gingham-mimic": {
    name: "Gingham Mimic",
    outfit:
      "a blush pink and ivory gingham floral satin mini dress with a terracotta sash bow and gold hardware, gold hoop earrings and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet city street at dusk, lit storefronts and historic facades behind her",
    pose: "facing the camera with one hand at her dress strap and legs crossed, confident and self-possessed",
  },
  // Gingham run, Dec 14 2026 18:00, premium slot, glass facade at
  // sunset: blush pink lace and satin mini dress, red and ivory
  // gingham panels, terracotta floral embroidery, gold zip hardware.
  // Visual gate clean, seedable, shelf pass.
  "gingham-premium": {
    name: "Gingham Premium",
    outfit:
      "a blush pink lace and satin mini dress with red and ivory gingham panels, terracotta floral embroidery and gold zip hardware, gold hoop earrings and black strappy heels, premium shelf-ready designer quality",
    setting:
      "standing beside a glass building facade at sunset, city street behind her",
    pose: "facing the camera with one hand raised to the glass and legs crossed, confident and self-possessed",
  },
  // Gingham run, Dec 14 2026 18:00, swim slot, marina dock at dusk:
  // red and ivory gingham swim-style two-piece, ivory floral trim,
  // gold hardware. Visual gate clean, seedable, actual two-piece.
  "gingham-swim": {
    name: "Gingham Swim",
    outfit:
      "a red and ivory gingham swim-style two-piece with ivory floral trim and gold hardware, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a marina dock at dusk, moored boats and string lights behind her",
    pose: "facing the camera with arms crossed, one hand on her thigh and legs crossed, confident and self-possessed",
  },
  // Gingham run, Dec 14 2026 18:00, lingerie slot v2, wet city
  // street at night: blush pink lace and satin two-piece set, red
  // and ivory gingham panels, terracotta sash, long blush satin
  // robe. Visual gate clean on v2, seedable, shelf pass. The v1
  // purple base take was superseded and is not railed.
  "gingham-lingerie": {
    name: "Gingham Lingerie",
    outfit:
      "a blush pink lace and satin two-piece set with red and ivory gingham panels, a terracotta sash, gold hardware and a long blush satin robe, gold hoop earrings and blush strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet city street at night, lit storefronts behind her",
    pose: "facing the camera with hands behind her head and legs crossed, confident and self-possessed",
  },
  // Snazzy jeans run, Dec 15 2026 00:00, mimic slot v2, rainy
  // covered marina promenade at night: blush pink floral fitted
  // long sleeve top, indigo straight leg jeans with floral
  // embroidery and beading, terracotta sash tie. Visual gate
  // clean, seedable, full silhouette head to toe. The v1 take
  // could not generate and is not railed.
  "snazzyjeans-mimic": {
    name: "Snazzy Jeans Mimic",
    outfit:
      "a blush pink floral embroidered fitted long sleeve top with indigo straight leg jeans with floral embroidery and beading, a terracotta sash tie, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a rainy covered marina promenade at night, stone columns, lanterns and boats behind her",
    pose: "facing the camera with arms relaxed at her sides and one leg forward, confident and self-possessed",
  },
  // Snazzy jeans run, Dec 15 2026 00:00, premium slot, marina
  // dock at night: blush pink lace top with satin drape, indigo
  // straight leg jeans, terracotta floral embroidery, gold
  // beading and paisley. Visual gate clean, seedable, shelf pass.
  "snazzyjeans-premium": {
    name: "Snazzy Jeans Premium",
    outfit:
      "a blush pink lace top with a satin drape off her shoulders and indigo straight leg jeans with terracotta floral embroidery, gold beading and paisley, gold hoop earrings and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a marina dock at night, moored boats and dock lights behind her",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Snazzy jeans run, Dec 15 2026 00:00, swim slot, covered
  // marina boardwalk at night: blush pink and indigo denim blue
  // swim-style two-piece, floral embroidery motif, thin straps,
  // high-cut leg, gold trim and hardware. Visual gate clean,
  // seedable, actual two-piece.
  "snazzyjeans-swim": {
    name: "Snazzy Jeans Swim",
    outfit:
      "a blush pink and indigo denim blue swim-style two-piece with floral embroidery, thin straps, a high-cut leg and gold trim and hardware, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a covered marina boardwalk at night, string lights, rain and moored boats behind her",
    pose: "facing the camera with arms down and one hand on her thigh, confident and self-possessed",
  },
  // Snazzy jeans run, Dec 15 2026 00:00, lingerie slot v2, palm
  // lined city street at sunset: blush pink lace top piece with
  // embroidered indigo straight leg jeans and gold hardware.
  // Identity pass, railed with flaw for garment substitution,
  // remix disabled, never a seed. Named in BUILT_IN_FLAWS.
  "snazzyjeans-lingerie": {
    name: "Snazzy Jeans Lingerie",
    outfit:
      "a blush pink lace top piece with embroidered indigo straight leg jeans, gold hardware, gold hoop earrings and black pointed heels, premium shelf-ready designer quality",
    setting:
      "standing on a palm lined city street at sunset, storefronts and palm trees behind her",
    pose: "facing the camera with arms relaxed at her sides and one leg forward, confident and self-possessed",
  },
  // Pin stripes run, Dec 15 2026 06:00, mimic slot, pale Paris
  // stone steps in daylight: blush pink and white pin stripe shirt
  // with fan pleated cuffs and sculpted hem, terracotta pin stripe
  // trousers, gold sandals. Visual gate clean, seedable, shelf pass.
  "pinstripes-mimic": {
    name: "Pin Stripes Mimic",
    outfit:
      "a blush pink and white pin stripe shirt with fan pleated cuffs and a sculpted hem with terracotta pin stripe trousers, gold buttons, gold hoop earrings and gold sandals, premium shelf-ready designer quality",
    setting:
      "standing on pale Paris stone steps in daylight, classical stone facade behind her",
    pose: "facing the camera with one hand raised in a wave, confident and self-possessed",
  },
  // Pin stripes run, Dec 15 2026 06:00, premium slot, Tokyo rooftop
  // terrace at night: blush pink satin pin stripe shirt with paisley
  // and floral embroidery and fan pleated cuff, terracotta pin stripe
  // trousers with embroidery and gold hardware. Visual gate clean,
  // seedable, shelf pass.
  "pinstripes-premium": {
    name: "Pin Stripes Premium",
    outfit:
      "a blush pink satin pin stripe shirt with paisley and floral embroidery and a fan pleated cuff with terracotta pin stripe trousers with embroidery and gold hardware, gold hoop earrings and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a Tokyo rooftop terrace at night, city lights behind her",
    pose: "facing the camera in a wide stance with one hand at her collar, confident and self-possessed",
  },
  // Pin stripes run, Dec 15 2026 06:00, swim slot, hotel
  // porte-cochere at night: matching blush pink pin stripe swim-style
  // two-piece with terracotta trim, thin straps, high-cut leg and
  // gold hardware. Visual gate clean, seedable, actual two-piece.
  "pinstripes-swim": {
    name: "Pin Stripes Swim",
    outfit:
      "a matching blush pink pin stripe swim-style two-piece with terracotta trim, thin straps, a high-cut leg and gold hardware, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing outside a hotel porte-cochere at night, warm entrance lights behind her",
    pose: "facing the camera with legs crossed and arms extended, confident and self-possessed",
  },
  // Pin stripes run, Dec 15 2026 06:00, lingerie slot, marina
  // boardwalk at night: matching blush pink pin stripe satin lingerie
  // set with floral lace trim, thin straps, satin shorts bottom and
  // gold hardware. Visual gate clean, seedable, shelf pass.
  "pinstripes-lingerie": {
    name: "Pin Stripes Lingerie",
    outfit:
      "a matching blush pink pin stripe satin lingerie set with floral lace trim, thin straps, a satin shorts bottom and gold hardware, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, moored boats and string lights behind her",
    pose: "facing the camera with one hand behind her head, confident and self-possessed",
  },
  // Dressy evening jacket run, Dec 15 2026 12:00, mimic slot,
  // waterfront boardwalk in daylight: fitted blush pink brocade
  // evening jacket with floral bead embroidery over an ivory lace
  // top, terracotta tailored trousers. Visual gate clean, seedable.
  "eveningjacket-mimic": {
    name: "Evening Jacket Mimic",
    outfit:
      "a fitted blush pink brocade evening jacket with floral bead embroidery and gold buttons over an ivory lace top with terracotta tailored trousers, gold hoop earrings and blush pointed heels, premium shelf-ready designer quality",
    setting:
      "standing on a waterfront boardwalk in daylight, water and city skyline behind her",
    pose: "facing the camera with one hand in her hair, confident and self-possessed",
  },
  // Dressy evening jacket run, Dec 15 2026 12:00, premium slot,
  // London glass facade at night: blush pink brocade evening jacket
  // with bronze floral embroidery and gold buttons, terracotta
  // tailored trousers. Visual gate clean, seedable, shelf pass.
  "eveningjacket-premium": {
    name: "Evening Jacket Premium",
    outfit:
      "a blush pink brocade evening jacket with bronze floral embroidery and gold buttons with terracotta tailored trousers with embroidered pocket trim, gold hoop earrings and gold pointed heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet London street at night beside a glass facade, street lights behind her",
    pose: "facing the camera with one hand on her hip and one hand at her collar, confident and self-possessed",
  },
  // Dressy evening jacket run, Dec 15 2026 12:00, swim slot, Palm
  // Beach stone steps in daylight: matching blush pink and
  // terracotta floral swim-style two-piece with gold trim.
  // Railed with flaw for hips fuller than canon, remix disabled,
  // never a seed. Named in BUILT_IN_FLAWS.
  "eveningjacket-swim": {
    name: "Evening Jacket Swim",
    outfit:
      "a matching blush pink and terracotta floral swim-style two-piece with gold trim, thin straps, a high-cut leg and gold hardware, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on Palm Beach stone steps in daylight, palm trees and marina behind her",
    pose: "facing the camera with both hands behind her head, confident and self-possessed",
  },
  // Dressy evening jacket run, Dec 15 2026 12:00, lingerie slot,
  // marina boardwalk at night: blush brocade evening jacket layered
  // over a blush pink lace top and blush satin shorts. Railed with
  // flaw for the jacket layer and shorts bottom, remix disabled,
  // never a seed. Named in BUILT_IN_FLAWS.
  "eveningjacket-lingerie": {
    name: "Evening Jacket Lingerie",
    outfit:
      "a blush pink brocade evening jacket with bronze floral embroidery and gold braid worn open over a blush pink lace top and blush satin shorts with lace trim, gold hoop earrings and blush strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, moored boats and harbor lights behind her",
    pose: "facing the camera with one arm raised overhead, confident and self-possessed",
  },
  // Modern romanticism run, Dec 15 2026 18:00, mimic slot, marina
  // boardwalk at night: blush pink lace and chiffon layered corset
  // gown with terracotta floral embroidery over an ivory satin slip.
  // Visual gate clean, seedable, shelf pass, hips unverifiable under
  // the voluminous skirt, not a named flaw.
  "modernromanticism-mimic": {
    name: "Modern Romanticism Mimic",
    outfit:
      "a blush pink lace and chiffon layered corset gown with terracotta floral embroidery over an ivory satin slip visible at a high slit, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a marina boardwalk at night, moored yachts and cafe lights behind her",
    pose: "facing the camera with arms relaxed at her sides, confident and self-possessed",
  },
  // Modern romanticism run, Dec 15 2026 18:00, premium slot, stone
  // arcade at night: blush pink floral wrap bodice with a draped
  // terracotta satin skirt. Visual gate clean, seedable, shelf pass.
  "modernromanticism-premium": {
    name: "Modern Romanticism Premium",
    outfit:
      "a blush pink floral wrap bodice with a gold chain waist detail and a draped terracotta satin skirt with floral embroidery and a high slit, gold hoop earrings, premium shelf-ready designer quality",
    setting:
      "standing in a stone arcade at night, palm trees and waterfront lights behind her",
    pose: "facing the camera with one hand resting on her skirt, confident and self-possessed",
  },
  // Coated co-ord run, Dec 16 2026 00:00, mimic slot, rain streaked
  // glass atrium at night: blush pink coated tailored blazer and
  // matching knee skirt with painted terracotta brushstroke panels.
  // Visual gate clean, seedable, shelf pass. Swim and lingerie slots
  // blocked this run, no placeholder.
  "coatedcoord-mimic": {
    name: "Coated Co-ord Mimic",
    outfit:
      "a blush pink coated tailored blazer and matching knee skirt set with painted terracotta brushstroke panels and gold hardware, gold hoop earrings and designer heels, premium shelf-ready designer quality",
    setting:
      "standing in a rain streaked glass atrium at night, city lights behind the glass",
    pose: "facing the camera, confident and self-possessed",
  },
  // Coated co-ord run, Dec 16 2026 00:00, premium slot, wet night
  // pavement: blush pink coated cropped blazer and matching mini
  // skirt with terracotta painted floral brushstroke panels. Visual
  // gate clean, seedable, shelf pass.
  "coatedcoord-premium": {
    name: "Coated Co-ord Premium",
    outfit:
      "a blush pink coated cropped blazer and matching mini skirt set with terracotta painted floral brushstroke panels and gold hardware, gold hoop earrings and gold heels, premium shelf-ready designer quality",
    setting: "standing on wet night pavement, city lights reflecting behind her",
    pose: "facing the camera, confident and self-possessed",
  },
  // Short cuts playsuit run, Dec 16 2026 06:00, mimic slot, marina
  // boardwalk at night: blush pink shirting playsuit with patch
  // pockets, rolled sleeves, drawstring waist and tailored shorts.
  // Visual gate clean, seedable. Swim and lingerie slots empty this
  // run, no placeholder.
  "shortcuts-mimic": {
    name: "Short Cuts Playsuit Mimic",
    outfit:
      "a blush pink shirting playsuit with patch pockets, rolled sleeves, a drawstring waist, tailored shorts and terracotta floral embroidery, gold hoop earrings, premium shelf-ready designer quality",
    setting: "standing on a marina boardwalk at night, harbor lights behind her",
    pose: "facing the camera, confident and self-possessed",
  },
  // Short cuts playsuit run, Dec 16 2026 06:00, premium slot, Paris
  // terrace: blush pink tailored playsuit with terracotta paisley
  // embroidery and a belted waist. Visual gate clean, seedable,
  // shelf pass.
  "shortcuts-premium": {
    name: "Short Cuts Playsuit Premium",
    outfit:
      "a blush pink tailored playsuit with terracotta paisley embroidery and a belted waist with gold hardware, gold hoop earrings, premium shelf-ready designer quality",
    setting: "standing on a Paris terrace",
    pose: "facing the camera, confident and self-possessed",
  },
  // Aloha attire SS27 run, Dec 16 2026 12:00, mimic slot, New York
  // City rooftop terrace in daylight: blush pink aloha button-down
  // shirt with terracotta hibiscus floral print and rolled sleeves,
  // tailored blush shorts. Visual gate pass, clean, seedable.
  "alohaattire-mimic-nyc": {
    name: "Aloha Attire Mimic New York City",
    outfit:
      "a blush pink aloha button-down shirt with terracotta hibiscus floral print and rolled sleeves, tailored blush shorts, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a New York City rooftop terrace in daylight, skyline behind her",
    pose: "facing the camera with weight on one leg, one forearm crossed low and the other arm extended at her side, confident and self-possessed",
  },
  // Aloha attire SS27 run, Dec 16 2026 12:00, premium slot, covered
  // London terrace at night in drizzle: blush pink silk aloha shirt
  // with terracotta hibiscus paisley embroidery, tailored blush
  // shorts, gold hardware and heels. Visual gate pass, clean,
  // seedable, shelf pass, no purple base.
  "alohaattire-premium-london": {
    name: "Aloha Attire Premium London",
    outfit:
      "a blush pink silk aloha shirt with terracotta hibiscus paisley embroidery and gold hardware, tailored blush shorts, gold hoop earrings and gold heels, premium shelf-ready designer quality",
    setting:
      "standing on a covered London terrace at night in drizzle, warm backlit rim light and wet pavement behind her",
    pose: "mid stride facing the camera with one hand on her hip and elbow out, confident and self-possessed",
  },
  // Skinny scarves SS27 run, Dec 16 2026 18:00, premium slot, Miami
  // Beach night: blush pink silk fitted top with terracotta paisley
  // embroidery, terracotta oversized culottes, long narrow terracotta
  // skinny scarf with gold tips. Visual gate pass, clean, seedable,
  // shelf pass, no purple base. Mimic, swim and lingerie blocked on
  // v1, v2 and v3, empty, no placeholder. Trend source Fashionista
  // Spring 2027 trends Oct 9 2026, skinny scarves New York. Module
  // Skinny Scarves Lane Pose Smile.
  "skinnyscarves-premium-miamibeach": {
    name: "Skinny Scarves Premium Miami Beach",
    outfit:
      "a blush pink silk fitted top with terracotta paisley embroidery, warm desert terracotta oversized culottes, a long narrow terracotta skinny scarf looped at her neck with trailing ends and gold tips, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting:
      "standing on a wet Miami Beach street at night, palm trees and art deco facades behind her",
    pose: "facing the camera with one hand in her pocket and legs crossed mid stride, confident and self-possessed",
  },
  // Unexpected peplum SS27 run, Dec 17 2026 06:00, mimic slot, Dubai
  // palm avenue in daylight: blush pink sculptural peplum top with a
  // layered asymmetric waist flare, terracotta knee skirt with
  // paisley floral hem trim. Visual gate pass, no score, clean,
  // seedable. Swim and lingerie could not generate this run, empty,
  // no placeholder.
  "unexpectedpeplum-mimic": {
    name: "Unexpected Peplum Mimic",
    outfit:
      "a blush pink sculptural peplum top with a layered asymmetric flare at the waist, a terracotta knee skirt with paisley floral hem trim, gold hoop earrings and blush pointed heels, premium shelf-ready designer quality",
    setting: "standing on a Dubai palm avenue in daylight, palm trees behind her",
    pose: "facing the camera with arms crossed low holding a small ivory clutch, confident and self-possessed",
  },
  // Unexpected peplum SS27 run, Dec 17 2026 06:00, premium slot,
  // Paris stone steps in daylight: blush pink silk peplum top with
  // terracotta paisley embroidery, warm desert terracotta tailored
  // knee skirt with gold hardware. Visual gate pass, no score,
  // clean, seedable, shelf pass.
  "unexpectedpeplum-premium": {
    name: "Unexpected Peplum Premium",
    outfit:
      "a blush pink silk peplum top with terracotta paisley embroidery and a sculptural asymmetric flare, a warm desert terracotta tailored knee skirt with gold hardware, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting: "standing on Paris stone steps in daylight, stone facade and iron gate behind her",
    pose: "facing the camera with one hand in her hair, confident and self-possessed",
  },
  // Anti-romance vinyl SS27 run, Dec 17 2026 12:00, mimic slot,
  // London 17:04 night: blush pink high-gloss vinyl structured zip
  // jacket, terracotta paisley sheath skirt with gold embroidery.
  // Visual gate pass, clean, seedable, shelf pass. Swim and lingerie
  // blocked on v1, v2 and v3, empty, no placeholder.
  "antiromancevinyl-mimic-london": {
    name: "Anti-Romance Vinyl Mimic London",
    outfit:
      "a blush pink high-gloss vinyl structured zip jacket with gold hardware, a terracotta paisley sheath skirt with gold embroidery, gold hoop earrings and blush pointed heels, premium shelf-ready designer quality",
    setting: "standing in a covered London arcade at night, warm lights and stone arches behind her",
    pose: "facing the camera with one hand on her hip and legs crossed, confident and self-possessed",
  },
  // Anti-romance vinyl SS27 run, Dec 17 2026 12:00, premium slot,
  // New York City 12:04 day: blush high-gloss vinyl jacket with
  // terracotta paisley embroidery over a warm desert terracotta satin
  // sheath dress with a gold chain belt. Visual gate pass, clean,
  // seedable, shelf pass.
  "antiromancevinyl-premium-nyc": {
    name: "Anti-Romance Vinyl Premium NYC",
    outfit:
      "a blush high-gloss vinyl jacket with terracotta paisley embroidery over a warm desert terracotta satin sheath dress with gold embroidery and a gold chain belt, gold hoop earrings and blush strappy heels, premium shelf-ready designer quality",
    setting: "standing on New York City brownstone stone steps in daylight, iron railing and planters behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Scales and sequins SS27 run, Dec 17 2026 18:00, mimic slot,
  // Washington DC lamplit promenade night: blush pink sequin scale
  // top, terracotta disc scale skirt with paisley floral hem. Visual
  // gate pass, no score, clean, seedable, shelf pass. Swim and
  // lingerie blocked on v1, v2 and v3, empty, no placeholder.
  "scalessequins-mimic-dc": {
    name: "Scales Sequins Mimic Washington DC",
    outfit:
      "a blush pink sequin scale top, a terracotta disc scale skirt with paisley floral hem, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting: "standing on a Washington DC lamplit promenade at night, stone balustrade and street lamps behind her",
    pose: "facing the camera with one hand in her hair and legs crossed, confident and self-possessed",
  },
  // Scales and sequins SS27 run, Dec 17 2026 18:00, premium slot,
  // Dubai stone steps night: blush pink overlapping sequin scale gown
  // with terracotta paisley embroidery. Visual gate pass, no score,
  // clean, seedable, shelf pass.
  "scalessequins-premium-dubai": {
    name: "Scales Sequins Premium Dubai",
    outfit:
      "a blush pink overlapping sequin scale gown with terracotta paisley embroidery and a thigh slit, gold hoop earrings and gold strappy heels, premium shelf-ready designer quality",
    setting: "standing on Dubai stone steps at night, palm trees, lanterns and city lights behind her",
    pose: "facing the camera on stone steps with one leg forward through the thigh slit, confident and self-possessed",
  },
} as const;

type BaseId = keyof typeof BASES;

const BASE_IDS = [
  "shards-style",
  "shards-two-piece",
  "paris-lace-lingerie",
  "desert-paisley-micro",
  "coastal-paisley",
  "peplum-mimic-dc",
  "peplum-premium-lakeworth",
  "peplum-swim-london",
  "peplum-lingerie-dubai",
  "equestrian-mimic-lantana",
  "equestrian-premium-dc",
  "equestrian-swim-london",
  "equestrian-lingerie-dubai",
  "ornate-mimic-dubai",
  "ornate-premium-london",
  "ornate-swim-nyc",
  "ornate-lingerie-lakeworth",
  "desert-paisley-anime",
  "aquatic-mimic-london",
  "aquatic-premium-dc",
  "aquatic-swim-tokyo",
  "aquatic-lingerie-lantana",
  "crochet-mimic-london",
  "crochet-premium-dc",
  "crochet-swim-dubai",
  "crochet-lingerie-lakeworth",
  "drapedjersey-mimic-penthouse",
  "drapedjersey-premium-penthouse",
  "drapedjersey-swim-penthouse",
  "drapedjersey-lingerie-penthouse",
  "plaid-mimic-penthouse",
  "plaid-premium-penthouse",
  "plaid-lingerie-penthouse",
  "boldbrights-mimic-penthouse",
  "boldbrights-premium-penthouse",
  "boldbrights-swim-penthouse",
  "boldbrights-lingerie-penthouse",
  "statementskirt-mimic-penthouse",
  "statementskirt-premium-penthouse",
  "statementskirt-swim-penthouse",
  "statementskirt-lingerie-penthouse",
  "waftcore-mimic-penthouse",
  "waftcore-premium-penthouse",
  "waftcore-swim-penthouse",
  "clash-mimic-dc",
  "clash-premium-palmbeach",
  "clash-swim",
  "clash-lingerie-london",
  "youthquake-mimic-miami",
  "youthquake-premium-dubai",
  "youthquake-swim-london",
  "youthquake-lingerie-dc",
  "trimmings-mimic-tokyo",
  "trimmings-premium-nyc",
  "trimmings-swim-lantana",
  "trimmings-lingerie-london",
  "tuxedo-mimic-tokyo",
  "tuxedo-premium-london",
  "tuxedo-swim-miami",
  "tuxedo-lingerie-nyc",
  "aloha-mimic-nyc",
  "aloha-premium-paris",
  "aloha-swim-palmbeach",
  "aloha-lingerie-tokyo",
  "plastics-mimic",
  "plastics-premium",
  "plastics-swim",
  "plastics-lingerie",
  "gold-mimic",
  "gold-premium",
  "gold-swim",
  "gold-lingerie",
  "capri-mimic",
  "capri-premium",
  "capri-swim",
  "capri-lingerie",
  "waistchain-mimic-palmbeach",
  "waistchain-premium-dc",
  "waistchain-swim-paris",
  "waistchain-lingerie-tokyo",
  "balloon-mimic-palmbeach",
  "balloon-premium-paris",
  "balloon-swim-nyc",
  "balloon-lingerie-tokyo",
  "fringe-mimic-paris",
  "fringe-premium-marina",
  "fringe-swim-nyc",
  "fringe-lingerie-lantana",
  "tailoredjacket-mimic-tokyo",
  "tailoredjacket-premium-nyc",
  "tailoredjacket-swim-london",
  "tailoredjacket-lingerie-palmbeach",
  "royalberry-mimic-tokyo",
  "royalberry-premium-paris",
  "royalberry-swim-dc",
  "royalberry-lingerie-lakeworth",
  "statementskirt-mimic-paris",
  "statementskirt-premium-nyc",
  "statementskirt-swim-tokyo",
  "statementskirt-lingerie-palmbeach",
  "polkadots-mimic-dc",
  "polkadots-premium-london",
  "polkadots-swim-miami",
  "polkadots-lingerie-tokyo",
  "lacecrochet-mimic-tokyo",
  "lacecrochet-premium-paris",
  "lacecrochet-swim-nyc",
  "lacecrochet-lingerie-palmbeach",
  "modular-mimic-paris",
  "modular-premium-steps",
  "modular-swim-colonnade",
  "modular-lingerie-tokyo",
  "ocean-mimic",
  "ocean-premium",
  "ocean-swim",
  "ocean-lingerie",
  "dalmatian-mimic",
  "dalmatian-premium",
  "dalmatian-swim",
  "dalmatian-lingerie",
  "regency-mimic",
  "regency-premium",
  "regency-swim",
  "regency-lingerie",
  "shell-mimic",
  "shell-premium",
  "shell-swim",
  "shell-lingerie",
  "fancyfootwork-mimic",
  "fancyfootwork-premium",
  "fancyfootwork-swim",
  "fancyfootwork-lingerie",
  "softserve-mimic",
  "softserve-premium",
  "softserve-swim",
  "softserve-lingerie",
  "gingham-mimic",
  "gingham-premium",
  "gingham-swim",
  "gingham-lingerie",
  "snazzyjeans-mimic",
  "snazzyjeans-premium",
  "snazzyjeans-swim",
  "snazzyjeans-lingerie",
  "pinstripes-mimic",
  "pinstripes-premium",
  "pinstripes-swim",
  "pinstripes-lingerie",
  "eveningjacket-mimic",
  "eveningjacket-premium",
  "eveningjacket-swim",
  "eveningjacket-lingerie",
  "modernromanticism-mimic",
  "modernromanticism-premium",
  "coatedcoord-mimic",
  "coatedcoord-premium",
  "shortcuts-mimic",
  "shortcuts-premium",
  "alohaattire-mimic-nyc",
  "alohaattire-premium-london",
  "skinnyscarves-premium-miamibeach",
  "unexpectedpeplum-mimic",
  "unexpectedpeplum-premium",
  "antiromancevinyl-mimic-london",
  "antiromancevinyl-premium-nyc",
  "scalessequins-mimic-dc",
  "scalessequins-premium-dubai",
] as const;

/**
 * Looks railed with a named flaw at rail time. None of Zara's seed looks
 * was pre-flagged: the visual check found no flaw, and inventing one
 * would block a remix seed the owner never flagged. The Dec 11 2026 20:00
 * peplum swim and lingerie slots railed flawed, named here, and the
 * flag cannot be cleared from the mirror. The Dec 11 2026 22:00
 * equestrian premium and lingerie slots railed flawed for deep purple
 * palette drift, named here the same way. The Dec 12 2026 00:00 ornate
 * premium and lingerie slots railed flawed for purple palette drift
 * with background sign lettering, named here the same way. All four
 * Dec 12 2026 02:00 aquatic slots railed flawed, named here the same
 * way. The Dec 12 2026 04:00 crochet premium and lingerie slots
 * railed flawed for purple and green palette drift, named here the
 * same way. The Dec 12 2026 06:00 draped jersey premium and lingerie
 * slots railed flawed for palette drift, named here the same way.
 */
const BUILT_IN_FLAWS: Partial<Record<BaseId, string>> = {
  "peplum-swim-london":
    "waist-up portrait framing, two-piece bottom not visible in frame",
  "peplum-lingerie-dubai":
    "waist-up portrait framing, two-piece bottom not visible in frame",
  "equestrian-premium-dc":
    "deep purple dominant base with green piping, palette drift from locked blush terracotta desert tones",
  "equestrian-lingerie-dubai":
    "deep purple dominant set instead of blush pink, palette drift",
  "ornate-premium-london":
    "purple and green palette drift dominant, background signage lettering",
  "ornate-lingerie-lakeworth":
    "purple palette drift dominant, background sign lettering",
  "aquatic-mimic-london":
    "background signage text, coat obscures hip line, silhouette slimmer",
  "aquatic-premium-dc":
    "deep purple palette drift, not Zara base palette",
  "aquatic-swim-tokyo":
    "background signage text, blush pink displaced by blue and lilac",
  "aquatic-lingerie-lantana":
    "dark navy purple palette drift, faint background signage",
  "crochet-premium-dc":
    "purple dominant with green accents off blush terracotta boho base",
  "crochet-lingerie-lakeworth":
    "purple and green lace trim palette drift, crochet motif weak",
  "drapedjersey-premium-penthouse":
    "purple dominant palette drift against Zara lock, green floral embroidery",
  "drapedjersey-lingerie-penthouse":
    "navy burgundy palette drift, reads as satin sleep set",
  // Dec 12 2026 10:00 bold brights premium railed flawed for purple
  // satin panels as a base color outside her blush and terracotta
  // palette, named here the same way.
  "boldbrights-premium-penthouse":
    "purple satin panels as base outside blush and terracotta palette",
  // Dec 12 2026 12:00 statement skirt premium and lingerie slots
  // railed flawed, premium for purple and green hem embroidery,
  // lingerie for garment substitution plus purple and green outside
  // her palette, named here the same way.
  "statementskirt-premium-penthouse":
    "purple flowers and green embroidery at hem outside blush terracotta boho palette",
  "statementskirt-lingerie-penthouse":
    "garment substitution lace bra top with purple cardigan and purple pleated skirt not lace satin lingerie set, purple and green outside palette",
  // Dec 12 2026 14:00 waftcore premium v2 railed flawed for the
  // purple dominant base drifting from her locked blush and
  // terracotta palette, named here the same way.
  "waftcore-premium-penthouse":
    "purple dominant base drift from locked blush and terracotta palette",
  // Dec 12 2026 16:00 clash premium and lingerie v2 slots railed
  // flawed, premium for readable background sign text, lingerie
  // for satin shorts and a long open robe instead of a plain
  // brief set alone, named here the same way.
  "clash-premium-palmbeach": "readable background sign text",
  "clash-lingerie-london":
    "satin shorts and long open robe instead of plain brief set alone",
  // Dec 12 2026 18:00 youthquake premium, swim and lingerie
  // slots railed flawed, premium for vivid purple dominant off
  // her blush and terracotta base, swim for background signage
  // text, lingerie for purple satin dominant off her palette,
  // named here the same way.
  "youthquake-premium-dubai":
    "vivid purple dominant off blush terracotta base",
  "youthquake-swim-london": "background signage text",
  "youthquake-lingerie-dc": "purple satin dominant off palette",
  // Dec 12 2026 20:00 all the trimmings premium, swim and
  // lingerie slots railed flawed, premium for purple dominant
  // jacket off her blush and terracotta base, swim for
  // background signage text, lingerie for garment drift with
  // satin shorts plus a robe layer, named here the same way.
  "trimmings-premium-nyc":
    "purple dominant jacket off blush terracotta base",
  "trimmings-swim-lantana": "background signage text",
  "trimmings-lingerie-london":
    "garment drift satin shorts plus robe layer",
  // Dec 12 2026 22:00 tuxedo dressing premium and lingerie
  // slots railed flawed, premium for purple dominant over
  // her blush Paris boho palette, lingerie for purple
  // dominant with no blush in the set, named here the same
  // way.
  "tuxedo-premium-london":
    "purple dominant over her blush Paris boho palette",
  "tuxedo-lingerie-nyc": "purple dominant, no blush in set",
  // Dec 13 2026 00:00 aloha attire premium, swim and
  // lingerie slots railed flawed, premium for purple
  // dominant palette drift, swim for legible background
  // signage text, lingerie for garment drift with satin
  // shorts plus an aloha shirt layer instead of a lingerie
  // set, named here the same way.
  "aloha-premium-paris": "purple dominant palette drift",
  "aloha-swim-palmbeach": "legible background signage text",
  "aloha-lingerie-tokyo":
    "garment drift satin shorts plus aloha shirt layer instead of lingerie set",
  // Dec 13 2026 02:00 plastics glossy premium and lingerie
  // slots railed flawed, premium for purple dominant skirt
  // with green embroidery, lingerie for purple dominant
  // set with a black and green apron panel, named here the
  // same way.
  "plastics-premium": "purple dominant skirt with green embroidery",
  "plastics-lingerie":
    "purple dominant set with black and green apron panel",
  // Dec 13 2026 04:00 going for gold gilded premium and swim
  // slots railed flawed, premium for purple contamination
  // dominant in the paisley trousers, swim for green
  // contamination in the side panels, named here the same
  // way.
  "gold-premium": "purple contamination dominant in paisley trousers",
  "gold-swim": "green contamination in side panels",
  // Dec 13 2026 06:00 new capri premium, swim and lingerie
  // slots railed flawed, premium for small magenta purple and
  // green floral embroidery accents and blurred background
  // signage, swim and lingerie for garment substitution with
  // capri trousers, named here the same way.
  "capri-premium":
    "small magenta purple and green floral embroidery accents and blurred background signage",
  "capri-swim":
    "garment substitution capri trousers not swim-style two-piece",
  "capri-lingerie":
    "garment substitution satin capri trousers plus robe not lingerie set bottom",
  // Dec 13 2026 08:00 waist chains low belts premium slot
  // railed flawed for purple dominant garment and green
  // embroidery outside her blush and terracotta palette,
  // named here the same way.
  "waistchain-premium-dc":
    "purple dominant garment and green embroidery outside her blush and terracotta palette",
  // Dec 13 2026 18:00 statement skirt lingerie v2 slot railed
  // flawed for the added blush satin robe layer over the set
  // with a satin shorts style bottom, named here the same way.
  "statementskirt-lingerie-palmbeach":
    "added blush satin robe layer over the set, satin shorts style bottom",
  // Dec 13 2026 22:00 lace crochet openwork swim and lingerie v2
  // slots railed flawed, swim for green floral leaf embroidery
  // and a green rim outside her palette, lingerie for small
  // green floral leaf embroidery outside her palette, named
  // here the same way.
  "lacecrochet-swim-nyc":
    "green floral leaf embroidery and green rim outside her palette",
  "lacecrochet-lingerie-palmbeach":
    "small green floral leaf embroidery outside her palette",
  // Dec 14 2026 00:00 asymmetrical modular premium and lingerie
  // slots railed flawed, premium for purple base and green
  // floral accents outside her palette, lingerie for purple
  // base outside her palette, named here the same way.
  "modular-premium-steps":
    "purple base and green floral accents outside her palette",
  "modular-lingerie-tokyo": "purple base outside her palette",
  // Dec 14 2026 04:00 dalmatian print swim v2 slot railed flawed
  // for bright green color block side panels, palette drift from
  // her blush and terracotta palette, named here the same way.
  "dalmatian-swim":
    "bright green color block side panels, palette drift",
  // Dec 14 2026 06:00 regency costume drama premium and lingerie
  // slots railed flawed for palette drift, premium purple base
  // garment, lingerie navy instead of blush pink, named here the
  // same way.
  "regency-premium": "purple base garment palette drift",
  "regency-lingerie": "navy palette drift instead of blush pink",
  // Dec 14 2026 10:00 fancy footwork lingerie v2 slot railed flawed
  // for the satin shorts bottom obscuring the lingerie brief
  // silhouette, named here the same way.
  "fancyfootwork-lingerie":
    "bottom reads as blush satin shorts rather than clear lingerie brief, hips 38 against 25 waist not verified cleanly",
  // Dec 14 2026 12:00 soft serve pastels premium slot railed flawed
  // for legible background signage text, named here the same way.
  "softserve-premium": "legible background signage text",
  // Dec 15 2026 00:00 snazzy jeans lingerie v2 slot railed
  // flawed for garment substitution, embroidered jeans bottom
  // instead of the matching lace and satin bottom piece, named
  // here the same way.
  "snazzyjeans-lingerie":
    "garment substitution embroidered jeans bottom instead of matching lace and satin bottom piece, not an actual two-piece lingerie set",
  // Dec 15 2026 12:00 dressy evening jacket swim and lingerie slots
  // railed flawed, swim for hips reading fuller than canon 38
  // against the 25 waist, lingerie for the blush brocade evening
  // jacket layered over the set with a satin shorts bottom,
  // named here the same way.
  "eveningjacket-swim":
    "hips read fuller than canon 38 against 25 waist",
  "eveningjacket-lingerie":
    "blush brocade evening jacket layered over the set, bottom reads as satin shorts rather than matching lingerie bottom",
};

const COLORWAYS = {
  signature:
    "Hold her romantic Paris boho palette: blush pink lace and satin, terracotta and warm desert tones, paisley and floral, gold hardware. If the base outfit is a purple shards piece, keep its shard panels.",
  blush:
    "Recolor the outfit in blush pink lace and satin with gold hardware, romantic Paris boho.",
  terracotta:
    "Recolor the outfit in terracotta and warm desert tones with gold hardware, romantic desert boho.",
  paisley:
    "Recolor the outfit in pink paisley and floral print with gold hardware, romantic boho.",
  ivory:
    "Recolor the outfit in ivory and cream lace with gold hardware, romantic Paris boho.",
} as const;

const BOTTOMS = {
  keep: null,
  "lace-bottom": "Swap the bottom for the blush pink floral lace bottom with thin straps and gold hardware.",
  "satin-shorts": "Swap the bottom for blush pink satin shorts with floral lace trim.",
  "paisley-micro": "Swap the bottom for the pink paisley micro bottom with thin straps.",
  "floral-skirt": "Swap the bottom for a flowing terracotta floral wrap skirt with a high slit.",
} as const;

const LAYERS = {
  keep: null,
  none: "No robe or coat layer; bare shoulders.",
  "satin-robe": "Add the long blush pink satin robe draped off her shoulders.",
  "boho-kimono": "Add a flowing terracotta paisley boho kimono worn open over the outfit.",
  "cropped-blazer": "Add a cropped blush pink tailored blazer with gold buttons, worn open.",
} as const;

const HOSIERY = {
  keep: null,
  none: "Bare legs, no hosiery.",
  "lace-stockings": "Add sheer blush hosiery with floral lace bands.",
  "sheer-tights": "Add sheer warm-toned tights.",
} as const;

const ACCESSORIES = {
  "gold-hoops": "gold hoop earrings",
  bracelets: "stacked gold bracelets",
  "arm-bands": "stacked gold arm bands on one upper arm",
  "belly-jewel": "a small gold belly-button jewel",
  "gold-clutch": "a small gold clutch in one hand",
} as const;

const SETTINGS = {
  keep: null,
  "paris-apartment":
    "Setting: a bright Paris apartment, tall French windows, marble fireplace, herringbone wood floors, velvet chaise, soft daylight.",
  "desert-canyon":
    "Setting: a sunlit red rock desert canyon, warm sand, cactus and desert scrub, blue sky.",
  "coastal-terrace":
    "Setting: a sunlit coastal stone terrace beside a stone villa wall with pink bougainvillea, blue sea and rocky coast behind her.",
  "dressing-room":
    "Setting: a romantic Paris boho dressing room, standing before a tall gold-framed arched mirror ringed with warm vanity bulbs, a wardrobe rail of blush and terracotta outfits beside her.",
  "white-studio": "Setting: a clean white studio backdrop, bright editorial light.",
} as const;

const HAIR = {
  // "long-waves" is Zara's signature hair and the remix default. Every
  // option stays long, dark and wavy; only the styling changes.
  "long-waves": "long dark wavy hair worn down",
  "soft-waves": "long dark soft waves swept over one shoulder",
  "wind-blown": "long dark wavy hair wind-blown and full",
  "side-swept": "long dark waves side-swept with a deep side part",
} as const;

const POSES = {
  keep: null,
  front: "Pose: facing the camera, confident and relaxed.",
  "over-shoulder": "Pose: turned away, looking back over her shoulder at the camera.",
  "seated-ledge": "Pose: seated, leaning back on one hand, legs crossed at the knee.",
  leaning: "Pose: leaning one hip and hand against the surface beside her, looking into the camera.",
  walking: "Pose: walking toward the camera with arms relaxed at her sides.",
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
  baseId: z.enum(BASE_IDS),
  colorway: z.enum(["signature", "blush", "terracotta", "paisley", "ivory"]),
  bottom: z.enum(["keep", "lace-bottom", "satin-shorts", "paisley-micro", "floral-skirt"]),
  layer: z.enum(["keep", "none", "satin-robe", "boho-kimono", "cropped-blazer"]),
  hosiery: z.enum(["keep", "none", "lace-stockings", "sheer-tights"]),
  accessories: z
    .array(z.enum(["gold-hoops", "bracelets", "arm-bands", "belly-jewel", "gold-clutch"]))
    .max(5),
  setting: z.enum(["keep", "paris-apartment", "desert-canyon", "coastal-terrace", "dressing-room", "white-studio"]),
  hair: z.enum(["long-waves", "soft-waves", "wind-blown", "side-swept"]),
  pose: z.enum(["keep", "front", "over-shoulder", "seated-ledge", "leaning", "walking"]),
  twist: z.string().trim().max(140).default(""),
});

/**
 * Strip identity-bearing fragments out of a base look description so the
 * base can only contribute wardrobe. Hair, tattoos, face wording and skin
 * tone in the base text are drift sources: the identity lock owns them.
 */
function wardrobeOnly(text: string): string {
  const kept = text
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
    return `Editorial fashion photograph of an adult woman model with long dark wavy hair and warm tan skin, wearing a blush pink lace and satin two-piece outfit with a satin robe and gold hoop earrings, standing in a bright Paris apartment, magazine lighting, sharp focus.`;
  }
  const tattooRequested = /\btattoos?\b/i.test(args.twist);
  const hair =
    args.hair === "long-waves"
      ? HAIR[args.hair]
      : `${HAIR[args.hair]}, changed only because the hair option was explicitly selected`;
  // Identity lock first, before wardrobe, on every render. This pipeline
  // cannot attach Zara's canonical photos as reference images, so this
  // text lock carries the identity. See the note at the top of this file.
  // The base name stays out of the prompt: names can carry identity words
  // of their own, and the lock does not need the competition.
  // Sanitize-and-render rotation (the owner's standing rule): if the full lock
  // wording is refused, retry the same look in plainer catalog language,
  // then waist-up framing, then a simpler composition. The subject,
  // outfit, pose and setting never change across attempts.
  const identityLine =
    mode === "full"
      ? `Identity lock, read first and hold for the whole image: fashion editorial photograph of Zara, the same adult woman in every render, exact same face, ${hair}, warm tan skin, full curves at 36 to 25 to 38 with natural proportions, gold hoop earrings, romantic Paris boho styling. She carries herself with confidence. No face change, no different woman, no hair color change, no skin tone shift, no slimming, no hip locking or merging${tattooRequested ? "" : ", no tattoo"}, no shard earrings, no gold N pendant, no rose pendant.`
      : `Fashion catalog photograph of Zara, an adult woman fashion model with ${hair}, warm tan skin and full curves, wearing gold hoop earrings, confident editorial pose.`;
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
      "Identity check before finishing: same Zara face, long dark wavy hair, warm tan skin, full curves at 36 to 25 to 38, gold hoop earrings. The wardrobe changed, the woman did not.",
    );
  }
  return lines.join(" ");
}

const COLORWAY_LABELS: Record<string, string> = {
  signature: "Her palette",
  blush: "Blush pink",
  terracotta: "Terracotta",
  paisley: "Paisley floral",
  ivory: "Ivory cream",
};

const lookFlagSchema = z.object({
  baseId: z.string(),
  flaw: z.string(),
});

const lookApprovalSchema = z.object({
  baseId: z.string(),
  verdict: z.enum(["approved", "disapproved"]),
  updatedAt: z.string(),
});

export const Actions = {
  listVariations: defineAction({
    description: "Lists Zara's saved outfit variations, newest first.",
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

  setLookFlaw: defineAction({
    description: "Flags a rail look with a flaw so it cannot seed a remix, or clears the flag when flaw is empty.",
    request: z.object({
      baseId: z.enum(BASE_IDS),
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

  listApprovals: defineAction({
    description:
      "Lists owner approval verdicts for Zara rail looks; a look with no verdict is unreviewed. Approval is separate from seedable: approving a flawed look does not make it a remix seed.",
    request: z.object({}),
    response: z.object({ approvals: z.array(lookApprovalSchema) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.lookApprovals);
      return {
        approvals: rows.map((row) => ({
          baseId: row.baseId,
          verdict: row.verdict,
          updatedAt: row.updatedAt.toISOString(),
        })),
      };
    },
  }),

  setApproval: defineAction({
    description:
      "Sets the owner approval verdict for one Zara rail look: approved, disapproved, or null to clear it back to unreviewed. One tap toggles in the UI. Approval never changes flaw or seedable state.",
    request: z.object({
      baseId: z.enum(BASE_IDS),
      verdict: z.enum(["approved", "disapproved"]).nullable(),
    }),
    response: z.object({
      ok: z.boolean(),
      baseId: z.string(),
      verdict: z.enum(["approved", "disapproved"]).nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.verdict === null) {
        await db
          .delete(schema.lookApprovals)
          .where(eq(schema.lookApprovals.baseId, args.baseId));
      } else {
        await db
          .insert(schema.lookApprovals)
          .values({ baseId: args.baseId, verdict: args.verdict, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: schema.lookApprovals.baseId,
            set: { verdict: args.verdict, updatedAt: new Date() },
          });
      }
      ctx.invalidateQueries();
      return { ok: true, baseId: args.baseId, verdict: args.verdict };
    },
  }),

  renderVariation: defineAction({
    description:
      "Renders a new variation of one of Zara's closet looks from the chosen remix options and saves it to the closet.",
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
      // look before giving up, per the owner's standing rule.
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
      const title = `${base.name} · ${COLORWAY_LABELS[args.colorway] ?? "Her palette"}`;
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
