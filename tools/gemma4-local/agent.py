#!/usr/bin/env python3
"""Local Gemma 4 Vision Agent: VLM + segmentation in an agentic loop.

Local version of the pipeline from
https://www.youtube.com/watch?v=VFYnD1WREdU ("Gemma 4 Vision Agent |
Object Detection + VLM Pipeline").

The video pairs Gemma 4 (planner / reasoner) with Falcon Perception
(300M-param segmentation model) in an agentic loop, max 8 steps:
Gemma decides whether segmentation is needed, the segmenter detects
and counts objects, Gemma reasons over the results. It fixes Gemma's
counting weakness: Gemma alone miscounted fruit (5 apples, 5 oranges)
where the truth was 5 oranges and 8 apples; with segmentation it got
it right.

Local stand-ins on this CPU-only box:
  - VLM: Gemma 4 abliterated E2B in local Ollama
    (huihui_ai/gemma-4-abliterated:E2B-qat), via /api/chat
  - Segmenter: YOLO11n-seg ONNX, 11.7 MB, COCO 80 classes
    (seg.py in this folder). Falcon Perception needs a GPU and is
    not available here.

The loop, max 8 steps (the video's cap):
  1. PLAN: Gemma sees the image + question, answers JSON:
     {"needs_segmentation": bool, "objects": [...], "reason": ...}
  2. DETECT: run the segmenter for the requested classes, then a
     deterministic colour check on each mask (seg.py): a yellow or
     green mean colour reclassifies an "apple" as lemon or lime,
     which fixes the segmenter's class-coverage gap before any
     VLM call sees the counts.
  3. VERIFY, per crop: each fruit detection is cropped out of the
     image and Gemma is asked one crop at a time what fruit it is,
     one word, with the colour-check label as a hint. The old
     single-pass verify (one annotated image, all boxes) was
     replaced because it invented new errors every run. Crop calls
     run with thinking off (think=False): a one-word answer does
     not need a thinking trace, and it cuts each call from ~150 s
     to a few seconds.
  4. ANSWER: Gemma gets the final counts and answers the question.
     If the answer step returns empty text (the thinking model
     spent all its tokens thinking), it retries once with a larger
     num_predict before giving up.
  If any step asks to re-plan or re-detect, the loop allows it until
  the 8-step cap.

Gemma is a thinking model: num_predict defaults to 1024 so it has
room to think and still produce a visible answer.

Speed: the thinking trace is the cost (about 5-6 tokens/s on this
CPU), so the loop keeps the model warm with keep_alive 30m, skips
the ~117 s plan call for explicit counting questions (deterministic
fast path, see run()), and runs one-word crop verification with
thinking off at 512 px (a few seconds per crop). think=False was
tried for the plan and answer steps and REJECTED: without thinking
the plan said needs_segmentation false for a counting question and
the answer stated the right counts (3 oranges, 1 apple) and then
gave the wrong verdict ("No"). Those two steps keep thinking on.

Usage:
  python3 agent.py image.jpg --question "Are there more oranges than apples?"
  python3 agent.py image.jpg --question "..." --gemma-alone   # baseline too
  python3 agent.py image.jpg --question "..." --json           # full trace
"""
import argparse
import base64
import io
import json
import os
import re
import sys
import time
import urllib.request

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import seg as segmod  # noqa: E402

OLLAMA = os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434")
MODEL = os.environ.get("GEMMA4_MODEL", "huihui_ai/gemma-4-abliterated:E2B-qat")
MAX_STEPS = 8


def _image_b64(path, max_edge=768):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    longest = max(w, h)
    if longest > max_edge:
        s = max_edge / longest
        im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


