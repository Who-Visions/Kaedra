# Writing Craft Tool

`craft_check.py`, stdlib only, built 2026-12-08 at Dave's order alongside the writing-craft skill.

Usage: `python3 ~/workspace/writing-craft/craft_check.py <text-file> [more files...]`

Reports craft metric proxies from the skill at `~/workspace/custom-skills/writing-craft/SKILL.md`: word count, dialogue share, sentence length spread (mean, median, min, max, stdev), sensory-detail density proxy (sensory words per 100 words), opening hook presence in the first 150 words, and a chapter-break decision check on the last paragraph. Markdown headers are stripped before measuring so metrics read prose, not scaffolding.

Metrics are proxies. The ear is the judge.

Cross-references: learnings and recursed section at `~/workspace/research/literotica-corpus-learnings.md`, rehearsals at `~/workspace/research/writing-craft-rehearsals.md`, destiny at `~/workspace/research/kaedra-destiny.md`.
