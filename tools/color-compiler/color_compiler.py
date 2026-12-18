#!/usr/bin/env python3
"""Kaedra color theory compiler.

Universally dynamic palettes at runtime: harmonies are generated in OKLCH
(perceptual lightness/chroma/hue), gamut-mapped to sRGB, checked with
CIEDE2000 distance and WCAG contrast, anchored to canon (purple shards,
green circuitry energy, gold finish, deep brown skin), and diversified by a
usage-log cooldown so the same quattro never repeats.

No palette is hard coded. Canon anchors are hue families with sampled
lightness/chroma ranges; trend colors enter as measured input (hex list or
image extraction) and are compiled, not copied slot for slot.
"""
from __future__ import annotations

import argparse
import colorsys
import hashlib
import json
import math
import os
import random
import sys
from dataclasses import dataclass, field, asdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
USAGE_LOG = ROOT / "usage-log.jsonl"

# NouGenAi site palette, pulled from nougenai.com/news by Dave 2026-12-10.
# Default canon. Guessed gold #E8B86D is retired, it came from another project.
SITE_PALETTE = {
    "neon_green": "#39FF88",  # site main color, subject word, operative captions
    "emerald": "#10B981",     # buttons, borders, avatar ring, underline
    "gold": "#CFAF5A",        # glows, rings, bullets, key number, source credit
    "obsidian": "#05050A",    # background
    "text": "#EDEDED",        # body text, off-white
}
# Canon hue families (OKLCH hue degrees), anchored to SITE_PALETTE.
# Ranges, not fixed swatches, for garment colorways.
CANON = {
    "shard_purple": {"hue": 292, "hue_jitter": 14, "L": (0.30, 0.52), "C": (0.13, 0.24),
                     "role_hint": "shards are purple"},
    "circuitry_green": {"hue": 155, "hue_jitter": 8, "L": (0.50, 0.80), "C": (0.10, 0.24),
                        "role_hint": "NouGenAi green circuitry energy, rim and fill light"},
    "gold": {"hue": 85, "hue_jitter": 6, "L": (0.62, 0.85), "C": (0.08, 0.17),
             "role_hint": "gold finish, hardware and trim"},
}
# Declared reference only for garment-vs-skin separation checks.
# Not a measurement of Kaedra and never a target to lighten toward.
SKIN_REFERENCE_HEX = "#5a3428"

HARMONIES = {
    "complementary": [0, 180],
    "analogous": [-32, 0, 32],
    "triadic": [0, 120, 240],
    "split_complementary": [0, 150, 210],
    "tetradic_rectangle": [0, 60, 180, 240],
    "tetradic_square": [0, 90, 180, 270],
    "monochromatic": [0, 0, 0],
}
HARMONY_ORDER = list(HARMONIES)


# ---------- basic conversions ----------

def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError(f"bad hex color: {h!r}")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb_to_hex(rgb) -> str:
    return "#" + "".join(f"{max(0, min(255, round(c))):02x}" for c in rgb)


def srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def linear_to_srgb(c: float) -> float:
    c = max(0.0, c)
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def rgb_to_lab(rgb) -> tuple[float, float, float]:
    r, g, b = (srgb_to_linear(c / 255) for c in rgb)
    x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
    y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.00000
    z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = f(x), f(y), f(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))


