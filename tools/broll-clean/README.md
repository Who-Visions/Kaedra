# Kaedra B-roll copyright-clean system

Built 2026-12-09 from the two Dave-uploaded Claude Code NouGen News shorts
(Sonic 4 trailer; Fortnite AI Skin Fight backlash). Full analysis:
~/workspace/research/claude-code-broll-copyright-clean-2026-12-09.md

This is an editorial gate, not legal advice and not a clearance. Credits do
not equal a license. A checker PASS means the package follows house rules and
is ready for a producer call. A clearance hold means that clip waits.

## The shape to copy

- Short excerpt clips, never a full trailer.
- Commentary carries the story: Kaedra narration plus word-by-word burned
  captions, white text with green operative words. Captions alone are the
  floor, narration plus captions is the standard.
- Top-left bug: NOUGEN NEWS plus date. Letterbox bars keep captions clear.
- Bottom lines, kept separate: Source: who reported it. Footage: who owns or
  captured the pictures. Post @handle on X for social posts.
- Titles, original list cards, original data cards, and credited tweet cards
  do the transformation work.
- Original audio, music, and dialogue stripped. Narration plus a licensed
  bed replaces it. True peak at or below -1.0 dBTP, one house loudness
  target checked before filing. The analyzed Fortnite short peaked at +0.24
  true peak; that never ships again.

## Checklist, every story with B-roll

1. Prefer press-kit, publisher-provided, licensed, public-domain, or
   Creative Commons material. Fair-use news reporting is the fallback for
   short excerpts the commentary genuinely needs.
2. Each clip at or below 8 seconds and at or below 10 percent of its source.
3. Total excerpts at or below 30 seconds per story. No full trailer, no
   effectively-full work.
4. Original audio, music, and dialogue removed from every excerpt.
   Replacement is Kaedra narration and/or a licensed bed, license noted.
5. Burned captions on, NOUGEN NEWS bug with date on, source credit line on,
   footage credit line on.
6. Social and tweet cards credited with handle plus date, on screen and in
   the manifest.
7. List, data, and title cards are original Kaedra graphics. Never screenshot
   another outlet's graphic and call it a card.
8. watermark_removed is false on every clip. Never crop, blur, or cover a
   frame to hide a credit, logo, or watermark. Logo handling is preserved,
   credited, not_present, or original_card.
9. license_status stated per clip: licensed, press_kit, publisher_provided,
   public_domain, creative_commons, platform_library, own_work, or
   fair_use_news_reporting. Unknown or unlicensed cannot air.
10. Clearance flag set when an excerpt takes the heart of the work (the
    reveal, climax, or signature moment), when market substitution risk is
    high (the short replaces watching the source), when the source is a
    small creator, or when status is unresolved. Flagged clips hold for a
    producer or Dave call.
11. SOURCES.md filed with the B-roll, crediting photographers,
    videographers, and editors where fetchable, plus agency, date, URL, and
    rights flag per item. Where no creator is named on the source page, say
    so plainly instead of leaving it blank.
12. Manifest JSON written, checker run, result pasted into the handoff note.
    Expect Content ID risk on music beds and creator captures even when the
    use is defensible; the manifest plus SOURCES.md is the dispute record.

## Manifest format

One JSON file per story. Story level:

- story_id or title
- sources_md_present true, or sources_md_path pointing at SOURCES.md
- sources_credits_complete true
- burned_captions, bug_overlay, source_credit_line, footage_credit_line: true
- narration_or_licensed_bed true
- clips: list below

Per clip:

- id, clip_type: excerpt, trailer_excerpt, gameplay, photo, social_card,
  tweet_card, list_card, data_card, or title_card
- source_url: http(s) URL of the source
- footage_credit: owner or capturer of the pictures
- source_credit: who reported it
- clip_seconds, source_total_seconds (source total required for excerpts)
- original_audio_removed true; original_music_removed and
  original_dialogue_removed true when present
- commentary_over true
- caption_title_overlay true
- watermark_removed false, required, no exceptions
- crop_hides_credit false when present
- logo_handling: preserved, credited, not_present, or original_card
- license_status: see checklist item 9
- is_full_trailer false; is_heart_of_work and market_substitution_risk
  (low or high) assessed honestly; clearance_flag true when either bites
- social cards: social_handle and social_date
- list/data/title cards: card_original true

See examples/pass-manifest.json and examples/fail-manifest.json.

## Run the checker

    python3 ~/workspace/nougen-news/broll-clean/checker.py MANIFEST.json
    python3 ~/workspace/nougen-news/broll-clean/checker.py MANIFEST.json --json
    python3 ~/workspace/nougen-news/broll-clean/checker.py MANIFEST.json --strict

Exit 0 is PASS, or PASS WITH CLEARANCE HOLD when a flagged clip must wait.
Exit 1 is FAIL: fix the named errors, do not file around them. Exit 2 means
the manifest could not be read. Warnings name fair-use and Content ID risk;
--strict makes warnings fail too, for pre-air checks on sensitive stories.

## Filing

File the manifest and SOURCES.md with the B-roll in Drive Chunks Inbox/Kaedra,
and put the checker verdict line, clip count, total excerpt seconds, and any
clearance holds in the handoff note so Nou sees the rights state at a glance.

## Remotion lane, added Dec 10 2026

Dave: add Remotion, not instead. We add and we amend. The Remotion
workspace at ~/workspace/nougen-news/remotion/ composes captions, bug,
bottom-right credit and cards in TypeScript React, alongside this ffmpeg
lane. Asset prep, manifest, checker and clearance holds stay here and
govern both lanes. Skill: ~/workspace/custom-skills/remotion-broll/.

## Site palette default (Dave 2026-12-10, pulled from nougenai.com/news)

Neon green `#39FF88` main (subject word, operative caption words, bug dot),
emerald `#10B981` (borders, avatar ring, underline, buttons), gold
`#CFAF5A` (bullets, key number, source credit, glows, rings), obsidian
`#05050A` background, text `#EDEDED`. Card: obsidian field, emerald border
and avatar, gold bullets and gold source credit, off-white text. On-screen
text: subject in neon, key number in gold, emerald underline. Guessed gold
`#E8B86D` is retired, it came from another project.
