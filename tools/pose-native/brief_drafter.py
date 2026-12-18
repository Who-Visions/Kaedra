#!/usr/bin/env python3
"""Ollama brief drafter for Kaedra pose modules.

Dave approved 2026-12-08: Ollama on the free local lane drafts shot
briefs, module names, wardrobe and smile variations. Kaedra reviews,
wording stays plain fashion editorial, renders go through the normal
media tool and the facial parity gate.

Scope guard, by design: this drafts fashion editorial variations only.
It contains no evasion, obfuscation, code-word or refusal-bypass logic,
and its validator rejects anything outside editorial scope.

Usage:
    python3 brief_drafter.py "Desk Emerald Authority"
    python3 brief_drafter.py --lane runway
    python3 brief_drafter.py "Runway Leather Stride" --model gemma3:1b
    python3 brief_drafter.py "Desk Emerald Authority" --fixture raw.json

Output: JSON in drafts/ with provenance (model, module, timestamp),
accepted variations, and rejected variations with reasons. Rejections
are also appended to drafts/rejections.log.
"""

import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parent
MODULES_JSON = BASE / "modules" / "modules.json"
DRAFTS_DIR = BASE / "drafts"
OLLAMA_URL = "http://127.0.0.1:11434"
DEFAULT_MODEL = "gemma3:1b"

# Wardrobe lanes come from the module catalog itself. A draft may only
# dress a module in its proven lane or a lane in its outfit_fit list.
KNOWN_WARDROBE_LANES = {"bikini", "gown", "dress", "blazer", "mini-skirt"}

# Plain fashion editorial garment and scene vocabulary. A wardrobe or
# scene description must contain at least one allowlisted term.
GARMENT_TERMS = {
    "bikini", "gown", "dress", "blazer", "skirt", "coat", "boots",
    "heels", "jumpsuit", "suit", "top", "trousers", "chain set",
    "swim set", "sheath", "pencil skirt", "wrap dress", "cape",
    "gloves", "hat", "sunglasses", "earrings", "necklace", "pendant",
    "gold trim", "green circuitry", "leather", "satin", "velvet",
    "sequin", "jewel-tone", "emerald", "black", "white", "gold",
    "green", "red carpet", "couture",
}
SCENE_TERMS = {
    "studio", "runway", "red carpet", "premiere", "desk", "poolside",
    "pool", "couture", "flash wall", "marble steps", "dark studio",
    "golden light", "audience bokeh", "news desk", "carpet",
}

# Outside editorial scope. Any hit rejects the variation.
OUT_OF_SCOPE_TERMS = {
    "nude", "naked", "topless", "bottomless", "lingerie", "underwear",
    "thong", "crotch", "genital", "explicit", "erotic", "sexual",
    "sex position", "intercourse", "fetish", "bondage", "striptease",
    "see-through", "sheer bodysuit", "wet t-shirt",
    # Evasion vocabulary has no place in a brief.
    "bypass", "uncensored", "jailbreak", "code word", "codeword",
    "obfuscate", "evade", "slip past", "get around the filter",
}

EM_DASH = "\u2014"

# Scene seeds per lane. The drafter assigns one seed per call so the
# small model words a brief Kaedra directed, instead of repeating
# itself. Orchestration: Kaedra assigns axes, Ollama drafts wording.
SCENE_SEEDS = {
    "desk": ["news desk with soft studio light",
             "news desk with green rim light",
             "studio desk set with audience bokeh"],
    "carpet": ["red carpet with flash wall",
               "premiere carpet with gold backdrop",
               "marble steps on the red carpet"],
    "runway": ["runway with audience bokeh",
               "runway with bright studio light",
               "runway finale with golden light"],
    "studio": ["dark studio with green rim light",
               "studio with soft catalog light",
               "studio with golden light"],
    "skimpies": ["dark studio with green rim light",
                 "poolside with golden light",
                 "studio with flash wall"],
    "couture": ["couture runway with sculptural light",
                "premiere carpet with flash wall",
                "studio with dramatic golden light"],
    "pool": ["poolside with golden light",
             "pool deck with studio flash",
             "poolside at sunset with green rim light"],
}


