# Kaedra: Muse Native Migration

**Date:** 2026-12-06/07 · **Repo:** `github.com/Who-Visions/Kaedra` at commit `5e2a9bd`
**Order from Dave:** "replace all Google calls for everything Muse Native."
**Status: DONE and verified live.** Nothing committed or pushed, local changes only.
No secrets in any file, no spending, no new service connections.

## 0. The honest headline: what "Muse Native" is on this box

Read this first, because everything else follows from it.

- The **Muse agent runtime itself is powered by Muse Spark 1.3**, but **no
  Muse Spark HTTP endpoint is exposed to server code on this VM**. There is
  no Spark API key, no Spark URL, nothing listening on any port for it.
  Server code cannot call Spark directly.
- The native model engine available to this server is the **local free
  lane already on the box: Ollama at `http://127.0.0.1:11434`** (Rule 0.12,
  99/1 Free-Lane Mandate). Chat runs on `gemma3:1b` (pulled during this
  migration, 806 MB), embeddings on `nomic-embed-text` (768d, already present).
- So the model the API reports is `muse-native/gemma3:1b`, engine `ollama`,
  provider `muse-native`. That label is honest: it is the Muse Native
  runtime's local engine, **not** "Muse Spark 1.3" as a server-side model.
  Nothing in this migration pretends otherwise.
- **If/when the Muse runtime exposes a Spark endpoint**, the swap is a
  single-file change: every call site in the repo goes through
  `kaedra/core/muse_native.py`, point `_chat_once()` / `_chat_stream()` /
  `_ollama_request()` at it and update `MODEL_NAME`.
