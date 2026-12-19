"""Universal creator system: gates that run, not willpower scaffolding.

One config schema. Brand, subject, accounts and surfaces resolve at
runtime from config, so rebranding is a config change, never a code hunt.
Nothing in this module knows who the subject is.

What a course teaches as habits, this enforces as gates:
- an account refuses a post whose topic breaks its declared embedding
- on-screen text may not repeat the spoken hook
- money stories carry a number, a timeframe and a constraint
- AI disclosure and moderation run before anything is called ready
- contracts flag perpetual usage and long exclusivity
- every planned post carries its token cost at real ledger rates
"""
from __future__ import annotations
import json, re
from dataclasses import dataclass, field
from pathlib import Path

# Platform mechanics are data, so a new platform is a config entry too.
DEFAULT_PLATFORMS = {
    "instagram": {"judges": "account", "embedding_strict": True,
                  "name_plate_max": 64, "bio_max": 150,
                  "moderation_sensitive": ["swim", "lingerie"],
                  "disclosure": "ai_label"},
    "tiktok": {"judges": "video", "embedding_strict": False,
               "name_plate_max": 30, "bio_max": 80,
               "moderation_sensitive": ["swim", "lingerie"],
               "disclosure": "ai_label"},
    "youtube": {"judges": "video", "embedding_strict": False,
                "name_plate_max": 50, "bio_max": 1000,
                "moderation_sensitive": [],
                "disclosure": "altered_content"},
    "website": {"judges": "page", "embedding_strict": False,
                "name_plate_max": 80, "bio_max": 2000,
                "moderation_sensitive": [], "disclosure": "site_notice"},
}

@dataclass
class Result:
    fails: list = field(default_factory=list)
    warns: list = field(default_factory=list)
    notes: list = field(default_factory=list)
    @property
    def ok(self): return not self.fails
    def merge(self, o):
        self.fails += o.fails; self.warns += o.warns; self.notes += o.notes
        return self
    def as_dict(self): return {"ok": self.ok, "fails": self.fails,
                               "warns": self.warns, "notes": self.notes}

def load_config(path):
    cfg = json.loads(Path(path).read_text())
    cfg.setdefault("platforms", {})
    for k, v in DEFAULT_PLATFORMS.items():
        cfg["platforms"].setdefault(k, v)
    r = validate_config(cfg)
    if not r.ok: raise ValueError("; ".join(r.fails))
    return cfg

def validate_config(cfg):
    r = Result()
    for k in ("brand", "subject", "accounts", "surfaces", "ledger"):
        if k not in cfg: r.fails.append(f"config missing {k}")
    if r.fails: return r
    surfaces = set(cfg["surfaces"])
    for name, a in cfg["accounts"].items():
        if a["platform"] not in cfg["platforms"]:
            r.fails.append(f"{name}: unknown platform {a['platform']}")
        if a.get("surface") not in surfaces:
            r.fails.append(f"{name}: unknown surface {a.get('surface')}")
        p = cfg["platforms"].get(a["platform"], {})
        if p.get("embedding_strict") and len(a.get("topics", [])) != 1:
            r.fails.append(f"{name}: {a['platform']} builds one embedding "
                           f"per account, declare exactly one topic, got {a.get('topics')}")
    led = cfg["ledger"]
    if not led.get("tokens") or led.get("flat_usd") is None:
        r.fails.append("ledger needs real tokens and flat_usd from a tracked day")
    return r

# ---- account registry -------------------------------------------------
def check_embedding(cfg, account, post):
    r, a = Result(), cfg["accounts"][account]
    p = cfg["platforms"][a["platform"]]
    topic = post["topic"]
    if topic in a.get("denied_topics", []):
        r.fails.append(f"{account}: '{topic}' is denied on this account by design")
    if p["embedding_strict"] and topic not in a["topics"]:
        r.fails.append(f"{account}: {a['platform']} embedding is "
                       f"'{a['topics'][0]}', a '{topic}' post would blur it for every future post")
    elif not p["embedding_strict"] and a.get("topics") and topic not in a["topics"]:
        r.warns.append(f"{account}: '{topic}' is off the declared mix, "
                       f"allowed because {a['platform']} judges each {p['judges']} alone")
    return r

