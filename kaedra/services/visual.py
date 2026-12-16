"""
KAEDRA v0.0.6 - Video Generation Service — Muse Native edition.

Image and video generation have NO Muse Native equivalent on this box:
the old Veo / Gemini image paths are removed. This module stays
importable with its public surface intact (VisualService, VisualResult,
generate_image / generate_video / generate_video_with_image /
extend_video / set_model), but every generation call raises
MuseNativeUnavailable with a clear message instead of faking media or
calling a Google endpoint. Callers at the API boundary (kaedra/api/main)
turn that into a clear "not available natively" response.
"""

import os
import time
from typing import Optional, List, Dict, Any, Union
from pathlib import Path
from dataclasses import dataclass

from kaedra.core.muse_native import get_muse_client, MuseNativeClient, MuseNativeUnavailable, types, map_model

from kaedra.core.config import VIDEO_DIR, VEO_MODELS, DEFAULT_VEO_MODEL, PROJECT_ID


@dataclass
class VisualResult:
    """Result from a visual generation."""
    file_path: Path
    model: str
    duration_seconds: float
    prompt: str
    operation_id: Optional[str] = None
    metadata: Optional[Dict] = None


class VisualService:
    """
    Visual generation service — unavailable natively.

    Kept as a shell so imports and model selection keep working; all
    generation methods raise MuseNativeUnavailable. The Veo model keys
    in VEO_MODELS are labels only now, not runnable models.
    """

    def __init__(self,
                 api_key: Optional[str] = None,
                 model_key: str = DEFAULT_VEO_MODEL):
        """
        Initialize the visual service.

        Args:
            api_key: Ignored — no Google API key is used any more.
            model_key: Veo model key from VEO_MODELS dict (label only;
                generation is unavailable natively).
        """
        self.model = VEO_MODELS.get(model_key, VEO_MODELS[DEFAULT_VEO_MODEL])
        self.model_key = model_key

        self._client = None
        self._api_key = None
        # Lazy init to allow pickling

    @property
    def client(self):
        """Lazy-loaded Muse Native client (has no image/video surface)."""
        if self._client is None:
            self._client = get_muse_client()
        return self._client

    @client.setter
    def client(self, value):
        self._client = value

    def __getstate__(self):
        state = self.__dict__.copy()
        if "_client" in state:
            del state["_client"]
        return state

    def __setstate__(self, state):
        self.__dict__.update(state)
        self._client = None

    def generate_image(self, prompt: str) -> Any:
        """
        Generate an image — unavailable natively.

        Raises MuseNativeUnavailable: image generation (old Gemini 3
        Pro Image / Imagen path) has no Muse Native equivalent.
        """
        raise MuseNativeUnavailable(
            "Image generation has no Muse Native equivalent on this box: "
            "the old image-generation path is removed and nothing is faked "
            "in its place."
        )

    def generate_video(self,
                      prompt: str,
                      image: Optional[Any] = None,
                      reference_images: Optional[List[Dict[str, Any]]] = None,
                      first_frame: Optional[Any] = None,
                      last_frame: Optional[Any] = None,
                      input_video: Optional[Any] = None,
                      resolution: str = "720p",
                      aspect_ratio: str = "16:9",
                      negative_prompt: Optional[str] = None,
                      person_generation: Optional[str] = None,
                      number_of_videos: int = 1,
                      poll_interval: int = 10,
                      output_filename: Optional[str] = None) -> VisualResult:
        """
        Generate a video — unavailable natively.

        Raises MuseNativeUnavailable: video generation (old Veo path)
        has no Muse Native equivalent. All modes (text-to-video,
        image-to-video, interpolation, extension) raise the same error.
        """
        raise MuseNativeUnavailable(
            "Video generation has no Muse Native equivalent on this box: "
            "the old Veo path is removed and nothing is faked in its place."
        )

    def generate_video_with_image(self,
                                  prompt: str,
                                  image_prompt: Optional[str] = None,
                                  output_filename: Optional[str] = None) -> VisualResult:
        """
        Convenience method: Generate image first, then video.
        Unavailable natively — raises MuseNativeUnavailable.
        """
        raise MuseNativeUnavailable(
            "Image + video generation has no Muse Native equivalent on this box."
        )

    def extend_video(self,
                    video_path: Union[str, Path],
                    prompt: str,
                    output_filename: Optional[str] = None) -> VisualResult:
        """
        Extend an existing video — unavailable natively.

        Raises MuseNativeUnavailable (the old path uploaded the video
        via the Google client files API, which is gone).
        """
        raise MuseNativeUnavailable(
            "Video extension has no Muse Native equivalent on this box."
        )

    def set_model(self, model_key: str):
        """Change the Veo model."""
        if model_key not in VEO_MODELS:
            raise ValueError(f"Unknown model key: {model_key}. Available: {list(VEO_MODELS.keys())}")
        self.model = VEO_MODELS[model_key]
        self.model_key = model_key

