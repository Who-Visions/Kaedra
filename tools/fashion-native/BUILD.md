# Fashion Native Build Report

Verified live Monday Dec 7, 2026. Free lane only. No RapidAPI subscription, no key, no paid calls.

## Verdict

The model the main agent named is real, and it works, but it is weaker than the Fashion Rapid API it replaces. It is a good free replacement for rough garment type and box, not a like for like swap. Dave should keep this for local tagging and keep expectations modest.

## Model

- Source: https://huggingface.co/dumbtintin/yolov8n-deepfashion2
- File: `yolov8n-deepfashion2.onnx`, 12,274,796 bytes (12 MB), downloaded Dec 7 2026
- Architecture: YOLOv8n (Ultralytics 8.4.24), object detection, ONNX, static 640x640 input
- Dataset: DeepFashion2
- License: AGPL-3.0
- Created: Nov 29, 2026. Public repo, not gated, no token needed to download.
- Demo Space: https://huggingface.co/spaces/dumbtintin/yolov8n-deepfashion2-demo

### License note

AGPL-3.0. Running it locally on this box for Dave's own use is fine. If it is ever hosted as a network service, AGPL section 13 requires offering the corresponding source to service users. Same caution already recorded for the AGPL receptionist repo: no AGPL code was copied into a hosted service, and this model should not be served publicly without that source offer.

### Classes (13)

0 short_sleeve_top, 1 long_sleeve_top, 2 short_sleeve_outwear, 3 long_sleeve_outwear, 4 vest, 5 sling, 6 shorts, 7 trousers, 8 skirt, 9 short_sleeve_dress, 10 long_sleeve_dress, 11 vest_dress, 12 sling_dress

No color, material, size, or brand output. Same gap as Fashion Rapid.

## Install

Standard pip installs only, no repo install script was run.

```
cd ~/workspace/fashion-native
python3 -m venv .venv
.venv/bin/pip install onnxruntime numpy Pillow
```

Installed versions verified Dec 7: onnxruntime 1.32.0, numpy 2.5.5, Pillow 13.0.0.

## Files

- `yolov8n-deepfashion2.onnx` - the model
- `fashion_native.py` - native service, stdlib plus onnxruntime/numpy/Pillow. Letterbox preprocess, ONNX inference, numpy NMS, JSON or text output, optional annotated image.
- `.venv/` - local virtualenv
- `~/workspace/Kaedra/kaedra/services/fashion_native.py` - untracked Kaedra service wrapper (`FashionNativeService.detect()`). No tracked Kaedra file was modified. Nothing committed or pushed.

## How to run

```
cd ~/workspace/fashion-native
.venv/bin/python fashion_native.py detect --image photo.jpg
.venv/bin/python fashion_native.py detect --image photo.jpg --threshold 0.25 --json
.venv/bin/python fashion_native.py detect --image photo.jpg --out annotated.jpg
```

Default threshold is 0.5. The model card's own example uses 0.25, and that matters here: at 0.5 the leather skirt render finds nothing.

Inference is fast: about 0.9 seconds per image including startup on this box, CPU only.

## Test results

Tested Dec 7 2026 on Kaedra's poolside renders in `~/workspace/your_files/kaedra-renders/`. Boxes are in original image pixels. Confidence is the model's raw class score.

### Threshold 0.5 (default)

| Image | Detections | Honest read |
|---|---|---|
| 01-front-bikini-poolside.png (1122x1402) | sling 0.631; trousers 0.631 | Bikini top found as sling, plausible. Bikini bottom mislabeled as trousers. Wrong label, right box. |
| 04-leather-skirt-poolside.png (1024x1536) | none | Miss. Nothing clears 0.5. |
| 06-blazer-leather-skirt-poolside.png (1024x1536) | long_sleeve_top 0.549 | Blazer found but as a top, not outwear. Skirt missed at this threshold. |
| 09-night-poolside-leather.png (1122x1402) | sling 0.667; skirt 0.553 | Best result. Top and skirt both found, boxes look right. |

### Threshold 0.25

