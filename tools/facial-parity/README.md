# Facial Parity Chain

A strict, local, free face-match check that runs on every Kaedra render
before it is offered for the Dressing Room. It replaces the eyeball check
with measured math: an ArcFace embedding cosine plus 32-point landmark
geometry, combined into one 0-100 parity score with calibrated bands.

## Models and licenses

All three models come from the InsightFace **buffalo_l** release (v0.7),
Apache-2.0. Downloaded from the InsightFace GitHub release (the
Hugging Face `deepinsight/insightface` file URLs returned 401).
The zip (`models/buffalo_l.zip`, 288 MB) is kept for provenance; only the
three files below are extracted and used.

| file | model | job |
|---|---|---|
| `det_10g.onnx` (16.9 MB) | SCRFD-10G | face detection, 5-point landmarks |
| `w600k_r50.onnx` (174 MB) | ArcFace ResNet50 | 512-dim face embedding |
| `2d106det.onnx` (5.0 MB) | JD-landmark | 106-point dense landmarks |

No paid APIs, no uploads, no secrets. CPU only, via onnxruntime 1.32.0,
numpy and Pillow from the fashion-native venv
(`~/workspace/fashion-native/.venv`). A single check takes about 4-6
seconds; a batch of 81 renders took about 80 seconds.

## Reference

The avatar is the facial reference, the same file used as the identity
reference for tonight's renders:

`~/workspace/avatars/avatar-1796630478239626575-0.webp`

Its embedding and its 32-point ratios are the baseline everything is
compared against. Run `parity.py reference` to print the baseline ratios.

## The math

### 1. Embedding cosine (identity)

The detected face is aligned to the ArcFace template with a similarity
transform from its 5 landmarks, cropped to 112x112, and embedded with
`w600k_r50` (512-dim, L2-normalised). Cosine similarity against the
avatar embedding:

- `cos = emb_render . emb_avatar`, range -1 to 1.
- Mapped to 0-100: `embed_score = clip((cos - 0.05) / (0.45 - 0.05), 0, 1) * 100`.
  So cos 0.05 scores 0 and cos 0.45 scores 100.

### 2. 32-point landmark geometry (distortion check)

The 106-point landmarks are reduced to a **32-point set** (below), and
17 scale-free ratios are computed from it (eye spacing, eye-to-mouth,
face width-to-height, jaw, nose, mouth and lip ratios, eye openness).
Each ratio is compared to the avatar's value for the same ratio:

- Relative deviation per ratio: `|r - r_avatar| / |r_avatar|`, clipped at 0.30.
- `geometry_score = 100 * (1 - mean(clipped deviation / 0.30))`.

Geometry is a distortion check, not an identity check: a different person
still scores about 87 on geometry, because human faces share proportions.
It catches a face whose proportions are wrong, not a face that belongs to
someone else. That is why it gets the smaller weight below.

### 3. Combined parity score

```
parity = 0.7 * embed_score + 0.3 * geometry_score
```

The embedding carries identity; geometry gets 0.3 because it cannot
separate people on its own.

### The 32-point set

Indices into the 106-point JD-landmark array. Left/right are as seen in
the image. Every index was verified by plotting the numbered 106 points
on the avatar face and cross-checked against the UniFace JD-landmark
documentation (which names 35/93 as the eye outer corners, 39/89 as the
inner corners, 52/61 as the mouth corners, 86 as the nose tip and 0 as
the chin). The 32 points were plotted on the avatar and on render 38
and confirmed to land on the named feature in both.

| # | name | 106-index | role |
|---|---|---|---|
| 1 | chin | 0 | chin tip |
| 2 | temple_left | 1 | left temple at eye level |
| 3 | temple_right | 17 | right temple at eye level |
| 4 | cheek_left | 12 | widest point, left cheek |
| 5 | cheek_right | 29 | widest point, right cheek |
| 6 | jaw_left | 5 | mid left jaw |
| 7 | jaw_right | 21 | mid right jaw |
| 8 | brow_left_outer | 43 | outer end, left brow |
| 9 | brow_left_inner | 46 | inner end, left brow |
| 10 | brow_right_inner | 97 | inner end, right brow |
| 11 | brow_right_outer | 101 | outer end, right brow |
| 12 | eye_left_outer | 35 | outer corner, left eye |
| 13 | eye_left_inner | 39 | inner corner, left eye |
| 14 | eye_left_upper | 41 | upper lid, left eye |
| 15 | eye_left_lower | 36 | lower lid, left eye |
| 16 | eye_right_outer | 93 | outer corner, right eye |
| 17 | eye_right_inner | 89 | inner corner, right eye |
| 18 | eye_right_upper | 95 | upper lid, right eye |
| 19 | eye_right_lower | 90 | lower lid, right eye |
| 20 | nose_bridge | 72 | top of the nose bridge |
| 21 | nose_tip | 86 | nose tip |
| 22 | nose_base_left | 77 | left nostril wing |
| 23 | nose_base_right | 83 | right nostril wing |
| 24 | nose_base_center | 80 | lowest point of the nose base |
| 25 | mouth_left | 52 | left mouth corner |
| 26 | mouth_right | 61 | right mouth corner |
| 27 | mouth_lower_center | 53 | bottom centre, lower lip |
| 28 | mouth_upper_center | 71 | top centre, upper lip |
| 29 | mouth_upper_left | 63 | left peak, cupid's bow |
| 30 | mouth_upper_right | 67 | right peak, cupid's bow |
| 31 | mouth_lower_left | 56 | lower lip, left of centre |
| 32 | mouth_lower_right | 59 | lower lip, right of centre |

