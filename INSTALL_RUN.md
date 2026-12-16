# Kaedra — Install & Run Record

Installed and run 2026-12-06 (UTC 2026-12-07 ~02:50) on this box, from
`github.com/Who-Visions/Kaedra` at commit `5e2a9bd`
("docs(readme): compile README with the NouGen README compiler (native) (#15)").
Repo: 773 files, 393 MB. Python 3.12.3.

## Install

```bash
cd ~/workspace/Kaedra
python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -r requirements.txt   # exit 0
.venv/bin/python -m pip install python-multipart       # NOT in requirements.txt; FastAPI file upload needs it
.venv/bin/python -c "import kaedra; print('kaedra package imports OK')"
```

- Venv: `~/workspace/Kaedra/.venv` (550 MB). Nothing installed system-wide,
  nothing under `/usr/local` (VM restarts wipe that).
- `requirements.txt` installed cleanly: fastapi 0.165.2, uvicorn 0.55.0,
  google-cloud-aiplatform 2.11.0, google-genai 2.34.0, google-generativeai
  0.8.6, firebase-admin 7.7.0, google-cloud-firestore/bigquery/pubsub/
  storage/vision/videointelligence, notion-client 3.1.0, slack-bolt,
  rich 15, yt-dlp, Pillow, etc.
- No secrets were added to any file. No `.env` exists in the repo.
  No money spent, no new service connections.

## Run — live now

```bash
bash ~/workspace/Kaedra/start-server.sh
# .venv/bin/python -m uvicorn kaedra.api.main:app --host 127.0.0.1 --port 8080
```

Server is running on **http://127.0.0.1:8080** (uvicorn pid 21836 at time of writing).
Logs: `/tmp/kaedra-server6.log` (earlier attempts: server[1-5].log).

### Verified working (curl, all 200)

| Endpoint | Result |
|---|---|
| `GET /` | `{"status":"online","service":"kaedra-shadow-tactician","version":"0.0.9",...}` |
| `GET /health` | `{"status":"ok",...,"grounding_enabled":true}` |
| `GET /v1/models` | 26 models listed (Gemini 3 Pro/Flash, 2.5, Gemma 3, Imagen 4, Veo 3.1, Claude/Mistral/DeepSeek/Llama/Qwen MaaS) |
| `GET /.well-known/agent.json` | A2A card: Kaedra, Shadow Tactician, v0.0.9 |
| `GET /a2a` | same A2A card |
| `GET /sync/world_bee9d6ac` | `{"world_id":"world_bee9d6ac","ingestion_items":685,"bible_entries":6}` |
| `GET /worlds` | `{"worlds":[]}` — see quirk below |
| `POST /v1/chat` | returns a real `ChatResponse` from agent KAEDRA, but see below |

### What does NOT work yet — and why

**1. Model calls fail: no GCP credentials + proxy-parse bug.**
`POST /v1/chat {"message":"hello"}` returns 200 with
`{"response":"[!] GenAI Client initialization failed","agent_name":"KAEDRA","model":"N/A",...}`.
Two stacked causes:
- (a) The google-genai SDK builds an httpx client that chokes parsing
  this VM's egress-proxy environment variables
  (`httpx.InvalidURL: Invalid port: ':1]'`). The runtime re-injects
  those variables into every process, so unsetting them in the launch
  command does not stick.
- (b) Even past that, there are no Google Cloud credentials on this box:
  no service-account JSON, no `GOOGLE_APPLICATION_CREDENTIALS`, no ADC
  login. The code expects project `69017097813` (Reasoning Engine
  `.../reasoningEngines/5808320806819725312`) or the default
  `gen-lang-client-0939852539`.
- **Needs Dave:** GCP credentials for the Kaedra project (service-account
  key or ADC login), plus a decision on the proxy handling for the
  google-genai SDK. Until then, chat/generate/image/video/cowrite/
  embeddings all answer with the client-init failure, honestly.

**2. StoryEngine does not initialize** — same proxy-parse error inside
`get_gemini_client()` at `kaedra/story/engine.py:357`. `background_init`
catches it and keeps going, so the agent still loads; the StoryEngine
(`state.story_engine`) is simply absent.

