#!/usr/bin/env python3
"""RTMPose measurement pass over Kaedra rail renders. 2026-12-08.
Estimator: rtmlib Wholebody balanced (YOLOX-m detector + RTMW-dw-x-l
wholebody, 133 keypoints), ONNX Runtime, CPU. Records COCO-17 body
keypoints per image, confidence stats, weak joints, and deviation
against the Rust pose engine hand-drawn templates where the template
source render was measured."""
import json, glob, os, time, math
import cv2
import numpy as np
from rtmlib import Wholebody

RENDERS = os.path.expanduser('~/workspace/your_files/kaedra-renders')
JOINTS = ['nose','left_eye','right_eye','left_ear','right_ear',
          'left_shoulder','right_shoulder','left_elbow','right_elbow',
          'left_wrist','right_wrist','left_hip','right_hip',
          'left_knee','right_knee','left_ankle','right_ankle']

poses = json.load(open(os.path.expanduser('~/workspace/pose-engine/poses.json')))['poses']
template_stems = sorted({p['source_render'] for p in poses})

extra_stems = [
    'media-generation-kaedra-desk-wear-tonight-0-a9e0abdf-2c06-4337-b474-7154e4fb6345',
    'media-generation-kaedra-chain-bikini-extreme-0-2fb5bb66-9915-4358-a59b-f7ad69c701b3',
    'media-generation-kaedra-chain-bikini-gold-green-0-8be15720-3fbc-440c-b1bf-e4952f59a267',
    'media-generation-kaedra-van-herpen-runway-0-a3f08bf0-b32f-4407-9f3b-3728a0a34eee',
    'media-generation-kaedra-van-herpen-0-860f2c33-d40d-4435-b117-0f88693e9d54',
    'media-generation-kaedra-editorial-walk-brief-0-ebaf6630-6b24-43a4-83f0-27b61fb36a2b',
    'media-generation-kaedra-skimpies-brief-0-4432dd21-22ed-48a0-b956-fbba9c82a045',
    '196-swap-v2-pink-bed-seamfix',
    '194-swap-v2-visor-latex-bikini',
    '193-swap-v2-brown-harness-kneel',
    '191-swap-v2-rose-wall-harness',
    '190-swap-v2-leather-pants-gloves',
    '189-swap-v2-red-leather-boots',
    '187-swap-v2-red-leather-coat',
    '02-back-bikini-poolside',
    '06-blazer-leather-skirt-poolside',
    '10-news-anchor-nougenai',
    '100-white-lace-bralette-three-quarter-high',
    '103-jacket-capri-black-gold',
    '111-house-of-dragons-team-black',
    '117-beauty-portrait-hasselblad',
]

def resolve(stem):
    hits = [h for h in glob.glob(os.path.join(RENDERS, stem + '.*'))
            if h.rsplit('.',1)[-1].lower() in ('png','jpg','jpeg','webp')]
    return sorted(hits)[0] if hits else None

selection = []
missing = []
for stem in template_stems + extra_stems:
    path = resolve(stem)
    if path and path not in selection:
        selection.append(path)
    elif not path:
        missing.append(stem)

print(f'selected {len(selection)} images, missing stems: {missing}', flush=True)

