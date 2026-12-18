# NIM lanes

Six MCP servers in `~/workspace/nim-lanes/`, stdio JSON-RPC, shared base
`nim_mcp.py`. Auth uses the stored `custom.nvidia-nim` key through the
surrogate exchange. No key is in any file. Free tier: up to 40 requests
per minute for most models, no per-token billing. Routers fall through
to the next model on 404, 410 or 429 and say which model answered.

MCP configs are in `mcp-configs/`, one per lane plus `all.json`. They
use `python3` with the absolute server path. No API key in the configs.

## Lanes

- **Kimi** (`kimi_lane.py`): `moonshotai/kimi-k3.1-pro` only. Tools
  `kimi_chat` and `kimi_describe_image`. 1M context, thinking and
  vision. Thinking models spend tokens reasoning, so use generous
  `max_tokens`, 1024 by default. At 64 tokens the model answers with
  empty visible text.
- **Nemo** (`nemo_router.py`): smart router, tool `nemo`. Fast uses
  `nemotron-3.5-lightning-30b-a3b`, balanced uses
  `nemotron-3-nano-omni-30b-a3b-reasoning`, deep uses
  `nemotron-3-ultra-550b-a55b`, each with a fallback. Auto picks by
  prompt length and hard words.
- **Vision** (`vision_router.py`): smart router, tool
  `describe_image`. Auto is Kimi then Super VL 120B, detailed is
  Super VL then Kimi, quick is Kimi directly. Gemma 3 12B was the
  quick first choice but returns HTTP 404 for this account, same as
  Gemma 3 4B, so it was removed.
- **Code** (`code_lane.py`): tools `code_complete` and `code_review`.
  Both lead with `poolside/laguna-xs-2.1`, then `z-ai/glm-5.3-flash`.
  StarCoder2 15B was the first choice but returns HTTP 404 for this
  account, so it was removed.
- **Guard** (`guard_lane.py`): tools `safety_check` and `topic_check`.
  Safety tries `llama-3.1-nemotron-safety-guard-8b-v3` then
  `nemotron-3.5-content-safety`. Topic uses
  `llama-3.1-nemoguard-8b-topic-control`. The lane reports the model
  verdict only, it does not block anything by itself.
- **Odds** (`odds_lane.py`): tools `translate` (Riva Translate 4B)
  and `embed_text` (Nemotron Embed 1B, then Arctic Embed, then NV
  EmbedQA, via `/v1/embeddings` with `input_type` query, which the
  asymmetric models require). `pii_scan` was removed Dec 7 2026:
  Gliner2 PII is an extraction model, not a chat model, and the chat
  call returns HTTP 422.

## Test results (Dec 7 2026, `mcp_test.py`, two runs)

Test harness bug found and fixed during the runs: the harness waited
for a reply to `notifications/initialized`, which never gets one, and
deadlocked for 31 minutes. Fixed, and `recv` now has a 180 second
timeout.

Passing, verified live:
- Nemo fast, balanced, deep: 6 of 6 across both runs, correct models
  each time, real answers.
- Code complete and review: pass in both runs, via Laguna fallback.
- Translate: pass in both runs, real French back.
- Embeddings: pass after the `input_type` fix, Nemotron Embed 1B,
  2048 dimensions.
- Kimi image description: pass in run 2 with a real description.
- Vision auto: pass in run 2 with a real description via Super VL.

Flaky, works when the free tier router is not full (HTTP 503, queue
max wait 15 seconds reached):
- Kimi chat: empty text at 64 tokens in run 1, 503 in run 2.
- Vision quick: 503 in both runs, Kimi overloaded.
- Kimi image description: 503 in run 1, pass in run 2.

Failing, not transient:
- Guard safety check: Nemotron content safety 404 for this account,
  Llama safety guard times out at 120 seconds. Both models down for
  this account right now.
- Guard topic check: HTTP 500 TensorRT-LLM CUDA error, three times
  across two runs. The model is broken server-side right now.
- Gemma 3 4B and 12B: HTTP 404 for this account, both probed
  directly. There is no Gemma 4 in the NIM catalog, the 32 models
  list has only Gemma 3 4B and 12B.
- StarCoder2 15B: HTTP 404 for this account, probed directly.
- Nemotron Nano 9B v2: HTTP 410, end of life 2026-08-26.

## Untested

- Video models `cosmos-reason2-8b` and `ai-synthetic-video-detector`
  are not wired as tools, they need video input and a different call
  shape.
- Guard lane tools have never returned a successful verdict for this
  account. Retest them after NVIDIA opens the models or fixes the
  server-side error, do not assume they work.
- Kimi and vision calls under load: retry later rather than treating
  a 503 as a dead model.