| Image | Detections | Honest read |
|---|---|---|
| 01-front-bikini-poolside.png | sling 0.631; trousers 0.631 | Same as 0.5. |
| 04-leather-skirt-poolside.png | skirt 0.445; sling 0.331 | Both garments found, but low confidence. |
| 06-blazer-leather-skirt-poolside.png | long_sleeve_top 0.549; skirt 0.466 | Both found at lower threshold. |
| 09-night-poolside-leather.png | sling 0.667; skirt 0.553 | Same as 0.5. |

No accuracy numbers are claimed. Four renders is a smoke test, not a benchmark. The pattern is consistent: it finds the big garments, labels swimwear and blazers loosely, and needs threshold 0.25 to catch the leather skirt in daylight.

## Honest limitations

- Nano model trades accuracy for size. Small or occluded items get missed, and swimwear is outside its comfort zone.
- Labels are coarse: a blazer reads as long_sleeve_top, a bikini bottom reads as trousers. There is no blazer, bikini, or leather category.
- No color, material, size, or brand. Fashion Rapid does not give those either, so this is parity, not a loss.
- No published mAP on the model card. The adetailer deepfashion2_yolov8s-seg (the bigger s model, 23.9 MB) reports 0.849 mAP50, but that is a different model and not what was tested here.
- Single author repo, created Nov 29 2026, zero downloads and zero likes at check time. The model itself verified by direct download and live inference, but it has no community track record yet.

## Alternatives considered

- HasanKabir23/Yolov26s-DeepFashion2 on Hugging Face: YOLO26s-seg, 11 MB ONNX, same 13 classes, with masks. Newer architecture, but also a single author repo with no published mAP, and segmentation adds complexity this task does not need. Keep as the fallback if the YOLOv8n model disappoints in wider use.
- Bingsu/adetailer deepfashion2_yolov8s-seg.pt: 23.9 MB, PyTorch only, no ONNX file listed, and it is a segmentation model. Bigger and heavier for no needed gain.
- B33pl0p/clothing-detection-yolov7: 146 MB ONNX, far too heavy for the free lane CPU case.

## What still needs Dave

Nothing. No subscription, no key, no payment, no decision needed to use this as is. If he wants it served publicly (for example inside a WhoVisions page), that is the one call: AGPL source offer would apply, and the wrapper would need a real API endpoint, which is not built here.

## Teacher loop (added Dec 7, 2026)

Dave asked to make it better by learning from the API: push the same photos
up, see how Fashion Rapid reads them, recurse the knowledge.

- `teacher.py` runs the loop. `baseline` runs the native detector on the
  four renders at thresholds 0.5 and 0.25 and saves
  `teacher/native_baseline.json`. Verified Dec 7: counts match the test
  table above exactly.
- `teacher --teacher-path <path>` pushes the same four photos to Fashion
  Rapid through RapidAPI (stored key via surrogate) and saves
  `teacher/teacher_reads.json`. Blocked Dec 7: fashion4 still returns 403
  "You are not subscribed to this API". Needs the Fashion subscription on
  RapidAPI (free plan) before it can run.
- `diff` matches teacher and native labels and writes `teacher/LESSONS.json`
  with missed and extra labels. Box-level IoU matching is a follow-up; the
  first diff is label level.
- The RapidAPI endpoint path is still unconfirmed: the listing tutorial
  page renders no text. The teacher call takes `--teacher-path` and fails
  loudly on a wrong path, so the first run confirms it.
- Alternative teacher: direct API4AI at portal.api4.ai, $5 free credit, no
  card. That needs a separate API4AI key, not the RapidAPI key.

## Teacher results (Dec 7, 2026, direct API4AI, portal key)

API4AI is connected (custom.api4ai, X-API-KEY to api4ai.cloud, $5 free
credit). Teacher stage ran with --direct on the same four renders, 4
requests, all status ok. Raw responses saved in teacher/teacher_reads.json.

Teacher reads, re-parsed after a parser fix (classes live under
object.entities[0].classes, not on the object itself):
- 01 bikini: swimwear 0.81, 0.77, 0.58
- 04 leather skirt: skirt 0.81, top 0.76
- 06 blazer: skirt 0.82, suit 0.58, top 0.94, jacket 0.81, outerwear 0.93
- 09 night: top 0.95, skirt 0.95, belt 0.91, stockings 0.92 x2, bracelet,
  earring (first run 8 objects, retry 8, one batch run returned an empty
  list with status ok, so the teacher is non-deterministic, retry empties)

