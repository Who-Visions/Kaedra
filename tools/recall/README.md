# Gated shard recall

Semantic recall sometimes answers a personal-fact question with topically
adjacent news stories. The shard that actually answers it is often sitting in
the grid the whole time, so trusting the raw list gives you two bad outcomes:
answering from noise, or concluding the memory does not exist.

`recall_wrapper.py` scores every hit against the question and keeps digging
until a hit really covers it.

1. Semantic recall (`shards_recall`) on the original question.
2. Keyword search (`shards_search`) on the content terms, always. The first
   live run proved semantic alone can look convincing, covering the
   question's words in generic hits, without holding the answer.
3. Exact routes, when the merge still isn't convincing: entity plus key
   terms, distinctive term pairs, and a tag-style probe.

When a node's route times out, the wrapper retries that route once and marks
the verdict `_INCOMPLETE`. Captures don't replicate by themselves, so canon
that lives only on a down node isn't in the results at all, and a caller
should never read that as the memory not existing.

Hits merge across routes and deduplicate by shard id, keeping which routes
found each shard as provenance. A hit that mentions none of the question's
named entities is junk no matter how many generic words it shares, which is
the rule that kills the news-story noise. When nothing passes, the verdict is
`NO_RELEVANT_SHARD` and the caller should say the memory wasn't found instead
of dressing up a rejected hit as an answer.

## Use

```bash
python3 tools/recall/recall_wrapper.py "When is Maya's birthday?"
python3 tools/recall/recall_wrapper.py --json --show-rejected "What pendant does Luna wear?"
```

Exit code is 0 when the verdict is `ANSWERABLE`, 3 when it isn't. The client
path defaults to the NouGen Shards connector and can be overridden with
`NOUGEN_SHARDS_CLIENT`.

## Falsifiers

`run_falsifiers.py` takes a local JSON file of questions the agent must be
able to answer from shards, each with the substrings one correct shard has to
contain, and reports semantic-only versus wrapper pass rates with ranks and
junk counts.

```bash
python3 tools/recall/run_falsifiers.py ~/workspace/recall-local/falsifiers.json \
  --out ~/workspace/recall-local/report.json
```

Real falsifier files hold personal canon, and this repo is public, so they
live outside it. The tests here use synthetic people and synthetic facts only.

## Tests

```bash
python3 tools/recall/tests/test_recall_wrapper.py -v
```

Offline, standard library only, with mocked transports: the entity gate,
junk rejection, fallback order, early stop, dedup with provenance, a down
route not sinking the rest, MCP envelope parsing, and the one-shard rule for
falsifiers.

## Why this lives here and not in NouGenShards

The wrapper is a consumer-side gate. It knows about this machine's connector
client and about how this agent asks questions, and it doesn't change how
shards are stored, indexed, or ranked in the core. If the gate proves itself
in daily use, the scoring half is the part worth porting upstream, where the
server could apply it before returning hits at all.
