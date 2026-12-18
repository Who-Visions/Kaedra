# Gemma 4 local, on this box

Model: `huihui_ai/gemma-4-abliterated:E2B-qat`, 4.4 GB, 128K context,
text and image in, uncensored abliterated build. Running in local
Ollama, free, private, no upload.

The E4B (6.3 GB) is also on disk but will not load on this box: the
loader is killed about 1m50s in even with 6.4 GB free. Disk has
133 GB free, so keeping E4B costs almost nothing.

## vision.py

Reads a local image file straight off disk and describes it. This is
the first local vision this box has ever had: the NIM vision lane
needs a public image URL and a hosted model, this one does not.

```
python3 vision.py ~/workspace/your_files/kaedra-renders/10-news-anchor-nougenai.png --prompt "Describe the outfit in one sentence."
```

It is a thinking model, so `num_predict` defaults to 512. Give it
fewer tokens and it can spend them all thinking and answer empty.

## Resolution and token budgets

Gemma 4 reads images at a variable resolution set by a token budget:
70, 140, 280, 560, or 1120 visual tokens. High budgets keep more
detail, low budgets are much faster. Ollama exposes no budget flag,
so `vision.py` controls it by resizing before sending:

- `--detail high`: long edge capped at 1024px, for fine detail, object detection, OCR, counting small items
- `--detail medium`: 768px, the default, good balance on this CPU box
- `--detail low`: 512px, for a fast caption of a whole scene

Lower resolution is faster but captures fewer details, so match the
detail to the task.

## Prompting

From the Gemma 4 vision guide: be specific, give the task and the
constraints, instead of a bare "describe this image". Say what to
focus on and what form the answer should take, for example
"describe the outfit in this image in one sentence, naming each
garment and accessory". Refine iteratively if the first answer is
off. Do not expect exact counts for extremely dense or tiny objects;
use high detail for the best accuracy there.

## Why the small models are small, and why the E4B still will not fit

From Maarten Grootendorst's [visual guide to Gemma 4](https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-gemma-4):

- The "E" in E2B and E4B stands for **effective** parameters. The models
  carry extra per-layer embeddings, a lookup table of 262,144 tokens by
  256 dimensions per layer, that lives on flash storage and is fetched
  once per token, not held in RAM. So E2B is 4.4 GB on disk but only
  about 2B parameters are doing compute. That is also why first load
  is slow, about a minute on this box, it is pulling those embeddings
  in.
- Gemma 4 ships with tiny **MTP drafter** models for speculative
  decoding (the E2B drafter is about 76M parameters, 4 layers). The
  drafter guesses several tokens ahead and the main model verifies
  them in parallel. The E4B Ollama image bundles its draft model,
  which is one more thing in memory at load time and likely part of
  why the 6.3 GB E4B gets killed on this box.
- The vision encoder on E2B and E4B is 150M parameters, with 2D RoPE
  and adaptive resizing so aspect ratio is preserved, which is why
  the token-budget resizing in `vision.py` works the way it does.
- The small models also have an **audio encoder**, a conformer that
  turns mel spectrograms into embeddings, for speech recognition and
  translation. Untested on this box: whether the Ollama GGUF build
  exposes audio input at all. Do not claim it works until it is tried.
- Long context is better than Gemma 3: local attention (512-token
  sliding window on the small models) is interleaved with global
  attention, and the last layer is always global.

## Vision Agent (agent.py + seg.py)

Local version of the Gemma 4 Vision Agent from
https://www.youtube.com/watch?v=VFYnD1WREdU: Gemma 4 (planner and
reasoner) paired with a segmentation model in an agentic loop, max
8 steps. The video uses Falcon Perception (300M params, GPU); this
box is CPU-only, so the stand-in segmenter is YOLO11n-seg ONNX,
11.7 MB, COCO 80 classes, detection plus instance masks
(`yolo11n-seg.onnx`, from the Ultralytics assets release v8.3.0;
that release no longer ships a YOLOv8n-seg ONNX, YOLO11n-seg is its
direct successor, same output format, same COCO classes).
YOLOv8n-seg was the first pick and was not available; nothing else
was tried because YOLO11n-seg worked first time. The fashion models
in `~/workspace/fashion-native` were not used: they only know
fashion classes, this needs general objects.

