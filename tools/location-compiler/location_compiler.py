#!/usr/bin/env python3
"""Kaedra EYE location compiler.

Universally dynamic location placement at runtime. Each run picks a rotating
real EYE saved site (usage-log cooldown, never back to back), reads the actual
local timecode at that place, live sun position, best-light windows and
weather through the EYE MCP client, optionally pulls a satellite or live
camera visual reference, and compiles four distinct placements for the hourly
quattro slots: four corners of the earth, one per slot, each at its actual timecode
(front, side, silhouette, backlit rim).

Night is night: if the sun is below the horizon at the chosen place, the
brief is a night brief with practical-light recipes, not a daylight guess.
Real light governs exposure and rim direction. Never lighten skin; expose
for deep brown skin and separate with rim light and background.

No placement is hard coded as the answer. Sites, anchors, facings, camera
height/distance/lens are sampled from constrained pools under a seed, and a
usage-log cooldown over recent signatures means never the same quattro twice.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import random
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
USAGE_LOG = ROOT / "usage-log.jsonl"
WISHLIST_LEDGER = ROOT / "wishlist-ledger.json"
EYE_CLIENT = Path.home() / "workspace/custom-connectors/custom.nougen-eye/bin/client.py"

# EYE saved sites. Timezone is only used to ask EYE for the local timecode;
# place name, coordinates and timezone in the brief come from EYE itself.
SITES = {
    "palmbeach": "America/New_York",
    "lakeworth": "America/New_York",
    "lantana": "America/New_York",
    "miami": "America/New_York",
    "nyc": "America/New_York",
    "tokyo": "Asia/Tokyo",
    "london": "Europe/London",
    "paris": "Europe/Paris",
    "dubai": "Asia/Dubai",
    "dc": "America/New_York",
}
SLOTS = ["mimic", "premium", "two-piece", "lingerie"]
FACING_MODES = ["front", "side", "silhouette", "backlit_rim"]
SITE_COOLDOWN = 5
SIGNATURE_COOLDOWN = 72

# Staging anchors are generic set dressing at the named real place, sampled
# per phase. They describe where Kaedra stands in frame, not claimed landmarks.
ANCHORS = {
    "night": [
        "on a lamplit promenade with practical lights bokeh behind her",
        "on a rooftop terrace edge above city lights",
        "beside a glass facade reflecting street and venue lights",
        "under a covered arcade with warm practicals overhead",
        "on wet-look pavement with neon and streetlight reflections",
        "on a marina boardwalk with boat and dock lights behind",
        "in a hotel porte-cochere with gold practical lighting",
        "on wide stone steps lit from below by architectural uplights",
    ],
    "golden": [
        "on an open terrace with long shadows raking across the floor",
        "beside a low wall with warm backlight through palm or tree fringe",
        "on a waterfront edge with sun glitter on the water behind",
        "in an open plaza with long architectural shadows",
        "on a rooftop with the skyline rimmed in warm light",
        "along a tree-lined avenue with sun shafts between trunks",
    ],
    "blue": [
        "on a terrace under a deep blue twilight sky with first practicals on",
        "beside still water reflecting the last sky color",
        "on a rooftop with city lights coming up under blue hour",
        "in a glass atrium mixing twilight blue with warm interior light",
        "on a promenade as streetlights switch on against blue sky",
    ],
    "day": [
        "in open shade at the edge of a sunlit plaza",
        "on a bright terrace with skyline and sky behind",
        "along a palm or tree lined avenue in dappled light",
        "beside reflective glass with blue sky bounce",
        "on a waterfront boardwalk in clean daylight",
        "on pale stone steps with hard sun and deep shade geometry",
    ],
    "wet": [
        "under a covered terrace edge with rain beyond the roofline",
        "in a glass atrium with rain-streaked panes behind",
        "under an arcade with wet pavement reflections in front",
        "beside a covered marina walkway with grey water behind",
    ],
}

LIGHT_RECIPES = {
    "night": ("practical-light night recipe: warm venue and street practicals as key, "
              "green circuitry rim light from camera left, gold practical accents, "
              "deep shadows kept, expose for deep brown skin, never lighten skin"),
    "golden": ("golden hour recipe: low warm sun as rim or key by facing, long shadows, "
               "green fill kept subtle so skin stays rich, expose for deep brown skin, "
               "never lighten skin"),
    "blue": ("blue hour recipe: twilight blue ambient against warm practicals, green rim "
             "separation, expose for deep brown skin, never lighten skin"),
    "day": ("daylight recipe: open shade or sun by facing, sky bounce fill, green rim "
            "separation against bright background, expose for deep brown skin, "
            "never lighten skin to match a bright sky"),
}

COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
           "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"]


def compass(deg: float) -> str:
    return COMPASS[round((deg % 360) / 22.5) % 16]


def classify_phase(elevation: float, phase_label: str = "") -> str:
    """Map sun elevation to the brief phase. Elevation governs, label assists."""
    if elevation >= 6:
        return "day"
    if elevation >= 0:
        return "golden"
    if elevation >= -6:
        return "blue"
    return "night"


def facing_degrees(mode: str, sun_azimuth: float) -> float:
    """Camera facing (direction camera points) for each mode vs the sun.

    front: sun behind camera. silhouette: camera points at the sun.
    side: sun rakes across frame. backlit_rim: three-quarter into the sun
    with fill, rim on hair and shoulder.
    """
    offsets = {"front": 180, "silhouette": 0, "side": 90, "backlit_rim": 35}
    if mode not in offsets:
        raise ValueError(f"unknown facing mode {mode!r}")
    return round((sun_azimuth + offsets[mode]) % 360, 1)


def facing_language(mode: str, phase: str) -> str:
    if phase == "night":
        return {
            "front": "camera facing the practical key light, face fully lit by warm practicals",
            "side": "camera side-on to the practicals, one side lit, one side in shadow",
            "silhouette": "camera facing the brightest practicals, Kaedra rimmed against them, face held with soft fill",
            "backlit_rim": "camera three-quarter into the practicals, green and gold rim on hair and shoulder, face filled",
        }[mode]
    return {
        "front": "camera with the sun behind it, face in clean front light",
        "side": "camera side-on to the sun, raking side light and long shadow",
        "silhouette": "camera facing into the sun, Kaedra rimmed and partly silhouetted, face held with fill",
        "backlit_rim": "camera three-quarter into the sun, warm rim on hair and shoulder, face filled",
    }[mode]


def read_usage_log(path: Path = USAGE_LOG) -> list[dict]:
    if not path.exists():
        return []
    rows = []
    for line in path.read_text().splitlines():
        line = line.strip()
        if line:
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    return rows


def pick_site(seed: str, log: list[dict], forced: str | None = None) -> str:
    if forced:
        if forced not in SITES:
            raise ValueError(f"unknown EYE site {forced!r}; choose from {sorted(SITES)}")
        return forced
    recent = [r.get("site") for r in log[-SITE_COOLDOWN:]]
    eligible = [s for s in SITES if s not in recent] or list(SITES)
    rng = random.Random(hashlib.sha256(seed.encode()).hexdigest())
    return rng.choice(sorted(eligible))


def eye_call(tool: str, arguments: dict, timeout: int = 60) -> dict:
    """Call EYE through its MCP client; return the parsed JSON payload."""
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as fh:
        json.dump(arguments, fh)
        args_file = fh.name
    try:
        proc = subprocess.run(
            [sys.executable, str(EYE_CLIENT), "call-tool", "--name", tool,
             "--arguments-file", args_file],
            capture_output=True, text=True, timeout=timeout)
    finally:
        Path(args_file).unlink(missing_ok=True)
    if proc.returncode != 0:
        raise RuntimeError(f"EYE {tool} failed: {(proc.stderr or proc.stdout).strip()[:300]}")
    result = json.loads(proc.stdout)
    texts = [c.get("text", "") for c in result.get("content", []) if c.get("type") == "text"]
    images = [c for c in result.get("content", []) if c.get("type") == "image"]
    payload: dict = {}
    for text in texts:
        try:
            parsed = json.loads(text)
            if isinstance(parsed, dict):
                payload.update(parsed)
            elif isinstance(parsed, list):
                payload["items"] = parsed
        except json.JSONDecodeError:
            payload.setdefault("text", text)
    if images:
        payload["_images"] = images
    return payload


def fetch_eye(site: str, date: str | None, reference: str) -> dict:
    tz = SITES[site]
    clock = eye_call("current_time", {"timezone": tz})
    run_date = date or clock.get("date") or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    best = eye_call("best_light", {"site": site, "date": run_date})
    sun = eye_call("sun_position", {"site": site})
    weather = {}
    if best.get("lat") is not None and best.get("lon") is not None:
        weather = eye_call("get_weather", {"lat": best["lat"], "lon": best["lon"]})
    # Reference is optional garnish: its failure degrades to a plain note,
    # never kills the compile and never invents a frame.
    ref: dict = {"kind": "none"}
    try:
        if reference == "satellite" and best.get("lat") is not None:
            sat = eye_call("satellite_image",
                           {"lat": best["lat"], "lon": best["lon"], "zoom": 17, "size": "medium"})
            ref = {"kind": "satellite", "credit": "Esri World Imagery via EYE satellite_image",
                   "meta": {k: v for k, v in sat.items() if k != "_images"},
                   "image_count": len(sat.get("_images", []))}
        elif reference == "camera":
            place = best.get("place", site)
            found = eye_call("search_cameras", {"query": place, "limit": 5})
            items = found.get("items") or []
            ref = {"kind": "camera", "credit": None, "note": "no live camera frame for place"}
            for cam in items:
                try:
                    frame = eye_call("get_camera_frame", {"id": cam["id"]})
                except RuntimeError:
                    continue
                ref = {"kind": "camera", "camera_id": cam.get("id"), "name": cam.get("name"),
                       "provider": cam.get("provider"),
                       "credit": f"{cam.get('provider', 'camera provider')} via EYE get_camera_frame",
                       "meta": {k: v for k, v in frame.items() if k != "_images"},
                       "image_count": len(frame.get("_images", []))}
                break
    except RuntimeError as exc:
        ref = {"kind": reference, "credit": None, "note": f"reference unavailable: {exc}"[:300]}
    return {"clock": clock, "best_light": best, "sun_position": sun,
            "weather": weather, "reference": ref}


def compile_location(seed: str, site: str, eye: dict, log: list[dict]) -> dict:
    best = eye.get("best_light", {})
    sun = eye.get("sun_position", {})
    clock = eye.get("clock", {})
    weather = eye.get("weather", {})
    place = best.get("place") or sun.get("place") or site
    tz = best.get("timezone") or clock.get("timezone") or SITES[site]
    elevation = float(sun.get("elevation", 0))
    azimuth = float(sun.get("azimuth", 0))
    phase_label = (sun.get("phase") or {}).get("label", "")
    phase = classify_phase(elevation, phase_label)
    precip = float(weather.get("precipitationIn") or 0)
    alerts = weather.get("alerts") or []
    wet = precip > 0 or "rain" in str(weather.get("conditions", "")).lower()
    anchor_pool = ANCHORS["wet"] if wet else ANCHORS[phase]

    rng = random.Random(hashlib.sha256(f"{seed}|{site}|{phase}".encode()).hexdigest())
    recent_sigs = {r.get("signature") for r in log[-SIGNATURE_COOLDOWN:]}

    for attempt in range(50):
        facings = FACING_MODES[:]
        rng.shuffle(facings)
        anchors = rng.sample(anchor_pool, k=min(4, len(anchor_pool)))
        while len(anchors) < 4:
            anchors.append(rng.choice(anchor_pool))
        signature = hashlib.sha256(
            f"{site}|{phase}|{','.join(facings)}|{','.join(anchors)}".encode()
        ).hexdigest()[:16]
        if signature not in recent_sigs:
            break

    local_time = clock.get("local") or f"{clock.get('date', '')} {clock.get('time', '')} {tz}"
    timecode = clock.get("time", "")
    conditions = weather.get("conditions", "unknown")
    temp = weather.get("temperatureF")
    wind = weather.get("windMph")
    weather_line = f"{conditions}"
    if temp is not None:
        weather_line += f", {temp}F"
    if wind is not None:
        weather_line += f", wind {wind} mph"
    if alerts:
        weather_line += f", active alerts: {alerts} (covered staging, safety first)"

    slots = {}
    for slot, mode, anchor in zip(SLOTS, facings, anchors):
        facing = facing_degrees(mode, azimuth)
        height = rng.choice(["low angle at hip height", "eye level", "slightly high angle",
                             "low angle looking up", "waist height"])
        distance = rng.choice(["full length", "three-quarter length", "full length with foreground framing",
                               "medium full shot"])
        lens = rng.choice(["35mm environmental", "50mm editorial", "85mm compressed background"])
        prompt = (
            f"Location: {place}, actual local time {timecode} ({tz}), {phase} light, "
            f"sun azimuth {azimuth:.0f} degrees {compass(azimuth)}, elevation {elevation:.1f} degrees"
            f"{' (' + phase_label + ')' if phase_label else ''}, weather {weather_line}. "
            f"Placement: Kaedra {anchor}. Camera {height}, {distance}, {lens}, "
            f"facing {facing:.0f} degrees {compass(facing)}, {facing_language(mode, phase)}. "
            f"{LIGHT_RECIPES[phase]}."
        )
        slots[slot] = {
            "facing_mode": mode, "camera_facing_deg": facing,
            "camera_facing_compass": compass(facing), "anchor": anchor,
            "camera_height": height, "framing": distance, "lens": lens,
            "prompt_location": prompt,
        }

    return {
        "seed": seed, "site": site, "place": place, "timezone": tz,
        "lat": best.get("lat"), "lon": best.get("lon"),
        "local_time": local_time, "timecode": timecode, "date": clock.get("date"),
        "phase": phase, "phase_label": phase_label,
        "sun": {"azimuth_deg": azimuth, "azimuth_compass": compass(azimuth),
                "elevation_deg": elevation},
        "weather": weather, "weather_line": weather_line, "wet": wet,
        "best_light": {"windows": best.get("windows", []),
                       "recommendation": best.get("recommendation", "")},
        "reference": eye.get("reference", {"kind": "none"}),
        "signature": signature, "slots": slots,
        "skin_rule": "expose for deep brown skin, never lighten skin, separate with rim light and background",
        "compiled_at_utc": datetime.now(timezone.utc).isoformat(),
    }


def render_brief(data: dict) -> str:
    lines = [
        f"# Location brief: {data['place']} ({data['site']})",
        "",
        f"- Actual local timecode: {data['local_time']} [{data['timezone']}]",
        f"- Phase: {data['phase']}" + (f" ({data['phase_label']})" if data["phase_label"] else ""),
        f"- Sun: azimuth {data['sun']['azimuth_deg']:.0f} deg {data['sun']['azimuth_compass']}, "
        f"elevation {data['sun']['elevation_deg']:.1f} deg",
        f"- Weather: {data['weather_line']}",
        f"- Coordinates (EYE): {data['lat']}, {data['lon']}",
        f"- Best light: {data['best_light']['recommendation']}",
        f"- Reference: {data['reference'].get('kind')}"
        + (f", credit {data['reference'].get('credit')}" if data["reference"].get("credit") else "")
        + " (internal visual reference only, never railed or published as a look)",
        f"- Skin rule: {data['skin_rule']}",
        f"- Signature: {data['signature']} (usage-log cooldown, never the same quattro twice)",
        "",
        "Same place, same timecode, four placements. Put each slot prompt_location in its render prompt beside prompt_pose and prompt_color.",
        "",
    ]
    for slot in SLOTS:
        s = data["slots"][slot]
        lines += [f"## {slot}: {s['facing_mode']}, camera facing "
                  f"{s['camera_facing_deg']:.0f} deg {s['camera_facing_compass']}",
                  "", s["prompt_location"], ""]
    return "\n".join(lines)


def penthouse_fallback(seed: str, error: str) -> dict:
    eye = {
        "clock": {"local": "EYE unavailable, no live timecode", "time": "", "date": ""},
        "best_light": {"place": "Kaedra penthouse, Lower East Side (fallback)",
                       "timezone": "America/New_York", "windows": [],
                       "recommendation": f"EYE failed, plainly: {error}"},
        "sun_position": {"elevation": -20, "azimuth": 0,
                         "phase": {"label": "fallback night interior"}},
        "weather": {"conditions": "indoor fallback"},
        "reference": {"kind": "none", "note": "EYE failed, penthouse fallback"},
    }
    data = compile_location(seed, "nyc", eye, [])
    data["site"] = "penthouse-fallback"
    data["eye_error"] = error
    return data


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Kaedra EYE location compiler, four corners")
    ap.add_argument("mode", choices=["quattro"], help="compile a four-corners quattro brief")
    ap.add_argument("seed", help="seed text, e.g. '2026-12-10 01 chunky gold chains'")
    ap.add_argument("--out", required=True, help="output directory")
    ap.add_argument("--site", choices=sorted(SITES),
                    help="force one corner site (pinned to mimic, other corners rotate)")
    ap.add_argument("--date", help="best-light date YYYY-MM-DD (default: each site local date)")
    ap.add_argument("--reference", choices=["none", "satellite", "camera"], default="satellite",
                    help="visual reference per corner (default satellite)")
    ap.add_argument("--offline-fixture",
                    help="JSON file: {slot: EYE payloads} or one payload reused (tests)")
    ap.add_argument("--allow-fallback", action="store_true",
                    help="on EYE failure, emit a flagged penthouse fallback brief")
    ap.add_argument("--no-log", action="store_true", help="do not append to usage log")
    ap.add_argument("--ledger", default=str(WISHLIST_LEDGER),
                    help="persistent wishlist ledger JSON (read before corner selection)")
    ap.add_argument("--no-ledger", action="store_true",
                    help="do not read or write the wishlist ledger (tests)")
    ap.add_argument("--shard", action="store_true",
                    help="shard wishlist+destiny local and fleet, magnetized tags")
    args = ap.parse_args(argv)

    log = read_usage_log()
    ledger_path = Path(args.ledger)
    ledger = None if args.no_ledger else load_wishlist_ledger(ledger_path)
    assignment = pick_corners(args.seed, log, args.site, ledger=ledger)
    try:
        if args.offline_fixture:
            fixture = json.loads(Path(args.offline_fixture).read_text())
            eye_by_slot = {slot: fixture.get(slot, fixture) for slot in SLOTS}
        else:
            from concurrent.futures import ThreadPoolExecutor
            with ThreadPoolExecutor(max_workers=4) as pool:
                futures = {slot: pool.submit(fetch_eye, assignment[slot]["site"],
                                             args.date, args.reference)
                           for slot in SLOTS}
                eye_by_slot = {slot: f.result() for slot, f in futures.items()}
        data = compile_quattro(args.seed, assignment, eye_by_slot, log, ledger=ledger)
    except Exception as exc:  # EYE failure must be plain, never invented data
        if not args.allow_fallback:
            print(f"EYE four-corners compile failed: {exc}", file=sys.stderr)
            return 1
        data = penthouse_fallback(args.seed, str(exc))
        data["mode"] = "penthouse-fallback"
        data["corners"] = {slot: {**data["slots"][slot], "slot": slot,
                                  "corner": "fallback", "site": "penthouse-fallback",
                                  "place": data["place"], "timezone": data["timezone"],
                                  "lat": None, "lon": None, "local_time": data["local_time"],
                                  "timecode": "", "date": None, "phase": data["phase"],
                                  "phase_label": data["phase_label"], "wet": False,
                                  "sun": data["sun"], "weather": data["weather"],
                                  "weather_line": data["weather_line"],
                                  "best_light": data["best_light"],
                                  "reference": data["reference"]}
                           for slot in SLOTS}
        data["sites"] = ["penthouse-fallback"] * 4
        data["phases"] = [data["phase"]] * 4
        if ledger is not None:
            # Fallback invents no EYE data, so nothing is checked off or
            # added; prior wishlist items simply carry over untouched.
            open_items = open_wishlist_items(ledger)
            data["wishlist_ledger"] = {
                "carried_open": [i["id"] for i in open_items], "checked_off": [],
                "added": [], "reopened": [],
                "still_open": [i["id"] for i in open_items],
                "open_texts": [i["text"] for i in open_items],
                "items": ledger["items"], "path": str(ledger_path),
                "note": "EYE fallback: ledger carried unchanged"}
            data["destiny"] = build_destiny(
                data, data["wishlist_ledger"]["open_texts"] or None)
        else:
            data["destiny"] = build_destiny(data)

    if ledger is not None:
        if data.get("wishlist_ledger") is not None:
            data["wishlist_ledger"]["path"] = str(ledger_path)
        save_wishlist_ledger(ledger, ledger_path)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    if args.shard:
        data["shard"] = shard_destiny(data)
    (out / "location.json").write_text(json.dumps(data, indent=2))
    (out / "location-brief.md").write_text(render_brief_corners(data))
    (out / "wishlist.md").write_text(render_wishlist(data))
    (out / "destiny.md").write_text(render_destiny(data))
    if not args.no_log:
        with USAGE_LOG.open("a") as fh:
            fh.write(json.dumps({
                "seed": args.seed, "sites": data["sites"], "phases": data["phases"],
                "signature": data["signature"],
                "corners": {s: data["corners"][s]["corner"] for s in SLOTS},
                "facings": [data["corners"][s]["facing_mode"] for s in SLOTS],
                "wishlist": {k: (data.get("wishlist_ledger") or {}).get(k, [])
                             for k in ("carried_open", "checked_off", "added",
                                       "reopened", "still_open")},
                "wishlist_actions": {s: data["corners"][s]["wishlist_action"]
                                     for s in SLOTS
                                     if data["corners"][s].get("wishlist_action")},
                "compiled_at_utc": data["compiled_at_utc"],
            }) + "\n")
    for slot in SLOTS:
        c = data["corners"][slot]
        print(f"  {slot}: {c['corner']} {c['place']} {c['timecode']} {c['phase']} "
              f"sun {c['sun']['azimuth_deg']:.0f}deg/{c['sun']['elevation_deg']:.1f}deg "
              f"{c['weather_line']} facing {c['facing_mode']} "
              f"{c['camera_facing_deg']:.0f}deg {c['camera_facing_compass']}")
    print(f"signature {data['signature']} | phases {','.join(data['phases'])}")
    if data.get("wishlist_ledger"):
        wl = data["wishlist_ledger"]
        print(f"wishlist ledger {wl.get('path')}: carried {len(wl.get('carried_open', []))} "
              f"checked_off {wl.get('checked_off', [])} added {len(wl.get('added', []))} "
              f"reopened {wl.get('reopened', [])} still_open {len(wl.get('still_open', []))}")
    if data.get("shard"):
        print(f"shard local {data['shard'].get('local')} fleet {data['shard'].get('fleet')}")
    print(f"wrote {out / 'location-brief.md'}, location.json, wishlist.md, destiny.md")
    return 0


# --- Four corners of the earth, Dave Dec 10 2026 update ---
# One corner per quattro slot. Pools are longitude bands so the four slots
# sit in genuinely different timecodes/phases at the same instant.
CORNERS = {
    "americas_north": ["nyc", "dc"],
    "americas_south": ["palmbeach", "lakeworth", "lantana", "miami"],
    "europe": ["london", "paris"],
    "east": ["dubai", "tokyo"],
}
DESTINY_TAGS = ["destiny", "kaedra", "fashion", "eye", "location-compiler",
                "four-corners", "wishlist", "magnetized"]


# --- Persistent wishlist ledger: carry-over, check-off, clear-sky action ---
# The ledger is read BEFORE corner selection every run. Prior open items
# persist across quattros (they are not regenerated from scratch), are
# checked off only when a later quattro actually satisfies them, and a
# satisfied item that recurs (wet again, best light again) reopens.
#
# Cooldown exception, documented: an open clear_sky_return item is
# actionable. Its site is selected for its corner pool on the next run
# even if that site is inside the SITE_COOLDOWN window, because returning
# for the clear-sky shot is the point of the item. The exception is
# flagged in the assignment, brief, usage log and ledger evidence. It
# applies only to clear_sky_return, oldest item per pool first; a forced
# --site still wins its own pool. If the return run is wet again the item
# stays open and actionable for the following run.
SOUTHERN_SITES = {"sydney", "capetown", "rio", "auckland"}


def empty_wishlist_ledger() -> dict:
    return {"version": 1, "updated_at_utc": None, "items": []}


def load_wishlist_ledger(path: Path = WISHLIST_LEDGER) -> dict:
    """Load the persistent ledger; missing/corrupt starts empty, plainly."""
    if not path.exists():
        return empty_wishlist_ledger()
    try:
        data = json.loads(path.read_text())
    except (json.JSONDecodeError, OSError):
        return empty_wishlist_ledger()
    if not isinstance(data, dict) or not isinstance(data.get("items"), list):
        return empty_wishlist_ledger()
    data.setdefault("version", 1)
    return data


def save_wishlist_ledger(ledger: dict, path: Path = WISHLIST_LEDGER) -> None:
    ledger["updated_at_utc"] = datetime.now(timezone.utc).isoformat()
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(ledger, indent=2) + "\n")
    tmp.replace(path)


def wishlist_item_id(kind: str, site: str | None) -> str:
    return f"{kind}:{site}" if site else kind


def open_wishlist_items(ledger: dict) -> list[dict]:
    return [i for i in ledger.get("items", []) if i.get("status") == "open"]


def actionable_clear_sky(ledger: dict | None) -> list[dict]:
    """Open clear-sky returns, oldest first: the cooldown-exception queue."""
    if not ledger:
        return []
    items = [i for i in open_wishlist_items(ledger)
             if i.get("kind") == "clear_sky_return" and i.get("site") in SITES]
    return sorted(items, key=lambda i: i.get("created_at_utc") or "")


def structured_wishlist_items(data: dict) -> list[dict]:
    """Fresh wishlist candidates from this quattro, as structured items."""
    items = []
    for slot in SLOTS:
        c = data["corners"][slot]
        rec = c["best_light"]["recommendation"]
        if rec:
            items.append({"kind": "best_light", "site": c["site"], "place": c["place"],
                          "text": f"Shoot {c['place']} at its best light: {rec}"})
        ref = c["reference"]
        if ref.get("kind") == "camera" and not ref.get("credit"):
            items.append({"kind": "camera_coverage", "site": c["site"], "place": c["place"],
                          "text": f"EYE live camera coverage for {c['place']} "
                                  f"({ref.get('note', 'no live frame')}); satellite carries it for now."})
        if c["wet"]:
            items.append({"kind": "clear_sky_return", "site": c["site"], "place": c["place"],
                          "text": f"Clear-sky return to {c['place']}; this quattro shot it wet "
                                  f"({c['weather_line']}). Actionable next run despite "
                                  f"site cooldown (documented exception)."})
    phases = sorted({data["corners"][s]["phase"] for s in SLOTS})
    items += [
        {"kind": "southern_hemisphere", "site": None, "place": None,
         "text": "Southern hemisphere EYE sites (Sydney, Cape Town, Rio, Auckland) so four "
                 "corners means seasons reversed too, not only timecodes."},
        {"kind": "camera_frames_all_sites", "site": None, "place": None,
         "text": "EYE camera frames at every saved site, credited, for ground-level reference "
                 "beside satellite."},
        {"kind": "phase_spread", "site": None, "place": None,
         "text": f"Phase spread widened to at least three phases in one quattro; "
                 f"this one spanned {', '.join(phases)}."},
        {"kind": "golden_blue_corner", "site": None, "place": None,
         "text": "A golden or blue corner in every quattro, timed by best_light windows."},
    ]
    for item in items:
        item["id"] = wishlist_item_id(item["kind"], item["site"])
        item["actionable"] = item["kind"] == "clear_sky_return"
        item["cooldown_exception"] = item["kind"] == "clear_sky_return"
    return items


def wishlist_satisfaction(item: dict, data: dict) -> str | None:
    """Evidence string if this quattro satisfies a prior item, else None."""
    corners = [data["corners"][s] for s in SLOTS]
    kind, site = item.get("kind"), item.get("site")
    mine = [c for c in corners if c["site"] == site] if site else []
    if kind == "clear_sky_return" and mine and not mine[0]["wet"]:
        return f"{mine[0]['place']} shot clear ({mine[0]['weather_line']}) at {mine[0]['timecode']}"
    if kind == "best_light" and mine and mine[0]["phase"] in ("golden", "blue"):
        return f"{mine[0]['place']} shot in {mine[0]['phase']} light at {mine[0]['timecode']}"
    if kind == "camera_coverage" and mine and mine[0]["reference"].get("kind") == "camera" \
            and mine[0]["reference"].get("credit"):
        return f"{mine[0]['place']} camera frame credited: {mine[0]['reference']['credit']}"
    if kind == "southern_hemisphere" and any(
            c["site"] in SOUTHERN_SITES or (c.get("lat") is not None and c["lat"] < 0)
            for c in corners):
        return "a southern hemisphere corner was shot"
    if kind == "camera_frames_all_sites" and all(
            c["reference"].get("kind") == "camera" and c["reference"].get("credit")
            for c in corners):
        return "all four corners carried credited camera frames"
    if kind == "phase_spread" and len({c["phase"] for c in corners}) >= 3:
        return f"phase spread {', '.join(sorted({c['phase'] for c in corners}))}"
    if kind == "golden_blue_corner" and any(c["phase"] in ("golden", "blue") for c in corners):
        hit = next(c for c in corners if c["phase"] in ("golden", "blue"))
        return f"{hit['place']} {hit['phase']} corner at {hit['timecode']}"
    return None


def reconcile_wishlist_ledger(ledger: dict, data: dict) -> dict:
    """Check off prior items this quattro satisfies, merge fresh, persist shape.

    Prior items are evaluated first; fresh candidates from this run are
    merged after, so an item is never checked off by the run that created
    it. Returns a report: carried (prior open), checked_off, added,
    reopened, still_open. Mutates and returns via report["ledger"].
    """
    now = datetime.now(timezone.utc).isoformat()
    seed = data.get("seed", "")
    by_id = {i["id"]: i for i in ledger.get("items", []) if i.get("id")}
    carried = [i["id"] for i in open_wishlist_items(ledger)]
    checked_off = []
    for item in list(by_id.values()):
        if item.get("status") != "open":
            continue
        evidence = wishlist_satisfaction(item, data)
        if evidence:
            item["status"] = "done"
            item["satisfied_at_utc"] = now
            item["satisfied_seed"] = seed
            item["evidence"] = evidence
            item.setdefault("history", []).append(
                {"event": "checked_off", "at_utc": now, "seed": seed, "evidence": evidence})
            checked_off.append(item["id"])
    added, reopened = [], []
    for cand in structured_wishlist_items(data):
        existing = by_id.get(cand["id"])
        if existing is None:
            cand.update({"status": "open", "created_at_utc": now, "updated_at_utc": now,
                         "first_seed": seed, "last_seed": seed, "times_seen": 1,
                         "satisfied_at_utc": None, "satisfied_seed": None, "evidence": None,
                         "history": [{"event": "created", "at_utc": now, "seed": seed}]})
            by_id[cand["id"]] = cand
            added.append(cand["id"])
        else:
            existing["text"] = cand["text"]
            existing["place"] = cand["place"] or existing.get("place")
            existing["updated_at_utc"] = now
            existing["last_seed"] = seed
            existing["times_seen"] = int(existing.get("times_seen", 1)) + 1
            existing["actionable"] = cand["actionable"]
            existing["cooldown_exception"] = cand["cooldown_exception"]
            if existing.get("status") == "done":
                existing["status"] = "open"
                existing["satisfied_at_utc"] = None
                existing["satisfied_seed"] = None
                existing["evidence"] = None
                existing.setdefault("history", []).append(
                    {"event": "reopened", "at_utc": now, "seed": seed})
                reopened.append(existing["id"])
    ledger["items"] = sorted(by_id.values(),
                             key=lambda i: (i.get("status") != "open",
                                            i.get("created_at_utc") or "", i["id"]))
    still_open = [i["id"] for i in open_wishlist_items(ledger)]
    return {"ledger": ledger, "carried_open": carried, "checked_off": checked_off,
            "added": added, "reopened": reopened, "still_open": still_open,
            "open_texts": [by_id[i]["text"] for i in still_open]}


def pick_corners(seed: str, log: list[dict], forced: str | None = None,
                 ledger: dict | None = None) -> dict:
    """Pick one site per corner pool, assign pools to slots dynamically.

    The wishlist ledger is read before selection: an open clear_sky_return
    item makes its site actionable for its pool despite SITE_COOLDOWN
    (documented exception above), oldest per pool first.
    """
    rng = random.Random(hashlib.sha256(f"corners|{seed}".encode()).hexdigest())
    recent_sites: list[str] = []
    for row in log[-SITE_COOLDOWN:]:
        recent_sites += row.get("sites") or ([row["site"]] if row.get("site") else [])
    pools = list(CORNERS)
    rng.shuffle(pools)
    if forced:
        if forced not in SITES:
            raise ValueError(f"unknown EYE site {forced!r}")
        forced_pool = next(p for p, sites in CORNERS.items() if forced in sites)
        pools.remove(forced_pool)
        pools.insert(0, forced_pool)
    clear_sky_by_pool: dict[str, dict] = {}
    for item in actionable_clear_sky(ledger):
        pool = next(p for p, sites in CORNERS.items() if item["site"] in sites)
        clear_sky_by_pool.setdefault(pool, item)
    assignment = {}
    for slot, pool in zip(SLOTS, pools):
        if forced and pool == pools[0] and slot == SLOTS[0]:
            assignment[slot] = {"corner": pool, "site": forced}
            continue
        item = clear_sky_by_pool.get(pool)
        if item:
            assignment[slot] = {"corner": pool, "site": item["site"],
                                "wishlist_action": item["id"],
                                "cooldown_exception": item["site"] in recent_sites}
            continue
        eligible = [s for s in CORNERS[pool] if s not in recent_sites] or CORNERS[pool]
        assignment[slot] = {"corner": pool, "site": rng.choice(sorted(eligible))}
    return assignment


def compile_corner(seed: str, slot: str, corner: str, site: str,
                   eye: dict, facing_mode: str, rng: random.Random) -> dict:
    best, sun = eye.get("best_light", {}), eye.get("sun_position", {})
    clock, weather = eye.get("clock", {}), eye.get("weather", {})
    place = best.get("place") or sun.get("place") or site
    tz = best.get("timezone") or clock.get("timezone") or SITES[site]
    elevation, azimuth = float(sun.get("elevation", 0)), float(sun.get("azimuth", 0))
    phase_label = (sun.get("phase") or {}).get("label", "")
    phase = classify_phase(elevation, phase_label)
    precip = float(weather.get("precipitationIn") or 0)
    alerts = weather.get("alerts") or []
    wet = precip > 0 or "rain" in str(weather.get("conditions", "")).lower() \
        or "drizzle" in str(weather.get("conditions", "")).lower()
    anchor = rng.choice(ANCHORS["wet"] if wet else ANCHORS[phase])
    weather_line = str(weather.get("conditions", "unknown"))
    if weather.get("temperatureF") is not None:
        weather_line += f", {weather['temperatureF']}F"
    if weather.get("windMph") is not None:
        weather_line += f", wind {weather['windMph']} mph"
    if alerts:
        weather_line += f", active alerts: {alerts} (covered staging, safety first)"
    facing = facing_degrees(facing_mode, azimuth)
    height = rng.choice(["low angle at hip height", "eye level", "slightly high angle",
                         "low angle looking up", "waist height"])
    framing = rng.choice(["full length", "three-quarter length",
                          "full length with foreground framing", "medium full shot"])
    lens = rng.choice(["35mm environmental", "50mm editorial", "85mm compressed background"])
    timecode = clock.get("time", "")
    prompt = (
        f"Location, {corner.replace('_', ' ')} corner of the earth: {place}, "
        f"actual local time {timecode} ({tz}), {phase} light, sun azimuth "
        f"{azimuth:.0f} degrees {compass(azimuth)}, elevation {elevation:.1f} degrees"
        f"{' (' + phase_label + ')' if phase_label else ''}, weather {weather_line}. "
        f"Placement: Kaedra {anchor}. Camera {height}, {framing}, {lens}, facing "
        f"{facing:.0f} degrees {compass(facing)}, {facing_language(facing_mode, phase)}. "
        f"{LIGHT_RECIPES[phase]}."
    )
    return {
        "slot": slot, "corner": corner, "site": site, "place": place, "timezone": tz,
        "lat": best.get("lat"), "lon": best.get("lon"),
        "local_time": clock.get("local", ""), "timecode": timecode, "date": clock.get("date"),
        "phase": phase, "phase_label": phase_label, "wet": wet,
        "sun": {"azimuth_deg": azimuth, "azimuth_compass": compass(azimuth),
                "elevation_deg": elevation},
        "weather": weather, "weather_line": weather_line,
        "best_light": {"windows": best.get("windows", []),
                       "recommendation": best.get("recommendation", "")},
        "reference": eye.get("reference", {"kind": "none"}),
        "facing_mode": facing_mode, "camera_facing_deg": facing,
        "camera_facing_compass": compass(facing), "anchor": anchor,
        "camera_height": height, "framing": framing, "lens": lens,
        "prompt_location": prompt,
    }


def build_wishlist(data: dict) -> list[str]:
    items = []
    for slot in SLOTS:
        c = data["corners"][slot]
        rec = c["best_light"]["recommendation"]
        if rec:
            items.append(f"Shoot {c['place']} at its best light: {rec}")
        ref = c["reference"]
        if ref.get("kind") == "camera" and not ref.get("credit"):
            items.append(f"EYE live camera coverage for {c['place']} "
                         f"({ref.get('note', 'no live frame')}); satellite carries it for now.")
        if c["wet"]:
            items.append(f"Clear-sky return to {c['place']}; this quattro shot it wet "
                         f"({c['weather_line']}).")
    phases = sorted({data["corners"][s]["phase"] for s in SLOTS})
    items += [
        "Southern hemisphere EYE sites (Sydney, Cape Town, Rio, Auckland) so four "
        "corners means seasons reversed too, not only timecodes.",
        "EYE camera frames at every saved site, credited, for ground-level reference "
        "beside satellite.",
        f"Phase spread held or widened next quattro; this one spanned {', '.join(phases)}.",
        "A golden or blue corner in every quattro, timed by best_light windows.",
    ]
    return items


def build_destiny(data: dict, wishlist_texts: list[str] | None = None) -> dict:
    from datetime import timedelta
    corners_line = "; ".join(
        f"{s}={data['corners'][s]['place']} {data['corners'][s]['timecode']} "
        f"{data['corners'][s]['phase']}" for s in SLOTS)
    falsifier_due = (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
    return {
        "statement": ("Kaedra shoots the whole earth at its actual timecodes: four "
                      "corners in every quattro, night where it is night, golden "
                      "where the sun is low, rain where it rains. The wardrobe "
                      "travels; the light is real."),
        "this_quattro": corners_line,
        "wishlist": wishlist_texts if wishlist_texts is not None else build_wishlist(data),
        "magnet_tags": DESTINY_TAGS,
        "recall_bias": ("Recall 'destiny kaedra four corners' before compiling each "
                        "quattro. Shards tagged destiny/magnetized pull future "
                        "quattros toward wider phase spread, best-light timing and "
                        "unshot corners; wishlist items are the pull, not decoration."),
        "falsifier": ("Within 24 hours, check the next quattros: each must show four "
                      "distinct corner sites, at least two distinct phases across "
                      "corners in most runs, and the wishlist ledger must show prior "
                      "items carried, checked off when satisfied, and clear-sky "
                      "returns acted on despite cooldown. If not, this destiny is "
                      "decoration and gets rewritten, not repeated."),
        "falsifier_due_utc": falsifier_due,
    }


def render_destiny(data: dict) -> str:
    d = data["destiny"]
    lines = ["# Kaedra destiny: four corners", "", d["statement"], "",
             f"This quattro: {d['this_quattro']}", "",
             "## Wishlist to build the destiny", ""]
    lines += [f"- {item}" for item in d["wishlist"]]
    lines += ["", "## Magnetized shards", "",
              f"Tags: {', '.join(d['magnet_tags'])}", "", d["recall_bias"], "",
              "## Falsifier", "", d["falsifier"], "",
              f"Falsifier due (UTC): {d['falsifier_due_utc']}"]
    if data.get("shard"):
        lines += ["", "## Shard receipt", "", f"```json\n{json.dumps(data['shard'], indent=2)}\n```"]
    return "\n".join(lines) + "\n"


def render_wishlist(data: dict) -> str:
    lines = [f"# Wishlist, quattro {data['seed']}", "",
             "Wishlist to build a destiny: each item pulls a future quattro. "
             "Persistent ledger: ~/workspace/location-compiler/wishlist-ledger.json, "
             "read before corner selection; prior items persist until checked off. "
             "Clear-sky returns are actionable next run despite site cooldown "
             "(documented exception).", ""]
    report = data.get("wishlist_ledger") or {}
    by_id = {i["id"]: i for i in report.get("items", [])}
    if report.get("checked_off"):
        lines += ["## Checked off this run", ""]
        for item_id in report["checked_off"]:
            item = by_id.get(item_id, {})
            lines.append(f"- [x] {item.get('text', item_id)} "
                         f"(evidence: {item.get('evidence', 'satisfied')})")
        lines.append("")
    lines += ["## Open, carried into next quattro", ""]
    open_ids = report.get("still_open") or []
    if open_ids:
        for item_id in open_ids:
            item = by_id.get(item_id, {})
            tag = " [actionable: cooldown exception]" if item.get("actionable") else ""
            lines.append(f"- [ ] {item.get('text', item_id)}{tag}")
    else:
        lines += [f"- [ ] {item}" for item in data["destiny"]["wishlist"]]
    if report:
        lines += ["", f"Ledger: carried {len(report.get('carried_open', []))} open, "
                      f"checked off {len(report.get('checked_off', []))}, "
                      f"added {len(report.get('added', []))}, "
                      f"reopened {len(report.get('reopened', []))}, "
                      f"still open {len(report.get('still_open', []))}."]
    lines += ["", f"Magnet tags: {', '.join(DESTINY_TAGS)}",
              f"Falsifier due (UTC): {data['destiny']['falsifier_due_utc']}"]
    return "\n".join(lines) + "\n"


def shard_destiny(data: dict) -> dict:
    """Shard wishlist+destiny local and fleet, magnetized by destiny tags."""
    d = data["destiny"]
    wl = data.get("wishlist_ledger") or {}
    content = (f"Kaedra destiny, four corners quattro {data['seed']}. {d['statement']} "
               f"This quattro: {d['this_quattro']}. Signature {data['signature']}. "
               f"Wishlist ledger carried {wl.get('carried_open', [])}, checked off "
               f"{wl.get('checked_off', [])}, still open {wl.get('still_open', [])}. "
               f"Wishlist: {' | '.join(d['wishlist'])} "
               f"Recall bias: {d['recall_bias']} Falsifier: {d['falsifier']} "
               f"Due {d['falsifier_due_utc']}. Tags magnetized towards destiny.")
    receipt: dict = {"tags": DESTINY_TAGS}
    try:
        subprocess.run(["bash", str(Path.home() / "workspace/ollama/start-ollama.sh")],
                       capture_output=True, timeout=30)
        proc = subprocess.run(
            ["sh", "tools/nougen", "add", "--embed", "--tags",
             ",".join(DESTINY_TAGS), "--stdin"],
            input=content, capture_output=True, text=True, timeout=120,
            cwd=Path.home() / "workspace/nougenshards")
        receipt["local"] = "captured" if proc.returncode == 0 else f"failed: {proc.stderr[:200]}"
    except Exception as exc:
        receipt["local"] = f"failed: {exc}"
    try:
        args = {"title": f"Kaedra destiny four corners {data['seed']}",
                "content": content, "tags": DESTINY_TAGS}
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as fh:
            json.dump(args, fh)
            args_file = fh.name
        proc = subprocess.run(
            [sys.executable,
             str(Path.home() / "workspace/custom-connectors/custom.nougen-shards/bin/client.py"),
             "call-tool", "--name", "shards_capture", "--arguments-file", args_file],
            capture_output=True, text=True, timeout=90)
        Path(args_file).unlink(missing_ok=True)
        result = json.loads(proc.stdout)
        structured = result.get("structuredContent", {})
        receipt["fleet"] = (f"{structured.get('shard_id')}@db{structured.get('db_index')} "
                            f"blade only" if structured.get("shard_id")
                            else f"unparsed: {proc.stdout[:200]}")
    except Exception as exc:
        receipt["fleet"] = f"failed: {exc}"
    return receipt


def compile_quattro(seed: str, assignment: dict, eye_by_slot: dict, log: list[dict],
                    ledger: dict | None = None) -> dict:
    rng = random.Random(hashlib.sha256(f"quattro|{seed}".encode()).hexdigest())
    recent_sigs = {r.get("signature") for r in log[-SIGNATURE_COOLDOWN:]}
    for _ in range(50):
        facings = FACING_MODES[:]
        rng.shuffle(facings)
        corners = {}
        for slot, mode in zip(SLOTS, facings):
            a = assignment[slot]
            corners[slot] = compile_corner(seed, slot, a["corner"], a["site"],
                                           eye_by_slot[slot], mode, rng)
            if a.get("wishlist_action"):
                corners[slot]["wishlist_action"] = a["wishlist_action"]
                corners[slot]["cooldown_exception"] = bool(a.get("cooldown_exception"))
        signature = hashlib.sha256("|".join(
            f"{s}:{corners[s]['site']}:{corners[s]['phase']}:{corners[s]['facing_mode']}:"
            f"{corners[s]['anchor']}" for s in SLOTS).encode()).hexdigest()[:16]
        if signature not in recent_sigs:
            break
    data = {
        "seed": seed, "mode": "four-corners", "corners": corners,
        "sites": [corners[s]["site"] for s in SLOTS],
        "phases": [corners[s]["phase"] for s in SLOTS],
        "signature": signature,
        "skin_rule": "expose for deep brown skin, never lighten skin, separate with rim light and background",
        "compiled_at_utc": datetime.now(timezone.utc).isoformat(),
    }
    if ledger is not None:
        report = reconcile_wishlist_ledger(ledger, data)
        data["wishlist_ledger"] = {k: v for k, v in report.items() if k != "ledger"}
        data["wishlist_ledger"]["items"] = report["ledger"]["items"]
        data["wishlist_ledger"]["path"] = str(WISHLIST_LEDGER)
        data["destiny"] = build_destiny(data, report["open_texts"])
    else:
        data["destiny"] = build_destiny(data)
    return data


def render_brief_corners(data: dict) -> str:
    lines = ["# Location brief: four corners of the earth", "",
             f"Seed: {data['seed']} | Signature: {data['signature']} "
             "(usage-log cooldown, never the same quattro twice)",
             f"Skin rule: {data['skin_rule']}",
             "One corner per slot, each at its actual local timecode. Put each "
             "slot prompt_location beside prompt_pose and prompt_color.", ""]
    for slot in SLOTS:
        c = data["corners"][slot]
        lines += [
            f"## {slot}: {c['corner'].replace('_', ' ')} corner, {c['place']} ({c['site']})",
            "",
            f"- Actual local timecode: {c['local_time']} [{c['timezone']}]",
            f"- Phase: {c['phase']}" + (f" ({c['phase_label']})" if c["phase_label"] else "")
            + f" | Sun azimuth {c['sun']['azimuth_deg']:.0f} deg {c['sun']['azimuth_compass']}, "
            f"elevation {c['sun']['elevation_deg']:.1f} deg",
            f"- Weather: {c['weather_line']} | Coordinates (EYE): {c['lat']}, {c['lon']}",
            f"- Best light: {c['best_light']['recommendation']}",
            f"- Reference: {c['reference'].get('kind')}"
            + (f", credit {c['reference'].get('credit')}" if c["reference"].get("credit") else "")
            + (f", {c['reference'].get('note')}" if c["reference"].get("note") else "")
            + " (internal visual reference only, never railed or published as a look)",
            f"- Facing: {c['facing_mode']}, camera facing {c['camera_facing_deg']:.0f} deg "
            f"{c['camera_facing_compass']}",
        ]
        if c.get("wishlist_action"):
            lines.append(f"- Wishlist action: {c['wishlist_action']} selected from the "
                         f"persistent ledger"
                         + (" despite site cooldown (documented clear-sky exception)"
                            if c.get("cooldown_exception") else ""))
        lines += ["", c["prompt_location"], ""]
    return "\n".join(lines)


if __name__ == "__main__":
    raise SystemExit(main())
