#!/usr/bin/env python3
"""Experiment: horizontal-flip test-time augmentation (TTA) on the 6 photos.

Runs the current model on each photo and on its horizontal flip, mirrors
the flipped boxes back, merges both sets with NMS, applies teacher
corrections, and scores with the same matching logic as eval6.py.

Usage: .venv/bin/python tta_test.py [--threshold 0.25]
"""
import argparse
import json
import os
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fashion_native as fn
from eval6 import PHOTOS, EQUIV, iou_norm_to_px
from PIL import Image


def detect_tta(path, threshold):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    items = fn.detect(path, threshold=threshold, correct=False)
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
        flipped_path = tmp.name
    img.transpose(Image.FLIP_LEFT_RIGHT).save(flipped_path)
    try:
        flipped = fn.detect(flipped_path, threshold=threshold, correct=False)
    finally:
        os.unlink(flipped_path)
    for it in flipped:
        b = it["box"]
        it["box"] = {"x_min": w - b["x_max"], "y_min": b["y_min"],
                     "x_max": w - b["x_min"], "y_max": b["y_max"]}
        it["tta"] = "flip"
    merged = items + flipped
    # NMS across both sets (same-label boxes only, reuse fn._nms per label)
    import numpy as np
    kept = []
    for label in {m["label"] for m in merged}:
        group = [m for m in merged if m["label"] == label]
        boxes = np.array([[m["box"]["x_min"], m["box"]["y_min"],
                           m["box"]["x_max"], m["box"]["y_max"]] for m in group],
                         dtype=float)
        scores = np.array([m["confidence"] for m in group])
        for i in fn._nms(boxes, scores):
            kept.append(group[i])
    kept.sort(key=lambda d: d["confidence"], reverse=True)
    return fn.apply_teacher_corrections(kept)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--threshold", type=float, default=0.25)
    args = p.parse_args()
    total_teacher = total_correct = total_native = 0
    confs = []
    t0 = time.time()
    for photo, teacher_file, key in PHOTOS:
        path = os.path.expanduser(photo)
        path = path if os.path.isabs(path) else os.path.join(HERE, path)
        teacher = json.load(open(os.path.join(HERE, teacher_file)))[key]
        t_objs = teacher["objects"]
        img = Image.open(path)
        w, h = img.size
        items = detect_tta(path, args.threshold)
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
        print(f"{key}: teacher={len(t_objs)} native={len(items)} "
              f"correct={len(matched)} missed={missed} "
              f"labels={sorted(native_labels)}")
    elapsed = time.time() - t0
    print(f"\nTTA TOTAL teacher={total_teacher} native={total_native} "
          f"correct={total_correct} recall={total_correct/total_teacher:.2f} "
          f"mean_conf={sum(confs)/len(confs):.3f} time={elapsed:.1f}s "
          f"({elapsed/6:.2f}s/photo)")


if __name__ == "__main__":
    main()
