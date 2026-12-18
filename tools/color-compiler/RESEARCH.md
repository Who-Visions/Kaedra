# Color theory research for the compiler

Compiled Dec 9, 2026 from three parallel research passes plus free-lane
critiques (NVIDIA NIM, Ollama local). Dave will bring more research later;
this file is where it lands. Convention is labeled convention, measured
standards are labeled measured.

## Extraction and distance (measured methods)

- Median-cut: split the color-space box with widest channel range at its
  median, average final boxes. Fast, deterministic, spans tonal extremes.
  Modified median-cut weights high-variance regions (Color Thief).
- K-means: assign pixels to nearest centroid, recompute means, repeat.
  Representative dominant colors, initialization-sensitive unless seeded.
  Clustering in Lab beats RGB because Lab distance tracks perception.
  Compiler uses median-cut first pass, then seeded k-means in Lab.
  Sources: https://toolymctoolface.com/blog/color-palettes-from-photos/
  https://appcrib.com/blog/kmeans-median-cut-octree-palette-extraction/
- CIEDE2000 (CIE, 2001): lightness, chroma, hue weighting plus blue-region
  rotation near 275 degrees. Heuristic reading: deltaE 1 or less not
  perceptible, 1 to 2 close inspection, 2 to 5 noticeable, over 5 clearly
  different. Thresholds are starting points, material and viewing matter.
  Compiler merges extracted swatches under deltaE 8, requires trio
  dominants pairwise over deltaE 12, flags garment-vs-skin under deltaE 18.
  Implementation validated against Sharma, Wu, Dalal pair 1 (2.0425).
  Sources: https://www.mega-calculator.com/physics/delta-e/
  https://engineering.purdue.edu/~ece638/lectures/55.2%20CIEDE2000%20Color%20Difference%20Formulas,%20Sharma%20et%20al%20-%202019.pdf
- HSL/HSV are not perceptually uniform; equal HSL lightness reads very
  different brightness across hues. OKLCH (Ottosson, Dec 2020) holds
  perceptual lightness and chroma while hue rotates, so harmonies keep
  consistent brightness. Gamut-map into sRGB by chroma reduction.
  Compiler generates in OKLCH for exactly this reason.
  Sources: https://en.wikipedia.org/wiki/Oklab
  https://www.zachsimms.com/design/principles/color-theory/
- Pantone Color of the Year is macro trend forecasting by consensus, a
  shared vocabulary, not ground truth. A 2015 to 2023 Vogue garment study
  (k-means palettes, CIEDE2000 matching) found no consistent Pantone
  influence pattern and declining adoption; Vogue US only, so retail and
  other regions are not settled. Compiler treats named trend colors as one
  signal, measured extraction wins.
  Sources: https://www.pantone.com/articles/color-of-the-year/what-is-color-of-the-year
  https://openaccess-api.cms-conferences.org/articles/download/978-1-964867-53-3_0

## Free-lane critiques (opinion, encoded as caps and checks)

