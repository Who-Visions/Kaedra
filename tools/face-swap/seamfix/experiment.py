import os
#!/usr/bin/env python3
"""Seam-fix experiments for pink bed render 182. Scratch only.

Runs swap+restore once, caches restored512 + raw parser mask, then
pastes variants. No em dashes in output text.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/face-swap")
sys.path.insert(0, os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/facial-parity")
import swap_v2 as sv
import parity

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/avatars/avatar-1796630478239626575-0.webp"
TGT = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/user/files/1803_27_n95r.jpg"
CACHE = os.path.join(HERE, "cache.npz")


def build_cache():
    src_img = sv._load_rgb(SRC); tgt_img = sv._load_rgb(TGT)
    th, tw = tgt_img.shape[:2]
    src_face = parity.pick_face(parity.detect_faces(src_img), src_img.shape[1], src_img.shape[0])
    tgt_face = parity.pick_face(parity.detect_faces(tgt_img), tw, th)
    emb = parity.embed_face(src_img, np.array(src_face["kps5"]))
    latent = (emb.reshape(1, -1) @ np.load(sv.EMAP_NPY)).astype(np.float32)
    latent /= max(np.linalg.norm(latent), 1e-9)
    m, _ = parity._estimate_norm(np.array(tgt_face["kps5"]), sv.SIZE)
    aligned = parity._warp(tgt_img, m, sv.SIZE)
    blob = (aligned.astype(np.float32) / 255.0).transpose(2, 0, 1)[None]
    pred = sv._sess(sv.SWAP_ONNX).run(["output"], {"target": blob, "source": latent})[0]
    fake = np.clip(pred[0].transpose(1, 2, 0) * 255.0, 0, 255).astype(np.uint8)
    # restore, keeping raw parser mask (copy of restore_crop internals)
    dst128 = parity.ARCFACE_DST * (sv.SIZE / 112.0)
    a = sv._umeyama(dst128, sv.GFPGAN_DST)
    crop512 = sv._warp_to(fake.astype(np.float32), a, 512, fill=133.0)
    blob = (np.clip(crop512, 0, 255) / 255.0).transpose(2, 0, 1)[None].astype(np.float32)
    restored = sv._sess(sv.RESTORER_ONNX).run(["rgb_out"], {"rgb": blob})[0][0]
    restored = np.clip(restored.transpose(1, 2, 0) * 255.0, 0, 255).astype(np.uint8)
    rblob = (restored.astype(np.float32) / 255.0).transpose(2, 0, 1)[None].astype(np.float32)
    pmask = np.clip(sv._sess(sv.PARSER_ONNX).run(["face"], {"rgb": rblob})[0][0], 0, 1).astype(np.float32)
    m512 = sv._compose(a, m)
    np.savez_compressed(CACHE, restored=restored, pmask=pmask, m512=m512,
                        target=tgt_img, emb=emb, kps=np.array(tgt_face["kps5"]))
    print("cached", restored.shape, "pmask>0.5 px", int((pmask > 0.5).sum()),
          "m512 scale approx", float(np.hypot(m512[0,0], m512[1,0])))


def blur(mask, radius, passes=2):
    img = Image.fromarray((np.clip(mask,0,1)*255).astype(np.uint8))
    for _ in range(passes):
        img = img.filter(ImageFilter.GaussianBlur(radius=radius))
    return np.asarray(img).astype(np.float32)/255.0

def erode(mask, k):
    if k <= 1: return mask
    img = Image.fromarray(((mask > 0.5)*255).astype(np.uint8))
    return np.asarray(img.filter(ImageFilter.MinFilter(k))).astype(np.float32)/255.0

def vy_fade():
    return np.clip((440 - np.arange(512))/60.0, 0, 1).astype(np.float32)[:, None]

def lab_to_rgb(lab):
    fy = (lab[...,0]+16)/116.0
    fx = fy + lab[...,1]/500.0
    fz = fy - lab[...,2]/200.0
    def inv(f):
        return np.where(f**3 > 0.008856, f**3, (f-16/116)/7.787)
    xyz = np.stack([inv(fx)*0.95047, inv(fy), inv(fz)*1.08883], axis=-1)
    # Y special case handled by inv approx for L>903*eps; fine here
    m_inv = np.linalg.inv(np.array([[0.4124,0.3576,0.1805],[0.2126,0.7152,0.0722],[0.0193,0.1192,0.9505]]))
    lin = xyz @ m_inv.T
    srgb = np.where(lin <= 0.0031308, 12.92*lin, 1.055*np.clip(lin,0,None)**(1/2.4)-0.055)
    return np.clip(srgb*255, 0, 255)

def tone_match(restored, pmask, target, m512, strength=0.6):
    """Match LAB mean/std of restored face core toward original target
    face core (target warped into 512 space, same parser core)."""
    # warp target into 512 space: inverse of m512 maps 512->target, so
    # _warp_to needs target->512 which is m512 itself
    tgt512 = sv._warp_to(target.astype(np.float32), m512, 512, fill=0.0)
    core = erode(pmask, 61) > 0.5
    lab_r = sv._rgb_to_lab(restored.astype(np.float64))
    lab_t = sv._rgb_to_lab(np.clip(tgt512,0,255))
    out = lab_r.copy()
    stats = {}
    for c in range(3):
        mr, sr = lab_r[core,c].mean(), lab_r[core,c].std()
        mt, st = lab_t[core,c].mean(), lab_t[core,c].std()
        ratio = float(np.clip(st/max(sr,1e-6), 0.7, 1.4))
        adj = (lab_r[...,c]-mr)* (1-strength+strength*ratio) + (mr+strength*(mt-mr))
        out[...,c] = adj
        stats[c] = [round(float(mr),2), round(float(mt),2), round(float(sr),2), round(float(st),2)]
    print("tone LAB core restored vs target (mean_r,mean_t,std_r,std_t):", stats)
    return lab_to_rgb(out).astype(np.uint8)


def poisson(target, source_full, mask, iters=800):
    """Masked Poisson (gradient) blending, numpy CG. mask bool HxW.
    Guidance gradients from source_full, Dirichlet boundary = target."""
    out = target.astype(np.float64).copy()
    ys, xs = np.where(mask)
    y0,y1,x0,x1 = ys.min()-2, ys.max()+3, xs.min()-2, xs.max()+3
    y0,x0 = max(y0,0), max(x0,0); y1,x1 = min(y1,target.shape[0]), min(x1,target.shape[1])
    m = mask[y0:y1, x0:x1]
    tgt = target[y0:y1,x0:x1].astype(np.float64)
    src = source_full[y0:y1,x0:x1].astype(np.float64)
    for c in range(3):
        s, t = src[:,:,c], tgt[:,:,c]
        # rhs: div of guidance gradient + boundary contributions
        # Laplacian(u) = Laplacian(s) inside mask, u=t outside
        lap_s = np.zeros_like(s)
        lap_s[1:-1,1:-1] = (s[:-2,1:-1]+s[2:,1:-1]+s[1:-1,:-2]+s[1:-1,2:]-4*s[1:-1,1:-1])
        b = -lap_s.copy()  # solve (-Lap) u = -lap_s with boundary folded in
        # boundary neighbours: for masked px next to unmasked, add t_neighbour
        for dy,dx in ((-1,0),(1,0),(0,-1),(0,1)):
            nb_mask = np.roll(m,(dy,dx),axis=(0,1))
            nb_t = np.roll(t,(dy,dx),axis=(0,1))
            edge = m & ~nb_mask
            # zero out wrapped rows/cols
            if dy==-1: edge[0,:]=False
            if dy==1: edge[-1,:]=False
            if dx==-1: edge[:,0]=False
            if dx==1: edge[:,-1]=False
            b[edge] += nb_t[edge]
        b = np.where(m, b, 0)
        def A(u):
            Au = 4*u.copy()
            Au[1:,:] -= u[:-1,:]; Au[:-1,:] -= u[1:,:]
            Au[:,1:] -= u[:,:-1]; Au[:,:-1] -= u[:,1:]
            return np.where(m, Au, 0)
        u = np.where(m, s, 0).copy()
        r = b - A(u); p = r.copy(); rs = float((r*r).sum())
        for i in range(iters):
            Ap = A(p); denom = float((p*Ap).sum())
            if denom <= 0: break
            alpha = rs/denom; u += alpha*p; r -= alpha*Ap
            rs2 = float((r*r).sum())
            if rs2 < 1e-6: break
            p = r + (rs2/rs)*p; rs = rs2
        print(f"poisson ch{c} iters {i} resid {rs:.3g}")
        roi = out[y0:y1,x0:x1,c]
        roi[m] = u[m]
        out[y0:y1,x0:x1,c] = roi
    return np.clip(out,0,255).astype(np.uint8)


def main():
    if not os.path.exists(CACHE):
        build_cache()
    d = np.load(CACHE)
    restored, pmask, m512, target = d["restored"], d["pmask"], d["m512"], d["target"]
    vy = vy_fade()
    tmpl = sv.soft_alpha_template(512)

    # baseline alpha exactly as swap_v2.restore_crop
    base_pm = blur(pmask, 11); base_pm[:10,:]=base_pm[-10:,:]=0; base_pm[:,:10]=base_pm[:,-10:]=0
    base_pm = blur(base_pm, 25)
    variants = {}
    variants["base"] = (restored, base_pm*tmpl*vy)
    variants["wide-feather"] = (restored, blur(base_pm, 40)*tmpl*vy)
    for k, r in [(31,12),(51,15),(71,18),(91,22)]:
        variants[f"erode{k}-blur{r}"] = (restored, blur(erode(pmask,k), r)*vy)
    # eroded but keep square cap, to isolate template effect
    variants["erode51-blur15-template"] = (restored, blur(erode(pmask,51),15)*tmpl*vy)
    # alpha tail suppression on baseline
    a = base_pm*tmpl*vy
    variants["base-remap"] = (restored, np.clip((a-0.18)/0.64,0,1)**1.5)
    # tone matched + eroded
    restored_tm = tone_match(restored, pmask, target, m512, strength=0.6)
    variants["erode51-blur15-tone60"] = (restored_tm, blur(erode(pmask,51),15)*vy)
    variants["erode71-blur18-tone60"] = (restored_tm, blur(erode(pmask,71),18)*vy)

    results = {}
    for name,(img,alpha) in variants.items():
        out, alpha_full = sv.paste_back_roi(target, img, np.clip(alpha,0,1).astype(np.float32), m512)
        Image.fromarray(out).save(os.path.join(HERE, f"var-{name}.png"))
        zoom = Image.fromarray(out).crop((55,15,235,210)).resize((720,780), Image.LANCZOS)
        zoom.save(os.path.join(HERE, f"zoom-{name}.png"))
        checks = sv.run_checks(target, out, alpha_full, d["emb"], d["kps"])
        results[name] = {"cos_after": checks["embedding"]["cos_after"],
                         "lab_seam": checks["lab_seam_delta_e"],
                         "lap_ratio": checks["seam_laplacian_ratio"]["value"],
                         "jaw": checks["jaw_gradient_ratio"]["value"],
                         "any_flag": checks["any_flag"]}
        print(name, results[name])

    # Poisson on eroded mask: source_full = restored warped to target size
    # via paste with alpha 1 in ROI (use paste_back_roi with ones, then mask)
    eroded_alpha = blur(erode(pmask,51),15)*vy
    comp, alpha_full = sv.paste_back_roi(target, restored, np.clip(eroded_alpha,0,1).astype(np.float32), m512)
    src_full, _ = sv.paste_back_roi(target, restored, np.ones((512,512),np.float32), m512)
    mask = alpha_full > 0.5
    # erode target-space mask a touch more
    mask = np.asarray(Image.fromarray((mask*255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)))>0
    out = poisson(target, src_full, mask)
    # feather poisson edge into comp over 2px to avoid hard mask edge
    edge = blur(mask.astype(np.float32), 1.5, passes=1)
    out = np.clip(edge[...,None]*out + (1-edge[...,None])*target,0,255).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(HERE,"var-poisson-erode51.png"))
    Image.fromarray(out).crop((55,15,235,210)).resize((720,780),Image.LANCZOS).save(os.path.join(HERE,"zoom-poisson-erode51.png"))
    checks = sv.run_checks(target, out, alpha_full, d["emb"], d["kps"])
    results["poisson-erode51"] = {"cos_after": checks["embedding"]["cos_after"],
        "lab_seam": checks["lab_seam_delta_e"], "lap_ratio": checks["seam_laplacian_ratio"]["value"],
        "jaw": checks["jaw_gradient_ratio"]["value"], "any_flag": checks["any_flag"]}
    print("poisson-erode51", results["poisson-erode51"])

    with open(os.path.join(HERE,"variant-checks.json"),"w") as f:
        json.dump(results,f,indent=2)

if __name__ == "__main__":
    main()
