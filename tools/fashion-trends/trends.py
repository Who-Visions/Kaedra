#!/usr/bin/env python3
"""Fashion-trends ingestion service.

Expanding, versioned trend store for the NouGenShards style:
local SQLite + FTS5 here, fleet MCP capture as the durable store
(see README.md for the shard step).

Usage:
  python3 trends.py init
  python3 trends.py ingest --source exa --query "viral fashion trends" [--num-results 5]
  python3 trends.py ingest-all
  python3 trends.py list [--verdict hot] [--limit 20]
  python3 trends.py search "leather skirt"
  python3 trends.py stats
  python3 trends.py show <trend-id>

Stdlib only. No secrets in this file: keys travel through the stored
connector helpers (exa.py, news client.py, rapidapi verify.py).
"""
import argparse
import hashlib
import json
import math
import os
import re
import sqlite3
import subprocess
import sys
from datetime import date, datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
DB_PATH = HERE / "trends.db"
MIGRATIONS = HERE / "migrations"
REGISTRY = HERE / "sources.json"
EXA_HELPER = Path.home() / "workspace/custom-connectors/custom.exa/bin/exa.py"
NEWS_CLIENT = Path.home() / "workspace/custom-connectors/custom.nougen-news/bin/client.py"
RAPIDAPI_VERIFY = Path.home() / "workspace/custom-connectors/custom.rapidapi/bin/verify.py"

# ---------------------------------------------------------------------------
# Vocabulary: heuristic keyword extraction. This is a heuristic, not NLP
# truth. A record only exists when a garment_type hit is found; everything
# else is best-effort labelling. Vocabulary grows by appending lists.
# Multi-word entries are matched before single words.
# ---------------------------------------------------------------------------
GARMENT_TYPES = [
    "thong bikini", "halter top", "leather mini skirt", "mini skirt",
    "slip dress", "leather jacket", "trench coat", "bodycon dress",
    "ball gown", "cocktail dress", "maxi dress", "midi dress",
    "bikini", "thong", "gown", "dress", "skirt", "blazer", "jacket",
    "top", "bodysuit", "jumpsuit", "coat", "trousers", "pants", "jeans",
    "shorts", "corset", "cardigan", "hoodie", "sweater", "knit",
    "boots", "heels", "sneakers", "sheer dress", "leather skirt",
    "halter", "swimwear", "lingerie", "suit", "tuxedo", "cape",
]
SILHOUETTES = [
    "thigh-high slit", "a-line", "bodycon", "oversized", "fitted",
    "flowy", "off-shoulder", "halter", "backless", "sheer", "cropped",
    "high-waisted", "low-rise", "pleated", "asymmetric", "floor-length",
    "mini", "maxi", "midi", "slit",
]
COLORS = [
    "neon green", "black", "gold", "red", "white", "silver", "emerald",
    "burgundy", "pink", "blue", "nude", "brown", "cream", "ivory",
    "lavender", "yellow", "orange", "purple", "grey", "gray",
]
FABRICS = [
    "leather", "sheer", "satin", "silk", "denim", "velvet", "lace",
    "mesh", "knit", "cotton", "latex", "chiffon", "sequin", "tweed",
]
BRANDS = [
    "Schiaparelli", "Dior", "Chanel", "Versace", "Balenciaga",
    "Saint Laurent", "Gucci", "Prada", "Valentino", "Mugler",
    "Jacquemus", "Hermes", "Louis Vuitton", "Alexander McQueen",
    "Givenchy", "Fendi", "Bottega Veneta", "The Row", "Celine",
]


def _find_all(text, vocab):
    """All vocabulary hits in text, longest match first, no overlaps."""
    found = []
    lowered = text.lower()
    taken = [False] * len(lowered)
    for term in sorted(vocab, key=len, reverse=True):
        start = 0
        while True:
            i = lowered.find(term.lower(), start)
            if i < 0:
                break
            if not any(taken[i:i + len(term)]):
                found.append(term)
                for j in range(i, i + len(term)):
                    taken[j] = True
            start = i + len(term)
    return found


