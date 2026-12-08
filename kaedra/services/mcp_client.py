"""
KAEDRA - Notion MCP client (LOCAL RESTORE, 2026-12-06)

`kaedra/api/main.py` background_init imports NotionMCPClient, but
`kaedra/services/mcp_client.py` was never committed to the repo.
See bigquery_memory.py for the full story.

Minimal placeholder: `initialize()` is a no-op that reports the MCP
client as unavailable without credentials, so the agent can boot.
Notion access in this checkout goes through `kaedra/tools/notion.py`
(direct Notion API) when NOTION_TOKEN is set.
LOCAL-ONLY, not committed or pushed.
"""

from __future__ import annotations


class NotionMCPClient:
    """Degraded Notion MCP client: unavailable in this checkout."""

    def __init__(self, **kwargs):
        self.tools = []
        self.available = False

    async def initialize(self) -> None:
        print("[!] NotionMCPClient: MCP client unavailable in this checkout (module restored as shim).")
        return None
