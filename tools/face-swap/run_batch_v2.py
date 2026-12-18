#!/usr/bin/env python3
"""Retest batch for swap pipeline v2 (Dec 8, 2026).

Runs pink bed, black lace control, and the 11-photo batch through
swap_v2, gates every output with facial-parity, saves renders with
next free numbers, and writes a JSON + markdown report.
"""
import json
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import swap_v2  # noqa: E402
from PIL import Image  # noqa: E402

AVATAR = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/avatars/avatar-1796630478239626575-0.webp"
USER = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/user/files"
RENDERS = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/your_files/kaedra-renders"
GATE = [os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/fashion-native/.venv/bin/python",
        os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/facial-parity/gate.py"]

# (label, source file, output render filename)
JOBS = [
    ("pink-bed", "1803_27_n95r.jpg", "182-swap-v2-pink-bed.png"),
    ("black-lace-control", "1809_31_c2jv.png",
     "183-swap-v2-black-lace-bed.png"),
    ("155-harness-lingerie", "1840_41_26hi.jpg",
     "184-swap-v2-harness-lingerie.png"),
    ("156-sheer-bodysuit-paddle", "1842_42_wv64.jpg",
     "185-swap-v2-sheer-bodysuit-paddle.png"),
    ("157-latex-cutout-dress", "1841_43_geft.jpg",
     "186-swap-v2-latex-cutout-dress.png"),
    ("158-red-leather-coat", "1839_44_pgmu.jpg",
     "187-swap-v2-red-leather-coat.png"),
    ("159-fishnet-couch", "1837_45_ojkl.jpg",
     "188-swap-v2-fishnet-couch.png"),
    ("160-red-leather-boots", "1838_46_nh9l.jpg",
     "189-swap-v2-red-leather-boots.png"),
    ("161-leather-pants-gloves", "1835_47_dxvf.jpg",
     "190-swap-v2-leather-pants-gloves.png"),
    ("162-rose-wall-harness", "1834_48_tr66.jpg",
     "191-swap-v2-rose-wall-harness.png"),
    ("163-laceup-bodysuit-mannequin", "1833_49_wbux.jpg",
     "192-swap-v2-laceup-bodysuit-mannequin.png"),
    ("164-brown-harness-kneel", "1832_50_3rey.jpg",
     "193-swap-v2-brown-harness-kneel.png"),
    ("165-visor-latex-bikini", "1831_51_ulmd.jpg",
     "194-swap-v2-visor-latex-bikini.png"),
]


def gate(path):
    p = subprocess.run(GATE + [path], capture_output=True, text=True)
    line = (p.stdout.strip().splitlines() or [""])[0]
    return line


def main():
    only = sys.argv[1:] or None
    report = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                          "batch-v2-report.json")
    results = []
    if only and os.path.exists(report):
        with open(report) as f:
            results = [r for r in json.load(f) if r["label"] not in only]
    for label, src, out_name in JOBS:
        if only and label not in only:
            continue
        src_path = os.path.join(USER, src)
        out_path = os.path.join(RENDERS, out_name)
        t0 = time.time()
        rec = {"label": label, "source": src, "output": out_name}
        try:
            out, _alpha, info, checks = swap_v2.swap(
                AVATAR, src_path, restore=True)
            Image.fromarray(out).save(out_path)
            rec["info"] = info
            rec["checks"] = checks
            rec["gate"] = gate(out_path)
        except Exception as e:  # noqa: BLE001 - report, keep batch going
            rec["error"] = "%s: %s" % (type(e).__name__, e)
        rec["wall_seconds"] = round(time.time() - t0, 1)
        results.append(rec)
        print(label, rec.get("gate", rec.get("error")),
              "checks_flag=", rec.get("checks", {}).get("any_flag"),
              "wall=", rec["wall_seconds"], flush=True)
        # Write incrementally: an OOM kill mid-batch must not lose
        # completed results (happened Dec 8, memory-tight box).
        order = {j[0]: i for i, j in enumerate(JOBS)}
        results.sort(key=lambda r: order.get(r["label"], 99))
        with open(report, "w") as f:
            json.dump(results, f, indent=2)
    print("report:", report)
    return 0


if __name__ == "__main__":
    sys.exit(main())
