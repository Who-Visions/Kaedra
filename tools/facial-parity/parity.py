"""Facial parity chain for Kaedra renders.

Local, free, CPU-only. Three models from the InsightFace buffalo_l pack
(Apache-2.0, https://github.com/deepinsight/insightface, release v0.7):

- det_10g.onnx  (SCRFD-10G)   face detection, bbox + 5 landmarks
- w600k_r50.onnx (ArcFace R50) 512-dim face embedding
- 2d106det.onnx  (JD-landmark) 106-point dense landmarks

Geometry uses a documented 32-point subset of the 106-point set
(see SUBSET32 and README.md). The avatar is the facial reference.
"""
import argparse
import json
import math
import os
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(HERE, "models")
VENV_PY = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/fashion-native/.venv/bin/python"

ARCFACE_DST = np.array(
    [
        [38.2946, 51.6963],
        [73.5318, 51.5014],
        [56.0252, 71.7366],
        [41.5493, 92.3655],
        [70.7299, 92.2041],
    ],
    dtype=np.float64,
)

# ---------------------------------------------------------------- models
_sessions = {}


def _sess(name):
    if name not in _sessions:
        opts = ort.SessionOptions()
        opts.log_severity_level = 3  # silence shape warnings: det_10g
        # declares 640x640 outputs but we feed aspect-preserved sizes
        _sessions[name] = ort.InferenceSession(
            os.path.join(MODELS, name), opts, providers=["CPUExecutionProvider"]
        )
    return _sessions[name]


# ---------------------------------------------------------------- geometry
def _estimate_norm(lmk, size):
    """Similarity transform from 5 landmarks to the ArcFace template.

    Returns (M, M_inv): M maps original image coords to the aligned
    `size` x `size` square; M_inv maps back.
    """
    dst = ARCFACE_DST * (size / 112.0)
    src = np.asarray(lmk, dtype=np.float64)
    # Umeyama similarity transform (rotation + uniform scale + translation)
    src_mean = src.mean(axis=0)
    dst_mean = dst.mean(axis=0)
    src_c = src - src_mean
    dst_c = dst - dst_mean
    cov = dst_c.T @ src_c / src.shape[0]
    u, d, vt = np.linalg.svd(cov)
    s_mat = np.eye(2)
    if np.linalg.det(u) * np.linalg.det(vt) < 0:
        s_mat[1, 1] = -1
    r = u @ s_mat @ vt
    var = (src_c ** 2).sum() / src.shape[0]
    scale = (d * np.diag(s_mat)).sum() / var
    t = dst_mean - scale * (r @ src_mean)
    m = np.hstack([scale * r, t.reshape(2, 1)])
    m_inv = np.linalg.inv(np.vstack([m, [0, 0, 1]]))[:2]
    return m, m_inv


def _apply_m(m, pts):
    pts = np.asarray(pts, dtype=np.float64)
    ones = np.ones((pts.shape[0], 1))
    return (np.hstack([pts, ones]) @ m.T)


def _warp(img, m, size):
    """Warp an RGB image with affine matrix M into a size x size square."""
    h, w = img.shape[:2]
    m_inv = np.linalg.inv(np.vstack([m, [0, 0, 1]]))[:2]
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float64)
    src_x = m_inv[0, 0] * xx + m_inv[0, 1] * yy + m_inv[0, 2]
    src_y = m_inv[1, 0] * xx + m_inv[1, 1] * yy + m_inv[1, 2]
    x0 = np.clip(np.floor(src_x).astype(int), 0, w - 2)
    y0 = np.clip(np.floor(src_y).astype(int), 0, h - 2)
    fx = np.clip(src_x - x0, 0, 1)
    fy = np.clip(src_y - y0, 0, 1)
    out = np.zeros((size, size, 3), dtype=np.float32)
    for c in range(3):
        ch = img[:, :, c].astype(np.float32)
        top = ch[y0, x0] * (1 - fx) + ch[y0, x0 + 1] * fx
        bot = ch[y0 + 1, x0] * (1 - fx) + ch[y0 + 1, x0 + 1] * fx
        out[:, :, c] = top * (1 - fy) + bot * fy
    return out.astype(np.uint8)


