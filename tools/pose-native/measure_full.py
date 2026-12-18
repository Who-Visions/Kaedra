#!/usr/bin/env python3
"""Full RTMPose measurement pass over every Kaedra render image.
2026-12-08, Dave: fit it to us. Same estimator as measure_rail.py:
rtmlib Wholebody balanced (YOLOX-m + RTMW-dw-x-l, 133 kpts), ONNX
Runtime CPU, COCO-17 body subset recorded. Covers every image in
kaedra-renders plus Dave's uploaded chain photo used by a module."""
import json, glob, os, time
import cv2
import numpy as np
from rtmlib import Wholebody

RENDERS = os.path.expanduser('~/workspace/your_files/kaedra-renders')
JOINTS = ['nose','left_eye','right_eye','left_ear','right_ear',
          'left_shoulder','right_shoulder','left_elbow','right_elbow',
          'left_wrist','right_wrist','left_hip','right_hip',
          'left_knee','right_knee','left_ankle','right_ankle']

selection = sorted(
    p for p in glob.glob(os.path.join(RENDERS, '*'))
    if p.rsplit('.', 1)[-1].lower() in ('png', 'jpg', 'jpeg', 'webp'))
extra = os.path.expanduser(
    '~/workspace/user/media_library/image/image-20c4f324.png')
if os.path.exists(extra):
    selection.append(extra)
print(f'selected {len(selection)} images', flush=True)

wb = Wholebody(mode='balanced', backend='onnxruntime', device='cpu')
results = []
t0 = time.time()
for n, path in enumerate(selection, 1):
    img = cv2.imread(path)
    name = os.path.basename(path)
    if img is None:
        results.append({'file': name, 'path': path,
                        'detected': False, 'error': 'unreadable'})
        print(n, name, 'UNREADABLE', flush=True)
        continue
    h, w = img.shape[:2]
    kpts, scores = wb(img)
    if kpts is None or len(kpts) == 0:
        results.append({'file': name, 'path': path, 'width': w,
                        'height': h, 'detected': False})
        print(n, name, 'NO DETECTION', flush=True)
        continue
    body_scores = scores[:, :17].mean(axis=1)
    i = int(np.argmax(body_scores))
    kp, sc = kpts[i, :17], scores[i, :17]
    rec = {
        'file': name, 'path': path, 'width': w, 'height': h,
        'detected': True, 'persons': int(len(kpts)),
        'mean_confidence': round(float(sc.mean()), 4),
        'min_confidence': round(float(sc.min()), 4),
        'weak_joints': [JOINTS[j] for j in range(17) if sc[j] < 0.5],
        'keypoints': [
            {'joint': JOINTS[j],
             'x_px': round(float(kp[j][0]), 1),
             'y_px': round(float(kp[j][1]), 1),
             'x_norm': round(float(kp[j][0] / w), 4),
             'y_norm': round(float(kp[j][1] / h), 4),
             'confidence': round(float(sc[j]), 4)}
            for j in range(17)],
    }
    results.append(rec)
    if n % 25 == 0 or n == len(selection):
        print(f"{n}/{len(selection)} {name} "
              f"mean={rec['mean_confidence']:.3f} "
              f"elapsed={time.time()-t0:.0f}s", flush=True)

det = [r for r in results if r.get('detected')]
summary = {
    'date': '2026-12-08',
    'estimator': 'rtmlib Wholebody balanced: YOLOX-m detector + '
                 'RTMW-dw-x-l wholebody (133 kpts), ONNX Runtime '
                 'CPU; COCO-17 body subset recorded',
    'scope': 'every image in kaedra-renders plus Dave upload '
             'image-20c4f324.png',
    'images_attempted': len(results),
    'images_detected': len(det),
    'detection_rate': round(len(det) / max(len(results), 1), 4),
    'mean_confidence_overall': round(
        float(np.mean([r['mean_confidence'] for r in det])), 4),
    'median_mean_confidence': round(
        float(np.median([r['mean_confidence'] for r in det])), 4),
    'weak_joint_counts': {j: sum(1 for r in det
                                 if j in r['weak_joints'])
                          for j in JOINTS},
    'multi_person_images': sum(1 for r in det if r['persons'] > 1),
    'inference_seconds': round(time.time() - t0, 1),
}
out = {'summary': summary, 'images': results}
dst = os.path.expanduser(
    '~/workspace/pose-native/measured-keypoints-full.json')
json.dump(out, open(dst, 'w'), indent=1)
print(json.dumps(summary, indent=1))
print('wrote', dst)
