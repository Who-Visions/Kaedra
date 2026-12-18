import os
"""Probe SCRFD det_10g decode variants on the avatar face.

Tries two decode hypotheses on the top-scoring anchors and prints the
resulting boxes/landmarks so the correct one is obvious by inspection.
"""
import numpy as np
import onnxruntime as ort
from PIL import Image

MODEL = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/facial-parity/models/det_10g.onnx"
IMG = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/avatars/avatar-1796630478239626575-0.webp"

sess = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
im = np.array(Image.open(IMG).convert("RGB"))
h0, w0 = im.shape[:2]
scale = 640 / max(h0, w0)
h, w = int(h0 * scale), int(w0 * scale)
small = np.array(Image.fromarray(im).resize((w, h)))
bgr = small[:, :, ::-1].astype(np.float32)
blob = ((bgr - 127.5) / 128.0).transpose(2, 0, 1)[None]
outs = sess.run(None, {"input.1": blob})
names = [o.name for o in sess.get_outputs()]
print("outputs:", names)
for n, o in zip(names, outs):
    print(n, o.shape, "min", float(o.min()), "max", float(o.max()))

# outputs order: scores 8,16,32 then bboxes 8,16,32 then kps 8,16,32
scores = outs[0:3]
bboxes = outs[3:6]
kps = outs[6:9]
strides = [8, 16, 32]

for lvl, stride in enumerate(strides):
    s = scores[lvl].reshape(-1)
    top = np.argsort(s)[::-1][:3]
    print(f"\n-- stride {stride} top raw scores:", [round(float(s[i]), 4) for i in top])
    fh, fw = h // stride, w // stride
    for i in top:
        # anchor index -> (row, col, anchor#) with 2 anchors per cell
        per_cell = 2
        cell = i // per_cell
        a = i % per_cell
        row, col = cell // fw, cell % fw
        cx = (col + 0.5) * stride
        cy = (row + 0.5) * stride
        d = bboxes[lvl][i]
        k = kps[lvl][i]
        print(f"  anchor {i} cell=({row},{col}) a={a} center=({cx:.0f},{cy:.0f})")
        print(f"    bbox raw: {np.round(d, 3)}")
        print(f"    kps  raw: {np.round(k, 3)}")
        # Variant B: distance format, deltas scaled by stride
        x1, y1 = cx - d[0] * stride, cy - d[1] * stride
        x2, y2 = cx + d[2] * stride, cy + d[3] * stride
        print(f"    B box (dist*stride): [{x1:.0f},{y1:.0f},{x2:.0f},{y2:.0f}]")
        kx = cx + k[0::2] * stride
        ky = cy + k[1::2] * stride
        print(f"    B kps: {list(zip(np.round(kx).astype(int), np.round(ky).astype(int)))}")
        # Variant A: delta format, anchor sizes [stride*2, stride*4]
        for size in (stride * 2, stride * 4):
            ccx = cx + d[0] * size
            ccy = cy + d[1] * size
            ww = size * np.exp(d[2])
            hh = size * np.exp(d[3])
            print(f"    A box (delta size={size}): [{ccx-ww/2:.0f},{ccy-hh/2:.0f},{ccx+ww/2:.0f},{ccy+hh/2:.0f}]")
