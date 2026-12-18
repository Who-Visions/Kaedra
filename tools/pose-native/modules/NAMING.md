# Kaedra pose module naming

Dave ordered this 2026-12-08: the poses started giving
different poses and different smiles, so name them natively
as Kaedra modules. A module is a reusable shot Dave can call
by name and Kaedra renders without re-briefing from scratch.

## The name

Speakable name, three beats:

    <Lane> <Pose> <Smile>

- Lane: where she is working. Desk, Carpet, Runway, Studio,
  Skimpies, Couture, Pool.
- Pose: what the body does. Stride, Crouch, Hips, Back,
  Train, Front, Turn, Tower, Seated, Chain, Hip.
- Smile: the expression facet, named on its own because Dave
  noticed the smiles changing. Authority, Confident, Warm,
  Regal, Shoulder, Wink, Tongue, Sultry, Smirk, Sculptural.

Examples: Desk Emerald Authority. Skimpies Hip Grin.
Carpet Train Shoulder. Runway Leather Stride.
Couture Reef Runway.

Names stay short enough to say in one breath and distinct
enough to never collide in a voice note.

## The code

Machine form, same facets in fixed order:

    k.<lane>.<family>.<expression>.<wardrobe>.<tier>

Example: k.desk.seated.authority.blazer.safe

- family: base posture from the Rust pose engine (standing,
  walk, seated, crouch, over-shoulder, low-angle).
- wardrobe: wardrobe lane the module was proven in (blazer,
  gown, dress, bikini, mini-skirt). A module can be re-dressed
  into any lane in its outfit_fit list; the code records the
  proven one.
- tier: difficulty, safe or be careful, from the randomizer
  facet absorbed 2026-12-08. Be careful means back views,
  low angles and crouches, where face and garment read
  harder and the gate earns its keep.

## Rules

1. One module, one pose, one smile. Change the smile and it
   is a new module with a new name, same pose_id underneath.
2. Lane is intent, not just location. Desk means authority
   over body signal. Skimpies means skin confidence first,
   coat rack doctrine: confident in the skin, then the shirt.
3. Every module carries the binding contract: figure_count 1,
   negative hints (second figure, lightened skin tone, wrong
   face, extra limbs), conditioning views, facial parity gate
   before any rail offer.
4. A module proven by a render records the example file and
   gate score in notes. Unproven modules say so by having no
   example_render.
5. New renders that land get named and added the same night,
   while the smile is still identifiable.
6. No em dashes in names, notes or docs. Dave's ban.

## Expressions registry

The smiles, as reusable facets independent of pose:

- authority: gaze into camera, chin lifted, closed confident
  smile. The desk read.
- confident: direct gaze, confident smile, inviting the
  crowd in.
- warm: warm open smile, fun and engaging, lighter close
  energy.
- regal: chin level, direct gaze, regal calm, soft smile.
- shoulder: over-shoulder glance, confident smile.
- wink: playful wink, cheeky grin.
- tongue: wink with tongue playfully out, candid grin.
- sultry: heavy-lidded gaze, slow sultry smile.
- smirk: one-sided smirk, baddie energy, in charge.
- sculptural: gaze away, profile line, sculptural calm.

## Lanes

- desk: news desk, second chair, authority over body signal.
- carpet: red carpet and premiere, flash wall.
- runway: runway walk, audience bokeh.
- studio: catalog light, garment readability first.
- skimpies: chain set and swim lanes, skin confidence first.
- couture: sculptural couture, architecture you wear.
- pool: poolside, wet wavy hair, golden light.
