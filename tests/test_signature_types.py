import sys
from pathlib import Path

# Repo root on sys.path: kaedra is importable from the repo tree, not
# installed in the venv, so scripts in tools//tests/ need this bootstrap.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

"""Muse Native type check (migrated from the google-genai signature test).

Was: `types.Part(text="hello", thought_signature="sig_123")` against
google.genai.types. The native Part (kaedra/core/muse_native.py) has no
thought_signature field: text Parts are accepted, and unknown wire
fields are rejected with TypeError instead of silently round-tripping.
"""

from kaedra.core.muse_native import types


def main():
    try:
        p = types.Part(text="hello")
        print("SUCCESS: native types.Part accepts text")
        print(p)
    except Exception as e:  # pylint: disable=broad-exception-caught
        print(f"FAILURE: {e}")
        raise

    try:
        types.Part(text="hello", thought_signature="sig_123")
        print("FAILURE: native types.Part unexpectedly accepted thought_signature")
        raise SystemExit(1)
    except TypeError as e:
        print(f"SUCCESS: native types.Part rejects thought_signature: {e}")


if __name__ == "__main__":
    main()
