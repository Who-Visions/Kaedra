#!/usr/bin/env python3
"""Recall wrapper: semantic first, but never present junk as an answer.

The fleet's semantic recall (``shards_recall``) sometimes returns
topically-adjacent noise instead of the shard that actually answers the
question (a personal-fact question coming back with gas prices and tanning
beds is the incident that motivated this). A caller that trusts the raw list
either answers from noise or concludes the memory does not exist. Both are
wrong, and the second is worse: the shard was there the whole time.

This wrapper scores every hit against the question itself and only stops
early when a hit actually covers the question:

1. Semantic recall (``shards_recall``) on the original question.
2. Keyword search (``shards_search``) on the question's content terms,
   always. The first live falsifier run (2026-12-18) proved why: semantic
   alone returned convincing-looking generic hits that covered the question's
   words without containing the answer, so an early stop on semantic alone
   was a false economy. Coverage of the question is not presence of the
   answer.
3. If the merge still is not convincing, exact routes: proper-noun plus key
   terms, distinctive term pairs, and a tag-style probe (entity + "canon").

Federation honesty matters as much as ranking. Captures accepted by one node
do not replicate by themselves, so when a node's route times out the canon
that lives only there is simply not in the results. The wrapper records
incomplete fan-out per route, retries an incomplete route once, and marks
the verdict ``_INCOMPLETE`` so a caller never mistakes "blade was down" for
"the memory does not exist".

Hits from every route are merged and deduplicated by shard id, with the
routes that found each shard kept as provenance. The result separates
``accepted`` hits from ``rejected`` ones, and the verdict is
``NO_RELEVANT_SHARD`` when nothing passes. Rejected hits are diagnostics,
never answer material.

Scoring is deliberately plain and inspectable: weighted coverage of the
question's content terms (proper nouns and numbers weigh more), with title
and tag matches as smaller bonuses. A hit that mentions none of the
question's named entities is junk no matter how many generic words it
shares. Synonyms and light stemming keep "activated" matching "turned on"
style wording differences from sinking a real hit.

Transport is injected, so unit tests run offline with mocks. The default
transport shells out to the NouGen Shards connector client.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from typing import Callable, Iterable

DEFAULT_CLIENT = os.path.expanduser(
    "~/workspace/custom-connectors/custom.nougen-shards/bin/client.py"
)

STOPWORDS = frozenset(
    """a about an and any are as at be been before being but by can could did
    do does doing done for from had has have having he her here hers him his
    how i if in into is it its just long me more most much my no not of off on
    once only or other our out over own same she should since so some such
    than that the their them then there these they this those to too under
    until up very was we were what when where which while who whom why will
    with would year years you your yours tell know remember recall please
    say said get got make made like really actually""".split()
)

# Small, generic synonym map. Keys and values are stems (see stem()).
SYNONYMS = {
    "activ": {"turn", "switch", "launch", "start", "born", "birth"},
    "turn": {"activ", "switch"},
    "birthday": {"born", "birth"},
    "born": {"birthday", "birth"},
    "pay": {"paid", "cost", "subscription", "price", "cash", "free"},
    "paid": {"pay", "cost", "subscription"},
    "cost": {"pay", "paid", "price"},
    "pendant": {"necklac", "jewelry", "jewellery"},
    "wear": {"pendant", "necklac", "jewelry"},
    "air": {"edition", "midnight", "schedul", "broadcast"},
    "cut": {"remov", "drop", "disabl", "cancel"},
    "play": {"game"},
    "game": {"game", "play"},
    "belong": {"is", "lore"},
    "pass": {"pass", "gate", "requir"},
    "render": {"render", "generat", "imag"},
}

_TOKEN_RE = re.compile(r"\$?\d[\d,:./-]*\d|\$?\d+|[A-Za-z][A-Za-z'-]*")


_IRREGULAR = {"gaming": "game", "games": "game", "evening": "evening",
              "wording": "wording", "activated": "activ", "activates": "activ",
              "activate": "activ", "cancelled": "cancel", "canceled": "cancel",
              "subscription": "subscription"}


def stem(word: str) -> str:
    w = word.lower().strip("'-")
    w = re.sub(r"'(s|re|ve|ll|d)$", "", w)
    if w in _IRREGULAR:
        return _IRREGULAR[w]
    if w.isdigit() or len(w) <= 4:
        return w
    for suffix in ("ations", "ation", "ing", "edly", "ed", "es", "s", "e"):
        if w.endswith(suffix) and len(w) - len(suffix) >= 4:
            w = w[: -len(suffix)]
            break
    return w


@dataclass(frozen=True)
class Term:
    surface: str
    stemmed: str
    weight: float
    kind: str  # proper | number | word


def query_terms(query: str) -> list[Term]:
    """Content terms of a question, weighted by how identifying they are."""
    terms: dict[str, Term] = {}
    tokens = _TOKEN_RE.findall(query)
    for i, tok in enumerate(tokens):
        raw = tok.strip("'-")
        if not raw:
            continue
        is_number = bool(re.match(r"\$?\d", raw))
        # A capitalized word mid-sentence, or any capitalized word that is
        # not a stopword, is treated as a named entity. Sentence-initial
        # capitals like "When" are stopwords and never reach here.
        is_proper = raw[:1].isupper() and not is_number and raw.lower() not in STOPWORDS
        if i == 0 and raw.isalpha() and raw.lower() not in STOPWORDS and raw[1:].islower():
            # Ambiguous opener ("Evening air time?"): keep it, but do not
            # let it act as a hard entity gate.
            is_proper = False
        low = raw.lower()
        if low in STOPWORDS or (len(low) < 3 and not is_number):
            continue
        s = stem(raw) if not is_number else raw.lstrip("$")
        if s in STOPWORDS:
            continue
        kind = "number" if is_number else "proper" if is_proper else "word"
        weight = 1.6 if kind in ("proper", "number") else 1.2 if len(s) >= 7 else 1.0
        prev = terms.get(s)
        if prev is None or weight > prev.weight:
            terms[s] = Term(raw, s, weight, kind)
    return list(terms.values())


def _text_stems(text: str) -> set[str]:
    out = set()
    for tok in _TOKEN_RE.findall(text or ""):
        raw = tok.strip("'-")
        if not raw:
            continue
        if re.match(r"\$?\d", raw):
            out.add(raw.lstrip("$"))
            # "12/12", "2026-12-06", "00:00" should also match their parts.
            for part in re.split(r"[^0-9]+", raw):
                if part:
                    out.add(part)
                    out.add(part.lstrip("0") or "0")
        else:
            out.add(stem(raw))
            for part in raw.split("-"):
                if part:
                    out.add(stem(part))
    return out


def _tags_text(hit: dict) -> str:
    tags = hit.get("tags") or []
    if isinstance(tags, str):
        try:
            tags = json.loads(tags)
        except (ValueError, TypeError):
            return tags
    return " ".join(str(t) for t in tags)


def _term_matches(term: Term, stems: set[str]) -> bool:
    if term.stemmed in stems:
        return True
    if term.kind == "number":
        return (term.stemmed.lstrip("0") or "0") in stems
    return bool(SYNONYMS.get(term.stemmed, set()) & stems)


@dataclass
class ScoredHit:
    hit: dict
    score: float
    coverage: float
    matched: list[str]
    missing: list[str]
    accepted: bool
    reject_reason: str = ""
    routes: list[str] = field(default_factory=list)

    @property
    def shard_ref(self) -> str:
        sid = self.hit.get("id", self.hit.get("shard_id", "?"))
        db = self.hit.get("_db_index", self.hit.get("db_index", "?"))
        return f"{sid}@db{db}"

    def to_dict(self, include_content: bool = True) -> dict:
        d = {
            "shard": self.shard_ref,
            "id": self.hit.get("id", self.hit.get("shard_id")),
            "db_index": self.hit.get("_db_index", self.hit.get("db_index")),
            "title": self.hit.get("title", ""),
            "timestamp": self.hit.get("timestamp", ""),
            "source_node": self.hit.get("source_node", ""),
            "score": round(self.score, 4),
            "coverage": round(self.coverage, 4),
            "matched_terms": self.matched,
            "missing_terms": self.missing,
            "accepted": self.accepted,
            "reject_reason": self.reject_reason,
            "routes": list(self.routes),
        }
        if include_content:
            d["content"] = self.hit.get("content", "")
        return d


def score_hit(query: str, terms: list[Term], hit: dict) -> ScoredHit:
    title = hit.get("title") or ""
    content = hit.get("content") or hit.get("snippet") or ""
    body_stems = _text_stems(f"{title}\n{content}")
    title_stems = _text_stems(title)
    tag_stems = _text_stems(_tags_text(hit))

    total = sum(t.weight for t in terms) or 1.0
    matched, missing = [], []
    cov_w = title_w = tag_w = 0.0
    for t in terms:
        if _term_matches(t, body_stems) or _term_matches(t, tag_stems):
            matched.append(t.surface)
            cov_w += t.weight
        else:
            missing.append(t.surface)
        if _term_matches(t, title_stems):
            title_w += t.weight
        if _term_matches(t, tag_stems):
            tag_w += t.weight
    coverage = cov_w / total
    # Proximity: a shard that answers puts the question's terms in one
    # sentence. A long news digest that mentions each term in a different
    # story should not score like an answer.
    chunks = re.split(r"[.!?\n;]+", f"{title}\n{content}")
    sentence_cov = 0.0
    for chunk in chunks:
        if not chunk.strip():
            continue
        stems = _text_stems(chunk)
        w = sum(t.weight for t in terms if _term_matches(t, stems))
        sentence_cov = max(sentence_cov, w / total)
    score = (0.52 * coverage + 0.23 * sentence_cov
             + 0.15 * (title_w / total) + 0.10 * (tag_w / total))

    # Exact content-term phrase in the body is strong evidence.
    surfaces = [t.surface.lower() for t in terms]
    hay = f"{title} {content}".lower()
    if len(surfaces) >= 2 and " ".join(surfaces[:3]) in hay:
        score = min(1.0, score + 0.08)

    propers = [t for t in terms if t.kind == "proper"]
    numbers = [t for t in terms if t.kind == "number"]
    accepted, reason = True, ""
    if propers and not any(_term_matches(t, body_stems) or _term_matches(t, tag_stems) for t in propers):
        accepted, reason = False, "mentions none of the named entities"
    elif not matched:
        accepted, reason = False, "no query terms present"
    elif len(terms) >= 2 and len(matched) < 2:
        accepted, reason = False, "only one query term present"
    elif coverage < 0.38:
        accepted, reason = False, f"covers only {coverage:.0%} of the question"
    if numbers and not any(_term_matches(t, body_stems) for t in numbers):
        score = max(0.0, score - 0.12)  # a dated question wants its date
    return ScoredHit(hit, score, coverage, matched, missing, accepted, reason)


def _hit_key(hit: dict) -> str:
    sid = hit.get("id", hit.get("shard_id"))
    db = hit.get("_db_index", hit.get("db_index"))
    if sid is not None:
        # shards_search omits the db index, so id@db alone leaves the same
        # shard duplicated as 123@db7 and 123@db?. Id plus title merges
        # those without merging different shards that share a per-DB id.
        title = " ".join((hit.get("title") or "").lower().split())[:80]
        return f"{sid}:{title}" if title else f"{sid}@db{db}"
    blob = f"{hit.get('title','')}\n{hit.get('content','')}"
    return hashlib.sha256(blob.encode("utf-8", "replace")).hexdigest()[:16]


def exact_routes(terms: list[Term], tried: Iterable[str]) -> list[tuple[str, str]]:
    """Keyword probes built from the most identifying terms first."""
    tried_set = {t.lower() for t in tried}
    propers = [t.surface for t in terms if t.kind == "proper"]
    numbers = [t.surface for t in terms if t.kind == "number"]
    words = [t.surface for t in sorted(
        (t for t in terms if t.kind == "word"), key=lambda t: -len(t.stemmed))]
    candidates: list[tuple[str, str]] = []
    if propers and words:
        candidates.append(("exact:entity+terms", " ".join(propers + words[:2] + numbers)))
        candidates.append(("exact:entity+term", f"{propers[0]} {words[0]}"))
    if numbers and (propers or words):
        candidates.append(("exact:number", " ".join((propers[:1] or words[:1]) + numbers)))
    if len(words) >= 2:
        candidates.append(("exact:terms", " ".join(words[:3])))
    if propers:
        candidates.append(("tag:canon", f"{propers[0]} canon {' '.join(words[:1])}".strip()))
    out, seen = [], set()
    for name, q in candidates:
        q = " ".join(q.split())
        if q and q.lower() not in tried_set and q.lower() not in seen:
            seen.add(q.lower())
            out.append((name, q))
    return out[:3]


@dataclass
class RecallResult:
    query: str
    verdict: str  # ANSWERABLE | NO_RELEVANT_SHARD
    accepted: list[ScoredHit]
    rejected: list[ScoredHit]
    routes_tried: list[dict]
    semantic_raw: list[dict]  # untouched first-route hits, for before/after
    incomplete: bool = False  # some route did not hear from every store

    def to_dict(self, include_rejected_content: bool = False) -> dict:
        return {
            "query": self.query,
            "verdict": self.verdict,
            "routes_tried": self.routes_tried,
            "incomplete": self.incomplete,
            "accepted": [h.to_dict() for h in self.accepted],
            "rejected_count": len(self.rejected),
            "rejected": [h.to_dict(include_content=include_rejected_content)
                         for h in self.rejected],
        }


Transport = Callable[[str, dict], list]


def recall(query: str, transport: Transport, limit: int = 8,
           convincing_coverage: float = 0.8, retries: int = 1) -> RecallResult:
    """Run semantic, then keyword, then exact routes until the gate passes."""
    terms = query_terms(query)
    merged: dict[str, ScoredHit] = {}
    routes_tried: list[dict] = []
    semantic_raw: list[dict] = []

    def run(route: str, tool: str, q: str) -> bool:
        nonlocal semantic_raw
        try:
            hits = transport(tool, {"query": q, "limit": limit, "summary": False}) or []
            error = ""
        except Exception as exc:  # a down route must not sink the others
            hits, error = [], f"{type(exc).__name__}: {exc}"[:300]
        hits = [h for h in hits if isinstance(h, dict)]
        meta = [h for h in hits if h.get("id") == "federation_meta"]
        hits = [h for h in hits if h.get("id") != "federation_meta"]
        for h in hits:  # shards_search returns snippet, shards_recall content
            if not h.get("content") and h.get("snippet"):
                h["content"] = h["snippet"]
        if route == "semantic" and not semantic_raw:
            semantic_raw = list(hits)
        routes_tried.append({"route": route, "tool": tool, "query": q,
                             "hits": len(hits), "error": error,
                             "incomplete": bool(meta),
                             "nodes": sorted({h.get("source_node", "?") for h in hits})})
        for hit in hits:
            key = _hit_key(hit)
            if key in merged:
                if route not in merged[key].routes:
                    merged[key].routes.append(route)
                # Keep the fuller body if a later route returned more text.
                if len(hit.get("content") or "") > len(merged[key].hit.get("content") or ""):
                    routes = merged[key].routes
                    merged[key] = score_hit(query, terms, hit)
                    merged[key].routes = routes
            else:
                scored = score_hit(query, terms, hit)
                scored.routes = [route]
                merged[key] = scored
        return bool(meta) and not error

    def run_with_retry(route: str, tool: str, q: str) -> None:
        if run(route, tool, q) and retries:
            run(route + ":retry", tool, q)  # a timed-out node often answers next try

    def convincing() -> bool:
        ok = [h for h in merged.values() if h.accepted]
        return bool(ok) and max(h.coverage for h in ok) >= convincing_coverage and max(h.score for h in ok) >= 0.55

    run_with_retry("semantic", "shards_recall", query)
    keyword_q = " ".join(t.surface for t in terms) or query
    run_with_retry("keyword", "shards_search", keyword_q)
    if not convincing():
        tried = [r["query"] for r in routes_tried]
        for name, q in exact_routes(terms, tried):
            run_with_retry(name, "shards_search", q)
            if convincing():
                break

    ranked = sorted(merged.values(), key=lambda h: (-h.score, -h.coverage))
    accepted = [h for h in ranked if h.accepted]
    rejected = [h for h in ranked if not h.accepted]
    incomplete = any(r.get("incomplete") for r in routes_tried)
    verdict = "ANSWERABLE" if accepted else "NO_RELEVANT_SHARD"
    if incomplete:
        verdict += "_INCOMPLETE"
    return RecallResult(
        query=query, verdict=verdict,
        accepted=accepted, rejected=rejected,
        routes_tried=routes_tried, semantic_raw=semantic_raw,
        incomplete=incomplete,
    )


def parse_mcp_hits(payload) -> list[dict]:
    """Pull hits out of the connector's MCP envelope, however it nested them."""
    if isinstance(payload, list):
        return [h for h in payload if isinstance(h, dict)]
    if not isinstance(payload, dict):
        return []
    structured = payload.get("structuredContent") or payload.get("structured_content")
    if isinstance(structured, dict):
        for key in ("hits", "results", "shards", "items"):
            if isinstance(structured.get(key), list):
                hits = [h for h in structured[key] if isinstance(h, dict)]
                if structured.get("complete") is False and not any(
                        h.get("id") == "federation_meta" for h in hits):
                    hits.append({"id": "federation_meta",
                                 "title": "recall INCOMPLETE",
                                 "content": json.dumps(structured.get("fanout", {}))})
                return hits
    for key in ("hits", "results", "shards", "items"):
        if isinstance(payload.get(key), list):
            return [h for h in payload[key] if isinstance(h, dict)]
    # Last resort: JSON objects embedded in text content.
    hits = []
    for item in payload.get("content") or []:
        text = item.get("text", "") if isinstance(item, dict) else ""
        decoder = json.JSONDecoder()
        idx = 0
        while idx < len(text):
            start = text.find("{", idx)
            if start < 0:
                break
            try:
                obj, end = decoder.raw_decode(text[start:])
            except ValueError:
                idx = start + 1
                continue
            idx = start + end
            if isinstance(obj, dict) and ("content" in obj or "title" in obj):
                hits.append(obj)
    return hits


