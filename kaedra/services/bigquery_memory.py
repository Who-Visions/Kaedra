"""
KAEDRA - BigQuery memory service (LOCAL RESTORE, 2026-12-06)

`kaedra/api/main.py` background_init imports BigQueryMemoryService,
but `kaedra/services/bigquery_memory.py` was never committed to the
repo. The BigQuery-backed hierarchical memory layer (BigQuery +
Confucius context + Engram + Firestore stores + MCP client) exists in
the deployed Reasoning Engine, not in this checkout.

This shim keeps the import working and the agent bootable. It stores
no vectors in BigQuery; recall returns empty so the agent falls back
to its local MemoryService. LOCAL-ONLY, not committed or pushed.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional


class BigQueryMemoryService:
    """Degraded BigQuery memory: unavailable without GCP credentials."""

    def __init__(self, prompt_service=None, project: Optional[str] = None):
        self.prompt_service = prompt_service
        self.project = project
        self.available = False
        print("[!] BigQueryMemoryService: BigQuery memory unavailable in this checkout (module restored as shim).")

    def query(self, query: str, top_k: int = 5) -> List[Dict[str, Any]]:
        return []

    def recall(self, query: str, top_k: int = 5) -> List[Dict[str, Any]]:
        return []

    def insert(self, content: str, **kwargs) -> Optional[str]:
        return None
