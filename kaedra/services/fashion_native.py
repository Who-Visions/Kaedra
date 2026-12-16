"""
Native fashion detection service for Kaedra, no API calls, no subscription.

Thin wrapper over ~/workspace/fashion-native/fashion_native.py, which runs
the open YOLOv8n DeepFashion2 ONNX model locally on CPU via ONNX Runtime.
Model: dumbtintin/yolov8n-deepfashion2, AGPL-3.0, ~12 MB, 13 classes.
Local use on this box is fine; hosting it as a network service would
trigger AGPL section 13 (offer the corresponding source).

VERIFIED LIVE Dec 7 2026 on Kaedra's poolside renders: it detects tops,
skirts and the blazer shape, but confidences are modest (0.33-0.67) and it
mislabels a bikini bottom as trousers. See
~/workspace/fashion-native/BUILD.md for the full test table. It replaces
the Fashion Rapid API call for type + confidence + box only; it cannot do
color, material, size or brand, same as Fashion Rapid.

Usage:
    from kaedra.services.fashion_native import FashionNativeService
    svc = FashionNativeService()
    svc.detect("photo.jpg")              # list of {label, confidence, box}
    svc.detect("photo.jpg", threshold=0.25)
"""

import importlib.util
import os
from pathlib import Path
from typing import Any, Dict, List, Optional

_FASHION_NATIVE = Path.home() / "workspace" / "fashion-native" / "fashion_native.py"


class FashionNativeService:
    """Local YOLOv8n DeepFashion2 fashion detection. No network, no key."""

    def __init__(self, model_dir: Optional[str] = None):
        self.model_dir = Path(model_dir) if model_dir else _FASHION_NATIVE.parent
        self._module = None

    @property
    def classes(self) -> List[str]:
        return list(self._load().CLASSES)

    @property
    def model_path(self) -> str:
        return str(self.model_dir / "yolov8n-deepfashion2.onnx")

    @property
    def available(self) -> bool:
        return _FASHION_NATIVE.exists() and os.path.exists(self.model_path)

    def _load(self):
        if self._module is None:
            spec = importlib.util.spec_from_file_location(
                "fashion_native", str(_FASHION_NATIVE))
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            self._module = module
        return self._module

    def detect(self, image_path: str, threshold: float = 0.5) -> List[Dict[str, Any]]:
        """Detect clothing items. Returns [{label, confidence, box}]."""
        return self._load().detect(image_path, threshold=threshold)

    def detect_json(self, image_path: str, threshold: float = 0.5) -> Dict[str, Any]:
        return {"image": image_path, "items": self.detect(image_path, threshold)}
