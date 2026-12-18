# RTMPose measurement pass over the rail, 2026-12-08

Dave chose this wire at 19:59 EST. First real pose estimation pass over
Kaedra renders. The Rust pose engine templates were hand-drawn
approximations, never measured. Now they are measured against.

## Estimator

rtmlib 0.0.16 installed into the fashion-native venv. Wholebody
balanced mode: YOLOX-m person detector plus RTMW-dw-x-l wholebody
estimator (133 keypoints), ONNX Runtime, CPU only, free local lane.
COCO-17 body subset recorded per image. Models cached under
~/.cache/rtmlib. Inference averaged about 1.7 seconds per image.
Script: measure_rail.py in this folder. Raw data:
measured-keypoints.json in this folder.

## Set measured

38 images: all 17 unique pose engine template source renders, the
newest looks (desk wear tonight, chain bikini extreme and gold-green,
van Herpen runway and reef, editorial walk brief, skimpies brief),
swap set (pink bed seamfix, visor latex, brown harness kneel, rose
wall harness, leather pants gloves, red leather boots and coat), and
a spread across standing, kneeling, seated, walk, crouch and back
views, plus the beauty portrait as a hard case.

## Results

- Detection: 38 of 38 images, 100 percent. One person each in
  practice; highest body-score person recorded where more were found.
- Mean body confidence overall 0.841, median per-image mean 0.848.
- Best reads: premiere and carpet full-body fronts, 0.92 to 0.94.
  Tonight's chain bikini extreme 0.902, gold-green 0.914, van Herpen
  runway 0.910, desk wear tonight 0.810 with weak ankles because the
  framing is waist-up at a desk.
- Weak joints (confidence under 0.5) concentrate at the feet:
  right ankle weak in 13 of 38, left ankle in 12, knees in 4 each,
  right wrist once. Face, shoulders, elbows and hips never weak.
  Ankles fail where feet are cropped, in heels, or against busy
  poolside and bed backgrounds. The beauty portrait (117) and white
  lace bralette (100) are the weakest overall, 0.69 and 0.68, both
  cropped framings where legs are partly out of frame.
- Back views read fine: back studio 0.830, bikini back train 0.820,
  thong back premiere 0.803, no weak joints. The estimator does not
  need a face.

## Template deviation, the honest part

All 22 engine poses compared against the measured keypoints of their
own source render. Method: hip-centered, torso-scaled alignment
(torso = shoulder-midpoint to hip-midpoint), measured in isotropic
pixel coordinates. Deviation in torso units; 0 is identical.

- Aligned RMS deviation: mean 0.66, median 0.63, best 0.34
  (studio-back-full), worst 1.26 (the three crouch poses sharing the
  vogue crouch source render).
- Back and over-shoulder templates are closest (0.34 to 0.45).
  Standing fronts sit at 0.52 to 0.68. Crouch is worst by far.
- Per-joint mean deviation: nose 0.17 and hips 0.36 are closest.
  Elbows 0.90 to 0.99, wrists 0.86 to 0.94 and ankles 0.78 to 0.84
  are farthest. Arms and feet are where hand-drawing guessed worst.
- Root cause is proportions, not pose choice. Templates draw short
  legs: ankle-to-hip vertical span is 1.09 to 1.15 torso units in
  standing templates versus 1.61 to 1.73 measured. Template
  shoulders are narrow too, 0.46 to 0.48 torso units wide versus
  0.74 measured on the hands-on-hips front. Head and torso placement
  match well (nose-to-hip 1.29 to 1.30 template versus 1.29 to 1.34
  measured), so the drawings got the upper body right and compressed
  everything below the hip.
- Mirroring the templates does not explain it; mirrored RMS is about
  the same. The templates are schematic stick figures with
  compressed legs, exactly what the absorbed pose sources warned
  schematic templates would be.

## What this changes

- The engine templates are usable as pose intent (family, gaze,
  framing) but not as conditioning geometry. Any pose-to-image
  binding should use measured keypoints from
  measured-keypoints.json, not the hand-drawn coordinates.
- Nothing was overwritten. poses.json in the Rust engine is
  untouched; replacing template coordinates with measured ones is a
  decision for Dave, and the measured set only covers the 17 source
  renders, with three crouch poses and two walk poses sharing one
  render each.
- Next measurement step if wanted: run the same pass over all 162
  rail looks (about 5 minutes CPU at this rate) and build measured
  base postures from the highest-confidence reads, per the
  pose-catalog composition model.
- Ankle confidence is a usable automatic flag for cropped or
  foot-obscured renders, alongside the facial parity gate.

## Fitted to us, 2026-12-08 late

Dave: "of it to fit us". Done same night.

- Full pass: every image in kaedra-renders plus Dave's uploaded
  chain photo, 243 images, 243 detected (100 percent), mean
  confidence 0.8255, median 0.8288, 389.8 seconds CPU. Data:
  measured-keypoints-full.json, script measure_full.py. Weak
  joints still concentrate at ankles (left 92, right 97 of 243),
  then knees (28, 39). Eight images had more than one person
  detected; highest body-score person recorded.
- Fitted templates: all 22 engine poses now carry measured
  coordinates from their source renders (fit_templates.py),
  hip-centered and torso-scaled, canonical placement into
  [0.04, 0.96] in the engine [0, 1] convention, aspect
  preserved. Visibility flags preserved from the hand-drawn
  templates. Hand-drawn originals backed up to
  poses.handdrawn.json. poses.json is version 0.2.0 with
  per-pose keypoint_provenance (source image, confidence, weak
  joints, shared source, aligned torso-unit keypoints).
  Standing fronts now measure ankle-to-hip 1.61 torso units and
  shoulder width 0.74, against 1.09 to 1.15 and 0.46 to 0.48
  hand-drawn. Shared sources stay shared and are marked: three
  crouch poses, two walk, two low-angle, two thong-front share
  one render each, so their fitted geometry is identical until
  distinct source renders exist.
- Wiring: all 29 modules carry a measured_keypoints reference
  with confidence, and their binding conditioning view reads
  skeleton measured RTMPose 2026-12-08. shot_brief.py briefs
  report the same where provenance is measured, which is now
  every pose. Edges, depth and normal remain planned, not built.
- Verification: cargo test 13 of 13 pass. Module brief and shot
  brief output deterministic across runs. No em dashes.
