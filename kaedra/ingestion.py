"""
Ingestion — Muse Native edition.

Was: Google Cloud Vision / Video Intelligence + YouTube Data API v3
(googleapiclient) + Gemini mapping.
Now: no Google API is called anywhere in this module.
  * Video metadata / subtitles: yt-dlp only (already a dependency).
    The YouTube Data API fallback is gone — yt-dlp metadata is the
    only source, and get_metadata_fallback() returns {} with a note.
  * Visual analysis: Pillow image metadata only (size, format, mode).
    Google Cloud Vision / Video Intelligence are removed; there is no
    cloud label/shot detection any more.
  * Narrative mapping: Muse Native client (local Ollama free lane);
    analyze_packet() keeps its placeholder structured output and can
    call the native model, but never a Gemini endpoint.
"""
import os
import json
import logging
import subprocess
from typing import Dict, Any, Optional, TypedDict

from kaedra.core.muse_native import get_muse_client, map_model

# Setup Logger
log = logging.getLogger("ingestion")
log.setLevel(logging.INFO)
if not log.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter('[INGEST] %(message)s'))
    log.addHandler(handler)

PROJECT_ID = os.getenv("MUSE_NATIVE_PROJECT", "muse-native")

try:
    from PIL import Image
    PIL_AVAILABLE = True
except ImportError:
    Image = None
    PIL_AVAILABLE = False

# No cloud vision/video clients exist any more.
CLOUD_AVAILABLE = False


class EvidencePacket(TypedDict):
    source: Dict[str, Any]
    text: Dict[str, Any]
    vision: Dict[str, Any]
    nlp: Dict[str, Any]
    engine_controls: Dict[str, Any]


class YTDLPIngester:
    """Primary ingestion using yt-dlp to bypass OAuth/API hurdles."""

    def extract_info(self, url: str) -> Dict[str, Any]:
        """Extract metadata and subtitles using yt-dlp."""
        cmd = [
            "yt-dlp",
            "-J",                  # Dump JSON
            "--no-warnings",
            "--skip-download",
            "--write-subs",
            "--write-auto-subs",
            "--sub-lang", "en",
            url,
        ]
        try:
            log.info(f"Running yt-dlp for {url}...")
            # Use shell=True on Windows if needed, but list is safer
            out = subprocess.check_output(cmd, text=True, encoding="utf-8")
            data = json.loads(out)

            # Extract metadata
            meta = {
                "type": "youtube",
                "video_id": data.get("id"),
                "title": data.get("title"),
                "channel": data.get("uploader"),
                "published_at": data.get("upload_date"),
                "description": data.get("description"),
                "duration": data.get("duration"),
                "view_count": data.get("view_count")
            }

            # Extract transcript (best effort from subtitles field)
            transcript = "[No transcript found by yt-dlp]"
            # yt-dlp -J with --sub-lang en often puts subtitle info in requested_subtitles
            # For simplicity in this logic, we'll note that yt-dlp downloaded the files if they exist,
            # but for a pure JSON "Evidence Packet" we might need to read the .vtt files it generated.
            # However, for now we will mark availability.
            has_subs = len(data.get("requested_subtitles", {})) > 0

            return {
                "metadata": meta,
                "transcript_available": has_subs,
                "raw_data": data
            }
        except Exception as e:
            log.error(f"yt-dlp failed: {e}")
            return {"error": str(e)}


class YouTubeIngester:
    """YouTube Data API v3 fallback — REMOVED.

    The YouTube Data API is a Google API and has been removed. yt-dlp
    metadata (YTDLPIngester) is the only source now; this class is kept
    so existing imports keep working, but it returns no data.
    """
    def __init__(self):
        self.developer_key = None
        self.youtube = None

    def get_metadata_fallback(self, video_id: str) -> Dict[str, Any]:
        log.warning(
            "YouTube Data API fallback is unavailable natively "
            "(Google API removed); use YTDLPIngester.extract_info() instead.")
        return {}


class VisualIngester:
    """Local visual metadata only (Pillow). No cloud Vision/Video APIs."""

    def __init__(self):
        self.enabled = PIL_AVAILABLE
        self.vision_client = None
        self.video_client = None
        if not PIL_AVAILABLE:
            log.warning("Pillow not available: local image metadata disabled.")

    def analyze_image(self, image_path: str) -> Dict[str, Any]:
        """Return local Pillow metadata for an image file (no cloud call)."""
        if not PIL_AVAILABLE:
            return {"error": "Pillow not available"}
        try:
            with Image.open(image_path) as img:
                return {
                    "format": img.format,
                    "size": list(img.size),
                    "mode": img.mode,
                    "labels": [],       # Cloud label detection removed
                    "shot_segments": [],  # Cloud video intelligence removed
                }
        except Exception as e:
            log.warning(f"Local image analysis failed for {image_path}: {e}")
            return {"error": str(e)}


class NarrativeMapper:
    def __init__(self):
        self.client = get_muse_client()
        self.model = map_model("gemini-2.0-flash-exp")

    def analyze_packet(self, meta: dict, transcript: str) -> Dict[str, Any]:
        """Map source data into narrative beats (Muse Native model)."""
        # MVP: Return structured placeholder
        return {
            "entities": [meta.get("channel", "Unknown")],
            "claims": [],
            "beat_map": [{"beat": 1, "theme": "Introduction", "intensity": 0.3}]
        }


class IngestionManager:
    def __init__(self):
        self.ytdlp = YTDLPIngester()
        self.yt_api = YouTubeIngester()
        self.visual = VisualIngester()
        self.mapper = NarrativeMapper()

    def process_url(self, url: str) -> Dict[str, Any]:
        """Process URL and return EvidencePacket dict."""
        # 1. yt-dlp Extraction
        result = self.ytdlp.extract_info(url)
        if "error" in result:
            return {"error": result["error"]}

        meta = result["metadata"]
        vid = meta["video_id"]
        raw_data = result.get("raw_data", {})

        # 2. Cleanup Transcript (In a real impl, we'd read the .vtt files here)
        transcript = "[Transcript extraction placeholder]"
        if result["transcript_available"]:
            transcript = raw_data.get("description", "")[:500] + "..." # Fallback to description snippet

        # 3. Create Packet
        packet: EvidencePacket = {
            "source": meta,
            "text": {
                "transcript": transcript,
                "captions_available": result["transcript_available"]
            },
            "vision": {"thumbnail_labels": [], "shot_segments": []},
            "nlp": self.mapper.analyze_packet(meta, transcript),
            "engine_controls": {"anchor_ratio_target": 0.5}
        }

        return {
            "packet": packet,
            "raw_data": raw_data,
            "metadata": meta,
            "video_id": vid
        }


def get_video_id(url: str) -> Optional[str]:
    if "v=" in url:
        return url.split("v=")[1].split("&")[0]
    elif "youtu.be/" in url:
        return url.split("youtu.be/")[1].split("?")[0]
    return None