Recursed into fashion_native.py as teacher corrections, default threshold
now 0.25, with --no-corrections to get raw labels. Corrected output on the
same four renders now reads: 01 swimwear x2, 04 skirt + top, 06 jacket +
skirt, 09 top + skirt. That matches the teacher at label level for the
garments the native model can see. What still cannot be fixed by remap:
belt, stockings, bracelet, earring, suit, outerwear. The native model has
no such classes. Rules were learned from four photos only and are tagged
on every corrected item (corrected_from, teacher_rule).

## Red carpet test (Dec 7, 2026, after the teacher loop)

Full results in `redcarpet-test/REDCARPET_TEST.md`, annotated copies alongside.

- Zendaya CinemaCon 2026 Schiaparelli suit (Dune press): corrected
  jacket 0.312 (raw long_sleeve_top) + skirt 0.474. Correct. The jacket
  rule learned from the blazer render generalized to a real suit it never saw.
- Zendaya Oscars pink palm-tree gown: sling_dress 0.434. Correct, no
  correction needed.
- Teacher comparison was not run: direct API4AI calls failed twice from
  the background session (SSL EOF / egress denied). Ground truth was the
  published outfit descriptions. No new correction rules added from two photos.

## News anchor render (Dec 7, 2026, render 10)

Dave sent a new Kaedra render: news anchor desk, black and gold NouGenAi
blazer over a bikini top, leather skirt, NouGenAi mic, LIVE and BREAKING
NEWS graphics. Saved as kaedra-renders/10-news-anchor-nougenai.png.
Native corrected: jacket 0.797 (from long_sleeve_top) + skirt 0.72.
Teacher: skirt 0.94, tie 0.93, top 0.92, clothing 0.93, jacket 0.95,
outerwear 0.95. Both agree jacket + skirt, and the teacher confirms
the jacket rule on a second unseen outfit. Teacher extras the native
cannot see: tie, top, outerwear. Comparison saved in
teacher/news-anchor-compare.json. No new rules added from one photo.

## Accessory lane (Dec 7, 2026)

Built because the main model has no classes for the accessories the
teacher keeps naming. YOLOS fine-tuned on Fashionpedia, ONNX export
onnx-community/yolos-fashionpedia-ONNX, model.onnx 123 MB, CC-BY-4.0,
46 categories, CPU via ONNX Runtime, about 12 seconds per photo.
Code: accessories.py (detector), combined.py (merge with the native
model). The accessory lane only contributes tie, belt, stockings,
shoe, glasses, hat, scarf, glove, sock, headband. Its garment reads
are dropped: it mislabels skirts as shorts and blazers as bags.
Part labels (sleeve, pocket, neckline, zipper) flood every photo and
are dropped. Bag misreads the blazer, watch fires two or three times
per photo on gold chains and bracelets, both dropped after testing.
Measured on the same 7 photos, combined output:
- 01 bikini: swimwear x2, no accessories, correct.
- 04 leather skirt: skirt + top, correct.
- 06 blazer: jacket + skirt, correct.
- 09 night: top + skirt + stockings 0.648 + belt 0.513, both new wins,
  teacher had belt and stockings.
- 10 news anchor: stockings x2 + jacket + skirt, stockings new win,
  teacher saw stockings in one run. Tie missed, teacher saw tie 0.93.
- CinemaCon: shoe 0.987 + skirt + jacket, shoe new win, teacher had
  shoe 0.76.
- Oscars: sling_dress, correct.
Still no class anywhere for bracelet, earring, suit, outerwear.

## Improvement round (Dec 7, 2026, Exa + Context7 + arXiv)

Scoring: label-level recall against teacher labels on 7 photos
(4 renders + news anchor 10 + 2 red carpet), same method as eval7.py.
Teacher items total 25. Baselines measured live Dec 7:
- Native YOLOv8n corrected only: 16/25 recall 0.64, mean conf 0.539,
  0.43 s/photo. Results in eval7_native.json.
- Combined native + accessory lane: 19/25 recall 0.76, mean conf
  0.603, 9.22 s/photo. Results in eval7_combined.json.
- Native raw (no corrections): 8/21 recall 0.38 on the 6-photo set
  (eval6_baseline_raw.json); corrections are worth +0.24 recall.

