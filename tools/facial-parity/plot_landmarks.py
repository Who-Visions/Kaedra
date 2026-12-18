import os
"""Plot all 106 dense landmarks, numbered, on a face crop.

Used to verify the 2d106det index layout empirically before defining the
32-point geometry subset. Usage:
  python plot_landmarks.py <image> <out.png> [--all]
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/facial-parity")
import parity


def main():
    img_path, out_path = sys.argv[1], sys.argv[2]
    img = np.array(Image.open(img_path).convert("RGB"))
    faces = parity.detect_faces(img)
    assert faces, "no face found"
    faces.sort(key=lambda f: f["score"], reverse=True)
    f = faces[0]
    pts = parity.landmarks106(img, f["kps5"])
    x1, y1, x2, y2 = [int(v) for v in f["bbox"]]
    pad = 80
    x1, y1 = max(0, x1 - pad), max(0, y1 - pad)
    x2, y2 = min(img.shape[1], x2 + pad), min(img.shape[0], y2 + pad)
    crop = Image.fromarray(img[y1:y2, x1:x2])
    scale = 1000 / max(crop.size)
    crop = crop.resize((int(crop.width * scale), int(crop.height * scale)))
    draw = ImageDraw.Draw(crop)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
    except OSError:
        font = ImageFont.load_default()
    for i, (px, py) in enumerate(pts):
        cx, cy = (px - x1) * scale, (py - y1) * scale
        r = 4
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 0, 0), outline=(255, 255, 0))
        draw.text((cx + 5, cy - 6), str(i), fill=(255, 255, 0), font=font)
    # face box outline
    draw.rectangle(
        [(f["bbox"][0] - x1) * scale, (f["bbox"][1] - y1) * scale,
         (f["bbox"][2] - x1) * scale, (f["bbox"][3] - y1) * scale],
        outline=(0, 255, 0), width=2,
    )
    crop.save(out_path)
    print(f"wrote {out_path}  face bbox={f['bbox']} det={f['score']:.3f}")


if __name__ == "__main__":
    main()