The loop (`agent.py`, run with the fashion-native venv for
onnxruntime/numpy/Pillow):

1. **Plan**: Gemma sees the image and the question and answers JSON
   (`needs_segmentation`, `objects`, `reason`).
2. **Detect**: `seg.py` runs YOLO11n-seg for the requested classes
   (about 0.6 s per image on this CPU).
3. **Verify**: detections are drawn as numbered boxes on the image
   and Gemma is asked once to name what is really in each box. This
   step exists because the segmenter only knows COCO classes: a lemon
   or a lime can be misread as an apple. Numbers only, never the
   segmenter's guess written on the box: run 1 showed the guess
   biases Gemma into agreeing with it.
4. **Answer**: Gemma gets the verified counts and answers the
   question. Re-planning or re-detection is allowed until the 8-step
   cap.

```
python3 agent.py test-images/fruit-bowl.jpg --question "Are there more oranges than apples in the image?" --gemma-alone --json
```

### Fruit bowl test, Dec 7 2026

Test image: `test-images/fruit-bowl.jpg`, Wikimedia Commons, a bowl
of fruit. Ground truth counted by eye: 3 oranges, 1 apple, 3 limes,
2 lemons, 1 bowl. Question: "Are there more oranges than apples?"
Correct answer: yes, 3 oranges vs 1 apple.

#### First build: the loop did not win (3 runs)

| run | segmenter raw counts | verified counts | loop answer | Gemma alone |
|---|---|---|---|---|
| 1 | apple 4, orange 3 | apple 4, orange 3 | WRONG: "No, 3 oranges and 4 apples" | WRONG: "1 orange, 2 apples" |
| 2 | bowl 1, apple 4, orange 3, table 1 | orange 4, lime 2, lemon 1 | right direction, wrong counts: "4 oranges, no apples" | WRONG: "2 of each, equal" |
| 3 | apple 4, orange 3 | lime 2, orange 3, lemon 2 | NO ANSWER: answer step returned empty text after 188 s | CORRECT: "3 oranges, 1 apple" |

Three failures, all diagnosed: the segmenter overcounts apples
because limes and lemons are not COCO classes; the single-pass
annotated-image verify invented new errors every run; and the
answer step could return empty when the thinking model spent all
its tokens thinking.

#### Fixes, Dec 7 2026 (accuracy round)

1. **Colour check on each mask** (`seg.py`: `mask_colour`,
   `colour_fruit_label`, `colour_check`): mean HSV hue inside the
   mask, saturated pixels only. One hue band holding at least half
   the saturated pixels reclassifies an "apple" as lemon (yellow)
   or lime (green) or an "orange" as lemon/lime/apple. Measured on
   the test image before writing the thresholds: real apple red
   0.54, lemons yellow 0.80/0.86, lime green 0.71, oranges orange
   0.81-1.00. Colour alone corrects apple 4 to apple 1, lemon 2,
   lime 1. Two limes were never detected at all, so lime stays
   undercounted at 1 vs 3 in truth; the question only needs oranges
   vs apples, which the colour check gets right.
2. **Per-crop verification** replaces the single annotated image:
   each fruit detection is cropped out and Gemma is asked one crop
   at a time, one word, with the colour label as a hint, thinking
   off (`think=False`, 0.4-8 s per crop instead of ~160 s). Final
   label: if the crop answer agrees with the colour label, that;
   if a strong colour signal (dominant hue >= 0.5) contradicts the
   crop, colour wins; otherwise the crop answer stands, and an
   empty crop answer falls back to the colour label. In run 1 of
   the retest the colour veto did real work: a crop called an
   orange "lime" and the veto kept it orange.
3. **Empty-answer retry**: if the answer step returns empty text,
   it retries once with num_predict 2048 before giving up.
4. **Mask geometry bug fixed in `seg.py`** (found while building
   fix 1): the 160x160 prototype mask was pasted at the top-left
   corner of the 640x640 letterbox instead of being upscaled, so
   every mask sampled the wrong part of the image; and prototype
   masks are global, so they also had to be zeroed outside the
   detection box. Masks now align with boxes at IoU ~0.99.

#### Accuracy retest, 2 runs (v2, before the speed round)