# ---------------------------------------------------------------- detection
def detect_faces(img_rgb, det_thresh=0.5, nms_thresh=0.4):
    """SCRFD det_10g. Returns list of dicts: bbox [x1,y1,x2,y2] in original
    image coords, kps5 (5,2), score. Decode is the InsightFace distance
    format: box/kps deltas are scaled by stride."""
    h0, w0 = img_rgb.shape[:2]
    scale = 640 / max(h0, w0)
    h, w = int(h0 * scale), int(w0 * scale)
    small = np.array(Image.fromarray(img_rgb).resize((w, h)))
    bgr = small[:, :, ::-1].astype(np.float32)
    blob = ((bgr - 127.5) / 128.0).transpose(2, 0, 1)[None]
    sess = _sess("det_10g.onnx")
    outs = sess.run(None, {"input.1": blob})
    scores, bboxes, kps = outs[0:3], outs[3:6], outs[6:9]
    strides = [8, 16, 32]
    boxes, pts, scs = [], [], []
    for lvl, stride in enumerate(strides):
        s = scores[lvl].reshape(-1)
        # SCRFD feature grids are ceil(size / stride); floor here shifts
        # every decoded box/landmark on non-divisible portrait images.
        fh, fw = math.ceil(h / stride), math.ceil(w / stride)
        keep = np.where(s >= det_thresh)[0]
        for i in keep:
            cell, a = i // 2, i % 2
            row, col = cell // fw, cell % fw
            cx, cy = (col + 0.5) * stride, (row + 0.5) * stride
            d = bboxes[lvl][i]
            k = kps[lvl][i]
            x1, y1 = cx - d[0] * stride, cy - d[1] * stride
            x2, y2 = cx + d[2] * stride, cy + d[3] * stride
            kx = cx + k[0::2] * stride
            ky = cy + k[1::2] * stride
            boxes.append([x1 / scale, y1 / scale, x2 / scale, y2 / scale])
            pts.append(np.stack([kx / scale, ky / scale], axis=1))
            scs.append(float(s[i]))
    if not boxes:
        return []
    boxes = np.array(boxes)
    scs = np.array(scs)
    order = scs.argsort()[::-1]
    keep = []
    while len(order):
        i = order[0]
        keep.append(i)
        if len(order) == 1:
            break
        rest = order[1:]
        x1 = np.maximum(boxes[i, 0], boxes[rest, 0])
        y1 = np.maximum(boxes[i, 1], boxes[rest, 1])
        x2 = np.minimum(boxes[i, 2], boxes[rest, 2])
        y2 = np.minimum(boxes[i, 3], boxes[rest, 3])
        inter = np.maximum(0, x2 - x1) * np.maximum(0, y2 - y1)
        area_i = (boxes[i, 2] - boxes[i, 0]) * (boxes[i, 3] - boxes[i, 1])
        area_r = (boxes[rest, 2] - boxes[rest, 0]) * (boxes[rest, 3] - boxes[rest, 1])
        iou = inter / np.maximum(area_i + area_r - inter, 1e-9)
        order = rest[iou <= nms_thresh]
    return [
        {"bbox": boxes[i].tolist(), "kps5": pts[i].tolist(), "score": float(scs[i])}
        for i in keep
    ]


# ---------------------------------------------------------------- embedding
def embed_face(img_rgb, kps5):
    """ArcFace w600k_r50 embedding (512-dim, L2-normalised)."""
    m, _ = _estimate_norm(kps5, 112)
    aligned = _warp(img_rgb, m, 112)
    bgr = aligned[:, :, ::-1].astype(np.float32)
    blob = ((bgr - 127.5) / 128.0).transpose(2, 0, 1)[None]
    sess = _sess("w600k_r50.onnx")
    emb = sess.run(None, {"input.1": blob})[0][0].astype(np.float64)
    return emb / max(np.linalg.norm(emb), 1e-9)


