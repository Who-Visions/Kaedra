"""RETIRED in the Muse Native migration.

Deploying Kaedra to Vertex AI Reasoning Engine is gone: there is no GCP
project, no staging bucket, and no ReasoningEngine.create call any more.
Kaedra runs natively on this box — the live server is server.py /
kaedra/api/main.py on http://127.0.0.1:8080, backed by the Muse Native
client (kaedra/core/muse_native.py, local Ollama free lane).

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/deploy_reasoning_engine.py — Vertex AI Reasoning Engine deployment is retired.")
    print("           Native equivalent: run the local server (server.py, http://127.0.0.1:8080)")
    print("           backed by kaedra/core/muse_native.py. No GCP deployment exists any more.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
