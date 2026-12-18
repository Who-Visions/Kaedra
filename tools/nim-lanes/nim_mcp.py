#!/usr/bin/env python3
"""Shared base for the NIM lane MCP servers. Stdlib only.

Every lane is a small MCP server over stdio (newline-delimited JSON-RPC):
it answers initialize, tools/list and tools/call, and nothing else. The
lane modules import this file, declare their tools, and call serve().

All NIM calls go through the stored custom.nvidia-nim key via the
surrogate exchange, the same way the nim.py helper does. No key is ever
in a file, an argument, or an environment variable.

Rate limits: the NVIDIA free tier allows up to 40 requests per minute
for most models, no per-token billing. Routers fall through to the next
model on 404, 410 or 429, and say which model actually answered.
"""
import json
import sys
import urllib.error
import urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

BASE = "https://integrate.api.nvidia.com/v1"
ALLOWED = ["integrate.api.nvidia.com", "ai.api.nvidia.com"]
PROVIDER = "custom.nvidia-nim"


class NIMError(RuntimeError):
    pass


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def _post(path, payload, timeout=120):
    data = json.dumps(payload).encode()
    req = urllib.request.Request(
        BASE + path, data=data, method="POST",
        headers={"Content-Type": "application/json", "Accept": "application/json"})
    add_surrogate_to_request(req, PROVIDER, allowed_hosts=ALLOWED)
    try:
        with urllib.request.build_opener(_NoRedirect()).open(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        try:
            body = e.read().decode()
        except Exception:
            body = ""
        raise NIMError("HTTP %s: %s" % (e.code, body[:300])) from None
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise NIMError("request did not complete: %s" % e) from None


def chat(model, messages, max_tokens=512, temperature=0.7):
    """One chat completion. Returns the raw response dict."""
    return _post("/chat/completions", {
        "model": model, "messages": messages,
        "max_tokens": max_tokens, "temperature": temperature,
    })


def chat_text(model, prompt, system=None, max_tokens=512, temperature=0.7):
    """Chat completion with a plain string prompt. Returns (text, response)."""
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})
    resp = chat(model, messages, max_tokens=max_tokens, temperature=temperature)
    choice = resp["choices"][0]
    text = (choice.get("message") or {}).get("content")
    return text, resp


def chat_image(model, prompt, image_url, system=None, max_tokens=512):
    """Chat completion with one image URL. Returns (text, response)."""
    content = [{"type": "text", "text": prompt},
               {"type": "image_url", "image_url": {"url": image_url}}]
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": content})
    resp = chat(model, messages, max_tokens=max_tokens)
    choice = resp["choices"][0]
    text = (choice.get("message") or {}).get("content")
    return text, resp


def embed(model, texts, input_type="query"):
    """Embeddings call. Returns the raw response dict.

    Asymmetric embedding models (Nemotron Embed, EmbedQA) require
    input_type, 'query' or 'passage'. Omitting it returns HTTP 400
    (found Dec 7 2026)."""
    if isinstance(texts, str):
        texts = [texts]
    return _post("/embeddings", {"model": model, "input": texts,
                                 "input_type": input_type})


def chat_with_fallback(models, prompt, system=None, max_tokens=512,
                       temperature=0.7, image_url=None):
    """Try each model in order until one answers.

    Returns (text, model_used, response). Raises NIMError if all fail,
    with the last error attached.
    """
    last_error = None
    for model in models:
        try:
            if image_url:
                text, resp = chat_image(model, prompt, image_url,
                                        system=system, max_tokens=max_tokens)
            else:
                text, resp = chat_text(model, prompt, system=system,
                                       max_tokens=max_tokens,
                                       temperature=temperature)
            return text, model, resp
        except NIMError as e:
            last_error = e
            continue
    raise NIMError("all models failed, last error: %s" % last_error)


def text_result(text, model_used=None, extra=None):
    """Build a tools/call result payload. Text goes first, then the receipt."""
    lines = [text if text is not None else "(no text returned, see receipt)"]
    if model_used:
        lines.append("")
        lines.append("model: %s" % model_used)
    if extra:
        lines.append(extra)
    return {"content": [{"type": "text", "text": "\n".join(lines)}]}


def serve(server_name, tools):
    """Run the MCP stdio loop. tools is a list of dicts with keys:
    name, description, inputSchema, handler. handler(args) returns a
    result dict with a content list, or raises ValueError for bad input.
    """
    handlers = {t["name"]: t["handler"] for t in tools}
    public = [{k: t[k] for k in ("name", "description", "inputSchema")}
              for t in tools]

    def send(obj):
        sys.stdout.write(json.dumps(obj) + "\n")
        sys.stdout.flush()

    def reply(req_id, result):
        send({"jsonrpc": "2.0", "id": req_id, "result": result})

    def error(req_id, code, message):
        send({"jsonrpc": "2.0", "id": req_id,
              "error": {"code": code, "message": message}})

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except json.JSONDecodeError:
            continue
        method = msg.get("method")
        req_id = msg.get("id")
        if method == "initialize":
            reply(req_id, {
                "protocolVersion": "2025-06-18",
                "capabilities": {"tools": {}},
                "serverInfo": {"name": server_name, "version": "1.0.0"},
            })
        elif method == "notifications/initialized":
            continue
        elif method == "ping":
            reply(req_id, {})
        elif method == "tools/list":
            reply(req_id, {"tools": public})
        elif method == "tools/call":
            params = msg.get("params") or {}
            name = params.get("name")
            args = params.get("arguments") or {}
            handler = handlers.get(name)
            if handler is None:
                error(req_id, -32602, "unknown tool: %s" % name)
                continue
            try:
                reply(req_id, handler(args))
            except ValueError as e:
                error(req_id, -32602, str(e))
            except NIMError as e:
                error(req_id, -32000, str(e))
            except Exception as e:
                error(req_id, -32000, "tool failed: %s" % e)
        elif req_id is not None:
            error(req_id, -32601, "method not found: %s" % method)