# ---------------------------------------------------------------- 106 points
def landmarks106(img_rgb, kps5):
    """2d106det dense landmarks in original image coords, shape (106, 2)."""
    m, m_inv = _estimate_norm(kps5, 192)
    aligned = _warp(img_rgb, m, 192)
    bgr = aligned[:, :, ::-1].astype(np.float32)
    blob = ((bgr - 127.5) / 128.0).transpose(2, 0, 1)[None]
    sess = _sess("2d106det.onnx")
    out = sess.run(None, {"data": blob})[0][0].astype(np.float64)
    # Model output is 106 (x, y) in [-1, 1] relative to the centre of the
    # 192x192 aligned face: pixel = (val + 1) * 96. Verified empirically:
    # point 0 maps to the chin and point 86 (documented nose tip) maps to
    # the nose tip of the aligned avatar face.
    pts = (out.reshape(106, 2) + 1.0) * 96.0
    return _apply_m(m_inv, pts)


# 106-point groups (JD-landmark layout, as used by InsightFace 2d106det;
# left/right are as seen in the image):
#   0-32   face contour (0 is the chin)
#   33-42  left eye (10)
#   43-51  left eyebrow (9)
#   52-71  mouth (20)
#   72-86  nose (15; 86 is the tip)
#   87-96  right eye (10)
#   97-105 right eyebrow (9)
#
# SUBSET32: the 32-point geometry set, named indices into the 106-point
# array. Every index was verified by plotting the numbered 106 points on
# the avatar face (see plot_landmarks.py output) and cross-checked against
# the UniFace JD-landmark documentation, which names 35/93 as the eye
# outer corners, 39/89 as the inner corners, 52/61 as the mouth corners,
# 86 as the nose tip and 0 as the chin.
SUBSET32 = {
    # contour (7)
    "chin": 0,
    "temple_left": 1,
    "temple_right": 17,
    "cheek_left": 12,    # widest point of the left cheek
    "cheek_right": 29,   # widest point of the right cheek
    "jaw_left": 5,       # mid left jaw
    "jaw_right": 21,     # mid right jaw
    # eyebrows (4): outer and inner ends of each brow
    "brow_left_outer": 43,
    "brow_left_inner": 46,
    "brow_right_inner": 97,
    "brow_right_outer": 101,
    # eyes (8): outer corner, inner corner, upper lid, lower lid
    "eye_left_outer": 35,
    "eye_left_inner": 39,
    "eye_left_upper": 41,
    "eye_left_lower": 36,
    "eye_right_outer": 93,
    "eye_right_inner": 89,
    "eye_right_upper": 95,
    "eye_right_lower": 90,
    # nose (5)
    "nose_bridge": 72,        # top of the nose bridge
    "nose_tip": 86,
    "nose_base_left": 77,     # left nostril wing
    "nose_base_right": 83,    # right nostril wing
    "nose_base_center": 80,   # lowest point of the nose base
    # mouth (8)
    "mouth_left": 52,          # left mouth corner
    "mouth_right": 61,         # right mouth corner
    "mouth_lower_center": 53,  # bottom centre of the lower lip
    "mouth_upper_center": 71,  # top centre of the upper lip
    "mouth_upper_left": 63,    # left peak of the cupid's bow
    "mouth_upper_right": 67,   # right peak of the cupid's bow
    "mouth_lower_left": 56,
    "mouth_lower_right": 59,
}


