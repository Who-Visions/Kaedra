import sys
from pathlib import Path

# Repo root on sys.path: kaedra is importable from the repo tree, not
# installed in the venv, so scripts in tools//tests/ need this bootstrap.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

"""Test Kaedra locally before deploying (migrated to Muse Native).

Was: imported a `Kaedra` class from tools/deploy_reasoning_engine.py
(Vertex AI Reasoning Engine) and queried it. That deployment path is
retired. Now: exercises the same "query logic works locally" check
against the Muse Native client directly — no GCP project, no keys.
"""

from kaedra.core.muse_native import MODEL_NAME, get_muse_client

print("[*] Testing Kaedra locally (Muse Native)...")
print()

# Create client (never None, needs no credentials)
client = get_muse_client()

# Test query
response = client.models.generate_content(
    model=MODEL_NAME,
    contents="Yo, gimme a quick status check. You online?",
)

print("[Response]")
print(response.text)
print()
print(f"[Metadata] Model: {response.model_version}, "
      f"Usage: {response.usage_metadata}")
