"""RETIRED in the Muse Native migration (tests/test_memory_bank.py).

The Vertex AI Agent Engine Memory Bank (agent_engines.sessions /
memories.generate) has no Muse Native equivalent on this box: there is
no Vertex AI, no reasoning engine resource, and no managed memory-bank
service any more. Memory natively is local (kaedra.services.memory /
NouGenShards), not a Vertex session API.

Kept in place (not deleted) so the old test name fails loudly and
clearly instead of importing the removed Vertex SDK. Exits 0.
"""

import sys

# The old Vertex resource name is kept here only as a record of what was
# retired — it is not used, not called, and not a live endpoint.
RETIRED_AGENT_ENGINE_ID = (
    "projects/69017097813/locations/us-central1/"
    "reasoningEngines/9098403744265011200"
)


def test_memory_bank_creation():
    print("[retired] test_memory_bank_creation — Vertex Agent Engine Memory Bank is retired.")
    print("           No native equivalent: memory is local now (kaedra.services.memory).")
    return None


def test_memory_ingestion(engine_name):
    print("[retired] test_memory_ingestion — Vertex Agent Engine sessions/memories are retired.")
    print("           No native equivalent: memory is local now (kaedra.services.memory).")
    return None


if __name__ == "__main__":
    test_memory_bank_creation()
    test_memory_ingestion(RETIRED_AGENT_ENGINE_ID)
    sys.exit(0)
