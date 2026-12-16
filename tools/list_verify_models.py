"""RETIRED in the Muse Native migration.

Listing / verifying Vertex AI models is gone: there is no vertexai.init,
no aiplatform, and no GCP project any more. The native engine is the
local Ollama free lane behind kaedra/core/muse_native.py.

Native equivalent: tools/list_models.py — prints health_check() and the
Muse Native model registry.

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/list_verify_models.py — Vertex model listing is retired.")
    print("           Native equivalent: tools/list_models.py (Muse Native health + models).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