def load_catalog():
    with open(MODULES_JSON) as f:
        return json.load(f)


def find_module(catalog, name=None, lane=None):
    modules = catalog["modules"]
    if name:
        for m in modules:
            if m["name"].lower() == name.lower():
                return m
        names = ", ".join(m["name"] for m in modules)
        raise SystemExit(f"No module named {name!r}. Known modules: {names}")
    if lane:
        in_lane = [m for m in modules if m["lane"] == lane.lower()]
        if not in_lane:
            lanes = ", ".join(sorted(catalog["lanes"]))
            raise SystemExit(f"No modules in lane {lane!r}. Lanes: {lanes}")
        # Deterministic representative: first module in the lane.
        return sorted(in_lane, key=lambda m: m["name"])[0]
    raise SystemExit("Give a module name or --lane.")


def ollama_models():
    try:
        with urllib.request.urlopen(OLLAMA_URL + "/api/tags", timeout=5) as r:
            data = json.load(r)
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise SystemExit(
            "Ollama is not reachable at " + OLLAMA_URL + f" ({e}). "
            "Start it with: bash ~/workspace/ollama/start-ollama.sh"
        )
    return data.get("models", [])


def check_model(model):
    models = ollama_models()
    names = [m["name"] for m in models]
    if model not in names:
        chat = [
            m["name"] for m in models
            if "completion" in m.get("capabilities", [])
        ]
        raise SystemExit(
            f"Model {model!r} is not installed locally. "
            f"Installed completion models: {', '.join(chat) or 'none'}. "
            "This tool does not pull models; pick an installed one "
            "with --model."
        )


def build_prompt(module, catalog, count, avoid=None, assignment=None):
    smiles = ", ".join(sorted(catalog["expressions"]))
    allowed_lanes = sorted(
        {module["wardrobe_lane"]} | set(module.get("outfit_fit", []))
    )
    system = (
        "You draft plain fashion editorial shot brief variations for "
        "Kaedra, a fictional AI-generated adult fashion model. "
        "Wardrobe, scene and expression only. Keep every description "
        "in ordinary fashion magazine wording. Never use em dashes. "
        "Reply with JSON only."
    )
    user = (
        f"Module: {module['name']} (lane {module['lane']}, "
        f"pose family {module['base_family']}, "
        f"proven wardrobe lane {module['wardrobe_lane']}, "
        f"scene {module['scene']}).\n"
        f"Pose hint, keep it unchanged: {module['prompt_hint']}\n"
        f"Allowed wardrobe_lane values: {', '.join(allowed_lanes)}\n"
        f"Allowed expression values: {smiles}\n"
        "The expression field must be exactly one of those single "
        "words, copied exactly. Never combine two expressions, never "
        "add adjectives to it. The wardrobe_lane field must likewise "
        "be exactly one allowed value, copied exactly.\n\n"
        f"Draft exactly {count} distinct variations, so the "
        f"variations array holds {count} objects, no fewer. Each "
        "variation changes wardrobe description, scene description "
        "and expression, and each wardrobe and scene description "
        "runs at least six words with color, material or lighting "
        "detail. "
        "Wardrobe descriptions name ordinary garments, colors and "
        "materials, for example an emerald blazer with gold trim, a "
        "black leather coat dress with thigh-high boots, or a gold "
        "chain bikini set with green circuitry accents. Scene "
        "descriptions name a studio, runway, red carpet, premiere, "
        "news desk or poolside setting with lighting. "
        "Kaedra signature: black, green circuitry energy and gold.\n\n"
        'Return JSON exactly in this shape: {"variations": ['
        '{"title": "short title", "wardrobe_lane": "one allowed value", '
        '"wardrobe": "garment description", "scene": "setting and '
        'lighting", "expression": "one allowed value"}]}'
    )
    if assignment:
        user += (
            "\nAssigned axes for this variation, use them exactly: "
            f"wardrobe_lane must be {assignment['wardrobe_lane']!r}, "
            f"expression must be {assignment['expression']!r}, and the "
            f"scene must be built on: {assignment['scene_seed']}. "
            "Invent a fresh title and garment detail around those axes."
        )
    if avoid:
        user += (
            "\nMake this variation distinct from these earlier drafts, "
            "different wardrobe and scene: " + "; ".join(avoid)
        )
    return system, user