**3. Slack warns and does not start** — `SLACK_BOT_TOKEN` missing.
Not fatal; Slack integration is skipped.

**4. Notion disabled** — `NOTION_TOKEN` not set. The restored
`kaedra/tools/notion.py` raises a clear "Notion tools disabled" error
if a Notion tool is ever invoked. Notion sync/webhook endpoints will
fail the same way until a token is provided.

**5. BigQuery / Firestore memory degraded to local shims** — see below.

**6. `/lore/bible?world_id=world_bee9d6ac` returns 404 "Lore item not found"**
even though the bible file exists in the repo. The `/lore/*` routes in
the `lore` router shadow the ones in `main.py`; not investigated further.

**7. `/worlds` returns empty** — the runtime world store reads
`KAEDRA_HOME/lore/worlds` (`/tmp/.kaedra/lore/worlds` on Linux), not the
repo's `lore/worlds/` (12 worlds, 7 with full manifests). The repo lore
is only reachable via the `/sync/{world_id}` and `/lore/*` endpoints.

## Local fixes applied (untracked files only — nothing committed, nothing pushed)

The repo as cloned cannot boot its agent: modules imported by the live
code were never committed. I restored the missing pieces locally so the
server runs; each file is labeled LOCAL RESTORE in its header. Dave
should decide whether to commit them upstream or restore the originals
from his local copy.

| File | Why |
|---|---|
| `kaedra/core/agent_types.py` | `AgentThread` + `ChatMessage` dataclasses; imported by `agents/base.py`, `agents/kaedra.py`, `api/main.py`. Missing entirely from git history. |
| `kaedra/tools/notion.py` | 17 `notion_*` functions imported by `agents/kaedra.py`; real wrappers over `notion-client`, raising a clear error when `NOTION_TOKEN` is unset. |
| `kaedra/services/bigquery_memory.py` | `BigQueryMemoryService` shim (recall returns `[]`, falls back to local memory). |
| `kaedra/services/context.py` | `ConfuciusContextProvider` shim (`invoking_async` → `[]`, `invoked_async` no-op). |
| `kaedra/services/stores.py` | `FirestoreMessageStore` shim (in-memory threads for the server's lifetime). |
| `kaedra/services/engram_service.py` | `EngramService` placeholder. |
| `kaedra/services/mcp_client.py` | `NotionMCPClient` placeholder (`initialize()` no-op). |

The five service shims exist because the whole hierarchical-memory layer
(BigQuery + Confucius + Engram + Firestore stores + MCP client) lives in
the deployed Reasoning Engine, not in this checkout. The shims degrade
gracefully instead of crashing `background_init`.

`git status` after install: only these 7 untracked files; no tracked
file was modified.

## Credentials the repo expects (none provided — all optional except Gemini)

| Variable | Used for | Status here |
|---|---|---|
| `GOOGLE_CLOUD_PROJECT` / ADC (`GOOGLE_APPLICATION_CREDENTIALS`) | Vertex AI / Gemini 3, Reasoning Engine | **missing — blocks model calls** |
| `NOTION_TOKEN` | Notion lore sync, Notion tools | missing — Notion disabled |
| `LIFX_TOKEN` | smart lights | missing — optional |
| `WISPR_API_KEY` | voice dictation | missing — optional |
| `SLACK_BOT_TOKEN` | Slack bot | missing — Slack skipped |
| `STRIPE_SECRET_KEY`, `SQUARE_ACCESS_TOKEN` | invoices | missing — optional |

## Repo quirks noted

- Version drift: README says StoryEngine v7.15 / engine v8.x; `pyproject.toml`
  says 0.0.6 "Shadow Tactician AI Assistant"; API says 0.0.9.
- License conflict: README says proprietary Who Visions LLC © 2026 and no
  LICENSE file exists; `pyproject.toml` declares MIT. Needs Dave to resolve.
- `server.py` (root) is the old v4.2 orchestrator API and imports a
  top-level `orchestrator` module that is not in the repo; the live server
  is `kaedra/api/main.py`, not `server.py`.
- `nougen_native_kaedra.py` is an auto-generated NouGen substrate bridge
  pointing at a Mac Mini path (`/Users/kushboygroup/...`) and
  `http://127.0.0.1:8766/api/send` — not runnable on this box as-is.