def geometry32(pts106):
    """Ratios from the 32-point set. Returns dict of named ratios."""
    p = np.asarray(pts106, dtype=np.float64)
    s = SUBSET32

    def pt(name):
        return p[s[name]]

    def dist(a, b):
        return float(np.linalg.norm(pt(a) - pt(b)))

    le_c = (pt("eye_left_outer") + pt("eye_left_inner")) / 2
    re_c = (pt("eye_right_outer") + pt("eye_right_inner")) / 2
    eye_mid = (le_c + re_c) / 2
    mouth_c = (pt("mouth_left") + pt("mouth_right")) / 2
    brow_mid = (
        pt("brow_left_outer") + pt("brow_left_inner")
        + pt("brow_right_inner") + pt("brow_right_outer")
    ) / 4

    eye_dist = float(np.linalg.norm(le_c - re_c))
    face_w = dist("cheek_left", "cheek_right")
    face_h = float(np.linalg.norm(brow_mid - pt("chin")))
    mouth_w = dist("mouth_left", "mouth_right")
    ratios = {
        "eye_spacing_per_face_width": eye_dist / face_w,
        "eye_spacing_per_face_height": eye_dist / face_h,
        "eye_to_nose_per_face_height": float(np.linalg.norm(eye_mid - pt("nose_tip"))) / face_h,
        "eye_to_mouth_per_face_height": float(np.linalg.norm(eye_mid - mouth_c)) / face_h,
        "nose_to_mouth_per_face_height": float(np.linalg.norm(pt("nose_tip") - mouth_c)) / face_h,
        "nose_to_mouth_per_eye_spacing": float(np.linalg.norm(pt("nose_tip") - mouth_c)) / eye_dist,
        "mouth_width_per_eye_spacing": mouth_w / eye_dist,
        "mouth_width_per_face_width": mouth_w / face_w,
        "nose_width_per_mouth_width": dist("nose_base_left", "nose_base_right") / mouth_w,
        "jaw_width_per_face_height": dist("jaw_left", "jaw_right") / face_h,
        "chin_to_mouth_per_face_height": float(np.linalg.norm(pt("chin") - mouth_c)) / face_h,
        "brow_to_eye_per_face_height": float(np.linalg.norm(brow_mid - eye_mid)) / face_h,
        "brow_span_per_face_width": dist("brow_left_outer", "brow_right_outer") / face_w,
        "nose_length_per_face_height": dist("nose_bridge", "nose_base_center") / face_h,
        "lip_height_per_mouth_width": dist("mouth_upper_center", "mouth_lower_center") / mouth_w,
        "eye_open_left": dist("eye_left_upper", "eye_left_lower") / dist("eye_left_outer", "eye_left_inner"),
        "eye_open_right": dist("eye_right_upper", "eye_right_lower") / dist("eye_right_outer", "eye_right_inner"),
    }
    return ratios


def geometry_score(ratios_ref, ratios_cmp, clip=0.30):
    """0-100. Mean relative deviation of the ratios, clipped at `clip`
    (a 30% deviation on one ratio costs all its points)."""
    devs = []
    for k, v in ratios_ref.items():
        r = ratios_cmp.get(k)
        if r is None or v == 0:
            continue
        devs.append(min(abs(r - v) / abs(v), clip) / clip)
    if not devs:
        return None
    return 100.0 * (1.0 - float(np.mean(devs)))


# ---------------------------------------------------------------- scoring
def embed_score(cos, lo=0.05, hi=0.45):
    """Map ArcFace cosine to 0-100. Calibrated 2026-12-08 from measured
    renders vs the avatar: a different person (Zendaya) is 0.013, the
    weakest genuine angled Kaedra face is 0.057, the premiere face-fix
    render 22 is 0.215, typical good renders are 0.39-0.47, and the
    avatar's own source photos are 0.62-0.88. lo sits just below the
    weakest genuine face, hi at the typical good-render level."""
    return float(np.clip((cos - lo) / (hi - lo), 0.0, 1.0) * 100.0)


def combined_score(e_score, g_score, w_embed=0.7, w_geo=0.3):
    """0-100. The embedding carries identity; the 32-point geometry is a
    distortion check, not an identity check (a different person still
    scores ~87 on geometry, because human faces share proportions), so
    it gets the smaller weight."""
    if g_score is None:
        return float(e_score)
    return float(w_embed * e_score + w_geo * g_score)


# Bands calibrated 2026-12-08 from the measured renders (see README).
# accept >= 70: typical good renders (cos >= ~0.36).
# review >= 50: weaker/2nd-generation renders (cos ~0.19-0.35) and
#   heavily foreshortened faces, which need human eyes.
# reject < 50: frontal faces that do not match (different person).
BANDS = {"accept": 70.0, "review": 50.0}


def verdict(score):
    if score is None:
        return "no_face"
    if score >= BANDS["accept"]:
        return "accept"
    if score >= BANDS["review"]:
        return "review"
    return "reject"