wb = Wholebody(mode='balanced', backend='onnxruntime', device='cpu')
results = []
t0 = time.time()
for path in selection:
    img = cv2.imread(path)
    name = os.path.basename(path)
    if img is None:
        results.append({'file': name, 'detected': False, 'error': 'unreadable'})
        print(name, 'UNREADABLE', flush=True)
        continue
    h, w = img.shape[:2]
    kpts, scores = wb(img)
    if kpts is None or len(kpts) == 0:
        results.append({'file': name, 'width': w, 'height': h, 'detected': False})
        print(name, 'NO DETECTION', flush=True)
        continue
    # pick person with highest mean body score
    body_scores = scores[:, :17].mean(axis=1)
    i = int(np.argmax(body_scores))
    kp = kpts[i, :17]
    sc = scores[i, :17]
    rec = {
        'file': name, 'width': w, 'height': h, 'detected': True,
        'persons': int(len(kpts)),
        'mean_confidence': round(float(sc.mean()), 4),
        'min_confidence': round(float(sc.min()), 4),
        'weak_joints': [JOINTS[j] for j in range(17) if sc[j] < 0.5],
        'keypoints': [
            {'joint': JOINTS[j],
             'x_px': round(float(kp[j][0]), 1), 'y_px': round(float(kp[j][1]), 1),
             'x_norm': round(float(kp[j][0] / w), 4), 'y_norm': round(float(kp[j][1] / h), 4),
             'confidence': round(float(sc[j]), 4)}
            for j in range(17)],
    }
    results.append(rec)
    print(f"{name} mean={rec['mean_confidence']:.3f} min={rec['min_confidence']:.3f} weak={rec['weak_joints']}", flush=True)

print(f'inference total {time.time()-t0:.1f}s for {len(selection)} images', flush=True)

# Template deviation: measured source render vs hand-drawn template.
by_stem = {os.path.splitext(r['file'])[0]: r for r in results if r.get('detected')}

def aligned(pts):
    """Center on hip midpoint, scale by torso length (shoulder-mid to hip-mid)."""
    pts = np.array(pts, dtype=float)
    hip_mid = (pts[11] + pts[12]) / 2
    sh_mid = (pts[5] + pts[6]) / 2
    torso = np.linalg.norm(sh_mid - hip_mid) or 1.0
    return (pts - hip_mid) / torso

deviations = []
for p in poses:
    rec = by_stem.get(p['source_render'])
    if not rec:
        deviations.append({'pose_id': p['id'], 'family': p['family'],
                           'source_render': p['source_render'], 'measured': False})
        continue
    meas = [(k['x_norm'], k['y_norm']) for k in rec['keypoints']]
    tmpl = [(k[0], k[1]) for k in p['keypoints']]
    raw = [math.dist(meas[j], tmpl[j]) for j in range(17)]
    ma, ta = aligned(meas), aligned(tmpl)
    al = [float(np.linalg.norm(ma[j] - ta[j])) for j in range(17)]
    deviations.append({
        'pose_id': p['id'], 'family': p['family'],
        'source_render': p['source_render'], 'measured': True,
        'raw_rms_norm': round(float(np.sqrt(np.mean(np.square(raw)))), 4),
        'aligned_rms_torso_units': round(float(np.sqrt(np.mean(np.square(al)))), 4),
        'worst_joint_aligned': JOINTS[int(np.argmax(al))],
        'worst_joint_aligned_dev': round(float(np.max(al)), 4),
        'per_joint_aligned': {JOINTS[j]: round(al[j], 4) for j in range(17)},
    })
    print(p['id'], 'raw_rms', deviations[-1]['raw_rms_norm'],
          'aligned_rms', deviations[-1]['aligned_rms_torso_units'],
          'worst', deviations[-1]['worst_joint_aligned'], flush=True)

det = [r for r in results if r.get('detected')]
summary = {
    'date': '2026-12-08',
    'estimator': 'rtmlib Wholebody balanced: YOLOX-m detector + RTMW-dw-x-l wholebody (133 kpts), ONNX Runtime CPU; COCO-17 body subset recorded',
    'images_attempted': len(results),
    'images_detected': len(det),
    'detection_rate': round(len(det) / max(len(results), 1), 4),
    'mean_confidence_overall': round(float(np.mean([r['mean_confidence'] for r in det])), 4) if det else None,
    'median_mean_confidence': round(float(np.median([r['mean_confidence'] for r in det])), 4) if det else None,
    'weak_joint_counts': {j: sum(1 for r in det if j in r['weak_joints']) for j in JOINTS},
    'missing_stems': missing,
}
out = {'summary': summary, 'images': results, 'template_deviations': deviations}
dst = os.path.expanduser('~/workspace/pose-native/measured-keypoints.json')
json.dump(out, open(dst, 'w'), indent=1)
print(json.dumps(summary, indent=1))
print('wrote', dst)
