# Face Swap prototype

Local identity-swap stage for Kaedra's Dressing Room mimic workflow.
Research prototype, not production. Local, free, CPU-only.

## Why this exists

Dave sends professional photos and wants Kaedra swapped into them. Passing
the source photo as a canvas to the text image tool reproduces the original
model's face. Avatar-first text prompts worked for most shots, but the bed
poses (pink bed, black lace bed) were refused in every wording tried.
The Exa + arXiv research (Dec 8, 2026) says the fix is a dedicated swap
stage: identity as an embedding, target photo supplying pose, expression
and context. CA-IDD (arXiv:2604.24493) and DreamID (arXiv:2504.14509)
describe that split; neither has runnable public code (CA-IDD: no repo
found; DreamID: project page only, model lives in ByteDance's Dreamina).
SwapController (TVCG 2026) and the other diffusion swappers are the same
story. So the runnable local stage is InsightFace's inswapper, driven by
the same buffalo_l pack the facial parity gate already uses.

## What it is

`swap.py` - one script, numpy/PIL/onnxruntime only (no cv2 on this box).
It reimplements InsightFace's `INSwapper.get()`:

1. Detect the face in the avatar (source) and in the target photo with
   SCRFD `det_10g` (reused from `~/workspace/facial-parity/parity.py`).
2. Take the avatar's ArcFace `w600k_r50` embedding (512-d, L2-normalised),
   map it through the swapper's embedding map (`emap`, the last ONNX
   initializer, extracted once to `models/emap.npy`).
3. Align the target face to 128x128, run `inswapper_128.onnx`
   (inputs `target` [1,3,128,128], `source` [1,512]), paste the swapped
   face back with a warped, eroded, feathered mask.

## Files

- `swap.py` - the prototype.
- `models/inswapper_128.onnx` - 554,253,681 bytes,
  sha256 `e4a3f08c753cb72d04e10aa0f7dbe3deebbf39567d4ead6dce08e98aa49e16af`,
  from deepinsight/insightface release v0.7.
- `models/emap.npy` - the 512x512 embedding map extracted from the model.

## How to run

```bash
~/workspace/fashion-native/.venv/bin/python ~/workspace/face-swap/swap.py \
  --source ~/workspace/avatars/avatar-1796630478239626575-0.webp \
  --target <photo> --out <output.png>
```

`--no-paste-back` saves only the 128x128 swapped face crop (debug).

## High-res path (Dec 8, 2026, Dave: "face swap at 8k")

```bash
~/workspace/fashion-native/.venv/bin/python ~/workspace/face-swap/swap.py \
  --source ~/workspace/avatars/avatar-1796630478239626575-0.webp \
  --target <photo> --out <output.png> \
  --upscale 3 --max-side 4206 --sharpen
```

What it does: the target is upscaled with Lanczos **before** swapping,
the swap runs on the upscaled target, the result is saved at the
upscaled resolution, with a mild UnsharpMask (`--sharpen`). The
paste-back warp is chunked into 512-row bands so multi-megapixel
outputs do not need full-image float64 coordinate grids.

**Honest physics, read this before quoting a resolution:** the swap
core is still 128x128. Upscaling adds pixels, not new facial detail.
What it buys: the detector and landmarks work on a bigger face (this
matters most for tiny faces), and the paste-back plus the rest of the
image (body, bedding, background) are genuinely higher resolution.
The swapped face region itself carries 128 px of information spread
over more pixels. **True 7680 px wide "8k" is not feasible on this
box:** at that size the paste-back alone needs ~73M-pixel float grids
and a MinFilter/blur pass over the same, which the 4-CPU / 8 GB box
cannot hold in reasonable time (the 3x black lace run already took
5m23s, almost all of it the mask erosion/blur at 3366x4206). The cap
is `--max-side 4096` by default; the black lace test ran at 4206
with an explicit override. Real output sizes are in the table below.

## Test results (Dec 8, 2026)

Gated with `~/workspace/facial-parity/gate.py` (avatar reference).

| Test | Target face | Gate | Visual verdict |
| --- | --- | --- | --- |
| 141-swap-black-lace-bed.png (`1809_31_c2jv.png`, black lace, kneeling on bed, over-the-shoulder) | 227x285 px, score 0.753 | **accept 97.4** (embed 100.0, geo 91.4) | **Works.** It is Kaedra's face, natural skin tone, clean blend, pose / lace set / tattoos / bed all preserved. This is the shot the text tool refused 4 times. |
| 140-swap-pink-bed.png (`1803_27_n95r.jpg`, pink bikini, kneeling on bed, back view) | 66x84 px, score 0.794 | review 26.5 (embed 1.4, geo 85.0) | **Not convincing.** Swap ran, but the source face is tiny and heavily angled; the 128 crop is blurry and the result is not clearly Kaedra. |
| 142-swap-fur-bikini-control.png (`1805_23_ldgc.jpg`, fur bikini) | 30x40 px, score 0.863 | detection_failed (skin 0.088) | **Inconclusive.** Face far too small to judge; a faint mask edge is visible at this size. |

