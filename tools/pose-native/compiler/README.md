# Kaedra pose compiler, runtime generated

Dave Dec 9 2026: poses no longer hard coded, universally dynamically compiled,
diversified every time at runtime. Bank is primitives and measured seeds only.

Run: `python3 pose_compiler.py "<date hour trend>" --out out/<run>`
Outputs trio-poses.json (COCO-17 keypoints, primitives, angles, load-bearing
joints and garment edges), trio-brief.md, three skeleton overlay PNGs.

How: generator.py samples arm modes (7), leg modes (7), continuous hip and
shoulder tilt, lean, head, arm and leg angles, then forward kinematics builds
the skeleton. Segment proportions from measured medians of the 243-skeleton
bank (hip width 0.569, shoulder 0.863 torso units). Constraints: elbow and
knee angles 15 to 178 degrees, canon 39-27-42 in brief. Novelty: pose hash
plus skeleton similarity cooldown over last 72 poses in usage-log.json, seed
counter so the same seed text never repeats a trio, pairwise trio deviation
at least 0.18. Deviation validation: deviation(target, render) normalized
mean joint distance, 0 identical, wrist moved test 0.298.

Bank: 243 RTMPose measured skeletons, 29 pose modules, 22 Rust poses.
None is picked as a pose; they supply distributions and naming only.

## Three methodologies researched Dec 9 2026
1. SMPL-X parametric body: pose theta, shape beta, expression psi, 54 joints,
   10475 vertices. Lesson: separate shape (Kaedra canon fixed) from pose
   (sampled), exactly the compiler split. Registration required model files,
   research use. Source https://ar5iv.labs.arxiv.org/html/1904.05866
2. DWPose wholebody: 133 keypoints body feet face hands, RTMPose plus YOLOX,
   two-stage distillation. Lesson: upgrade measurement from COCO-17 to 133
   for hands and face in deviation checks; current RTMW already wholebody.
   Source https://aioz.network/blog/dwpose-whole-body-pose-estimation-from-a-single-image
3. Motion Diffusion Model: text to motion diffusion, geometric losses foot
   contact, diverse samples per prompt. Lesson: diversity is a sampling
   property with geometric constraints, mirrored here by primitive sampling
   plus angle constraints and cooldown. Source https://arxiv.org/abs/2209.14916?context=cs

## Quattro update Dec 9 2026
Four slots mimic, premium, two-piece swim, lingerie. compile_quattro, quattro-poses.json, quattro-brief.md. compile_trio alias kept.

## Hand-on-hip correction Dec 10 2026
Dave corrected the earlier hand-on-hip direction: it was too much, vary more.
Do not increase it. Arm pool expanded from 7 to 13 modes (added
hand_in_hair, hand_at_collarbone, hand_on_thigh, extended_side,
hand_behind_head, forearm_low_cross). A quattro uses eight distinct arm
modes across its eight arms. hand_on_hip is capped at maximum 1 of 4 slots,
and if it appears in one quattro it is barred from the next quattro
(cross-run cooldown, 1 run). quattro-poses.json and quattro-brief.md report
arm_mode_spread, arm_modes_distinct, hand_on_hip_count, cap and cooldown
state. Usage entries record run_id and arm modes so cooldown survives runs.
Tests: `python3 -m unittest discover -s tests -v`.

## Rolling frequency ledger (Dec 10 2026)
Arm and leg mode frequency over the last 12 runs (`frequency-ledger.json` beside usage log). Modes above fair share are penalized in weighted sampling, weight = 1/(1+excess). Overused = count above 1.5x expected. Within-run choices count immediately. Hand on hip cap and cooldown still apply on top.
