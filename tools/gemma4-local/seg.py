#!/usr/bin/env python3
"""YOLO11n-seg ONNX inference (CPU) for the local Gemma 4 Vision Agent.

Stand-in for Falcon Perception from the video: the video's segmenter is
a 300M-param model that needs a GPU; this box is CPU-only, so we use
YOLO11n-seg, 11.7 MB ONNX, COCO 80 classes, detection plus instance
masks. (YOLOv8n-seg was the first pick, but the Ultralytics assets
release v8.3.0 no longer ships a v8 seg ONNX; it ships yolo11n-seg,
the direct successor, same output format, same COCO classes.)

Model: ~/workspace/gemma4-local/yolo11n-seg.onnx
  source: https://github.com/ultralytics/assets/releases/download/v8.3.0/yolo11n-seg.onnx
  Apache-2.0 (Ultralytics)

Outputs of the ONNX graph:
  output0 [1, 116, 8400] = 4 box coords + 80 class scores + 32 mask
      coefficients, one column per candidate
  output1 [1, 32, 160, 160] = mask prototypes

Usage:
  python3 seg.py image.jpg
  python3 seg.py image.jpg --classes apple orange --conf 0.25
"""
import argparse
import json
import os
import sys
import time

import numpy as np
import onnxruntime as ort
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(HERE, "yolo11n-seg.onnx")
IMG_SIZE = 640

COCO = [
    "person", "bicycle", "car", "motorcycle", "airplane", "bus", "train",
    "truck", "boat", "traffic light", "fire hydrant", "stop sign",
    "parking meter", "bench", "bird", "cat", "dog", "horse", "sheep",
    "cow", "elephant", "bear", "zebra", "giraffe", "backpack", "umbrella",
    "handbag", "tie", "suitcase", "frisbee", "skis", "snowboard",
    "sports ball", "kite", "baseball bat", "baseball glove", "skateboard",
    "surfboard", "tennis racket", "bottle", "wine glass", "cup", "fork",
    "knife", "spoon", "bowl", "banana", "apple", "sandwich", "orange",
    "broccoli", "carrot", "hot dog", "pizza", "donut", "cake", "chair",
    "couch", "potted plant", "bed", "dining table", "toilet", "tv",
    "laptop", "mouse", "remote", "keyboard", "cell phone", "microwave",
    "oven", "toaster", "sink", "refrigerator", "book", "clock", "vase",
    "scissors", "teddy bear", "hair drier", "toothbrush",
]

_session = None


def _get_session():
    global _session
    if _session is None:
        _session = ort.InferenceSession(
            MODEL_PATH, providers=["CPUExecutionProvider"],
            sess_options=_sess_options())
    return _session


def _sess_options():
    so = ort.SessionOptions()
    so.intra_op_num_threads = 2
    so.inter_op_num_threads = 1
    return so


def _letterbox(im):
    """Resize to 640x640 with padding, keep aspect. Returns array, scale, pad."""
    w, h = im.size
    scale = min(IMG_SIZE / w, IMG_SIZE / h)
    nw, nh = round(w * scale), round(h * scale)
    resized = im.resize((nw, nh), Image.BILINEAR)
    canvas = Image.new("RGB", (IMG_SIZE, IMG_SIZE), (114, 114, 114))
    pad_x, pad_y = (IMG_SIZE - nw) // 2, (IMG_SIZE - nh) // 2
    canvas.paste(resized, (pad_x, pad_y))
    arr = np.asarray(canvas, dtype=np.float32) / 255.0
    arr = arr.transpose(2, 0, 1)[None, :, :, :]
    return arr, scale, pad_x, pad_y


def _nms(boxes, scores, iou_thresh=0.5):
    """boxes: [N,4] xyxy. Returns kept indices."""
    if len(boxes) == 0:
        return []
    x1, y1, x2, y2 = boxes.T
    areas = (x2 - x1) * (y2 - y1)
    order = scores.argsort()[::-1]
    keep = []
    while len(order):
        i = order[0]
        keep.append(i)
        if len(order) == 1:
            break
        xx1 = np.maximum(x1[i], x1[order[1:]])
        yy1 = np.maximum(y1[i], y1[order[1:]])
        xx2 = np.minimum(x2[i], x2[order[1:]])
        yy2 = np.minimum(y2[i], y2[order[1:]])
        inter = np.maximum(0, xx2 - xx1) * np.maximum(0, yy2 - yy1)
        iou = inter / (areas[i] + areas[order[1:]] - inter)
        order = order[1:][iou <= iou_thresh]
    return keep


