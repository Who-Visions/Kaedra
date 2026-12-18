# Red carpet test, Dec 7 2026

Run after the teacher loop closed, to answer the open question: does the
corrected native model hold up on a photo it never trained on?

## Photos (public, downloaded Dec 7)

- Zendaya, CinemaCon 2026, Schiaparelli suit for Dune: Part Three press.
  Source: Red Carpet Fashion Awards,
  https://www.redcarpet-fashionawards.com/2026/04/15/zendaya-wore-schiaparelli-to-cinemacon-2026/
  Published description: tailored two-piece, long-sleeve jacket with
  exaggerated collar, matching knee-length pencil skirt.
  File: zendaya-cinemacon-schiaparelli.jpg (705x1024)
- Zendaya, Oscars, pink satin gown with black sequined palm trees.
  Source: Getty via Bustle,
  https://imgix.bustle.com/uploads/getty/2024/3/10/45e05899-f275-4529-9899-c62b9cf3c5b3-getty-2074311599.jpg
  Published description: floor-length, one-shoulder, mermaid-style gown.
  File: zendaya-oscars-pink-gown.jpg (4000x6000)

## Native results, corrected (default threshold 0.25)

CinemaCon Schiaparelli:
- skirt 0.474, box (240,402)-(422,722)
- jacket 0.312, box (229,156)-(462,511), corrected_from long_sleeve_top,
  rule long_sleeve_top+skirt -> jacket

Oscars pink gown:
- sling_dress 0.434, box (1191,1302)-(2286,5621)

Raw (no corrections) for comparison:
- CinemaCon: skirt 0.474, long_sleeve_top 0.312
- Oscars: sling_dress 0.434 (unchanged)

## Verdict

Both correct at label level, boxes checked visually on the annotated
copies and they frame the garments right.

The big one is CinemaCon: the jacket rule learned from the blazer render
generalized to a real red carpet suit it never saw. Raw said
long_sleeve_top, corrected says jacket, and the outfit really is a
jacket plus pencil skirt. That is the teacher lesson working outside
the four training photos.

Oscars needed no correction: sling_dress is the right call for a
one-shoulder floor-length gown.

Limits still showing: confidence is low (0.31-0.47), the jacket box
overlaps the skirt at the waist, the gown box starts a little below
the shoulders, and accessories (earrings, bracelet, clutch, heels)
stay invisible, same as before. No new correction rules were added
from this test; two photos is not enough to recurse again.

## Teacher comparison

Not run. Direct API4AI teacher calls from this background session
failed twice with SSL EOF / egress denied, so no teacher read was
obtained for these two photos. Ground truth here is the published
outfit descriptions above, not a teacher run. A teacher comparison
can be rerun from the main chat if Dave wants it.

## Teacher comparison (rerun from main chat, Dec 7 2026)

The background teacher calls failed, but the same calls from the main
chat worked first try, 2 requests, both status ok. Reads saved in
teacher_reads.json.

- CinemaCon Schiaparelli: teacher says top 0.82, dress 0.74, shoe 0.76,
  skirt 0.81. Native corrected said jacket + skirt. The teacher does not
  say jacket, it says top and dress, so the native jacket correction
  disagrees with the teacher here and agrees with the published
  description instead. Honest read: the teacher is loose on tailored
  suits, the correction is still the better label for this outfit.
  The teacher also saw a shoe the native model cannot see.
- Oscars pink gown: teacher says dress 0.81 only. Native said
  sling_dress 0.434. Compatible, the native label is more specific and
  still right.

Verdict stands: native correct at label level on both, with the jacket
call being a published-description win rather than a teacher win.