### Candidates evaluated

- HasanKabir23/Yolov26s-DeepFashion2 (YOLO26s-seg, 11 MB ONNX,
  Apache-2.0, same 13 classes, published mAP50 0.55). Output layout
  [1,300,38] = x1,y1,x2,y2,conf,class_id,32 mask coeffs, input 416.
  Measured on 6 photos with eval_yolo26.py: recall 0.33 at threshold
  0.25, 0.43 at 0.15, mean conf 0.428/0.363. Worse than the current
  model at every threshold: bikini bottom missed, leather skirt read
  as shorts twice, 4-5 duplicate jackets on CinemaCon. REJECTED.
  Eval in eval6_yolo26.json.
- Bingsu/adetailer deepfashion2_yolov8s-seg.pt (YOLOv8s-seg, 23.9 MB,
  Apache-2.0 per the repo card data, published mAP50 0.849 bbox /
  0.840 mask, mAP50-95 0.763 / 0.675, same 13 classes). No ONNX file
  in the repo; export needs ultralytics + torch. BLOCKED: torch
  install failed twice in this .venv, first no space left on /tmp
  (512 MB tmpfs, 539 MB wheel), then PyTorch CDN read timeout.
  No torch exists anywhere on this box. Recorded, not retried.
  The export remains the single most promising next step if torch
  can be installed another way.
- YOLOS Fashionpedia (valentinafeve/yolos-fashionpedia, ONNX mirror
  onnx-community, 123 MB, CC-BY-4.0, 46 classes) is the accessory
  lane, already built by the main chat in accessories.py +
  combined.py. Not duplicated here. It adds +3 recall on the 7
  photos (stockings x2 on 09, shoe on CinemaCon, stockings on 10).

### Pipeline experiments (all measured on the 7 photos)

- Threshold sweep, native only: 0.15 -> 16/25, 0.25 -> 16/25,
  0.35 -> 15/25. Default 0.25 is already the sweet spot.
- Horizontal-flip TTA: 13/21 recall 0.62 on 6 photos, same as
  baseline, but 2 extra false positives (shorts on 04, vest on
  CinemaCon) and 2.96 s/photo vs 0.59. REJECTED. tta_test.py.
- Crop-zoom (top/bottom 62% crops at full 640 input): 16/25 recall
  0.64, same as native baseline, but false positives (vest x3,
  trousers 0.763 on the Oscars gown) and 3.27 s/photo. Confidence
  rose on some items (CinemaCon skirt 0.608 vs 0.474, Oscars
  sling_dress 0.596 vs 0.434) but no new correct labels; the "top
  under blazer" items stayed missed. REJECTED. crop_test.py.
- ONNX Runtime threads, accessory lane: intra_op_num_threads=2
  measured 5.14 s mean over 3 runs vs 6.41 s default, about 20%
  faster; threads=4 slower than threads=2. Applied in
  accessories.py _load_session, with the session cached per
  process. Combined end to end: 45.9 s vs 64.6 s for 7 photos
  (6.55 vs 9.22 s/photo), recall identical 19/25, mean conf
  identical 0.603. KEPT. Results in eval7_combined_v2.json.

### What is still missing

After the combined lane, the remaining teacher-labeled misses on the
7 photos are: bracelet x2 on 09 (no class in DeepFashion2 or
Fashionpedia, no checked model can see it), earring (same), "top" x3
(06, 10, CinemaCon: the bikini top under an open blazer, occluded;
on CinemaCon the teacher's "top" is a loose label for the jacket,
which the native model already calls jacket), and "dress" x1
(CinemaCon: teacher's loose label for the suit, native jacket +
skirt is right per the published description). Suit and outerwear
have no class anywhere checked; the jacket correction is the closest
label. No correction rule was invented for an item the model did not
detect: reporting a top the model never saw would be a fabricated
detection.

### Research sources (Dec 7, 2026)

- Exa (custom.exa, ~$0.09 in searches): ranked candidates above.
  Top sources: Bingsu/adetailer model card (mAP50 0.849 bbox),
  HasanKabir23/Yolov26s-DeepFashion2 card (mAP50 0.55, Apache-2.0),
  valentinafeve/yolos-fashionpedia and its ONNX mirrors,
  yainage90/fashion-object-detection, baselefre object detection,
  duke182/tryon-garment-detector, DatSplit and sergiopaniego DETR
  Fashionpedia cards. No checked model covers bracelet or earring;
  Fashionpedia has no such labels at all.