def normalize_item(title, text, url, source, source_weight, published=None):
    """One source item -> a trend record dict, or None when no garment hit.

    Heuristic extraction only. Garment type is required; silhouette, color,
    fabric and brand are best-effort and may be None.
    """
    blob = f"{title or ''} {text or ''}"
    garments = _find_all(blob, GARMENT_TYPES)
    if not garments:
        return None
    garment = garments[0]
    silhouettes = _find_all(blob, SILHOUETTES)
    colors = _find_all(blob, COLORS)
    fabrics = _find_all(blob, FABRICS)
    brands = _find_all(blob, BRANDS)
    today = date.today().isoformat()
    first = today
    if published:
        m = re.match(r"(\d{4}-\d{2}-\d{2})", published)
        if m and m.group(1) <= today:
            first = m.group(1)
    rid = record_id(source, garment, silhouettes[0] if silhouettes else None,
                    colors[0] if colors else None,
                    brands[0] if brands else None)
    return {
        "id": rid,
        "garment_type": garment,
        "silhouette": silhouettes[0] if silhouettes else None,
        "color": colors[0] if colors else None,
        "fabric": fabrics[0] if fabrics else None,
        "brand_designer": brands[0] if brands else None,
        "source": source,
        "source_url": url,
        "source_title": title,
        "first_seen": first,
        "last_seen": today,
        "raw": {"title": title, "url": url, "text": (text or "")[:2000],
                "published": published},
    }


# ---------------------------------------------------------------------------
# Hot / not scoring. Deterministic: same inputs, same score. Documented in
# README.md. Weights: recency .35, mentions .30, growth .20, source .15.
# ---------------------------------------------------------------------------
def recency_factor(last_seen):
    try:
        days = (date.today() - date.fromisoformat(last_seen)).days
    except ValueError:
        return 0.15
    if days <= 7:
        return 1.0
    if days <= 30:
        return 0.7
    if days <= 90:
        return 0.4
    return 0.15


def mention_factor(mention_count):
    return min(1.0, math.log10(1 + max(0, mention_count)) / 2.0)


def growth_factor(growth_pct):
    if growth_pct is None:
        return 0.3  # neutral on first sighting; no growth history yet
    return max(0.0, min(200.0, growth_pct)) / 200.0


def score(mention_count, last_seen, growth_pct, source_weight):
    s = 100.0 * (
        0.35 * recency_factor(last_seen)
        + 0.30 * mention_factor(mention_count)
        + 0.20 * growth_factor(growth_pct)
        + 0.15 * max(0.0, min(1.0, source_weight))
    )
    s = round(s, 1)
    if s >= 70:
        verdict = "hot"
    elif s >= 50:
        verdict = "warm"
    elif s >= 30:
        verdict = "cool"
    else:
        verdict = "not"
    return s, verdict


# ---------------------------------------------------------------------------
# Validation on capture. upsert_group() is the only write path, so it checks
# every record before it touches the database and raises with the full list
# of problems instead of storing a row nobody can trust later. The rules
# come from normalize_item() itself and from the rows already stored: a
# vocabulary garment, a known source, ISO dates in order, an id that really
# is the hash of its key fields. Checked Dec 18, 2026 against all 13 rows
# in the live trends.db, read only: every row passes.
# ---------------------------------------------------------------------------
class ValidationError(ValueError):
    """A record failed capture validation. `problems` names every field."""

    def __init__(self, problems):
        self.problems = list(problems)
        super().__init__("invalid trend record:\n  " + "\n  ".join(self.problems))


RECORD_FIELDS = {"id", "garment_type", "silhouette", "color", "fabric",
                 "brand_designer", "source", "source_url", "source_title",
                 "first_seen", "last_seen", "raw"}
_OPTIONAL_VOCAB = (("silhouette", SILHOUETTES), ("color", COLORS),
                   ("fabric", FABRICS), ("brand_designer", BRANDS))
VERDICTS = {"hot", "warm", "cool", "not"}


def record_id(source, garment, silhouette, color, brand):
    key = "|".join([source, garment, silhouette or "", color or "", brand or ""])
    return hashlib.sha1(key.encode()).hexdigest()[:16]


def _date_problems(rec, problems, today=None):
    today = today or date.today()
    parsed = {}
    for field in ("first_seen", "last_seen"):
        value = rec.get(field)
        try:
            parsed[field] = date.fromisoformat(value)
            if str(parsed[field]) != value:
                raise ValueError
        except (TypeError, ValueError):
            problems.append(f"{field} must be an ISO date YYYY-MM-DD, got {value!r}")
    if len(parsed) == 2:
        if parsed["first_seen"] > parsed["last_seen"]:
            problems.append(f"first_seen {rec['first_seen']} is after "
                            f"last_seen {rec['last_seen']}")
        if parsed["last_seen"] > today:
            problems.append(f"last_seen {rec['last_seen']} is in the future")


