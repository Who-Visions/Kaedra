"""Repro: image/video generation is unavailable natively (migrated).

Was: tests/repro_video_service.py, which imported kaedra.services.video
(a module that no longer exists) and expected VideoService init to
succeed "via Vertex AI" and image generation to work. Both premises are
gone: there is no VideoService and no Veo/Imagen path any more.

Now: asserts the honest native behaviour — the Muse Native client needs
no API keys to construct, and generate_images / generate_videos raise
MuseNativeUnavailable instead of faking output.
"""

import os
import sys
from pathlib import Path

# Add project root to path
sys.path.append(str(Path(__file__).parent.parent))

from kaedra.core.config import PROJECT_ID
from kaedra.core.muse_native import MuseNativeUnavailable, get_muse_client


def test_init_native_no_keys():
    """Client construction needs no keys and never touches Vertex AI."""
    original_api_key = os.environ.get("GOOGLE_AI_API_KEY")
    original_gemini_key = os.environ.get("GEMINI_API_KEY")

    if "GOOGLE_AI_API_KEY" in os.environ:
        del os.environ["GOOGLE_AI_API_KEY"]
    if "GEMINI_API_KEY" in os.environ:
        del os.environ["GEMINI_API_KEY"]

    print(f"Testing Muse Native client init with no API keys (Project: {PROJECT_ID})...")

    try:
        client = get_muse_client()
        print(f"SUCCESS: Muse Native client initialized: {client!r}")

        # Image generation must refuse honestly.
        print("Attempting to generate test image...")
        try:
            client.models.generate_images(
                model="muse-native/gemma3:1b",
                prompt="A futuristic cyberpunk city, neon lights, digital art",
            )
            print("FAILURE: Image generation unexpectedly succeeded.")
            sys.exit(1)
        except MuseNativeUnavailable as e:
            print(f"SUCCESS: Image generation correctly unavailable: {e}")

        # Video generation must refuse honestly.
        print("Attempting to generate test video...")
        try:
            client.models.generate_videos(
                model="muse-native/gemma3:1b",
                prompt="A futuristic cyberpunk city",
            )
            print("FAILURE: Video generation unexpectedly succeeded.")
            sys.exit(1)
        except MuseNativeUnavailable as e:
            print(f"SUCCESS: Video generation correctly unavailable: {e}")

    finally:
        # Restore keys
        if original_api_key:
            os.environ["GOOGLE_AI_API_KEY"] = original_api_key
        if original_gemini_key:
            os.environ["GEMINI_API_KEY"] = original_gemini_key


if __name__ == "__main__":
    test_init_native_no_keys()
