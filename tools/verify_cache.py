"""Verify context-caching behaviour (migrated to Muse Native).

Was: tools/verify_cache.py, validating Gemini Long Context Caching —
client.caches.create with a CreateCachedContentConfig "stable past"
strategy. That API is gone: kaedra.story.context.ContextManager.
update_cache() now always returns None (no server-side cache API), and
callers keep the full history in context instead. Returning a fake
cache name would silently drop cached history from generation.

This suite verifies the native contract instead:
  * small context  -> update_cache returns None, no cache name set
  * large context  -> update_cache STILL returns None (no remote cache)
  * clear()        -> cached_content_name stays None
The ContextManager is exercised with a MagicMock client; the mock's
caches.create must never be called.
"""

import sys
import os
import unittest
from unittest.mock import MagicMock
from io import StringIO

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from kaedra.story.context import ContextManager
from kaedra.core.muse_native import types  # noqa: F401  (parity import; native types)


class TestContextCaching(unittest.TestCase):
    """
    Validation Suite for Muse Native context handling (no remote cache).
    """

    def setUp(self):
        self.client = MagicMock()
        self.cm = ContextManager(self.client)

    def test_cache_eligibility_under_limit(self):
        """Verify we do NOT create a cache if context < 32k tokens."""
        print("\n[TEST] Verifying Cache Eligibility (Under Limit)...")
        # Ensure token count is small
        self.cm._estimate_tokens = MagicMock(return_value=1000)
        self.cm.history = ["A", "B"]

        res = self.cm.update_cache("muse-native")

        self.assertIsNone(res)
        self.assertIsNone(self.cm.cached_content_name)
        self.client.caches.create.assert_not_called()
        print(">> [PASS] Ignored small context (no cache created).")

    def test_large_context_still_has_no_remote_cache(self):
        """Verify even a >32k context creates NO remote cache natively."""
        print("\n[TEST] Verifying Large Context (No Remote Cache API)...")
        self.cm._estimate_tokens = MagicMock(return_value=40000)
        self.cm.history = ["Sys", "U1", "M1", "U2"]

        res = self.cm.update_cache("muse-native")

        # Native contract: no server-side cache API, so always None.
        self.assertIsNone(res)
        self.assertIsNone(self.cm.cached_content_name)
        self.client.caches.create.assert_not_called()
        # History is kept in full instead of being offloaded to a cache.
        self.assertEqual(self.cm.history, ["Sys", "U1", "M1", "U2"])
        print(">> [PASS] Large context kept in full; no remote cache created.")

    def test_cache_expiration_handling(self):
        """Verify we handle empty/reset history gracefully."""
        self.cm.cached_content_name = "caches/old"
        self.cm.clear()  # Should theoretically invalidate?

        self.cm._estimate_tokens = MagicMock(return_value=0)
        self.cm.update_cache("muse-native")

        self.assertIsNone(self.cm.cached_content_name)
        self.client.caches.create.assert_not_called()
        print(">> [PASS] Cleared stale cache handle on small context.")


if __name__ == "__main__":
    # Pretty print runner
    suite = unittest.TestLoader().loadTestsFromTestCase(TestContextCaching)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    if result.wasSuccessful():
        print("\n[SUCCESS] Caching Logic Verified (Mock Mode).")
    else:
        print("\n[FAILURE] Caching Validation Failed.")
        sys.exit(1)
