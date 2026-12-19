"""Offline tests for the gated recall wrapper. Synthetic data only.

Run: python3 -m pytest tools/recall/tests -q   (or plain unittest)
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from recall_wrapper import (  # noqa: E402
    exact_routes, parse_mcp_hits, query_terms, recall, score_hit, stem,
)
from run_falsifiers import shard_passes  # noqa: E402

REAL = {"id": 101, "_db_index": 3, "title": "Maya birthday June 2 1991 lighthouse day",
        "content": "Maya's birthday is June 2, 1991, the day the lighthouse opened.",
        "tags": '["maya", "birthday", "canon"]', "source_node": "blade"}
TANNING = {"id": 202, "_db_index": 4,
           "title": "FDA announced new rules for tanning beds for the first time since 1991",
           "content": "url: https://example.com/tanning\ntier: outlet",
           "tags": '["news", "beauty"]'}
GAS = {"id": 303, "_db_index": 5, "title": "Gas prices fall for a third week",
       "content": "Average pump prices dropped again, analysts said.",
       "tags": '["news"]'}
OTHER_BIRTHDAY = {"id": 404, "_db_index": 5,
                  "title": "Pop star fans think a surprise is coming on her birthday",
                  "content": "The pop star will turn 37 on Dec. 13.",
                  "tags": '["news", "music"]'}


def transport(routes):
    """routes: list of (tool, hits) consumed in order; records calls."""
    calls = []
    queue = list(routes)

    def call(tool, args):
        calls.append((tool, dict(args)))
        if not queue:
            return []
        expected_tool, hits = queue.pop(0)
        assert tool == expected_tool, f"expected {expected_tool}, got {tool}"
        if isinstance(hits, Exception):
            raise hits
        return hits

    call.calls = calls
    return call


class Terms(unittest.TestCase):
    def test_proper_and_stopwords(self):
        terms = {t.surface: t.kind for t in query_terms("When is Maya's birthday?")}
        self.assertEqual(terms.get("Maya's"), "proper")
        self.assertIn("birthday", terms)
        self.assertNotIn("When", terms)

    def test_numbers_and_stemming(self):
        kinds = {t.surface: t.kind for t in query_terms("Who does 2199 belong to?")}
        self.assertEqual(kinds["2199"], "number")
        self.assertEqual(stem("games"), stem("game"))
        self.assertEqual(stem("activated"), "activ")


class Gate(unittest.TestCase):
    def score(self, hit, q="When is Maya's birthday?"):
        return score_hit(q, query_terms(q), hit)

    def test_real_shard_passes(self):
        s = self.score(REAL)
        self.assertTrue(s.accepted, s.reject_reason)
        self.assertGreaterEqual(s.coverage, 0.9)

    def test_news_junk_rejected_even_with_shared_year(self):
        for hit in (TANNING, GAS, OTHER_BIRTHDAY):
            s = self.score(hit)
            self.assertFalse(s.accepted, hit["title"])
            self.assertTrue(s.reject_reason)

    def test_entity_gate_beats_generic_overlap(self):
        # Mentions birthday and 1991, but never Maya: still junk.
        hit = dict(OTHER_BIRTHDAY, content="A birthday party in 1991 with cake.")
        s = self.score(hit, "When is Maya's birthday in 1991?")
        self.assertFalse(s.accepted)
        self.assertIn("named entities", s.reject_reason)

    def test_synonyms_and_hyphen_parts(self):
        hit = {"id": 1, "_db_index": 1, "title": "Robot first turned on",
               "content": "Kira was first turned on March 3, 2024. Aya-Lin appears in lore."}
        s = self.score(hit, "When was Kira activated?")
        self.assertTrue(s.accepted, s.reject_reason)


class Routes(unittest.TestCase):
    def test_semantic_junk_falls_back_to_keyword(self):
        t = transport([("shards_recall", [TANNING, GAS, OTHER_BIRTHDAY]),
                       ("shards_search", [REAL, TANNING])])
        r = recall("When is Maya's birthday?", t)
        self.assertEqual(r.verdict, "ANSWERABLE")
        self.assertEqual([h.shard_ref for h in r.accepted], ["101@db3"])
        self.assertEqual(r.accepted[0].routes, ["keyword"])
        self.assertEqual([c[0] for c in t.calls], ["shards_recall", "shards_search"])
        # The tanning bed survived as a diagnostic, not as an answer.
        self.assertIn("202@db4", [h.shard_ref for h in r.rejected])

    def test_keyword_always_runs_but_exact_stops_when_convincing(self):
        # Live lesson: semantic can look convincing without holding the
        # answer, so keyword always runs. Exact routes don't need to.
        t = transport([("shards_recall", [REAL, TANNING]),
                       ("shards_search", [REAL])])
        r = recall("When is Maya's birthday?", t)
        self.assertEqual([c[0] for c in t.calls], ["shards_recall", "shards_search"])
        self.assertEqual(r.accepted[0].shard_ref, "101@db3")
        self.assertEqual(r.accepted[0].routes, ["semantic", "keyword"])

    def test_snippet_counts_as_content_and_incomplete_retries(self):
        meta = {"id": "federation_meta", "title": "recall INCOMPLETE", "content": "{}"}
        snippet_hit = {k: v for k, v in REAL.items() if k != "content"}
        snippet_hit["snippet"] = REAL["content"]
        t = transport([("shards_recall", [TANNING, meta]),
                       ("shards_recall", [TANNING, meta]),
                       ("shards_search", [snippet_hit])])
        r = recall("When is Maya's birthday?", t)
        self.assertEqual(len(t.calls), 3)  # incomplete semantic retried once
        self.assertTrue(r.incomplete)
        self.assertEqual(r.verdict, "ANSWERABLE_INCOMPLETE")
        self.assertIn("June 2", r.accepted[0].hit["content"])

    def test_exact_routes_after_keyword_miss_and_dedup_provenance(self):
        weak = {"id": 505, "_db_index": 2, "title": "Maya notes",
                "content": "Maya mentioned a birthday once, details elsewhere."}
        # Weak hit is accepted (2/2 terms?) only if coverage high; use a
        # longer question so it stays unconvincing and routes keep going.
        t = transport([("shards_recall", [GAS]),
                       ("shards_search", [weak]),
                       ("shards_search", [REAL, weak])])
        r = recall("When is Maya's birthday and what lighthouse day was it?", t)
        self.assertEqual(r.verdict, "ANSWERABLE")
        self.assertEqual(r.accepted[0].shard_ref, "101@db3")
        weak_hits = [h for h in r.accepted + r.rejected if h.shard_ref == "505@db2"]
        self.assertEqual(len(weak_hits), 1)  # deduped across routes
        self.assertEqual(len(weak_hits[0].routes), 2)  # provenance kept

    def test_no_relevant_shard_never_presents_junk(self):
        t = transport([("shards_recall", [TANNING, GAS])] +
                      [("shards_search", [GAS])] * 4)
        r = recall("When is Maya's birthday?", t)
        self.assertEqual(r.verdict, "NO_RELEVANT_SHARD")
        self.assertEqual(r.accepted, [])
        self.assertTrue(r.rejected)

    def test_route_error_does_not_sink_the_rest(self):
        t = transport([("shards_recall", RuntimeError("gateway 530")),
                       ("shards_search", [REAL])])
        r = recall("When is Maya's birthday?", t)
        self.assertEqual(r.verdict, "ANSWERABLE")
        self.assertIn("gateway 530", r.routes_tried[0]["error"])

    def test_same_shard_without_db_index_dedups_and_proximity_wins(self):
        search_copy = dict(REAL); search_copy.pop("_db_index")
        digest = {"id": 606, "_db_index": 2, "title": "Daily digest",
                  "content": "Maya filed a report. Unrelated birthday news elsewhere. "
                             "A lighthouse photo ran in another story."}
        t = transport([("shards_recall", [REAL, digest]),
                       ("shards_search", [search_copy])])
        r = recall("When is Maya's birthday and what lighthouse day was it?", t)
        self.assertEqual(len([h for h in r.accepted + r.rejected
                              if h.hit.get("id") == 101]), 1)
        self.assertEqual(r.accepted[0].hit["id"], 101)

    def test_exact_routes_are_identifying_first_and_unique(self):
        terms = query_terms("What pendant does Luna wear, the silver fern?")
        routes = exact_routes(terms, tried=["pendant Luna wear silver fern"])
        self.assertTrue(routes)
        self.assertIn("Luna", routes[0][1])
        self.assertEqual(len({q for _, q in routes}), len(routes))


class ParsingAndFalsifiers(unittest.TestCase):
    def test_structured_content(self):
        payload = {"content": [{"type": "text", "text": "noise"}],
                   "structuredContent": {"hits": [REAL, GAS], "count": 2}}
        self.assertEqual([h["id"] for h in parse_mcp_hits(payload)], [101, 303])

    def test_text_fallback_with_degraded_prefix(self):
        import json
        text = "[fan-out degraded: whoart=530]\n" + json.dumps(REAL) + "\n" + json.dumps(GAS)
        hits = parse_mcp_hits({"content": [{"type": "text", "text": text}]})
        self.assertEqual([h["id"] for h in hits], [101, 303])

    def test_falsifier_needs_every_group_in_one_shard(self):
        expected = [["June 2"], ["1991"]]
        self.assertTrue(shard_passes(REAL, expected))
        self.assertFalse(shard_passes(TANNING, expected))  # year alone is not an answer


if __name__ == "__main__":
    unittest.main()