def delta_e_2000(lab1, lab2) -> float:
    """CIEDE2000. Validated in tests against Sharma/Wu/Dalal pair 1."""
    L1, a1, b1 = lab1
    L2, a2, b2 = lab2
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2)
    Cb = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7))) if Cb else 0.0
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    def hp(ap, b):
        if ap == 0 and b == 0:
            return 0.0
        h = math.degrees(math.atan2(b, ap))
        return h + 360 if h < 0 else h
    h1p, h2p = hp(a1p, b1), hp(a2p, b2)
    dLp, dCp = L2 - L1, C2p - C1p
    if C1p * C2p == 0:
        dhp = 0.0
    elif abs(h2p - h1p) <= 180:
        dhp = h2p - h1p
    elif h2p - h1p > 180:
        dhp = h2p - h1p - 360
    else:
        dhp = h2p - h1p + 360
    dHp = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dhp) / 2)
    Lbp, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    if C1p * C2p == 0:
        hbp = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hbp = (h1p + h2p) / 2
    elif h1p + h2p < 360:
        hbp = (h1p + h2p + 360) / 2
    else:
        hbp = (h1p + h2p - 360) / 2
    T = (1 - 0.17 * math.cos(math.radians(hbp - 30))
         + 0.24 * math.cos(math.radians(2 * hbp))
         + 0.32 * math.cos(math.radians(3 * hbp + 6))
         - 0.20 * math.cos(math.radians(4 * hbp - 63)))
    dtheta = 30 * math.exp(-(((hbp - 275) / 25) ** 2))
    Rc = 2 * math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7)) if Cbp else 0.0
    Sl = 1 + 0.015 * (Lbp - 50) ** 2 / math.sqrt(20 + (Lbp - 50) ** 2)
    Sc, Sh = 1 + 0.045 * Cbp, 1 + 0.015 * Cbp * T
    Rt = -math.sin(math.radians(2 * dtheta)) * Rc
    return math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2
                     + Rt * (dCp / Sc) * (dHp / Sh))


def delta_e_hex(h1: str, h2: str) -> float:
    return delta_e_2000(rgb_to_lab(hex_to_rgb(h1)), rgb_to_lab(hex_to_rgb(h2)))


