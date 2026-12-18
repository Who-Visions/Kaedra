#!/usr/bin/env python3
"""Local identity-swap prototype for Kaedra's Dressing Room mimic workflow.

Research prototype only, not production. Local, free, CPU-only.

What it does: takes Kaedra's avatar as the identity source and a target
photo, and swaps the avatar's face onto the target's face, keeping the
target's pose, expression, hair, body and setting. That is the split the
research points to: identity as an embedding, target photo supplying pose
and context (CA-IDD, arXiv:2604.24493; DreamID, arXiv:2504.14509).

Method: InsightFace inswapper_128 (the ONNX face-swap model from the
InsightFace model zoo), driven by the same buffalo_l pack the facial
parity gate already uses (SCRFD det_10g for detection, ArcFace w600k_r50
for the 512-d identity embedding). The paste-back and mask follow
InsightFace's own inswapper.get(), reimplemented here with numpy/PIL
only (no cv2 on this box).

Usage:
    ~/workspace/fashion-native/.venv/bin/python swap.py \
        --source ~/workspace/avatars/avatar-1796630478239626575-0.webp \
        --target <photo> --out <output.png>

    --no-paste-back saves only the 128x128 swapped face crop (debug).

High-res path (--upscale N, --max-side M, --sharpen): the target is
upscaled with Lanczos BEFORE swapping, the swap runs on the upscaled
target, and the result is saved at the upscaled resolution. Honest
physics: the swap core is still 128x128, so upscaling adds pixels,
not new facial detail. What it does buy: the detector and landmarks
work on a bigger face (matters most for tiny faces like the pink bed,
66x84 px), and the paste-back and the rest of the image (body,
bedding, background) are genuinely higher resolution. True 7680 px
wide "8k" is not attempted: at that size the paste-back alone needs
~73M-pixel float grids, which this 4-CPU / 8 GB box cannot hold in
reasonable time. The cap is --max-side 4096 by default.

Limits, stated plainly:
  - Face only. The swap replaces the face region; hair, body, tattoos
    and outfit stay the target's. It does not put Kaedra's body in the
    photo.
  - It needs a detectable, reasonably frontal face in the target. Back
    views and extreme over-the-shoulder angles detect poorly or not at
    all, and the gate cannot score what it cannot detect.
  - CPU-only; one image takes on the order of a minute on this box.

Licenses:
  - InsightFace code is MIT. The buffalo_l models are Apache-2.0.
  - inswapper_128.onnx is for non-commercial research use only; the
    InsightFace README (2025-11-24 update) says to contact
    contact@insightface.ai for inswapper licensing. Do not use this
    prototype for commercial work, and do not serve it publicly.
"""
import argparse
import os
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

