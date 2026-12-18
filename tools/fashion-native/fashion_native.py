#!/usr/bin/env python3
"""Native fashion detection, no API calls, no subscription, no key.

Uses the open YOLOv8n model trained on DeepFashion2, exported to ONNX:
  dumbtintin/yolov8n-deepfashion2
  https://huggingface.co/dumbtintin/yolov8n-deepfashion2
License: AGPL-3.0. Local use on this box is fine. If this is ever hosted
as a network service, AGPL section 13 requires offering the corresponding
source to users of the service.

Runs CPU-only via ONNX Runtime. Dependencies: onnxruntime, numpy, Pillow.

Usage:
  python fashion_native.py detect --image photo.jpg [--threshold 0.5] [--json]
  python fashion_native.py detect --image photo.jpg --out annotated.jpg

Output items: label, confidence (0-1), box {x_min, y_min, x_max, y_max}
in original-image pixels.

Teacher corrections (learned Dec 7, 2026 from API4AI Fashion, direct
portal key, on four Kaedra renders, teacher.py baseline vs teacher_reads):
  - Default threshold is 0.25, not 0.5. The teacher confirmed the 0.25
    detections are real (leather skirt at 0.445, top at 0.331), while 0.5
    missed the skirt entirely in daylight.
  - sling + trousers together -> both relabelled swimwear. Teacher read
    the bikini render as swimwear x3, native said sling + trousers.
  - sling on its own -> top. Teacher read the sling region as top in the
    leather skirt and night renders.
  - long_sleeve_top together with a skirt -> jacket. Teacher read the
    blazer as jacket 0.81, outerwear 0.93, suit 0.58, top 0.94.
  These rules were learned from four photos only. They are heuristics,
  not general truth, and every corrected item is tagged with
  corrected_from and teacher_rule so the raw label is never hidden.
  Gaps no remap can fix: the teacher also sees belt, stockings,
  bracelet, earring, suit and outerwear. The native model has no such
  classes, so those stay unreported.
  Warning: the teacher itself is not deterministic. The night render
  returned 8 objects, then 6, then once an empty list with status ok,
  on the same file. Treat single teacher runs as noisy.
"""

import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

CLASSES = [
    "short_sleeve_top",
    "long_sleeve_top",
    "short_sleeve_outwear",
    "long_sleeve_outwear",
    "vest",
    "sling",
    "shorts",
    "trousers",
    "skirt",
    "short_sleeve_dress",
    "long_sleeve_dress",
    "vest_dress",
    "sling_dress",
]

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                          "yolov8n-deepfashion2.onnx")
INPUT_SIZE = 640
PAD_VALUE = 114


def _load_session():
    import onnxruntime as ort
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            "Model file not found: %s\nDownload it from "
            "https://huggingface.co/dumbtintin/yolov8n-deepfashion2/resolve/main/yolov8n-deepfashion2.onnx"
            % MODEL_PATH)
    return ort.InferenceSession(MODEL_PATH, providers=["CPUExecutionProvider"])


def _letterbox(img):
    """Resize to fit 640x640 with gray padding, return array and transform."""
    w, h = img.size
    r = min(INPUT_SIZE / h, INPUT_SIZE / w)
    nw, nh = round(w * r), round(h * r)
    resized = img.resize((nw, nh), Image.BILINEAR)
    canvas = Image.new("RGB", (INPUT_SIZE, INPUT_SIZE), (PAD_VALUE,) * 3)
    px, py = (INPUT_SIZE - nw) // 2, (INPUT_SIZE - nh) // 2
    canvas.paste(resized, (px, py))
    arr = np.asarray(canvas, dtype=np.float32).transpose(2, 0, 1)[None] / 255.0
    return arr, r, px, py, w, h


def _nms(boxes, scores, iou_threshold=0.45):
    """Pure numpy NMS. boxes: (N, 4) x_min,y_min,x_max,y_max."""
    if len(boxes) == 0:
        return []
    x1, y1, x2, y2 = boxes[:, 0], boxes[:, 1], boxes[:, 2], boxes[:, 3]
    areas = (x2 - x1) * (y2 - y1)
    order = scores.argsort()[::-1]
    keep = []
    while order.size:
        i = order[0]
        keep.append(i)
        if order.size == 1:
            break
        xx1 = np.maximum(x1[i], x1[order[1:]])
        yy1 = np.maximum(y1[i], y1[order[1:]])
        xx2 = np.minimum(x2[i], x2[order[1:]])
        yy2 = np.minimum(y2[i], y2[order[1:]])
        inter = np.maximum(0, xx2 - xx1) * np.maximum(0, yy2 - yy1)
        iou = inter / (areas[i] + areas[order[1:]] - inter + 1e-9)
        order = order[1:][iou <= iou_threshold]
    return keep


def _overlap(a, b):
    """IoU of two box dicts in original-image pixels."""
    ix = max(0, min(a["x_max"], b["x_max"]) - max(a["x_min"], b["x_min"]))
    iy = max(0, min(a["y_max"], b["y_max"]) - max(a["y_min"], b["y_min"]))
    inter = ix * iy
    area_a = (a["x_max"] - a["x_min"]) * (a["y_max"] - a["y_min"])
    area_b = (b["x_max"] - b["x_min"]) * (b["y_max"] - b["y_min"])
    union = area_a + area_b - inter
    return inter / union if union else 0.0


