# Wording compiler, fashion prompt preflight

Dave ruling 2026-12-10: clean wording always, enforced by a preflight
compiler, not by prose. Pose, color and location already compiled in
code. Wording was hand-written each hour, so banned descriptors,
cross-girl identity fragments and missing canon reached the render
tool unchecked, and prompts were never saved as artifacts.

## Hourly flow, all eight prompts

1. Write a manifest JSON, one entry per girl and slot, with the
   compiled pose, color and location lines as inputs:

```json
[
  {"girl": "kaedra", "slot": "mimic", "trend": "velvet draped sculpted",
   "garment": "draped velvet build", "pose": "<prompt_pose>",
   "color": "<prompt_color>", "location": "<prompt_location>"},
  {"girl": "ember", "slot": "lingerie", "trend": "velvet draped sculpted",
   "garment": "velvet lace motif"}
]
```

2. Run the gate before any render:

```bash
python3 ~/workspace/wording-compiler/wording_compiler.py batch \
  --manifest <run>/prompt-manifest.json --out <run>/prompts
```

3. Exit 0 and 8 of 8 PASS means render only the compiled
   `<girl>-<slot>.prompt.txt` files, verbatim. Any FAIL means fix the
   manifest and rerun. A failing or hand-edited prompt never renders.
4. Report preflight pass count and replacements made, beside gate
   scores and seedable counts. Prompt files and
   `preflight-report.json` stay in the run folder as artifacts.

## What it enforces

- Banned descriptors replaced with clean editorial wording at compile
  time (skimpy, micro, thong, sheer, deep V, bronzed, and the rest of
  the table in `wording_compiler.py`), replacements reported.
- Kaedra canon in every slot: exact face, deep brown skin held, 39 to
  27 to 42, hips 42, rounded deep U, shard earrings, gold N pendant.
- Ember lock in every slot: exact face, platinum blunt bob with bangs,
  fair skin held, no tan. No Kaedra measurements or signature features,
  no retired name, measurements never invented.
- Premium shelf standard in every slot, swim and lingerie render the
  actual two-piece silhouette full frame, no skirt or dress swap.
- Kaedra tattoos are canon (Dave Dec 14, 2026): canonical tattoos
  preserved as in her reference in every Kaedra slot, no design or
  placement invented beyond the reference. Ember and Zara keep clean
  unmarked skin, no tattoo. No affirmative text, lettering or
  watermark language for any girl.
- Hand-written prompts can be gated with `check --girl --slot --file`.
  Check fails banned words, missing canon, cross-girl contamination
  and substitution before render.
- Regeneration after a flaw goes back through compile with the
  positive spec. Do not name the flaw into the prompt.

## Tests

```bash
cd ~/workspace/wording-compiler && python3 -m unittest discover -s tests
```

18 tests: all eight girl and slot combinations compile and pass,
sanitize replacements, check failures, batch exit codes and artifacts.
