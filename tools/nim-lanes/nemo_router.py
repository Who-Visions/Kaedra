#!/usr/bin/env python3
"""Nemo family smart router: one MCP server for the Nemotron models.

Modes pick the model, and every call falls through to the next model
on 404, 410 or 429, so a dead model never kills the lane:
  fast     -> nemotron-3.5-lightning-30b-a3b (quick answers)
  balanced -> nemotron-3-nano-omni-30b-a3b-reasoning (verified live)
  deep     -> nemotron-3-ultra-550b-a55b (hardest thinking)
  auto     -> fast for short prompts, deep for long or hard prompts,
              balanced for everything else
Fallback order after the picked model: nano reasoning, bolt, lightning.

Free tier: up to 40 requests per minute for most models.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nim_mcp import chat_with_fallback, text_result, serve

FAST = "nvidia/nemotron-3.5-lightning-30b-a3b"
BALANCED = "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning"
DEEP = "nvidia/nemotron-3-ultra-550b-a55b"
BOLT = "nvidia/nemotron-3.5-bolt-e4b"

MODELS = {
    "fast": [FAST, BOLT, BALANCED],
    "balanced": [BALANCED, BOLT, FAST],
    "deep": [DEEP, BALANCED, BOLT],
}

HARD_WORDS = ("prove", "derive", "architect", "design a", "debug",
              "why does", "explain in depth", "compare and contrast")


def pick_mode(prompt, mode):
    if mode != "auto":
        return mode
    low = prompt.lower()
    if len(prompt) > 1500 or any(w in low for w in HARD_WORDS):
        return "deep"
    if len(prompt) < 200:
        return "fast"
    return "balanced"


def nemo(args):
    prompt = args.get("prompt")
    if not prompt:
        raise ValueError("prompt is required")
    mode = args.get("mode", "auto")
    if mode not in ("auto", "fast", "balanced", "deep"):
        raise ValueError("mode must be auto, fast, balanced or deep")
    picked = pick_mode(prompt, mode)
    system = args.get("system")
    max_tokens = int(args.get("max_tokens", 1024))
    temperature = float(args.get("temperature", 0.7))
    text, used, _ = chat_with_fallback(
        MODELS[picked], prompt, system=system,
        max_tokens=max_tokens, temperature=temperature)
    return text_result(text, model_used=used,
                       extra="mode: %s (asked %s)" % (picked, mode))


TOOLS = [
    {
        "name": "nemo",
        "description": "Reason with the Nemotron family. Mode auto picks fast, balanced or deep from the prompt; or set it directly. Falls through to the next Nemotron on failure.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string"},
                "mode": {"type": "string", "enum": ["auto", "fast", "balanced", "deep"], "default": "auto"},
                "system": {"type": "string"},
                "max_tokens": {"type": "integer", "default": 1024},
                "temperature": {"type": "number", "default": 0.7},
            },
            "required": ["prompt"],
        },
        "handler": nemo,
    },
]

if __name__ == "__main__":
    serve("nemo-router", TOOLS)
