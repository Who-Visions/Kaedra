#!/usr/bin/env python3
"""Fit measured RTMPose keypoints into the Rust pose engine.

Dave, 2026-12-08: "of it to fit us". Replaces each pose's
hand-drawn keypoint coordinates with measured ones from its source
render (measured-keypoints-full.json), normalized hip-centered and
torso-scaled, then placed canonically into the engine convention
(x, y in [0, 1], uniform scale, aspect preserved, bbox fitted to
[0.04, 0.96]). Visibility flags v are preserved from the
hand-drawn templates, which encode face/back semantics the
estimator cannot know. Original file backed up to
poses.handdrawn.json before the first fitted write. Provenance is
recorded per pose. Stdlib only, deterministic.
"""
import json
import math
import shutil
from pathlib import Path

HOME = Path.home()
POSES = HOME / "workspace/pose-engine/poses.json"
BACKUP = HOME / "workspace/pose-engine/poses.handdrawn.json"
MEASURED = HOME / "workspace/pose-native/measured-keypoints-full.json"
JOINTS = ["nose", "left_eye", "right_eye", "left_ear", "right_ear",
          "left_shoulder", "right_shoulder", "left_elbow",
          "right_elbow", "left_wrist", "right_wrist", "left_hip",
          "right_hip", "left_knee", "right_knee", "left_ankle",
          "right_ankle"]


def aligned(rec):
    """Pixel coords, hip-centered, torso-scaled (isotropic)."""
    pts = [(k["x_px"], k["y_px"]) for k in rec["keypoints"]]
    hip = ((pts[11][0] + pts[12][0]) / 2,
           (pts[11][1] + pts[12][1]) / 2)
    sh = ((pts[5][0] + pts[6][0]) / 2,
          (pts[5][1] + pts[6][1]) / 2)
    torso = math.dist(sh, hip) or 1.0
    return [((x - hip[0]) / torso, (y - hip[1]) / torso)
            for x, y in pts]


def canonical(pts, lo=0.04, hi=0.96):
    """Uniform-scale aligned pts into [lo, hi] square, centered."""
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    span = max(max(xs) - min(xs), max(ys) - min(ys)) or 1.0
    scale = (hi - lo) / span
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    out = [(0.5 + (x - cx) * scale, 0.5 + (y - cy) * scale)
           for x, y in pts]
    return out, scale


def main():
    measured = json.loads(MEASURED.read_text())
    by_stem = {}
    for rec in measured["images"]:
        if rec.get("detected"):
            by_stem[Path(rec["file"]).stem] = rec

    if not BACKUP.exists():
        shutil.copyfile(POSES, BACKUP)
        print("backed up hand-drawn templates ->", BACKUP)
    backup = json.loads(BACKUP.read_text())
    hand_v = {p["id"]: [k[2] for k in p["keypoints"]]
              for p in backup["poses"]}

    data = json.loads(POSES.read_text())
    shared = {}
    for p in data["poses"]:
        shared.setdefault(p["source_render"], []).append(p["id"])

    fitted, unfitted = [], []
    for p in data["poses"]:
        rec = by_stem.get(p["source_render"])
        if not rec:
            unfitted.append(p["id"])
            continue
        al = aligned(rec)
        canon, scale = canonical(al)
        p["keypoints"] = [
            [round(x, 4), round(y, 4), hand_v[p["id"]][j]]
            for j, (x, y) in enumerate(canon)]
        p["keypoint_provenance"] = {
            "source": "measured",
            "source_image": rec["file"],
            "measured_date": measured["summary"]["date"],
            "estimator": measured["summary"]["estimator"],
            "mean_confidence": rec["mean_confidence"],
            "min_confidence": rec["min_confidence"],
            "weak_joints": rec["weak_joints"],
            "shared_source_with": [i for i in
                                   shared[p["source_render"]]
                                   if i != p["id"]],
            "normalization": "hip-centered, torso-scaled, then "
                             "uniform canonical placement into "
                             "[0.04, 0.96] with aspect preserved",
            "canonical_scale_per_torso_unit": round(scale, 4),
            "visibility_source": "preserved from hand-drawn "
                                 "template (face/back semantics)",
            "aligned_keypoints_torso_units": [
                [round(x, 4), round(y, 4),
                 rec["keypoints"][j]["confidence"]]
                for j, (x, y) in enumerate(al)],
        }
        fitted.append((p["id"], rec["mean_confidence"],
                       rec["weak_joints"]))

    data["version"] = "0.2.0"
    data["keypoint_source"] = (
        "measured: RTMPose (rtmlib Wholebody balanced) over source "
        "renders 2026-12-08, hip-centered and torso-scaled, "
        "canonical placement into [0, 1]; hand-drawn originals in "
        "poses.handdrawn.json; per-pose provenance in "
        "keypoint_provenance")
    note = data.get("schema_note", "")
    marker = " Fitted 2026-12-08:"
    if marker not in note:
        data["schema_note"] = note + marker + (
            " coordinates are measured, not hand-drawn; see "
            "keypoint_source and per-pose keypoint_provenance.")
    POSES.write_text(json.dumps(data, indent=2) + "\n")

    print(f"fitted {len(fitted)} of {len(data['poses'])} poses")
    for pid, conf, weak in fitted:
        print(f"  {pid} mean_conf={conf:.3f} weak={weak}")
    if unfitted:
        print("UNFITTED:", unfitted)


if __name__ == "__main__":
    main()
