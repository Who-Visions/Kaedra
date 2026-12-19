#!/usr/bin/env python3
"""Run a falsifier set against the fleet: semantic-only versus the wrapper.

A falsifier file is a JSON list of questions the agent must be able to answer
from shards, each with the substrings a correct shard has to contain:

    [{"id": "example",
      "question": "When did the lighthouse open?",
      "expected": [["lighthouse"], ["1901", "1902"]]}]

``expected`` is a list of groups; a shard passes when it contains at least
one substring from every group (case-insensitive), all in that single shard.
Stitching an answer together from fragments of unrelated hits does not count.

Before: a pass means one of the raw semantic hits passes, wherever the
semantic route ranked it, junk and all. That is generous to the baseline on
purpose, so the comparison cannot be accused of rigging. After: a pass means
one of the wrapper's accepted hits passes. The runner also reports where the
passing shard ranked and how much junk surrounded it, because "the answer
was hit number nine under eight news stories" is a failure in practice even
when it is a pass on paper.

Real falsifier files hold personal canon, so they stay local and out of the
repo. Only synthetic examples belong in version control.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from recall_wrapper import mcp_transport, recall  # noqa: E402


def shard_passes(hit: dict, expected: list) -> bool:
    hay = f"{hit.get('title','')}\n{hit.get('content','')}".lower()
    return all(any(str(s).lower() in hay for s in group) for group in expected)


def first_pass_rank(hits: list, expected: list) -> int | None:
    for i, hit in enumerate(hits, 1):
        if shard_passes(hit, expected):
            return i
    return None


def run(cases: list, transport, limit: int = 8, top: int = 5) -> dict:
    rows = []
    for case in cases:
        result = recall(case["question"], transport, limit=limit)
        accepted = result.accepted[:top]
        before_rank = first_pass_rank(result.semantic_raw, case["expected"])
        after_rank = first_pass_rank([h.hit for h in accepted], case["expected"])
        # Junk that a raw-semantic caller would have had to wade through:
        # semantic hits the gate rejected, matched back by shard id.
        rejected_ids = {h.shard_ref for h in result.rejected}
        semantic_junk = sum(
            1 for h in result.semantic_raw
            if f"{h.get('id', h.get('shard_id','?'))}@db{h.get('_db_index', h.get('db_index','?'))}"
            in rejected_ids
        )
        rows.append({
            "id": case.get("id", case["question"][:40]),
            "question": case["question"],
            "before_pass": before_rank is not None,
            "before_rank": before_rank,
            "semantic_hits": len(result.semantic_raw),
            "semantic_junk": semantic_junk,
            "after_pass": after_rank is not None,
            "after_rank": after_rank,
            "verdict": result.verdict,
            "accepted": len(accepted),
            "routes": [f"{r['route']}({r['hits']})" + ("!" if r["error"] else "")
                       for r in result.routes_tried],
            "route_errors": [r["error"] for r in result.routes_tried if r["error"]],
            "winning_shard": accepted[after_rank - 1].shard_ref if after_rank else None,
            "top_shards": [h.shard_ref for h in accepted],
        })
        print(f"{rows[-1]['id']:<24} before={'PASS' if before_rank else 'FAIL'}"
              f"(rank {before_rank}, junk {semantic_junk}/{len(result.semantic_raw)})  "
              f"after={'PASS' if after_rank else 'FAIL'}(rank {after_rank}, "
              f"{rows[-1]['winning_shard']})  routes={','.join(rows[-1]['routes'])}",
              flush=True)
    n = len(rows)
    summary = {
        "cases": n,
        "before_passed": sum(r["before_pass"] for r in rows),
        "after_passed": sum(r["after_pass"] for r in rows),
        "before_rate": f"{sum(r['before_pass'] for r in rows)}/{n}",
        "after_rate": f"{sum(r['after_pass'] for r in rows)}/{n}",
        "rows": rows,
    }
    print(f"\nsemantic-only: {summary['before_rate']}   wrapper: {summary['after_rate']}")
    return summary


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("falsifiers", help="local JSON falsifier file")
    p.add_argument("--limit", type=int, default=8)
    p.add_argument("--out", help="write the full JSON report here")
    a = p.parse_args(argv)
    cases = json.loads(Path(a.falsifiers).read_text())
    summary = run(cases, mcp_transport(), limit=a.limit)
    if a.out:
        Path(a.out).write_text(json.dumps(summary, indent=2))
        print(f"report: {a.out}")
    return 0 if summary["after_passed"] == summary["cases"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