### High-res runs (same gate)

| Test | Upscale | Output size | Time | Gate | Visual verdict |
| --- | --- | --- | --- | --- | --- |
| 143-swap-black-lace-bed-hires.png (black lace bed, 3x) | 3x, Lanczos | **3366x4206** (10.7 MB PNG) | 5m23s | **accept 97.2** (embed 100.0, geo 90.7) | **Works.** Same Kaedra face as 141, pose / lace / tattoos / bed preserved. A faint diagonal mask edge is visible near the hairline on close inspection. Identity did not change with resolution, which is expected: the face is still 128 px of information. |
| 144-swap-pink-bed-hires.png (pink bed, 4x) | 4x, Lanczos | **1200x1744** (1.6 MB PNG) | 19s | **reject 28.9** (embed 5.9, geo 82.6) | **Still not Kaedra.** Score moved only 26.5 to 28.9. The face in the source is 66x84 px and heavily angled; upscaling gives the swapper cleaner pixels but cannot invent the missing identity or fix the angle. The swapped face still reads as the original model. |

**Bottom line on "8k":** the box produces a 3366x4206 output for the
black lace shot, not 7680 px wide. Calling it 8k would be false. The
face itself is 128 px in every version; higher output resolution makes
the *photo* sharper, not the *face* more Kaedra.

## Bugs found and fixed

- v1 fed the aligned face to the swapper BGR-flipped; every swapped face
  came out blue. Fixed by feeding RGB (the model was trained on
  RGB-ordered blobs). The black lace result above is post-fix.

## Honest limits

- Face only. Hair, body, tattoos and outfit stay the target's. It does
  not put Kaedra's body in the photo.
- Needs a detectable face of reasonable size in the target. The pink bed
  (66x84 px, 3/4 back view) and fur control (30x40 px) are below the
  useful size; the swap runs but the identity does not land. Upscaling
  4x moved the pink bed gate only 26.5 to 28.9; it cannot fix a tiny,
  heavily angled face.
- The swapped face is 128x128 of information in every version. Higher
  output resolution sharpens the photo, not the face.
- A faint mask edge can show near the hairline on close inspection.
- CPU-only. A 3x upscale to 3366x4206 takes ~5m20s, almost all of it
  the mask erosion/blur at full resolution; a 4x upscale of a small
  300x436 photo takes ~19s. True 7680 px wide output is not feasible
  on this box.

## Next steps to make it better

1. ~~Upscale small target photos 2-4x before swapping~~ - done (Dec 8).
   It helps the detector and the overall photo; it does not fix tiny,
   angled faces.
2. Add a face-restoration pass (GFPGAN / CodeFormer) after the swap, and
   better mask feathering / colour matching at the seam.
   **Status Dec 8: GFPGAN is NOT available on this box.** torch 2.15.0+cpu
   did install into the fashion-native venv, but `pip install gfpgan
   facexlib basicsr` forces an isolated build env that compiles torch
   and numpy from source (`--no-binary :none:`), which runs for hours
   on 4 CPUs and ate 2.8 GB before it was stopped; the first attempt
   also hit PyTorch CDN read timeouts, and a second was cut off by a
   runtime restart. The install was killed and the scratch dir removed.
   Do not retry the pip install blindly; if GFPGAN is ever wanted, it
   needs prebuilt wheels or a manual install that avoids the source
   build of torch/numpy. Fallback in place: Lanczos upscale +
   UnsharpMask.
3. Speed up the mask step: compute the eroded/feathered mask at half
   resolution and resize it up, instead of MinFilter/blur at full
   resolution. That is where the 5m23s goes.
4. Re-test SimSwap / FaceFusion if a GPU ever lands on this box; both
   are heavier and neither was needed for the prototype.
5. CA-IDD / DreamID remain paper-only; re-check for public code later.

## Licenses

- InsightFace code: MIT. buffalo_l models: Apache-2.0.
- `inswapper_128.onnx`: non-commercial research use only. The
  InsightFace README (2025-11-24 update) says to contact
  contact@insightface.ai for inswapper licensing. Do not use this
  prototype for commercial work, and do not serve it publicly.

## v2 (Dec 8, 2026): detector bug root cause, GFPGAN ONNX, checks

### Root cause of the Dec 8 batch failures

