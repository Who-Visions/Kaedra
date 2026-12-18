#!/usr/bin/env python3
"""Accessory lane: what the main YOLOv8n DeepFashion2 model cannot see.

Uses the open YOLOS model fine-tuned on Fashionpedia, ONNX export:
  valentinafeve/yolos-fashionpedia (CC-BY-4.0, 46 categories)
  onnx-community/yolos-fashionpedia-ONNX (onnx/model.onnx, 123 MB)
License of the base model is CC-BY-4.0. Local use on this box is fine.

This lane exists for the classes the main model has no labels for:
tie, belt, tights/stockings, shoe, watch, glasses, hat, scarf, bag,
plus finer garment parts (collar, sleeve, pocket, sequin and more).
Run it alongside fashion_native.py and merge the two outputs with
combined.py, or use detect() here directly.

Runs CPU-only via ONNX Runtime. Dependencies: onnxruntime, numpy, Pillow.
Input is resized so the short side is 800px and the long side is capped
at 1333px, then ImageNet normalized, the standard YOLOS preprocessing.
"""

import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(HERE, "accessories", "model.onnx")
CONFIG_PATH = os.path.join(HERE, "accessories", "config.json")

# Short display label per Fashionpedia class id, plus a common-vocabulary
# label used when merging with the main model and the teacher.
SHORT = {
    0: "shirt", 1: "top", 2: "sweater", 3: "cardigan", 4: "jacket",
    5: "vest", 6: "trousers", 7: "shorts", 8: "skirt", 9: "coat",
    10: "dress", 11: "jumpsuit", 12: "cape", 13: "glasses", 14: "hat",
    15: "headband", 16: "tie", 17: "glove", 18: "watch", 19: "belt",
    20: "leg warmer", 21: "stockings", 22: "sock", 23: "shoe",
    24: "bag", 25: "scarf", 26: "umbrella", 27: "hood", 28: "collar",
    29: "lapel", 30: "epaulette", 31: "sleeve", 32: "pocket",
    33: "neckline", 34: "buckle", 35: "zipper", 36: "applique",
    37: "bead", 38: "bow", 39: "flower", 40: "fringe", 41: "ribbon",
    42: "rivet", 43: "ruffle", 44: "sequin", 45: "tassel",
}

# Labels only this lane can produce, trimmed to the ones that verify
# against the teacher. Dropped after testing on 7 photos Dec 7 2026:
# part labels (sleeve, pocket, neckline, zipper, collar, lapel and the
# rest) flood every photo and are noise for tagging, bag misreads the
# blazer as a bag, and watch fires two or three times per photo on gold
# chains and bracelets. The kept labels are the real accessories.
ACCESSORY_ONLY = {
    "tie", "belt", "stockings", "shoe", "glasses", "hat",
    "scarf", "glove", "sock", "headband",
}

MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


_SESSION = None


def _load_session():
    """Load the ONNX session once per process and reuse it.

    intra_op_num_threads=2 measured Dec 7 2026 on this box (4 vCPUs):
    YOLOS inference 5.14s mean over 3 runs vs 6.41s with defaults,
    about 20% faster. threads=4 measured slower than threads=2.
    """
    global _SESSION
    if _SESSION is not None:
        return _SESSION
    import onnxruntime as ort
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError("Model file not found: %s" % MODEL_PATH)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    _SESSION = ort.InferenceSession(MODEL_PATH, sess_options=opts,
                                    providers=["CPUExecutionProvider"])
    return _SESSION


def _preprocess(img):
    """Resize short side to 800, long side capped at 1333, normalize."""
    w, h = img.size
    scale = 800 / min(w, h)
    if max(w, h) * scale > 1333:
        scale = 1333 / max(w, h)
    nw, nh = round(w * scale), round(h * scale)
    resized = img.resize((nw, nh), Image.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    arr = (arr - MEAN) / STD
    arr = arr.transpose(2, 0, 1)[None]
    return arr, scale, w, h


def _nms(boxes, scores, iou_threshold=0.5):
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


def detect(image_path, threshold=0.5):
    """Return a list of dicts: label, confidence, box in original pixels,
    plus source 'yolos-fashionpedia'."""
    session = _load_session()
    img = Image.open(image_path).convert("RGB")
    x, scale, w, h = _preprocess(img)
    logits, boxes = session.run(None, {"pixel_values": x})
    logits = logits[0]  # (100, 47)
    boxes = boxes[0]  # (100, 4) cx, cy, bw, bh normalized
    probs = np.exp(logits - logits.max(axis=1, keepdims=True))
    probs = probs / probs.sum(axis=1, keepdims=True)
    cls = probs.argmax(axis=1)
    conf = probs.max(axis=1)
    items = []
    for i in range(len(cls)):
        label_id = int(cls[i])
        if label_id >= 46:
            continue  # 46 is the no-object class
        if conf[i] < threshold:
            continue
        cx, cy, bw, bh = boxes[i]
        x_min = (cx - bw / 2) * w
        y_min = (cy - bh / 2) * h
        x_max = (cx + bw / 2) * w
        y_max = (cy + bh / 2) * h
        items.append({
            "label": SHORT[label_id],
            "confidence": round(float(conf[i]), 3),
            "box": {
                "x_min": max(0, int(x_min)), "y_min": max(0, int(y_min)),
                "x_max": min(w, int(x_max)), "y_max": min(h, int(y_max)),
            },
            "source": "yolos-fashionpedia",
        })
    if not items:
        return []
    boxes_xy = np.array([[it["box"]["x_min"], it["box"]["y_min"],
                          it["box"]["x_max"], it["box"]["y_max"]]
                         for it in items], dtype=np.float32)
    scores = np.array([it["confidence"] for it in items], dtype=np.float32)
    keep = _nms(boxes_xy, scores)
    out = [items[i] for i in keep]
    out.sort(key=lambda d: d["confidence"], reverse=True)
    return out


def annotate(image_path, items, out_path):
    img = Image.open(image_path).convert("RGB")
    draw = ImageDraw.Draw(img)
    for it in items:
        b = it["box"]
        draw.rectangle([b["x_min"], b["y_min"], b["x_max"], b["y_max"]],
                       outline=(0, 128, 255), width=3)
        draw.text((b["x_min"] + 4, b["y_min"] + 4),
                  "%s %.2f" % (it["label"], it["confidence"]), fill=(0, 128, 255))
    img.save(out_path)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Fashionpedia accessory detection")
    sub = parser.add_subparsers(dest="command", required=True)
    det = sub.add_parser("detect", help="Detect fashion items and accessories")
    det.add_argument("--image", required=True)
    det.add_argument("--threshold", type=float, default=0.5)
    det.add_argument("--json", action="store_true")
    det.add_argument("--out", help="Save annotated copy to this path")
    args = parser.parse_args(argv)
    if args.command == "detect":
        items = detect(args.image, threshold=args.threshold)
        if args.out:
            annotate(args.image, items, args.out)
        if args.json:
            print(json.dumps({"image": args.image, "items": items}, indent=2))
        else:
            if not items:
                print("No items detected above threshold %.2f" % args.threshold)
            for it in items:
                b = it["box"]
                print("%s  conf=%.3f  box=(%d,%d)-(%d,%d)" % (
                    it["label"], it["confidence"],
                    b["x_min"], b["y_min"], b["x_max"], b["y_max"]))
        return 0


if __name__ == "__main__":
    sys.exit(main())
