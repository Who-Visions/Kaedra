# Kaedra pose modules

Named, reusable shots. Dave calls a module by name, Kaedra
composes the brief, renders it, gates it, and offers the rail.

## How Dave calls one

Say the name: "Desk Emerald Authority." Or "give me Skimpies
Hip Grin in the red set." Kaedra looks the module up, keeps
pose, placement, smile and binding contract, swaps only what
Dave named, renders, runs the facial parity gate, and reports
the score before any rail offer.

## Files

- modules.json: the catalog. 29 modules at seed, 22 covering
  every Rust pose engine pose plus 7 proven renders from
  2026-12-08 (van Herpen runway, chain bikini gold green,
  chain bikini extreme, desk wear emerald blazer, editorial
  walk brief, skimpies brief, Dave's uploaded chain photo).
- modules.py: stdlib CLI. Build, list, brief.
- NAMING.md: the naming convention, lanes and smiles.

## CLI

    python3 modules.py build
    python3 modules.py list
    python3 modules.py list --lane skimpies
    python3 modules.py brief "Desk Emerald Authority"

Brief output is deterministic: same module, same brief,
every run. It carries pose_id, base family, placement,
difficulty, lane, wardrobe lane, scene, expression text, and
the binding contract (figure_count, negative hints,
conditioning views, gate, identity).

## Adding a module

When a render lands and Dave names the smile, add one entry:
speakable name, lane, family, expression, wardrobe lane,
difficulty, pose_id if an engine pose backs it, example
render path, gate score in notes. Rebuild, verify list and
brief, shard the change.

## Honest limits

Keypoints under the engine poses are still hand-drawn
approximations; the RTMPose measurement pass is the fix and
was ordered 2026-12-08. Conditioning views beyond skeleton
(edges, depth, normal) are planned, not built. Modules name
and compose shots; they do not render by themselves.
