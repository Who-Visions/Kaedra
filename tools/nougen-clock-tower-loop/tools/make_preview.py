"""Watermarked low-res preview for the gallery. Runs on Phoebus/Blade, never in the cloud.

usage: python3 make_preview.py <authorized.jpg> <preview.jpg> [--long-edge 1024] [--text "WHO VISIONS · PREVIEW"]
Strips EXIF/GPS from the preview; the original keeps its EXIF and is only served after payment.
"""
import argparse

from PIL import Image, ImageDraw, ImageFont, ImageOps


def make_preview(src: str, dst: str, long_edge: int = 1024, text: str = "WHO VISIONS · PREVIEW") -> None:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((long_edge, long_edge))
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(layer)
        size = max(14, im.width // 18)
        try:
            font = ImageFont.load_default(size=size)
        except TypeError:
            font = ImageFont.load_default()
        w = draw.textlength(text, font=font)
        step_y = size * 4
        for row, y in enumerate(range(-size, im.height + size, step_y)):
            x = -(row % 2) * (w / 2)
            while x < im.width:
                draw.text((x, y), text, font=font, fill=(255, 255, 255, 70))
                x += w + size * 2
        out = Image.alpha_composite(im.convert("RGBA"), layer).convert("RGB")
        out.save(dst, "JPEG", quality=70, optimize=True)  # no exif= argument: metadata dropped


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--long-edge", type=int, default=1024)
    ap.add_argument("--text", default="WHO VISIONS · PREVIEW")
    a = ap.parse_args()
    make_preview(a.src, a.dst, a.long_edge, a.text)