def frontalness(kps5):
    """Rough pose note from the 5-point landmarks: eye-line tilt and nose
    offset from the eye midline, as fractions of eye distance."""
    k = np.asarray(kps5, dtype=np.float64)
    le, re, nose = k[0], k[1], k[2]
    eye_dist = np.linalg.norm(le - re)
    if eye_dist == 0:
        return {"eye_tilt": None, "nose_offset": None}
    tilt = abs(le[1] - re[1]) / eye_dist
    mid = (le + re) / 2
    off = abs(nose[0] - mid[0]) / eye_dist
    return {"eye_tilt": round(float(tilt), 3), "nose_offset": round(float(off), 3)}


def aligned_crop_skin_fraction(img_rgb, kps5):
    """Fraction of skin-toned pixels in the ArcFace-aligned 112x112 face
    crop (YCrCb Chai & Ngan range). A real face crop is mostly skin;
    a mislocalised detection (hair, wall, logo) is not. Measured on
    Kaedra renders: correctly detected faces 0.48-0.75, mislocalised
    detections 0.05-0.38, so 0.45 separates them. See README."""
    m, _ = _estimate_norm(kps5, 112)
    crop = _warp(img_rgb, m, 112).astype(np.float64)
    r, g, b = crop[:, :, 0], crop[:, :, 1], crop[:, :, 2]
    y = 0.299 * r + 0.587 * g + 0.114 * b
    cr = (r - y) * 0.713 + 128
    cb = (b - y) * 0.564 + 128
    skin = ((cr >= 133) & (cr <= 173) & (cb >= 77) & (cb <= 127))
    return float(skin.mean())


SKIN_MIN = 0.45


# ---------------------------------------------------------------- pipeline
def pick_face(faces, img_w, img_h):
    """Pick the subject face: largest box wins; ties prefer the box
    closest to the image centre (the subject is centred in a render).
    Score alone is NOT used: SCRFD can fire a high-scoring false
    positive on textured background (a pink wall scored 0.858 on the
    Zendaya negative control, above the real face at 0.683)."""
    cx, cy = img_w / 2, img_h / 2

    def key(f):
        x1, y1, x2, y2 = f["bbox"]
        area = (x2 - x1) * (y2 - y1)
        dist = ((x1 + x2) / 2 - cx) ** 2 + ((y1 + y2) / 2 - cy) ** 2
        return (area, -dist)

    return max(faces, key=key)


def analyze(path, ref=None):
    """Full parity analysis of one image against the reference face.

    ref is a dict with keys embedding, ratios32, path. Returns a report
    dict; faces is a list (usually one) of per-face results."""
    img = np.array(Image.open(path).convert("RGB"))
    faces = detect_faces(img)
    out = {"image": path, "faces": [], "verdict": "no_face", "score": None}
    if not faces:
        return out
    f = pick_face(faces, img.shape[1], img.shape[0])
    skin = aligned_crop_skin_fraction(img, f["kps5"])
    face = {
        "bbox": [round(float(v), 1) for v in f["bbox"]],
        "det_score": round(f["score"], 3),
        "frontalness": frontalness(f["kps5"]),
        "embedding_norm": 1.0,
        "detected_faces": len(faces),
        "skin_fraction": round(skin, 3),
    }
    if len(faces) > 1:
        face["all_faces"] = [
            {"bbox": [round(float(v), 1) for v in d["bbox"]],
             "det_score": round(d["score"], 3)}
            for d in faces
        ]
    if skin < SKIN_MIN:
        # The detector mislocalised: the aligned crop is hair, wall or
        # logo, not a face. Do not score it; a near-zero cosine here is
        # a measurement error, not a different face.
        face["detection_ok"] = False
        out["verdict"] = "detection_failed"
        out["score"] = None
        out["faces"].append(face)
        return out
    face["detection_ok"] = True
    emb = embed_face(img, f["kps5"])
    pts106 = landmarks106(img, f["kps5"])
    ratios = geometry32(pts106)
    if ref is not None:
        cos = float(emb @ ref["embedding"])
        e = embed_score(cos)
        g = geometry_score(ref["ratios32"], ratios)
        c = combined_score(e, g)
        v = verdict(c)
        note = None
        fr = face["frontalness"]
        turned = ((fr.get("nose_offset") or 0) > 0.30) or ((fr.get("eye_tilt") or 0) > 0.25)
        if v == "reject" and turned and (g is not None and g >= 85):
            # Heavily foreshortened face (back view, low angle): the
            # embedding has little face to work with, so a low cosine
            # is an angle limitation, not proof of a different face.
            # The geometry still matches, so this needs human eyes,
            # not an automatic reject. A frontal different person
            # (Zendaya: nose_offset 0.008, eye_tilt 0.009) is not
            # rescued by this rule.
            v = "review"
            note = "angled/foreshortened face; embedding unreliable at this angle; human check needed"
        face.update(
            {
                "cosine": round(cos, 4),
                "embed_score": round(e, 1),
                "geometry_score": None if g is None else round(g, 1),
                "parity_score": round(c, 1),
                "verdict": v,
                "ratios32": {k: round(vv, 4) for k, vv in ratios.items()},
            }
        )
        if note:
            face["note"] = note
        out["verdict"] = face["verdict"]
        out["score"] = face["parity_score"]
    out["faces"].append(face)
    out["landmarks106"] = pts106.tolist()
    return out


