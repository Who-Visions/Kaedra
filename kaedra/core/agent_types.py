"""
KAEDRA v0.0.6 - Agent Types (LOCAL RESTORE, 2026-12-06)

`kaedra.core.agent_types` is imported by `kaedra/agents/base.py`,
`kaedra/agents/kaedra.py` and `kaedra/api/main.py`, but the module was
never committed to the repo (verified: no such file in git history at
HEAD). Without it the FastAPI server boots but `background_init()` dies
with ModuleNotFoundError and every chat/generate endpoint returns 503
"Agent warming up."

This file restores the minimal interface the call sites actually use:
- AgentThread(thread_id=None) with .thread_id, .messages, .add_message()
- ChatMessage(role, content, timestamp)

It is a LOCAL-ONLY fix in this checkout. It has not been committed or
pushed; Dave should decide whether to commit it upstream or restore
the original module from his local copy.
"""

from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class ChatMessage:
    """One turn in a thread."""

    role: str
    content: str
    timestamp: float = field(default_factory=time.time)


@dataclass
class AgentThread:
    """Conversation thread carried through an agent run."""

    thread_id: str = field(default_factory=lambda: f"thread_{uuid.uuid4().hex[:8]}")
    messages: List[ChatMessage] = field(default_factory=list)

    def add_message(self, role: str, content: str) -> ChatMessage:
        msg = ChatMessage(role=role, content=content)
        self.messages.append(msg)
        return msg

    def history_text(self, limit: Optional[int] = None) -> str:
        msgs = self.messages[-limit:] if limit else self.messages
        return "\n".join(f"{m.role}: {m.content}" for m in msgs)