def _sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))


def detect(path, classes=None, conf_thresh=0.25, iou_thresh=0.5,
           with_masks=True):
    """Run detection+segmentation. Returns (detections, timing dict).

    detections: list of dicts with keys class, class_id, conf,
    box [x1,y1,x2,y2] in original-image pixels, mask (bool ndarray at
    original image size) or None.
    """
    t0 = time.time()
    im = Image.open(path).convert("RGB")
    orig_w, orig_h = im.size
    arr, scale, pad_x, pad_y = _letterbox(im)
    t_pre = time.time()

    sess = _get_session()
    out0, protos = sess.run(None, {"images": arr})
    t_inf = time.time()

    # out0 [1,116,8400] -> [8400,116]
    pred = out0[0].T
    boxes_cxcywh = pred[:, :4]
    scores = pred[:, 4:84]
    coefs = pred[:, 84:116]
    class_ids = scores.argmax(axis=1)
    confs = scores.max(axis=1)

    keep = confs >= conf_thresh
    pred, boxes_cxcywh = pred[keep], boxes_cxcywh[keep]
    scores, coefs = scores[keep], coefs[keep]
    class_ids, confs = class_ids[keep], confs[keep]

    # cxcywh (640 space) -> xyxy (original image space)
    cx, cy, w, h = boxes_cxcywh.T
    x1 = (cx - w / 2 - pad_x) / scale
    y1 = (cy - h / 2 - pad_y) / scale
    x2 = (cx + w / 2 - pad_x) / scale
    y2 = (cy + h / 2 - pad_y) / scale
    boxes = np.stack([x1, y1, x2, y2], axis=1)
    boxes[:, 0] = np.clip(boxes[:, 0], 0, orig_w)
    boxes[:, 1] = np.clip(boxes[:, 1], 0, orig_h)
    boxes[:, 2] = np.clip(boxes[:, 2], 0, orig_w)
    boxes[:, 3] = np.clip(boxes[:, 3], 0, orig_h)

    # class-aware NMS
    kept_idx = []
    for cid in np.unique(class_ids):
        idx = np.where(class_ids == cid)[0]
        for k in _nms(boxes[idx], confs[idx], iou_thresh):
            kept_idx.append(idx[k])

    # masks: protos [32,160,160] -> [32, 25600]; mask = sigmoid(coef @ protos)
    proto_flat = protos[0].reshape(32, -1)  # [32, 25600]
    detections = []
    for i in kept_idx:
        name = COCO[int(class_ids[i])]
        if classes is not None and name not in classes:
            continue
        det = {
            "class": name,
            "class_id": int(class_ids[i]),
            "conf": round(float(confs[i]), 3),
            "box": [round(float(v), 1) for v in boxes[i]],
            "mask": None,
        }
        if with_masks:
            m = _sigmoid(coefs[i] @ proto_flat).reshape(160, 160)
            m_img = Image.fromarray((m * 255).astype(np.uint8))
            # The prototype mask is 160x160 for the 640x640 letterbox:
            # upscale it to 640 first (the old code pasted the 160x160
            # mask at the top-left corner of the 640 canvas, so every
            # mask sampled the wrong part of the image), then crop the
            # letterbox padding and resize to the original size.
            m_img = m_img.resize((IMG_SIZE, IMG_SIZE), Image.BILINEAR)
            m_crop = m_img.crop((pad_x, pad_y,
                                 pad_x + round(orig_w * scale),
                                 pad_y + round(orig_h * scale)))
            m_crop = m_crop.resize((orig_w, orig_h), Image.BILINEAR)
            mask = np.asarray(m_crop) > 127
            # Prototype masks are global: without this, the mask
            # smears across the whole image. Zero everything outside
            # the detection box (standard YOLO-seg post-processing).
            x1, y1, x2, y2 = [int(v) for v in boxes[i]]
            outside = np.ones_like(mask, dtype=bool)
            outside[y1:y2, x1:x2] = False
            mask[outside] = False
            det["mask"] = mask
        detections.append(det)

    timing = {
        "preprocess_s": round(t_pre - t0, 2),
        "inference_s": round(t_inf - t_pre, 2),
        "postprocess_s": round(time.time() - t_inf, 2),
    }
    return detections, timing


def summarize(detections):
    counts = {}
    for d in detections:
        counts[d["class"]] = counts.get(d["class"], 0) + 1
    return counts


