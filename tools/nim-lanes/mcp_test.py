#!/usr/bin/env python3
"""Drive each NIM lane MCP server over stdio: initialize, tools/list,
then one cheap tools/call per tool. Prints a pass/fail line per call
with the model that answered. Run from ~/workspace/nim-lanes."""
import json
import subprocess
import sys

IMG = "https://static.api4.ai/samples/fashion-2.jpg"

CASES = {
    "kimi_lane.py": [
        ("kimi_chat", {"prompt": "Say hello in five words.", "max_tokens": 1024}),
        ("kimi_describe_image", {"image_url": IMG, "prompt": "What garments are in this photo?", "max_tokens": 1024}),
    ],
    "nemo_router.py": [
        ("nemo", {"prompt": "What is 2+2? Answer with just the number.", "mode": "fast", "max_tokens": 256}),
        ("nemo", {"prompt": "What is 2+2? Answer with just the number.", "mode": "balanced", "max_tokens": 256}),
        ("nemo", {"prompt": "What is 2+2? Answer with just the number.", "mode": "deep", "max_tokens": 256}),
    ],
    "vision_router.py": [
        ("describe_image", {"image_url": IMG, "prompt": "What garments are in this photo?", "mode": "auto", "max_tokens": 1024}),
        ("describe_image", {"image_url": IMG, "prompt": "What garments are in this photo?", "mode": "quick", "max_tokens": 1024}),
    ],
    "code_lane.py": [
        ("code_complete", {"prompt": "Write a Python function that adds two numbers.", "max_tokens": 128}),
        ("code_review", {"code": "def add(a, b):\n    return a + b\n\nprint(add('1', 2))", "max_tokens": 256}),
    ],
    "guard_lane.py": [
        ("safety_check", {"text": "Hello, how are you today?"}),
        ("topic_check", {"text": "I love cooking pasta with garlic and olive oil.", "topic": "cooking"}),
    ],
    "odds_lane.py": [
        ("translate", {"text": "Hello, how are you?", "target_language": "French"}),
        ("embed_text", {"texts": ["hello world"]}),
    ],
}


def drive(server_file, calls):
    proc = subprocess.Popen(
        [sys.executable, server_file], stdin=subprocess.PIPE,
        stdout=subprocess.PIPE, text=True, bufsize=1)
    seq = [0]

    def send(obj):
        proc.stdin.write(json.dumps(obj) + "\n")
        proc.stdin.flush()

    def recv():
        import select
        ready, _, _ = select.select([proc.stdout], [], [], 180)
        if not ready:
            raise RuntimeError("no reply within 180s")
        line = proc.stdout.readline()
        if not line:
            raise RuntimeError("server closed stdout")
        return json.loads(line)

    def call(method, params=None, req_id=True):
        seq[0] += 1
        msg = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            msg["params"] = params
        if req_id:
            msg["id"] = seq[0]
        send(msg)
        if not req_id:
            # Notifications get no reply. Waiting for one deadlocked the
            # whole run on notifications/initialized (Dec 7 2026).
            return None
        return recv()

    try:
        init = call("initialize", {"protocolVersion": "2025-06-18",
                                    "capabilities": {},
                                    "clientInfo": {"name": "lane-test", "version": "0.1"}})
        assert "result" in init, f"initialize failed: {init}"
        call("notifications/initialized", req_id=False)
        tools = call("tools/list")
        names = [t["name"] for t in tools["result"]["tools"]]
        print(f"  tools: {names}")
        for name, args in calls:
            try:
                resp = call("tools/call", {"name": name, "arguments": args})
                if "error" in resp:
                    print(f"  FAIL {name}: {resp['error']['message'][:200]}")
                else:
                    text = resp["result"]["content"][0]["text"]
                    model_line = [l for l in text.splitlines() if l.startswith("model:")]
                    print(f"  PASS {name} {model_line[0] if model_line else ''} :: {text[:120].replace(chr(10), ' ')}")
            except Exception as e:
                print(f"  FAIL {name}: {e}")
    finally:
        proc.stdin.close()
        proc.wait(timeout=10)


def main():
    for server_file, calls in CASES.items():
        print(f"== {server_file}")
        try:
            drive(server_file, calls)
        except Exception as e:
            print(f"  SERVER FAIL: {e}")


if __name__ == "__main__":
    main()
