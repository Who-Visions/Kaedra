"""List Muse Native models (migrated from Gemini model listing).

Prints health_check() from kaedra/core/muse_native.py plus the model
registry from kaedra/core/config.py. There is no Google model list any
more — one live engine (local Ollama free lane) with legacy ids kept as
aliases that all resolve to it via map_model().
"""

import sys
from pathlib import Path

# Repo root on sys.path: kaedra is importable from the repo tree, not
# installed in the venv, so scripts in tools/ need this bootstrap.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from kaedra.core.config import MODELS
from kaedra.core.muse_native import MODEL_NAME, health_check, map_model


def list_models():
    """Print Muse Native engine health and the model registry."""
    try:
        health = health_check()
        print("Muse Native engine health:")
        for key, value in health.items():
            print(f"  {key}: {value}")
        print()
        print(f"Live model: {MODEL_NAME}")
        print("Model registry (legacy ids are aliases -> native engine):")
        seen = set()
        for key, value in MODELS.items():
            if value in seen:
                continue
            seen.add(value)
            print(f"  - {key}: {value} (maps to {map_model(key)})")
    except Exception as e:  # pylint: disable=broad-exception-caught
        print(f"Error: {e}")


if __name__ == "__main__":
    list_models()