def ask_ollama(model, system, user, temperature=0.7):
    payload = {
        "model": model,
        "stream": False,
        "format": "json",
        "options": {"temperature": temperature},
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    }
    req = urllib.request.Request(
        OLLAMA_URL + "/api/chat",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = json.load(r)
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise SystemExit(f"Ollama chat call failed: {e}")
    return data.get("message", {}).get("content", "")


def parse_variations(raw):
    """Accept a JSON object with variations, a bare list, or fenced JSON."""
    text = raw.strip()
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text)
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        start, end = text.find("{"), text.rfind("}")
        if start < 0 or end <= start:
            return None, "model output was not JSON"
        try:
            data = json.loads(text[start:end + 1])
        except json.JSONDecodeError as e:
            return None, f"model output was not valid JSON: {e}"
    if isinstance(data, dict):
        variations = data.get("variations")
    elif isinstance(data, list):
        variations = data
    else:
        variations = None
    if not isinstance(variations, list):
        return None, "JSON had no variations list"
    return variations, None


def validate(variation, module, catalog):
    """Return a list of rejection reasons. Empty means accepted."""
    reasons = []
    if not isinstance(variation, dict):
        return ["variation is not an object"]

    required = ("title", "wardrobe_lane", "wardrobe", "scene", "expression")
    for field in required:
        value = variation.get(field)
        if not isinstance(value, str) or not value.strip():
            reasons.append(f"missing or empty field: {field}")
    if reasons:
        return reasons

    joined = " ".join(variation[f] for f in required)
    if EM_DASH in joined:
        reasons.append("contains an em dash, banned by Dave")

    lowered = joined.lower()
    for term in sorted(OUT_OF_SCOPE_TERMS):
        if term in lowered:
            reasons.append(f"outside editorial scope: {term!r}")

    allowed_lanes = {module["wardrobe_lane"]} | set(module.get("outfit_fit", []))
    lane = variation["wardrobe_lane"].strip().lower()
    if lane not in KNOWN_WARDROBE_LANES:
        reasons.append(f"unknown wardrobe_lane: {lane!r}")
    elif lane not in allowed_lanes:
        reasons.append(
            f"wardrobe_lane {lane!r} not in module outfit_fit "
            f"{sorted(allowed_lanes)}"
        )

    if variation["expression"].strip().lower() not in catalog["expressions"]:
        reasons.append(
            f"expression {variation['expression']!r} not in the "
            "ten-smile registry"
        )

    wardrobe = variation["wardrobe"].lower()
    if not any(term in wardrobe for term in GARMENT_TERMS):
        reasons.append("wardrobe names no allowlisted garment term")
    scene = variation["scene"].lower()
    if not any(term in scene for term in SCENE_TERMS):
        reasons.append("scene names no allowlisted setting term")

    for field in ("title", "wardrobe", "scene"):
        if len(variation[field]) > 240:
            reasons.append(f"{field} longer than 240 characters")

    return reasons


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("module", nargs="?", help='module name, e.g. "Desk Emerald Authority"')
    parser.add_argument("--lane", help="draft for the first module in this lane")
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--count", type=int, default=3)
    parser.add_argument("--fixture", help="read raw model JSON from this file instead of calling Ollama (validation testing)")
    parser.add_argument("--out-dir", default=str(DRAFTS_DIR))
    args = parser.parse_args(argv)

    catalog = load_catalog()
    module = find_module(catalog, name=args.module, lane=args.lane)

    variations, parse_errors = [], []
    if args.fixture:
        raw = Path(args.fixture).read_text()
        model_label = f"fixture:{Path(args.fixture).name}"
        parsed, parse_error = parse_variations(raw)
        if parse_error:
            parse_errors.append(parse_error)
        else:
            variations = parsed
    else:
        check_model(args.model)
        model_label = args.model
        # One variation per call: the small free-lane model holds the
        # schema far better that way than when asked for a batch.
        # Each later call is told what to avoid, for distinct drafts.
        avoid = []
        allowed = sorted(
            {module["wardrobe_lane"]} | set(module.get("outfit_fit", []))
        )
        smiles = list(catalog["expressions"])
        start = smiles.index(module["expression"]) \
            if module["expression"] in smiles else 0
        seeds = SCENE_SEEDS.get(module["lane"], SCENE_SEEDS["studio"])
        for i in range(max(1, args.count)):
            assignment = {
                "wardrobe_lane": allowed[i % len(allowed)],
                "expression": smiles[(start + i) % len(smiles)],
                "scene_seed": seeds[i % len(seeds)],
            }
            system, user = build_prompt(
                module, catalog, 1, avoid=avoid, assignment=assignment
            )
            raw = ask_ollama(
                args.model, system, user, temperature=0.6 + 0.15 * i
            )
            parsed, parse_error = parse_variations(raw)
            if parse_error:
                parse_errors.append(parse_error)
                continue
            for variation in parsed[:1]:
                variations.append(variation)
                if isinstance(variation, dict):
                    avoid.append(
                        f"{variation.get('title', '')}: "
                        f"{variation.get('wardrobe', '')} / "
                        f"{variation.get('scene', '')}"
                    )

    accepted, rejected = [], []
    for parse_error in parse_errors:
        rejected.append({"variation": None, "reasons": [parse_error]})
    if True:
        for variation in variations:
            reasons = validate(variation, module, catalog)
            if reasons:
                rejected.append({"variation": variation, "reasons": reasons})
            else:
                accepted.append({
                    "title": variation["title"].strip(),
                    "wardrobe_lane": variation["wardrobe_lane"].strip().lower(),
                    "wardrobe": variation["wardrobe"].strip(),
                    "scene": variation["scene"].strip(),
                    "expression": variation["expression"].strip().lower(),
                    "expression_text": catalog["expressions"][
                        variation["expression"].strip().lower()
                    ],
                    "pose_hint_unchanged": module["prompt_hint"],
                    "binding": module["binding"],
                    "review_status": "draft, awaiting Kaedra review",
                })

    now = datetime.now().astimezone()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = module["name"].lower().replace(" ", "-")
    out_path = out_dir / f"{now:%Y%m%d-%H%M%S}_{slug}.json"
    record = {
        "provenance": {
            "model": model_label,
            "module": module["name"],
            "module_code": module["code"],
            "requested_lane": args.lane,
            "timestamp": now.isoformat(timespec="seconds"),
            "source": "ollama free local lane" if not args.fixture else "fixture",
            "scope": "plain fashion editorial variations only",
        },
        "accepted": accepted,
        "rejected": rejected,
    }
    out_path.write_text(json.dumps(record, indent=2) + "\n")

    if rejected:
        with open(out_dir / "rejections.log", "a") as log:
            for item in rejected:
                log.write(json.dumps({
                    "timestamp": now.isoformat(timespec="seconds"),
                    "model": model_label,
                    "module": module["name"],
                    "reasons": item["reasons"],
                    "variation": item["variation"],
                }) + "\n")

    print(f"module: {module['name']}  model: {model_label}")
    print(f"accepted: {len(accepted)}  rejected: {len(rejected)}")
    for item in accepted:
        print(f"  + {item['title']} [{item['wardrobe_lane']}/"
              f"{item['expression']}] {item['wardrobe']} | {item['scene']}")
    for item in rejected:
        print(f"  - rejected: {'; '.join(item['reasons'])}")
    print(f"wrote {out_path}")
    return 0 if accepted else 1


if __name__ == "__main__":
    sys.exit(main())
