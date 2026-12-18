#!/usr/bin/env python3
"""Swap pipeline v2 for Kaedra's Dressing Room mimic workflow.

Research prototype only, local CPU, never served publicly or used
commercially (inswapper_128 is non-commercial research; FaceDancer, if
trialled, is CC BY-NC-SA 4.0).

What changed vs swap.py (Dec 8, 2026):
  1. Detector decode fix lives in facial-parity/parity.py: SCRFD grids
     are ceil(size/stride). Floor decoding shifted every box/landmark
     right on portrait images, which is why the 11-photo batch pasted
     rectangular patches onto backgrounds and never touched the faces.
  2. Aligned-space mask (Deep-Live-Cam a6c9960 approach): erode+blur
     once in aligned space (k_erode=size//10, k_blur=size//20), cache
     the soft-alpha template, warp only the face ROI back.
  3. Optional GFPGAN v1.4 ONNX restoration (smile-forge pack) on the
     swapped crop aligned to 512, pasted through a ParseNet face mask
     blurred per the model-page recipe. No torch.
  4. Six automated still-image swap checks (embedding movement, LAB
     seam delta E, seam Laplacian ratio, jaw gradient, teeth/gum
     saturation, mask rectangularity/coverage). Blink rate and temporal
     flicker from the source guide are video-only and not applicable.

Usage:
    ~/workspace/fashion-native/.venv/bin/python swap_v2.py \
        --source ~/workspace/avatars/avatar-1796630478239626575-0.webp \
        --target <photo> --out <output.png> [--no-restore] \
        [--checks-json <path>]
"""
import argparse
import json
import os
import sys
import time

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