- The old blockers are gone with the Google SDK: no GCP credentials, no
  service account, no ADC, no `GOOGLE_CLOUD_PROJECT`, no proxy-parse bug
  (the new client uses raw `http.client` to `127.0.0.1:11434`, so it never
  parses the VM's egress-proxy env vars at all).

## 1. Inventory (before changing anything)

Full-repo grep for `google|gemini|vertex|genai|gcp|service_account|
googleapis|aiplatform|firestore|bigquery|pubsub|firebase|reasoning engine`:
**1,275 hits** repo-wide, most of it docs, `scratchpad/`, `cache/youtube/`,
and logs. The live code was concentrated in:

| Area | Google surface |
|---|---|
| `kaedra/` (35 files) | `google-genai` client + `types`, `vertexai` types, `google.cloud` (firestore/bigquery/storage/vision/videointelligence/texttospeech), `googleapiclient` (Workspace/Docs/YouTube), `firebase_admin` |
| Root (`kaedra_local.py`, `orchestrator.py`, `server.py`) | Vertex Reasoning Engine (`reasoningEngines/…`, project `69017097813`), `vertexai.init` |
| `legacy/` (7 files) | `genai.Client` (API key + Vertex), Gemini Live, `types.Tool(google_search=…)` |
| `tools/` (~25 files) | Reasoning Engine deploy/register, Google OAuth (`google_auth.py`), YouTube Data API, Maps grounding, URL context, Gemini verification |
| `tests/` (~13 files) | Google SDK verification, Vertex memory-bank tests, live Gemini latency/dual-brain tests |
| `requirements.txt` / `pyproject.toml` | 11 google-*/firebase-admin lines |
| `kaedra_mobile/pubspec.yaml` | `google_fonts` (Flutter font package, **not** a Google call, left as is) |

Final grep after migration (`from google|import google|from vertexai|
import vertexai|genai.Client|googleapis.com`, all `.py`, excluding
`.venv`/`.git`): **empty** except 3 explanatory comments inside the new
native modules themselves (`muse_native.py` ×2, `muse_tools.py` ×1).
No Google endpoint is called by any Kaedra code.

## 2. The adapter: one file every call site goes through

**`kaedra/core/muse_native.py`** (new, verified working)

- `get_muse_client()`, shared client, never `None`, needs no credentials.
- `MuseNativeClient`, mirrors the `google-genai` client shape the repo
  was written against, so call sites change import + constructor only:
  - `client.models.generate_content(model, contents, config)` → response
    with `.text`, `.candidates[0].content.parts` (`.text`, `.thought`),
    `.usage_metadata`
  - `client.aio.models.generate_content(...)` (async) and
    `client.aio.models.generate_content_stream(...)` (async generator)
  - `client.models.embed_content(model, contents, config)` →
    `.embeddings[0].values` (768d)
  - `client.models.generate_images(...)` / `generate_videos(...)` raise
    `MuseNativeUnavailable`, never faked
  - `client.aio.live.music` raises `MuseNativeUnavailable` (Lyria)
- `types` namespace, local `Part` (with `from_text`/`from_bytes`),
  `Content`, `GenerateContentConfig`, `ThinkingConfig`,
  `GenerateContentResponse`, `Tool`, `GoogleSearch` (inert stub),
  voice/speech config stubs, image/video config stubs, `guess_type`.
- `map_model(old_id)`, every legacy Gemini/Veo/Imagen/MaaS id maps to the
  native chat model; embedding ids map to `nomic-embed-text`.
- `health_check()`, probes Ollama `/api/tags`, reports chat/embed model
  presence.
- `get_gemini_client` is kept as an alias of `get_muse_client` for any
  missed call site. `Client = MuseNativeClient` likewise.

**`kaedra/core/config.py`**, MODELS registry rewritten to Muse Native
(`flash`/`pro`/`spark`/`muse-native` → `muse-native/gemma3:1b`; all legacy
Gemini/MaaS ids kept as aliases resolving to the same engine; embedding →
`muse-native/nomic-embed-text`). `MODEL_COSTS` all `0.0` (free lane).
`PROJECT_ID` → `muse-native`, `LOCATION` → `local`,
`AGENT_RESOURCE_NAME` → `muse-native://kaedra/shadow-tactician`
(was `projects/69017097813/.../reasoningEngines/5808320806819725312`).

**`kaedra/services/prompt.py`**, rewritten on the native client. Same
public API (`generate`, `generate_async`, `generate_async_stream`,
`embed`, `embed_async`, `embed_batch_async` → `PromptResult`).
Smart Router (flash/pro escalation) kept, labels preserved, one engine
underneath. Google Search grounding removed (`grounded` is now always
`False` unless a caller supplies grounded context).

## 3. What was replaced with what

| Old (Google) | New (Muse Native) | Where |
|---|---|---|
| `genai.Client(vertexai=…, project=…)` everywhere | `get_muse_client()` | `agents/kaedra.py`, `story/engine.py`, `story/chain.py`, `story/components/*`, `story/worldforge.py`, `skills/worldbuilder.py`, `services/prompt.py`, `services/audio.py`, `services/visual.py`, `services/tts.py`, `services/cache_manager.py`, `ingestion.py`, `core/engine.py` |
| `google.genai.types` | `kaedra.core.muse_native.types` | same files + `core/isolation.py` |
| Gemini chat/generate/cowrite | Ollama `gemma3:1b` via `muse_native` | `services/prompt.py`, `agents/kaedra.py`, `story/*` |
| Gemini embeddings (`text-embedding-004`, 3072d) | Ollama `nomic-embed-text` (768d) | `services/prompt.py` |
| Vertex Memory Bank / BigQuery memory | Local JSON store (`MEMORY_DIR/memories.json`, keyword recall) | `services/memory.py`, `core/memory_topics.py`, `services/bigquery_memory.py` (shim) |
| Firestore (`firebase_admin`, `gc_firestore.Client`) | `kaedra/core/local_store.py`, in-memory Firestore-compatible store (`collection/document/set/get/update/delete/stream/add/order_by/list_documents`) | `api/main.py` (`_ensure_firebase` now inits the local store; name kept for call compat) |
| Google Cloud Storage | Local filesystem under `KAEDRA_HOME/storage/<bucket>/`, `local://` URIs, same function names | `services/storage_utils.py` |
| Google Workspace (Gmail/Calendar/Tasks/YouTube via `googleapiclient` + token file) | Muse connectors via `/opt/hatch/bin/hatch_gws_cli` (Gmail `+triage`, Calendar `+agenda`); no token file, no credentials in repo | `services/google_workspace.py` (`MuseWorkspaceService`, alias `GoogleWorkspaceService` kept) |
| Google Docs/Drive export (`googleapiclient`, OAuth) | Local Markdown export under `KAEDRA_HOME/veil-verse/`; `create_screenplay_doc` returns a `file://` URL | `story/docs_export.py` |
| Google Custom Search / News / Trends RSS / YouTube Data API (`core/google_tools.py`, file deleted) | `kaedra/core/muse_tools.py`, web search via DuckDuckGo HTML (no key; note: `lite.duckduckgo.com` times out through this box's egress proxy, the HTML endpoint is used), news via the same search; YouTube + Trends return clear "unavailable natively" errors | `core/muse_tools.py`, `api/main.py` (`/search`), `core/tools.py`, `services/research.py` |
| Vertex AI init / Reasoning Engine (`kaedra_local.py`, `orchestrator.py`) | `PromptService.generate()` / `get_muse_client()`; status key `vertex_ai_connected` → `muse_native_connected` | root `kaedra_local.py`, `orchestrator.py` |
| Gemini Live API (`legacy/listen_and_speak_live.py`) | Explicit `MuseNativeUnavailable`; turn-based `listen_and_speak.py` is the alternative | `legacy/` |
| Cloud context caching (Vertex cached content) | `get_or_create_cache()` / `update_cache()` return `None`; callers inject the Bible directly (a fake cache name would have silently dropped it) | `services/cache_manager.py`, `story/context.py` |
| `requirements.txt` / `pyproject.toml` | All 11 google-*/firebase-admin lines removed | packaging |
| `cloudbuild.yaml` / `Dockerfile` | Plain local `docker build`; Cloud Run refs removed; `ENV PORT 8080`, Ollama note | deploy |
| Google deploy/verify/auth scripts | Retired as stubs that print where to go instead and exit 0 (no Google imports) | `tools/google_auth.py`, `tools/deploy_reasoning_engine.py`, `tools/deploy_minimal.py`, `tools/register_engine*.py`, `tools/register_function.py`, `tools/test_google_apis.py`, `tools/verify_gemini_vertex.py`, `tools/test_maps_grounding.py`, `tools/test_url_context.py`, `tools/list_verify_models.py`, `scripts/deploy*.bat` |
| `tools/list_models.py`, `tools/verify_deployment.py` | Rewritten: native `health_check()` + MODELS; deployment check GETs `:8080/health` + `/v1/models` | `tools/` |

## 4. No native equivalent: stated plainly, never faked

| Capability | Status |
|---|---|
| Image generation (Imagen) | **None.** `generate_images` raises `MuseNativeUnavailable`; `POST /generate-image` → HTTP 501 with that message. Muse Image exists as a service but is not callable from this server. |
| Video generation (Veo) | **None.** `generate_videos` raises; `POST /generate/video` → 501. |
| Music generation (Lyria live) | **None.** `client.aio.live.music` raises. |
| Gemini TTS / voice `Kore` | **None as a Gemini voice.** See §6, voice is now Muse Voice (§6). `TTSService.speak()` no-ops; `_speak_gemini` raises. Local Chatterbox TTS exists in-repo (`services/tts_chatterbox.py`) but `chatterbox`/`torch` are **not installed** in `.venv`. |
| Cloud STT / Gemini audio understanding | **None.** Audio parts become a placeholder note in the text engine; `audio.py` cloud STT returns an error string. Local Whisper STT untouched. |
| Image understanding / vision classification | **None** (text-only engine). `sort_shadow_assets.py` refuses rather than guessing. PDF bytes can't be read by the engine (`ingest_film_theory.py`, `ingest_jahn.py` warn and analyse from the prompt only). |
| Google Search grounding | **None as grounding.** Replaced by DuckDuckGo web search as a *tool* (`/search`), not model grounding; `grounded` is `False`. |
| Vertex Memory Bank / BigQuery / Firestore | Replaced locally (see §3). |
| Google Docs export, YouTube Data API, Maps grounding, URL context tool | **None.** Explicit unavailable paths. |
| Context caching (Vertex cached content) | **None.** Returns `None`; full context injected instead. |
| Muse Spark 1.3 as a callable server-side model | **None on this box**, see §0. The local Ollama engine is the live model; Spark powers the Muse agent runtime, not this server process. |

## 5. Verified run status (all 2026-12-06/07, this box)

Server: **http://127.0.0.1:8080** (uvicorn, restart with
`bash ~/workspace/Kaedra/start-server.sh`, it now also starts Ollama
first if it isn't running). Ollama: `http://127.0.0.1:11434`
(`gemma3:1b` + `nomic-embed-text:latest` present).

| Check | Result |
|---|---|
| `GET /health` | 200 `{"status":"ok","service":"kaedra-shadow-tactician","version":"0.0.9","grounding_enabled":false,"provider":"muse-native"}` |
| `GET /v1/models` | 200, 6 Muse Native models (`muse-native/gemma3:1b`, `muse-native`, `spark`, `flash`, `pro`, `muse-native/nomic-embed-text`) |
| `GET /.well-known/agent.json` | 200, A2A card, capabilities now `muse-native-reasoning`, `visual-generation-unavailable` |
| `POST /v1/chat` "Say hello…" | 200, real model answer: *"Aight, check. You want a quick hello, ya? I be Kaedra…"*, `muse-native/gemma3:1b`, ~43 s (CPU 1B model, first load) |
| `POST /v1/chat` "What is 3+4?" | 200, *"Three plus four, it be **seven**."*, ~43 s |
| `POST /v1/chat` "What is 12 plus 7?" (re-verified 2026-12-06 23:47 EST) | 200, *"Aight, lemme break it down for ya. 12 plus 7, that's 19."*, `muse-native/gemma3:1b`, ~51 s |
| `POST /v1/chat/completions` (OpenAI-compatible) | 200, *"Yo, check it?"*, `muse-native/gemma3:1b` |
| `POST /v1/embeddings` | 200, real 768d vector |
| `POST /v1/generate` | via PromptService (verified directly: `"4"` for 2+2, 1.1 s after warm) |
| `POST /generate-image` | 501, honest "no Muse Native equivalent" message |
| `POST /search` | 200, real DuckDuckGo results |
| StoryEngine init | Initializes in ~213 ms (lazy mode), previously failed on the google-genai proxy-parse bug |
| `tools/verify_deployment.py` | SUCCESS (`/health` 200, `/v1/models` 200) |
| `tests/verify_sdk.py`, `tests/test_signature_types.py`, `tests/repro_video_service.py`, `tools/verify_cache.py` | Pass (native types + honest unavailability assertions) |
| `tests/test_kaedra_local.py` | Pass, real native generation, `muse-native/gemma3:1b`, ~9 s |
| `PromptService.generate_async` (direct) | Real answers; `embed` 768d |
| `py_compile` | All touched `.py` files clean (live package + sweep, ~155 files) |

Known non-Google gaps found during the work (pre-existing, not caused
by this migration): `kaedra/core/engine.py` (voice engine) can't import
until `sounddevice` is installed (fixed `numpy` only, `numpy-2.5.5`
added to `.venv`); the full 25-step `tests/smoke_test.py` was not run
end to end (each step is a ~10–40 s CPU model call). `kaedra` is not
installed in the venv; it resolves from the repo root on `sys.path`.

## 6. Voice: Gemini Voice design, reversed natively for Muse

Dave pasted Google's Gemini Voice design doc (voices.create
`POST /v1beta/voices`, prompted voices, `store=True`, `voice_…` IDs,
`sample_audio` preview, synthesize via the Interactions API with
`gemini-3.8-flash-tts`, list/get/delete, 200 voices per project,
1-year TTL, prompting best practices). **None of it was implemented
with Gemini / google-genai.** It was reversed natively, design in
`kaedra/core/muse_voice.py`, persona record in `kaedra/voices/kaedra.json`.

### 6.1 What exists natively on this box (plainly)

- **There is NO prompted-voice creation API here.** Nothing on this box
  can take a natural-language description and mint a new voice the way
  Gemini's `voices.create` does. The only voice synthesis available is
  **Muse Voice: `/opt/hatch/bin/tts speak`** (see the `spoken-audio`
  skill), which speaks from a fixed catalog of **1,313 system voices**
  (`/opt/muse/assets/voice-selector/voice_source.json`, each with
  `id`, `name`, `gender`, `accent`, `tone`, `description`,
  `long_description`) plus saved designed voices in `~/user/voices.json`
  (**none saved for this user**, that file does not exist).
- The user's current speaking voice is **"Tactful Blanket"**
  (`avocado_v2:vd3_qvd_03766`); the previous one was "Calming Shawl"
  (`avocado_v2:vd3_qvd_04433`). There is no voice-design creation
  tool or skill on this box (checked `muse.skill_search`).
- So a Muse Native "voice persona" is a **stored spec** (description +
  the closest catalog voice id + speed) plus a style layer, the
  persona is persistent and reusable by id; the voice itself is a
  catalog voice *chosen to match* the description, not generated
  from it. That is the one honest difference from Gemini, and it is
  stated in the code, not hidden.

### 6.2 Mapping: Gemini Voice design → Muse Native

| Gemini Voice design | Muse Native equivalent | Fit |
|---|---|---|
| `voices.create` with a natural-language description | `VoiceStore.create(VoicePersona)`, stores description + chosen catalog voice; `match_catalog_voice()` ranks the 1,313 catalog voices against the description (pitch, pace, timbre, tone) | **Partial.** Same shape (description in, reusable id out), different mechanism: matching, not generation. No new voice is minted. |
| Prompted voice: permanent traits from the description | Permanent traits live in the persona `description` | **1:1** |
| `store=True`, stored `voice_…` id, reusable across sessions | Persona stored in `KAEDRA_HOME/voices/voices.json` under `muse-voice-<name>`; `get/list/delete` mirror the Gemini CRUD | **1:1** (better in one way, see below) |
| 200 voices per project, 1-year TTL | **No cap, no TTL.** Personas persist until deleted. The TTL was a Gemini quota rule, not a voice property. | **Differs** (in Kaedra's favour) |
| `sample_audio` preview on create | `audition()` renders the same line in each candidate voice to mp3 for side-by-side listening | **1:1** in purpose; audition is explicit and stored |
| Synthesize via Interactions API, `gemini-3.8-flash-tts` | `synthesize()` via Muse Voice (`/opt/hatch/bin/tts speak`, `--voice <catalog id>`, `--speed 50–200`, `--language`) | **1:1** in shape; different engine |
| Situational style steering separate from permanent traits | `style` parameter on `synthesize()`, per-render direction only, never written into the persona | **1:1** (same separation as the Gemini doc) |
| Prompting best practices (describe the voice, not the words) | Same rule enforced by the module docstring + `KAEDRA_VOICE_DESCRIPTION` (traits only, no script lines) | **1:1** |
| Voice `Kore` (Gemini prebuilt voice) | **No equivalent.** No `Kore` in the Muse catalog (searched). Closest catalog voices below. | **Differs** |
| Per-voice speed / pace control | `--speed` per persona (and per render) | **1:1** |

### 6.3 Kaedra's own voice spec

From Dave's voice call 2026-12-06, plus the NouGen News desk style-lock:

> **Mid-pitched, gentle, smooth, soft, faster pace. Sounds like a Black
> girl, seductive and sultry, low, soothing, breathy. Courageous and in
> charge of her body. NouGen News desk second chair: 149.2 wpm
> style-lock floor; voice Kore on the old Gemini desk (no Muse
> equivalent of Kore).**

Stored as persona `muse-voice-kaedra` in the voice store
(`KAEDRA_HOME/voices/voices.json`) and as `kaedra/voices/kaedra.json`.
Catalog matches, ranked by `match_catalog_voice()` against that
description, auditioned, not assumed:

| # | Catalog voice | Why it matches |
|---|---|---|
| 1 | **Tactful Blanket** `avocado_v2:vd3_qvd_03766`, speed 110 | **Current speaking voice, and the closest match.** Mid-pitched middle-aged female, gentle, smooth timbre, *very fast hurried pace*, soft delivery, American. Matches mid-pitched + gentle + smooth + soft + faster pace almost exactly. |
| 2 | **Calming Shawl** `avocado_v2:vd3_qvd_04433`, speed 120 | Previous speaking voice. Low-pitched, soothing, soft breathy timbre, slow pace, the *low soothing breathy* side of the spec; speed lifted to 120 so it does not drag. |
| 3 | **Moody Archway** `avocado_v2:qvd_03476`, speed 110 | Mid-pitched adult female, softly expressive, smooth soft timbre, the sultry side; speed lifted. |
| 4 | **Outgoing Postcard** `avocado_v2:vd3_qvd_04055`, speed 105 | Medium-pitched young female, soft breathy timbre, moderate pace, calm gentle delivery, American. |

Audition renders (same line, her welcome script, *"Hi, I'm Kaedra.
Welcome to Hotel Visions, and welcome to NouGen AI."*), all verified
valid MP3 (24 kHz mono):

- `kaedra/voices/auditions/muse-voice-kaedra-vd3_qvd_03766.mp3` (Tactful Blanket, 83 KB)
- `kaedra/voices/auditions/muse-voice-kaedra-vd3_qvd_04433.mp3` (Calming Shawl, 98 KB)
- `kaedra/voices/auditions/muse-voice-kaedra-qvd_03476.mp3` (Moody Archway, 105 KB)
- `kaedra/voices/auditions/muse-voice-kaedra-vd3_qvd_04055.mp3` (Outgoing Postcard, 104 KB)

**Needs Dave:** listen to the four auditions and pick the voice (or
keep Tactful Blanket, which is already the speaking voice and the
closest match). The persona's `catalog_voice_id` follows his pick,
one-line change in `kaedra/voices/kaedra.json`.

Note on the 149.2 wpm floor: it is a *news-desk style lock* (words per
minute on the read), not a TTS speed setting. Muse Voice takes
`--speed` (50–200), not wpm. The persona speed (110) is set to keep the
read brisk; the wpm floor itself is enforced by the news desk's script
pacing, not by this module.

### 6.4 Voice remixing: Gemini remixing, reversed natively for Muse

Dave's second voice doc: Gemini Voice remixing (`POST /v1beta/voices`,
type `prompted`, `prompted.base_voice` + `prompted.input` relative
edits, new independent stored `voice_…` ID, never mutates the base,
chainable remixes, list/get/delete with `base_voice` + `input`
lineage, 200 voices per project, 1-year TTL from last use, Paid Tier
1+ required). **None of it was implemented with Gemini.** It was
reversed natively, `remix_voice()`, `get_lineage()`, `remixes_of()`
in `kaedra/core/muse_voice.py`.

| Gemini remixing | Muse Native equivalent | Fit |
|---|---|---|
| `POST /v1beta/voices`, type prompted, `base_voice` + `input` | `remix_voice(store, base_voice_id, edits)`, the relative edits are appended to the base description and the catalog is re-ranked against the edited description | **Partial.** Same shape (base + relative edits in, new reusable id out), different mechanism: re-matching, not morphing |
| Relative edits, one or two traits per step | Same rule, by call convention, `KAEDRA_REMIX_STEPS` is one or two traits per step; each step auditions before the next is chained | **1:1** |
| New independent stored `voice_…` ID, **never mutates the base** | New `muse-voice-…` id via `store.create()`; the base persona is untouched, asserted by the remix run (base dict before == after) | **1:1** |
| Chainable remixes | A remix id is a valid base for the next `remix_voice()` call; `remix_step` counts depth, `remix_chain` lists ancestors base-first | **1:1** |
| Audition/preview before chaining the next edit | `audition()` renders the preview at each step, same welcome line, top-3 candidates, stored as `sample_audio` | **1:1** |
| list/get/delete with `base_voice` + `input` lineage | `get`/`list` return `base_voice_id`, `remix_input`, `remix_chain`, `remix_step` on every persona; `get_lineage()` returns the chain base-first, `remixes_of()` lists a base's direct remixes; `delete` removes a remix without touching its base | **1:1** |
| 200 voices per project | **No cap** | **Differs** (in Kaedra's favour) |
| 1-year TTL from last use | **No TTL.** Personas persist until deleted | **Differs** |
| Paid Tier 1+ required | **No tier, no spend**, Muse Voice on this box | **Differs** |
| Parametric voice morphing (same voice, shifted pitch/timbre) | **None.** "Slightly lower in pitch" is expressed by matching a lower-pitched catalog voice; "faster pace" by `--speed` (1–200; pitch is not a `tts` knob). A remix can match the same catalog voice as its base, still a real remix (new id, new description, new speed), but its audible difference is pace, not timbre | **Differs**, the one honest gap |

#### Kaedra's proposed remix (recorded, not activated)

- **Conceptual base: Kore**, her NouGen News desk voice on the old
  Gemini desk. **Native base: `muse-voice-kaedra`** (Tactful Blanket,
  the current speaking voice), Kore has no Muse catalog equivalent,
  so the native chain is rooted at the persona that stands in for
  Kore. Recorded as `conceptual_base` / `native_base` on the remix
  persona.
- **Direction from Dave: calmer, softer, slightly lower in pitch,
  faster pace, keeping her identity** (same name, same welcome line).
- **Step 1**, `muse-voice-kaedra` → `muse-voice-kaedra-remix-1`,
  edits *"calmer, softer"*, speed kept at 110. Matcher picked
  **Calming Shawl** (score 17), low-pitched, soothing, soft breathy,
  calm, ahead of Outgoing Postcard (15) and Tactful Blanket (14).
- **Step 2**, `muse-voice-kaedra-remix-1` →
  `muse-voice-kaedra-remix-2`, edits *"slightly lower in pitch,
  faster pace"*, speed 110 → 120. Matcher picked **Calming Shawl
  again** (score 20, the relative-pitch rule in
  `match_catalog_voice()` credits "lower in pitch" against
  "low-pitched" catalog wording). Same catalog voice as step 1, so
  step 2's audible difference is **pace, not timbre**: the pitch half
  of the edit is carried by the low-pitched voice chosen in step 1,
  the pace half by the speed bump to 120.
- **Result: the proposed remix is Calming Shawl at speed 120**, her
  previous speaking voice, sped up. Lineage verified:
  `muse-voice-kaedra` (step 0) → `muse-voice-kaedra-remix-1`
  (step 1, "calmer, softer") → `muse-voice-kaedra-remix-2`
  (step 2, "slightly lower in pitch, faster pace").
- **Files:** `kaedra/voices/kaedra-remix.json` (final persona with
  lineage, marked PROPOSED); the store
  (`KAEDRA_HOME/voices/voices.json`) holds all three personas; 6 new
  audition renders in `kaedra/voices/auditions/`, remix-1 and
  remix-2 × Calming Shawl / Outgoing Postcard / Tactful Blanket, same
  welcome line, all verified valid MP3.
- **Status: PROPOSED.** The active speaking voice is still Tactful
  Blanket (`~/user/voice.json` untouched) and the base persona is
  unchanged. **Needs Dave:** listen to the remix-2 preview (and the
  step-1 preview) and pick, adopt remix-2, adopt remix-1, keep
  Tactful Blanket, or chain a third edit.

## 7. Files changed

- **96 tracked files changed** (+2,542 / −4,642) across `kaedra/`,
  root, `legacy/`, `tools/`, `tests/`, `scripts/`, packaging and deploy
  files. Full per-file notes: `/tmp/muse-native-child-notes.md`
  (live package) and `/tmp/muse-native-sweep-notes.md` (everything
  outside `kaedra/`).
- **New files:** `kaedra/core/muse_native.py` (the adapter),
  `kaedra/core/muse_tools.py` (native web tools),
  `kaedra/core/muse_voice.py` (voice personas + audition + remix:
  `remix_voice()`, `get_lineage()`, `remixes_of()`,
  `KAEDRA_REMIX_STEPS`),
  `kaedra/core/local_store.py` (Firestore-compatible local store),
  `kaedra/voices/kaedra.json` + `kaedra/voices/kaedra-remix.json` +
  `kaedra/voices/auditions/*.mp3` (4 original auditions + 6 remix
  auditions).
- **Deleted:** `kaedra/core/google_tools.py` (replaced by `muse_tools.py`).
- **Updated:** `start-server.sh` (starts Ollama first if needed; stale
  google-genai proxy note removed).
- Google SDKs are **still installed** in `.venv` site-packages, unused
  by any Kaedra code now. Not uninstalled (out of scope; Dave may use
  them elsewhere). `diagnose_imports.py` reports this as INFO.

## 8. What still needs Dave

1. **Pick Kaedra's voice** from the four auditions (§6.3), or confirm
   Tactful Blanket stays, **and/or pick the proposed remix** (§6.4):
   listen to the remix-2 preview (Calming Shawl, speed 120) and the
   step-1 preview (Calming Shawl, speed 110) and say adopt remix-2,
   adopt remix-1, keep Tactful Blanket, or chain a third edit.
   Nothing changes in `~/user/voice.json` until he picks.
2. **Nothing GCP-related.** No credentials are needed any more, that
   was the point. Do not re-add a service account or Vertex project.
3. **If PDF ingestion matters:** `ingest_film_theory.py` /
   `ingest_jahn.py` can no longer read PDF bytes (native text engine);
   a local PDF-text extractor would need wiring in.
4. **If image sorting matters:** `sort_shadow_assets.py` cannot sort
   images any more (no vision); it refuses rather than guessing.
5. **If image/video generation matters:** there is no native equivalent
   on this box. Muse Image exists as a service but is not callable from
   this server, that would need a Muse Image connector/endpoint.
6. **If a real Muse Spark endpoint appears:** one-file swap in
   `kaedra/core/muse_native.py` (§0).
7. **Pre-existing, unrelated:** `sounddevice` missing for the voice
   engine (`kaedra/core/engine.py`); full 25-step smoke test not run
   end to end (slow CPU model calls).

## 9. Style rule (Dave, 2026-12-06)

Em dashes are banned. No em dashes in this doc, in Kaedra's outputs,
or in any new text written for her. Use commas, periods, or
parentheses instead. This doc was scrubbed to comply (106 em dashes
removed across this file, the native modules, the voice persona JSONs,
and the voice store), and the voice spec description now reads
"Sounds like a Black girl, seductive and sultry, low, soothing,
breathy."
