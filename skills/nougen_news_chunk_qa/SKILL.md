# NouGen News Chunk QA

## Claim the slot and story before building

- Claim the edition slot and the story slug in the shared coverage ledger before research or rendering, with the lane and claim time. A lane that finds a live claim builds the next uncovered slot instead.

- Search the full filed stem and story list before building, never a tail truncated or recent only list. Match story identity by subject and product as well as slug, because the same story can return under a new slug or a new slot.

- Recheck the claim and the filed list immediately before upload. When another lane filled the slot while you built, hold your package as a BACKUP candidate and do not file a second AIR package for that slot.

- When a duplicate story is caught after filing, trash the duplicate files, verify zero live, and remove that slot from the open producer picks in the same pass. Verify a collision live before repeating it as open, so a resolved duplicate never rides later reports as stale.

- Advance the coverage frontier only after the filing receipts verify. A local PASS is building, not filed, and coverage holds at the last verified slot until the upload count confirms.

## Split the hold before you repair

- Split every HOLD into HOLD-RENDER or HOLD-CONTENT and name the axis in the report.

- Treat stale audio or a stale script line as HOLD-CONTENT and queue a re-record in the same pass.

- Never re-render video over audio that still carries the stale line.

- Check HOLD and DO-NOT-AIR status before filing any derivative and never upload a byte identical duplicate.

## Diff delivered audio against the corrected script

- Transcribe delivered audio with the transcribe_recordings skill and diff it word by word against the corrected script.

- Quote any stale line with its timestamp and mark the chunk HOLD-CONTENT until the re-record passes.

- Record both wordings when ASR or the worker adjusts a sentence and keep the script file as the source of truth.

- Run this diff before filing any short or master, not only after a complaint.

## Match captions to the picture line by line

- Read each caption line and confirm the picture shows that subject at that moment.

- Re-cut any line where the picture shows a different subject and re-check the changed lines.

- Vision check actual frames and measure caption placement before delivery.

- Keep one caption layer at a time and never draw text over burned in footage text.

## Check mobile and vertical delivery

- Encode mobile cuts as H.264 with yuv420p and verify the file plays on a phone before filing.

- Anchor vertical captions right under the seam of the 16 by 9 strip and keep a single clean band.

- Run the ghosting gate and confirm no caption text ghosts over faces or footage.

- Label LATE by Drive file timestamps, not by a script header label, and correct the handoff when they disagree.

## File only what passed

- File audio, script, B-roll sources and a handoff note that names the vision check and the audio diff.

- Report HOLD axis, owner and next action in one short line for anything held.

- Keep clearance flags honest and never present a WARN as a PASS.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Re-record the full chunk in Muse voice when a stale line sits in delivered audio, because a caption fix alone cannot remove spoken stale facts.

- Cut a native vertical render when the Short matters, because a centre crop can cut faces and shrink cards.

- Ask Dave or Nou for the air call on grave or fact flagged chunks, because those wait for a yes even when the render passes.