def mcp_transport(client: str | None = None, timeout: int = 90) -> Transport:
    client = client or os.environ.get("NOUGEN_SHARDS_CLIENT", DEFAULT_CLIENT)

    def call(tool: str, args: dict) -> list:
        # shards_search may not accept summary; drop it there.
        if tool == "shards_search":
            args = {k: v for k, v in args.items() if k != "summary"}
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
            json.dump(args, f)
            path = f.name
        try:
            proc = subprocess.run(
                [sys.executable, client, "call-tool", "--name", tool,
                 "--arguments-file", path],
                capture_output=True, text=True, timeout=timeout)
        finally:
            os.unlink(path)
        if proc.returncode != 0:
            raise RuntimeError((proc.stderr or proc.stdout or "connector failed")[:400])
        return parse_mcp_hits(json.loads(proc.stdout))

    return call


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Gated shard recall: semantic, keyword, exact.")
    p.add_argument("query", nargs="+")
    p.add_argument("--limit", type=int, default=8)
    p.add_argument("--top", type=int, default=5, help="accepted hits to print")
    p.add_argument("--show-rejected", action="store_true",
                   help="also print rejected titles and reasons (diagnostics only)")
    p.add_argument("--json", action="store_true")
    a = p.parse_args(argv)
    result = recall(" ".join(a.query), mcp_transport(), limit=a.limit)
    result.accepted = result.accepted[: a.top]
    if a.json:
        print(json.dumps(result.to_dict(), indent=2))
        return 0 if result.verdict.startswith("ANSWERABLE") else 3
    print(f"verdict: {result.verdict}")
    for r in result.routes_tried:
        print(f"  route {r['route']:<20} {r['tool']} hits={r['hits']}"
              + (f" error={r['error']}" if r["error"] else ""))
    if not result.accepted:
        print("No shard passed the relevance gate. Do not answer from the "
              f"{len(result.rejected)} rejected hit(s); say the memory was not found.")
    for h in result.accepted:
        print(f"\n[{h.shard_ref}] score={h.score:.2f} coverage={h.coverage:.0%} "
              f"via {','.join(h.routes)}\n{h.hit.get('title','')}\n{h.hit.get('content','')}")
    if a.show_rejected:
        print("\nRejected (diagnostics, not answer material):")
        for h in result.rejected:
            print(f"  [{h.shard_ref}] {h.reject_reason}: {h.hit.get('title','')[:90]}")
    return 0 if result.verdict.startswith("ANSWERABLE") else 3


if __name__ == "__main__":
    raise SystemExit(main())
