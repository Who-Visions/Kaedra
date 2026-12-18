#!/usr/bin/env python3
"""Kimi lane: dedicated MCP server for moonshotai/kimi-k3.1-pro.

Kimi K3.1 Pro is the long-context lane: 1M token context window, tool
use, thinking, and vision. One model, no routing, so this lane is
simple on purpose. Use it when the job needs a whole repo, a long
transcript, or a folder of docs in a single call.

Free tier: up to 40 requests per minute for most models.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nim_mcp import chat_text, chat_image, text_result, serve

MODEL = "moonshotai/kimi-k3.1-pro"


def kimi_chat(args):
    prompt = args.get("prompt")
    if not prompt:
        raise ValueError("prompt is required")
    system = args.get("system")
    max_tokens = int(args.get("max_tokens", 1024))
    temperature = float(args.get("temperature", 0.7))
    text, _ = chat_text(MODEL, prompt, system=system,
                        max_tokens=max_tokens, temperature=temperature)
    return text_result(text, model_used=MODEL)


def kimi_describe_image(args):
    image_url = args.get("image_url")
    prompt = args.get("prompt", "Describe this image in detail.")
    if not image_url:
        raise ValueError("image_url is required")
    text, _ = chat_image(MODEL, prompt, image_url, max_tokens=1024)
    return text_result(text, model_used=MODEL)


TOOLS = [
    {
        "name": "kimi_chat",
        "description": "Chat with Kimi K3.1 Pro, 1M context, thinking and tool use. Best for long documents, whole repos, and long transcripts.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string"},
                "system": {"type": "string"},
                "max_tokens": {"type": "integer", "default": 1024},
                "temperature": {"type": "number", "default": 0.7},
            },
            "required": ["prompt"],
        },
        "handler": kimi_chat,
    },
    {
        "name": "kimi_describe_image",
        "description": "Describe an image with Kimi K3.1 Pro vision. Takes a public image URL.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "image_url": {"type": "string"},
                "prompt": {"type": "string", "default": "Describe this image in detail."},
            },
            "required": ["image_url"],
        },
        "handler": kimi_describe_image,
    },
]

if __name__ == "__main__":
    serve("kimi-lane", TOOLS)
