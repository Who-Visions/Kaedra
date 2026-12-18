# Fashion Trends — expanding schema for the shards database

An ever-revolving wardrobe feed: viral fashion trends and garments, what is
hot and what is not, pulled from APIs already connected and ones Dave
connects later, stored in a versioned local SQLite + FTS5 store in the
NouGenShards style, with fleet MCP capture as the durable store.

## Layout

| File | What it is |
|---|---|
| `trends.py` | Ingestion service (stdlib only). Adapters, normalizer, scorer, store, CLI. |
| `trends.db` | Local store. Created by `trends.py init`. |
| `migrations/001_v1_initial.sql` | v1 schema: `trends` table, indexes, FTS5 + triggers, `schema_meta`. |
| `migrations/002_v2_add_signals.sql` | v2: additive `social_signals_json` + `confidence` columns. |
| `sources.json` | Source registry: every API adapter, auth route, rate limit, status. |
| `TRYON.md` | Body-template try-on design: bikini renders as the body any garment molds onto. |

## Schema (current version: 2)

One trend record per normalized garment key:

| Field | Meaning |
|---|---|
| `id` | Deterministic sha1 (first 16 hex) of `source\|garment\|silhouette\|color\|brand`. Same garment, same id, every run. |
| `schema_version` | Schema version that wrote the row. |
| `garment_type` | Required. Heuristic keyword extraction (see Limits). |
| `silhouette`, `color`, `fabric`, `brand_designer` | Best-effort labels, may be NULL. |
| `source`, `source_url`, `source_title` | Where it came from. |
| `first_seen`, `last_seen` | ISO dates. `last_seen` is the ingest date; `first_seen` is the earliest published date in the group. |
| `mention_count` | Source items grouped under this key, cumulative across runs. |
| `growth_pct` | Change in per-run count vs the previous run; NULL on first sighting. |
| `source_weight` | Registry weight per source (Exa 1.0, News 0.9, Noozra 0.7, GNews 0.8). |
| `hot_score`, `verdict` | Scored (below). `hot` / `warm` / `cool` / `not`. |
| `region`, `season` | Reserved, NULL for now. |
| `raw_json` | Source items, so every label is auditable. |
| `social_signals_json` (v2) | `{"last_run_count": n}` — powers `growth_pct`. Future social counts go here. |
| `confidence` (v2) | Reserved for a real classifier score. NULL until one exists. |

## Expansion rule (the point of the design)

Additive and versioned, never a redesign:

1. New fields are NULLABLE `ALTER TABLE ... ADD COLUMN` in a new
   `migrations/NNN_vN_description.sql` file. Never rename, never drop.
2. New sources are one entry in `sources.json` plus one adapter class in
   `trends.py`. The schema does not change.
3. The migrator (`Store.migrate()`) applies files in filename order inside
   one transaction each and records them in `schema_meta`; re-runs are no-ops.
4. Rows carry `schema_version`, so old rows stay readable forever.

## Hot / not scoring (deterministic)

```
recency  = 1.0 if last_seen <= 7d, 0.7 if <= 30d, 0.4 if <= 90d, else 0.15
mention  = min(1, log10(1 + mention_count) / 2)
growth   = clamp(growth_pct, 0, 200) / 200, or 0.3 neutral on first sighting
source   = source_weight (0..1)
hot_score = round(100 * (0.35*recency + 0.30*mention + 0.20*growth + 0.15*source), 1)
verdict   = hot >= 70, warm >= 50, cool >= 30, else not
```

Worked example (every first-sighting record on 2026-12-07):
`100 * (0.35*1.0 + 0.30*0.1505 + 0.20*0.3 + 0.15*1.0) = 60.5` → warm.
Differentiation emerges on repeat runs: mention counts grow, growth turns
real, and stale trends decay as `last_seen` ages. "What is not" is decay
plus the fading-trends query: a garment whose score falls under 30 is `not`.

## Sources (registry: `sources.json`)

| Source | Status | Notes |
|---|---|---|
| Exa | live | Verified 2026-12-07. 3 queries, 15 fetched, 13 stored. |
| NouGen News MCP (`news_search`) | live, weak for fashion | Verified 2026-12-07: `fashion` query returned 0 stories. Adapter works; the source has no fashion coverage. Recheck each run. |
| RapidAPI Real-Time News | blocked | Probe 2026-12-07 returned HTTP 403 "You are not subscribed to this API". Needs a Hub subscription first. |
| Noozra | slot (template) | Free RSS headlines, no auth. Not built yet. |
| GNews | slot (template) | Topic search. Needs a key from Dave via Secure Vault. |
| Fashion API4AI | live (enrichment) | Garment detection enriches records; never the sole source of a trend. |
| Try-On Diffusion | blocked (consumer) | Not a trend source. Consumes trend + body template. See TRYON.md. |

## How to run

```text
python3 trends.py init                                   # apply migrations
python3 trends.py ingest --source exa                    # default 3 queries
python3 trends.py ingest --source exa --query "leather jackets 2026"
python3 trends.py ingest-all                             # exa + nougen-news
python3 trends.py list --verdict hot --limit 20
python3 trends.py search "leather"
python3 trends.py stats
python3 trends.py show <trend-id>
python3 trends.py probe-rapidapi                         # proves the 403 block
```

Default queries: "viral fashion trends December 2026",
"trending fashion garments runway streetwear 2026",
"fashion trends fading out 2026 what is not hot".

## Live verification (2026-12-07, run 1)

- Exa: 15 results fetched, 13 normalized into trend records, 2 skipped
  (no garment keyword). 13 groups stored, all `warm` at 60.5 (first
  sighting, mention_count 1). FTS5 search verified: `leather` → 8 hits,
  `velvet` → 2 hits.
- NouGen News: `news_search "fashion"` returned 0 items. Adapter verified
  working; source has no fashion coverage.
- RapidAPI Real-Time News: probe returned HTTP 403, subscription missing.
  Adapter built, `fetch()` refuses until a probe returns 200.

## Adding a future API in five steps

1. Dave connects it (key via Secure Vault, or no-auth like Noozra) and the
   connector is registered.
2. Add one entry to `sources.json` (name, kind, auth, endpoints, rate
   limit, `source_weight`, status `live`).
3. Add one adapter class in `trends.py` with `fetch(query, num_results)`
   returning `[{title, text, url, published}]`, and register it in `ADAPTERS`.
4. Run one live fetch (`ingest --source <name> --query ...`) and confirm
   records land with `list` / `search`.
5. Record the verified date in the registry entry. Update the status table
   above.

No schema change is ever needed for a new source.

## Fleet shard

The design is captured as a shard locally and (when the MCP client works)
to the fleet vault, tags `fashion-trends`. Re-capture on schema version
bumps and on each new live source. The local DB is the working store; the
shard is the durable record.

## Limits (read before trusting a verdict)

- Extraction is keyword heuristic, not NLP. Labels can misattribute: e.g.
  one run-1 record reads `sneakers | emerald | low-rise` from a TikTok
  formats article that merely lists sneakers as a coverage area.
  `confidence` stays NULL until a real classifier scores records.
  Every record keeps `raw_json` so any label can be checked against its source.
- All run-1 verdicts are `warm` by construction (first sighting). Hot/not
  spread needs repeat ingestion over days.
- Region and season are reserved and unfilled; no geo/season signal exists
  in the current sources.
- Exa is paid per search; keep queries and result counts small.