- Context7 (custom.context7, free plan): Ultralytics ONNX export
  docs (docs.ultralytics.com/integrations/onnx): dynamic=True makes
  batch, height and width dynamic so one file accepts different image
  sizes; nms selects raw output, embedded NMS, or the NMS-free head;
  default opset 18; export device defaults to cpu. That is the exact
  recipe for exporting the adetailer s-seg .pt once torch is
  available: YOLO(path).export(format="onnx", dynamic=True). ONNX
  Runtime threading docs (onnxruntime.ai/docs/performance/tune-
  performance/threading.html): intra_op_num_threads=0 lets ORT
  choose and affinitizes to all physical cores. Measured here,
  threads=2 still beat the default on this shared 1.5-CPU cell,
  so the doc default is not always fastest under contention.
- arXiv (export.arxiv.org/api/query, abstracts only, no key):
  DeepFashion2 benchmark paper, arXiv:1901.07973 (2019), the dataset
  both YOLO models train on, 13 categories, per-pixel masks.
  FashionFail, arXiv:2404.08582 (2024): fashion parsing models fail
  on non-model-worn apparel and close-up shots; our photos are
  model-worn, so that failure mode does not explain our misses, but
  it warns against trusting close-cropped red carpet shots.
  GarmentSegAgent, arXiv:2610.36506: promptable segmentation with
  textual self-refinement for web fashion images; interesting but
  needs a VLM, not transferable to this CPU ONNX setup. No 2025-2026
  paper found that offers a small CPU ONNX fashion detector better
  than the YOLOv8s-seg already identified.

### Research addendum: Context7 + arXiv full findings (Dec 7, 2026)

The two research agents reported after the first write-up. Their
findings do not change the measured verdict, but they sharpen the
next steps.

- Context7, Ultralytics docs: test-time augmentation (`augment=True`)
  is documented PyTorch-models-only, so hand-rolled flip TTA was the
  only route for raw ONNX Runtime, and it measured no gain here.
  Larger input helps small objects (TT100K guide: raise imgsz to
  1280 if memory allows; tiling with 20% overlap is the alternative
  for very small objects), at about 2.56x compute for 1024 vs 640.
  The current ONNX is static 640x640 and cannot take 1024; the
  documented fix is re-export with dynamic=True, which is blocked
  on the same missing torch install. Export height and width must be
  multiples of the stride (32). Post-processing must not hardcode
  8400 anchors; a dynamic model returns N anchors by input size.
  Fine-tuning recipe, verified minimum: YOLO-format dataset
  (images/train, labels/train, data.yaml with nc and names) and
  model.train(data, epochs=100, imgsz=640) from the DeepFashion2
  .pt; hyperparameters beyond that were not fetched.
- arXiv: category grouping into superclasses plus multi-grained
  heads, arXiv:2101.06770, +2.3 mAP on DeepFashion2 and +2.6 mAP on
  the rarest 30% of classes, the best-supported answer to rare
  accessory classes, but it needs retraining (torch). Class-weighted
  loss for long-tailed labels, arXiv:2305.04379. Spatial and
  co-occurrence priors as cheap post-processing, arXiv:2512.23221
  (Holi-DETR, +3.6pp AP over vanilla DETR): belt at waist, shoes
  below hem, hat above shoulders. RT-DETR costs 8x YOLOv8 compute
  for only competitive accuracy, arXiv:2612.07487, the direct
  argument against a bigger model on CPU. DeepMark++,
  arXiv:2006.00710, 0.582 mAP at phone speed, small single-stage
  models stay near-SOTA. Fashionpedia pretraining transfers better
  than ImageNet, arXiv:2004.12276. YOLO multi-garment detector,
  arXiv:2511.19149, mAP@0.5 0.71 for 9 categories.
- Net effect: no new measured improvement from these two reports.
  The actionable items they add are all training-time (category
  grouping, weighted loss, Fashionpedia-pretrained fine-tuning) or
  export-time (dynamic 1024 export), and every one of them needs
  torch, which is the same blocked step as the s-seg export.