def _field_problems(rec, problems):
    """Checks shared by a fresh record and a stored row."""
    garment = rec.get("garment_type")
    if garment not in GARMENT_TYPES:
        problems.append(f"garment_type {garment!r} is not in the garment "
                        "vocabulary (extend GARMENT_TYPES if it should be)")
    for field, vocab in _OPTIONAL_VOCAB:
        value = rec.get(field)
        if value is not None and value not in vocab:
            problems.append(f"{field} {value!r} is not in its vocabulary")
    source = rec.get("source")
    if source not in ADAPTERS:
        problems.append(f"source {source!r} is not a known adapter "
                        f"({', '.join(sorted(ADAPTERS))})")
    url = rec.get("source_url")
    if url is not None and not (isinstance(url, str)
                                and url.startswith(("http://", "https://"))):
        problems.append(f"source_url must be an http(s) URL or None, got {url!r}")
    title = rec.get("source_title")
    if title is not None and not (isinstance(title, str) and title.strip()):
        problems.append(f"source_title must be non-empty text or None, got {title!r}")
    if source in ADAPTERS and garment in GARMENT_TYPES:
        expected = record_id(source, garment, rec.get("silhouette"),
                             rec.get("color"), rec.get("brand_designer"))
        if rec.get("id") != expected:
            problems.append(f"id {rec.get('id')!r} is not the hash of its key "
                            f"fields ({expected}); the record was edited after "
                            "normalizing or built by hand")


def validate_record(rec, today=None):
    """One normalized record, or raise ValidationError naming every problem."""
    if not isinstance(rec, dict):
        raise ValidationError([f"record must be a dict, got {type(rec).__name__}"])
    problems = []
    unknown = sorted(set(rec) - RECORD_FIELDS)
    missing = sorted(RECORD_FIELDS - set(rec))
    if unknown:
        problems.append(f"unknown fields {unknown} (a typo here would be "
                        "dropped silently by the INSERT)")
    if missing:
        problems.append(f"missing fields {missing}")
    _field_problems(rec, problems)
    _date_problems(rec, problems, today)
    raw = rec.get("raw")
    if not isinstance(raw, dict):
        problems.append(f"raw must be a dict of the source item, got {raw!r}")
    else:
        if set(raw) != {"title", "url", "text", "published"}:
            problems.append(f"raw must carry exactly title/url/text/published, "
                            f"got {sorted(raw)}")
        if not isinstance(raw.get("text"), str):
            problems.append("raw.text must be text (empty is fine)")
    if problems:
        raise ValidationError(problems)
    return rec


def validate_group(group, source_weight, schema_version):
    """A whole upsert: records plus the run-level numbers that get stored."""
    problems = []
    if not isinstance(group, list) or not group:
        raise ValidationError(["group must be a non-empty list of records"])
    for i, rec in enumerate(group):
        try:
            validate_record(rec)
        except ValidationError as e:
            problems += [f"record {i}: {p}" for p in e.problems]
    ids = {r.get("id") for r in group if isinstance(r, dict)}
    if len(ids) > 1:
        problems.append(f"group mixes {len(ids)} ids {sorted(str(i) for i in ids)}; "
                        "group_records() groups by id, so this group was built wrong")
    if isinstance(source_weight, bool) or not isinstance(source_weight, (int, float)) \
            or not 0 < source_weight <= 1:
        problems.append(f"source_weight must be a number in (0, 1], got {source_weight!r}")
    if isinstance(schema_version, bool) or not isinstance(schema_version, int) \
            or schema_version < 1:
        problems.append(f"schema_version must be a positive int, got {schema_version!r} "
                        "(0 usually means migrate() never ran)")
    if problems:
        raise ValidationError(problems)
    return group


def validate_row(row):
    """A stored row, for auditing data that is already in the database."""
    row = dict(row)
    problems = []
    _field_problems(row, problems)
    _date_problems(row, problems)
    if row.get("verdict") not in VERDICTS:
        problems.append(f"verdict {row.get('verdict')!r} is not one of {sorted(VERDICTS)}")
    hot = row.get("hot_score")
    if not isinstance(hot, (int, float)) or not 0 <= hot <= 100:
        problems.append(f"hot_score must be 0-100, got {hot!r}")
    mentions = row.get("mention_count")
    if not isinstance(mentions, int) or isinstance(mentions, bool) or mentions < 1:
        problems.append(f"mention_count must be a positive int, got {mentions!r}")
    for field in ("raw_json", "social_signals_json"):
        if row.get(field) is not None:
            try:
                json.loads(row[field])
            except (TypeError, ValueError):
                problems.append(f"{field} is not valid JSON")
    if problems:
        raise ValidationError(problems)
    return row


