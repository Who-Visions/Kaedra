#!/usr/bin/env python3
"""Vision lane smart router: one MCP server for image understanding.

Modes pick the model, and every call falls through to the next model
on 404, 410 or 429:
  auto     -> Kimi K3.1 Pro first (1M context VLM), then Super VL
  detailed -> Nemotron 3.5 Super VL 120B first, then Kimi
  quick    -> Kimi only. Gemma 3 12B was the first choice, but it
              returns HTTP 404 for this account (Dec 7 2026), same
              as Gemma 3 4B, so the fallback was the only working
              model and quick now calls it directly.
Takes a public image URL. The local box has no vision, this lane is
what fills that gap.

Free tier: up to 40 requests per minute for most models.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nim_mcp import chat_with_fallback, text_result, serve

KIMI = "moonshotai/kimi-k3.1-pro"
SUPER_VL = "nvidia/nemotron-3.5-super-vl-120b-a12b"

MODELS = {
    "auto": [KIMI, SUPER_VL],
    "detailed": [SUPER_VL, KIMI],
    "quick": [KIMI],
}


def describe_image(args):
    image_url = args.get("image_url")
    if not image_url:
        raise ValueError("image_url is required")
    prompt = args.get("prompt", "Describe this image in detail.")
    mode = args.get("mode", "auto")
    if mode not in MODELS:
        raise ValueError("mode must be auto, detailed or quick")
    max_tokens = int(args.get("max_tokens", 1024))
    text, used, _ = chat_with_fallback(
        MODELS[mode], prompt, max_tokens=max_tokens, image_url=image_url)
    return text_result(text, model_used=used,
                       extra="mode: %s" % mode)


TOOLS = [
    {
        "name": "describe_image",
        "description": "Describe an image from a public URL. Mode auto uses Kimi, detailed uses the 120B Super VL model, quick uses Kimi directly. Falls through to the next vision model on failure.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "image_url": {"type": "string"},
                "prompt": {"type": "string", "default": "Describe this image in detail."},
                "mode": {"type": "string", "enum": ["auto", "detailed", "quick"], "default": "auto"},
                "max_tokens": {"type": "integer", "default": 1024},
            },
            "required": ["image_url"],
        },
        "handler": describe_image,
    },
]

if __name__ == "__main__":
    serve("vision-router", TOOLS)
