# Pose-native shot briefs

Built 2026-12-08 evening from the pose sources Dave sent that night,
after he asked how they help Kaedra natively. Structure only, no
explicit content copied, nothing from the sources executed.

## What each source contributed

- pose-catalog-pipeline and its dataset: four layers that recombine
  (position, action, context, binding), base posture plus placement
  transform, render bindings with figure_count and negative hints,
  and crosswalk loss stated in writing instead of hidden.
- Pose Depot: one pose, many conditioning views. Skeleton now,
  edges, depth and normal planned, derived mechanically later.
- The randomizer site: difficulty tier as a clean facet (safe, be
  careful, dangerous), and a five-field record that maps onto
  Dressing Room shuffle.
- phar: skeleton structure beats raw pixels, so keypoints first,
  pixels second, for detection and tagging.
- Kamasutra: cultivation before conquest, adornment as
  communication, welcome governs pace. Canon, now cited.

## What runs tonight

`shot_brief.py`, stdlib only, reads Kaedra's own pose engine data
(22 poses, COCO-17, `~/workspace/pose-engine/poses.json`) and
composes deterministic shot briefs. Wardrobe respects each pose's
outfit_fit, scene respects its setting, expression respects its
gaze. Every brief carries a binding contract: figure_count 1,
negative hints including lightened skin tone and wrong face,
conditioning views, and the facial parity gate before any rail
offer.

Run: `python3 shot_brief.py --count 6 --seed 20261208`
Tonight's six are saved in `tonight-briefs.json`, verified
deterministic across two runs.

## Honest limits

- Keypoints are still hand-drawn approximations. None of tonight's
  sources solve measured keypoints. RTMPose on Kaedra renders
  remains the real fix.
- Conditioning views beyond the skeleton are planned, not built.
- This composes briefs. It does not render, and it does not add
  anything to the Dressing Room rail without Dave's yes.

## Next wire, Dave's call

1. Dressing Room shuffle draws from these briefs, so Shuffle deals
   a pose, wardrobe, scene and expression that already agree.
2. Port base posture plus placement into the Rust engine, so new
   poses are composed instead of hand-drawn.
3. RTMPose measurement pass over the rail, replacing schematic
   keypoints with measured ones.

## Ollama brief drafter

Dave approved 2026-12-08: Ollama on the free local lane drafts
brief variations for the module system, Kaedra reviews, wording
stays plain fashion editorial, renders go through the normal media
tool and the facial parity gate. Craft elevation by orchestration.
The drafter contains no evasion or refusal-bypass logic, and its
validator rejects anything outside editorial scope.

    python3 brief_drafter.py "Desk Emerald Authority"
    python3 brief_drafter.py --lane runway
    python3 brief_drafter.py "Runway Leather Stride" --count 3

How it works: Kaedra assigns the axes per variation (wardrobe lane
from the module outfit_fit, one smile from the ten-smile registry,
a scene seed for the lane), Ollama words the brief around them, one
variation per call because the small free-lane model holds the
schema better that way. Default model gemma3:1b, already installed,
standard instruct model. The tool never pulls models; a missing
model is a clear error naming what is installed.

Validation before anything is kept: schema check, no em dashes,
wardrobe lane inside the module outfit_fit, expression inside the
ten-smile registry, wardrobe and scene must name allowlisted
fashion editorial terms, out-of-scope wording rejected. Rejections
land in drafts/rejections.log with reasons.

Output: drafts/<timestamp>_<module>.json with provenance (model,
module, timestamp), accepted variations carrying the unchanged pose
hint and binding contract, and rejected variations with reasons.
Accepted means draft only, review_status says so. Kaedra reviews,
Dave calls the render, the gate scores it, then the rail offer.
Nothing renders or rails straight from a draft.

First live run 2026-12-08: Desk Emerald Authority, gemma3:1b,
3 accepted, 0 rejected, about 38 seconds CPU. Honest limit: the
1B model words tersely, emerald blazer at the news desk rather
than magazine copy. The assignment and validation layers are the
durable part; a larger standard instruct model would word richer
briefs through the same pipe.