sys.path.insert(0, os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/facial-parity")
import parity  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(HERE, "models")
SWAP_ONNX = os.path.join(MODELS, "inswapper_128.onnx")
EMAP_NPY = os.path.join(MODELS, "emap.npy")
RESTORER_ONNX = os.path.join(MODELS, "face-restorer.onnx")
PARSER_ONNX = os.path.join(MODELS, "face-parser.onnx")
SIZE = 128

# GFPGAN / facexlib 512 alignment template (smile-forge model page).
GFPGAN_DST = np.array(
    [[192.98, 239.95], [318.90, 240.19], [256.63, 314.02],
     [201.26, 371.41], [313.09, 371.15]], dtype=np.float64)

_sessions = {}


def _sess(path):
    if path not in _sessions:
        opts = ort.SessionOptions()
        opts.log_severity_level = 3
        opts.intra_op_num_threads = 4
        _sessions[path] = ort.InferenceSession(
            path, opts, providers=["CPUExecutionProvider"])
    return _sessions[path]


def _load_rgb(path):
    return np.array(Image.open(path).convert("RGB"))


def _umeyama(src, dst):
    """Similarity transform mapping src points to dst points (2x3)."""
    src = np.asarray(src, dtype=np.float64)
    dst = np.asarray(dst, dtype=np.float64)
    src_mean, dst_mean = src.mean(axis=0), dst.mean(axis=0)
    src_c, dst_c = src - src_mean, dst - dst_mean
    cov = dst_c.T @ src_c / src.shape[0]
    u, d, vt = np.linalg.svd(cov)
    s_mat = np.eye(2)
    if np.linalg.det(u) * np.linalg.det(vt) < 0:
        s_mat[1, 1] = -1
    r = u @ s_mat @ vt
    var = (src_c ** 2).sum() / src.shape[0]
    scale = (d * np.diag(s_mat)).sum() / var
    t = dst_mean - scale * (r @ src_mean)
    return np.hstack([scale * r, t.reshape(2, 1)])


def _compose(m2, m1):
    """Affine composition: apply m1, then m2."""
    a = np.vstack([m2, [0, 0, 1]]) @ np.vstack([m1, [0, 0, 1]])
    return a[:2]


def _invert(m):
    return np.linalg.inv(np.vstack([m, [0, 0, 1]]))[:2]


def _bilinear(img, sx, sy, fill=0.0):
    h, w = img.shape[:2]
    valid = (sx >= 0) & (sx <= w - 1) & (sy >= 0) & (sy <= h - 1)
    x0 = np.clip(np.floor(sx).astype(int), 0, max(w - 2, 0))
    y0 = np.clip(np.floor(sy).astype(int), 0, max(h - 2, 0))
    fx = np.clip(sx - x0, 0, 1)
    fy = np.clip(sy - y0, 0, 1)
    if img.ndim == 2:
        ch = img.astype(np.float32)
        top = ch[y0, x0] * (1 - fx) + ch[y0, x0 + 1] * fx
        bot = ch[y0 + 1, x0] * (1 - fx) + ch[y0 + 1, x0 + 1] * fx
        out = top * (1 - fy) + bot * fy
        return np.where(valid, out, fill).astype(np.float32)
    out = np.zeros(sx.shape + (img.shape[2],), dtype=np.float32)
    for c in range(img.shape[2]):
        ch = img[:, :, c].astype(np.float32)
        top = ch[y0, x0] * (1 - fx) + ch[y0, x0 + 1] * fx
        bot = ch[y0 + 1, x0] * (1 - fx) + ch[y0 + 1, x0 + 1] * fx
        out[:, :, c] = top * (1 - fy) + bot * fy
    return np.where(valid[..., None], out, fill).astype(np.float32)


def _warp_to(img, m_src_to_dst, out_size, fill=0.0):
    """Warp img into an out_size square; m maps source coords to dst."""
    m_inv = _invert(m_src_to_dst)
    yy, xx = np.mgrid[0:out_size, 0:out_size].astype(np.float64)
    sx = m_inv[0, 0] * xx + m_inv[0, 1] * yy + m_inv[0, 2]
    sy = m_inv[1, 0] * xx + m_inv[1, 1] * yy + m_inv[1, 2]
    return _bilinear(img, sx, sy, fill=fill)


_template_cache = {}


def soft_alpha_template(size):
    """Erode+blur once in aligned space; cached per size."""
    if size in _template_cache:
        return _template_cache[size]
    k_erode = max(size // 10, 3)
    if k_erode % 2 == 0:
        k_erode += 1
    k_blur = max(size // 20, 1)
    # Analytic distance feather. Two failure modes led here: eroding an
    # all-white square is a no-op in PIL (edge-clamped neighbourhoods
    # stay white, hard rectangle), and a narrow Gaussian feather still
    # shows the square contour where crop background meets the photo.
    # Alpha rises smoothly from 0 at the border to 1 at feather depth
    # (erode inset + blur kernel, scaled up for a genuinely soft seam).
    feather = max(size * 0.18, k_erode + k_blur)
    yy, xx = np.mgrid[0:size, 0:size]
    dist = np.minimum(np.minimum(xx, size - 1 - xx),
                      np.minimum(yy, size - 1 - yy)).astype(np.float32)
    t = np.clip(dist / feather, 0, 1)
    alpha = (t * t * (3 - 2 * t)).astype(np.float32)  # smoothstep
    _template_cache[size] = alpha
    return alpha


def paste_back_roi(target, aligned_img, aligned_alpha, m_target_to_aligned):
    """Warp aligned face+alpha back, restricted to the face ROI.

    Returns (output uint8 HxWx3, full-size alpha float32)."""
    th, tw = target.shape[:2]
    size = aligned_img.shape[0]
    m_inv = _invert(m_target_to_aligned)
    corners = np.array([[0, 0], [size, 0], [size, size], [0, size]],
                       dtype=np.float64)
    orig = parity._apply_m(m_inv, corners)
    pad = 4
    x0 = max(int(np.floor(orig[:, 0].min())) - pad, 0)
    x1 = min(int(np.ceil(orig[:, 0].max())) + pad, tw)
    y0 = max(int(np.floor(orig[:, 1].min())) - pad, 0)
    y1 = min(int(np.ceil(orig[:, 1].max())) + pad, th)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float64)
    sx = m_target_to_aligned[0, 0] * xx + m_target_to_aligned[0, 1] * yy \
        + m_target_to_aligned[0, 2]
    sy = m_target_to_aligned[1, 0] * xx + m_target_to_aligned[1, 1] * yy \
        + m_target_to_aligned[1, 2]
    face_roi = _bilinear(aligned_img.astype(np.float32), sx, sy)
    alpha_roi = np.clip(_bilinear(aligned_alpha, sx, sy), 0, 1)
    out = target.astype(np.float32).copy()
    out[y0:y1, x0:x1] = (alpha_roi[..., None] * face_roi
                         + (1 - alpha_roi[..., None]) * out[y0:y1, x0:x1])
    alpha_full = np.zeros((th, tw), dtype=np.float32)
    alpha_full[y0:y1, x0:x1] = alpha_roi
    return np.clip(out, 0, 255).astype(np.uint8), alpha_full


def restore_crop(fake128, seamfix=False, target=None, m_target_to_128=None):
    """GFPGAN ONNX restoration. Returns (restored512 uint8, alpha512, a).

    fake128 is the swapped face in ArcFace-128 alignment. It is warped
    to the GFPGAN 512 template, restored, and masked with ParseNet
    (blurred twice, 101px Gaussian sigma 11, outer 10px cleared, per
    the smile-forge recipe), multiplied by the aligned soft template.

    seamfix=True (Dec 8, 2026, pink bed render 182 seam): erode the
    parser mask inward (MinFilter 51 in 512 space, about 11 target px
    on the pink bed) before a moderate feather (Gaussian radius 20,
    twice), drop the square soft-alpha template cap, keep the chin
    fade, and LAB tone-match the restored core toward the original
    target face core at strength 0.6. The default path is unchanged:
    its wide parser blur leaks low alpha into the hair, where the
    square template contour prints as straight diagonal lines.
    """
    dst128 = parity.ARCFACE_DST * (SIZE / 112.0)
    a = _umeyama(dst128, GFPGAN_DST)  # 128-aligned -> 512-aligned
    crop512 = _warp_to(fake128.astype(np.float32), a, 512, fill=133.0)
    blob = (np.clip(crop512, 0, 255) / 255.0).transpose(2, 0, 1)[None]
    blob = blob.astype(np.float32)
    restored = _sess(RESTORER_ONNX).run(["rgb_out"], {"rgb": blob})[0][0]
    restored = np.clip(restored.transpose(1, 2, 0) * 255.0, 0, 255)
    rblob = (restored / 255.0).transpose(2, 0, 1)[None].astype(np.float32)
    pmask = _sess(PARSER_ONNX).run(["face"], {"rgb": rblob})[0][0]
    pmask = np.clip(pmask, 0, 1)
    if seamfix:
        raw_pmask = pmask
        # Blend edge sits inside the face, on skin, not on the
        # hairline/jaw boundary or in the hair.
        mimg = Image.fromarray(((pmask > 0.5) * 255).astype(np.uint8))
        mimg = mimg.filter(ImageFilter.MinFilter(51))
        for _ in range(2):
            mimg = mimg.filter(ImageFilter.GaussianBlur(radius=20))
        pmask = np.asarray(mimg).astype(np.float32) / 255.0
        vy = np.clip((440 - np.arange(512)) / 60.0, 0, 1).astype(np.float32)
        alpha = pmask * vy[:, None]
        if target is not None and m_target_to_128 is not None:
            restored = _tone_match_512(
                restored, raw_pmask, target, _compose(a, m_target_to_128))
        return restored.astype(np.uint8), alpha.astype(np.float32), a
    mimg = Image.fromarray((pmask * 255).astype(np.uint8))
    for _ in range(2):
        mimg = mimg.filter(ImageFilter.GaussianBlur(radius=11))
    pmask = np.asarray(mimg).astype(np.float32) / 255.0
    pmask[:10, :] = pmask[-10:, :] = 0
    pmask[:, :10] = pmask[:, -10:] = 0
    # Paste through a wide-feathered parser mask (face-shaped), capped
    # by the soft template. A square alpha, however feathered, shows
    # its contour where crop background meets the photo; a narrow
    # parser feather shows the parser edge. Wide feather is the fix.
    mimg = Image.fromarray((pmask * 255).astype(np.uint8))
    for _ in range(2):
        mimg = mimg.filter(ImageFilter.GaussianBlur(radius=25))
    pmask = np.asarray(mimg).astype(np.float32) / 255.0
    # Vertical fade below the chin: the restored crop's lower band is
    # warp-fill grey, and the parser mask reaching into it prints a
    # horizontal line across the neck.
    vy = np.clip((440 - np.arange(512)) / 60.0, 0, 1).astype(np.float32)
    alpha = pmask * soft_alpha_template(512) * vy[:, None]
    return restored.astype(np.uint8), alpha.astype(np.float32), a


# ------------------------------------------------------------- checks
def _rgb_to_lab(rgb):
    """sRGB uint8/float HxWx3 -> CIELAB (D65), L in 0..100."""
    x = np.clip(rgb.astype(np.float64) / 255.0, 0, 1)
    x = np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124, 0.3576, 0.1805],
                  [0.2126, 0.7152, 0.0722],
                  [0.0193, 0.1192, 0.9505]])
    xyz = x @ m.T
    xyz = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    lab = np.empty_like(f)
    lab[..., 0] = 116 * f[..., 1] - 16
    lab[..., 1] = 500 * (f[..., 0] - f[..., 1])
    lab[..., 2] = 200 * (f[..., 1] - f[..., 2])
    return lab


