#!/usr/bin/env python3
"""Kaedra native pose modules.

Dave, 2026-12-08: "we gotta start natively naming a bunch of
these to cadre modules" (cadre = Kaedra). A module is a named,
speakable, reusable shot: pose family plus placement plus
expression plus wardrobe lane plus difficulty, with the binding
contract attached. Dave calls a module by name, Kaedra composes
the brief, renders, gates, and offers the rail.

Name structure (see NAMING.md):
  Speakable:  <Lane> <Pose> <Smile>     e.g. Desk Authority Chin
  Code:       k.<lane>.<family>.<expression>.<wardrobe>.<tier>
              e.g. k.desk.standing.authority.blazer.safe

Stdlib only. Deterministic: same catalog, same brief, every run.
"""
import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CATALOG = HERE / "modules.json"
POSES = Path.home() / "workspace/pose-engine/poses.json"
MEASURED = (Path.home()
            / "workspace/pose-native/measured-keypoints-full.json")
RENDERS = "workspace/your_files/kaedra-renders/"

# Expression registry: the smiles Dave noticed. Each is a named,
# reusable facet, independent of pose and wardrobe.
EXPRESSIONS = {
    "authority": "gaze into camera, chin lifted, authoritative, "
                 "closed confident smile",
    "confident": "direct gaze, confident smile, inviting the "
                 "crowd in",
    "shoulder": "over-shoulder glance, confident smile",
    "wink": "playful wink at the camera, cheeky grin",
    "tongue": "wink with tongue playfully out, candid grin",
    "regal": "chin level, direct gaze, regal calm, soft smile",
    "sultry": "heavy-lidded gaze, slow sultry smile",
    "sculptural": "gaze away, profile line, sculptural calm",
    "warm": "warm open smile, fun and engaging, desk close energy",
    "smirk": "one-sided smirk, baddie energy, in charge",
}

LANES = {
    "desk": "news desk, second chair, authority over body signal",
    "carpet": "red carpet and premiere, flash wall",
    "runway": "runway walk, audience bokeh",
    "studio": "studio catalog light, garment readability first",
    "skimpies": "chain set and swim lanes, skin confidence first, "
                "coat rack doctrine",
    "couture": "sculptural couture, architecture you wear",
    "pool": "poolside, wet wavy hair, golden light",
}

DIFFICULTY = {"standing": "safe", "walk": "safe", "seated": "safe",
              "over-shoulder": "be careful",
              "low-angle": "be careful", "crouch": "be careful"}

# Seed naming per engine pose: (speakable name, lane, expression,
# wardrobe lane). One module per pose, distinct smile each where
# the pose allows it.
SEED = {
    "editorial-vogue-crouch": ("Studio Crouch Authority", "studio",
                               "authority", "gown"),
    "editorial-hands-on-hips": ("Studio Hips Regal", "studio",
                                "regal", "blazer"),
    "editorial-three-quarter-wink": ("Studio Turn Wink", "studio",
                                     "wink", "mini-skirt"),
    "editorial-low-angle-look-back": ("Carpet Tower Shoulder",
                                      "carpet", "shoulder", "gown"),
    "editorial-gown-front": ("Carpet Gown Regal", "carpet",
                             "regal", "gown"),
    "editorial-walk": ("Runway Stride Authority", "runway",
                       "authority", "dress"),
    "studio-front-hands-on-hips": ("Studio Front Confident",
                                   "studio", "confident", "dress"),
    "studio-back-over-shoulder": ("Studio Back Shoulder", "studio",
                                  "shoulder", "dress"),
    "studio-back-full": ("Studio Back Sculptural", "studio",
                         "sculptural", "gown"),
    "studio-seated-dress": ("Desk Seated Warm", "desk",
                            "warm", "dress"),
    "studio-wink-playful": ("Skimpies Wink Tongue", "skimpies",
                            "tongue", "bikini"),
    "studio-thong-front": ("Skimpies Front Smirk", "skimpies",
                           "smirk", "bikini"),
    "studio-crouch": ("Studio Crouch Confident", "studio",
                      "confident", "dress"),
    "carpet-gown-front": ("Carpet Front Warm", "carpet",
                          "warm", "gown"),
    "carpet-low-angle-look-back": ("Carpet Low Shoulder", "carpet",
                                   "shoulder", "gown"),
    "carpet-blazer-bikini-walk": ("Carpet Blazer Stride", "carpet",
                                  "confident", "blazer"),
    "carpet-bikini-back-train": ("Carpet Train Shoulder", "carpet",
                                 "shoulder", "bikini"),
    "carpet-thong-back": ("Carpet Back Sultry", "carpet",
                          "sultry", "bikini"),
    "swimwear-poolside-front": ("Pool Front Warm", "pool",
                                "warm", "bikini"),
    "swimwear-bikini-back": ("Pool Back Shoulder", "pool",
                             "shoulder", "bikini"),
    "swimwear-thong-front": ("Skimpies Gold Front", "skimpies",
                             "confident", "bikini"),
    "swimwear-crouch": ("Skimpies Crouch Authority", "skimpies",
                        "authority", "bikini"),
}