- NVIDIA NIM `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, Dec 9:
  anchor on deep brown skin, purple shards accent, green circuitry
  secondary, gold metallic contrast, balance saturation. Failure modes:
  purple over-saturation clash, neon green, gaudy gold overuse. Encoded as
  chroma caps (dominant over 0.25 flagged, two-piece capped 0.22), gold
  held to trim role at 5 percent.
- Ollama local gemma3:1b, Dec 9: warm neutrals base, purple focal point,
  layered textured gold, muted-to-emerald green, darker balance shades.
  Encoded as canon lightness/chroma ranges and neutral background sampling.
- No Gemini API connector or env name on this box, checked names only.
  NIM models list live (32 models); `google/gemma-3-12b-it` chat returned
  404 function not found for account, nemotron lane answered.

## Harmonies (convention, geometry on the hue wheel)

Offsets from base hue, teaching conventions from Goethe and Itten, not
psychophysical laws. The wheel encodes hue only; lightness and chroma
distribution is the designer's job, which is why the compiler samples
OKLCH lightness steps and 60-30-10 roles on top of the angles.

- Complementary 0, 180. Maximum hue distance, strongest contrast.
- Analogous -30, 0, 30 (compiler uses -32, 0, 32). Calm, unified family.
- Triadic 0, 120, 240. Vibrant balance when one hue dominates.
- Split-complementary 0, 150, 210. Complement softened to its neighbors.
- Tetradic rectangle 0, 60, 180, 240. Two complementary pairs.
- Tetradic square 0, 90, 180, 270. Even four-way, hardest to balance.
- Monochromatic: one hue, lightness and chroma do the work.
- 60-30-10 dominant-secondary-accent is a proportion convention, encoded
  as role shares, not a measured law.
Sources: https://absolutool.com/tools/color-wheel
https://colors.codes/codex/color-harmonies
https://www.colorset.net/guides/color-harmony/

## WCAG contrast (measured standard)

Relative luminance from linearized sRGB, weights 0.2126, 0.7152, 0.0722.
Ratio (Llighter + 0.05) / (Ldarker + 0.05), range 1:1 to 21:1.
AA normal text 4.5:1, AA large text 3:1, AAA normal 7:1, AAA large 4.5:1.
Compiler grades label ink on dominant and dominant against background
with these thresholds; garment-vs-skin separation is a separate CIEDE2000
check because WCAG is a text legibility standard, not a fashion rule.
Sources: https://www.accessibility.com/glossary/color-contrast-ratio
https://alltools.dev/reference/design/wcag-color-contrast/

## Deep brown skin (editorial guidance)

Expose for skin, never lighten tone, keep texture. Separation comes from
garment lightness and chroma distance plus rim light and background
choice, measured here as CIEDE2000 against a declared deep brown
reference: under deltaE 18 reads muddy-risk, dominant OKLCH lightness
over 0.9 reads washout-risk. Canon purple, emerald circuitry green, and
gold all sit far from the skin reference in hue, which is why premium
palettes clear separation while trend browns and creams often flag.
Flags are named in the brief; the fix is light and background, never skin.

## Research pass addenda (harmonies and skin, Dec 9 2026)

Wheel model caveat: harmony angles are exact only after a wheel is chosen.
RYB painter complements (red-green, yellow-purple, blue-orange) differ from
RGB complements (red-cyan, green-magenta, blue-yellow). Compiler rotates in
OKLCH, so painter language in a brief will not map by 180 degree rotation.
Store the wheel model with the palette; ours is OKLCH.
Source: https://en.wikipedia.org/wiki/Complementary_colors

60-30-10 is an interior design rule of thumb with no verified inventor and
no ISO or ANSI standing. Hierarchy heuristic only, adjustable by chroma,
lightness, skin contrast, and focal intent. Itten contrast of extension and
Munsell balance are the measured antecedents: weaker colors need more area.
Sources: https://www.goodesign.io/knowledge-hub/what-is-the-60-30-10-rule
https://artsinterstices.com/embed/color-theory/

Simultaneous contrast (Chevreul, 1839) is measured perception: contiguous
colors appear as dissimilar as possible, neutrals take a cast toward the
complement of a saturated neighbor. Judge garment against skin, hair,
backdrop, and lighting together, never isolated swatches.
Source: https://www.encyclopedia.com/people/science-and-technology/chemistry-biographies/michel-eugene-chevreul

Warm advance, cool recession is a conditional tendency. A 2023 Color
Research and Application study found higher lightness, higher chroma, and
hue near 33 degrees advance; lower lightness, lower chroma, hue near 213
degrees recede. Score from lightness and chroma too, not hue family alone.
Source: https://onlinelibrary.wiley.com/doi/abs/10.1002/col.22894

Pair harmony preference rises with hue similarity, figure-background
preference rises with hue contrast. A garment is figure against skin and
set, so contrast checks matter more than abstract pair harmony.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3037488/

Skin lighting guidance: expose for skin not room average, large soft
directional source, rim or kicker when skin, hair, wardrobe, and backdrop
are all deep, preserve controlled specular highlights, white balance from
a neutral under the actual light, watch reflected color from saturated
backdrops. Gray cast chain: underexposure, overexposure desaturation,
cool white balance, green or magenta contamination, hard distant light,
aggressive global shadow lifting. Fix exposure and white balance first.
Lighting deep skin accurately is not lightening it in post.
Sources: https://shoppeblack.us/photographing-darker-skin-tones/
https://visualsbyjoshua.com/blog/lightroom-black-skin-tones-workflow/

Canon trio jobs on deep brown skin: purple dominant jewel field, gold
complementary accent and luminance edge, green controlled rim or circuitry
accent, not an equal competing field at purple value. Warm key on skin,
green spill kept off the face unless deliberate. Saturated emerald and
amethyst over pastel mint and lavender gray. Undertone varies independent
of depth; gold follows undertone and image temperature.
Sources: https://www.palettereveal.com/articles/best-colors-for-dark-skin/
https://www.colormixed.com/color-theory/15-color-theory-rules-photographers-use-to-create-stronger-images

WCAG limits: ratios govern text, not skin against wardrobe. Hue separation
can be strong while WCAG ratio stays weak. Compiler uses WCAG for label
ink and background, CIEDE2000 for skin separation, both labeled as such.
Source: https://www.w3.org/TR/WCAG22/

## Site palette default (Dave 2026-12-10, pulled from nougenai.com/news)

Neon green `#39FF88` main (subject word, operative caption words, bug dot),
emerald `#10B981` (borders, avatar ring, underline, buttons), gold
`#CFAF5A` (bullets, key number, source credit, glows, rings), obsidian
`#05050A` background, text `#EDEDED`. Card: obsidian field, emerald border
and avatar, gold bullets and gold source credit, off-white text. On-screen
text: subject in neon, key number in gold, emerald underline. Guessed gold
`#E8B86D` is retired, it came from another project.