sys.path.insert(0, os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/facial-parity")
import parity  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(HERE, "models")
SWAP_ONNX = os.path.join(MODELS, "inswapper_128.onnx")
EMAP_NPY = os.path.join(MODELS, "emap.npy")
SIZE = 128  # inswapper works on 128x128 aligned faces
WARP_BAND = 512  # rows per chunk in _warp_back, bounds memory on big outputs


def _bilinear_sample(img, sx, sy):
    """Bilinear-sample img (H,W[,C]) at float coords sx, sy (same shape).
    Out-of-range samples return 0."""
    h, w = img.shape[:2]
    valid = (sx >= 0) & (sx <= w - 1) & (sy >= 0) & (sy <= h - 1)
    x0 = np.clip(np.floor(sx).astype(int), 0, w - 2)
    y0 = np.clip(np.floor(sy).astype(int), 0, h - 2)
    fx = np.clip(sx - x0, 0, 1)
    fy = np.clip(sy - y0, 0, 1)
    if img.ndim == 2:
        ch = img.astype(np.float32)
        top = ch[y0, x0] * (1 - fx) + ch[y0, x0 + 1] * fx
        bot = ch[y0 + 1, x0] * (1 - fx) + ch[y0 + 1, x0 + 1] * fx
        out = top * (1 - fy) + bot * fy
    else:
        out = np.zeros((sx.shape[0], sx.shape[1], img.shape[2]), dtype=np.float32)
        for c in range(img.shape[2]):
            ch = img[:, :, c].astype(np.float32)
            top = ch[y0, x0] * (1 - fx) + ch[y0, x0 + 1] * fx
            bot = ch[y0 + 1, x0] * (1 - fx) + ch[y0 + 1, x0 + 1] * fx
            out[:, :, c] = top * (1 - fy) + bot * fy
    return out * valid[..., None] if img.ndim == 3 else out * valid


def _warp_back(aligned, m, out_shape):
    """Warp a 128x128 aligned image back to original image coords.

    m maps original coords -> aligned coords (from parity._estimate_norm).
    For each output pixel (x, y): sample aligned at m @ (x, y).
    Processed in row bands so a multi-megapixel output does not need
    full-image float64 coordinate grids in memory at once."""
    h, w = out_shape[:2]
    out = np.zeros((h, w) + aligned.shape[2:], dtype=np.float32)
    for y0 in range(0, h, WARP_BAND):
        y1 = min(y0 + WARP_BAND, h)
        yy, xx = np.mgrid[y0:y1, 0:w].astype(np.float64)
        sx = m[0, 0] * xx + m[0, 1] * yy + m[0, 2]
        sy = m[1, 0] * xx + m[1, 1] * yy + m[1, 2]
        out[y0:y1] = _bilinear_sample(aligned, sx, sy)
    return out


def _load_rgb(path):
    return np.array(Image.open(path).convert("RGB"))


def main():
    ap = argparse.ArgumentParser(description="Kaedra identity-swap prototype")
    ap.add_argument("--source", required=True, help="identity source (avatar)")
    ap.add_argument("--target", required=True, help="target photo")
    ap.add_argument("--out", required=True, help="output image path")
    ap.add_argument("--no-paste-back", action="store_true",
                    help="save only the 128x128 swapped face crop")
    ap.add_argument("--upscale", type=float, default=1.0,
                    help="upscale the target image by this factor BEFORE "
                         "swapping (Lanczos). The swap core is still "
                         "128x128; upscaling adds pixels, not new facial "
                         "detail. It gives the detector/landmarks a bigger "
                         "face and the paste-back a higher-res canvas.")
    ap.add_argument("--max-side", type=int, default=4096,
                    help="cap the upscaled target's longest side in pixels")
    ap.add_argument("--sharpen", action="store_true",
                    help="mild UnsharpMask on the final output (sharpening, "
                         "not new detail)")
    args = ap.parse_args()

    src_img = _load_rgb(args.source)
    tgt_img = _load_rgb(args.target)
    if args.upscale > 1.0:
        th0, tw0 = tgt_img.shape[:2]
        factor = min(args.upscale, args.max_side / max(th0, tw0))
        nw, nh = int(round(tw0 * factor)), int(round(th0 * factor))
        tgt_img = np.array(
            Image.fromarray(tgt_img).resize((nw, nh), Image.LANCZOS))
        print("upscale: %dx%d -> %dx%d (factor %.2f)" % (tw0, th0, nw, nh, factor))
    th, tw = tgt_img.shape[:2]

    src_faces = parity.detect_faces(src_img)
    if not src_faces:
        print("FAIL: no face detected in source image")
        return 2
    src_face = parity.pick_face(src_faces, src_img.shape[1], src_img.shape[0])
    print("source face: score=%.3f bbox=%s" % (src_face["score"], src_face["bbox"]))

    tgt_faces = parity.detect_faces(tgt_img)
    if not tgt_faces:
        print("FAIL: no face detected in target image")
        return 2
    tgt_face = parity.pick_face(tgt_faces, tw, th)
    print("target face: score=%.3f bbox=%s" % (tgt_face["score"], tgt_face["bbox"]))

    # Identity embedding of the source, mapped into the swapper's latent
    # space exactly as InsightFace's INSwapper does (emap = last ONNX
    # initializer, 512x512).
    emb = parity.embed_face(src_img, np.array(src_face["kps5"]))
    emap = np.load(EMAP_NPY)
    latent = (emb.reshape(1, -1) @ emap).astype(np.float32)
    latent /= max(np.linalg.norm(latent), 1e-9)
    print("latent: shape=%s norm=%.3f" % (latent.shape, float(np.linalg.norm(latent))))

    # Align the target face to 128x128 (same ArcFace template as the gate).
    m, m_inv = parity._estimate_norm(np.array(tgt_face["kps5"]), SIZE)
    aligned = parity._warp(tgt_img, m, SIZE)
    # inswapper input: RGB blob, [0,1], CHW, batch 1. The model was
    # trained on RGB-ordered blobs (InsightFace feeds blobFromImage with
    # swapRB=True); do NOT flip channels here. (v1 flipped to BGR and
    # the swapped faces came out blue.)
    blob = aligned.astype(np.float32) / 255.0
    blob = blob.transpose(2, 0, 1)[None]

    sess = ort.InferenceSession(SWAP_ONNX, providers=["CPUExecutionProvider"])
    pred = sess.run(["output"], {"target": blob, "source": latent})[0]
    fake = np.clip(pred[0].transpose(1, 2, 0) * 255.0, 0, 255).astype(np.uint8)
    print("swapper output: shape=%s range=[%d,%d]" % (fake.shape, int(fake.min()), int(fake.max())))

    if args.no_paste_back:
        Image.fromarray(fake).save(args.out)
        print("saved swapped crop:", args.out)
        return 0

    # Paste back: warp the swapped face to original coords, build the
    # mask from a warped white square (InsightFace's approach), erode
    # and feather it, then blend.
    fake_back = _warp_back(fake, m, (th, tw))
    white = np.full((SIZE, SIZE), 255.0, dtype=np.float32)
    mask_back = _warp_back(white, m, (th, tw))
    mask = np.where(mask_back > 20, 255.0, 0.0)
    mh = np.where(mask > 0)[0]
    mw = np.where(mask > 0)[1]
    mask_h = int(mh.max() - mh.min()) if len(mh) else 0
    mask_w = int(mw.max() - mw.min()) if len(mw) else 0
    mask_size = int(np.sqrt(max(mask_h * mask_w, 1)))
    k_erode = max(mask_size // 10, 10)
    if k_erode % 2 == 0:
        k_erode += 1
    k_blur = max(mask_size // 20, 5)
    mask_img = Image.fromarray(mask.astype(np.uint8)).filter(ImageFilter.MinFilter(k_erode))
    mask_img = mask_img.filter(ImageFilter.GaussianBlur(radius=k_blur))
    mask = np.asarray(mask_img).astype(np.float32) / 255.0
    print("mask: size=%d erode=%d blur=%d" % (mask_size, k_erode, k_blur))

    out = (mask[..., None] * fake_back
           + (1.0 - mask[..., None]) * tgt_img.astype(np.float32))
    out_img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    if args.sharpen:
        out_img = out_img.filter(
            ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    out_img.save(args.out)
    print("saved: %s size=%s" % (args.out, out_img.size))
    return 0


if __name__ == "__main__":
    sys.exit(main())