def gemma(prompt, image_path=None, num_predict=1024, think=True,
          image_b64=None):
    """One Gemma call. Returns (text, timing dict).

    think=False disables the thinking trace (Ollama "think" flag).
    Use it for short, structured answers: they do not need a thinking
    trace, and it cuts the call from ~150 s to a few seconds once the
    model is loaded. keep_alive 30m keeps the model resident between
    steps and runs so the ~68 s load is not paid again.
    """
    t0 = time.time()
    content = prompt
    msg = {"role": "user", "content": content}
    if image_b64 is not None:
        msg["images"] = [image_b64]
    elif image_path:
        msg["images"] = [_image_b64(image_path)]
    payload = {"model": MODEL, "messages": [msg], "stream": False,
               "think": think, "keep_alive": "30m",
               "options": {"num_predict": num_predict}}
    req = urllib.request.Request(
        OLLAMA + "/api/chat", data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=600) as resp:
        data = json.load(resp)
    text = data.get("message", {}).get("content", "").strip()
    timing = {
        "total_s": round(time.time() - t0, 1),
        "load_s": round(data.get("load_duration", 0) / 1e9, 1),
        "eval_tokens": data.get("eval_count"),
    }
    return text, timing


def _extract_json(text):
    """Pull the first JSON object or array out of model text."""
    if not text:
        return None
    # Prefer a fenced block
    m = re.search(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.S)
    if m:
        try:
            return json.loads(m.group(1))
        except json.JSONDecodeError:
            pass
    for pat in (r"(\{.*\})", r"(\[.*\])"):
        m = re.search(pat, text, re.S)
        if m:
            try:
                return json.loads(m.group(1))
            except json.JSONDecodeError:
                continue
    return None


def _coco_in_question(question):
    found = []
    q = question.lower()
    for name in segmod.COCO:
        if name in q and name not in found:
            found.append(name)
    return found


def _crop_b64(im, box, pad=0.15, max_edge=512):
    """Crop one detection out of the image (with a little padding) and
    return it as a base64 JPEG. Crops are downscaled to 512 px on the
    long edge (low detail): a close-up of one fruit does not need full
    resolution, and fewer visual tokens means a faster call."""
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    crop = im.crop((max(0, int(x1 - w * pad)), max(0, int(y1 - h * pad)),
                    min(im.width, int(x2 + w * pad)),
                    min(im.height, int(y2 + h * pad))))
    longest = max(crop.size)
    if longest > max_edge:
        s = max_edge / longest
        crop = crop.resize((round(crop.width * s), round(crop.height * s)),
                           Image.LANCZOS)
    buf = io.BytesIO()
    crop.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


FRUIT_NAMES = ("apple", "orange", "lemon", "lime", "bowl", "other")


def _one_word_fruit(text):
    """First word of a one-word answer, or None if not a fruit name."""
    if not text:
        return None
    word = re.split(r"[^a-z]+", text.strip().lower())
    word = next((w for w in word if w), None)
    return word if word in FRUIT_NAMES else None


