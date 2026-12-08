"""
KAEDRA v1.0 - Text-to-Speech Service — Muse Native edition.

There is NO native text-to-speech engine on this box: both the old
Gemini generative TTS path and the Google Cloud TTS path are removed.
TTSService keeps its public surface (speak / begin_stream / stop /
is_speaking / worker) so the voice engine keeps running, but speak()
is a no-op that says so plainly, begin_stream() returns None (forcing
the oneshot path, which also no-ops), and _speak_gemini() raises
MuseNativeUnavailable. Local audio playback (sounddevice) is untouched.
"""

import queue
import threading
from typing import Optional

from kaedra.core.muse_native import get_muse_client, MuseNativeClient, MuseNativeUnavailable, types, map_model
# Google Cloud TTS is removed; there is no cloud TTS client any more.
texttospeech = None

from kaedra.core.config import MODELS

# Audio playback (only works on machines with audio output)
try:
    import numpy as np
    import sounddevice as sd
    HAS_AUDIO = True
except (ImportError, OSError) as audio_err:
    # Catch both ImportError (not installed) and PortAudio/OSError
    print(f"[!] Audio playback disabled: {audio_err}")
    sd = None
    np = None
    HAS_AUDIO = False

class StreamWorker:
    """Background worker to play audio stream."""
    def __init__(self, sample_rate=24000, device_index=None):
        self.q = queue.Queue()
        self.playing = False
        self.sample_rate = sample_rate
        self.output_rate = 24000
        self.stream = None
        self._thread = None

        if not HAS_AUDIO:
            print("[!] StreamWorker: Audio disabled (no sounddevice)")
            return

        # For MULAW we need an 8kHz stream, or we decode to PWM.
        self.stream = sd.OutputStream(
            samplerate=self.output_rate,
            channels=1,
            dtype='int16',
            device=device_index
        )
        self.stream.start()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def _run(self):
        """Internal audioop processing loop."""
        import audioop
        while True:
            item = self.q.get()
            if item is None:
                break

            data_bytes, audio_format = item
            self.playing = True
            try:
                if audio_format == "mulaw":
                    pcm_data = audioop.ulaw2lin(data_bytes, 2) # Decode 8-bit MULAW to 16-bit PCM
                    # Upsample from 8kHz to 24kHz
                    pcm_24k, _ = audioop.ratecv(pcm_data, 2, 1, 8000, 24000, None)
                    final_data = np.frombuffer(pcm_24k, dtype=np.int16)
                else:
                    # Assume LINEAR16 24kHz PCM
                    final_data = np.frombuffer(data_bytes, dtype=np.int16)

                # DEBUG TRACE
                # print(f"[DEBUG] StreamWorker: Writing {len(final_data)} bytes...")
                self.stream.write(final_data)
            except (RuntimeError, ValueError, AttributeError) as play_err:
                print(f"[!] Playback Error: {play_err}")
            finally:
                self.playing = False
                self.q.task_done()

    def add(self, pcm_data: bytes, audio_format: str = "linear16"):
        if pcm_data:
            self.q.put((pcm_data, audio_format))

    def stop_all(self):
        """Stop current and clear queue."""
        with self.q.mutex:
            self.q.queue.clear()
        # Sounddevice doesn't have an easy "flush" effectively without restarting,
        # but clearing the queue stops future chunks.
        self.playing = False

    def is_busy(self) -> bool:
        """True if playing or has items in queue."""
        return self.playing or not self.q.empty()


class StreamingSession:
    """Streaming TTS session — no-op stub (no native streaming TTS).

    Kept so code that constructed one keeps its shape; start() does
    nothing and feed_text()/end() just drain the queue.
    """
    def __init__(self, client=None, config=None, persona_prompt=None):
        self._client = client
        self._config = config
        self._persona_prompt = persona_prompt
        self._q = queue.Queue()
        self._stop_event = threading.Event()
        self._generator_thread = None

    def start(self, output_callback):
        """No native streaming TTS — nothing is started."""
        print("[!] TTS streaming unavailable natively (no TTS engine).")

    def feed_text(self, text: str):
        self._q.put(text)

    def end(self):
        self._stop_event.set()


