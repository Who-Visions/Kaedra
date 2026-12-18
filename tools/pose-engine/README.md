# Pose Engine

A deterministic, hierarchical, heuristic pose template engine for fashion
editorial posing, in Rust. The pose library is **data** (`poses.json`), not
hard-coded strings: category → family → pose, each pose carrying a COCO 17
keypoint template, camera angle, gaze, mood tags, and outfit fit notes.
Resolution is a weighted heuristic score with a documented fallback chain, so
the same query always returns the same pose. Search ranks poses by tag and
constraint overlap, which is how poses are discovered at runtime instead of
requiring the caller to know an id up front.

Built for Kaedra's Dressing Room work (Dec 7, 2026): the seed poses are the
shots from that evening's renders, and each pose's `prompt_hint` is written
to feed an image generator directly.

## Research grounding

### Pose families and angles (Exa)

- **Veeton, "Fashion Model Posing Guide: Poses That Sell"**
  (veeton.com/blog/fashion-models-posing-guide): three families of high
  fashion poses, **editorial** (refined, sculptural, artistic intent),
  **commercial** (neutral, garment readability first, pose must not obstruct
  the view), and **dynamic** (commercial + editorial, garment in motion).
  Angles are a second lever inseparable from pose: full body front (the
  reference angle), ¾ front (most flattering, creates depth), full back
  (decisive for backless pieces and rear details), and detail close-ups.
  The engine's `category` axis (editorial / studio / red-carpet / swimwear)
  and `family` axis (standing / seated / crouch / over-shoulder / low-angle
  / walk) follow this shape: families are the pose's geometry, categories
  are the shoot's context.
- **Kim & Kim, "Analysis of Vogue Magazine on Forms of Image Expression
  and Utilization of Model Poses in Fashion Photos"** (ResearchGate, 2016):
  the Vogue pose analysis that motivates the editorial family and the
  `editorial-vogue-crouch` seed pose.
- **Hemingson Photography, "Let's VOGUE! Posing Tips"** and **J. Casablancas,
  "How to Master Posing for High-Fashion Editorials"**: practitioner
  taxonomies behind the crouch, over-shoulder, and three-quarter families.

### Keypoint schema (Exa)

- **DataTorch, "Keypoint formats compared: COCO 17, MPII 16, MediaPipe 33
  and COCO-WholeBody 133"** (datatorch.io): COCO 17 is the default for most
  2D pose models and datasets; MPII 16 adds pelvis/thorax but drops eyes and
  ears; MediaPipe 33 adds hands, heels and toes; COCO-WholeBody 133 adds 68
  face + 42 hand + 6 foot points.
- **Chosen schema: COCO 17.** Justification: it is the schema every
  pose-guided person image synthesis paper conditions on (see below), it is
  what OpenPose, RTMPose, YOLO-Pose and MoveNet emit, and 17 joints are
  enough for full-body fashion poses. MediaPipe 33 adds face/hand detail the
  engine does not need; WholeBody 133 is overkill for a template library.
  Each keypoint is `[x, y, v]` with x,y normalized to [0,1] and v in
  {0 not labeled, 1 labeled not visible, 2 labeled and visible}. Back views
  label the face keypoints 0 or 1, which is how the engine knows a pose
  hides the face (see the `back_poses_hide_the_face` test).

### Text-to-pose and pose retrieval (arXiv)

- **TIPS: Text-Induced Pose Synthesis** (arXiv:2207.11718, 2022): the
  three-stage pipeline text → pose representation → refinement → rendering,
  plus the DF-PASS dataset (pose annotations on DeepFashion). This engine is
  the deterministic, template-based analogue of stage (a): instead of
  generating a pose from text with a neural model, it resolves a named
  template from a query by heuristic scoring.
- **From Text to Pose to Image** (arXiv:2411.12872, 2024): prior methods
  searched a dataset of (caption, pose) pairs to find a pose for a text
  description; this engine does the same retrieval step, but over a curated
  template library with weighted tag matching instead of embedding search.
  Its pose adapter work (more keypoints for higher pose fidelity) is why the
  templates carry the full COCO 17 rather than a reduced skeleton.
- **AutoComPose** (arXiv, 2025-03-28): composed pose retrieval, reference
  pose + transition description. The engine's `search` is the same idea in
  miniature: a free-text query retrieves ranked poses, and `resolve` can
  take a family/category as the reference and a mood as the transition.
- **PoseRieFlow** (arXiv, 2025-11-06): whole-body text-to-pose generation
  with flow matching. Cited as the generative alternative this engine
  deliberately is not: templates are deterministic and auditable, which is
  what a shot list needs.
- **Pose-Guided Person Image Synthesis (PGPIS)** papers (JCDM 2025-11-19,
  TruePose 2025-02-05, Fusion Embedding 2024-12-10): all condition on a
  target pose skeleton plus a source image while preserving identity. That is
  the downstream consumer of this engine's output: `show <id>` prints the
  COCO 17 template and a `prompt_hint` that pairs with an identity
  reference image.

### Heuristics the papers actually use

- **Retrieval over (caption, pose) pairs** (2411.12872): match text to a
  stored pose. The engine's `search` does this with weighted tag overlap.
