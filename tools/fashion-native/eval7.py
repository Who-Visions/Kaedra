#!/usr/bin/env python3
"""Evaluate the combined pipeline (native + accessory lane) on 7 photos.

Photos: 4 Kaedra renders + news anchor render 10 + 2 Zendaya red carpet.
Ground truth: teacher labels from teacher/teacher_reads.json,
teacher/news-anchor-compare.json, redcarpet-test/teacher_reads.json.

Same scoring as eval6.py: label-level with an equivalence map, plus box
IoU matching (IoU >= 0.3). Photo 10's teacher list comes from
news-anchor-compare.json (jacket, clothing, skirt, top); the prose in
BUILD.md mentions tie and outerwear from another teacher run, which are
not in that file and are not scored.

Usage: .venv/bin/python eval7.py [--out results.json]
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
    ("~/workspace/your_files/kaedra-renders/10-news-anchor-nougenai.png",
     "teacher/news-anchor-compare.json", None),
    ("redcarpet-test/zendaya-cinemacon-schiaparelli.jpg",
     "redcarpet-test/teacher_reads.json", "zendaya-cinemacon-schiaparelli.jpg"),
    ("redcarpet-test/zendaya-oscars-pink-gown.jpg",
     "redcarpet-test/teacher_reads.json", "zendaya-oscars-pink-gown.jpg"),
]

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
    "clothing": {"top", "jacket", "skirt", "swimwear", "sling_dress",
                 "short_sleeve_top", "long_sleeve_top", "trousers",
                 "shorts", "vest"},
    "tie": {"tie"},
    "belt": {"belt"},
    "shoe": {"shoe"},
    "stockings": {"stockings"},
    "bracelet": set(),
    "earring": set(),
}


def iou_norm_to_px(tbox, w, h, nbox):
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
    p = argparse.ArgumentParser(description="Evaluate combined pipeline on 7 photos.")
    p.add_argument("--out", default=None)
    p.add_argument("--threshold", type=float, default=0.25)
    p.add_argument("--native-only", action="store_true",
                   help="Score the native model alone (no accessory lane)")
    args = p.parse_args()
    import combined as cb
    import fashion_native as fn
    from PIL import Image

    total_teacher = total_correct = total_native = 0
    confs = []
    results = {}
    t0 = time.time()
    for photo, teacher_file, key in PHOTOS:
        path = os.path.expanduser(photo)
        path = path if os.path.isabs(path) else os.path.join(HERE, path)
        data = json.load(open(os.path.join(HERE, teacher_file)))
        if key is None:
            t_objs = data["teacher"]
            name = data["photo"]
        else:
            t_objs = data[key]["objects"]
            name = key
        img = Image.open(path)
        w, h = img.size
        if args.native_only:
            items = fn.detect(path, threshold=args.threshold)
            for it in items:
                it["source"] = "native"
        else:
            items = cb.combined(path, threshold=args.threshold)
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
        results[name] = {
            "teacher": [(t["label"], round(t["confidence"], 2)) for t in t_objs],
            "native": [(n["label"], n["confidence"], n.get("source", "?")) for n in items],
            "correct": len(matched),
            "missed": missed,
        }
        print(f"{name}: teacher={len(t_objs)} items={len(items)} "
              f"correct={len(matched)} missed={missed}")
    elapsed = time.time() - t0
    print(f"\nTOTAL teacher={total_teacher} items={total_native} "
          f"correct={total_correct} recall={total_correct/total_teacher:.2f} "
          f"mean_conf={sum(confs)/len(confs):.3f} time={elapsed:.1f}s "
          f"({elapsed/7:.2f}s/photo)")
    if args.out:
        json.dump({"totals": {"teacher_items": total_teacher,
                              "native_items": total_native,
                              "correct": total_correct,
                              "mean_conf": round(sum(confs)/len(confs), 3),
                              "seconds_per_photo": round(elapsed/7, 2)},
                   "per_photo": results}, open(args.out, "w"), indent=2)
        print("wrote", args.out)


if __name__ == "__main__":
    main()