def apply_teacher_corrections(items):
    """Relabel native items using rules learned from the API4AI teacher.

    Learned Dec 7, 2026 from four renders only. Returns a new list; every
    changed item keeps its raw label in corrected_from and names the rule.
    """
    items = [dict(it) for it in items]
    labels = {it["label"] for it in items}
    slings = [it for it in items if it["label"] == "sling"]
    trousers = [it for it in items if it["label"] == "trousers"]
    if slings and trousers:
        for it in slings + trousers:
            it["corrected_from"] = it["label"]
            it["label"] = "swimwear"
            it["teacher_rule"] = "sling+trousers -> swimwear (bikini render)"
    else:
        for it in slings:
            it["corrected_from"] = "sling"
            it["label"] = "top"
            it["teacher_rule"] = "sling -> top (leather skirt and night renders)"
    if "long_sleeve_top" in labels and "skirt" in labels:
        for it in items:
            if it["label"] == "long_sleeve_top":
                it["corrected_from"] = "long_sleeve_top"
                it["label"] = "jacket"
                it["teacher_rule"] = "long_sleeve_top+skirt -> jacket (blazer render)"
    return items


def detect(image_path, threshold=0.25, iou_threshold=0.45, correct=True):
    """Return a list of dicts: label, confidence, box in original pixels."""
    session = _load_session()
    img = Image.open(image_path).convert("RGB")
    x, r, px, py, w, h = _letterbox(img)
    pred = session.run(None, {"images": x})[0][0].T  # (8400, 17)
    scores = pred[:, 4:]
    cls = scores.argmax(1)
    conf = scores.max(1)
    keep = conf > threshold
    if not keep.any():
        return []
    boxes = pred[keep, :4].copy()  # cx, cy, bw, bh in 640 space
    cls = cls[keep]
    conf = conf[keep]
    x_min = (boxes[:, 0] - boxes[:, 2] / 2 - px) / r
    y_min = (boxes[:, 1] - boxes[:, 3] / 2 - py) / r
    x_max = (boxes[:, 0] + boxes[:, 2] / 2 - px) / r
    y_max = (boxes[:, 1] + boxes[:, 3] / 2 - py) / r
    boxes_xy = np.stack([x_min, y_min, x_max, y_max], axis=1)
    boxes_xy[:, 0] = np.clip(boxes_xy[:, 0], 0, w)
    boxes_xy[:, 1] = np.clip(boxes_xy[:, 1], 0, h)
    boxes_xy[:, 2] = np.clip(boxes_xy[:, 2], 0, w)
    boxes_xy[:, 3] = np.clip(boxes_xy[:, 3], 0, h)
    keep_idx = _nms(boxes_xy, conf, iou_threshold)
    items = []
    for i in keep_idx:
        items.append({
            "label": CLASSES[int(cls[i])],
            "confidence": round(float(conf[i]), 3),
            "box": {
                "x_min": int(boxes_xy[i, 0]),
                "y_min": int(boxes_xy[i, 1]),
                "x_max": int(boxes_xy[i, 2]),
                "y_max": int(boxes_xy[i, 3]),
            },
        })
    items.sort(key=lambda d: d["confidence"], reverse=True)
    if correct:
        items = apply_teacher_corrections(items)
    return items


def annotate(image_path, items, out_path):
    img = Image.open(image_path).convert("RGB")
    draw = ImageDraw.Draw(img)
    for it in items:
        b = it["box"]
        draw.rectangle([b["x_min"], b["y_min"], b["x_max"], b["y_max"]],
                       outline=(255, 0, 0), width=3)
        draw.text((b["x_min"] + 4, b["y_min"] + 4),
                  "%s %.2f" % (it["label"], it["confidence"]), fill=(255, 0, 0))
    img.save(out_path)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Native fashion detection")
    sub = parser.add_subparsers(dest="command", required=True)
    det = sub.add_parser("detect", help="Detect clothing items in an image")
    det.add_argument("--image", required=True)
    det.add_argument("--threshold", type=float, default=0.25)
    det.add_argument("--json", action="store_true", help="Print JSON only")
    det.add_argument("--out", help="Save annotated copy to this path")
    det.add_argument("--no-corrections", action="store_true",
                     help="Return raw model labels without teacher corrections")
    args = parser.parse_args(argv)

    if args.command == "detect":
        items = detect(args.image, threshold=args.threshold,
                       correct=not args.no_corrections)
        if args.out:
            annotate(args.image, items, args.out)
        if args.json:
            print(json.dumps({"image": args.image, "items": items}, indent=2))
        else:
            if not items:
                print("No clothing items detected above threshold %.2f" % args.threshold)
            for it in items:
                b = it["box"]
                print("%s  conf=%.3f  box=(%d,%d)-(%d,%d)" % (
                    it["label"], it["confidence"],
                    b["x_min"], b["y_min"], b["x_max"], b["y_max"]))
        return 0


if __name__ == "__main__":
    sys.exit(main())