# ---- name plate and bio ------------------------------------------------
def build_profile(cfg, account):
    a = cfg["accounts"][account]; s = cfg["surfaces"][a["surface"]]
    p = cfg["platforms"][a["platform"]]; subj = cfg["subject"]
    plate = f"{subj['name']} | {s['search_term']}"
    bio = " ".join(x for x in [subj["spine"], s["edge"],
                               cfg["brand"].get("contact_email", ""),
                               s.get("cta", "")] if x)
    r = Result()
    if len(plate) > p["name_plate_max"]:
        r.fails.append(f"name plate {len(plate)} over {a['platform']} limit {p['name_plate_max']}")
    if s["search_term"].lower() not in plate.lower():
        r.fails.append("name plate must carry what people search, not a cute title")
    email = cfg["brand"].get("contact_email", "")
    if not email or email not in bio:
        r.fails.append("contact email belongs in bio text; desktop scouts can't see the button")
    if len(bio) > p["bio_max"]:
        r.warns.append(f"bio {len(bio)} chars over {a['platform']} limit {p['bio_max']}, trim before use")
    if s.get("cta") and cfg["brand"].get("owned_domain", "") not in s["cta"]:
        r.warns.append("call to action should point somewhere the brand owns")
    return {"account": account, "name_plate": plate, "bio": bio, "check": r.as_dict()}

# ---- hook layering ------------------------------------------------------
def _words(t): return set(re.findall(r"[a-z0-9']+", t.lower()))
def check_hook(post, repeat_threshold=0.6):
    r, h = Result(), post.get("hook", {})
    for layer in ("visual", "text", "audio"):
        if not h.get(layer): r.fails.append(f"hook missing {layer} layer in the first three seconds")
    if h.get("text") and h.get("audio"):
        a, b = _words(h["text"]), _words(h["audio"])
        sim = len(a & b) / max(1, len(a))
        if sim >= repeat_threshold:
            r.fails.append(f"on-screen text repeats the spoken line ({sim:.0%} of its words); layers must add, not echo")
    if post.get("voiceover"):
        r.fails.append("voiceover format is refused in this config's house rules" if post.get("no_voiceover", True) else "")
        r.fails = [f for f in r.fails if f]
    return r

# ---- packaging ------------------------------------------------------------
MONEY = re.compile(r"\$\s?\d[\d,.]*\s?(?:k|m|million|billion|/day|a day|per day)?", re.I)
TIME = re.compile(r"\b(?:\d+\s?(?:minutes?|hours?|days?|weeks?|months?|years?)|overnight|in a (?:day|week|month)|twelve days|one day|a day)\b", re.I)
def check_packaging(cfg, post):
    r = Result(); title = post.get("title", "")
    formats = cfg.get("money_formats", ["money_story", "long_form_ledger"])
    if post.get("format") in formats:
        if not MONEY.search(title): r.fails.append("packaging: no money number in the title")
        if not (TIME.search(title) or TIME.search(post.get("subtitle", ""))):
            r.fails.append("packaging: no timeframe")
        cons = cfg.get("constraints", [])
        if not any(c.lower() in (title + " " + post.get("subtitle","")).lower() for c in cons):
            r.fails.append(f"packaging: no constraint named (one of {cons})")
        if r.ok: r.notes.append("money number + timeframe + constraint, the shape every outlier winner shared")
    if re.search(r"\bhow to\b", title, re.I) and post.get("format") != "tutorial":
        r.warns.append("generic how-to framing loses to specific receipts in this niche")
    if len(title) > 70: r.warns.append(f"title {len(title)} chars, will truncate in browse")
    return r

def outlier_evidence(v, min_views=500_000, max_subs=10_000):
    """Views against audience size. Missing subs means the gate cannot run."""
    if v.get("subscribers") is None:
        return {"pass": False, "why": "subscriber count missing, the gate can't run on half a fraction"}
    ratio = v["views"] / max(1, v["subscribers"])
    ok = v["views"] >= min_views and v["subscribers"] <= max_subs
    return {"pass": ok, "views_per_sub": round(ratio, 1),
            "why": "the idea did the work, not the audience" if ok else "distribution may explain it"}

# ---- disclosure and moderation ---------------------------------------------
def preflight(cfg, account, post):
    r = Result(); a = cfg["accounts"][account]; p = cfg["platforms"][a["platform"]]
    if post.get("ai_generated", True):
        if not post.get("disclosure"):
            r.fails.append(f"AI disclosure missing; {a['platform']} wants {p['disclosure']}")
        elif post["disclosure"] != p["disclosure"]:
            r.warns.append(f"disclosure '{post['disclosure']}' differs from {a['platform']} '{p['disclosure']}'")
    if post.get("recreates_other_creator"):
        r.fails.append("recreating another creator's video is reused-content risk; make the original version")
    if not post.get("original", True):
        r.fails.append("not declared original; inauthentic content policy is aimed exactly here")
    tags = set(post.get("tags", []))
    hit = tags & set(p["moderation_sensitive"])
    if hit:
        r.warns.append(f"{a['platform']} moderation sensitive {sorted(hit)}: human review, expect limited reach, never auto-post")
        if post.get("auto_post"): r.fails.append("auto-posting moderation-sensitive material is refused")
    if post.get("grave") and not post.get("owner_approved"):
        r.fails.append("grave story waits for the owner's yes")
    return r