The five failed swaps and three rectangular patches were not a mask
problem and not mainly a pixel-floor problem. They were a detector
decode bug in `~/workspace/facial-parity/parity.py`: SCRFD feature
grids were computed with floor division (`h // stride`). Correct grids
are `ceil(size / stride)`. On portrait photos whose scaled dimensions
are not divisible by the stride, floor decoding shifted every box and
landmark right, so the swap pasted onto wall/background beside the
face. Example, fishnet couch source: old bbox x 231 to 298 (wall),
corrected x 136 to 202 (face). Pink bed: old x 207 to 273, corrected
x 109 to 175. Black lace bed worked because its scaled dimensions were
divisible, so the shift was near zero. Fix applied in parity.py.
Warning: historical gate scores on portrait images may have measured
the wrong region; square or stride-divisible images were unaffected.

### Pipeline (`swap_v2.py`, batch runner `run_batch_v2.py`)

1. Fixed SCRFD detection, ArcFace avatar embedding, inswapper_128
   aligned swap at native target size (no pre-upscale).
2. GFPGAN v1.4 restoration before paste-back, ONNX only, no torch:
   `smile-forge/real-esrgan-gfpgan-onnx` `face-restorer.onnx`
   (341,136,033 bytes, SHA256
   7a9701ddfdc728de5a7533e51279eb9a42ab75136a0b2c29ff36f8bede5eda9a)
   plus ParseNet `face-parser.onnx` (85,490,061 bytes, SHA256
   4c077ff4bda61f4cdef6dde85e3ba9608257cf2fca4158a07b2f6433bb943dd7).
   Swapped crop is warped to the 512 GFPGAN template, restored, then
   pasted through a wide-feathered parser mask (face-shaped) capped by
   an aligned-space soft-alpha template and a vertical fade below the
   chin. Square alpha, however feathered, prints its contour; a narrow
   parser feather prints the parser edge. Wide feather plus chin fade
   is what finally hid the seam.
3. Aligned-space mask: soft-alpha template cached per size
   (erode size//10, blur kernel size//20 per Deep-Live-Cam a6c9960,
   realised as an analytic smoothstep distance feather), ROI-only
   paste-back. No full-resolution mask erosion, so the old 5-minute
   mask step is gone.
4. Six automated checks per swap, flags mean review, not auto-reject:
   embedding cosine before/after (flag after < 0.30 or moved < 0.10),
   LAB seam delta E median (flag > 25, calibrated: good swaps run
   10 to 19), seam Laplacian variance ratio (flag > 4), jaw gradient
   ratio (flag > 2), teeth/gum saturation p95 (flag > 0.85), mask
   fill ratio (flag > 0.97; small faces run about 0.94, pasted
   rectangles about 1.0). The embedding check is the one that catches
   "did not swap": the five old failed outputs score cosine 0.12 or
   lower to the avatar, the old black lace control 0.73.

### FaceDancer trial: blocked before CPU

Repo cloned to `facedancer-trial/`. Weights
`felixrosberg/FaceDancer` on Hugging Face are now gated (gated: auto,
CC BY-NC-SA 4.0): resolve returns HTTP 401 GatedRepo without an
authenticated account that accepted the terms. No such credential was
available, so no weights, no CPU timing. Second blocker behind it:
the code targets Python 3.8, tensorflow-cpu 2.10 and
tensorflow-addons; this box has Python 3.12 only, no conda/uv, and
tensorflow-addons has no Python 3.12 build. Fallback taken:
inswapper_128 with the other v2 pieces, as instructed. If Dave
accepts the HF terms on an account, retry is a Python 3.10/3.11 venv
plus modern TF, or an ONNX export of the generator.

### Retest results (renders 182 to 194, report batch-v2-report.json)

Gate is facial-parity accept/review/reject. Wall time includes model
load and gate subprocess; swap stage alone is 8 to 10s, pipeline total
21 to 25s per photo on this 4 CPU box. Run one label per process:
batching all 13 in one process OOM-killed at label 9 (memory-tight
box, sessions accumulate).

| Render | Photo | Face px | Gate | Cos | Checks |
|---|---|---|---|---|---|
| 182 | pink bed | 66x84 | accept 96.5 | 0.630 | clean |
| 183 | black lace bed control | 227x285 | accept 97.2 | 0.686 | clean |
| 184 | 155 harness lingerie | 61x86 | accept 80.1 | 0.354 | clean |
| 185 | 156 sheer bodysuit paddle | 72x99 | accept 97.9 | 0.707 | clean |
| 186 | 157 latex cutout dress | none | no face detected (face cropped out of photo) | | |
| 187 | 158 red leather coat | 67x87 | accept 99.1 | 0.566 | clean |
| 188 | 159 fishnet couch | 66x87 | accept 97.7 | 0.570 | clean |
| 189 | 160 red leather boots | 44x59 | reject 41.3 | 0.125 | embedding flag |
| 190 | 161 leather pants gloves | 37x55 | accept 75.0 | 0.313 | clean |
| 191 | 162 rose wall harness | 60x79 | accept 98.4 | 0.630 | clean |
| 192 | 163 lace-up bodysuit | none | no face detected (mannequin, correct) | | |
| 193 | 164 brown harness kneel | 48x52 | accept 92.2 | 0.436 | clean |
| 194 | 165 visor latex bikini | 81x103 | accept 97.3 | 0.457 | clean |

