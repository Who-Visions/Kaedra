---
name: remotion-broll
description: NouGen News B-roll cuts in Remotion TypeScript React compositions alongside the ffmpeg broll-clean lane. Captions, bug, bottom-right credit, title and data cards, deterministic renders. Use when Dave asks for Remotion, a news short, B-roll cut, captions or overlays on footage. Add and amend, never replace the ffmpeg lane.
---

# Remotion B-roll, add and amend

Dave order Dec 10 2026: add Remotion, not instead. We add and we amend.
Workspace: `~/workspace/nougen-news/remotion/`. Read its README first.

## Two lanes, one gate

- ffmpeg lane: asset prep only. Trim excerpts to manifest budget, strip
  original audio, loudness and true-peak checks, checker gate at
  `~/workspace/nougen-news/broll-clean/checker.py`.
- Remotion lane: composition. TypeScript React, frame-accurate captions,
  bug, credit, cards, reusable across stories.
- Same manifest, same SOURCES.md, same clearance holds in both lanes.
  A Remotion render never upgrades rights. Credit is not a licence.

## House shape

- 1920x1080, 30fps. Kaedra voice under, original audio stripped and muted
  again in composition.
- Word-reveal burned captions, white, green operative words. Written Nou,
  spoken new. No em dashes.
- Bug NOUGEN NEWS plus date, top left, top right when source labels own
  top left. Credit bottom right, Dave Dec 10, Source and Footage separate.
- Original title, data and close cards do transformation work. Purple
  shards, green circuitry, gold finish.
- Excerpts each at or below 8s and 10 percent of source, total at or
  below 30s per story. Segment table in code must match manifest.

## Workflow

1. Manifest plus SOURCES.md, run checker, note verdict and holds.
2. `bash scripts/prepare-assets.sh` pattern: ffmpeg trims into `public/`.
3. Cues and segments in `src/captions.ts` style, composition in `src/`,
   register in `src/Root.tsx`.
4. `npm test`, `npm run typecheck`, `npm run compositions`, render,
   ffprobe duration, extract frames and look at them.
5. File render, manifest, SOURCES.md and handoff to Drive relay. State
   clearance holds plainly, never file partial as finished.
