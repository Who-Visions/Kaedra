# Clock Tower Loop: Shards-lite log schema v1

Owner: Lane A (cloud leg). Lane B reads this file and writes edit/authorize records in this shape.
Writers: `lane-a/src/log.js` (Worker, canonical store in D1) and `lane-a/py/shards_lite_log.py` (Phoebus/Blade client + verifier). Both produce byte-identical hashes; a test proves it.

## Rules

1. Append-only. The D1 table has triggers that abort any UPDATE or DELETE. A correction is a new entry, never an edit.
2. Never invent a value. If the source did not give a field, its value is the string `"unknown"`. Never `null`, never a guess.
3. The Worker assigns `seq`, `prev`, `ts` and `entry_hash`. Clients send the hop body only.
4. `actor` comes from the token that made the request, never from the request body.
5. Numbers are integers only (bytes, cents, seq). Anything fractional (exposure +0.3, GPS) goes in as a string exactly as the source wrote it.

## Entry

| field | type | set by | meaning |
|---|---|---|---|
| `v` | int | Worker | schema version, `1` |
| `chain` | string | Worker | `session/<session>`; one hash chain per client session |
| `seq` | int | Worker | 1, 2, 3 ... within the chain |
| `prev` | hex | Worker | `entry_hash` of seq-1, or `"genesis"` for seq 1 |
| `ts` | string | Worker | append time, ISO 8601 UTC with ms (`2026-12-03T14:05:09.123Z`) |
| `at` | string | client | when the hop happened per the actor's clock (ISO 8601), or `"unknown"` |
| `hop` | enum | client | see hop types |
| `session` | string | client | `^[A-Za-z0-9._-]{1,64}$` |
| `actor` | object | Worker | `{ "kind": "device"\|"machine"\|"person"\|"client"\|"service", "id": "<name>" }` |
| `object` | object | client | `{ "key": "<r2 key>", "sha256": "<64 hex>", "bytes": <int> \| "unknown" }`; the file this hop is about |
| `data` | object | client | hop-specific, below; any field may be `"unknown"` |
| `entry_hash` | hex | Worker | `sha256(canonical(entry without entry_hash))` |

Canonical JSON: keys sorted (keep keys ASCII so JS and Python order agree) at every level, no whitespace, strings escaped as `JSON.stringify` does (same as Python `json.dumps(..., sort_keys=True, separators=(",", ":"), ensure_ascii=False)`), integers only, UTF-8 bytes hashed.

## Hop types

| hop | written by | `data` fields |
|---|---|---|
| `transfer` | phone (Stage 2) | `source` (`"r6-wifi"`, `"r6-bluetooth"`, `"card-reader"`, `"cable"` or `"unknown"`), `exif` (object, values copied as strings from EXIF: `camera`, `serial`, `taken_at`; missing tags `"unknown"`) |
| `upload` | Worker, after it re-hashed the stored object | `upload_id`, `parts` (int), `verified_sha256` (equals `object.sha256`) |
| `fail` | Worker or machine | `stage`, `reason` (`"sha256_mismatch"` etc.), `expected`, `got` |
| `pull` | Worker, when it issues a presigned GET | `expires_s` (int) |
| `edit` | Phoebus/Blade (Lane B) | `source_sha256` (the capture hash this draft came from), `profile` (`"v1"` ...), `tool` (`"lightroom-api"` ...), `generative` (`"no"` / `"yes"`), `adjustments` (object, values as strings), `api_job` (id from the API response or `"unknown"`) |
| `authorize` | Worker on Dave's token | `decision` `"approve"`, `source_sha256`, `note` |
| `reject` | Worker on Dave's token | `decision` `"reject"`, `note` |
| `publish` | Worker on Dave's token | `gallery_id`, `preview_key`, `preview_sha256`, `item` (int, position in gallery) |
| `pay` | Worker on a verified Stripe webhook | `gallery_id`, `checkout_id`, `amount_cents` (int), `currency`, `mode` (`"test"`), `items` (list of `{key, sha256}` bought). Its `object` is `{key: "gallery/<id>", sha256: sha256(canonical(items))}` |
| `deliver` | Worker when a paid download link is used | `gallery_id`, `grant` (first 12 hex of the grant hash), `reissue` (`"yes"`/`"no"`) |
| `archive` | Phoebus/Blade (`py/drive_archive.py`) after copying a verified object to Google Drive | `drive_file_id`, `drive_sha256` (Drive's own `sha256Checksum`, must equal `object.sha256`), `folder_id` |
| `revoke` | Lane B face lock | `what` (`"face-lock"`), `note` |

Lane B posts `edit` and `revoke` (and any later hop) with `POST /log` and its machine token. Body: `{ "hop", "session", "at", "object", "data" }`. Response: the full stored entry.

## Gates the Worker enforces from the log

- Presigned GET for a capture only after an `upload` entry with matching `verified_sha256`.
- `publish` only for an object whose latest `authorize`/`reject` entry is `authorize`.
- Download link only after a `pay` entry for that gallery. Re-delivery reads that `pay` entry; nothing is re-edited.

## Example (`transfer`, as stored)

```json
{"actor":{"id":"a17","kind":"device"},"at":"2026-12-06T21:58:02.000Z","chain":"session/ct-20261206-07","data":{"exif":{"camera":"Canon EOS R6","serial":"unknown","taken_at":"2026:12:06 16:57:41"},"source":"r6-wifi"},"entry_hash":"<64 hex>","hop":"transfer","object":{"bytes":25165824,"key":"raw/ct-20261206-07/IMG_0412.CR3","sha256":"<64 hex>"},"prev":"genesis","seq":1,"session":"ct-20261206-07","ts":"2026-12-06T21:58:03.412Z","v":1}
```