# ---------------------------------------------------------------------------
# Store: migrations + upserts + FTS5 search.
# ---------------------------------------------------------------------------
class BlockedError(RuntimeError):
    pass


class Store:
    def __init__(self, path=DB_PATH):
        self.conn = sqlite3.connect(str(path))
        self.conn.row_factory = sqlite3.Row

    def migrate(self):
        cur = self.conn.cursor()
        cur.execute("CREATE TABLE IF NOT EXISTS schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
        applied = {r[0] for r in cur.execute("SELECT key FROM schema_meta WHERE key LIKE 'migration:%'")}
        for sql_file in sorted(MIGRATIONS.glob("*.sql")):
            marker = f"migration:{sql_file.name}"
            if marker in applied:
                continue
            self.conn.executescript(sql_file.read_text())
            cur.execute("INSERT INTO schema_meta (key, value) VALUES (?, ?)",
                        (marker, datetime.now(timezone.utc).isoformat()))
            self.conn.commit()
            print(f"applied {sql_file.name}")
        ver = self.schema_version()
        print(f"schema version: {ver}")
        return ver

    def schema_version(self):
        rows = self.conn.execute(
            "SELECT key FROM schema_meta WHERE key LIKE 'migration:%' ORDER BY key"
        ).fetchall()
        return len(rows)

    def upsert_group(self, group, source_weight, schema_version):
        """group: list of normalized items sharing one id. One run's worth.

        Validates before it touches the database, so a malformed record
        fails here with the fields named instead of landing as a row.
        """
        validate_group(group, source_weight, schema_version)
        first = group[0]
        run_count = len(group)
        cur = self.conn.cursor()
        existing = cur.execute("SELECT * FROM trends WHERE id = ?", (first["id"],)).fetchone()
        now = datetime.now(timezone.utc).isoformat()
        if existing:
            signals = json.loads(existing["social_signals_json"] or "{}")
            prev_run = signals.get("last_run_count")
            growth = None
            if prev_run and prev_run > 0:
                growth = round((run_count - prev_run) / prev_run * 100.0, 1)
            signals["last_run_count"] = run_count
            mention_count = existing["mention_count"] + run_count
            first_seen = min(existing["first_seen"], first["first_seen"])
            hot, verdict = score(mention_count, first["last_seen"], growth,
                                 source_weight)
            cur.execute(
                """UPDATE trends SET last_seen=?, mention_count=?, growth_pct=?,
                       hot_score=?, verdict=?, social_signals_json=?,
                       updated_at=?, source_title=?, source_url=?
                   WHERE id=?""",
                (first["last_seen"], mention_count, growth, hot, verdict,
                 json.dumps(signals), now, first["source_title"],
                 first["source_url"], first["id"]))
        else:
            hot, verdict = score(run_count, first["last_seen"], None, source_weight)
            signals = {"last_run_count": run_count}
            cur.execute(
                """INSERT INTO trends (id, schema_version, garment_type, silhouette,
                       color, fabric, brand_designer, source, source_url, source_title,
                       first_seen, last_seen, mention_count, growth_pct, source_weight,
                       hot_score, verdict, region, season, raw_json,
                       social_signals_json, confidence, created_at, updated_at)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL,NULL,?,?,NULL,?,?)""",
                (first["id"], schema_version, first["garment_type"],
                 first["silhouette"], first["color"], first["fabric"],
                 first["brand_designer"], first["source"], first["source_url"],
                 first["source_title"], first["first_seen"], first["last_seen"],
                 run_count, None, source_weight, hot, verdict,
                 json.dumps([g["raw"] for g in group]),
                 json.dumps(signals), now, now))
        self.conn.commit()
        row = cur.execute("SELECT * FROM trends WHERE id = ?", (first["id"],)).fetchone()
        return dict(row)

    def list(self, verdict=None, limit=20):
        q = "SELECT * FROM trends"
        args = []
        if verdict:
            q += " WHERE verdict = ?"
            args.append(verdict)
        q += " ORDER BY hot_score DESC LIMIT ?"
        args.append(limit)
        return [dict(r) for r in self.conn.execute(q, args)]

    def search(self, query, limit=20):
        rows = self.conn.execute(
            "SELECT t.* FROM trends_fts f JOIN trends t ON t.rowid = f.rowid "
            "WHERE trends_fts MATCH ? ORDER BY rank LIMIT ?",
            (query, limit))
        return [dict(r) for r in rows]

    def get(self, rid):
        row = self.conn.execute("SELECT * FROM trends WHERE id = ?", (rid,)).fetchone()
        return dict(row) if row else None

    def stats(self):
        total = self.conn.execute("SELECT COUNT(*) FROM trends").fetchone()[0]
        by_verdict = dict(self.conn.execute(
            "SELECT verdict, COUNT(*) FROM trends GROUP BY verdict").fetchall())
        by_source = dict(self.conn.execute(
            "SELECT source, COUNT(*) FROM trends GROUP BY source").fetchall())
        top = [dict(r) for r in self.conn.execute(
            "SELECT garment_type, color, hot_score, verdict FROM trends "
            "ORDER BY hot_score DESC LIMIT 5")]
        return {"total": total, "by_verdict": by_verdict,
                "by_source": by_source, "top": top}


def load_registry():
    return json.loads(REGISTRY.read_text())


def source_weight(name):
    for s in load_registry()["sources"]:
        if s["name"] == name:
            return s.get("source_weight", 1.0)
    return 1.0


def group_records(items):
    groups = {}
    for item in items:
        groups.setdefault(item["id"], []).append(item)
    return list(groups.values())


# ---------------------------------------------------------------------------
# Adapters. Each fetch() returns a list of raw items:
# {title, text, url, published}. Normalizing happens in ingest().
# ---------------------------------------------------------------------------
def _run(cmd, timeout=90):
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    return proc


class ExaAdapter:
    name = "exa"

    def fetch(self, query, num_results=5):
        proc = _run([sys.executable, str(EXA_HELPER), "search", query,
                     "--num-results", str(num_results), "--text"])
        data = json.loads(proc.stdout)
        if not data.get("results"):
            raise RuntimeError(f"Exa search failed: {json.dumps(data)[:300]}")
        out = []
        for r in data["results"]:
            out.append({"title": r.get("title"), "text": r.get("text"),
                        "url": r.get("url"), "published": r.get("publishedDate")})
        return out


class NougenNewsAdapter:
    name = "nougen-news"

    def fetch(self, query, num_results=5):
        args = {"query": query, "limit": num_results}
        args_file = HERE / ".news_args.json"
        args_file.write_text(json.dumps(args))
        try:
            proc = _run([sys.executable, str(NEWS_CLIENT), "call-tool",
                         "--name", "news_search",
                         "--arguments-file", str(args_file)], timeout=120)
        finally:
            args_file.unlink(missing_ok=True)
        if proc.returncode != 0:
            raise RuntimeError(f"news_search failed: {proc.stderr[:300]}")
        data = json.loads(proc.stdout)
        result = data.get("result", {})
        items = []
        for block in result.get("content", []):
            text = block.get("text", "")
            try:
                payload = json.loads(text)
            except (ValueError, TypeError):
                payload = None
            if isinstance(payload, dict):
                stories = payload.get("stories") or payload.get("results") or []
                for st in stories:
                    if isinstance(st, dict):
                        items.append({"title": st.get("title"),
                                      "text": st.get("summary") or st.get("description"),
                                      "url": st.get("url") or st.get("link"),
                                      "published": st.get("publishedAt") or st.get("date")})
            elif text:
                items.append({"title": text[:120], "text": text,
                              "url": None, "published": None})
        return items


class RapidApiNewsAdapter:
    name = "rapidapi-news"
    HOST = "real-time-news-data.p.rapidapi.com"

    def probe(self):
        """One GET to prove the current state. Returns (ok, detail)."""
        proc = _run([sys.executable, str(RAPIDAPI_VERIFY), self.HOST,
                     "/search",
                     json.dumps({"query": "fashion", "limit": "5",
                                 "country": "US", "lang": "en"})])
        if proc.returncode == 0:
            return True, proc.stdout[:500]
        return False, proc.stdout[:500] or proc.stderr[:500]

    def fetch(self, query, num_results=5):
        raise BlockedError(
            "rapidapi-news is blocked: no RapidAPI subscription. "
            "Probe returns HTTP 403 'You are not subscribed to this API'. "
            "Subscribe on RapidAPI Hub (BASIC $0), re-run probe(), then enable fetch().")


class NoozraAdapter:
    name = "noozra"

    def fetch(self, query, num_results=5):
        raise NotImplementedError(
            "noozra is a registry slot, not built yet. Onboarding: "
            "1) confirm feed URL list 2) add registry entry 3) write adapter "
            "4) test one fetch 5) record verified date in sources.json.")


class GNewsAdapter:
    name = "gnews"

    def fetch(self, query, num_results=5):
        raise NotImplementedError(
            "gnews is a registry slot, not built yet. Onboarding: "
            "1) Dave supplies a key via Secure Vault 2) register connector "
            "3) add registry entry 4) write adapter 5) test one fetch.")


ADAPTERS = {
    "exa": ExaAdapter,
    "nougen-news": NougenNewsAdapter,
    "rapidapi-news": RapidApiNewsAdapter,
    "noozra": NoozraAdapter,
    "gnews": GNewsAdapter,
}

DEFAULT_QUERIES = [
    "viral fashion trends December 2026",
    "trending fashion garments runway streetwear 2026",
    "fashion trends fading out 2026 what is not hot",
]


def ingest(store, source_name, queries, num_results=5):
    adapter_cls = ADAPTERS[source_name]
    adapter = adapter_cls()
    weight = source_weight(source_name)
    version = store.schema_version()
    all_items, skipped = [], 0
    for q in queries:
        raw = adapter.fetch(q, num_results=num_results)
        for item in raw:
            rec = normalize_item(item.get("title"), item.get("text"),
                                 item.get("url"), source_name, weight,
                                 item.get("published"))
            if rec is None:
                skipped += 1
            else:
                all_items.append(rec)
    stored = []
    for group in group_records(all_items):
        stored.append(store.upsert_group(group, weight, version))
    return {"source": source_name, "fetched": len(all_items) + skipped,
            "normalized": len(all_items), "skipped_no_garment": skipped,
            "groups_stored": len(stored), "stored": stored}


def main():
    ap = argparse.ArgumentParser(description="Fashion-trends ingestion service.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("init")
    ing = sub.add_parser("ingest")
    ing.add_argument("--source", required=True, choices=list(ADAPTERS))
    ing.add_argument("--query", action="append", default=[])
    ing.add_argument("--num-results", type=int, default=5)
    sub.add_parser("ingest-all")
    li = sub.add_parser("list")
    li.add_argument("--verdict", choices=["hot", "warm", "cool", "not"])
    li.add_argument("--limit", type=int, default=20)
    se = sub.add_parser("search")
    se.add_argument("query")
    se.add_argument("--limit", type=int, default=20)
    sub.add_parser("stats")
    sh = sub.add_parser("show")
    sh.add_argument("id")
    sub.add_parser("probe-rapidapi")
    args = ap.parse_args()

    store = Store()
    if args.cmd == "init":
        store.migrate()
        return
    store.migrate()
    if args.cmd == "probe-rapidapi":
        ok, detail = RapidApiNewsAdapter().probe()
        print(json.dumps({"ok": ok, "detail": detail}, indent=2))
        return
    if args.cmd == "ingest":
        queries = args.query or DEFAULT_QUERIES
        print(json.dumps(ingest(store, args.source, queries, args.num_results),
                         indent=2, default=str))
    elif args.cmd == "ingest-all":
        for source_name in ["exa", "nougen-news"]:
            try:
                print(json.dumps(ingest(store, source_name, DEFAULT_QUERIES),
                                 indent=2, default=str))
            except Exception as e:
                print(f"{source_name}: FAILED: {e}")
    elif args.cmd == "list":
        for row in store.list(args.verdict, args.limit):
            print(f"{row['hot_score']:>5} {row['verdict']:<4} "
                  f"{row['garment_type']} | {row['color'] or '-'} | "
                  f"{row['silhouette'] or '-'} | {row['brand_designer'] or '-'} "
                  f"| {row['source']} x{row['mention_count']} | {row['id']}")
    elif args.cmd == "search":
        for row in store.search(args.query, args.limit):
            print(f"{row['hot_score']:>5} {row['verdict']:<4} "
                  f"{row['garment_type']} | {row['color'] or '-'} | "
                  f"{row['source_title'] or ''}"[:160])
    elif args.cmd == "stats":
        print(json.dumps(store.stats(), indent=2))
    elif args.cmd == "show":
        row = store.get(args.id)
        print(json.dumps(row, indent=2, default=str) if row else "not found")


if __name__ == "__main__":
    main()
