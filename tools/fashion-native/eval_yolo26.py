#!/usr/bin/env python3
"""Evaluate the YOLO26s-seg DeepFashion2 ONNX candidate on the 6 photos.

Output layout verified live Dec 7 2026 on the night render:
output0 [1, 300, 38] = [x1, y1, x2, y2, conf, class_id, 32 mask coeffs]
in 416x416 letterboxed space; output1 is mask prototypes (unused here).
Input is static 416x416. Classes are the same 13 DeepFashion2 classes
in the same order as the current model (confirmed from the model card).

Usage: .venv/bin/python eval_yolo26.py [--threshold 0.25] [--out results.json]
"""
import argparse
import json
import os
import sys
import time

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fashion_native as fn
from eval6 import PHOTOS, EQUIV, iou_norm_to_px

MODEL = os.path.join(HERE, "candidates", "yolov26s-deepfashion2.onnx")
INPUT_SIZE = 416


def detect26(path, threshold, session):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    r = min(INPUT_SIZE / h, INPUT_SIZE / w)
    nw, nh = round(w * r), round(h * r)
    resized = img.resize((nw, nh), Image.BILINEAR)
    canvas = Image.new("RGB", (INPUT_SIZE, INPUT_SIZE), (114,) * 3)
    px, py = (INPUT_SIZE - nw) // 2, (INPUT_SIZE - nh) // 2
    canvas.paste(resized, (px, py))
    x = np.asarray(canvas, dtype=np.float32).transpose(2, 0, 1)[None] / 255.0
    pred = session.run(None, {"images": x})[0][0]  # (300, 38)
    conf = pred[:, 4]
    keep = conf > threshold
    if not keep.any():
        return []
    boxes = pred[keep, :4].copy()
    cls = pred[keep, 5].astype(int)
    conf = conf[keep]
    boxes_xy = np.stack([
        (boxes[:, 0] - px) / r, (boxes[:, 1] - py) / r,
        (boxes[:, 2] - px) / r, (boxes[:, 3] - py) / r], axis=1)
    boxes_xy[:, 0] = np.clip(boxes_xy[:, 0], 0, w)
    boxes_xy[:, 1] = np.clip(boxes_xy[:, 1], 0, h)
    boxes_xy[:, 2] = np.clip(boxes_xy[:, 2], 0, w)
    boxes_xy[:, 3] = np.clip(boxes_xy[:, 3], 0, h)
    # Class-agnostic NMS: the NMS-free head still emits the same box
    # under two classes (seen live on the night render).
    keep_idx = fn._nms(boxes_xy, conf)
    items = []
    for i in keep_idx:
        items.append({
            "label": fn.CLASSES[int(cls[i])],
            "confidence": round(float(conf[i]), 3),
            "box": {"x_min": int(boxes_xy[i, 0]), "y_min": int(boxes_xy[i, 1]),
                    "x_max": int(boxes_xy[i, 2]), "y_max": int(boxes_xy[i, 3])},
        })
    items.sort(key=lambda d: d["confidence"], reverse=True)
    return fn.apply_teacher_corrections(items)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--threshold", type=float, default=0.25)
    p.add_argument("--out", default=None)
    args = p.parse_args()
    import onnxruntime as ort
    session = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
    total_teacher = total_correct = total_native = 0
    confs = []
    results = {}
    t0 = time.time()
    for photo, teacher_file, key in PHOTOS:
        path = os.path.expanduser(photo)
        path = path if os.path.isabs(path) else os.path.join(HERE, path)
        teacher = json.load(open(os.path.join(HERE, teacher_file)))[key]
        t_objs = teacher["objects"]
        img = Image.open(path)
        w, h = img.size
        items = detect26(path, args.threshold, session)
        matched = set()
        for i, tobj in enumerate(t_objs):
            best, best_iou = None, 0.0
            for n in items:
                v = iou_norm_to_px(tobj["box"], w, h, n["box"])
                if v > best_iou:
                    best, best_iou = n, v
            if best is not None and best_iou >= 0.3 and \
                    best["label"] in EQUIV.get(tobj["label"], set()):
                matched.add(i)
        native_labels = {n["label"] for n in items}
        for i, tobj in enumerate(t_objs):
            if i not in matched and EQUIV.get(tobj["label"], set()) & native_labels:
                matched.add(i)
        missed = [t["label"] for i, t in enumerate(t_objs) if i not in matched]
        total_teacher += len(t_objs)
        total_correct += len(matched)
        total_native += len(items)
        confs += [n["confidence"] for n in items]
        results[key] = {"teacher": [(t["label"], round(t["confidence"], 2)) for t in t_objs],
                        "native": [(n["label"], n["confidence"]) for n in items],
                        "missed": missed}
        print(f"{key}: teacher={len(t_objs)} native={len(items)} "
              f"correct={len(matched)} missed={missed} "
              f"labels={[(n['label'], n['confidence']) for n in items]}")
    elapsed = time.time() - t0
    print(f"\nYOLO26 TOTAL teacher={total_teacher} native={total_native} "
          f"correct={total_correct} recall={total_correct/total_teacher:.2f} "
          f"mean_conf={sum(confs)/len(confs) if confs else 0:.3f} "
          f"time={elapsed:.1f}s ({elapsed/6:.2f}s/photo)")
    if args.out:
        json.dump({"totals": {"teacher_items": total_teacher, "native_items": total_native,
                              "correct": total_correct, "missed": total_teacher - total_correct,
                              "mean_conf": round(sum(confs)/len(confs), 3) if confs else 0,
                              "seconds_per_photo": round(elapsed/6, 2)},
                   "per_photo": results}, open(args.out, "w"), indent=2)
        print("wrote", args.out)


if __name__ == "__main__":
    main()
