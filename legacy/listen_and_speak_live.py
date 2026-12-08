# Migrated to Muse Native — legacy, not on any import path.
"""Kaedra Live voice mode — RETIRED in the Muse Native migration.

Was: full-duplex streaming over the Gemini Live API
(`client.aio.live.connect`, model gemini-live-2.5-flash).

The Live API has no Muse Native equivalent on this box: the native
engine is a text-only local model (Ollama), with no bidirectional audio
session, no barge-in, and no live speech config. This module now raises
MuseNativeUnavailable with a clear message instead of calling a removed
Google endpoint.

Native alternative for voice: legacy/listen_and_speak.py — turn-based
voice via the local Whisper STT + Muse Native text engine + TTS.
"""

import argparse
import asyncio

from kaedra.core.config import PROJECT_ID, LOCATION
from kaedra.core.muse_native import MuseNativeUnavailable

# The old Live API model id is kept here only as a record of what was
# retired — it is not used and not called.
RETIRED_LIVE_MODEL = "gemini-live-2.5-flash"


async def live_mode():
    """Kaedra live voice mode — unavailable natively (see module docstring)."""
    parser = argparse.ArgumentParser(description="Kaedra Live API Mode (retired)")
    parser.add_argument("--tts-voice", default="Kore", help="TTS voice name")
    args = parser.parse_args()

    print(f"[*] Kaedra LIVE API Mode requested (Project: {PROJECT_ID})")
    raise MuseNativeUnavailable(
        "Live voice sessions (Gemini Live API, model "
        f"{RETIRED_LIVE_MODEL}) have no Muse Native equivalent on this box: "
        "the native engine is text-only with no bidirectional audio session. "
        "Use legacy/listen_and_speak.py (turn-based voice) instead."
    )


if __name__ == "__main__":
    asyncio.run(live_mode())
