import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { buildEntry, canonical, verifyChain, markUnknown } from "../src/log.js";

const FIX = new URL("./fixtures/chain.json", import.meta.url);

async function sampleChain() {
  const out = [];
  const bodies = [
    { hop: "transfer", session: "ct-fixture", at: "2026-12-06T21:58:02.000Z", object: { key: "raw/ct-fixture/IMG_1.CR3", sha256: "a".repeat(64), bytes: 25165824 },
      data: { source: "r6-wifi", exif: { camera: "Canon EOS R6", serial: null, taken_at: "2026:12:06 16:57:41" }, note: "café ☕ \"quoted\" \u0001" } },
    { hop: "edit", session: "ct-fixture", object: { key: "draft/ct-fixture/IMG_1.jpg", sha256: "b".repeat(64) },
      data: { source_sha256: "a".repeat(64), profile: "v1", tool: "lightroom-api", generative: "no", adjustments: { exposure: "+0.30", temp: "5600" } } },
  ];
  const actors = [{ kind: "device", id: "a17" }, { kind: "machine", id: "phoebus" }];
  for (const [i, body] of bodies.entries())
    out.push(await buildEntry({ body, actor: actors[i], tail: out.at(-1), ts: `2026-12-06T21:58:0${3 + i}.000Z` }));
  return out;
}

test("canonical JSON sorts keys and refuses floats", () => {
  assert.equal(canonical({ b: 1, a: { d: "x", c: [2, "y"] } }), '{"a":{"c":[2,"y"],"d":"x"},"b":1}');
  assert.throws(() => canonical({ x: 0.3 }));
  assert.deepEqual(markUnknown({ a: null, b: "", c: { d: undefined }, e: 0 }), { a: "unknown", b: "unknown", c: { d: "unknown" }, e: 0 });
});

test("builder is deterministic and matches the shared fixture (Python verifies the same file)", async () => {
  const chain = await sampleChain();
  if (!existsSync(FIX)) writeFileSync(FIX, JSON.stringify(chain, null, 2) + "\n");
  assert.deepEqual(chain, JSON.parse(readFileSync(FIX, "utf8")));
  assert.equal((await verifyChain(chain)).ok, true);
  const broken = structuredClone(chain); broken[1].prev = "c".repeat(64);
  assert.deepEqual((await verifyChain(broken)).problems.length > 0, true);
});
