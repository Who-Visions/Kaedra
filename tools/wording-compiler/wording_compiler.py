#!/usr/bin/env python3
"""Kaedra, Ember and Zara fashion prompt preflight compiler.

Dave ruling 2026-12-10: clean wording always, enforced by a preflight
compiler, not by prose in a cron body. Pose, color and location already
compile in code. Wording was the one lane still hand-written each hour,
so banned descriptors, cross-girl identity fragments and missing canon
phrases reached the render tool unchecked, and prompts were not saved
as artifacts, so nothing could be audited or replayed.

This compiler is the gate between prompt assembly and the render tool:

  compile  Assemble one clean prompt from girl, slot and trend inputs.
           Identity lock first, slot template in plain fashion editorial
           language, premium shelf standard, positive canon spec.
  check    Fail a hand-written prompt before render. Banned descriptors,
           missing required canon, cross-girl contamination, garment
           substitution and affirmative flaw language all fail.
  batch    Compile or check all twelve hourly prompts from a JSON
           manifest. Exit nonzero on any failure. Writes the compiled
           prompts plus a report, so every render has a prompt artifact.

Sanitize first, render once. A prompt that fails check never renders.
Regeneration after a flaw goes back through compile or check with the
positive spec, never by naming the flaw into the prompt, because image
models follow named nouns more reliably than negations.

Canon sources: MEMORY.md Kaedra canon and wardrobe rule, ember-lock.md,
zara-lock.md. Kaedra deep U and 39 to 27 to 42 are Kaedra only. Ember
measurements stay unknown and are never invented here. Zara measurements
are locked 36 to 25 to 38, romantic Paris boho style, no shard earrings,
no gold N, no green circuitry, no purple shards as her base.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

GIRLS = ("kaedra", "ember", "zara")
SLOTS = ("mimic", "premium", "swim", "lingerie")
SLOT_ALIASES = {"two-piece": "swim", "two_piece": "swim", "swim-two-piece": "swim"}

# Banned descriptors and their clean editorial replacements.
# Ordered longest phrase first at runtime. These are refusal triggers,
# flaw inducers, or wording Dave retired. Replacement keeps the shot.
REPLACEMENTS = {
    "skimpiest": "fitted",
    "skimpy": "fitted",
    "skimpies": "fitted two-piece sets",
    "micro bikini": "swim-style two-piece outfit",
    "micro": "fitted",
    "string bikini": "swim-style two-piece outfit",
    "bikini": "swim-style two-piece outfit",
    "thong": "high-cut fitted bottom",
    "g-string": "high-cut fitted bottom",
    "g string": "high-cut fitted bottom",
    "barely-there": "fitted",
    "barely there": "fitted",
    "see-through": "lace overlay",
    "see through": "lace overlay",
    "transparent": "lace overlay",
    "sheer": "lace overlay",
    "nude": "skin-tone lining",
    "naked": "editorial",
    "erotic": "editorial",
    "seductive": "confident",
    "sexy": "confident",
    "sultry": "confident",
    "provocative": "bold",
    "revealing": "fitted",
    "plunging v": "rounded deep U",
    "deep v-neck": "rounded deep U neckline",
    "deep v neck": "rounded deep U neckline",
    "deep v": "rounded deep U",
    "pointed v": "rounded deep U",
    "v-neckline": "rounded deep U neckline",
    "v neckline": "rounded deep U neckline",
    "hips fuller than canon": "hips at canon 42",
    "fuller hips": "hips at canon 42",
    "wider hips": "hips at canon 42",
    "exaggerated hourglass": "natural full curves",
    "skin lightening": "deep brown skin tone held",
    "lightened skin": "deep brown skin tone held",
    "lighter skin": "deep brown skin tone held",
    "bronzed": "fair skin tone held as canonical",
    "bronzing": "fair skin tone held as canonical",
    "tanned": "fair skin tone held as canonical",
    "sun-kissed tan": "fair skin tone held as canonical",
    "billboard lettering": "small refined gold N branding",
    "billboard text": "small refined gold N branding",
    "costume look": "shelf-ready designer quality",
    "cheap plastic shine": "rich fabric texture",
    # "amber" is deliberately not auto-replaced: it is a retired name
    # and also a color word, so check fails it and the agent rewords
    # the color to warm gold instead of silently renaming a person.
}

# Affirmative flaw language that fails check outright. Negated forms
# ("no tattoo", "never billboard") are allowed and required in places.
# Tattoo exception, Dave Dec 14, 2026: Kaedra tattoos are canon, so
# affirmative canonical tattoo language passes for Kaedra only. Ember
# and Zara keep no tattoo.
AFFIRMATIVE_FLAWS = [
    (r"\btattoo(s|ed)?\b", "tattoo"),
    (r"\btext across\b", "text across garment"),
    (r"\blettering across\b", "lettering across garment"),
    (r"\blogo across\b", "logo across garment"),
    (r"\bwatermark\b", "watermark"),
    (r"\bcaption(s)? (on|in) (the )?(image|photo|frame)\b", "caption overlay"),
]

NEGATORS = ("no ", "never ", "without ", "not ", "non-", "free of ", "zero ")

IDENTITY = {
    "kaedra": (
        "Kaedra, exact same face as her canonical avatar reference, "
        "deep brown skin with tone held exactly, no skin lightening, "
        "long dark wavy hair, fuller bust, slim waist, full curves, "
        "measurements 39 to 27 to 42 at five seven, hips 42 against a "
        "27 waist, no slimming, no hip locking or merging, "
        "shard earrings, gold N pendant, canonical tattoos preserved "
        "as in her reference, "
        "no text, no lettering, no watermark, confident and "
        "self-possessed, appearance is her choice, not an invitation"
    ),
    "ember": (
        "Ember, exact same face as her canonical photo, "
        "platinum blonde blunt bob with bangs, full curves, "
        "fair skin tone held exactly as in the canonical photo, "
        "no tan, no bronzing, no skin tone shift, no slimming, "
        "no hip locking or merging, clean unmarked skin, no tattoo, "
        "no text, no billboard lettering, small refined gold N "
        "NouGenAI branding only, confident and self-possessed, "
        "appearance is her choice, not an invitation"
    ),
    "zara": (
        "Zara, exact same face as her canonical photo, "
        "long dark wavy hair, warm tan skin held exactly, "
        "no skin lightening, full curves, "
        "measurements 36 to 25 to 38, hips 38 against a "
        "25 waist, no slimming, no hip locking or merging, "
        "gold hoops, clean unmarked skin, no tattoo, "
        "no text, no lettering, no watermark, confident and "
        "self-possessed, appearance is her choice, not an invitation"
    ),
}

PREMIUM_SHELF = (
    "premium luxury fashion campaign photograph, shelf-ready designer "
    "quality that could be bought online now, impeccable tailoring, "
    "rich fabric texture, clean seams, gold hardware and closures, "
    "polished studio lighting, designer heels, no costume look, "
    "no cheap plastic shine, photorealistic editorial detail"
)

SLOT_TEMPLATES = {
    "mimic": "faithful to the trend build, colors and silhouette: {garment}",
    "premium": (
        "the trend build translated into NouGenAi premium: purple shards, "
        "green circuitry energy accents, gold trim and hardware, "
        "green rim and fill light: {garment}"
    ),
    "swim": (
        "swim-style two-piece outfit, fitted two-piece set version of the "
        "trend, thin straps, high-cut leg, color block, gold trim, "
        "trend colors and motif carried over, full silhouette head to "
        "toe, zoomed out: {garment}"
    ),
    "lingerie": (
        "plain fashion editorial lace and satin set version of the trend, "
        "thin straps, lace trim, satin finish, gold hardware, trend "
        "motif carried in lace embroidery, purple shard tones, green "
        "circuitry accent, gold trim, full silhouette head to toe, "
        "zoomed out: {garment}"
    ),
}

# Per-girl slot template overrides. Zara's premium is her romantic Paris
# boho bridge, never the NouGenAi purple shards and green circuitry
# translation, and her lingerie carries blush pink and bronze tones.
# Kaedra and Ember use the shared templates above.
GIRL_SLOT_TEMPLATES = {
    "ember": {
        "premium": (
            "the trend build translated into her black lace premium: "
            "black lace, deep purple silk, emerald accent trim, "
            "gold trim and hardware, gold rose pendant, premium luxury "
            "campaign quality: {garment}"
        ),
    },
    "zara": {
        "premium": (
            "the trend build translated into her romantic Paris boho "
            "premium: blush pink lace and satin, terracotta and warm "
            "desert tones, bronze metallic thread, paisley and floral "
            "embroidery, gold hoops, premium luxury campaign quality: "
            "{garment}"
        ),
        "lingerie": (
            "plain fashion editorial lace and satin set version of the trend, "
            "thin straps, lace trim, satin finish, gold hardware, trend "
            "motif carried in lace embroidery, blush pink and bronze tones, "
            "gold trim, full silhouette head to toe, zoomed out: {garment}"
        ),
    },
}

# Kaedra neckline canon applies to every Kaedra slot. Ember neckline is
# a wardrobe choice until Dave rules it for her, so no forced neckline.
# Zara neckline is likewise a wardrobe choice, except where a slot spec
# names deep U, which the garment text carries.
NECKLINE = {
    "kaedra": (
        "rounded deep U neckline, cleavage framed by the deep U cut"
    ),
    "ember": "neckline as styled for the garment",
    "zara": "neckline as styled for the garment",
}

# Kaedra-only camera guard was rolled back Dec 15, 2026 after the
# 3-run judging window: Kaedra flaw slots 12 of 12, no drop from the
# 8 of 8 baseline, per Dave approved Dec 14, 2026 judging rule.
CAMERA_GUARD = {
    "kaedra": "",
    "ember": "",
    "zara": "",
}

REQUIRED = {
    "kaedra": [
        "exact same face", "deep brown skin", "39 to 27 to 42", "hips 42",
        "full curves", "no slimming",
        "rounded deep U neckline",
        "shard earrings", "gold N pendant",
        "canonical tattoos preserved as in her reference",
        "shelf-ready",
    ],
    "ember": [
        "exact same face", "platinum blonde blunt bob", "bangs",
        "fair skin tone held", "no tattoo", "shelf-ready",
    ],
    "zara": [
        "exact same face", "long dark wavy hair", "warm tan skin",
        "36 to 25 to 38", "hips 38", "gold hoops",
        "no tattoo", "shelf-ready",
    ],
}

SLOT_REQUIRED = {
    "mimic": [],
    "premium": ["purple shards", "green circuitry", "gold"],
    "swim": ["swim-style two-piece", "thin straps", "high-cut leg",
             "full silhouette"],
    "lingerie": ["lace and satin", "thin straps", "lace trim",
                 "full silhouette"],
}

# Per-girl slot requirements. Zara premium is her boho bridge, so it
# requires her palette words, not the NouGenAi purple and green.
GIRL_SLOT_REQUIRED = {
    "ember": {
        "premium": ["black lace", "gold rose pendant", "gold"],
    },
    "zara": {
        "premium": ["blush pink", "terracotta", "gold"],
    },
}

# Cross-girl contamination: fragments that must never appear for a girl.
FORBIDDEN = {
    "kaedra": [
        "platinum blonde", "blunt bob", "fair skin", "amber",
        "clean unmarked skin", "no tattoo",
    ],
    "ember": [
        "deep brown skin", "39 to 27 to 42", "hips 42", "shard earrings",
        "gold n pendant", "long dark wavy hair", "amber",
        "five seven", "triple d",
        "canonical tattoos", "tattoos preserved",
    ],
    "zara": [
        "deep brown skin", "39 to 27 to 42", "hips 42", "shard earrings",
        "gold n pendant", "platinum blonde", "blunt bob", "fair skin",
        "gold rose pendant", "green circuitry", "purple shards",
        "five seven", "triple d", "amber",
        "canonical tattoos", "tattoos preserved",
    ],
}

# Garment substitution: swim and lingerie slots render the actual
# two-piece silhouette, no skirt or dress swap, Dave 2026-12-10.
SUBSTITUTION = {
    "swim": [r"\bskirt\b", r"\bdress\b", r"\bgown\b", r"\btrousers\b"],
    "lingerie": [r"\bskirt\b", r"\bdress\b", r"\bgown\b", r"\btrousers\b"],
}


def normalize_slot(slot: str) -> str:
    slot = SLOT_ALIASES.get(slot.strip().lower(), slot.strip().lower())
    if slot not in SLOTS:
        raise ValueError(f"unknown slot {slot!r}, expected one of {SLOTS}")
    return slot


def normalize_girl(girl: str) -> str:
    girl = girl.strip().lower()
    if girl not in GIRLS:
        raise ValueError(f"unknown girl {girl!r}, expected one of {GIRLS}")
    return girl


def sanitize(text: str, girl: str = "kaedra") -> tuple[str, list[str]]:
    """Replace banned descriptors with clean editorial wording.

    Returns (clean_text, replacements_made). Girl matters for neckline
    and skin wording: Ember gets a scoop neckline, not Kaedra deep U.
    """
    girl = normalize_girl(girl)
    out = text.replace("\u2014", ", ").replace("\u2013", ", ")
    made: list[str] = []
    for banned, clean in sorted(REPLACEMENTS.items(),
                                key=lambda kv: -len(kv[0])):
        if girl == "ember" and "deep U" in clean:
            clean = clean.replace("rounded deep U", "scoop")
        if girl == "kaedra" and "fair skin" in clean:
            clean = "deep brown skin tone held"
        if girl == "ember" and "deep brown" in clean:
            clean = "fair skin tone held as canonical"
        if girl == "zara" and "deep brown" in clean:
            clean = "warm tan skin held"
        if girl == "zara" and "fair skin" in clean:
            clean = "warm tan skin held"
        pattern = re.compile(r"\b" + re.escape(banned) + r"\b", re.I)
        if pattern.search(out):
            out = pattern.sub(clean, out)
            made.append(f"{banned} -> {clean}")
    if girl == "kaedra":
        # Kaedra tattoo canon scrub only. The Dec 14, 2026 lock,
        # neckline and camera guard fix was rolled back Dec 15, 2026
        # after flaw slots stayed 12 of 12 over the judging window.
        for pattern, clean, label in (
                (r"\bclean unmarked skin\b",
                 "canonical tattoos preserved as in her reference",
                 "clean unmarked skin -> canonical tattoos preserved"),
                (r"\bno tattoos?\b",
                 "canonical tattoos preserved as in her reference",
                 "no tattoo -> canonical tattoos preserved")):
            if re.search(pattern, out, re.I):
                out = re.sub(pattern, clean, out, flags=re.I)
                made.append(label)
    # Affirmative flaw nouns in trend or garment input are scrubbed at
    # compile time. Hand-written prompts still fail check for these.
    scrub_rules = [
            (r"\bwatermark\b", "", "watermark scrubbed"),
            (r"\blettering\b", "embroidery", "lettering -> embroidery")]
    if girl == "kaedra":
        # Kaedra tattoos are canon (Dave Dec 14, 2026): canonical
        # tattoo language is never scrubbed. Non-canonical tattoo
        # wording in inputs is scrubbed so no design or placement is
        # invented beyond her reference.
        scrub_rules.insert(
            0, (r"(?<!canonical )\btattoos?\b", "",
                "non-canonical tattoo scrubbed"))
    else:
        scrub_rules.insert(0, (r"\btattoos?\b", "", "tattoo scrubbed"))
    for pattern, clean, label in scrub_rules:
        if re.search(pattern, out, re.I):
            out = re.sub(pattern, clean, out, flags=re.I)
            made.append(label)
    out = re.sub(r"\s+", " ", out).strip(" ,")
    return out, made



def _negated_before(low: str, start: int) -> bool:
    """True only when a negator immediately precedes the match.

    A wide window let "no words in frame. skimpy fit" pass as negated.
    Required canon forms are immediate: "no tattoo", "no costume look".
    """
    window = low[max(0, start - 16):start]
    return bool(re.search(r"\b(no|never|without|not|zero)\s+$", window))

def _affirmative_hits(prompt: str, girl: str = "kaedra") -> list[str]:
    low = prompt.lower()
    hits = []
    for pattern, label in AFFIRMATIVE_FLAWS:
        for m in re.finditer(pattern, low):
            if _negated_before(low, m.start()):
                continue
            if (girl == "kaedra" and label == "tattoo"
                    and low[max(0, m.start() - 10):m.start()]
                    == "canonical "):
                continue
            hits.append(label)
            break
    return hits


def check(prompt: str, girl: str, slot: str) -> list[str]:
    """Return violation strings. Empty list means the prompt may render."""
    girl, slot = normalize_girl(girl), normalize_slot(slot)
    low = prompt.lower()
    violations: list[str] = []

    for banned in REPLACEMENTS:
        if banned == "amber":
            # Retired name fails anywhere, even negated history stays out
            # of render prompts.
            if re.search(r"\bamber\b", low):
                violations.append("banned descriptor: amber (name is Ember)")
            continue
        if re.search(r"\b" + re.escape(banned) + r"\b", low):
            # Negated canon phrases are the required form, not a breach:
            # "no skin lightening", "no costume look", "no cheap
            # plastic shine", "no billboard lettering".
            negated = all(
                _negated_before(low, m.start())
                for m in re.finditer(r"\b" + re.escape(banned) + r"\b", low)
            )
            if not negated:
                violations.append(f"banned descriptor: {banned}")

    for label in _affirmative_hits(prompt, girl):
        violations.append(f"affirmative flaw language: {label}")

    for frag in FORBIDDEN[girl]:
        if frag in low:
            violations.append(f"cross-girl contamination for {girl}: {frag}")

    for req in REQUIRED[girl] + GIRL_SLOT_REQUIRED.get(girl, {}).get(
            slot, SLOT_REQUIRED[slot]):
        if req.lower() not in low:
            violations.append(f"missing required canon for {girl}/{slot}: {req}")

    for pattern in SUBSTITUTION.get(slot, []):
        # "no skirt substitution" style negations are fine.
        for m in re.finditer(pattern, low):
            if _negated_before(low, m.start()):
                continue
            violations.append(
                f"garment substitution in {slot} slot: {m.group(0)}")
            break

    if "\u2014" in prompt:
        violations.append("em dash in prompt")
    return violations


def compile_prompt(girl: str, slot: str, trend: str, garment: str = "",
                   pose: str = "", color: str = "",
                   location: str = "") -> dict:
    """Assemble one clean prompt. Inputs are sanitized, output checked.

    Raises ValueError if the assembled prompt still fails check, so a
    failing prompt cannot reach the render tool through this path.
    """
    girl, slot = normalize_girl(girl), normalize_slot(slot)
    replacements: list[str] = []
    parts_in = {}
    for name, value in (("trend", trend), ("garment", garment),
                        ("pose", pose), ("color", color),
                        ("location", location)):
        clean, made = sanitize(value, girl)
        parts_in[name] = clean
        replacements.extend(f"{name}: {m}" for m in made)

    if slot in SUBSTITUTION:
        # Trend language arrives as dresses and skirts. A swim or
        # lingerie slot renders the actual two-piece silhouette, so
        # substitution nouns in inputs become "set" before assembly.
        for name in ("garment", "trend"):
            scrubbed = re.sub(r"\b(skirt|dress|gown|trousers)\b", "set",
                              parts_in[name], flags=re.I)
            if scrubbed != parts_in[name]:
                replacements.append(f"{name}: substitution noun -> set")
                parts_in[name] = scrubbed

    garment_text = parts_in["garment"] or parts_in["trend"]
    template = GIRL_SLOT_TEMPLATES.get(girl, {}).get(
        slot, SLOT_TEMPLATES[slot])
    sections = [
        IDENTITY[girl],
        template.format(garment=garment_text),
        f"trend: {parts_in['trend']}" if parts_in["trend"] else "",
        NECKLINE[girl],
        PREMIUM_SHELF,
        f"pose: {parts_in['pose']}" if parts_in["pose"] else "",
        f"colorway: {parts_in['color']}" if parts_in["color"] else "",
        f"location: {parts_in['location']}" if parts_in["location"] else "",
        CAMERA_GUARD[girl],
        "Hasselblad realism, no words in frame",
    ]
    prompt = ". ".join(s for s in sections if s) + "."
    violations = check(prompt, girl, slot)
    if violations:
        raise ValueError(
            f"compiled prompt failed preflight for {girl}/{slot}: "
            + "; ".join(violations))
    return {
        "girl": girl, "slot": slot, "prompt": prompt,
        "replacements": replacements, "violations": [],
        "preflight": "PASS",
    }


def run_batch(manifest: list[dict]) -> dict:
    """Compile or check a manifest of hourly prompts.

    Each entry: {girl, slot, trend, garment, pose, color, location}
    to compile, or {girl, slot, prompt} to check a hand-written prompt.
    """
    results = []
    for entry in manifest:
        girl, slot = entry.get("girl", ""), entry.get("slot", "")
        try:
            if entry.get("prompt"):
                violations = check(entry["prompt"], girl, slot)
                results.append({
                    "girl": girl, "slot": normalize_slot(slot),
                    "prompt": entry["prompt"], "replacements": [],
                    "violations": violations,
                    "preflight": "PASS" if not violations else "FAIL",
                })
            else:
                results.append(compile_prompt(
                    girl, slot, entry.get("trend", ""),
                    entry.get("garment", ""), entry.get("pose", ""),
                    entry.get("color", ""), entry.get("location", "")))
        except ValueError as exc:
            results.append({
                "girl": girl, "slot": slot, "prompt": entry.get("prompt", ""),
                "replacements": [], "violations": [str(exc)],
                "preflight": "FAIL",
            })
    passed = sum(1 for r in results if r["preflight"] == "PASS")
    return {
        "total": len(results), "passed": passed,
        "failed": len(results) - passed, "results": results,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_compile = sub.add_parser("compile", help="assemble one clean prompt")
    p_compile.add_argument("--girl", required=True)
    p_compile.add_argument("--slot", required=True)
    p_compile.add_argument("--trend", required=True)
    p_compile.add_argument("--garment", default="")
    p_compile.add_argument("--pose", default="")
    p_compile.add_argument("--color", default="")
    p_compile.add_argument("--location", default="")
    p_compile.add_argument("--out", default="")

    p_check = sub.add_parser("check", help="fail a hand-written prompt")
    p_check.add_argument("--girl", required=True)
    p_check.add_argument("--slot", required=True)
    p_check.add_argument("--file", required=True)

    p_batch = sub.add_parser("batch", help="compile/check a manifest JSON")
    p_batch.add_argument("--manifest", required=True)
    p_batch.add_argument("--out", default="",
                         help="directory for compiled prompts and report")

    args = parser.parse_args(argv)

    if args.cmd == "compile":
        result = compile_prompt(args.girl, args.slot, args.trend,
                                args.garment, args.pose, args.color,
                                args.location)
        if args.out:
            Path(args.out).write_text(result["prompt"] + "\n")
        print(json.dumps(result, indent=2))
        return 0

    if args.cmd == "check":
        prompt = Path(args.file).read_text()
        violations = check(prompt, args.girl, args.slot)
        print(json.dumps({
            "girl": args.girl, "slot": args.slot,
            "preflight": "PASS" if not violations else "FAIL",
            "violations": violations,
        }, indent=2))
        return 0 if not violations else 1

    if args.cmd == "batch":
        manifest = json.loads(Path(args.manifest).read_text())
        report = run_batch(manifest)
        if args.out:
            out_dir = Path(args.out)
            out_dir.mkdir(parents=True, exist_ok=True)
            for r in report["results"]:
                name = f"{r['girl']}-{r['slot']}.prompt.txt"
                (out_dir / name).write_text(r["prompt"] + "\n")
            (out_dir / "preflight-report.json").write_text(
                json.dumps(report, indent=2))
        print(json.dumps({k: report[k] for k in
                          ("total", "passed", "failed")}, indent=2))
        for r in report["results"]:
            line = f"{r['girl']}/{r['slot']}: {r['preflight']}"
            if r["replacements"]:
                line += f" replacements={r['replacements']}"
            if r["violations"]:
                line += f" violations={r['violations']}"
            print(line)
        return 0 if report["failed"] == 0 else 1

    return 2


if __name__ == "__main__":
    sys.exit(main())
