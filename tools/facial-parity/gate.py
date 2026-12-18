#!/usr/bin/env python3
"""Gate: a render must pass this before it is offered for the Dressing Room.

Usage:
    ~/workspace/fashion-native/.venv/bin/python gate.py <image> [--ref <avatar>] [--json]

Exit codes:
    0  accept   -> offer the render for the Dressing Room.
    1  reject   -> do NOT offer. Regenerate ONCE with the avatar weighted
                   harder as the identity reference, then run the gate
                   again. If it still rejects, report the score to Dave
                   and stop; never loop forever.
    2  review / detection_failed / no_face -> do NOT auto-offer. Needs
                   Dave's eyes (or a re-render for a detection failure).
                   Report the score and the reason to Dave.

The gate never regenerates anything itself and never edits the Dressing
Room; it only scores and reports. The caller (Kaedra) does the
regeneration and the offer.
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import parity  # noqa: E402

EXIT = {"accept": 0, "reject": 1, "review": 2, "detection_failed": 2, "no_face": 2}


def main():
    ap = argparse.ArgumentParser(description="Facial parity gate for Dressing Room renders")
    ap.add_argument("image", help="render to gate")
    ap.add_argument("--ref", default=os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/avatars/avatar-1796630478239626575-0.webp",
                    help="avatar reference image")
    ap.add_argument("--json", action="store_true", help="print only the JSON report")
    args = ap.parse_args()

    ref = parity.load_reference(args.ref)
    rep = parity.analyze(args.image, ref)
    rep.pop("landmarks106", None)
    verdict = rep["verdict"]
    f = rep["faces"][0] if rep["faces"] else {}
    code = EXIT.get(verdict, 2)

    if verdict == "accept":
        action = "PASS: offer for the Dressing Room."
    elif verdict == "reject":
        action = ("FAIL: do not offer. Regenerate ONCE with the avatar weighted harder, "
                  "re-gate, and if it still fails report the score to Dave; do not loop.")
    elif verdict == "review":
        action = "REVIEW: do not auto-offer; needs Dave's eyes. " + (f.get("note") or "weak face match.")
    elif verdict == "detection_failed":
        action = ("DETECTION FAILED: the face could not be located reliably "
                  "(skin_fraction %.3f); do not score it, re-render or check by eye."
                  % (f.get("skin_fraction") or 0))
    else:  # no_face
        action = "NO FACE: no face detected; this is a back view or the face is hidden. Check by eye."

    line = (f"gate {verdict} score={rep['score']} "
            f"cos={f.get('cosine')} embed={f.get('embed_score')} geo={f.get('geometry_score')} "
            f"skin={f.get('skin_fraction')} :: {action}")
    if args.json:
        print(json.dumps(rep, indent=2))
    else:
        print(line)
        print(json.dumps(rep, indent=2))
    return code


if __name__ == "__main__":
    sys.exit(main())
