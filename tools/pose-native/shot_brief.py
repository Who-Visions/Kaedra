#!/usr/bin/env python3
"""Native shot-brief composer for Kaedra.

Absorbed 2026-12-08 from the sources Dave sent, structure only:
- pose-catalog-pipeline: base posture plus placement, four layers
  (position, action, context, binding), render bindings with
  figure_count and negative hints, crosswalk loss stated in writing.
- Pose Depot: one pose, many conditioning views (skeleton, edges,
  depth, normal), posed once and derived mechanically.
- randomizer site: difficulty tier as a clean facet, five-field
  record that maps onto Dressing Room shuffle.
- phar: skeleton structure beats raw pixels, so keypoints first.

This tool does not render. It composes a brief a render or a real
model shoot can execute, from Kaedra's own Rust pose engine data
(~/workspace/pose-engine/poses.json, 22 poses, COCO-17).
"""
import argparse
import json
import random
from pathlib import Path

POSES = Path.home() / "workspace/pose-engine/poses.json"

# Context axes, kept independent so they recombine (catalog lesson).
# Wardrobe carries the outfit_fit class it satisfies, so a brief
# never pairs a blazer with a bikini-only pose.
WARDROBE = [
    ("blazer", "emerald jewel-tone blazer over circuitry top, gold chain accents"),
    ("gown", "sculptural black gown with green circuitry and gold trim"),
    ("bikini", "gold chain two-piece set with green circuitry glow"),
    ("bikini", "red lace editorial two-piece set with gold hardware"),
    ("gown", "surreal gold hardware couture gown, Schiaparelli lane"),
    ("dress", "punk tailored dress, Vivienne Westwood lane"),
    ("dress", "black leather coat dress and thigh-high boots"),
    ("blazer", "closed blazer, deep V, news desk authority"),
    ("mini-skirt", "leather mini-skirt with gold chains and circuitry top"),
]
SCENE = {
    "studio": ["dark studio, green rim light",
               "white seamless, catalog light"],
    "red-carpet": ["marble steps, red carpet",
                   "runway, audience bokeh"],
    "premiere": ["premiere backdrop, flash wall"],
    "poolside": ["poolside, late golden light"],
}
EXPRESSION = {
    "camera": ["gaze into camera, chin lifted, authoritative",
               "direct gaze, playful, inviting the crowd in"],
    "over-shoulder": ["over-shoulder glance, confident smile"],
    "away": ["gaze away, profile line, sculptural"],
}
# Difficulty tier facet (randomizer lesson), by pose family.
DIFFICULTY = {
    "standing": "safe",
    "walk": "safe",
    "seated": "safe",
    "over-shoulder": "be careful",
    "low-angle": "be careful",
    "crouch": "be careful",
}
CONDITIONING_VIEWS = ["skeleton (COCO-17, have it)",
                      "edges (planned)", "depth (planned)",
                      "normal (planned)"]
MEASURED_VIEWS = ["skeleton (COCO-17, measured RTMPose "
                  "2026-12-08)",
                  "edges (planned)", "depth (planned)",
                  "normal (planned)"]


def load_poses():
    data = json.loads(POSES.read_text())
    poses = data["poses"]
    for p in poses:
        assert len(p["keypoints"]) == 17, p["id"]
        assert all(len(k) == 3 for k in p["keypoints"]), p["id"]
    return poses


def brief(pose, rng, wardrobe=None):
    family = pose.get("family", "standing")
    prov = pose.get("keypoint_provenance") or {}
    measured = prov.get("source") == "measured"
    measured_ref = None
    if measured:
        measured_ref = {
            "file": prov.get("source_image"),
            "mean_confidence": prov.get("mean_confidence"),
            "min_confidence": prov.get("min_confidence"),
            "weak_joints": prov.get("weak_joints"),
            "reference": "pose-native/"
                         "measured-keypoints-full.json#"
                         + str(prov.get("source_image")),
            "fitted_pose_id": pose["id"],
            "estimator": "RTMPose (rtmlib Wholebody balanced), "
                         "2026-12-08",
        }
    return {
        "pose_id": pose["id"],
        "pose_name": pose["name"],
        "base_family": family,
        "placement": {
            "flip_x": rng.choice([False, True]),
            "camera_angle": pose.get("camera_angle"),
            "camera_height": pose.get("camera_height"),
        },
        "difficulty": DIFFICULTY.get(family, "be careful"),
        "context": {
            "wardrobe": wardrobe or rng.choice(
                [w for fit, w in WARDROBE
                 if fit in pose.get("outfit_fit", [])] or [WARDROBE[2][1]]),
            "scene": rng.choice(
                SCENE.get(pose.get("setting"), SCENE["studio"])),
            "expression_gaze": rng.choice(
                EXPRESSION.get(pose.get("gaze"), EXPRESSION["camera"])),
        },
        "binding": {
            "figure_count": 1,
            "prompt_hint": pose.get("prompt_hint"),
            "negative_hints": ["second figure", "lightened skin tone",
                               "wrong face", "extra limbs"],
            "conditioning_views": (MEASURED_VIEWS if measured
                                   else CONDITIONING_VIEWS),
            "gate": "facial parity gate before any rail offer",
        },
        "measured_keypoints": measured_ref,
        "crosswalk_loss": (
            "Dressing Room remix values are broader than this pose; "
            "the brief keeps camera height and gaze that a remix "
            "tag would discard."
        ),
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--count", type=int, default=6)
    ap.add_argument("--seed", type=int, default=20261208)
    ap.add_argument("--wardrobe", default=None,
                    help="pin one wardrobe facet for every brief")
    args = ap.parse_args()
    poses = load_poses()
    rng = random.Random(args.seed)
    picked = rng.sample(poses, min(args.count, len(poses)))
    out = [brief(p, rng, args.wardrobe) for p in picked]
    print(json.dumps({"seed": args.seed, "pose_pool": len(poses),
                      "briefs": out}, indent=2))


if __name__ == "__main__":
    main()
