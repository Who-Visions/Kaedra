# Migrated to Muse Native — legacy, not on any import path.
#!/usr/bin/env python
"""
KAEDRA SILENT CALL MODE v8 (Muse Native)
Hybrid: Whisper for YOUR mic (accurate) + Muse Native for CALLER.
Audio input has no native equivalent, so caller audio also goes
through Whisper — the native text engine cannot take audio parts.
"""
import asyncio
import numpy as np
import sounddevice as sd
from rich.console import Console
from datetime import datetime
import pytz
import threading
from queue import Queue
import io
import wave
import os

from kaedra.core.muse_native import Client, get_muse_client, types, map_model, MuseNativeUnavailable
from dotenv import load_dotenv
from faster_whisper import WhisperModel

console = Console()
load_dotenv()

# CONFIG
SAMPLE_RATE = 16000
# CONFIG
SAMPLE_RATE = 16000
CHUNK_DURATION = 30  # 30s chunks for maximum context

# Device IDs
YOUR_MIC_DEVICE = 1    # Chat Mix
BROWSER_DEVICE = 9     # Elgato Out Only

class HybridCallMode:
    def __init__(self):
        self.running = False
        self.transcript_lines = []
        self.native_client = None
        self.whisper_model = None
        self.audio_queue = Queue()
        
    def init_models(self):
        # Whisper for YOUR mic (accurate)
        console.print("[dim]Loading Whisper for your mic...[/dim]")
        self.whisper_model = WhisperModel("distil-large-v3", device="cpu", compute_type="int8")
        console.print("[green]✓ Whisper Ready[/green]")
        
        # Muse Native for CALLER text work; audio transcription itself
        # has no native equivalent (the native engine takes text only),
        # so caller audio is transcribed by Whisper as well.
        console.print("[dim]Connecting to Muse Native for caller...[/dim]")
        self.native_client = get_muse_client()
        console.print("[green]✓ Muse Native Ready (audio via Whisper)[/green]")
    
    def audio_callback_mic(self, indata, frames, time_info, status):
        self.audio_queue.put(("YOU", indata.copy()))
    
    def audio_callback_browser(self, indata, frames, time_info, status):
        self.audio_queue.put(("CALLER", indata.copy()))
    
    def audio_to_wav_bytes(self, audio_data: np.ndarray) -> bytes:
        buffer = io.BytesIO()
        with wave.open(buffer, 'wb') as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SAMPLE_RATE)
            audio_int16 = (audio_data * 32767).astype(np.int16)
            wf.writeframes(audio_int16.tobytes())
        return buffer.getvalue()
    
    def transcribe_whisper(self, audio: np.ndarray) -> str:
        """Use Whisper for accurate transcription (no hallucinations)."""
        if np.abs(audio).max() < 0.005:
            return ""
        
        segments, _ = self.whisper_model.transcribe(
            audio,
            beam_size=1,
            language="en",
            vad_filter=True,
            vad_parameters=dict(min_silence_duration_ms=300)
        )
        text = " ".join([s.text.strip() for s in segments]).strip()
        return text if len(text) > 2 else ""
    
    def transcribe_native(self, audio: np.ndarray) -> str:
        """Transcribe caller audio.

        The Muse Native engine takes text only — audio parts have no
        native equivalent — so caller audio goes through Whisper, same
        as the local mic. (Kept as a separate method so the CALLER path
        stays distinct from transcribe_whisper.)
        """
        return self.transcribe_whisper(audio)
    
    def transcribe_worker(self):
        eastern = pytz.timezone('US/Eastern')
        mic_buffer = []
        browser_buffer = []
        target_samples = int(SAMPLE_RATE * CHUNK_DURATION)
        
        while self.running:
            try:
                source, chunk = self.audio_queue.get(timeout=0.3)
                
                if source == "YOU":
                    mic_buffer.append(chunk)
                    if sum(len(c) for c in mic_buffer) >= target_samples:
                        audio = np.concatenate(mic_buffer).flatten()
                        mic_buffer = []
                        # Use WHISPER for your mic (accurate)
                        text = self.transcribe_whisper(audio)
                        if text:
                            timestamp = datetime.now(eastern).strftime("%H:%M:%S")
                            console.print(f"[dim]{timestamp}[/dim] [cyan]YOU:[/cyan] {text}")
                            self.transcript_lines.append(f"[{timestamp}] YOU: {text}")
                        
                elif source == "CALLER":
                    browser_buffer.append(chunk)
                    if sum(len(c) for c in browser_buffer) >= target_samples:
                        audio = np.concatenate(browser_buffer).flatten()
                        browser_buffer = []
                        # Caller audio: Whisper (no native audio input)
                        text = self.transcribe_native(audio)
                        if text:
                            timestamp = datetime.now(eastern).strftime("%H:%M:%S")
                            console.print(f"[dim]{timestamp}[/dim] [yellow]CALLER:[/yellow] {text}")
                            self.transcript_lines.append(f"[{timestamp}] CALLER: {text}")
            except:
                pass
    
    async def run(self):
        self.init_models()
        self.running = True
        
        console.print("\n[bold green]══ HYBRID CALL v8 ══[/bold green]")
        console.print("[dim]YOU: Whisper (accurate) | CALLER: Whisper (no native audio input)[/dim]")
        console.print("[dim]Ctrl+C to stop[/dim]\n")
        
        transcribe_thread = threading.Thread(target=self.transcribe_worker, daemon=True)
        transcribe_thread.start()
        
        try:
            with sd.InputStream(
                device=YOUR_MIC_DEVICE,
                samplerate=SAMPLE_RATE,
                channels=1,
                dtype='float32',
                callback=self.audio_callback_mic,
                blocksize=int(SAMPLE_RATE * 0.3)
            ), sd.InputStream(
                device=BROWSER_DEVICE,
                samplerate=SAMPLE_RATE,
                channels=1,
                dtype='float32',
                callback=self.audio_callback_browser,
                blocksize=int(SAMPLE_RATE * 0.3)
            ):
                while self.running:
                    await asyncio.sleep(0.05)
                    
        except KeyboardInterrupt:
            pass
        finally:
            self.running = False
            console.print("\n[yellow]== END ==[/yellow]")
            
            if self.transcript_lines:
                filename = f"call_{datetime.now().strftime('%H%M%S')}.txt"
                with open(filename, 'w', encoding='utf-8') as f:
                    f.write("\n".join(self.transcript_lines))
                console.print(f"[green]Saved: {filename}[/green]")

if __name__ == "__main__":
    asyncio.run(HybridCallMode().run())
