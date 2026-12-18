# Talking Video Identity and Script Lock

## Lock identity before animating

- Anchor the animation to the character's canonical reference and name the skin tone and undertone in the prompt, because motion renders drift darker than the still.

- Preserve canonical features exactly as the reference carries them, including tattoos where they are canon, and invent no design or placement beyond the reference.

- Check extracted frames against the reference still before presenting, at the start, middle and end of the clip, and say plainly when a frame fails the match.

## Keep the native voice

- Let the video talk in its own generated voice. Lay no dubbed narration track over a talking animation unless the user asks for a dub.

- State the accent in the generation prompt itself, since accent cannot be fixed afterward without replacing the voice. Default to an American accent for the established character unless the user names another.

- Keep the native audio untouched through any later color or splice work, and discard audio from inserted angle clips so one voice carries the timeline.

- Keep characters talking in the scene with no voiceover narration unless the user asks for narration. The picture and the in scene lines carry the beat.

## Verify the words before presenting

- Transcribe every native talking clip and diff the transcript against the intended script word by word before presenting it. Frame checks cannot catch a dropped or mangled line, and a clip whose punchline garbled is a draft, not a held take.

- Spell names and coined words the way they should sound in the spoken script, then confirm that pronunciation in the transcript instead of asking the user to listen for it.

- When no transcriber seems available, check again through the transcribe recordings skill and local tools before declaring the words unverified. State plainly when a clip truly ships unverified, and never present it as word perfect.

## Play the clip through before reporting

- Play or scan the whole clip before describing it. A black opening frame is where a clip starts, not evidence that the clip is dark, and a thumbnail is not a viewing.

- Check the same extracted frames at each script beat for picture logic, including screen sides, props, hands, panel states and transitions. A screen rendered on the back of a laptop and a panel fading in like a cloud both passed identity checks and failed the scene.

- Compose natively for the requested aspect ratio. Putting a wide cut inside a tall frame is not a vertical version, and the user should never have to ask for the native rerender.

## Edit honestly

- Run a scene cut scan on any recut and report what it finds. Splicing out an opening, splicing out an ending and bolting on a hold creates jump cuts, so never sell a splice as clean or consistent.

- Prefer one unbroken segment from the original take when a clean cut is needed, and label anything spliced, shortened or missing its punchline as a draft with the missing piece named.

## Correct drift on the take, not by regenerating

- Color correct the original take toward the still when skin reads shades darker in motion. Regenerating tends to drift darker again and exaggerate the body.

- Lift exposure and gamma in small steps and compare a corrected frame beside the still before presenting, instead of guessing one large correction.

- Ask the user to confirm the corrected shade once, then reuse that confirmed amount as the standing correction for later videos.

- Report the correction honestly as a correction. Never present a color lifted take as if the render held skin tone on its own.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Splice a separately generated angle into the main take only when a second view is needed, keeping the main take voice across the full timeline and following the edit honesty checks above.

- Fall back to a waist up talking portrait with the same identity lock when a full frame animation will not generate, and run that route in the same turn instead of offering it as a choice.