class TTSService:
    def __init__(self, model_variant="gemini-2.5-flash-tts", device_name_filter=None):
        # Lazy Init State
        self._client = None
        self._streaming_client = None
        self._device_index = None # Resolved later
        self._device_name_filter = device_name_filter
        self.model_variant = model_variant
        self._worker = None

        # Resolve Model Key
        prefix_key = f"tts-{model_variant}"
        if prefix_key in MODELS:
            model_key = prefix_key
        elif model_variant in MODELS:
            model_key = model_variant
        else:
            model_key = "tts"
        self.model = MODELS.get(model_key, "en-US-Journey-F")

        # Persona prompt (kept for any future local TTS)
        self.persona_prompt = (
            "You are Kaedra, the Shadow Tactician. "
            "Speak with a natural, conversational AAVE flow—direct, confident, and professional. "
            "Keep it fly but stay sharp; you are a partner, not just a narrator."
        )

    @property
    def client(self):
        """Lazy-loaded Muse Native client (text only)."""
        if not self._client:
            try:
                self._client = get_muse_client()
            except Exception as e:
                print(f"[!] Warning: TTSService failed to init Muse Native client: {e}")
                self._client = None
        return self._client

    @property
    def worker(self):
        """Lazy-loaded Audio Worker (only if hardware exists)."""
        if not self._worker and HAS_AUDIO:
            # Device resolution (done once)
            if self._device_index is None:
                self._resolve_audio_device()
            self._worker = StreamWorker(sample_rate=24000, device_index=self._device_index)
        return self._worker

    def _resolve_audio_device(self):
        """Find the correct output device index."""
        target = self._device_name_filter or "Elgato Out Only"
        try:
            if sd:
                devices = sd.query_devices()
                found = False
                for i, d in enumerate(devices):
                    if d['max_output_channels'] > 0 and target.lower() in d['name'].lower():
                        print(f"[*] TTSService: Found Output Device: {d['name']} (Index {i})")
                        self._device_index = i
                        found = True
                        break
                if not found and self._device_name_filter:
                    print(f"[!] Output device '{self._device_name_filter}' not found. Using default.")
        except Exception as e:
            print(f"[!] Error querying output devices: {e}")

    def __getstate__(self):
        """Exclude clients and worker threads from pickling."""
        state = self.__dict__.copy()
        # Remove unpicklable items
        for key in ["_client", "_streaming_client", "_worker"]:
            if key in state:
                del state[key]
        return state

    def __setstate__(self, state):
        """Restore state and reset lazy loaders."""
        self.__dict__.update(state)
        self._client = None
        self._streaming_client = None
        self._worker = None

    def begin_stream(self) -> Optional[StreamingSession]:
        """
        Start a new TTS stream session.
        Always returns None: there is no native streaming TTS, and
        returning None forces the engine to use speak() (oneshot),
        which is also a no-op natively.
        """
        return None

    def speak(self, text: str):
        """Oneshot speak — no-op natively (no TTS engine).

        Prints once per call site instead of raising, so the voice
        engine's turn loop keeps running with text only.
        """
        print("[!] TTS unavailable natively: Muse Native has no "
              "text-to-speech engine; skipping spoken output.")

    def _speak_cloud_oneshot(self, text: str):
        """Google Cloud TTS is removed — no-op."""
        print("[!] Cloud TTS unavailable natively (Google Cloud TTS removed).")

    def _speak_gemini(self, text: str):
        """Generative TTS is removed — raises honestly."""
        raise MuseNativeUnavailable(
            "Text-to-speech has no Muse Native equivalent on this box: "
            "the old generative TTS path is removed and no audio is faked."
        )

    def stop(self):
        """Stop all playback."""
        if self.worker:
            self.worker.stop_all()

    def is_speaking(self) -> bool:
        """Check if audio is currently playing."""
        return self.worker.is_busy() if self.worker else False

if __name__ == "__main__":
    # Test
    pass