The 106-point groups are: 0-32 contour, 33-42 left eye, 43-51 left brow,
52-71 mouth, 72-86 nose (86 is the tip), 87-96 right eye, 97-105 right
brow. The landmark model outputs 106 (x, y) in [-1, 1] relative to the
centre of the 192x192 aligned face, so pixel = (val + 1) * 96.

The 17 ratios computed from the 32 points:

- eye_spacing_per_face_width, eye_spacing_per_face_height
- eye_to_nose_per_face_height, eye_to_mouth_per_face_height
- nose_to_mouth_per_face_height, nose_to_mouth_per_eye_spacing
- mouth_width_per_eye_spacing, mouth_width_per_face_width
- nose_width_per_mouth_width
- jaw_width_per_face_height, chin_to_mouth_per_face_height
- brow_to_eye_per_face_height, brow_span_per_face_width
- nose_length_per_face_height, lip_height_per_mouth_width
- eye_open_left, eye_open_right (lid distance over eye width)

Face width is cheek-to-cheek (12 to 29); face height is brow midpoint
to chin; eye spacing is between the eye centres (mean of each eye's two
corners).

Known quirk: the brow endpoints (43, 46, 97, 101) sit on the visible
brow where the model places them, not on the anatomical brow tips; the
outer third of the brow is often under hair. The ratio is still
consistent between avatar and render because the same model places them
the same way, but brow_span is the least anatomical of the 17 ratios.

## Thresholds and calibration

Bands (in `parity.py`, `BANDS`):

| verdict | parity score | meaning |
|---|---|---|
| accept | >= 70 | offer for the Dressing Room |
| review | 50-69 | do not auto-offer; needs Dave's eyes |
| reject | < 50 | do not offer; regenerate once (see gate) |

Calibrated 2026-12-08 from real measurements, not guesses. The four
calibration renders are known good face matches; the negative control is
a real celebrity face, not Kaedra. Reproduce with `calibrate.py`; the
measured table is saved in `calibration/calibration.json`.

| case | cos | embed | geometry | parity | verdict |
|---|---|---|---|---|---|
| avatar vs itself | 1.000 | 100.0 | 100.0 | 100.0 | accept |
| render 28, thong front | 0.457 | 100.0 | 96.6 | 99.0 | accept |
| render 38, mini skirt front face-fix | 0.424 | 93.6 | 96.7 | 94.5 | accept |
| render 31, thong back over-shoulder | 0.412 | 90.6 | 87.5 | 89.6 | accept |
| render 22, premiere face-fix | 0.215 | 41.2 | 98.2 | 58.3 | review |
| Zendaya, Oscars pink gown (negative) | 0.013 | 0.0 | 87.4 | 26.2 | reject |

How the numbers were set:

- `embed lo=0.05, hi=0.45`: a different person is 0.013, the weakest
  genuine angled Kaedra face measured is 0.057, the premiere face-fix
  render 22 is 0.215, typical good renders are 0.39-0.47, and the
  avatar's own source photos are 0.62-0.88. lo sits just below the
  weakest genuine face; hi at the typical good-render level.
- `w_embed=0.7, w_geo=0.3`: geometry cannot separate people (Zendaya
  scores 87.4 on geometry), so the embedding carries the verdict.
- Bands 70/50: the lowest accept in calibration is 89.6 and the review
  case is 58.3, a 31-point gap; the reject case is 26.2, a 32-point gap
  below the review case. On the full 81-render directory the bands give
  53 accept, 13 review, 0 reject, 15 detection_failed (see below).
- Render 22 lands in review, not accept: it is a second-generation
  premiere shot with a tilted face (eye_tilt 0.324). Its geometry is
  near-perfect (98.2) but its embedding is weak (0.215). That is the
  chain doing its job: a face that drifted through two generations
  gets human eyes, not an automatic pass.

### Angle rule

A heavily foreshortened face (back view, low angle) gives the embedding
little face to work with, so a low cosine there is an angle limitation,
not proof of a different face. If a render would reject but the face is
turned (`nose_offset > 0.30` or `eye_tilt > 0.25`) and the geometry still
matches (>= 85), the verdict is upgraded to review with a note. This
rescues renders 11 (back studio, cos 0.076) and 25 (premiere low angle,
cos 0.057) from reject to review. A frontal different person (Zendaya:
nose_offset 0.008, eye_tilt 0.009) is not rescued by this rule.

