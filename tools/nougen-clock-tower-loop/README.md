# Clock Tower loop, Lane A: cloud leg and pay site

Spec stages 3, 6 and 7 (sections 3.1, 3.3, 3.4, 4; build-order proof 4). One Worker, no npm dependencies, runs on Workers or Pages.

| Piece | Where | What it does |
|---|---|---|
| Upload service | `src/index.js`, `src/s3.js` | Presigned PUT for the phone (single or multipart, resumable by part), re-hashes the stored bytes before anything is called complete, presigned GET for Phoebus/Blade only after a verified upload |
| Shards-lite log | `src/log.js`, `src/store.js`, `migrations/0001_init.sql`, `py/shards_lite_log.py` | Append-only hash chain per session in D1 (UPDATE/DELETE blocked by triggers). Schema: `log-schema.md` |
| Gallery + checkout | `src/index.js`, `src/pages.js`, `src/stripe.js` | Per-session gallery behind an unguessable link, watermarked previews only, Stripe Checkout (test by default, live on Dave's switch), download link only after the webhook (or Stripe itself) confirms payment, re-delivery from the log's pay entry |
| Phone upload page | `src/uploader.js` (`/up`) | Open on the A17: pick shots, each is hashed on the phone, its transfer logged, then uploaded through presigned URLs. JPEGs go first, lost parts retry, a dead zone just waits for signal, a reload resumes from the last finished part |
| Preview maker | `tools/make_preview.py` | Runs on Phoebus/Blade: 1024 px, tiled watermark, EXIF stripped |
| Drive archive | `py/drive_archive.py` | Dave, Dec 3: storage is R2 plus Drive. Phoebus/Blade copy every verified upload into a Drive folder (resumable), check Drive's own sha256Checksum against the capture hash, log `archive`; a mismatch is trashed and logged `fail`. Re-runs skip what's archived |

## Tests

    npm test        # node --test (9) + python unittest (8), ~1 s

Covers: SigV4 against AWS's published reference signature; a 3-part upload interrupted after 2 parts (complete refused, resume lists part 3, finish); hash substitution refused; corrupted bytes deleted and logged as `fail`; pull gated to machines and verified objects; floats refused in the log; no publish without Dave's authorize; prices unset means no checkout; forged webhooks refused, each mode refuses the other's keys and events; replayed webhook logs one pay; expired checkout issues nothing; download logged as `deliver`; re-delivery from the log; links expire; D1 refuses UPDATE/DELETE on the log; JS and Python produce identical hashes on a shared fixture; the Drive copy resumes by offset, skips archived files, and trashes a copy whose Drive hash doesn't match.

## API

Tokens are per actor and the log takes the actor from the token: `DEVICE_TOKEN_<NAME>` (phone), `MACHINE_TOKEN_<NAME>` (phoebus, blade), `ADMIN_TOKEN` (Dave).

| Route | Who | |
|---|---|---|
| `POST /v1/log` | device: `transfer`; machine: `edit`, `fail`, `revoke` | append a hop |
| `GET /v1/log/:session` | machine, Dave | full chain + verification |
| `POST /v1/uploads` | device, machine | `{session, kind: raw\|jpeg\|draft\|preview, filename, sha256, bytes}` returns presigned URL(s) |
| `GET /v1/uploads/:id` | same uploader | parts done, fresh URLs for missing parts |
| `POST /v1/uploads/:id/complete` | same uploader | completes, re-hashes, logs `upload` or `fail` |
| `POST /v1/pull` | machine | `{session, key}` presigned GET, logs `pull` |
| `POST /v1/admin/authorize` | Dave | `{session, key, decision: approve\|reject, note}` |
| `POST /v1/admin/publish` | Dave | `{session, client_ref, items: [{key, preview_key}]}` returns the gallery link |
| `POST /v1/admin/redeliver` | Dave | `{gallery_id}` fresh download link from the pay entry |
| `GET /v1/health` | machine, Dave | sit-day check: storage, log, payments mode, prices set |
| `GET /g/:id/:token` | client | gallery; `POST .../checkout` starts Stripe |
| `POST /stripe/webhook` | Stripe | signature checked, test mode only |

Resume granularity is one part (default 8 MiB, min 5 MiB), which is how S3/R2 multipart works; a stalled 25 MB RAW re-sends at most one part.

## Deploy

Storage runs through the Worker's own R2 binding (`BUCKET`), so there are no R2 API keys, no account id and no bucket CORS. Upload and download links are short-lived signed links back to this Worker (`/r2/o`), keyed off `ADMIN_TOKEN`. Without a `BUCKET` binding the Worker falls back to the S3-compatible API (`src/s3.js`, `r2-cors.json`), so S3 is still a one-endpoint swap.

Done from the cloud (Dec 4, Dave's word):
- R2 bucket `clock-tower-loop` (ENAM), bound as `BUCKET` in `wrangler.jsonc`.
- D1 `clock-tower-log` `1b106e94-17c1-47f5-8f7c-ad3ce68deffd`, migrations 0001 and 0002 applied and recorded in `d1_migrations`.
- `workers_dev` on, so the first deploy gets a free `*.workers.dev` address; links use the request's own address unless `PUBLIC_URL` is set.

Left for Dave (the cloud lane has no Cloudflare deploy credentials):
1. Workers Builds: Cloudflare dashboard, Workers & Pages, Create, Import a repository, pick `Who-Visions/nougen-clock-tower-loop`, branch `lane-a`. It reads `wrangler.jsonc` and deploys.
2. Secrets on that Worker (Settings, Variables and Secrets), values from Keymaker: `ADMIN_TOKEN`, `DEVICE_TOKEN_A17`, `MACHINE_TOKEN_PHOEBUS`, `MACHINE_TOKEN_BLADE` (any long random strings), `STRIPE_SECRET_KEY_TEST`, `STRIPE_WEBHOOK_SECRET_TEST`. Live later: `STRIPE_SECRET_KEY_LIVE`, `STRIPE_WEBHOOK_SECRET_LIVE`, then `STRIPE_MODE=live`.
3. Stripe test webhook to `https://<worker address>/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`; its signing secret is `STRIPE_WEBHOOK_SECRET_TEST`.

Future schema changes: add `migrations/000N_*.sql` and apply it before the code deploy (shard 29300@db9): `wrangler d1 migrations apply clock-tower-log --remote`.

Going live: one switch. `STRIPE_MODE` is `test` by default; Dave sets it to `live` when he's ready. Each mode uses only its own key and webhook secret and refuses sessions and events from the other mode. `/v1/health` reports which mode is active.
