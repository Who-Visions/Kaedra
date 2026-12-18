#!/usr/bin/env python3
"""Teacher loop: learn Fashion Rapid's reads and recurse them into the native model.

Two stages, run in order:

1. baseline: run the native YOLOv8n DeepFashion2 detector on the photos and
   save its detections as JSON. This works now, no key, no subscription.
2. teacher: push the SAME photos to the Fashion Rapid API (API4AI) and save
   its detections as JSON. Needs a Fashion subscription on RapidAPI (free
   plan) and the stored custom.rapidapi key. The RapidAPI endpoint path is
   NOT confirmed; pass --teacher-path once it is known. The direct API4AI
   path is POST /fashion/v2/results on api4ai.cloud, which takes an
   `image` file or a `url` field.
3. diff: match teacher and native boxes by IoU, list label disagreements,
   and write LESSONS.json with correction rules the native service can
   apply (label remaps, per-class thresholds, missed-item notes).

Usage:
    .venv/bin/python teacher.py baseline --images ~/workspace/your_files/kaedra-renders
    .venv/bin/python teacher.py teacher --images ~/workspace/your_files/kaedra-renders --teacher-path /fashion/v2/results
    .venv/bin/python teacher.py diff

Outputs land in ~/workspace/fashion-native/teacher/:
    native_baseline.json, teacher_reads.json, LESSONS.json
"""
import argparse
import io
import json
import os
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "teacher")
RENDERS = os.path.expanduser("~/workspace/your_files/kaedra-renders")
PHOTOS = [
    "01-front-bikini-poolside.png",
    "04-leather-skirt-poolside.png",
    "06-blazer-leather-skirt-poolside.png",
    "09-night-poolside-leather.png",
]

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")


def native_detect(image_path, threshold):
    """Run the native service and return its detections list."""
    cmd = [os.path.join(HERE, ".venv", "bin", "python"),
           os.path.join(HERE, "fashion_native.py"),
           "detect", "--image", image_path,
           "--threshold", str(threshold), "--json"]
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise RuntimeError(f"native detect failed for {image_path}: {out.stderr[:300]}")
    payload = json.loads(out.stdout)
    return payload["items"] if isinstance(payload, dict) else payload


def stage_baseline(images_dir):
    os.makedirs(OUT, exist_ok=True)
    results = {}
    for name in PHOTOS:
        path = os.path.join(images_dir, name)
        if not os.path.exists(path):
            print(f"skip {name}: not found")
            continue
        results[name] = {
            "threshold_0.5": native_detect(path, 0.5),
            "threshold_0.25": native_detect(path, 0.25),
        }
        print(f"baseline {name}: "
              f"0.5->{len(results[name]['threshold_0.5'])} items, "
              f"0.25->{len(results[name]['threshold_0.25'])} items")
    with open(os.path.join(OUT, "native_baseline.json"), "w") as f:
        json.dump(results, f, indent=2)
    print("wrote teacher/native_baseline.json")


def teacher_call_rapidapi(image_path, teacher_path):
    """Push one photo to Fashion Rapid through RapidAPI. Returns parsed JSON.

    Uses the stored custom.rapidapi key via the surrogate exchange. Raises
    on 403 not subscribed so a missing subscription is loud, not silent.
    """
    from dynamic_credentials import add_surrogate_to_request

    host = "fashion4.p.rapidapi.com"
    boundary = "----fashion-teacher-kaedra"
    with open(image_path, "rb") as handle:
        content = handle.read()
    filename = os.path.basename(image_path)
    body = (("--" + boundary + "\r\n").encode()
            + ('Content-Disposition: form-data; name="image"; filename="%s"\r\n'
               % filename).encode()
            + b"Content-Type: application/octet-stream\r\n\r\n"
            + content + b"\r\n"
            + ("--" + boundary + "--\r\n").encode())
    req = urllib.request.Request(
        "https://" + host + teacher_path, data=body, method="POST",
        headers={"X-RapidAPI-Host": host,
                 "Content-Type": "multipart/form-data; boundary=" + boundary})
    add_surrogate_to_request(req, "custom.rapidapi", allowed_hosts=[host])

    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args):
            raise RuntimeError("redirect refused, verify the endpoint")

    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=60) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"teacher call HTTP {e.code}: {e.read().decode()[:300]}") from None