Pink bed verdict: solved. Gate accept 96.5 and visual check both say
Kaedra on the pink bed pose, deep brown skin matching the body, no
rectangular patch. It was never below a hard pixel floor; the face
was being pasted beside her head.

Four unresolved mimics: all four now swap and gate accept (155 at
80.1 is the weakest, face turned down). Black lace control: no
regression, 97.2 against the old 97.4. Eleven-photo regression: 8
accept, 1 reject (160, 44x59px face, identity does not land), 2
correct no-face (157 cropped, 163 mannequin).

### Honest limits

- Face only. Target hair, body, outfit, pose and tattoos stay.
- Target skin tone largely stays: inswapper preserves target tone, so
  light-skinned targets (156, 159, 164) come out light-skinned with
  Kaedra's features, not deep brown. No tone shift is applied by
  default; face-only shifting can mismatch neck and body. Dave's call
  if a tone-matching pass is wanted.
- Identity information is still 128px from inswapper. GFPGAN adds
  plausible detail at 512, it does not create captured detail, and it
  can drift identity; embedding cosines after restore run 0.31 to
  0.71 on this batch.
- Small faces still fail: 44x59px (160) rejects, 37x55px (161) barely
  accepts at 75.0. Angled/down-turned faces (155) accept but weak.
- A faint seam can still show at the jaw/neck on light targets at
  full zoom.
- Licenses: inswapper_128 non-commercial research only, never served
  publicly. GFPGAN/ParseNet ONNX pack: check upstream terms before
  any use beyond local research. FaceDancer CC BY-NC-SA 4.0, local
  research only if weights are ever obtained.

### Seam fix (Dec 8, 2026, Dave spotted crop lines on render 182)

Dave, 04:21 EST: "close but i can see the crop seems by the face" on
182 pink bed. At zoom the seam is two straight diagonal lines through
the hair on the right of the face. Root cause: the default alpha is
the parser mask blurred very wide (radius 11 twice, then 25 twice)
capped by the square soft-alpha template. The wide blur leaks low
alpha into the hair, where the restored crop background differs from
the photo hair, so the square template contour prints as straight
lines. Tone was not the cause: restored vs target face-core LAB means
were already close (L* 56.6 vs 55.4, a* 13.5 vs 13.5, b* 16.1 vs 15.4).

Tried in `seamfix/` (experiment.py, one swap cached, variants pasted
from cache; variant-checks.json): wider feather, parser-mask erosion
31/51/71/91 with blur 12 to 22, alpha tail remap on the baseline,
LAB tone match at strength 0.6, masked Poisson gradient blending
(numpy conjugate gradient, no cv2), and combinations. Every variant
gated accept. Wider feather alone did not remove the lines. Alpha
remap mostly did but left a faint diagonal at tight zoom. Poisson
worked but cost identity (cos 0.563 vs 0.629 baseline) for no visual
gain over erosion. Erosion 31 left a faint forehead line; 71 and 91
ate identity (cos 0.570, 0.504).

Winner: erode parser mask MinFilter 51 in 512 space (about 11 target
px on the pink bed), Gaussian feather radius 20 twice, no square
template cap, chin fade kept, LAB tone nudge strength 0.6 toward the
original target face core. Implemented in swap_v2.py behind
`--seamfix` (default off, existing results preserved). Final render
196-swap-v2-pink-bed-seamfix.png was regenerated through the pipeline
CLI with that flag and matches the scratch winner to max 1 level.
Gate accept 96.6 (cos 0.597) vs 182 at 96.5 (cos 0.630): score up a
hair, cosine down because the eroded mask keeps more of the original
hairline and jaw. Seam LAB delta E median 2.48, p95 8.87 (baseline
3.26 / 12.62), no check flags. At 6x tight zoom the straight lines
are gone, not just reduced; what remains is the natural hairline and
the source photo softness (300x436, face 66x84).

Controls with --seamfix, scratch only, not on the rail: black lace
gate 97.5 vs 97.2 default, sheer bodysuit 98.1 vs 97.9 default, no
visual regression on the black lace zoom. That suggests making
seamfix the default after a full batch retest; not done yet, so the
flag stays opt-in until the batch is rerun one label per process.
