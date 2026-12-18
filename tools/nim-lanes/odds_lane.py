#!/usr/bin/env python3
"""Odds and ends lane: translation and embeddings.

  translate   -> Riva Translate 4B, chat completions
  embed_text  -> Nemotron 3.5 Embed 1B first, then Arctic Embed Large,
                 then NV EmbedQA Mistral 7B, via the embeddings endpoint
                 with input_type query (required for asymmetric models)
pii_scan was removed Dec 7 2026: Gliner2 PII is an extraction model,
not a chat model, and the chat completions call returns HTTP 422
(invalid extraction request). It needs a different call shape.
Video models (Cosmos Reason, synthetic video detector) are NOT wired
here: they need video input and a different call shape, and are
untested. See LANES.md.

Free tier: up to 40 requests per minute for most models.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nim_mcp import chat_text, embed, text_result, serve

TRANSLATE = "nvidia/riva-translate-4b-instruct-v2"
EMBED_MODELS = [
    "nvidia/nemotron-3.5-embed-1b",
    "snowflake/arctic-embed-l",
    "nvidia/nv-embedqa-mistral-7b-v2",
]


def translate(args):
    text = args.get("text")
    target = args.get("target_language")
    if not text or not target:
        raise ValueError("text and target_language are required")
    source = args.get("source_language", "auto-detected")
    out, _ = chat_text(
        TRANSLATE,
        "Translate this text from %s to %s. Return only the translation.\n\n%s"
        % (source, target, text),
        max_tokens=512, temperature=0.0)
    return text_result(out, model_used=TRANSLATE)


def embed_text(args):
    texts = args.get("texts")
    if not texts:
        raise ValueError("texts is required")
    if isinstance(texts, str):
        texts = [texts]
    last_error = None
    for model in EMBED_MODELS:
        try:
            resp = embed(model, texts, input_type="query")
            data = resp.get("data", [])
            dims = [len(d.get("embedding", [])) for d in data]
            return text_result(
                "Embedded %d text(s)." % len(data), model_used=model,
                extra="dimensions: %s" % dims)
        except Exception as e:
            last_error = e
            continue
    raise ValueError("all embedding models failed, last error: %s" % last_error)


TOOLS = [
    {
        "name": "translate",
        "description": "Translate text to a target language with Riva Translate 4B. Returns only the translation.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string"},
                "target_language": {"type": "string"},
                "source_language": {"type": "string", "default": "auto-detected"},
            },
            "required": ["text", "target_language"],
        },
        "handler": translate,
    },
    {
        "name": "embed_text",
        "description": "Embed one or more texts with Nemotron Embed, falling back to Arctic Embed then NV EmbedQA. Returns the count and dimensions, not the vectors.",
        "inputSchema": {
            "type": "object",
            "properties": {"texts": {"type": ["string", "array"]}},
            "required": ["texts"],
        },
        "handler": embed_text,
    },
]

if __name__ == "__main__":
    serve("odds-lane", TOOLS)