# ---------------------------------------------------------------------------
# Colour check: reclassify fruit detections by the colour inside the mask.
#
# Why: YOLO only knows COCO classes, so citrus that is not a COCO class
# (lemon, lime) gets called "apple". Colour is deterministic and measured,
# and on the fruit-bowl test it separates the four false apples cleanly:
# the real apple is red-dominant (0.54 red / 0.46 orange), the two lemons
# are yellow-dominant (0.80 / 0.86), the lime is green-dominant (0.71),
# and the three oranges are orange-dominant (0.81-1.00).
#
# Hue bands use PIL HSV (H 0-255, 0 = red, 42 = yellow, 85 = green).
# Only saturated, bright-enough pixels count, so shadows and the bowl
# do not vote. A detection is only reclassified when one band holds at
# least half the saturated mask pixels.
# ---------------------------------------------------------------------------

FRUIT_BY_COLOUR = {"red": "apple", "orange": "orange",
                   "yellow": "lemon", "green": "lime"}


def mask_colour(rgb, mask):
    """Hue-band fractions of the saturated pixels inside a mask.

    rgb: HxWx3 uint8 array. mask: bool array, same height/width.
    Returns None when too few usable pixels, else a dict with the
    fractions per band, the dominant band and its fraction.
    """
    hsv = np.asarray(Image.fromarray(rgb).convert("HSV")).astype(np.float32)
    h = hsv[..., 0][mask]
    s = hsv[..., 1][mask]
    v = hsv[..., 2][mask]
    ok = (s > 50) & (v > 50)
    h = h[ok]
    if h.size < 50:
        return None

    def frac(lo, hi):
        return float(((h >= lo) & (h < hi)).mean())

    fr = {
        "red": frac(0, 10) + frac(245, 256),  # red wraps around 0
        "orange": frac(10, 30),
        "yellow": frac(30, 55),
        "green": frac(55, 115),
    }
    fr["other"] = max(0.0, 1.0 - sum(fr.values()))
    dom = max(fr, key=fr.get)
    return {"fractions": {k: round(v, 2) for k, v in fr.items()},
            "dominant": dom, "dominant_frac": round(fr[dom], 2),
            "n_pixels": int(h.size)}


def colour_fruit_label(rgb, mask, seg_label):
    """Reclassify one fruit detection by mask colour.

    Only applies to labels the segmenter called apple/orange, and only
    overrides when one hue band clearly dominates (>= 0.5) and maps to
    a different fruit. Returns (label, profile).
    """
    if seg_label not in ("apple", "orange"):
        return seg_label, None
    profile = mask_colour(rgb, mask) if mask is not None else None
    if profile is None or profile["dominant"] == "other":
        return seg_label, profile
    if profile["dominant_frac"] < 0.5:
        return seg_label, profile
    colour_label = FRUIT_BY_COLOUR.get(profile["dominant"])
    if colour_label is None or colour_label == seg_label:
        return seg_label, profile
    return colour_label, profile


def colour_check(rgb, detections):
    """Annotate detections with a colour-based label and corrected counts.

    Each detection gets "colour_label" and "colour_profile" keys.
    Returns the counts after reclassification (labels the colour
    check changed, plus every untouched label as-is).
    """
    corrected = {}
    for d in detections:
        label, profile = colour_fruit_label(rgb, d.get("mask"), d["class"])
        d["colour_label"] = label
        d["colour_profile"] = profile
        corrected[label] = corrected.get(label, 0) + 1
    return corrected


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("image")
    ap.add_argument("--classes", nargs="*", default=None,
                    help="only report these COCO classes")
    ap.add_argument("--conf", type=float, default=0.25)
    ap.add_argument("--no-masks", action="store_true")
    args = ap.parse_args()
    if not os.path.isfile(args.image):
        print("no such file: %s" % args.image, file=sys.stderr)
        return 2
    t0 = time.time()
    dets, timing = detect(args.image, classes=args.classes,
                          conf_thresh=args.conf,
                          with_masks=not args.no_masks)
    timing["total_s"] = round(time.time() - t0, 2)
    for d in dets:
        d2 = {k: v for k, v in d.items() if k != "mask"}
        d2["mask_pixels"] = int(d["mask"].sum()) if d["mask"] is not None else None
        print(json.dumps(d2))
    print("counts:", json.dumps(summarize(dets)))
    print("timing:", json.dumps(timing))
    return 0


if __name__ == "__main__":
    sys.exit(main())
