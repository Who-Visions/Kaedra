"""
KAEDRA v1.0 - Memory Service
Persistent memory storage — local edition.

Was: Vertex AI Memory Bank (Agent Engine / Reasoning Engine) via the
vertexai SDK: agent engines, sessions, memory generation/retrieval.
That Google service is gone. Memory now lives in a local JSON store
under MEMORY_DIR (kaedra/core/config.py), with keyword-overlap recall.
The canonical long-term memory is NouGenShards; this local store is the
same lightweight fallback the agent used for recent turns. It never
crashes on import and needs no credentials, project, or network.

Public surface is unchanged: MemoryService with insert / consolidate /
recall / list_recent / get_stats, plus the MemoryEntry dataclass.
insert() also accepts the topic/tags/importance kwargs the CLI passes.
"""
import json
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, field

from kaedra.core.config import MEMORY_DIR
from kaedra.core.memory_topics import get_customization_config


@dataclass
class MemoryEntry:
    """Represents a single memory unit."""
    content: str
    role: str = "user"
    timestamp: str = ""
    metadata: Dict[str, Any] = field(default_factory=dict)


def _tokenize(text: str) -> set:
    return set(re.findall(r"[a-z0-9]{3,}", (text or "").lower()))


class MemoryService:
    """
    Manages persistent memory in a local JSON store.

    No Vertex AI, no Agent Engine, no sessions on a Google service.
    Entries are appended to MEMORY_DIR/memories.json and recalled by
    simple keyword overlap (no embedding call — recall must work even
    when the model engine is down).
    """

    def __init__(self):
        # Kept for compatibility with code that read these attributes;
        # they no longer point at any Google resource.
        self.project_id = "muse-native"
        self.location = "local"
        self.engine_name = "kaedra-memory-local-v1"
        self.user_id = "kaedra-user-main"  # Single user mode for now
        self.session_name = None
        self.agent_engine_resource_name = None

        self._hl_client = None
        self._store_path = MEMORY_DIR / "memories.json"
        self._topics = get_customization_config()
        self._ensure_session()

    # -- local store ------------------------------------------------------

    def _load(self) -> List[Dict[str, Any]]:
        try:
            if self._store_path.exists():
                data = json.loads(self._store_path.read_text(encoding="utf-8"))
                if isinstance(data, list):
                    return data
        except (OSError, ValueError, json.JSONDecodeError):
            pass
        return []

    def _save(self, entries: List[Dict[str, Any]]) -> None:
        try:
            self._store_path.parent.mkdir(parents=True, exist_ok=True)
            self._store_path.write_text(
                json.dumps(entries, indent=2), encoding="utf-8")
        except OSError as err:
            print(f"[!] Memory store write failed: {err}")

    # -- compatibility properties (no Google client any more) -------------

    @property
    def hl_client(self):
        """No Vertex client exists any more; always None (never crashes)."""
        return None

    @property
    def client(self):
        """Alias for hl_client (None — local store only)."""
        return None

    def __getstate__(self):
        """Exclude client from pickling."""
        state = self.__dict__.copy()
        if "_hl_client" in state:
            del state["_hl_client"]
        return state

    def __setstate__(self, state):
        """Restore state."""
        self.__dict__.update(state)
        self._hl_client = None

    def _get_model_path(self, model_name: str) -> str:
        """Kept for callers that built a model path; now a local label."""
        return f"muse-native/{model_name}"

    def _ensure_agent_engine(self):
        """No-op: there is no Agent Engine to create any more."""
        return None

    def _ensure_session(self):
        """Keep a persistent local session id file (compat only)."""
        session_file = MEMORY_DIR / "current_session.txt"
        try:
            if session_file.exists():
                self.session_name = session_file.read_text(
                    encoding="utf-8").strip()
                if self.session_name:
                    return
            self.session_name = f"local-session-{uuid.uuid4().hex[:12]}"
            MEMORY_DIR.mkdir(parents=True, exist_ok=True)
            session_file.write_text(self.session_name, encoding="utf-8")
        except OSError:
            self.session_name = f"local-session-{uuid.uuid4().hex[:12]}"

    def insert(self, content: str, role: str = "user", topic: Optional[str] = None,
               tags: Optional[List[str]] = None, importance: Optional[str] = None,
               **kwargs) -> str:
        """
        Add an event to local memory. Returns the entry id.
        Extra kwargs (topic/tags/importance, as passed by the CLI) are
        stored as metadata; consolidate() is a no-op locally because
        entries are already stored as facts — no background extraction.
        """
        # CLI sometimes calls insert(content, topic, tags) positionally,
        # i.e. role="topic string", topic=<tags list>. Detect that.
        metadata: Dict[str, Any] = dict(kwargs)
        if role not in ("user", "assistant", "system"):
            if isinstance(topic, (list, tuple)):
                tags = list(topic)
                topic = role
            elif topic is None:
                topic = role
            role = "user"
        if topic is not None:
            metadata["topic"] = topic
        if tags:
            metadata["tags"] = list(tags)
        if importance is not None:
            metadata["importance"] = importance

        entry_id = str(uuid.uuid4())
        entry = {
            "id": entry_id,
            "content": content,
            "role": role,
            "timestamp": datetime.now(tz=timezone.utc).isoformat(),
            "metadata": metadata,
        }
        entries = self._load()
        entries.append(entry)
        self._save(entries)
        return entry_id

    def consolidate(self):
        """No-op locally: entries are stored as facts on insert; there is
        no background memory-generation job to trigger any more."""
        return None

    def recall(self, query: str, top_k: int = 5) -> List[Dict]:
        """
        Keyword-overlap search over local memories (no embedding call).
        Returns dicts with content/topic/timestamp/score, as before.
        """
        query_tokens = _tokenize(query)
        scored = []
        for entry in self._load():
            tokens = _tokenize(entry.get("content", ""))
            overlap = len(query_tokens & tokens)
            if overlap:
                scored.append((overlap, entry))
        scored.sort(key=lambda pair: pair[0], reverse=True)
        memories = []
        for score, entry in scored[:top_k]:
            meta = entry.get("metadata") or {}
            memories.append({
                "content": entry.get("content", ""),
                "topic": meta.get("topic", "memory"),
                "timestamp": entry.get("timestamp", ""),
                "score": float(score),
                "tags": meta.get("tags", []),
            })
        return memories

    def list_recent(self, limit: int = 10) -> List[Dict]:
        """Get most recent memories (by timestamp)."""
        entries = self._load()
        entries.sort(key=lambda e: e.get("timestamp", ""), reverse=True)
        memories = []
        for entry in entries[:limit]:
            meta = entry.get("metadata") or {}
            memories.append({
                "content": entry.get("content", ""),
                "topic": meta.get("topic", "memory"),
                "timestamp": entry.get("timestamp", ""),
                "tags": meta.get("tags", []),
            })
        return memories

    def get_stats(self) -> Dict:
        """Helper to get count."""
        return {"total": len(self._load())}
