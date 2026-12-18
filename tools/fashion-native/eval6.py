#!/usr/bin/env python3
"""Evaluate a fashion detector on the 6 photos against teacher labels.

Photos: 4 Kaedra renders + 2 Zendaya red carpet photos.
Ground truth: teacher labels (API4AI) from teacher/teacher_reads.json and
redcarpet-test/teacher_reads.json, plus published outfit descriptions for
the red carpet photos (see redcarpet-test/REDCARPET_TEST.md).

Scoring is label-level with an equivalence map, plus box IoU matching
(IoU >= 0.3 counts as the same item). A native label counts as correct
when it matches a teacher label for the same item (by IoU) or, when no
box match exists, by label set membership.

Equivalences (teacher label -> native labels that count as correct):
  swimwear -> swimwear
  top -> top
  skirt -> skirt
  jacket -> jacket (also long_sleeve_top raw, via correction)
  suit/outerwear -> jacket
  dress -> sling_dress, short_sleeve_dress, long_sleeve_dress, vest_dress
  shoe/stockings/bracelet/earring/belt -> no native class, always missed

Usage:
  .venv/bin/python eval6.py [--model <onnx>] [--threshold 0.25]
    [--out results.json] [--no-corrections]
"""
import argparse
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

PHOTOS = [
    ("~/workspace/your_files/kaedra-renders/01-front-bikini-poolside.png",
     "teacher/teacher_reads.json", "01-front-bikini-poolside.png"),
    ("~/workspace/your_files/kaedra-renders/04-leather-skirt-poolside.png",
     "teacher/teacher_reads.json", "04-leather-skirt-poolside.png"),
    ("~/workspace/your_files/kaedra-renders/06-blazer-leather-skirt-poolside.png",
     "teacher/teacher_reads.json", "06-blazer-leather-skirt-poolside.png"),
    ("~/workspace/your_files/kaedra-renders/09-night-poolside-leather.png",
     "teacher/teacher_reads.json", "09-night-poolside-leather.png"),
    ("redcarpet-test/zendaya-cinemacon-schiaparelli.jpg",
     "redcarpet-test/teacher_reads.json", "zendaya-cinemacon-schiaparelli.jpg"),
    ("redcarpet-test/zendaya-oscars-pink-gown.jpg",
     "redcarpet-test/teacher_reads.json", "zendaya-oscars-pink-gown.jpg"),
]

# Teacher label -> set of native labels that count as the same garment.
EQUIV = {
    "swimwear": {"swimwear"},
    "top": {"top"},
    "skirt": {"skirt"},
    "jacket": {"jacket", "long_sleeve_top"},
    "suit": {"jacket", "long_sleeve_top"},
    "outerwear": {"jacket", "long_sleeve_top", "long_sleeve_outwear",
                  "short_sleeve_outwear"},
    "dress": {"sling_dress", "short_sleeve_dress", "long_sleeve_dress",
              "vest_dress"},
    "shoe": set(),
    "stockings": set(),
    "bracelet": set(),
    "earring": set(),
    "belt": set(),
}


def iou_norm_to_px(tbox, w, h, nbox):
    """IoU between a teacher box [x,y,w,h] normalized and a native box dict."""
    tx, ty, tw, th = tbox
    tx1, ty1 = tx * w, ty * h
    tx2, ty2 = tx1 + tw * w, ty1 + th * h
    ix = max(0, min(tx2, nbox["x_max"]) - max(tx1, nbox["x_min"]))
    iy = max(0, min(ty2, nbox["y_max"]) - max(ty1, nbox["y_min"]))
    inter = ix * iy
    t_area = (tx2 - tx1) * (ty2 - ty1)
    n_area = (nbox["x_max"] - nbox["x_min"]) * (nbox["y_max"] - nbox["y_min"])
    union = t_area + n_area - inter
    return inter / union if union else 0.0


def main():
    p = argparse.ArgumentParser(description="Evaluate fashion detector on 6 photos.")
    p.add_argument("--model", default=None, help="ONNX file to evaluate (default: current)")
    p.add_argument("--threshold", type=float, default=0.25)
    p.add_argument("--out", default=None)
    p.add_argument("--no-corrections", action="store_true")
    args = p.parse_args()

    import fashion_native as fn
    from PIL import Image

    if args.model:
        fn.MODEL_PATH = os.path.abspath(args.model)
    # NOTE: candidate models may have different classes; override fn.CLASSES
    # from a sibling JSON (model stem + .classes.json) if present.
    classes_path = None
    if args.model:
        classes_path = os.path.splitext(os.path.abspath(args.model))[0] + ".classes.json"
        if os.path.exists(classes_path):
            fn.CLASSES = json.load(open(classes_path))

    total_teacher = 0
    total_correct = 0
    total_native = 0
    total_missed = 0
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
        items = fn.detect(path, threshold=args.threshold,
                          correct=not args.no_corrections)
        # Match each teacher object to the best overlapping native item.
        matched_teacher = set()
        correct = []
        for i, tobj in enumerate(t_objs):
            best, best_iou = None, 0.0
            for n in items:
                v = iou_norm_to_px(tobj["box"], w, h, n["box"])
                if v > best_iou:
                    best, best_iou = n, v
            if best is not None and best_iou >= 0.3 and \
                    best["label"] in EQUIV.get(tobj["label"], set()):
                matched_teacher.add(i)
                correct.append((tobj["label"], best["label"], round(best_iou, 2)))
        # Label-level fallback: teacher label matched by set membership
        # even without a box overlap (teacher boxes are noisy).
        native_labels = {n["label"] for n in items}
        for i, tobj in enumerate(t_objs):
            if i in matched_teacher:
                continue
            if EQUIV.get(tobj["label"], set()) & native_labels:
                matched_teacher.add(i)
                correct.append((tobj["label"], "label-only", None))
        missed = [t["label"] for i, t in enumerate(t_objs) if i not in matched_teacher]
        total_teacher += len(t_objs)
        total_correct += len(matched_teacher)
        total_native += len(items)
        total_missed += len(missed)
        confs += [n["confidence"] for n in items]
        results[key] = {
            "teacher": [(t["label"], round(t["confidence"], 2)) for t in t_objs],
            "native": [(n["label"], n["confidence"]) for n in items],
            "correct": correct,
            "missed": missed,
        }
        print(f"{key}: teacher={len(t_objs)} native={len(items)} "
              f"correct={len(matched_teacher)} missed={missed}")
    elapsed = time.time() - t0
    mean_conf = sum(confs) / len(confs) if confs else 0.0
    print(f"\nTOTAL teacher_items={total_teacher} native_items={total_native} "
          f"correct={total_correct} missed={total_missed} "
          f"recall={total_correct}/{total_teacher}={total_correct/total_teacher:.2f} "
          f"mean_conf={mean_conf:.3f} time={elapsed:.1f}s ({elapsed/6:.2f}s/photo)")
    if args.out:
        json.dump({"totals": {"teacher_items": total_teacher,
                              "native_items": total_native,
                              "correct": total_correct,
                              "missed": total_missed,
                              "mean_conf": round(mean_conf, 3),
                              "seconds_per_photo": round(elapsed / 6, 2)},
                   "per_photo": results}, open(args.out, "w"), indent=2)
        print("wrote", args.out)


if __name__ == "__main__":
    main()
