"""
KAEDRA - Engram service (LOCAL RESTORE, 2026-12-06)

`kaedra/api/main.py` background_init imports EngramService, but
`kaedra/services/engram_service.py` was never committed to the repo.
See bigquery_memory.py for the full story.

Minimal placeholder: constructs cleanly and holds no engrams.
LOCAL-ONLY, not committed or pushed.
"""

from __future__ import annotations


class EngramService:
    """Degraded engram service: no persistent engrams in this checkout."""

    def __init__(self, **kwargs):
        self.available = False
