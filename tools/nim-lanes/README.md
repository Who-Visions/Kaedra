# NIM Lanes

Small MCP servers over stdio that route work to NVIDIA NIM free-tier models by job: vision, code, guard, odds, Kimi long-context and a Nemo router. `LANES.md` documents which model answers what, the fallback order and the measured rate limits.

`nim_mcp.py` is the shared base. Keys never live in code, arguments or environment variables: calls go through the stored connector credential, so these lanes only run inside a box where that connector is registered. `mcp_test.py` is a live smoke test and spends real (free-tier) requests, so it is not part of any offline test run.