### Detection check (skin fraction)

Before scoring, the chain checks that the detector actually found a
face: the fraction of skin-toned pixels (YCrCb Chai & Ngan range) in the
ArcFace-aligned 112x112 crop must be >= 0.45. Correctly detected faces
measure 0.48-0.75; mislocalised detections (hair, wall, logo) measure
0.05-0.38. Below 0.45 the verdict is `detection_failed`, not a score,
because a near-zero cosine there is a measurement error, not a different
face. 15 of the 81 renders in the directory fail this check, all of them
early renders Dave sent (03-06, 10, 13-19, 21) plus two trend variations
(57, 66). They need a re-render or an eye check, not a parity verdict.

Face selection: the subject face is the largest detected box, ties
broken by closeness to the image centre. Score alone is NOT used: SCRFD
once scored a pink wall at 0.858, above the real face at 0.683, on the
Zendaya negative-control photo. The negative control is therefore cropped
to Zendaya's face (`calibration/zendaya-face.jpg`) so the detector cannot
pick the wall.

## How to run it

All commands use the fashion-native venv (onnxruntime, numpy, Pillow):

```bash
VENV=~/workspace/fashion-native/.venv/bin/python
# one image, JSON report
$VENV parity.py check --image <render>
# a directory
$VENV parity.py batch --dir ~/workspace/your_files/kaedra-renders --out /tmp/batch.json
# the avatar baseline ratios
$VENV parity.py reference
# reproduce the calibration table
$VENV calibrate.py
```

## The gate

`gate.py` is the wrapper a render must pass before it is offered for the
Dressing Room:

```bash
~/workspace/fashion-native/.venv/bin/python gate.py <render>
```

Exit codes: 0 accept (offer it), 1 reject (do not offer), 2 review /
detection_failed / no_face (do not auto-offer, needs Dave's eyes).
It prints a one-line verdict with the scores, then the full JSON report.

Retry rule: on reject, regenerate ONCE with the avatar weighted harder
as the identity reference, re-run the gate, and if it still fails report
the score to Dave and stop. Never loop forever. The gate itself never
regenerates anything and never touches the Dressing Room; it only scores
and reports.

Verified end to end 2026-12-08: render 38 accept (exit 0, score 94.5),
render 22 review (exit 2, score 58.3), Zendaya reject (exit 1,
score 26.2), render 18 detection_failed (exit 2, skin 0.106).

## What it cannot do

- **Back views and over-shoulder shots.** When the face is turned away
  or heavily foreshortened, the embedding has little to work with and
  the cosine drops (renders 11 and 25 score 0.06-0.08 despite being
  Kaedra). The angle rule sends these to review instead of reject, but
  the chain cannot score them the same way as a frontal face.
- **Heavy occlusion and extreme angles.** Hair across the face, a hand
  or prop over the face, or a near-profile view will lower the cosine
  and may trip the detection check. Human eyes decide those.
- **Detection failures.** SCRFD mislocalises on some renders (15 of 81
  in the current directory, mostly the early renders Dave sent). The
  skin check catches these and reports `detection_failed` instead of a
  false low score, but it cannot fix the detection. A second, independent
  detector as a cross-check is the open fix for this.
- **It does not measure likeness beyond the face.** Outfit, pose, body
  and setting are out of scope; the fashion detector and the pose engine
  cover those. A render can pass the parity gate and still have the wrong
  outfit.
- **Geometry does not identify a person.** Two different people can have
  near-identical facial proportions (Zendaya scores 87.4 on geometry).
  The embedding is the identity signal; geometry only catches distortion.
- **AI-rendered faces are not photographs.** The ArcFace model was trained
  on real photos. Cosine values here run lower than on photo-to-photo
  matching (a good render is 0.39-0.47, not 0.6+). The thresholds are
  calibrated to renders, not to photos; do not apply photo thresholds.

## Files

- `parity.py` — detection, embedding, 106-point landmarks, 32-point
  geometry, scoring, CLI (`check`, `batch`, `reference`).
- `gate.py` — the Dressing Room gate wrapper with exit codes and the
  one-regeneration retry rule.
- `calibrate.py` — reproduces the calibration table, writes
  `calibration/calibration.json`.
- `calibration/calibration.json` — measured calibration scores.
- `calibration/zendaya-face.jpg` — negative control (Zendaya cropped to
  her face; source `~/workspace/fashion-native/redcarpet-test/zendaya-oscars-pink-gown.jpg`).
- `models/` — `det_10g.onnx`, `w600k_r50.onnx`, `2d106det.onnx`,
  `buffalo_l.zip` (source archive).
- `probe_det.py`, `plot_landmarks.py` — development probes used to verify
  the SCRFD decode and the 106-point layout; not part of the pipeline.
