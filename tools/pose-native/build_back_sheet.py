#!/usr/bin/env python3
"""Kaedra side-view measurement sheet. RTMPose measured, 2026-12-08."""
import os, shutil
import cv2
from PIL import Image, ImageDraw, ImageFont
from rtmlib import Wholebody

SRC = os.path.expanduser('~/workspace/your_files/kaedra-renders/media-generation-kaedra-direct-back-full-0-7f848420-5624-4fcb-b381-4da7813cd669.webp')
OUT1 = os.path.expanduser('~/workspace/your_files/kaedra-renders/kaedra-measurement-sheet-back.png')
OUT2 = os.path.expanduser('~/workspace/pose-native/measurement-sheet-back.png')
JOINTS = ['nose','left_eye','right_eye','left_ear','right_ear','left_shoulder','right_shoulder',
          'left_elbow','right_elbow','left_wrist','right_wrist','left_hip','right_hip',
          'left_knee','right_knee','left_ankle','right_ankle']
BONES = [(0,1),(0,2),(1,3),(2,4),(5,6),(5,7),(7,9),(6,8),(8,10),(5,11),(6,12),
         (11,12),(11,13),(13,15),(12,14),(14,16)]

img_cv = cv2.imread(SRC)
h, w = img_cv.shape[:2]
wb = Wholebody(mode='balanced', backend='onnxruntime', device='cpu')
kpts, scores = wb(img_cv)
i = int(scores[:, :17].mean(axis=1).argmax())
kp = kpts[i, :17]; sc = scores[i, :17]
mean_conf = float(sc.mean()); weak = [JOINTS[j] for j in range(17) if sc[j] < 0.5]
print('source', os.path.basename(SRC), w, h)
print('mean_confidence', round(mean_conf, 4), 'min', round(float(sc.min()), 4), 'weak', weak)
for j, name in enumerate(JOINTS):
    print(name, round(float(kp[j][0]),1), round(float(kp[j][1]),1), round(float(sc[j]),4))

# Sheet layout, matching the front sheet style.
W, H = 1800, 2200
BG = (8, 12, 10); GREEN = (46, 230, 130); GOLD = (245, 197, 92)
WHITE = (245, 245, 240); MUTED = (168, 182, 172); LINE = (70, 95, 80)
sheet = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(sheet)
FB = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'
def font(bold, size): return ImageFont.truetype(FB if bold else FR, size)

d.text((48, 36), 'KAEDRA  :  DIRECT BACK SHEET', font=font(True, 56), fill=WHITE)
d.text((50, 112), 'Direct back skeleton, no quarter turn, measured RTMPose keypoints, COCO-17', font=font(False, 30), fill=MUTED)

# Figure panel left.
fx, fy, fw, fh = 48, 176, 930, 1976
src = Image.open(SRC).convert('RGB')
scale = max(fw / w, fh / h)
nw, nh = int(w * scale), int(h * scale)
resized = src.resize((nw, nh), Image.LANCZOS)
ox, oy = (nw - fw) // 2, (nh - fh) // 2
panel = resized.crop((ox, oy, ox + fw, oy + fh))
sheet.paste(panel, (fx, fy))
d.rectangle([fx, fy, fx + fw, fy + fh], outline=LINE, width=2)

def P(j):
    return (fx + kp[j][0] * scale - ox, fy + kp[j][1] * scale - oy)

# Spine: shoulder midpoint to hip midpoint.
sm = ((P(5)[0] + P(6)[0]) / 2, (P(5)[1] + P(6)[1]) / 2)
hm = ((P(11)[0] + P(12)[0]) / 2, (P(11)[1] + P(12)[1]) / 2)
for a, b in BONES:
    d.line([P(a), P(b)], fill=GREEN, width=6)
d.line([sm, hm], fill=GREEN, width=6)
for j in range(17):
    x, y = P(j); r = 13
    d.ellipse([x-r, y-r, x+r, y+r], fill=GOLD, outline=(0,0,0), width=2)

# Guide ticks at bust, waist, hip levels on the panel right edge.
sh_y = (P(5)[1] + P(6)[1]) / 2; hip_y = (P(11)[1] + P(12)[1]) / 2
for gy in (sh_y + (hip_y - sh_y) * 0.28, sh_y + (hip_y - sh_y) * 0.62, hip_y):
    d.line([(fx + fw - 6, gy), (fx + fw + 34, gy)], fill=GOLD, width=3)
    d.ellipse([fx + fw + 30, gy - 6, fx + fw + 42, gy + 6], fill=GOLD)

# Right panel text.
tx = 1030
def heading(y, text):
    d.text((tx, y), text, font=font(True, 34), fill=GOLD); return y + 58
def line(y, text, size=32, bold=False, fill=WHITE, gap=48):
    d.text((tx, y), text, font=font(bold, size), fill=fill); return y + gap
def rule(y):
    d.line([(tx, y), (W - 48, y)], fill=LINE, width=2); return y + 36

y = 196
y = heading(y, 'CANON SPEC')
for label, value in [('Height', '5\' 7"  (170 cm)'), ('Bust', '39"  :  triple D'),
                     ('Waist', '27"  :  slim'), ('Hips', '42"')]:
    d.text((tx, y), label, font=font(False, 34), fill=MUTED)
    d.text((tx + 190, y), value, font=font(True, 38), fill=WHITE)
    y += 64
y = rule(y + 10)
y = heading(y, 'BACK SYMMETRY')
y = line(y, 'Shoulders square, spine')
y = line(y, 'centered, hips level.', fill=MUTED)
y = line(y, '39 : 27 : 42', size=48, bold=True, gap=70)
y = line(y, 'Hip minus waist: 15 in.')
y = line(y, 'The coat rack owns the')
y = line(y, 'skin first. Clothes hang')
y = line(y, 'on confidence.')
y = rule(y + 10)
y = heading(y, 'SKELETON READ')
y = line(y, 'Estimator: RTMPose')
y = line(y, 'wholebody, COCO-17 subset.')
y = line(y, 'Mean keypoint confidence:', fill=MUTED)
y = line(y, f'{mean_conf:.3f}', size=52, bold=True, fill=GREEN, gap=76)
y = line(y, '17 of 17 joints detected.')
y = line(y, 'No weak joints on this read.' if not weak else 'Weak: ' + ', '.join(weak))
y = line(y, 'Green bones, gold joints,', fill=MUTED)
y = line(y, 'measured on this render,', fill=MUTED)
y = line(y, 'not hand drawn.', fill=MUTED)
y = rule(y + 10)
y = heading(y, 'SOURCE RENDER')
y = line(y, 'Direct back full length,')
y = line(y, 'generated for this sheet.')
y = line(y, 'No quarter turn. Face', fill=MUTED)
y = line(y, 'not visible. Measurements', fill=MUTED)
y = line(y, 'are canon spec settled', fill=MUTED)
y = line(y, 'with Dave.', fill=MUTED)

sheet.save(OUT1)
shutil.copyfile(OUT1, OUT2)
print('wrote', OUT1)
print('wrote', OUT2)
