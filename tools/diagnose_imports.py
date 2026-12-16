"""Diagnose Kaedra imports (migrated to Muse Native).

Was: probing googleapiclient / google.cloud / google-genai imports.
Now: probes the Muse Native client and the ingestion import. The Google
packages are retired — they are expected to be absent, and that is
reported as OK rather than as a failure.
"""

import sys
import os
from pathlib import Path

# Repo root on sys.path (kaedra is importable from the repo tree, not
# installed in the venv).
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

print(f"Python Version: {sys.version}")
print(f"Executable: {sys.executable}")

try:
    from kaedra.core.muse_native import (
        get_muse_client, types, map_model, MODEL_NAME, health_check,
    )
    print(f"Successfully imported kaedra.core.muse_native (model: {MODEL_NAME})")
    print(f"  health_check: {health_check()}")
    print(f"  map_model('gemini-3-flash-preview') -> {map_model('gemini-3-flash-preview')}")
    client = get_muse_client()
    print(f"  shared client: {client!r}")
except ImportError as e:
    print(f"Failed to import kaedra.core.muse_native: {e}")

# The old Google packages may still be installed in the venv's
# site-packages, but no Kaedra code imports them any more (the final
# grep over the repo is empty). Installed-but-unused is fine; what
# matters is that no call site reaches them.
for _mod in ("google.genai", "vertexai", "googleapiclient"):
    try:
        __import__(_mod)
        print(f"[INFO] {_mod} is still installed in site-packages (unused by Kaedra code)")
    except ImportError:
        print(f"[OK] {_mod} is absent (retired in the Muse Native migration)")

print("\n--- Testing kaedra.ingestion import ---")
try:
    from kaedra.ingestion import IngestionManager
    print("Successfully imported IngestionManager from kaedra.ingestion")
except ImportError as e:
    print(f"Failed to import IngestionManager: {e}")
except Exception as e:
    print(f"Unexpected error importing IngestionManager: {e}")