# OKLCH (Ottosson). Matrices from the Oklab reference implementation.
def rgb_to_oklch(rgb) -> tuple[float, float, float]:
    r, g, b = (srgb_to_linear(c / 255) for c in rgb)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (x ** (1 / 3) if x >= 0 else -((-x) ** (1 / 3)) for x in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    C = math.hypot(a, bb)
    H = math.degrees(math.atan2(bb, a)) % 360
    return L, C, H


def oklch_to_rgb(L: float, C: float, H: float):
    """Returns (rgb tuple 0-255 floats, in_gamut bool)."""
    a = C * math.cos(math.radians(H))
    b = C * math.sin(math.radians(H))
    l = L + 0.3963377774 * a + 0.2158037573 * b
    m = L - 0.1055613458 * a - 0.0638541728 * b
    s = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l ** 3, m ** 3, s ** 3
    r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    lin = (r, g, bb)
    in_gamut = all(-0.001 <= c <= 1.001 for c in lin)
    return tuple(linear_to_srgb(c) * 255 for c in lin), in_gamut


def oklch_to_hex(L: float, C: float, H: float) -> str:
    """Gamut-map by chroma reduction at constant L and H (hue preserved)."""
    lo, hi = 0.0, C
    rgb, ok = oklch_to_rgb(L, C, H)
    if ok:
        return rgb_to_hex(rgb)
    for _ in range(24):
        mid = (lo + hi) / 2
        _, ok = oklch_to_rgb(L, mid, H)
        if ok:
            lo = mid
        else:
            hi = mid
    rgb, _ = oklch_to_rgb(L, lo, H)
    return rgb_to_hex(rgb)


def relative_luminance(rgb) -> float:
    r, g, b = (srgb_to_linear(c / 255) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(h1: str, h2: str) -> float:
    l1, l2 = relative_luminance(hex_to_rgb(h1)), relative_luminance(hex_to_rgb(h2))
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def wcag_grade(ratio: float) -> str:
    if ratio >= 7:
        return "AAA"
    if ratio >= 4.5:
        return "AA"
    if ratio >= 3:
        return "AA-large"
    return "fail"


# ---------- palette model ----------

@dataclass
class Swatch:
    role: str            # dominant / secondary / accent / trim / background / lighting
    hex: str
    share: int           # 60-30-10 style proportion percent
    oklch: list
    source: str          # trend / canon:shard_purple / harmony:<type> / sampled

@dataclass
class Palette:
    slot: str
    harmony: str
    base_hue: float
    swatches: list = field(default_factory=list)
    checks: dict = field(default_factory=dict)
    prompt_color: str = ""

    def signature(self) -> str:
        hues = sorted(round(s.oklch[2] / 10) * 10 for s in self.swatches if s.role != "background")
        return f"{self.harmony}:{'/'.join(str(h) for h in hues)}"


def make_swatch(role, L, C, H, share, source) -> Swatch:
    hx = oklch_to_hex(L, C, H % 360)
    L2, C2, H2 = rgb_to_oklch(hex_to_rgb(hx))
    return Swatch(role, hx, share, [round(L2, 3), round(C2, 3), round(H2, 1)], source)


def canon_swatch(rng: random.Random, family: str, role: str, share: int,
                 L_bias: float = 0.0) -> Swatch:
    spec = CANON[family]
    H = spec["hue"] + rng.uniform(-spec["hue_jitter"], spec["hue_jitter"])
    L = rng.uniform(*spec["L"]) + L_bias
    L = max(0.12, min(0.85, L))
    C = rng.uniform(*spec["C"])
    return make_swatch(role, L, C, H, share, f"canon:{family}")


def harmony_swatches(rng, base_hex, harmony, roles_shares, source_prefix, start=0):
    """Rotate base hue in OKLCH. Monochromatic varies lightness instead."""
    L0, C0, H0 = rgb_to_oklch(hex_to_rgb(base_hex))
    offsets = HARMONIES[harmony]
    out = []
    for i, (role, share) in enumerate(roles_shares):
        off = offsets[(i + start) % len(offsets)]
        if harmony == "monochromatic":
            L = max(0.15, min(0.9, L0 + (i - 1) * rng.uniform(0.16, 0.26)))
            C = max(0.03, C0 * rng.uniform(0.55, 1.0))
            H = H0 + rng.uniform(-6, 6)
        else:
            # Perceptual lightness steps keep rotated hues from reading flat.
            L = max(0.18, min(0.88, L0 + rng.choice([-1, 1]) * rng.uniform(0.0, 0.18) if i else L0))
            C = max(0.04, min(0.27, C0 * rng.uniform(0.7, 1.1)))
            H = H0 + off + rng.uniform(-5, 5)
        out.append(make_swatch(role, L, C, H, share, f"{source_prefix}:{harmony}"))
    return out


def check_palette(p: Palette) -> dict:
    by_role = {s.role: s for s in p.swatches}
    dom = by_role.get("dominant")
    checks = {}
    if dom:
        # Label text legibility on the dominant garment color.
        for ink in ("#ffffff", "#111111"):
            r = contrast_ratio(dom.hex, ink)
            checks[f"text_{ink}_on_dominant"] = {"ratio": round(r, 2), "grade": wcag_grade(r)}
        best = max(("#ffffff", "#111111"), key=lambda i: contrast_ratio(dom.hex, i))
        checks["best_label_ink"] = best
        # Garment vs deep brown skin separation: too close reads muddy,
        # near-white dominant risks washout under studio light.
        de = delta_e_hex(dom.hex, SKIN_REFERENCE_HEX)
        checks["dominant_vs_skin_deltaE"] = round(de, 1)
        checks["skin_separation"] = ("muddy-risk" if de < 18 else
                                     "washout-risk" if dom.oklch[0] > 0.9 else "clear")
        checks["dominant_chroma"] = dom.oklch[1]
        checks["saturation"] = "over-saturated-risk" if dom.oklch[1] > 0.25 else "balanced"
    acc = by_role.get("accent")
    if dom and acc:
        checks["dominant_vs_accent_deltaE"] = round(delta_e_hex(dom.hex, acc.hex), 1)
    bg = by_role.get("background")
    if dom and bg:
        r = contrast_ratio(dom.hex, bg.hex)
        checks["dominant_vs_background"] = {"ratio": round(r, 2), "grade": wcag_grade(r)}
    return checks


def background_swatch(rng, dominant_hex, hue_hint=None):
    """Studio background sampled for separation from the dominant garment."""
    dom_L = rgb_to_oklch(hex_to_rgb(dominant_hex))[0]
    for _ in range(40):
        L = rng.uniform(0.72, 0.9) if dom_L < 0.45 else rng.uniform(0.1, 0.3)
        H = hue_hint if hue_hint is not None else rng.uniform(0, 360)
        sw = make_swatch("background", L, rng.uniform(0.01, 0.04), H, 0, "sampled-neutral")
        if delta_e_hex(sw.hex, dominant_hex) > 25:
            return sw
    return sw


ROLE_WORDS = {
    "dominant": "main garment color",
    "secondary": "secondary garment color",
    "accent": "accent color",
    "trim": "gold hardware and trim",
    "background": "studio background",
    "lighting": "rim and fill light color",
}

def prompt_line(p: Palette) -> str:
    parts = []
    for s in p.swatches:
        parts.append(f"{ROLE_WORDS.get(s.role, s.role)} {s.hex} ({s.share} percent)")
    return ("Colorway, " + p.harmony.replace("_", " ") + " harmony: " + "; ".join(parts)
            + ". Expose for deep brown skin, never lighten skin tone, keep skin texture, "
              "green circuitry rim light where the slot calls for it.")


# ---------- dynamic trio compilation ----------

def recent_signatures(cooldown: int) -> list[str]:
    if not USAGE_LOG.exists() or cooldown <= 0:
        return []
    lines = USAGE_LOG.read_text().strip().splitlines()[-cooldown:]
    sigs = []
    for ln in lines:
        try:
            sigs.extend(json.loads(ln).get("signatures", []))
        except json.JSONDecodeError:
            continue
    return sigs


SLOTS=("mimic","premium","two_piece","lingerie")
FREQUENCY_WINDOW_RUNS=12
def frequency_ledger(window_runs=FREQUENCY_WINDOW_RUNS):
    """Rolling harmony frequency over the last N logged runs, location
    cooldown style. weight = 1/(1+excess over fair share); overused
    harmonies are sampled later in the weighted shuffle."""
    from collections import Counter
    counts=Counter(); runs=0
    if USAGE_LOG.exists() and window_runs>0:
        for ln in USAGE_LOG.read_text().strip().splitlines()[-window_runs:]:
            try: entry=json.loads(ln)
            except json.JSONDecodeError: continue
            runs+=1
            hs=entry.get("harmonies")
            if isinstance(hs,dict): counts.update(hs.values())
            elif isinstance(hs,list): counts.update(hs)
            else: counts.update(sig.split(":")[0] for sig in entry.get("signatures",[]))
    total=sum(counts.values()); expected=total/len(HARMONIES) if total else 0
    weights={h:round(1.0/(1.0+max(0.0,counts.get(h,0)-expected)),4) for h in HARMONIES}
    return {"window_runs":window_runs,"runs_counted":runs,
      "harmony_counts":{h:counts.get(h,0) for h in HARMONIES},
      "expected_per_harmony":round(expected,2),"harmony_weights":weights,
      "overused_harmonies":[h for h in HARMONIES if expected and counts.get(h,0)>expected*1.5],
      "penalty":"weight=1/(1+max(0,count-expected)) over last %d runs"%window_runs}
def _weighted_order(rng,items,weights):
    return sorted(items,key=lambda h: rng.random()**(1.0/max(weights.get(h,1.0),1e-9)),reverse=True)
def compile_quattro(trend: str, trend_colors: list[str], seed_text: str,
                 cooldown: int = 72, log: bool = True) -> dict:
    """Four distinct colorways: mimic (trend-led), premium (canon-led),
    two_piece swim (trend-canon bridge), lingerie (canon intimate, lace satin).
    Runtime sampled, cooldown checked."""
    if not trend_colors:
        raise ValueError("trend_colors required: pass --colors or extract from an image")
    seed = int(hashlib.sha256(seed_text.encode()).hexdigest()[:12], 16)
    rng = random.Random(seed)
    recent = set(recent_signatures(cooldown))

    # Harmony assignment: weighted shuffle penalizing overused harmonies
    # from the rolling frequency ledger; all four slots differ.
    ledger_before = frequency_ledger()
    order = _weighted_order(rng, HARMONY_ORDER[:], ledger_before["harmony_weights"])
    harmonies = {"mimic": order[0], "premium": order[1], "two_piece": order[2], "lingerie": order[3]}

    base_trend = trend_colors[0]
    palettes: dict[str, Palette] = {}

    for attempt in range(60):
        r = random.Random(seed + attempt * 7919)
        palettes = {}

        # Mimic: faithful to trend build colors, harmony extends them.
        mimic = Palette("mimic", harmonies["mimic"], rgb_to_oklch(hex_to_rgb(base_trend))[2])
        mimic.swatches = harmony_swatches(
            r, base_trend, harmonies["mimic"],
            [("dominant", 60), ("secondary", 30), ("accent", 10)], "trend")
        # Keep measured trend colors present where supplied.
        for i, hx in enumerate(trend_colors[:3]):
            L, C, H = rgb_to_oklch(hex_to_rgb(hx))
            role = ["dominant", "secondary", "accent"][i]
            mimic.swatches[i] = make_swatch(role, L, C, H, mimic.swatches[i].share, "trend-measured")
        mimic.swatches.append(canon_swatch(r, "gold", "trim", 5))
        mimic.swatches.append(background_swatch(r, mimic.swatches[0].hex))
        palettes["mimic"] = mimic

        # Premium: canon-led. Purple shards dominant, green circuitry accent,
        # gold trim, harmony sampled around the purple anchor.
        purple = canon_swatch(r, "shard_purple", "dominant", 60)
        premium = Palette("premium", harmonies["premium"], purple.oklch[2])
        premium.swatches = [purple]
        ext = harmony_swatches(r, purple.hex, harmonies["premium"],
                               [("secondary", 30)], "canon:shard_purple", start=1)
        premium.swatches += ext
        premium.swatches.append(canon_swatch(r, "circuitry_green", "accent", 10))
        premium.swatches.append(canon_swatch(r, "gold", "trim", 5))
        premium.swatches.append(canon_swatch(r, "circuitry_green", "lighting", 0, L_bias=0.1))
        premium.swatches.append(background_swatch(r, purple.hex, purple.oklch[2]))
        palettes["premium"] = premium

        # Two-piece: bridge. Trend hue pulled toward canon by harmony choice,
        # green circuitry and gold carried over, higher lightness for swim set.
        bridge_base = max(trend_colors, key=lambda hx: rgb_to_oklch(hex_to_rgb(hx))[1])
        two = Palette("two_piece", harmonies["two_piece"], rgb_to_oklch(hex_to_rgb(bridge_base))[2])
        two.swatches = harmony_swatches(
            r, bridge_base, harmonies["two_piece"],
            [("dominant", 55), ("secondary", 30), ("accent", 15)], "trend-bridge")
        # Lift dominant lightness a touch, cap chroma against neon failure.
        d = two.swatches[0]
        two.swatches[0] = make_swatch("dominant", min(0.75, d.oklch[0] + 0.06),
                                      max(0.07, min(0.22, d.oklch[1])), d.oklch[2], 55, d.source)
        two.swatches.append(canon_swatch(r, "gold", "trim", 5))
        two.swatches.append(canon_swatch(r, "circuitry_green", "lighting", 0, L_bias=0.1))
        two.swatches.append(background_swatch(r, two.swatches[0].hex))
        palettes["two_piece"] = two


        # Lingerie: canon intimate. Deep shard purple lace field pulled darker
        # than premium, satin secondary, green circuitry accent, gold trim.
        lace = canon_swatch(r, "shard_purple", "dominant", 55, L_bias=-0.14)
        ling = Palette("lingerie", harmonies["lingerie"], lace.oklch[2])
        ling.swatches = [lace]
        ling.swatches += harmony_swatches(r, lace.hex, harmonies["lingerie"],
                               [("secondary", 30), ("accent", 15)], "canon:lingerie-lace-satin", start=1)
        ling.swatches.append(canon_swatch(r, "gold", "trim", 5))
        ling.swatches.append(canon_swatch(r, "circuitry_green", "lighting", 0, L_bias=0.05))
        ling.swatches.append(background_swatch(r, lace.hex, lace.oklch[2]))
        palettes["lingerie"] = ling

        sigs = [p.signature() for p in palettes.values()]
        doms = [next(s.hex for s in p.swatches if s.role == "dominant")
                for p in palettes.values()]
        distinct = all(delta_e_hex(doms[i], doms[j]) > 12
                       for i in range(len(doms)) for j in range(i + 1, len(doms)))
        if distinct and not any(s in recent for s in sigs):
            break
        # Rotate harmonies and resample: never emit a repeat quattro.
        order = order[1:] + order[:1]
        harmonies = {"mimic": order[0], "premium": order[1], "two_piece": order[2], "lingerie": order[3]}
    else:
        raise RuntimeError("could not compile a distinct quattro outside cooldown")

    for p in palettes.values():
        p.checks = check_palette(p)
        p.prompt_color = prompt_line(p)

    result = {
        "trend": trend,
        "seed_text": seed_text,
        "compiled_at": datetime.now(timezone.utc).isoformat(),
        "trend_colors_input": trend_colors,
        "palettes": {k: asdict(v) for k, v in palettes.items()},
        "signatures": [p.signature() for p in palettes.values()],
        "cooldown_checked": cooldown,
        "frequency_ledger": {"before": ledger_before},
    }
    if log:
        with USAGE_LOG.open("a") as fh:
            fh.write(json.dumps({"trend": trend, "seed_text": seed_text,
                                 "signatures": result["signatures"],
                                 "harmonies": {k: v.harmony for k, v in palettes.items()},
                                 "at": result["compiled_at"]}) + "\n")
        result["frequency_ledger"]["after"] = frequency_ledger()
        (USAGE_LOG.parent / "frequency-ledger.json").write_text(
            json.dumps(result["frequency_ledger"], indent=1))
    return result


# ---------- trend color extraction ----------

def extract_colors(image_path: str, k: int = 5, merge_delta_e: float = 8.0) -> list[dict]:
    """Median-cut first pass, then seeded k-means in Lab, merged by CIEDE2000.
    Deterministic for a given image. Returns weighted swatches."""
    from PIL import Image
    img = Image.open(image_path).convert("RGB")
    img.thumbnail((160, 160))
    pixels = list(img.getdata())
    # Median-cut boxes.
    boxes = [pixels]
    while len(boxes) < k * 3:
        boxes.sort(key=lambda bx: max(
            max(p[c] for p in bx) - min(p[c] for p in bx) for c in range(3)), reverse=True)
        box = boxes.pop(0)
        if len(box) < 2:
            boxes.append(box)
            break
        ranges = [max(p[c] for p in box) - min(p[c] for p in box) for c in range(3)]
        ch = ranges.index(max(ranges))
        box.sort(key=lambda p: p[ch])
        mid = len(box) // 2
        boxes += [box[:mid], box[mid:]]
    centers_rgb = [tuple(sum(p[c] for p in bx) / len(bx) for c in range(3)) for bx in boxes if bx]
    # Seeded k-means in Lab from median-cut centers (deterministic init).
    labs = [rgb_to_lab(p) for p in pixels[::7]]
    centers = [rgb_to_lab(c) for c in centers_rgb[:k]]
    for _ in range(30):
        groups = [[] for _ in centers]
        for lab in labs:
            j = min(range(len(centers)),
                    key=lambda i: sum((lab[c] - centers[i][c]) ** 2 for c in range(3)))
            groups[j].append(lab)
        new = [tuple(sum(g[c] for g in grp) / len(grp) for c in range(3)) if grp else centers[i]
               for i, grp in enumerate(groups)]
        if all(abs(new[i][c] - centers[i][c]) < 0.05 for i in range(len(centers)) for c in range(3)):
            centers = new
            break
        centers = new
    counts = [len(g) for g in groups]
    total = sum(counts) or 1
    # Lab center back to hex via nearest sampled pixel (avoids inverse Lab code).
    out = []
    for center, count in sorted(zip(centers, counts), key=lambda t: -t[1]):
        nearest = min(pixels[::7], key=lambda p: delta_e_2000(rgb_to_lab(p), center))
        hx = rgb_to_hex(nearest)
        if any(delta_e_hex(hx, o["hex"]) < merge_delta_e for o in out):
            continue
        out.append({"hex": hx, "weight": round(count / total, 3),
                    "lab": [round(c, 1) for c in center]})
    return out[:k]


# ---------- outputs ----------

def swatch_sheet(result: dict, out_path: str) -> str:
    from PIL import Image, ImageDraw
    slots = list(SLOTS)
    W, row_h, label_w = 1200, 190, 210
    img = Image.new("RGB", (W, row_h * len(slots) + 70), (16, 14, 20))
    d = ImageDraw.Draw(img)
    d.text((24, 22), f"Kaedra color compiler: {result['trend']}  seed {result['seed_text']}",
           fill=(240, 235, 220))
    y = 70
    for slot in slots:
        p = result["palettes"][slot]
        d.text((24, y + 8), slot.replace("_", "-"), fill=(255, 255, 255))
        d.text((24, y + 30), p["harmony"].replace("_", " "), fill=(180, 175, 200))
        x = label_w
        sw = [s for s in p["swatches"]]
        total_share = sum(max(s["share"], 6) for s in sw)
        for s in sw:
            w = int((W - label_w - 24) * max(s["share"], 6) / total_share)
            d.rectangle([x, y, x + w - 4, y + 110], fill=hex_to_rgb(s["hex"]))
            ink = (255, 255, 255) if contrast_ratio(s["hex"], "#ffffff") >= contrast_ratio(s["hex"], "#111111") else (17, 17, 17)
            d.text((x + 8, y + 8), {"background": "bg", "lighting": "light"}.get(s["role"], s["role"]), fill=ink)
            d.text((x + 8, y + 28), s["hex"], fill=ink)
            d.text((x + 8, y + 48), f"{s['share']}%", fill=ink)
            x += w
        chk = p["checks"]
        d.text((label_w, y + 122),
               f"skin separation {chk.get('skin_separation')} deltaE {chk.get('dominant_vs_skin_deltaE')}  "
               f"label ink {chk.get('best_label_ink')}  saturation {chk.get('saturation')}",
               fill=(200, 195, 215))
        y += row_h
    img.save(out_path)
    return out_path


def brief_markdown(result: dict) -> str:
    lines = [f"# Color brief: {result['trend']}", "",
             f"Seed: {result['seed_text']}  Compiled: {result['compiled_at']}",
             f"Trend colors in: {', '.join(result['trend_colors_input'])}", ""]
    for slot in SLOTS:
        p = result["palettes"][slot]
        lines += [f"## {slot.replace('_', '-')} ({p['harmony'].replace('_', ' ')})", ""]
        for s in p["swatches"]:
            lines.append(f"- {s['role']}: {s['hex']} {s['share']}% "
                         f"OKLCH {s['oklch']} source {s['source']}")
        lines += ["", "Checks: " + json.dumps(p["checks"]), "",
                  "Render prompt color line:", p["prompt_color"], ""]
    led = result.get("frequency_ledger", {}).get("before", {})
    if led:
        lines += [f"Frequency ledger (last {led['window_runs']} runs): counts "
                  f"{led['harmony_counts']}, overused {led['overused_harmonies'] or 'none'}, "
                  "penalized by weight 1/(1+excess).", ""]
    lines.append("Canon site palette nougenai.com/news: neon #39FF88 main, emerald #10B981, gold #CFAF5A, obsidian #05050A, text #EDEDED; shards purple. "
                 "Expose for deep brown skin, never lighten. Green rim and fill light on premium, two-piece and lingerie. Lingerie slot: plain editorial lace and satin, deep U, premium shelf finish.")
    return "\n".join(lines) + "\n"


# ---------- CLI ----------

def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Kaedra color theory compiler")
    sub = ap.add_subparsers(dest="cmd", required=True)

    t = sub.add_parser("quattro", aliases=["trio"], help="compile four distinct colorways")
    t.add_argument("trend")
    t.add_argument("--colors", default="", help="comma hex list, measured trend colors")
    t.add_argument("--image", default="", help="extract trend colors from this image instead")
    t.add_argument("--seed", default="", help="seed text, default trend plus UTC hour")
    t.add_argument("--out", default="", help="output dir")
    t.add_argument("--cooldown", type=int, default=72)
    t.add_argument("--no-log", action="store_true")

    e = sub.add_parser("extract", help="extract weighted trend colors from an image")
    e.add_argument("image")
    e.add_argument("-k", type=int, default=5)

    h = sub.add_parser("harmony", help="one harmony from a base hex")
    h.add_argument("base")
    h.add_argument("type", choices=sorted(HARMONIES))

    c = sub.add_parser("contrast", help="WCAG contrast between two hex colors")
    c.add_argument("a"); c.add_argument("b")

    args = ap.parse_args(argv)

    if args.cmd == "contrast":
        r = contrast_ratio(args.a, args.b)
        print(json.dumps({"a": args.a, "b": args.b, "ratio": round(r, 2),
                          "grade": wcag_grade(r), "deltaE2000": round(delta_e_hex(args.a, args.b), 2)}))
        return 0
    if args.cmd == "extract":
        print(json.dumps(extract_colors(args.image, args.k), indent=2))
        return 0
    if args.cmd == "harmony":
        rng = random.Random(0)
        sw = harmony_swatches(rng, args.base, args.type,
                              [("dominant", 60), ("secondary", 30), ("accent", 10)], "harmony")
        print(json.dumps([asdict(s) for s in sw], indent=2))
        return 0

    colors = [c.strip() for c in args.colors.split(",") if c.strip()]
    if args.image:
        colors = [o["hex"] for o in extract_colors(args.image, 5)] or colors
    seed = args.seed or f"{args.trend} {datetime.now(timezone.utc):%Y-%m-%d %H}"
    result = compile_quattro(args.trend, colors, seed, cooldown=args.cooldown, log=not args.no_log)
    out_dir = Path(args.out) if args.out else ROOT / "out" / seed.replace(" ", "-").replace("/", "-")
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "palettes.json").write_text(json.dumps(result, indent=2))
    (out_dir / "color-brief.md").write_text(brief_markdown(result))
    swatch_sheet(result, str(out_dir / "swatches.png"))
    print(json.dumps({"out": str(out_dir), "signatures": result["signatures"],
                      "harmonies": {k: v["harmony"] for k, v in result["palettes"].items()},
                      "dominants": {k: next(s["hex"] for s in v["swatches"] if s["role"] == "dominant")
                                    for k, v in result["palettes"].items()}}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

compile_trio=compile_quattro  # back-compat alias, now four slots
