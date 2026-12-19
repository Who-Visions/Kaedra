# ffmpeg template rules, Fortnite contact sheet invariants

Spec: `~/workspace/research/fortnite-contact-sheet-invariants-2026-12-10.md`
Canvas 1920x1080, 30fps. Card holds still, background moves beneath.
Manifest, checker, excerpt budget and clearance holds from README.md
govern this lane and Remotion alike. No em dashes in burned text.

## Filter rules

- Dim background under card: `eq=brightness=-0.14:saturation=0.75`
  on footage before overlay. Card text contrast always wins.
- Long card overlay: scale card PNG to 1114px wide (58%), overlay
  `x=422:y=97` (22%, 9%). Short card: 998px wide (52%), entry
  `x=538:y=324` (28%, 30%), drift to `x=115:y=346` (6%, 32%) over
  5s with `overlay=x='538-423*min(t/5,1)':y='324+22*min(t/5,1)'`
  per segment timeline. Translate only, never scale card mid-hold.
- Bug top left, one line, green dot drawn as text or circle:
  `drawtext=fontfile=...:text='NOUGEN NEWS - DEC 9':fontsize=30:
  fontcolor=white:x=128:y=54:shadowcolor=black:shadowx=2:shadowy=2`
  plus green dot at x=106. Date updates per edition.
- Credits split corners, fontsize 24, shadow on:
  left `drawtext=text='Source\: Kotaku':x=77:y=1018`
  right `drawtext=text='Post\: @MarkRein on X - Footage\: Epic Games':
  x=w-text_w-77:y=1018`
  Escape colons in drawtext. Credits switch on the same frame as
  card or footage switch, use `enable='between(t,start,end)'`.
- Background cuts every 1 to 2s under held card via concat of
  excerpt segments, each at or below 8s and 10% of source, total
  at or below 30s per story. Original audio stripped, narration
  plus licensed bed, true peak at or below -1.0 dBTP.
- Card swap hard cut on narration beat. No card zoom, no rotation,
  no recolor. Chrome preserved whole, watermark removal banned.
- Visual pass before filing: no prompt text or editor note burned
  in frame (ghost text flaw found in source sheet), credits legible,
  bug present every frame, card inside safe area.

## Site palette default (Dave 2026-12-10, pulled from nougenai.com/news)

Neon green `#39FF88` main (subject word, operative caption words, bug dot),
emerald `#10B981` (borders, avatar ring, underline, buttons), gold
`#CFAF5A` (bullets, key number, source credit, glows, rings), obsidian
`#05050A` background, text `#EDEDED`. Card: obsidian field, emerald border
and avatar, gold bullets and gold source credit, off-white text. On-screen
text: subject in neon, key number in gold, emerald underline. Guessed gold
`#E8B86D` is retired, it came from another project.
