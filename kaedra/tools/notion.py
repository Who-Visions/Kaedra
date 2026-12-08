"""
KAEDRA - Notion tool functions (LOCAL RESTORE, 2026-12-06)

`kaedra/agents/kaedra.py` imports 17 flat `notion_*` functions from
`kaedra.tools.notion`, but that module was never committed to the repo
(`kaedra/tools/` only ever had `wispr.py` and `invoices.py`). Without
it the FastAPI server boots but `background_init()` dies with
ModuleNotFoundError and every chat/generate endpoint returns 503.

This module restores those functions as thin wrappers over the official
`notion-client` SDK (already in requirements.txt). Every function
raises a clear error when NOTION_TOKEN is not set instead of crashing
at import time, so the agent can boot and run without Notion and the
Notion tools simply report as unavailable.

LOCAL-ONLY fix in this checkout. Not committed or pushed; Dave should
decide whether to commit it upstream or restore the original module
from his local copy.
"""

from __future__ import annotations

import os
from typing import Any, Dict, List, Optional

NOTION_VERSION = "2022-06-28"


def _client():
    token = os.getenv("NOTION_TOKEN", "")
    if not token:
        raise RuntimeError(
            "Notion tools disabled: NOTION_TOKEN is not set. "
            "Set NOTION_TOKEN in the environment to enable Notion."
        )
    from notion_client import Client

    return Client(auth=token, notion_version=NOTION_VERSION)


def _blocks_to_text(blocks: List[Dict[str, Any]]) -> str:
    lines = []
    for b in blocks:
        t = b.get("type", "")
        rich = b.get(t, {}).get("rich_text", []) if isinstance(b.get(t), dict) else []
        text = "".join(p.get("plain_text", "") for p in rich)
        if text:
            lines.append(text)
    return "\n".join(lines)


# --- Databases -----------------------------------------------------------

def notion_create_database(parent_page_id: str = None, title: str = None,
                           properties: Dict[str, Any] = None, **kwargs) -> Dict[str, Any]:
    parent = {"type": "page_id", "page_id": parent_page_id or kwargs.get("parent_id", "")}
    return _client().databases.create(
        parent=parent,
        title=[{"type": "text", "text": {"content": title or "Untitled"}}],
        properties=properties or {},
    )


def notion_update_database(database_id: str, title: str = None,
                           properties: Dict[str, Any] = None, **kwargs) -> Dict[str, Any]:
    body: Dict[str, Any] = {}
    if title:
        body["title"] = [{"type": "text", "text": {"content": title}}]
    if properties:
        body["properties"] = properties
    return _client().databases.update(database_id=database_id, **body)


def notion_retrieve_database(database_id: str, **kwargs) -> Dict[str, Any]:
    return _client().databases.retrieve(database_id=database_id)


def notion_query_database(database_id: str, filter_obj: Dict[str, Any] = None,
                          sorts: List[Dict[str, Any]] = None, limit: int = 10,
                          **kwargs) -> Dict[str, Any]:
    body: Dict[str, Any] = {"page_size": limit}
    if filter_obj:
        body["filter"] = filter_obj
    if sorts:
        body["sorts"] = sorts
    return _client().databases.query(database_id=database_id, **body)


# --- Pages ---------------------------------------------------------------

def notion_search_page(query: str, **kwargs) -> Dict[str, Any]:
    return _client().search(query=query, page_size=kwargs.get("limit", 10))


def notion_read_page(page_identifier: str = None, page_id: str = None,
                     **kwargs) -> Dict[str, Any]:
    pid = page_identifier or page_id or kwargs.get("page", "")
    page = _client().pages.retrieve(page_id=pid)
    children = _client().blocks.children.list(block_id=pid)
    return {"page": page, "content": _blocks_to_text(children.get("results", []))}


def notion_append_to_page(page_identifier: str = None, page_id: str = None,
                          content: str = None, text: str = None,
                          **kwargs) -> Dict[str, Any]:
    pid = page_identifier or page_id or kwargs.get("page", "")
    body_text = content or text or ""
    return _client().blocks.children.append(
        block_id=pid,
        children=[{"object": "block", "type": "paragraph",
                   "paragraph": {"rich_text": [{"type": "text", "text": {"content": body_text}}]}}],
    )


def notion_create_page(parent_page_id: str = None, title: str = None,
                       properties: Dict[str, Any] = None, **kwargs) -> Dict[str, Any]:
    parent = {"page_id": parent_page_id or kwargs.get("parent_id", "")}
    props = properties or {}
    if title and "title" not in props:
        props = {"title": {"title": [{"type": "text", "text": {"content": title}}]}}
    return _client().pages.create(parent=parent, properties=props)


# --- Comments ------------------------------------------------------------

def notion_create_comment(page_id: str = None, block_id: str = None,
                          comment: str = None, rich_text: List[Dict[str, Any]] = None,
                          **kwargs) -> Dict[str, Any]:
    body: Dict[str, Any] = {}
    if page_id:
        body["parent"] = {"page_id": page_id}
    if block_id:
        body["parent"] = {"block_id": block_id}
    body["rich_text"] = rich_text or [{"type": "text", "text": {"content": comment or ""}}]
    return _client().comments.create(**body)


def notion_retrieve_comment(comment_id: str = None, **kwargs) -> Dict[str, Any]:
    return _client().comments.retrieve(comment_id=comment_id or kwargs.get("id", ""))


def notion_list_comments(block_id: str, **kwargs) -> Dict[str, Any]:
    return _client().comments.list(block_id=block_id)


# --- File uploads --------------------------------------------------------

def notion_create_file_upload(filename: str = None, **kwargs) -> Dict[str, Any]:
    return _client().file_uploads.create(filename=filename or kwargs.get("name", "upload"))


def notion_complete_file_upload(file_upload_id: str, **kwargs) -> Dict[str, Any]:
    return _client().file_uploads.complete(file_upload_id=file_upload_id)


def notion_retrieve_file_upload(file_upload_id: str, **kwargs) -> Dict[str, Any]:
    return _client().file_uploads.retrieve(file_upload_id=file_upload_id)


def notion_list_file_uploads(**kwargs) -> Dict[str, Any]:
    return _client().file_uploads.list()


# --- Users ---------------------------------------------------------------

def notion_list_users(**kwargs) -> Dict[str, Any]:
    return _client().users.list()


def notion_retrieve_user(user_id: str, **kwargs) -> Dict[str, Any]:
    return _client().users.retrieve(user_id=user_id)


def notion_retrieve_bot_user(**kwargs) -> Dict[str, Any]:
    return _client().users.me()