# Tonight's proven renders, 2026-12-08, as modules. pose_id where
# an engine pose backs it, else null with the brief as source.
TONIGHT = [
    ("Couture Reef Runway", "couture", "standing", "regal", "gown",
     "safe", None,
     RENDERS + "media-generation-kaedra-van-herpen-runway-0-"
     "a3f08bf0-b32f-4407-9f3b-3728a0a34eee.webp",
     "van Herpen sculptural gown, rail look 162, gate 55.0 review, "
     "Dave railed it"),
    ("Skimpies Chain Confident", "skimpies", "standing",
     "confident", "bikini", "safe", "studio-thong-front",
     RENDERS + "media-generation-kaedra-chain-bikini-gold-green-0-"
     "8be15720-3fbc-440c-b1bf-e4952f59a267.webp",
     "gold chain set, green circuitry, gate 99.4"),
    ("Skimpies Chain Extreme", "skimpies", "standing", "smirk",
     "bikini", "be careful", "studio-thong-front",
     RENDERS + "media-generation-kaedra-chain-bikini-extreme-0-"
     "2fb5bb66-9915-4358-a59b-f7ad69c701b3.webp",
     "layered chains, thigh chains, gate 98.4"),
    ("Desk Emerald Authority", "desk", "seated", "authority",
     "blazer", "safe", "studio-seated-dress",
     RENDERS + "media-generation-kaedra-desk-wear-tonight-0-"
     "a9e0abdf-2c06-4337-b474-7154e4fb6345.webp",
     "emerald jewel-tone blazer over circuitry top, gate 98.1, "
     "tonight's desk wear"),
    ("Runway Leather Stride", "runway", "walk", "authority",
     "dress", "safe", "editorial-walk",
     RENDERS + "media-generation-kaedra-editorial-walk-brief-0-"
     "ebaf6630-6b24-43a4-83f0-27b61fb36a2b.webp",
     "black leather coat dress, thigh-high boots, gate 95.3, "
     "first shot-brief render"),
    ("Skimpies Hip Grin", "skimpies", "standing", "warm",
     "bikini", "safe", "editorial-hands-on-hips",
     RENDERS + "media-generation-kaedra-skimpies-brief-0-"
     "4432dd21-22ed-48a0-b956-fbba9c82a045.webp",
     "gold chain set, hand on hip, gate 99.0"),
    ("Skimpies Tattoo Circuit", "skimpies", "standing", "sultry",
     "bikini", "be careful", None,
     "workspace/user/media_library/image/image-20c4f324.png",
     "Dave upload, chain set with thigh tattoo, gate 98.7, "
     "Nou called the receipts unanimous"),
]

BINDING = {
    "figure_count": 1,
    "negative_hints": ["second figure", "lightened skin tone",
                       "wrong face", "extra limbs"],
    "conditioning_views": ["skeleton (COCO-17, have it)",
                           "edges (planned)", "depth (planned)",
                           "normal (planned)"],
    "gate": "facial parity gate before any rail offer",
    "identity": "canonical avatar face, deep brown skin, fuller "
                "bust, full curves, slim waist",
}


def measured_index():
    """Measured keypoint records by file name and by stem."""
    if not MEASURED.exists():
        return {}, {}
    data = json.loads(MEASURED.read_text())
    by_file, by_stem = {}, {}
    for rec in data["images"]:
        if rec.get("detected"):
            by_file[rec["file"]] = rec
            by_stem[Path(rec["file"]).stem] = rec
    return by_file, by_stem


def measured_ref(rec, pose_id):
    if not rec:
        return None
    return {
        "file": rec["file"],
        "mean_confidence": rec["mean_confidence"],
        "min_confidence": rec["min_confidence"],
        "weak_joints": rec["weak_joints"],
        "reference": "pose-native/measured-keypoints-full.json#"
                     + rec["file"],
        "fitted_pose_id": pose_id,
        "estimator": "RTMPose (rtmlib Wholebody balanced), "
                     "2026-12-08",
    }


def binding_for(ref):
    b = dict(BINDING)
    if ref:
        b["conditioning_views"] = [
            "skeleton (COCO-17, measured RTMPose 2026-12-08)",
            "edges (planned)", "depth (planned)",
            "normal (planned)"]
    return b


