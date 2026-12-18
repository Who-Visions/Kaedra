#!/usr/bin/env python3
"""Code lane: one MCP server for code completion and review.

  code_complete -> Poolside Laguna first, then GLM 5.3 Flash
  code_review   -> Poolside Laguna first, then GLM 5.3 Flash
StarCoder2 15B was the first choice for both, but it returns HTTP 404
for this account (Dec 7 2026, probed directly), so it was removed
rather than wasting a call that always fails. Both tools fall through
on 404, 410 or 429 and say which model answered.

Free tier: up to 40 requests per minute for most models.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nim_mcp import chat_with_fallback, text_result, serve

LAGUNA = "poolside/laguna-xs-2.1"
GLM = "z-ai/glm-5.3-flash"


def code_complete(args):
    prompt = args.get("prompt")
    if not prompt:
        raise ValueError("prompt is required")
    max_tokens = int(args.get("max_tokens", 1024))
    text, used, _ = chat_with_fallback(
        [LAGUNA, GLM], prompt, max_tokens=max_tokens, temperature=0.2)
    return text_result(text, model_used=used)


def code_review(args):
    code = args.get("code")
    if not code:
        raise ValueError("code is required")
    focus = args.get("focus", "bugs, security issues, and clarity")
    prompt = ("Review this code for %s. Be specific, quote the lines, "
              "and suggest fixes.\n\n%s" % (focus, code))
    max_tokens = int(args.get("max_tokens", 1024))
    text, used, _ = chat_with_fallback(
        [LAGUNA, GLM], prompt, max_tokens=max_tokens,
        temperature=0.3)
    return text_result(text, model_used=used)


TOOLS = [
    {
        "name": "code_complete",
        "description": "Write or complete code with Poolside Laguna, falling back to GLM Flash. Low temperature for deterministic output.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string"},
                "max_tokens": {"type": "integer", "default": 1024},
            },
            "required": ["prompt"],
        },
        "handler": code_complete,
    },
    {
        "name": "code_review",
        "description": "Review code for bugs, security issues and clarity with Poolside Laguna, falling back to GLM Flash.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "code": {"type": "string"},
                "focus": {"type": "string", "default": "bugs, security issues, and clarity"},
                "max_tokens": {"type": "integer", "default": 1024},
            },
            "required": ["code"],
        },
        "handler": code_review,
    },
]

if __name__ == "__main__":
    serve("code-lane", TOOLS)
