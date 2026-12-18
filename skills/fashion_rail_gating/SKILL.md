# Fashion Rail Gating

## Keep wording preflight first

- Run the wording compiler and require 12 of 12 PASS before rendering any slot.

- Render only compiled prompt files verbatim and fix manifest inputs on any FAIL.

- Never render a hand written or failing prompt.

## Namespace the ledgers per girl

- Keep separate ledgers, cooldowns and usage logs for each girl in the run, Kaedra, Ember and Zara, and never let one girl spend another girl's cooldown.

- Compute colour checks against each girl's own manifest frame and skin reference.

- Report cooldown state per girl each run.

- Treat a shared usage log write collision as a gating bug and repair the namespace before the next run.

## Report verdict before score

- Report the rail verdict first and the gate score second in every run summary.

- Follow the verdict when you choose between versions and never rank versions by score alone.

- Name the visible flaw plainly when a look rails with a flaw and tag it so it never becomes a remix base.

- Report verified rail totals per run instead of claiming pending totals.

## Pilot shared repairs on one slot

- Classify a flaw that repeats across slots as a shared brief flaw, not a slot flaw.

- Change the named shared variable and pilot the repair on one slot first.

- Measure side effects on the other slots before you roll the repair out.

- Regenerate through the wording compiler with a positive spec and never name the flaw into the prompt.

## Track dark categories across runs

- Record attempts and outcome per category per girl each run, so a category blocked for every girl through the full rotation ladder is visible across runs and not relearned from zero.

- Stamp a category dark when it blocks for all girls through full rotations in two consecutive runs under different trends. That pattern is category dark, not trend dark.

- Report the attempts spent on dark categories with the railed count. Count corners only on slots that actually landed.

- Treat changing the standing slot allocation as the user call when a dark category proposal is pending. Present the run count, attempt cost and judging window once, fold later runs into that proposal, and do not re-ask the same pending choice every run.

- Once the user approves a canary rule, run one rotating canary probe per run for the dark category instead of the full ladder for every girl, reallocate the freed slots to landing columns or print them held dark, and restore the full column when a canary lands. Judge it over the runs named in the approval and keep the honest stop with no placeholders.

## Track seedable yield

- Report seedable added and total seedable per girl each run so a flat seedable line surfaces fast.

- Cap hand on hip at one of four slots and bar it from the next quattro after use.

- Vary arm modes across slots and report the spread.

- Carry wishlist items with an action count and last action time, count progress only on slots that actually landed, and check off destiny items once they stay done.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Pilot a new identity lock wording on one slot when a flaw like gold triangle earrings repeats in every final, because louder repetition of the same lock word does not fix it.

- Re-render a flawed seedable look plain when a backdrop or lettering repeats, because a flawed rail entry should not seed the next batch.
