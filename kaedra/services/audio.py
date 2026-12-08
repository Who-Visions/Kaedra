"""
Audio Service v2.0 — Muse Native edition.
Speech-to-Text: Faster Whisper (local) only.
Text-to-Speech: NO native equivalent — the old Gemini 2.5 TTS path is
removed. text_to_speech()/text_to_speech_multi() return None and say so
plainly instead of returning fake audio. The voice registry is kept as
labels only. Cloud STT via a multimodal model is also gone: the native
text engine cannot hear audio, so speech_to_text(local=False) returns an
error string and callers should use local Whisper.
"""
import wave
import logging
from pathlib import Path
from typing import Optional, Union, BinaryIO, List, Dict

# Config
from kaedra.core.muse_native import get_muse_client, MuseNativeClient, MuseNativeUnavailable, types, map_model

# Local STT
try:
    from faster_whisper import WhisperModel
except ImportError:
    WhisperModel = None

logger = logging.getLogger(__name__)

# ══════════════════════════════════════════════════════════════════════════════
# VOICE REGISTRY (voice names kept as labels only — no native TTS engine)
# ══════════════════════════════════════════════════════════════════════════════

VOICES = {
    # Primary Voices
    "Zephyr": "Bright",
    "Puck": "Upbeat",
    "Charon": "Informative",
    "Kore": "Firm",
    "Fenrir": "Excitable",
    "Leda": "Youthful",
    "Orus": "Firm",
    "Aoede": "Breezy",
    "Callirrhoe": "Easy-going",
    "Autonoe": "Bright",
    "Enceladus": "Breathy",
    "Iapetus": "Clear",
    "Umbriel": "Easy-going",
    "Algieba": "Smooth",
    "Despina": "Smooth",
    "Erinome": "Clear",
    "Algenib": "Gravelly",
    "Rasalgethi": "Informative",
    "Laomedeia": "Upbeat",
    "Achernar": "Soft",
    "Alnilam": "Firm",
    "Schedar": "Even",
    "Gacrux": "Mature",
    "Pulcherrima": "Forward",
    "Achird": "Friendly",
    "Zubenelgenubi": "Casual",
    "Vindemiatrix": "Gentle",
    "Sadachbia": "Lively",
    "Sadaltager": "Knowledgeable",
    "Sulafat": "Warm",
}

# Default TTS Model ids (labels only — no native TTS engine exists).
TTS_MODEL_FLASH = "gemini-2.5-flash-preview-tts"
TTS_MODEL_PRO = "gemini-2.5-pro-preview-tts"


def save_wave_file(filename: str, pcm_data: bytes, channels: int = 1, rate: int = 24000, sample_width: int = 2):
    """Save PCM audio data to a wave file."""
    with wave.open(filename, "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(sample_width)
        wf.setframerate(rate)
        wf.writeframes(pcm_data)


class AudioService:
    def __init__(self):
        # 1. Muse Native client (text only — no TTS/STT surface) - Lazy
        self._client = None

        # 2. Whisper (Local STT) - Lazy
        self._whisper = None

    @property
    def client(self):
        if not self._client:
            from kaedra.core.muse_native import get_muse_client
            try:
                self._client = get_muse_client()
            except Exception as e:
                print(f"[!] AudioService Muse Native Init Failed: {e}")
                self._client = None
        return self._client

    def __getstate__(self):
        state = self.__dict__.copy()
        if "_client" in state: del state["_client"]
        if "_whisper" in state: del state["_whisper"]
        return state

    def __setstate__(self, state):
        self.__dict__.update(state)
        self._client = None
        self._whisper = None

    def _get_whisper(self):
        if not self._whisper and WhisperModel:
            print("[INFO] Loading Whisper Model (base.en) on GPU...")
            try:
                self._whisper = WhisperModel("base.en", device="cuda", compute_type="float16")
            except Exception:
                print("[INFO] Whisper GPU failed. Falling back to CPU (int8)...")
                self._whisper = WhisperModel("base.en", device="cpu", compute_type="int8")
        return self._whisper

    def text_to_speech(
        self,
        text: str,
        voice: str = "Kore",
        output_path: str = "output.wav",
        pro: bool = False
    ) -> Optional[str]:
        """
        Generate single-speaker speech from text. Unavailable natively — returns None.

        Args:
            text: The text to speak. Can include style prompts like "Say cheerfully: ..."
            voice: Voice name from VOICES dict (default: Kore)
            output_path: Where to save the .wav file
            pro: Use Pro model (higher quality) vs Flash (faster)

        Returns:
            Path to saved audio file, or None on failure.
        """
        # No native TTS: the Muse Native engine is text-only. Do not call
        # generate_content with an AUDIO modality and pretend the text
        # response is speech.
        print("[ERROR] TTS unavailable natively: Muse Native has no "
              "text-to-speech engine (old Gemini 2.5 TTS path removed).")
        return None

    def text_to_speech_multi(
        self,
        text: str,
        speakers: List[Dict[str, str]],
        output_path: str = "output.wav",
        pro: bool = False
    ) -> Optional[str]:
        """
        Generate multi-speaker audio (up to 2 speakers). Unavailable natively — returns None.

        Args:
            text: Transcript with speaker names, e.g.:
                  "Joe: How's it going?
                   Jane: Pretty good!"
            speakers: List of speaker configs, e.g.:
                      [{"name": "Joe", "voice": "Kore"}, {"name": "Jane", "voice": "Puck"}]
            output_path: Where to save the .wav file
            pro: Use Pro model vs Flash

        Returns:
            Path to saved audio file, or None on failure.
        """
        # No native TTS (see text_to_speech).
        print("[ERROR] Multi-speaker TTS unavailable natively: Muse Native "
              "has no text-to-speech engine.")
        return None

    def speech_to_text(self, audio_source: Union[str, BinaryIO], local: bool = True) -> str:
        """
        Transcribe audio.
        local=True: Uses Faster Whisper (Free, Local, Fast)
        local=False: Unavailable natively — the native text engine cannot
        hear audio, so there is no cloud STT any more.
        """
        if local:
            model = self._get_whisper()
            if not model:
                return "[Error: Faster Whisper not installed/loaded]"

            segments, info = model.transcribe(audio_source, beam_size=5)
            text = " ".join([segment.text for segment in segments])
            return text.strip()
        else:
            # Cloud STT is gone: the native text engine cannot hear audio,
            # and sending audio bytes to it would only produce a hallucinated
            # transcript. Use local Whisper (local=True) instead.
            return ("[Error: Cloud STT unavailable natively — the Muse Native "
                    "text engine cannot transcribe audio; use local Whisper]")

    def list_voices(self) -> Dict[str, str]:
        """Return all available TTS voices with their style descriptors."""
        return VOICES
