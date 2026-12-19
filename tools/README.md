# Kaedra Tools

Loose tool work from Kaedra's box, gathered Dec 18, 2026. Code and docs only: models, renders, datasets, caches, ledgers and run output stay on the box, and each tool's README names what it needs locally. Paths that used to be hardcoded to one machine now read `KAEDRA_WORKSPACE` (default `~/workspace`).

## Fashion pipeline
- `wording-compiler`: clean fashion-editorial wording first, 12 of 12 PASS before any render. 23 tests.
- `color-compiler`: palettes with WCAG and delta-E math, frequency cooldowns. 13 tests.
- `location-compiler`: real sun, weather and place briefs with a wishlist ledger. 13 tests, now runnable without pytest.
- `pose-engine`: Rust pose library and deterministic resolver over 22 measured poses. 13 integration tests.
- `pose-native`: RTMPose measurement, pose compiler and brief drafter (keypoint dumps and run output stay local).
- `facial-parity`: identity gate, face embedding distance against the canonical reference (ONNX models stay local).
- `face-swap`: Kaedra's own swap and seam-fix experiments (the third-party facedancer trial and all models stay local).
- `fashion-native`, `fashion-trends`: local garment detection and trend ingestion. The Noozra and GNews adapters in trends are deliberate registry slots that raise with onboarding steps; they need a feed list and a key respectively, so they are not faked here.

## Lanes and infrastructure
- `nim-lanes`: NVIDIA NIM free-tier MCP lanes by job.
- `gemma4-local`: local Gemma 4 vision and segmentation agent on Ollama.
- `nougen-clock-tower-loop`: photo loop Worker, R2 uploads, Shards-lite log, paywalled gallery. 9 JS plus 8 Python tests. The wrangler config carries placeholders for the D1 id and Stripe publishable key; real values go in with `wrangler secret put` and your own config.
- `rea-tools`: environment script for the Ghidra toolchain.
- `writing-craft`: prose craft metrics, stdlib only.

## Tests, Dec 18, 2026
Wording 23, color 13, location 13, pose-engine 13, clock-tower 9 JS + 8 Python, all passing, plus a compile pass over every Python file. Tools that need models, a GPU, Ollama or a stored connector key were not run live here, and their READMEs say so.

## Validation on capture and the test runner, Dec 18, 2026
`python3 tools/run_tests.py` runs every offline suite and fails a suite that collects zero tests, because that is exactly how 23 tests sat unrun: three suites used plain `test_*` functions unittest could not see, the pose-compiler suite had `unittest.main()` halfway down the file, and the root `.gitignore` blanket-ignored `test_*.py`, so that suite never reached the repo. Suites under `tools/*/tests` get picked up automatically. Rust and node suites say NOT RUN when the toolchain is missing instead of staying quiet.

Fashion trends and B-roll manifests now validate at the write instead of after it. `Store.upsert_group()` rejects a malformed trend record with every bad field named and touches nothing; `broll-clean/checker.py` gained `write_manifest()`, which build scripts should call in place of `json.dumps` plus a checker run afterwards. Both were checked read only against the real data first: all 13 trend rows pass, and 453 of 454 filed manifests pass, with the one failure carrying a real misspelled field no rule ever read.
