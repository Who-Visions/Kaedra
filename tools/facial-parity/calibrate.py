#!/usr/bin/env python3
"""Reproduce the facial-parity calibration and write calibration.json.

Runs the check on the four calibration renders (22, 28, 31, 38: known
good face matches), the avatar itself, and the Zendaya negative control,
and records the measured scores the thresholds in parity.py are set from.
Re-run after any change to the models, the scoring formula or the bands.

Usage:
    ~/workspace/fashion-native/.venv/bin/python calibrate.py [--out calibration/calibration.json]
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import parity  # noqa: E402

RENDERS = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/your_files/kaedra-renders"
AVATAR = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/avatars/avatar-1796630478239626575-0.webp"

CASES = [
    ("avatar_self", AVATAR, "avatar vs itself; sanity check, expect cos 1.0"),
    ("render22_premiere_face", os.path.join(RENDERS, "22-remix-premiere-avatar-face.webp"),
     "known good face match; 2nd-generation premiere shot, tilted face"),
    ("render28_thong_front", os.path.join(RENDERS, "28-night-thong-bikini-gold-front.webp"),
     "known good face match; frontal studio"),
    ("render31_thong_back", os.path.join(RENDERS, "31-thong-back-studio.png"),
     "known good face match; over-shoulder back view, face turned"),
    ("render38_miniskirt_front", os.path.join(RENDERS, "38-night-mini-skirt-front-studio-face-fix.webp"),
     "known good face match; frontal studio face-fix"),
    ("negative_zendaya", os.path.join(HERE, "calibration", "zendaya-face.jpg"),
     "negative control: a real celebrity face (Zendaya, Oscars pink gown), not Kaedra; "
     "cropped to her face so the detector cannot pick the wall false positive"),
]


def main():
    ap = argparse.ArgumentParser(description="Reproduce facial-parity calibration")
    ap.add_argument("--out", default=os.path.join(HERE, "calibration", "calibration.json"))
    args = ap.parse_args()

    ref = parity.load_reference(AVATAR)
    rows = []
    for name, path, note in CASES:
        rep = parity.analyze(path, ref)
        rep.pop("landmarks106", None)
        f = rep["faces"][0] if rep["faces"] else {}
        row = {
            "case": name,
            "image": path,
            "note": note,
            "verdict": rep["verdict"],
            "parity_score": rep["score"],
            "cosine": f.get("cosine"),
            "embed_score": f.get("embed_score"),
            "geometry_score": f.get("geometry_score"),
            "det_score": f.get("det_score"),
            "skin_fraction": f.get("skin_fraction"),
            "frontalness": f.get("frontalness"),
        }
        rows.append(row)
        print(f"{name:28s} verdict={rep['verdict']:8s} score={rep['score']} "
              f"cos={f.get('cosine')} embed={f.get('embed_score')} geo={f.get('geometry_score')}")

    doc = {
        "reference": AVATAR,
        "scoring": {
            "embed_lo": 0.05,
            "embed_hi": 0.45,
            "w_embed": 0.7,
            "w_geo": 0.3,
            "bands": parity.BANDS,
            "skin_min": parity.SKIN_MIN,
            "angle_override": "reject + (nose_offset > 0.30 or eye_tilt > 0.25) + geometry >= 85 -> review",
        },
        "cases": rows,
    }
    with open(args.out, "w") as fh:
        json.dump(doc, fh, indent=2)
    print(f"\nwrote {args.out}")


if __name__ == "__main__":
    main()
