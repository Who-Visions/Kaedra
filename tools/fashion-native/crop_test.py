#!/usr/bin/env python3
"""Experiment: crop-zoom inference on the 7 photos.

Runs the native model on the full image plus two overlapping crops
(top half and bottom half, each upscaled to the model's 640 input),
maps crop boxes back to full-image coordinates, merges with NMS, applies
teacher corrections, and scores with the same logic as eval7.py.

Hypothesis: the "top under an open blazer" items the teacher sees on
photos 06, 10 and CinemaCon are small/occluded at full-frame 640 and
may separate at crop resolution.

Usage: .venv/bin/python crop_test.py [--threshold 0.25]
"""
import argparse
import json
import os
import sys
import tempfile
import time

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fashion_native as fn
from eval7 import PHOTOS, EQUIV, iou_norm_to_px


def detect_crop(path, threshold):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    base = fn.detect(path, threshold=threshold, correct=False)
    crops = [
        (0, 0, w, int(h * 0.62)),          # top 62%
        (0, int(h * 0.38), w, h),          # bottom 62%
    ]
    extra = []
    for (x0, y0, x1, y1) in crops:
        crop = img.crop((x0, y0, x1, y1))
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
            cpath = tmp.name
        crop.save(cpath)
        try:
            items = fn.detect(cpath, threshold=threshold, correct=False)
        finally:
            os.unlink(cpath)
        for it in items:
            b = it["box"]
            it["box"] = {"x_min": b["x_min"] + x0, "y_min": b["y_min"] + y0,
                         "x_max": b["x_max"] + x0, "y_max": b["y_max"] + y0}
            it["crop"] = True
            extra.append(it)
    merged = base + extra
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
        data = json.load(open(os.path.join(HERE, teacher_file)))
        if key is None:
            t_objs, name = data["teacher"], data["photo"]
        else:
            t_objs, name = data[key]["objects"], key
        img = Image.open(path)
        w, h = img.size
        items = detect_crop(path, args.threshold)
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
        print(f"{name}: teacher={len(t_objs)} items={len(items)} "
              f"correct={len(matched)} missed={missed} "
              f"labels={[(n['label'], n['confidence']) for n in items]}")
    elapsed = time.time() - t0
    print(f"\nCROP TOTAL teacher={total_teacher} items={total_native} "
          f"correct={total_correct} recall={total_correct/total_teacher:.2f} "
          f"mean_conf={sum(confs)/len(confs):.3f} time={elapsed:.1f}s "
          f"({elapsed/7:.2f}s/photo)")


if __name__ == "__main__":
    main()
