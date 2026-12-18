#!/usr/bin/env python3
"""Combined fashion detection: main YOLOv8n model plus the Fashionpedia
accessory lane, merged into one list.

The main model owns garments (with the teacher corrections from
fashion_native.py). The accessory lane only contributes labels the main
model has no classes for (tie, belt, stockings, shoe, watch, glasses,
hat, scarf, bag and other accessory-only labels). Its garment reads
are dropped, because on test photos it mislabels skirts as shorts and
blazers as bags, and it floods part labels (sleeve, pocket, zipper)
that are noise for tagging. Same-label overlaps above IoU 0.45 keep
the higher confidence and record both sources.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import accessories
import fashion_native


def _iou(a, b):
    ix = max(0, min(a["x_max"], b["x_max"]) - max(a["x_min"], b["x_min"]))
    iy = max(0, min(a["y_max"], b["y_max"]) - max(a["y_min"], b["y_min"]))
    inter = ix * iy
    area_a = (a["x_max"] - a["x_min"]) * (a["y_max"] - a["y_min"])
    area_b = (b["x_max"] - b["x_min"]) * (b["y_max"] - b["y_min"])
    union = area_a + area_b - inter
    return inter / union if union else 0.0


def combined(image_path, threshold=0.25, accessory_threshold=0.5):
    """Return merged items. Each item carries source: native, accessory,
    or both."""
    native_items = fashion_native.detect(image_path, threshold=threshold)
    for it in native_items:
        it["source"] = "native"
    acc_items = accessories.detect(image_path, threshold=accessory_threshold)
    extras = [it for it in acc_items if it["label"] in accessories.ACCESSORY_ONLY]
    merged = list(native_items)
    for extra in extras:
        extra = dict(extra)
        extra["source"] = "accessory"
        duplicate = False
        for kept in merged:
            if kept["label"] == extra["label"] and _iou(kept["box"], extra["box"]) > 0.45:
                duplicate = True
                if extra["confidence"] > kept["confidence"]:
                    kept["confidence"] = extra["confidence"]
                    kept["source"] = "both"
                break
        if not duplicate:
            merged.append(extra)
    merged.sort(key=lambda d: d["confidence"], reverse=True)
    return merged


def main(argv=None):
    parser = argparse.ArgumentParser(description="Combined native + accessory fashion detection")
    sub = parser.add_subparsers(dest="command", required=True)
    det = sub.add_parser("detect", help="Detect garments and accessories")
    det.add_argument("--image", required=True)
    det.add_argument("--threshold", type=float, default=0.25)
    det.add_argument("--accessory-threshold", type=float, default=0.5)
    det.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    if args.command == "detect":
        items = combined(args.image, threshold=args.threshold,
                         accessory_threshold=args.accessory_threshold)
        if args.json:
            print(json.dumps({"image": args.image, "items": items}, indent=2))
        else:
            for it in items:
                b = it["box"]
                print("%s  conf=%.3f  src=%s  box=(%d,%d)-(%d,%d)" % (
                    it["label"], it["confidence"], it["source"],
                    b["x_min"], b["y_min"], b["x_max"], b["y_max"]))
        return 0


if __name__ == "__main__":
    sys.exit(main())