def run(image_path, question, run_baseline=False, verbose=False):
    trace = {"question": question, "image": image_path, "steps": []}
    steps = 0

    def note(step, text, timing=None):
        trace["steps"].append({"step": step, "text": text,
                               "timing": timing or {}})
        if verbose:
            print("[%s] %s" % (step, text[:600]), flush=True)
            if timing:
                print("    timing: %s" % json.dumps(timing), flush=True)

    # ---- Step 1: plan ----
    steps += 1
    # Gemma often answers with plurals ("oranges", "apples"); COCO
    # class names are singular. Normalise so the detect step can
    # filter to the classes the question actually asks about instead
    # of detecting everything (old run 2 detected the bowl and the
    # table too, and Gemma then called the bowl an orange).
    def _singular(name):
        if name in segmod.COCO:
            return name
        if name.endswith("es") and name[:-2] in segmod.COCO:
            return name[:-2]
        if name.endswith("s") and name[:-1] in segmod.COCO:
            return name[:-1]
        return name

    plan_prompt = (
        "You are the planner in a vision agent. Look at the image and "
        "the question. Answer with JSON only, no other text:\n"
        '{"needs_segmentation": true or false, '
        '"objects": ["object names to detect"], '
        '"reason": "one short sentence"}\n'
        "Say needs_segmentation true when the question needs counting, "
        "locating, or comparing numbers of objects in the image. "
        "Objects must be plain English nouns.\n"
        "Question: %s" % question)
    # Fast path: an explicit counting/comparison question that names
    # countable COCO classes skips the model routing call entirely.
    # think=False was tried for the plan and REJECTED: without
    # thinking it answered needs_segmentation false for this exact
    # question ("does not require counting"), which would bypass the
    # whole loop. The deterministic fast path keeps the routing
    # correct and saves the ~117 s plan call.
    q_lower = question.lower()
    counting_words = ("how many", "count", "more", "fewer", "less",
                      "than", "number of", "are there")
    named = _coco_in_question(question)
    if any(w in q_lower for w in counting_words) and named:
        plan = {"needs_segmentation": True,
                "objects": [_singular(o) for o in named],
                "reason": "counting question naming COCO classes, "
                          "plan call skipped"}
        plan_text = json.dumps(plan)
        plan_timing = {"total_s": 0.0, "load_s": 0.0, "eval_tokens": 0}
        note("plan-fastpath", plan_text, plan_timing)
    else:
        plan_text, plan_timing = gemma(plan_prompt, image_path)
        note("plan", plan_text, plan_timing)
    plan = _extract_json(plan_text)

    if plan is None or not isinstance(plan, dict):
        # Fallback: segment whatever COCO classes the question names.
        objects = _coco_in_question(question)
        plan = {"needs_segmentation": bool(objects), "objects": objects,
                "reason": "plan JSON unparseable, fell back to classes "
                          "named in the question"}
        note("plan-fallback", json.dumps(plan))
    needs_seg = bool(plan.get("needs_segmentation"))
    objects = [o.lower() for o in plan.get("objects", []) if o]
    objects = [_singular(o) for o in objects]

    verified_counts = {}
    detections = []
    if not needs_seg:
        # ---- Simple path: answer directly ----
        steps += 1
        ans_text, ans_timing = gemma(
            "Answer this question about the image in one or two "
            "sentences. Question: %s" % question, image_path)
        note("answer-direct", ans_text, ans_timing)
        trace["answer"] = ans_text
        trace["steps_used"] = steps
        trace["verified_counts"] = {}
        return trace

    # ---- Step 2: detect + colour check ----
    steps += 1
    t0 = time.time()
    # Segment for the requested classes; if a requested name is not a
    # COCO class, detect everything and let verification sort it out.
    wanted = [o for o in objects if o in segmod.COCO]
    dets, seg_timing = segmod.detect(
        image_path, classes=wanted or None, conf_thresh=0.25)
    seg_timing["total_s"] = round(time.time() - t0, 2)
    detections = dets
    raw_counts = segmod.summarize(dets)
    note("detect", "raw counts: %s" % json.dumps(raw_counts), seg_timing)

    # Colour check on each mask, before any VLM verify call: a yellow
    # or green mean colour reclassifies an "apple" as lemon or lime.
    # Deterministic and instant, and on the fruit bowl it fixes the
    # segmenter's counts exactly (apple 4 -> apple 1, lemon 2, lime 1).
    im_rgb = np.asarray(Image.open(image_path).convert("RGB"))
    corrected_counts = segmod.colour_check(im_rgb, detections)
    changed = ["%s -> %s" % (d["class"], d["colour_label"])
               for d in detections if d["colour_label"] != d["class"]]
    note("colour", "corrected counts: %s%s" % (
        json.dumps(corrected_counts),
        ("; reclassified: " + ", ".join(changed)) if changed else ""))

    # ---- Step 3: verify each fruit detection, one crop at a time ----
    verified = []
    if detections and steps < MAX_STEPS:
        steps += 1
        im = Image.open(image_path).convert("RGB")
        for i, d in enumerate(detections):
            # Only fruit can be confused here; the bowl and the table
            # do not affect a fruit-counting question, so they keep
            # their colour label and cost no Gemma call.
            if d["colour_label"] not in ("apple", "orange", "lemon",
                                         "lime"):
                verified.append({
                    "box": i + 1,
                    "segmenter_said": d["class"],
                    "colour_says": d["colour_label"],
                    "gemma_says": d["colour_label"],
                    "final": d["colour_label"],
                    "conf": d["conf"],
                })
                continue
            hint = d["colour_label"]
            prompt = (
                "Look at this close-up of a single fruit. What fruit "
                "is it? Answer with one word only: apple, orange, "
                "lemon, lime, bowl, or other. A colour measurement of "
                "this fruit suggests it may be a %s." % hint)
            crop_text, crop_timing = gemma(
                prompt, num_predict=64, think=False,
                image_b64=_crop_b64(im, d["box"]))
            crop_says = _one_word_fruit(crop_text)
            # Resolve: the colour measurement is deterministic and was
            # right on every fruit in the test image, so a strong
            # colour signal (dominant hue >= 0.5) vetoes a conflicting
            # crop answer. Otherwise the crop answer stands; if the
            # crop gave nothing usable, fall back to the colour label.
            prof = d.get("colour_profile") or {}
            strong_colour = prof.get("dominant_frac", 0) >= 0.5
            if crop_says is None:
                final = d["colour_label"]
            elif crop_says == d["colour_label"]:
                final = crop_says
            elif strong_colour:
                final = d["colour_label"]
            else:
                final = crop_says
            verified.append({
                "box": i + 1,
                "segmenter_said": d["class"],
                "colour_says": d["colour_label"],
                "gemma_says": crop_says,
                "final": final,
                "conf": d["conf"],
            })
            note("verify-crop-%d" % (i + 1),
                 "seg=%s colour=%s crop=%s final=%s raw=%r"
                 % (d["class"], d["colour_label"], crop_says, final,
                    crop_text), crop_timing)
        verified_counts = {}
        for v in verified:
            verified_counts[v["final"]] = \
                verified_counts.get(v["final"], 0) + 1
    else:
        verified_counts = corrected_counts

    # ---- Step 4: answer with the verified counts ----
    if steps < MAX_STEPS:
        steps += 1
        counts_str = ", ".join("%s: %d" % kv
                               for kv in sorted(verified_counts.items()))
        ans_prompt = (
            "Answer the question using these verified object counts "
            "from the image, which were measured by a segmentation "
            "model and checked by eye: %s. "
            "Trust the counts over your first impression. "
            "Question: %s. Answer in one or two sentences, stating "
            "the counts." % (counts_str or "no objects found", question))
        ans_text, ans_timing = gemma(ans_prompt, image_path)
        if not ans_text:
            # The thinking model spent all its tokens thinking (this
            # killed run 3 of the old build). Retry once with a larger
            # budget before giving up.
            note("answer-retry",
                 "answer step empty, retrying with num_predict 2048")
            ans_text, ans_timing = gemma(ans_prompt, image_path,
                                         num_predict=2048)
        note("answer", ans_text, ans_timing)
        trace["answer"] = ans_text
    else:
        trace["answer"] = ("(step cap reached) counts: %s"
                           % json.dumps(verified_counts))
    trace["steps_used"] = steps
    trace["raw_counts"] = raw_counts if detections else {}
    trace["colour_counts"] = corrected_counts if detections else {}
    trace["verified_counts"] = verified_counts
    trace["verified_boxes"] = verified

    # ---- Optional baseline: Gemma alone, no segmentation ----
    if run_baseline and steps < MAX_STEPS:
        steps += 1
        base_text, base_timing = gemma(
            "Answer this question about the image in one or two "
            "sentences. Question: %s" % question, image_path)
        note("gemma-alone", base_text, base_timing)
        trace["gemma_alone_answer"] = base_text
        trace["steps_used"] = steps
    return trace


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("image")
    ap.add_argument("--question", required=True)
    ap.add_argument("--gemma-alone", action="store_true",
                    help="also run the Gemma-alone baseline")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--verbose", action="store_true")
    args = ap.parse_args()
    if not os.path.isfile(args.image):
        print("no such file: %s" % args.image, file=sys.stderr)
        return 2
    t0 = time.time()
    trace = run(args.image, args.question,
                run_baseline=args.gemma_alone, verbose=args.verbose)
    trace["wall_s"] = round(time.time() - t0, 1)
    if args.json:
        print(json.dumps(trace, indent=2))
    else:
        print("ANSWER (loop): %s" % trace.get("answer"))
        print("verified counts: %s" % json.dumps(trace["verified_counts"]))
        print("colour counts: %s" % json.dumps(trace.get("colour_counts", {})))
        print("raw seg counts: %s" % json.dumps(trace.get("raw_counts", {})))
        if "gemma_alone_answer" in trace:
            print("ANSWER (Gemma alone): %s" % trace["gemma_alone_answer"])
        print("steps used: %d / %d, wall: %ss"
              % (trace["steps_used"], MAX_STEPS, trace["wall_s"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