| run | raw | colour | verified | loop answer | Gemma alone | wall |
|---|---|---|---|---|---|---|
| 1 | apple 4, orange 3 | apple 1, lemon 2, lime 1, orange 3 | same | CORRECT: "3 oranges and 1 apple" | CORRECT | 320 s |
| 2 | apple 4, orange 3 | apple 1, lemon 2, lime 1, orange 3 | same | CORRECT: "3 oranges and 1 apple" | CORRECT | 327 s |

All 7 crops agreed with their colour hint in both runs. Loop
correct 2/2 with exact counts; Gemma alone also correct 2/2, so
on this test the loop now matches the baseline instead of losing
to it, and it carries exact counts and an audit trail the baseline
does not.

#### Speed round, Dec 7 2026 (Dave: 7-9 min per run is too much)

The loop itself was ~220 s (run 1) and ~161 s (run 2) of those
320/327 s walls; the rest was the baseline call. What changed:

- `keep_alive: 30m` on every Ollama call, so the ~68 s model load
  is not paid again between steps and runs.
- **Plan fast path**: an explicit counting/comparison question
  that names COCO classes skips the ~117 s plan call entirely and
  uses those classes (deterministic). The model plan call still
  runs for any other question.
- **Crops downscaled to 512 px** (low detail) before sending.
- `think=False` was tried for the plan and answer steps and
  **rejected**: without thinking the plan said
  needs_segmentation false for this exact counting question, and
  the answer stated the right counts (3 oranges, 1 apple) and then
  gave the wrong verdict ("No"). Those two steps keep thinking on.

#### Speed retest, 2 runs (v3)

| run | plan | detect | crops (7) | answer | loop alone | baseline | total wall | loop answer | Gemma alone |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 s (fast path) | 0.7 s | 26.3 s | 30.0 s | ~58 s | 81.7 s | 139 s | CORRECT, 3 vs 1 | CORRECT |
| 2 | 0.0 s (fast path) | 1.2 s | 3.5 s | 54.2 s | ~60 s | 97.3 s | 157 s | CORRECT, 3 vs 1 | CORRECT |

Counts in both runs: raw apple 4, orange 3; colour apple 1, lemon
2, lime 1, orange 3; verified identical to colour. The loop is
now about **1 minute** on its own, down from 7-9 minutes in the
first build and ~3-3.5 minutes after the accuracy fixes, and both
test runs come in under 4 minutes wall even including the baseline
call. What is left dominating is the answer step's thinking trace
(30-54 s) plus the baseline comparison call (82-97 s, not part of
the loop). The loop alone is now faster than a single Gemma-alone
call on the same question, because the baseline is one long
thinking call while the loop's only thinking call is the answer.

What is still not fixed: lime is undercounted (1 vs 3 in truth)
because two limes were never detected at all; no colour or verify
step can fix a missed detection. The colour veto and the per-crop
hint mean the crop step mostly confirms the colour check rather
than independently discovering the fruit; on a photo where colour
is ambiguous (a green apple, a pale lemon) that could mislead it.

## Verified 2026-12-07

- Text: "Hello there, how are you?" to a five-word prompt.
- Vision, render 09 night poolside: "a revealing black outfit
  consisting of a matching crop top with neon trim, a short black
  leather skirt, and heavy gold chains and bracelets." Correct.
- Vision, render 10 news anchor (via vision.py): "The woman is
  wearing a black bustier and blazer set, a black mini-skirt, sheer
  hosiery, and a prominent gold jewelry accessory." Correct:
  blazer, skirt, stockings, gold chains.

## Pose analysis check 2026-12-08

Gemma 4 abliterated E2B was asked for a joint-for-joint pose read of
Dave's pool-table reference photo (high detail, 1400 predict, about
251 seconds). It got the head turn, torso twist and outfit broadly
right but missed the skeleton that mattered: it called the straight
support arm bent at 90 degrees, put both knees off the table, and
left shin and shoe orientation uncertain. RTMPose measured the same
photo at mean confidence 0.797 with both shins flat on the table
pointing right and staggered knees. Lesson: Gemma E2B vision is a
caption and outfit reader, not a pose skeleton authority. Use
RTMPose keypoints for pose mimicry and Gemma only as a second opinion.
