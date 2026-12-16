"""
KAEDRA - Message stores (LOCAL RESTORE, 2026-12-06)

`kaedra/api/main.py` background_init imports FirestoreMessageStore,
but `kaedra/services/stores.py` was never committed to the repo.
See bigquery_memory.py for the full story.

This shim keeps thread persistence working with an in-memory store
(threads survive for the life of the server process; Firestore
persistence needs GCP credentials). The interface matches what
`kaedra/api/main.py` uses: `await load_thread(thread_id)` and
`await save_thread(thread)`. LOCAL-ONLY, not committed or pushed.
"""

from __future__ import annotations

import asyncio
from typing import Dict, Optional

from kaedra.core.agent_types import AgentThread


class FirestoreMessageStore:
    """In-memory thread store (Firestore persistence unavailable here)."""

    def __init__(self, db=None, **kwargs):
        self.db = db
        self._threads: Dict[str, AgentThread] = {}
        if db is None:
            print("[!] FirestoreMessageStore: using in-memory threads (no Firestore DB).")

    async def load_thread(self, thread_id: str) -> Optional[AgentThread]:
        return self._threads.get(thread_id)

    async def save_thread(self, thread: AgentThread) -> None:
        self._threads[thread.thread_id] = thread
