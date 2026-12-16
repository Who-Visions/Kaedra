"""RETIRED in the Muse Native migration.

Verifying Gemini on Vertex AI is gone: there is no Vertex AI init, no
GenerativeModel, and no GCP project any more. The native engine is the
local Ollama free lane behind kaedra/core/muse_native.py.

Native equivalent: tools/verify_deployment.py (local server health +
/v1/models) and tools/list_models.py (Muse Native health check).

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/verify_gemini_vertex.py — Gemini-on-Vertex verification is retired.")
    print("           Native equivalents: tools/verify_deployment.py and tools/list_models.py.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