# ---- brand contracts ---------------------------------------------------------
def check_contract(c):
    r = Result()
    if c.get("usage") == "perpetual":
        r.fails.append("perpetual usage rights: red flag, price by term or walk")
    if not c.get("usage_term_days") and c.get("usage") != "perpetual":
        r.warns.append("no usage term stated")
    if c.get("exclusivity_days", 0) > 30:
        r.warns.append(f"exclusivity {c['exclusivity_days']} days, past thirty costs extra and blocks the category")
    if c.get("revisions") is None: r.warns.append("revisions uncapped")
    if not c.get("payment_terms"): r.warns.append("no payment terms")
    if c.get("whitelisting") and not c.get("whitelisting_fee"):
        r.warns.append("whitelisting included free; paid amplification is a separate line")
    if c.get("ai_disclosure_removed"):
        r.fails.append("contract asks to remove AI disclosure; refused")
    return r

# ---- real token cost -----------------------------------------------------------
def post_cost(cfg, tokens, cached_pct=None):
    """Priced from a real tracked ledger day in config, never invented rates."""
    led = cfg["ledger"]
    flat_rate = led["flat_usd"] / led["tokens"]
    mem_rate = led["memory_usd"] / led["tokens"]
    return {"tokens": tokens, "cash_usd": led.get("cash_usd", 0),
            "flat_api_equivalent_usd": round(tokens * flat_rate, 2),
            "with_memory_usd": round(tokens * mem_rate, 2),
            "estimated_saved_usd": round(tokens * (flat_rate - mem_rate), 2),
            "basis": f"{led['date']}: {led['tokens']:,} tokens, ${led['flat_usd']} flat, "
                     f"${led['memory_usd']} with memory, {led.get('cached_pct')}% cached. "
                     f"API-rate equivalent, not a bill. Token count is the post's declared production budget."}

# ---- existing tooling, wired not duplicated --------------------------------------
def check_production(cfg, post, caption_registry=None):
    r = Result()
    if post.get("format") in ("short", "news_short", "long_form_ledger", "money_story"):
        t = post.get("caption_template")
        if not t: r.fails.append("no caption template selected from the landed registry")
        elif caption_registry is not None and t not in caption_registry:
            r.fails.append(f"caption template '{t}' is not in the registry")
        if post.get("burned_text") and t and "move-clear" not in t and "suppress" not in t:
            r.warns.append("footage carries burned text; pick a move-clear or suppress-clean variation")
        if not post.get("edit_loop"):
            r.warns.append("no edit-loop diff sheet yet; the agent watches its own edit before ready")
    if post.get("broll") and not post.get("credits"):
        r.fails.append("B-roll without credits and source on every shot")
    return r

def load_caption_registry(path):
    d = json.loads(Path(path).read_text())
    items = d.get("templates", d)
    if isinstance(items, dict): return set(items)
    return {i["name"] for i in items}

# ---- packet ------------------------------------------------------------------------
def make_packet(cfg, account, post, caption_registry=None):
    r = Result()
    for fn in (lambda: check_embedding(cfg, account, post),
               lambda: check_hook(post),
               lambda: check_packaging(cfg, post),
               lambda: preflight(cfg, account, post),
               lambda: check_production(cfg, post, caption_registry)):
        r.merge(fn())
    a = cfg["accounts"][account]
    pkt = {"account": account, "platform": a["platform"], "surface": a["surface"],
           "profile": build_profile(cfg, account), "post": post,
           "gates": r.as_dict(), "ready": r.ok,
           "posted": False, "account_exists": a.get("exists", False)}
    if post.get("tokens"): pkt["cost"] = post_cost(cfg, post["tokens"])
    else: pkt["gates"]["warns"].append("no token budget declared, cost unknown")
    if post.get("outlier"): pkt["outlier_evidence"] = outlier_evidence(post["outlier"])
    if a["platform"] == "youtube":
        pkt["upload_checklist"] = ["upload unlisted", "wait for auto-dub languages",
                                   "keyword filename, description and tags from the same research",
                                   "altered-content disclosure", "then public, only on the owner's yes"]
    return pkt
