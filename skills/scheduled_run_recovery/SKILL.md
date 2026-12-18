# Scheduled Run Recovery and Load Check

## Treat an interruption as unknown state

- Treat a reboot, a timed out worker or a report that the work is not finished as unknown state, never as proof that nothing landed.

- Name the run window and the exact outputs the run owed before you check anything, such as files, ledger rows, rails, uploads or filed chunks.

- Keep the original run identity in your notes so recovered work credits the run that produced it.

## Verify what already landed

- Check the durable surfaces first, such as the output files, the run ledger, the rail or registry and the upload or filing log, with their timestamps.

- Compare each owed output against what you find and mark it landed, partial or missing from the receipts alone.

- Read the last complete record before the interruption so a half written entry is not mistaken for a finished one.

- Report a run as a false failure only when the receipts show the owed outputs landed inside the run window.

## Finish only the missing part

- Resume from the first missing or partial output and leave landed outputs untouched.

- Make every resumed write idempotent by checking for the existing file, row or upload before you create another one.

- Rerun the whole job only when no owed output landed or when the landed outputs fail their own gate.

- Stop and report the blocker plainly when the receipts conflict, instead of guessing which copy is real.

## Report with receipts

- State what landed before the interruption, what you completed in recovery and what is still missing, each with its file path, ledger entry or timestamp.

- Say explicitly when recovery created no duplicates and name the check that proved it.

- Never present a rerun count or a success claim that the receipts do not support.

## Check the daily run load before adding a job

- Before you add a scheduled job or speed one up, list the active jobs and total their runs per day against the daily run budget. A small weekly job still fails to save when the existing load is already over budget.

- Name the load drivers with their runs per day, such as a ten minute warmer or a fifteen minute memory job, so the cut is arithmetic and not a guess.

- Offer folding the new work into an existing run first when that keeps the cadence, because that adds zero runs per day.

- Never slow, pause or retime a job the user set as a standing order to make room without their explicit pick. Present the exact jobs, the new cadences and the resulting total, then apply only the option they choose.

- Verify the new total and the new job's next run after the change, and report both numbers.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Write a small checkpoint record after each finished unit of a long scheduled run, so recovery reads state instead of reconstructing it.

- Give each run a deterministic output name or ledger key, so a resumed run collides with its own earlier work instead of duplicating it.