def load_reference(path):
    img = np.array(Image.open(path).convert("RGB"))
    faces = detect_faces(img)
    if not faces:
        raise RuntimeError(f"no face found in reference {path}")
    f = pick_face(faces, img.shape[1], img.shape[0])
    emb = embed_face(img, f["kps5"])
    pts106 = landmarks106(img, f["kps5"])
    return {
        "path": path,
        "embedding": emb,
        "ratios32": geometry32(pts106),
        "bbox": f["bbox"],
        "kps5": f["kps5"],
        "landmarks106": pts106,
    }


# ---------------------------------------------------------------- CLI
def main():
    ap = argparse.ArgumentParser(description="Facial parity chain for Kaedra renders")
    ap.add_argument("command", choices=["check", "batch", "reference"])
    ap.add_argument("--image", help="image to check")
    ap.add_argument("--dir", help="directory to batch-check")
    ap.add_argument("--ref", default=os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/avatars/avatar-1796630478239626575-0.webp",
                    help="avatar reference image")
    ap.add_argument("--out", help="write JSON report to this file")
    ap.add_argument("--pattern", default="*.png,*.webp,*.jpg,*.jpeg",
                    help="comma-separated globs for batch mode")
    args = ap.parse_args()

    if args.command == "reference":
        ref = load_reference(args.ref)
        rep = {
            "reference": args.ref,
            "bbox": [round(float(v), 1) for v in ref["bbox"]],
            "ratios32": {k: round(v, 4) for k, v in ref["ratios32"].items()},
        }
        print(json.dumps(rep, indent=2))
        return

    ref = load_reference(args.ref)
    if args.command == "check":
        rep = analyze(args.image, ref)
        rep.pop("landmarks106", None)
        print(json.dumps(rep, indent=2))
        if args.out:
            with open(args.out, "w") as fh:
                json.dump(rep, fh, indent=2)
    else:
        import glob as globmod
        pats = [p.strip() for p in args.pattern.split(",")]
        files = sorted({f for p in pats for f in globmod.glob(os.path.join(args.dir, p))})
        results = []
        for f in files:
            try:
                rep = analyze(f, ref)
                rep.pop("landmarks106", None)
                results.append(rep)
            except Exception as exc:  # noqa: BLE001 - batch must not die on one file
                results.append({"image": f, "verdict": "error", "score": None, "error": str(exc)})
        summary = {
            "reference": args.ref,
            "n": len(results),
            "accept": sum(1 for r in results if r["verdict"] == "accept"),
            "review": sum(1 for r in results if r["verdict"] == "review"),
            "reject": sum(1 for r in results if r["verdict"] == "reject"),
            "no_face": sum(1 for r in results if r["verdict"] == "no_face"),
            "detection_failed": sum(1 for r in results if r["verdict"] == "detection_failed"),
            "error": sum(1 for r in results if r["verdict"] == "error"),
            "results": results,
        }
        print(json.dumps(summary, indent=2))
        if args.out:
            with open(args.out, "w") as fh:
                json.dump(summary, fh, indent=2)


if __name__ == "__main__":
    main()