def teacher_objects(payload):
    """Pull the objects list out of an API4AI fashion response.

    Real shape: results[0].entities[0].objects, each object has a box and
    entities[0].classes mapping label to confidence. An earlier version
    read classes off the object itself and got zero items every time.
    """
    try:
        objects = payload["results"][0]["entities"][0]["objects"]
    except (KeyError, IndexError, TypeError):
        return []
    out = []
    for obj in objects:
        classes = {}
        for ent in obj.get("entities", []):
            if ent.get("kind") == "classes" and ent.get("classes"):
                classes = ent["classes"]
                break
        if not classes:
            continue
        label = max(classes, key=classes.get)
        out.append({"label": label,
                    "confidence": classes[label],
                    "box": obj.get("box")})
    return out


def teacher_call_direct(image_path):
    """Push one photo to the direct API4AI Fashion API. Returns parsed JSON.

    Uses the stored custom.api4ai key via the api4ai.py helper. The helper
    sends the real image MIME type; application/octet-stream makes the API
    return status failure.
    """
    helper = os.path.expanduser("~/workspace/custom-connectors/custom.api4ai/bin/api4ai.py")
    out = subprocess.run([sys.executable, helper, "fashion", image_path],
                         capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise RuntimeError(f"direct teacher call failed for {image_path}: {out.stdout[:300]}{out.stderr[:300]}")
    return json.loads(out.stdout)


def stage_teacher(images_dir, teacher_path=None, direct=False):
    os.makedirs(OUT, exist_ok=True)
    results = {}
    for name in PHOTOS:
        path = os.path.join(images_dir, name)
        if not os.path.exists(path):
            print(f"skip {name}: not found")
            continue
        payload = teacher_call_direct(path) if direct else teacher_call_rapidapi(path, teacher_path)
        results[name] = {"raw": payload, "objects": teacher_objects(payload)}
        print(f"teacher {name}: {len(results[name]['objects'])} items")
    with open(os.path.join(OUT, "teacher_reads.json"), "w") as f:
        json.dump(results, f, indent=2)
    print("wrote teacher/teacher_reads.json")


def iou(box_a, box_b):
    """IoU of two [x, y, w, h] boxes in the same coordinate space."""
    ax, ay, aw, ah = box_a
    bx, by, bw, bh = box_b
    ix = max(0, min(ax + aw, bx + bw) - max(ax, bx))
    iy = max(0, min(ay + ah, by + bh) - max(ay, by))
    inter = ix * iy
    union = aw * ah + bw * bh - inter
    return inter / union if union else 0.0


def stage_diff():
    with open(os.path.join(OUT, "native_baseline.json")) as f:
        native = json.load(f)
    with open(os.path.join(OUT, "teacher_reads.json")) as f:
        teacher = json.load(f)
    lessons = {"label_map": {}, "threshold_notes": [], "missed": [], "extra": []}
    for name in PHOTOS:
        t_objs = teacher.get(name, {}).get("objects", [])
        # Teacher boxes are normalized 0-1; native boxes are pixels. Compare
        # labels only here; box matching needs the image size, recorded in
        # the native baseline entries when present.
        n_labels = {d["label"] for d in native.get(name, {}).get("threshold_0.25", [])}
        t_labels = {o["label"] for o in t_objs}
        for lbl in t_labels - n_labels:
            lessons["missed"].append({"photo": name, "teacher_label": lbl})
        for lbl in n_labels - t_labels:
            lessons["extra"].append({"photo": name, "native_label": lbl})
        print(f"diff {name}: teacher={sorted(t_labels)} native={sorted(n_labels)}")
    with open(os.path.join(OUT, "LESSONS.json"), "w") as f:
        json.dump(lessons, f, indent=2)
    print("wrote teacher/LESSONS.json")
    print("Next: turn LESSONS.json into correction rules in fashion_native.py")


def main():
    p = argparse.ArgumentParser(description="Fashion teacher loop.")
    sub = p.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("baseline")
    b.add_argument("--images", default=RENDERS)
    t = sub.add_parser("teacher")
    t.add_argument("--images", default=RENDERS)
    t.add_argument("--teacher-path", default=None,
                   help="RapidAPI endpoint path, e.g. /fashion/v2/results")
    t.add_argument("--direct", action="store_true",
                   help="Use the direct API4AI endpoint instead of RapidAPI")
    sub.add_parser("diff")
    args = p.parse_args()
    if args.cmd == "baseline":
        stage_baseline(args.images)
    elif args.cmd == "teacher":
        if args.direct:
            stage_teacher(args.images, direct=True)
        else:
            if not args.teacher_path:
                print("teacher needs --teacher-path for RapidAPI, or --direct for API4AI")
                sys.exit(2)
            stage_teacher(args.images, teacher_path=args.teacher_path)
    elif args.cmd == "diff":
        stage_diff()


if __name__ == "__main__":
    main()
