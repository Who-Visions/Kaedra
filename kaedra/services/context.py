"""
KAEDRA - Confucius context provider (LOCAL RESTORE, 2026-12-06)

`kaedra/api/main.py` background_init imports ConfuciusContextProvider,
but `kaedra/services/context.py` was never committed to the repo.
See bigquery_memory.py for the full story.

This shim satisfies the interface the agent uses: `invoking_async`
returns an (empty) list of context parts, so the agent runs with no
hierarchical external context and falls back to local recall.
LOCAL-ONLY, not committed or pushed.
"""

from __future__ import annotations

from typing import Any, List, Optional


class ConfuciusContextProvider:
    """Degraded context provider: returns no external context."""

    def __init__(self, bq_memory=None, engram_service=None, **kwargs):
        self.bq_memory = bq_memory
        self.engram_service = engram_service

    async def invoking_async(self, thread: Any) -> List[str]:
        return []

    def invoking(self, thread: Any) -> List[str]:
        return []

    async def invoked_async(self, thread: Any, content: str = "") -> None:
        """Record that the agent answered (no-op in the shim)."""
        return None
