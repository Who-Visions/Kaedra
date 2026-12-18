#!/usr/bin/env python3
"""Local vision with Gemma 4 abliterated E2B, running on this box in Ollama.

Why this exists: the NIM vision lane needs a public image URL and a
hosted model. This one reads a local file straight off disk, free,
private, no upload. It is the first local vision this box has ever had.

Model: huihui_ai/gemma-4-abliterated:E2B-qat (4.4 GB, 128K context).
It is a thinking model: it spends tokens thinking before it answers,
so num_predict defaults to 512. Give it less and you can get an empty
answer with all tokens spent thinking.

Resolution: Gemma 4 reads images at a variable resolution set by a
token budget (70 / 140 / 280 / 560 / 1120 visual tokens). More tokens
mean finer detail, fewer mean faster inference. Ollama does not expose
the budget directly, so this tool controls it by resizing the image
before sending: --detail high caps the long edge at 1024px, medium at
768px (default, good balance on this CPU box), low at 512px for quick
passes. Lower resolution is faster but can miss small details, so use
high for object detection, OCR, or counting small items, and low for
a fast caption of a whole scene.

Prompting (from the Gemma 4 vision guide): be specific and give the
task and the constraints in the prompt, instead of a bare "describe
this image". Example: "describe the outfit in this image in one
sentence, naming each garment and accessory". Do not expect exact
counts for extremely dense or tiny objects; use high detail for the
best accuracy there.

Usage:
  python3 vision.py ~/workspace/your_files/kaedra-renders/10-news-anchor-nougenai.png
  python3 vision.py render.png --prompt "Describe the outfit in one sentence."
  python3 vision.py render.png --prompt "..." --num-predict 1024

Verified 2026-12-07: render 09 night poolside read correctly
(black crop top with neon trim, short black leather skirt, heavy gold
chains and bracelets). Render 10 news anchor tested the same day.
"""
import argparse
import base64
import io
import json
import os
import sys
import urllib.request

try:
    from PIL import Image
except ImportError:  # pragma: no cover - Pillow is installed on this box
    Image = None

OLLAMA = os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434")
MODEL = os.environ.get("GEMMA4_MODEL", "huihui_ai/gemma-4-abliterated:E2B-qat")

# Gemma 4 token budgets are 70 / 140 / 280 / 560 / 1120 visual tokens.
# Ollama exposes no budget flag, so the tool approximates it by
# resizing the long edge before sending: fewer pixels, fewer patches,
# faster inference on CPU, less fine detail.
DETAIL_MAX_EDGE = {"high": 1024, "medium": 768, "low": 512}


def load_image_b64(path, detail):
    """Read an image, downscale to the detail cap, return base64 JPEG."""
    max_edge = DETAIL_MAX_EDGE[detail]
    if Image is None:
        with open(path, "rb") as f:
            return base64.b64encode(f.read()).decode()
    im = Image.open(path).convert("RGB")
    w, h = im.size
    longest = max(w, h)
    if longest > max_edge:
        scale = max_edge / longest
        im = im.resize((round(w * scale), round(h * scale)),
                       Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


def describe(path, prompt, num_predict=512, detail="medium"):
    image_b64 = load_image_b64(path, detail)
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "user", "content": prompt, "images": [image_b64]},
        ],
        "stream": False,
        "options": {"num_predict": num_predict},
    }
    req = urllib.request.Request(
        OLLAMA + "/api/chat",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=600) as resp:
        data = json.load(resp)
    msg = data.get("message", {})
    return msg.get("content", "").strip(), data


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("image", help="local image file")
    ap.add_argument("--prompt", default="Describe this image in detail.",
                    help="what to ask about the image")
    ap.add_argument("--num-predict", type=int, default=512)
    ap.add_argument("--detail", choices=["high", "medium", "low"],
                    default="medium",
                    help="image resolution cap: high 1024px, medium 768px "
                         "(default), low 512px long edge")
    ap.add_argument("--json", action="store_true",
                    help="print the full Ollama response as JSON")
    args = ap.parse_args()
    if not os.path.isfile(args.image):
        print("no such file: %s" % args.image, file=sys.stderr)
        return 2
    text, data = describe(args.image, args.prompt, args.num_predict,
                          args.detail)
    if args.json:
        print(json.dumps(data, indent=2))
    else:
        print(text)
        if not text:
            print("(empty answer: the model likely spent all tokens "
                  "thinking, retry with a larger --num-predict)",
                  file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