def _lab_to_rgb(lab):
    """CIELAB (D65) -> sRGB float 0..255. Inverse of _rgb_to_lab."""
    fy = (lab[..., 0] + 16) / 116.0
    fx = fy + lab[..., 1] / 500.0
    fz = fy - lab[..., 2] / 200.0

    def inv(f):
        return np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787)

    xyz = np.stack([inv(fx) * 0.95047, inv(fy), inv(fz) * 1.08883], axis=-1)
    m_inv = np.linalg.inv(np.array(
        [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722],
         [0.0193, 0.1192, 0.9505]]))
    lin = xyz @ m_inv.T
    srgb = np.where(lin <= 0.0031308, 12.92 * lin,
                    1.055 * np.clip(lin, 0, None) ** (1 / 2.4) - 0.055)
    return np.clip(srgb * 255, 0, 255)


def _tone_match_512(restored, raw_pmask, target, m512, strength=0.6):
    """Match LAB mean/std of the restored face core toward the
    original target face core (target warped into 512 space, same
    parser core eroded by MinFilter 61). Partial strength, so the
    restored lighting survives. Pink bed core was already close
    (L* 56.6 restored vs 55.4 target); this is a nudge, not the fix.
    """
    tgt512 = _warp_to(target.astype(np.float32), m512, 512, fill=0.0)
    core_img = Image.fromarray(((raw_pmask > 0.5) * 255).astype(np.uint8))
    core = np.asarray(core_img.filter(ImageFilter.MinFilter(61))) > 0
    if core.sum() < 100:
        return restored
    lab_r = _rgb_to_lab(restored.astype(np.float64))
    lab_t = _rgb_to_lab(np.clip(tgt512, 0, 255))
    out = lab_r.copy()
    for c in range(3):
        mr, sr = lab_r[core, c].mean(), lab_r[core, c].std()
        mt, st = lab_t[core, c].mean(), lab_t[core, c].std()
        ratio = float(np.clip(st / max(sr, 1e-6), 0.7, 1.4))
        out[..., c] = ((lab_r[..., c] - mr)
                       * (1 - strength + strength * ratio)
                       + (mr + strength * (mt - mr)))
    return _lab_to_rgb(out)


