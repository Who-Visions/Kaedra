# Kaedra EYE location compiler

Universally dynamic location placement for hourly fashion, Dave Dec 10, 2026:
go to the actual timecode. If it is a nighttime shot at the chosen place, it
is a nighttime shot. Location placement is compiled at runtime, never hard
coded.

## Run

```bash
python3 ~/workspace/location-compiler/location_compiler.py quattro "<date hour trend>" \
  --out ~/workspace/location-compiler/out/<run>
```

Options: `--site palmbeach` forces a site, `--reference satellite|camera|none`
(default satellite), `--date YYYY-MM-DD` for best-light, `--allow-fallback`
emits a flagged penthouse brief if EYE fails, `--no-log` skips the usage log.

## How it compiles

1. Picks a rotating EYE saved site (palmbeach, lakeworth, lantana, miami, nyc,
   tokyo, london, paris, dubai, dc) under a usage-log cooldown: no site repeats
   within the last 5 runs, no quattro signature repeats within the last 72.
2. Reads actual local timecode (`current_time` in the site timezone), live
   `sun_position`, `best_light` windows, and `get_weather` at the EYE
   coordinates, through `~/workspace/custom-connectors/custom.nougen-eye/bin/client.py`.
3. Classifies phase from sun elevation: day (6 deg and up), golden (0 to 6),
   blue (-6 to 0), night (below -6). Night briefs use practical-light recipes.
   Rain switches anchors to covered staging; alerts are named, safety first.
4. Compiles four placements, same place and timecode, varied staging anchor,
   camera height, framing, lens, and facing: front, side, silhouette,
   backlit rim, each facing degree computed from live sun azimuth.
5. Optional visual reference: `satellite_image` (Esri World Imagery credit) or
   `search_cameras` plus `get_camera_frame` (provider credit). Internal
   reference only, never railed or published as a look.

Outputs `location-brief.md` and `location.json` in `--out`, each slot with a
`prompt_location` line to sit beside `prompt_pose` and `prompt_color` in the
render prompt. Skin rule in every line: expose for deep brown skin, never
lighten skin, separate with rim light and background.

EYE failure is plain: nonzero exit, no invented data, unless
`--allow-fallback` is passed, which flags the penthouse fallback in the brief.

## Tests

```bash
python3 -m pytest ~/workspace/location-compiler/tests -q
# no pytest on this box; plain runner:
cd ~/workspace/location-compiler && python3 -c "
import sys; sys.path.insert(0,'tests')
import test_location_compiler as t
for n in dir(t):
    if n.startswith('test_'): getattr(t,n)(); print('PASS',n)"
```

## Four corners update, Dave Dec 10, 2026

Quattro is four different corners of the earth, one per slot, universally
dynamically compiled. Corner pools by longitude band: americas_north
(nyc, dc), americas_south (palmbeach, lakeworth, lantana, miami), europe
(london, paris), east (dubai, tokyo). Pools are assigned to slots
mimic/premium/two-piece/lingerie by seed; `--site` pins that site to mimic.
Each corner pulls its own EYE actual local timecode, sun_position,
best_light, get_weather and satellite reference (or `--reference camera`)
in parallel. One slot can be night while another is rainy afternoon; that
spread is the point.

Every quattro also writes `wishlist.md` and `destiny.md` beside
`location-brief.md` and `location.json`: a wishlist to build a destiny
(best-light shoots per corner, camera coverage gaps, southern hemisphere
EYE sites, phase spread), the destiny statement, magnet tags
(destiny, kaedra, fashion, eye, location-compiler, four-corners, wishlist,
magnetized), a recall-bias note, and a 24-hour falsifier. With `--shard`,
wishlist plus destiny are sharded local and fleet under those magnetized
tags so shards pull future quattros toward the destiny. Hourly cron runs
with `--allow-fallback --shard`.

## Wishlist ledger carry-over

Persistent ledger: `~/workspace/location-compiler/wishlist-ledger.json`.
Read before corner selection every run (`--ledger <path>` to override,
`--no-ledger` for tests). Prior open items persist across quattros instead
of being regenerated; each item is structured (id `kind:site`, kind, site,
place, text, status, created/updated, first/last seed, times_seen,
satisfied_at/seed, evidence, history) and deduped by id. An item is
checked off only when a later quattro satisfies it, never by the run that
created it: clear_sky_return when that site shoots not wet, best_light
when that site shoots golden/blue, camera_coverage on a credited camera
frame, golden_blue_corner on any golden/blue corner, phase_spread at
three or more phases, southern_hemisphere on a southern site or lat<0,
camera_frames_all_sites when all four corners carry credited camera
frames. A satisfied item that recurs reopens. EYE fallback carries the
ledger unchanged: nothing checked off or added on invented data.

Cooldown exception, documented: an open clear_sky_return is actionable.
Its site is selected for its corner pool on the next run even inside the
5-run site cooldown, oldest per pool first, flagged `wishlist_action` /
`cooldown_exception` in the assignment, brief, usage log and wishlist.md.
A forced `--site` still wins its pool. If the return run is wet again the
item stays open and actionable. Bootstrapped 2026-12-10 from the 00:53 and
01:00 quattros: 14 open items, Tokyo and London clear-sky returns first in
the exception queue.
