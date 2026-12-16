"""Verify the Muse Native deployment (migrated from Vertex AI checks).

Checks the local Kaedra server instead of a Vertex Reasoning Engine:
  * GET http://127.0.0.1:8080/health
  * GET http://127.0.0.1:8080/v1/models

Exits 0 only if both respond. No Google endpoint is contacted.
"""

import json
import sys
import urllib.request

BASE_URL = "http://127.0.0.1:8080"


def _get(path: str, timeout: float = 10.0):
    with urllib.request.urlopen(BASE_URL + path, timeout=timeout) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))


def main() -> int:
    print(f"[*] Verifying Muse Native deployment at {BASE_URL} ...")
    ok = True
    try:
        status, health = _get("/health")
        print(f"[+] /health -> HTTP {status}: {health}")
    except Exception as exc:  # pylint: disable=broad-exception-caught
        print(f"[-] /health failed: {exc}")
        ok = False
    try:
        status, models = _get("/v1/models")
        print(f"[+] /v1/models -> HTTP {status}: {models}")
    except Exception as exc:  # pylint: disable=broad-exception-caught
        print(f"[-] /v1/models failed: {exc}")
        ok = False
    if ok:
        print("[SUCCESS] Muse Native deployment verified.")
        return 0
    print("[FAILURE] Server is not healthy — is server.py running on :8080?")
    return 1


if __name__ == "__main__":
    sys.exit(main())
