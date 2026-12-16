"""
🎵 Lyria Music Generation Service — Muse Native edition.

Live music generation (Google DeepMind Lyria RealTime) has NO Muse
Native equivalent on this box, and the old google-genai live-music
session is removed. This module stays importable and keeps its public
surface (MusicConfig, MusicPrompt, LyriaService with generate_track /
kaedra_theme / story_mood), but any attempt to actually generate music
raises MuseNativeUnavailable with a clear message instead of faking
audio or calling a Google endpoint. No API key is required any more.
"""

import asyncio
from pathlib import Path
from typing import Optional, List
from dataclasses import dataclass, field

from kaedra.core.muse_native import (
    get_muse_client,
    MuseNativeUnavailable,
    types,
)
from rich.console import Console

console = Console()

_UNAVAILABLE = (
    "Live music generation (Lyria) has no Muse Native equivalent on this box: "
    "the Google DeepMind Lyria RealTime API is removed and no audio is faked "
    "in its place."
)


@dataclass
class MusicConfig:
    """Configuration for music generation."""
    bpm: int = 90
    density: float = 0.5
    brightness: float = 0.5
    guidance: float = 4.0
    temperature: float = 1.0
    mute_bass: bool = False
    mute_drums: bool = False
    vocalization: bool = False  # Set True for vocal-like sounds
    scale: Optional[str] = None  # e.g., "C_MAJOR", "A_MINOR"


@dataclass
class MusicPrompt:
    """Weighted prompt for music generation."""
    text: str
    weight: float = 1.0


class LyriaService:
    """Lyria RealTime music generation for Kaedra — unavailable natively."""

    MODEL = "models/lyria-realtime-exp"
    SAMPLE_RATE = 48000
    CHANNELS = 2

    def __init__(self):
        # No API key, no Google client. The Muse Native client is kept
        # only so the service can report its own status; it has no
        # live-music surface (client.aio.live.music raises the same error).
        self.client = get_muse_client()
        self.session = None
        self.audio_buffer: List[bytes] = []
        self._receiving = False

    async def generate_track(
        self,
        prompts: List[MusicPrompt],
        config: MusicConfig = None,
        duration_seconds: int = 30,
        output_path: Optional[Path] = None
    ) -> bytes:
        """
        Generate a music track from prompts.

        Raises MuseNativeUnavailable: no native equivalent exists.
        """
        raise MuseNativeUnavailable(_UNAVAILABLE)

    def _save_wav(self, pcm_data: bytes, path: Path):
        """Save PCM data as WAV file."""
        import wave

        with wave.open(str(path), 'wb') as wav:
            wav.setnchannels(self.CHANNELS)
            wav.setsampwidth(2)  # 16-bit
            wav.setframerate(self.SAMPLE_RATE)
            wav.writeframes(pcm_data)

    async def kaedra_theme(self, output_path: Optional[Path] = None) -> bytes:
        """Generate Kaedra's signature theme — unavailable natively."""
        raise MuseNativeUnavailable(_UNAVAILABLE)

    async def story_mood(
        self,
        mood: str,
        intensity: float = 0.5,
        output_path: Optional[Path] = None
    ) -> bytes:
        """Generate music for a story mood — unavailable natively."""
        raise MuseNativeUnavailable(_UNAVAILABLE)


# CLI Test
async def main():
    try:
        service = LyriaService()
        console.print("[bold]🎵 Lyria Service Test[/]")
        output = Path("kaedra_theme.wav")
        await service.kaedra_theme(output_path=output)
    except MuseNativeUnavailable as exc:
        console.print(f"[yellow]Lyria unavailable natively: {exc}[/]")


if __name__ == "__main__":
    asyncio.run(main())
