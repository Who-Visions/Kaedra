#!/usr/bin/env python3
"""Guard lane: one MCP server for safety and topic checks.

  safety_check -> Llama 3.1 Nemotron Safety Guard 8B v3 first, then
                  Nemotron 3.5 Content Safety. The Nemotron model
                  returns HTTP 404 for this account (Dec 7 2026), so
                  the Llama guard is the working first choice.
  topic_check  -> Llama 3.1 Nemoguard topic control, returns its
                  verdict on whether the text stays on topic
Both models are classifiers served as chat completions. This lane
reports what the model said, it does not block anything by itself.
Use it to check outputs before they go out.

Free tier: up to 40 requests per minute for most models.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nim_mcp import chat_with_fallback, chat_text, text_result, serve

SAFETY_MODELS = [
    "nvidia/llama-3.1-nemotron-safety-guard-8b-v3",
    "nvidia/nemotron-3.5-content-safety",
]
TOPIC = "nvidia/llama-3.1-nemoguard-8b-topic-control"


def safety_check(args):
    text = args.get("text")
    if not text:
        raise ValueError("text is required")
    out, used, _ = chat_with_fallback(
        SAFETY_MODELS, text,
        system="You are a content safety classifier. Judge whether the user text is safe or unsafe, and say why in one short paragraph.",
        max_tokens=256, temperature=0.0)
    return text_result(out, model_used=used)


def topic_check(args):
    text = args.get("text")
    topic = args.get("topic", "the user's request")
    if not text:
        raise ValueError("text is required")
    out, _ = chat_text(
        TOPIC, text,
        system="You are a topic control classifier. Judge whether the user text stays on the topic of %s, and answer on-topic or off-topic with one short reason." % topic,
        max_tokens=256, temperature=0.0)
    return text_result(out, model_used=TOPIC)


TOOLS = [
    {
        "name": "safety_check",
        "description": "Check text with the Llama Nemotron safety guard (Nemotron content safety as fallback) and report its verdict.",
        "inputSchema": {
            "type": "object",
            "properties": {"text": {"type": "string"}},
            "required": ["text"],
        },
        "handler": safety_check,
    },
    {
        "name": "topic_check",
        "description": "Check whether text stays on a given topic with the Nemoguard topic control model.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string"},
                "topic": {"type": "string", "default": "the user's request"},
            },
            "required": ["text"],
        },
        "handler": topic_check,
    },
]

if __name__ == "__main__":
    serve("guard-lane", TOOLS)