- **Coarse-to-fine**: the resolver scores family first (the pose's shape),
  then category, angle, gaze, outfit, setting, mood, visibility. The
  weights are in `src/lib.rs` (`weights` module) and are visible in every
  result's `reasons` list.
- **Visibility as a hard-ish constraint**: a pose that hides a required
  aspect (e.g. the face) takes a -12 penalty per missing aspect, which vetoes
  it unless nothing else fits. This mirrors how PGPIS pipelines treat
  occluded keypoints (v=1) versus visible ones (v=2).

## The library

22 poses, 4 categories, 6 families:

| Category   | Poses | Families present |
|------------|-------|------------------|
| editorial  | 6     | standing, crouch, low-angle, walk |
| studio     | 7     | standing, seated, crouch, over-shoulder |
| red-carpet | 5     | standing, low-angle, walk, over-shoulder |
| swimwear   | 4     | standing, crouch, over-shoulder |

Seed poses from the Dressing Room evening (each carries `source_render`):

- `editorial-low-angle-look-back` — render 25, low angle over the camera,
  looking back and down at the photographers.
- `editorial-vogue-crouch` — render 30, Vogue crouch.
- `editorial-hands-on-hips` — render 38, hands on hips front studio.
- `studio-back-over-shoulder` — renders 27/29/31, back view over shoulder.
- `editorial-three-quarter-wink` — render 40, three-quarter wink.
- Plus 17 more covering the gown, blazer-bikini walk, back train, seated
  dress, poolside, and thong sets.

## How resolution works

`resolve` scores every pose against the query with weighted matches:

| Constraint      | Weight |
|-----------------|--------|
| family          | 8 |
| category        | 6 |
| camera angle    | 6 |
| gaze            | 6 |
| outfit fit      | 5 |
| setting         | 4 |
| each mood tag   | 2 |
| each visible aspect present | 3 |
| each visible aspect missing | -12 |

Ties break on pose id, so the result is fully deterministic: same query in,
same pose out, every run. The winning pose's `reasons` list names every
constraint that contributed.

**Fallback chain** (reported in the `resolved via:` line):

1. The query as given; needs a positive score.
2. Drop mood tags.
3. Drop setting and outfit.
4. Drop camera angle and gaze (family/category only).
5. Library default: `studio-front-hands-on-hips`, the commercial reference
   stance.

## Runtime discovery / search

`search` takes free-text terms and ranks poses by tag overlap (exact tag
match +4, substring +2, name match +3), with a -4 penalty when a
face/front term hits a pose that hides the face. It returns the best match
plus ranked alternatives. `tree` prints the whole hierarchy for browsing;
`list` filters it by category/family.

## Usage

```sh
cargo build --release
./target/release/pose-engine tree
./target/release/pose-engine list --category swimwear
./target/release/pose-engine search over-shoulder bikini --top 3
./target/release/pose-engine resolve --outfit gown --angle low --gaze over-shoulder --alternatives 2
./target/release/pose-engine resolve --family crouch --mood editorial
./target/release/pose-engine show editorial-vogue-crouch
./target/release/pose-engine schema
```

Add `--json` to any command for machine-readable output. `resolve --json`
includes the fallback note and alternatives.

Examples from tonight's work:

```sh
$ pose-engine resolve --outfit gown --angle low --gaze over-shoulder
resolved via: exact
Carpet Low Angle Look Back (carpet-low-angle-look-back)
  score: 17 (angle=low, gaze=over-shoulder, outfit=gown)

$ pose-engine resolve --family crouch --mood editorial
resolved via: exact
Vogue Crouch (editorial-vogue-crouch)
  score: 10 (family=crouch, mood=editorial)
```

## Tests

```sh
cargo test
```

13 tests: library parses with 22 poses, every pose has 17 valid COCO
keypoints in [0,1] with v in {0,1,2}, ids unique, back poses hide the face,
resolution is deterministic over 10 runs, crouch and low-angle queries pick
the right poses, fallback never fails, visibility constraints veto hidden
faces, search ranks correctly, the tree covers every pose once, and the five
Dressing Room seed poses are present. All 13 pass.

## Files

- `Cargo.toml` — package, serde + serde_json only.
- `poses.json` — the whole library as data (22 poses, COCO 17 templates).
- `src/lib.rs` — types, scoring, resolver, fallback chain, search, tree.
- `src/main.rs` — CLI: list, search, resolve, show, schema, tree.
- `tests/integration.rs` — 13 integration tests.

## Still open

- Keypoint templates are heuristic approximations drawn by hand from the
  renders, not measured from the images. Measuring them with a real
  estimator (RTMPose or YOLO-Pose) against the render files and writing the
  measured coordinates back into `poses.json` is the next step.
- No embedding search yet: `search` is weighted tag overlap. A next version
  could add a small embedding model for semantic retrieval, the way
  2411.12872's (caption, pose) retrieval works.
- No pose-to-image wiring yet: the output is a template + `prompt_hint`.
  The consumer (image generation with an identity reference) is separate.
- The library covers one model and one house style. Adding poses is just
  appending objects to `poses.json`; no code changes needed.
- Rust toolchain was installed fresh on this box via rustup (stable
  1.100.1, `~/.cargo/bin`). The project builds offline once dependencies
  are vendored; `cargo build` fetched serde/serde_json from crates.io on
  first build.