def _dilate(mask, k):
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8))
                      .filter(ImageFilter.MaxFilter(k))) > 0


def _erode(mask, k):
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8))
                      .filter(ImageFilter.MinFilter(k))) > 0


def run_checks(target, output, alpha, src_emb, tgt_kps, timings=None):
    """Six still-image swap checks. Returns dict with values + flags.

    Thresholds are starting points calibrated on the Dec 8 batch
    (known-bad rectangular patches vs the black lace control); they
    flag for human review, they do not auto-reject identity."""
    checks = {}

    # 1. Embedding movement: a swap that does not move the embedding
    #    toward the source did not swap.
    def cos_to_source(img):
        faces = parity.detect_faces(img)
        if not faces:
            return None
        f = parity.pick_face(faces, img.shape[1], img.shape[0])
        emb = parity.embed_face(img, np.array(f["kps5"]))
        return float(emb @ src_emb)

    before = cos_to_source(target)
    after = cos_to_source(output)
    checks["embedding"] = {
        "cos_before": None if before is None else round(before, 4),
        "cos_after": None if after is None else round(after, 4),
        "moved": None if (before is None or after is None)
        else round(after - before, 4),
        "flag": bool(after is None or after < 0.30
                     or (before is not None and after - before < 0.10)),
    }

    core = alpha > 0.85
    seam = (alpha > 0.05) & (alpha < 0.95)
    outside = _dilate(alpha > 0.05, 9) & ~(alpha > 0.05)
    inside_edge = core & ~_erode(core, 9)

    # 2. LAB delta E in the seam band, output vs original target at the
    #    same pixels (paired sampling; skin-vs-hair/background medians
    #    inflate the unpaired version to ~35 even on good swaps). A
    #    pasted patch or hard edge moves seam pixels far from the
    #    original; a feathered blend stays close. Also record face-core
    #    lightness L* (skin-tone drift check vs the avatar is reported
    #    by the caller/gate, not flagged here: inswapper preserves
    #    target tone, so light targets stay light by design).
    if seam.sum() > 20:
        lab_out = _rgb_to_lab(output)
        lab_tgt = _rgb_to_lab(target)
        d = np.linalg.norm(lab_out[seam] - lab_tgt[seam], axis=1)
        med = float(np.median(d))
        checks["lab_seam_delta_e"] = {
            "value": round(med, 2),
            "p95": round(float(np.percentile(d, 95)), 2),
            "face_core_L": round(float(np.median(lab_out[core][:, 0])), 1)
            if core.sum() > 20 else None,
            "flag": bool(med > 25)}  # calibrated Dec 8: good swaps 10-19
    else:
        checks["lab_seam_delta_e"] = {"value": None, "flag": True}

    # 3. Seam Laplacian variance ratio vs interior.
    gray = output.astype(np.float32).mean(axis=2)
    lap = np.zeros_like(gray)
    lap[1:-1, 1:-1] = (gray[:-2, 1:-1] + gray[2:, 1:-1]
                       + gray[1:-1, :-2] + gray[1:-1, 2:]
                       - 4 * gray[1:-1, 1:-1])
    if seam.sum() > 20 and core.sum() > 20:
        ratio = float(np.var(lap[seam]) / max(np.var(lap[core]), 1e-6))
        checks["seam_laplacian_ratio"] = {"value": round(ratio, 3),
                                          "flag": bool(ratio > 4.0)}
    else:
        checks["seam_laplacian_ratio"] = {"value": None, "flag": True}

    # 4. Jaw gradient continuity: mean gradient in the lower seam band
    #    vs the whole seam band.
    gy, gx = np.gradient(gray)
    grad = np.hypot(gx, gy)
    ys = np.where(alpha > 0.05)[0]
    if len(ys) and seam.sum() > 20:
        y_cut = ys.min() + 0.66 * (ys.max() - ys.min())
        jaw = seam.copy()
        jaw[:int(y_cut), :] = False
        if jaw.sum() > 10:
            ratio = float(grad[jaw].mean() / max(grad[seam].mean(), 1e-6))
            checks["jaw_gradient_ratio"] = {"value": round(ratio, 3),
                                            "flag": bool(ratio > 2.0)}
        else:
            checks["jaw_gradient_ratio"] = {"value": None, "flag": True}
    else:
        checks["jaw_gradient_ratio"] = {"value": None, "flag": True}

    # 5. Teeth/gum saturation around the mouth corners.
    kps = np.asarray(tgt_kps, dtype=np.float64)
    mx, my = kps[3:5].mean(axis=0)
    r = max(int(np.linalg.norm(kps[4] - kps[3]) * 0.6), 3)
    x0, x1 = max(int(mx - r), 0), min(int(mx + r), output.shape[1])
    y0, y1 = max(int(my - r // 2), 0), min(int(my + r // 2), output.shape[0])
    mouth = output[y0:y1, x0:x1].astype(np.float32) / 255.0
    if mouth.size:
        mxc, mnc = mouth.max(axis=2), mouth.min(axis=2)
        sat = np.where(mxc > 0, (mxc - mnc) / np.maximum(mxc, 1e-6), 0)
        red = mouth[..., 0] - mouth[..., 1]
        val = float(np.percentile(sat[red > 0.08], 95)) \
            if (red > 0.08).sum() > 5 else 0.0
        checks["teeth_gum_saturation"] = {"value": round(val, 3),
                                          "flag": bool(val > 0.85)}
    else:
        checks["teeth_gum_saturation"] = {"value": None, "flag": True}

    # 6. Mask rectangularity/coverage: a pasted rectangle has fill
    #    ratio near 1.0 in its bbox; a face-shaped mask does not.
    ys, xs = np.where(alpha > 0.5)
    if len(ys):
        bbox_area = (ys.max() - ys.min() + 1) * (xs.max() - xs.min() + 1)
        fill = float(len(ys) / bbox_area)
        checks["mask_fill_ratio"] = {"value": round(fill, 3),
                                     "flag": bool(fill > 0.97)}  # small faces run ~0.94; pasted rectangles ~1.0
    else:
        checks["mask_fill_ratio"] = {"value": None, "flag": True}

    checks["any_flag"] = any(v.get("flag") for v in checks.values()
                             if isinstance(v, dict))
    return checks


# ------------------------------------------------------------- pipeline
def swap(source_path, target_path, restore=True, seamfix=False):
    """Returns (output uint8, alpha, info dict)."""
    t0 = time.time()
    src_img = _load_rgb(source_path)
    tgt_img = _load_rgb(target_path)
    th, tw = tgt_img.shape[:2]

    src_faces = parity.detect_faces(src_img)
    tgt_faces = parity.detect_faces(tgt_img)
    if not src_faces:
        raise RuntimeError("no face detected in source image")
    if not tgt_faces:
        raise RuntimeError("no face detected in target image")
    src_face = parity.pick_face(src_faces, src_img.shape[1], src_img.shape[0])
    tgt_face = parity.pick_face(tgt_faces, tw, th)

    emb = parity.embed_face(src_img, np.array(src_face["kps5"]))
    emap = np.load(EMAP_NPY)
    latent = (emb.reshape(1, -1) @ emap).astype(np.float32)
    latent /= max(np.linalg.norm(latent), 1e-9)

    m, _ = parity._estimate_norm(np.array(tgt_face["kps5"]), SIZE)
    aligned = parity._warp(tgt_img, m, SIZE)
    blob = (aligned.astype(np.float32) / 255.0).transpose(2, 0, 1)[None]
    pred = _sess(SWAP_ONNX).run(["output"],
                                {"target": blob, "source": latent})[0]
    fake = np.clip(pred[0].transpose(1, 2, 0) * 255.0, 0, 255).astype(np.uint8)
    t_swap = time.time() - t0

    if restore:
        restored, alpha512, a = restore_crop(
            fake, seamfix=seamfix, target=tgt_img, m_target_to_128=m)
        m512 = _compose(a, m)  # target coords -> 512-aligned coords
        out, alpha = paste_back_roi(tgt_img, restored, alpha512, m512)
    else:
        out, alpha = paste_back_roi(tgt_img, fake,
                                    soft_alpha_template(SIZE), m)
    info = {
        "source_bbox": [round(float(v), 1) for v in src_face["bbox"]],
        "target_bbox": [round(float(v), 1) for v in tgt_face["bbox"]],
        "target_face_px": [round(float(tgt_face["bbox"][2]
                                       - tgt_face["bbox"][0]), 1),
                           round(float(tgt_face["bbox"][3]
                                       - tgt_face["bbox"][1]), 1)],
        "detected_target_faces": len(tgt_faces),
        "restore": restore,
        "seamfix": seamfix,
        "seconds_swap_stage": round(t_swap, 2),
        "seconds_total": round(time.time() - t0, 2),
    }
    checks = run_checks(tgt_img, out, alpha, emb, tgt_face["kps5"])
    return out, alpha, info, checks


def main():
    ap = argparse.ArgumentParser(description="Kaedra swap pipeline v2")
    ap.add_argument("--source", required=True)
    ap.add_argument("--target", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--no-restore", action="store_true",
                    help="skip the GFPGAN ONNX restoration pass")
    ap.add_argument("--seamfix", action="store_true",
                    help="eroded parser mask, no square template cap, "
                         "LAB tone nudge (pink bed seam fix)")
    ap.add_argument("--checks-json", help="write info+checks JSON here")
    args = ap.parse_args()
    try:
        out, _alpha, info, checks = swap(
            args.source, args.target, restore=not args.no_restore,
            seamfix=args.seamfix)
    except RuntimeError as e:
        print("FAIL:", e)
        return 2
    Image.fromarray(out).save(args.out)
    print("saved:", args.out, "size=", out.shape[1::-1])
    print(json.dumps({"info": info, "checks": checks}, indent=2))
    if args.checks_json:
        with open(args.checks_json, "w") as f:
            json.dump({"info": info, "checks": checks}, f, indent=2)
    return 0


if __name__ == "__main__":
    sys.exit(main())