def code(lane, family, expression, wardrobe, tier):
    return "k.%s.%s.%s.%s.%s" % (
        lane, family, expression, wardrobe,
        tier.replace(" ", "-"))


def build():
    poses = {p["id"]: p
             for p in json.loads(POSES.read_text())["poses"]}
    by_file, by_stem = measured_index()
    modules = []
    for pid, (name, lane, expr, wardrobe) in SEED.items():
        p = poses[pid]
        tier = DIFFICULTY.get(p["family"], "be careful")
        ref = measured_ref(by_stem.get(p.get("source_render")), pid)
        modules.append({
            "name": name,
            "code": code(lane, p["family"], expr, wardrobe, tier),
            "pose_id": pid,
            "base_family": p["family"],
            "lane": lane,
            "placement": {"flip_x": False,
                          "camera_angle": p.get("camera_angle"),
                          "camera_height": p.get("camera_height")},
            "expression": expr,
            "expression_text": EXPRESSIONS[expr],
            "wardrobe_lane": wardrobe,
            "outfit_fit": p.get("outfit_fit", []),
            "difficulty": tier,
            "scene": p.get("setting"),
            "prompt_hint": p.get("prompt_hint"),
            "binding": binding_for(ref),
            "measured_keypoints": ref,
            "example_render": None,
            "source_render": p.get("source_render"),
            "notes": p.get("description"),
        })
    for (name, lane, family, expr, wardrobe, tier, pid, render,
         notes) in TONIGHT:
        p = poses.get(pid) if pid else None
        rec = by_file.get(Path(render).name)
        if rec is None and p:
            rec = by_stem.get(p.get("source_render"))
        ref = measured_ref(rec, pid)
        modules.append({
            "name": name,
            "code": code(lane, family, expr, wardrobe, tier),
            "pose_id": pid,
            "base_family": family,
            "lane": lane,
            "placement": {"flip_x": False,
                          "camera_angle": (p or {}).get(
                              "camera_angle", "eye-level"),
                          "camera_height": (p or {}).get(
                              "camera_height", "eye-level")},
            "expression": expr,
            "expression_text": EXPRESSIONS[expr],
            "wardrobe_lane": wardrobe,
            "outfit_fit": (p or {}).get("outfit_fit", [wardrobe]),
            "difficulty": tier,
            "scene": lane,
            "prompt_hint": (p or {}).get("prompt_hint"),
            "binding": binding_for(ref),
            "measured_keypoints": ref,
            "example_render": render,
            "source_render": None,
            "notes": notes,
        })
    modules.sort(key=lambda m: (m["lane"], m["name"]))
    catalog = {
        "schema": "kaedra-pose-modules/1",
        "created": "2026-12-08",
        "lanes": LANES,
        "expressions": EXPRESSIONS,
        "module_count": len(modules),
        "modules": modules,
    }
    CATALOG.write_text(json.dumps(catalog, indent=2) + "\n")
    return catalog


def load():
    if not CATALOG.exists():
        return build()
    return json.loads(CATALOG.read_text())


def brief(module):
    return {
        "module": module["name"],
        "code": module["code"],
        "pose_id": module["pose_id"],
        "base_family": module["base_family"],
        "placement": module["placement"],
        "difficulty": module["difficulty"],
        "context": {
            "lane": module["lane"],
            "wardrobe_lane": module["wardrobe_lane"],
            "scene": module["scene"],
            "expression_gaze": module["expression_text"],
        },
        "binding": dict(module["binding"],
                        prompt_hint=module["prompt_hint"]),
        "measured_keypoints": module.get("measured_keypoints"),
        "example_render": module["example_render"],
    }


def find(catalog, query):
    q = query.strip().lower()
    for m in catalog["modules"]:
        if q in (m["name"].lower(), m["code"].lower()):
            return m
    hits = [m for m in catalog["modules"]
            if q in m["name"].lower() or q in m["code"].lower()]
    return hits[0] if len(hits) == 1 else None


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("build")
    p_list = sub.add_parser("list")
    p_list.add_argument("--lane", default=None)
    p_brief = sub.add_parser("brief")
    p_brief.add_argument("name")
    args = ap.parse_args()
    if args.cmd == "build":
        c = build()
        print("built %d modules -> %s" % (c["module_count"],
                                          CATALOG))
        return
    catalog = load()
    if args.cmd == "list":
        for m in catalog["modules"]:
            if args.lane and m["lane"] != args.lane:
                continue
            print("%-28s %s" % (m["name"], m["code"]))
        return
    m = find(catalog, args.name)
    if not m:
        print("no unique module matching %r; try list" % args.name,
              file=sys.stderr)
        sys.exit(1)
    print(json.dumps(brief(m), indent=2))


if __name__ == "__main__":
    main()
