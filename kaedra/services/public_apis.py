"""
Public APIs service for Kaedra, native and local-first.

No network calls, no keys, no GitHub dependency at runtime.
Reads the native index built from public-apis/public-apis (MIT)
into ~/workspace/public-apis-native/apis.json.

Usage:
    from kaedra.services.public_apis import PublicAPIsService
    svc = PublicAPIsService()
    svc.search("weather", no_auth=True)
    svc.categories()
    svc.stats()
"""

import json
from pathlib import Path
from typing import Any, Dict, List, Optional


class PublicAPIsService:
    """Search a local index of free public APIs."""

    def __init__(self, index_path: Optional[str] = None):
        self.index_path = Path(index_path) if index_path else (
            Path.home() / "workspace" / "public-apis-native" / "apis.json"
        )
        self._data: Optional[Dict[str, Any]] = None

    def _load(self) -> Dict[str, Any]:
        if self._data is None:
            self._data = json.loads(self.index_path.read_text(encoding="utf-8"))
        return self._data

    def stats(self) -> Dict[str, Any]:
        return self._load()["stats"]

    def categories(self) -> Dict[str, int]:
        data = self._load()
        return {k: len(v) for k, v in sorted(data["categories"].items()) if v}

    def search(self, query: str = "", category: str = "", no_auth: bool = False,
               https_only: bool = False, limit: int = 10) -> List[Dict[str, Any]]:
        data = self._load()
        q = query.lower()
        hits: List[Dict[str, Any]] = []
        for cat, entries in data["categories"].items():
            if category and category.lower() not in cat.lower():
                continue
            for e in entries:
                if q and q not in (e["name"] + " " + e.get("description", "")).lower():
                    continue
                if no_auth and e.get("auth", "").strip().lower() != "no":
                    continue
                if https_only and e.get("https", "").strip().lower() != "yes":
                    continue
                hits.append({"category": cat, **e})
                if len(hits) >= limit:
                    return hits
        return hits

    def best_free(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Prefer no-auth, HTTPS APIs for a task, the free-lane default."""
        return self.search(query, no_auth=True, https_only=True, limit=limit)
