"""RETIRED in the Muse Native migration.

Registering a function with a Vertex AI Reasoning Engine (and deploying
that engine) is gone: there is no vertexai, no GenerativeModel, and no
GCP project any more. Tool/function calling natively is handled by the
Muse Native client + kaedra.core.muse_tools — there is no remote engine
to register functions with.

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/register_function.py — Vertex function registration is retired.")
    print("           Native equivalent: function tools live in kaedra.core.muse_tools;")
    print("           there is no remote Reasoning Engine to register with any more.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
