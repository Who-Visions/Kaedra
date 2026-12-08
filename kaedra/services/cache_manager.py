"""
🧠 LoreCacheManager — Muse Native edition.

Was: Gemini Context Caching (client.caches.create/list/delete/update).
There is NO native context-caching API on this box — the Muse Native
client has no caches surface, and a server-side cache name would be a
lie: callers that got a name back would skip injecting the World Bible
into context and the model would never see it.

So this manager is honest: get_or_create_cache() always returns None,
which is the signal every caller already treats as "cache failed, fall
back to direct injection" (see StoryEngine.load_world_bible). The
content is injected directly instead — the local engine is a free lane,
so the token cost the cache used to save is $0 anyway. The class and
method names are unchanged so callers keep working.
"""
import hashlib
from typing import Optional

from kaedra.core.muse_native import get_muse_client
from kaedra.story.config import FLASH_MODEL
from kaedra.story.ui import log


class LoreCacheManager:
    """No-op cache manager: no native context-caching API exists."""

    def __init__(self, model: str = FLASH_MODEL):
        self.client = get_muse_client()
        self.model = model
        self._cache_map = {}  # bible hash -> None (record of hashes seen)

    def _get_bible_hash(self, content: str) -> str:
        """Generate a stable hash for the bible content."""
        return hashlib.sha256(content.encode('utf-8')).hexdigest()

    def get_or_create_cache(self, content: str, system_instruction: str,
                            ttl_seconds: int = 3600) -> Optional[str]:
        """
        Always returns None: no native context cache exists, so callers
        fall back to injecting the content directly into context.
        """
        bible_hash = self._get_bible_hash(content + system_instruction)
        self._cache_map[bible_hash] = None
        log.info(
            "No native context cache — World Bible (%d chars) will be "
            "injected directly instead.", len(content))
        return None

    def delete_cache(self, name: str):
        """No-op: there is no server-side cache to delete."""
        log.info("No native context cache to delete: %s", name)

    def refresh_ttl(self, name: str, ttl_seconds: int = 3600):
        """No-op: there is no server-side cache TTL to refresh."""
        log.info("No native context cache TTL to refresh: %s", name)


_MANAGER = None


def get_cache_manager() -> LoreCacheManager:
    global _MANAGER
    if _MANAGER is None:
        _MANAGER = LoreCacheManager()
    return _MANAGER
