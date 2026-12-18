#!/usr/bin/env python3
"""Kaedra pose compiler: universally dynamic quattro poses from measured skeletons.
Bank: 243 RTMPose-measured COCO-17 skeletons + 29 pose modules + 22 Rust poses.
Synthesizes 4 distinct skeletons (mimic/premium/two-piece/lingerie), cooldown, joint-angle and
canon-proportion constraints, skeleton overlay PNGs, brief with joints/edges,
deviation validation of a rendered pose against its target skeleton.
No em dashes in output."""
import json, math, hashlib, argparse, os
from collections import Counter
from pathlib import Path
ROOT=Path.home()/"workspace"; HERE=Path(__file__).parent
JOINTS=["nose","left_eye","right_eye","left_ear","right_ear","left_shoulder","right_shoulder","left_elbow","right_elbow","left_wrist","right_wrist","left_hip","right_hip","left_knee","right_knee","left_ankle","right_ankle"]
BONES=[(5,6),(5,7),(7,9),(6,8),(8,10),(5,11),(6,12),(11,12),(11,13),(13,15),(12,14),(14,16),(0,5),(0,6)]
EDGES={"left_shoulder":"neckline strap edge","right_shoulder":"neckline strap edge","left_elbow":"sleeve hem","right_elbow":"sleeve hem","left_wrist":"cuff or bracelet line","right_wrist":"cuff or bracelet line","left_hip":"waistband on hip line","right_hip":"waistband on hip line","left_knee":"hem above knee","right_knee":"hem above knee","left_ankle":"shoe strap","right_ankle":"shoe strap"}
def load_bank():
    d=json.load(open(ROOT/"pose-native/measured-keypoints-full.json")); bank=[]
    for im in d["images"]:
        kps={k["joint"]:(k["x_norm"],k["y_norm"],k["confidence"]) for k in im["keypoints"]}
        if len(kps)<17: continue
        pts=[kps[j][:2] for j in JOINTS]; conf=sum(kps[j][2] for j in JOINTS)/17
        bank.append({"id":im["file"],"pts":pts,"conf":round(conf,4),"source":"rtmpose243"})
    mods=json.load(open(ROOT/"pose-native/modules/modules.json"))
    rust=json.load(open(ROOT/"pose-engine/poses.json"))
    return bank,mods,rust
def norm(pts):
    hx=(pts[11][0]+pts[12][0])/2; hy=(pts[11][1]+pts[12][1])/2
    sx=(pts[5][0]+pts[6][0])/2; sy=(pts[5][1]+pts[6][1])/2
    torso=math.hypot(hx-sx,hy-sy) or 1
    return [((x-hx)/torso,(y-hy)/torso) for x,y in pts]
def angle(a,b,c):
    v1=(a[0]-b[0],a[1]-b[1]); v2=(c[0]-b[0],c[1]-b[1])
    d=(v1[0]*v2[0]+v1[1]*v2[1])/((math.hypot(*v1) or 1)*(math.hypot(*v2) or 1))
    return round(math.degrees(math.acos(max(-1,min(1,d)))),1)
def features(p):
    n=norm(p)
    return {"angles":{"left_elbow":angle(n[5],n[7],n[9]),"right_elbow":angle(n[6],n[8],n[10]),
      "left_knee":angle(n[11],n[13],n[15]),"right_knee":angle(n[12],n[14],n[16]),
      "left_shoulder":angle(n[11],n[5],n[7]),"right_shoulder":angle(n[12],n[6],n[8]),
      "hip_tilt_deg":round(((math.degrees(math.atan2(n[12][1]-n[11][1],n[12][0]-n[11][0]))+90)%180)-90,1),
      "shoulder_tilt_deg":round(((math.degrees(math.atan2(n[6][1]-n[5][1],n[6][0]-n[5][0]))+90)%180)-90,1)},
      "hip_width":round(abs(n[12][0]-n[11][0]),3),"shoulder_width":round(abs(n[6][0]-n[5][0]),3),
      "stance_width":round(abs(n[16][0]-n[15][0]),3),
      "contrapposto":round(abs((n[12][1]-n[11][1])-(n[6][1]-n[5][1])),3),"norm":n}
def valid(f,conf):
    a=f["angles"]
    return conf>=0.65 and all(15<=a[k]<=178 for k in ("left_elbow","right_elbow","left_knee","right_knee")) and f["hip_width"]>0.05
def dist(a,b): return round(math.sqrt(sum((x1-x2)**2+(y1-y2)**2 for (x1,y1),(x2,y2) in zip(a,b))/17),4)
def deviation(target_pts,render_pts):
    """Mean normalized joint deviation; 0 identical, >0.35 pose missed."""
    return dist(norm(target_pts),norm(render_pts))
def overlay(pts,path,label):
    from PIL import Image,ImageDraw
    W,H=720,960; img=Image.new("RGB",(W,H),(12,10,18)); dr=ImageDraw.Draw(img)
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    s=min((W-120)/(max(xs)-min(xs) or 1),(H-160)/(max(ys)-min(ys) or 1))
    P=[(60+(x-min(xs))*s,80+(y-min(ys))*s) for x,y in pts]
    for a,b in BONES: dr.line([P[a],P[b]],fill=(0,255,170),width=6)
    for i,p in enumerate(P):
        dr.ellipse([p[0]-8,p[1]-8,p[0]+8,p[1]+8],fill=(180,90,255))
        dr.text((p[0]+10,p[1]-6),JOINTS[i],fill=(240,240,240))
    dr.text((20,20),label,fill=(255,215,0)); img.save(path)
SLOTS=("mimic","premium","two-piece","lingerie")
HAND_ON_HIP_CAP=1
HAND_ON_HIP_COOLDOWN_RUNS=1
FREQUENCY_WINDOW_RUNS=12
def frequency_ledger(usage,window_runs=FREQUENCY_WINDOW_RUNS,extra_arm=(),extra_leg=()):
    """Rolling frequency ledger, location-cooldown style: count arm and leg
    modes over the last N runs, penalize modes above their fair share.
    weight = 1/(1+excess) where excess = count minus expected count."""
    from generator import ARM_MODES,LEG_MODES
    runs=_usage_runs(usage)[-window_runs:] if window_runs>0 else []
    arm=Counter(); leg=Counter()
    for run in runs:
        for e in run:
            for k in ("arm_left","arm_right"):
                if e.get(k): arm[e[k]]+=1
            if e.get("leg_mode"): leg[e["leg_mode"]]+=1
    arm.update(extra_arm); leg.update(extra_leg)
    def weights(counts,pool):
        total=sum(counts.values()); expected=total/len(pool) if total else 0
        w={m:round(1.0/(1.0+max(0.0,counts.get(m,0)-expected)),4) for m in pool}
        over=[m for m in pool if expected and counts.get(m,0)>expected*1.5]
        return w,over,round(expected,2)
    aw,ao,ae=weights(arm,ARM_MODES); lw,lo,le=weights(leg,LEG_MODES)
    return {"window_runs":window_runs,"runs_counted":len(runs),
      "arm_counts":dict(sorted(arm.items())),"leg_counts":dict(sorted(leg.items())),
      "arm_expected":ae,"leg_expected":le,"arm_weights":aw,"leg_weights":lw,
      "overused_arm_modes":ao,"overused_leg_modes":lo,
      "penalty":"weight=1/(1+max(0,count-expected)) over last %d runs"%window_runs}
def _usage_runs(usage):
    """Group usage entries into runs, newest last. New entries carry run_id;
    older entries group by consecutive seed."""
    runs=[]
    for entry in usage:
        key=entry.get("run_id") or entry.get("seed")
        if runs and runs[-1][0]==key:
            runs[-1][1].append(entry)
        else:
            runs.append((key,[entry]))
    return [entries for _,entries in runs]
def _entry_hand_on_hip(entry):
    return bool(entry.get("hand_on_hip") or entry.get("arm_left")=="hand_on_hip" or entry.get("arm_right")=="hand_on_hip")
def hand_on_hip_cooldown_active(usage,cooldown_runs=HAND_ON_HIP_COOLDOWN_RUNS):
    if cooldown_runs<=0:
        return False
    return any(_entry_hand_on_hip(entry)
               for run in _usage_runs(usage)[-cooldown_runs:]
               for entry in run)
def compile_quattro(seed_text,outdir,cooldown=72,usage_file=None,hand_on_hip_cooldown_runs=HAND_ON_HIP_COOLDOWN_RUNS):
    import random
    from generator import generate
    bank,mods,rust=load_bank()
    usage_file=Path(usage_file) if usage_file else HERE/"usage-log.json"
    usage=json.load(open(usage_file)) if usage_file.exists() else []
    recent_hashes={u.get("pose_hash") for u in usage[-cooldown:]}
    recent_norms=[u["norm"] for u in usage[-cooldown:] if "norm" in u]
    # seed plus run counter: same seed text still never repeats a quattro
    counter=sum(1 for u in usage if u.get("seed")==seed_text)
    rng=random.Random(f"{seed_text}#{counter}")
    run_id=f"{seed_text}#{counter}"
    cooldown_active=hand_on_hip_cooldown_active(usage,hand_on_hip_cooldown_runs)
    chosen=[]; used_arm_modes=set(); hand_on_hip_count=0
    ledger_before=frequency_ledger(usage)
    for slot in SLOTS:
        for attempt in range(500):
            allow_hand=(not cooldown_active and hand_on_hip_count<HAND_ON_HIP_CAP)
            live=frequency_ledger(usage,extra_arm=used_arm_modes,
                extra_leg=[c["params"]["leg_mode"] for c in chosen])
            pts,params=generate(rng,slot,allow_hand_on_hip=allow_hand,
                                forbidden_arm_modes=used_arm_modes,
                                arm_weights=live["arm_weights"],
                                leg_weights=live["leg_weights"]); f=features(pts)
            ph=hashlib.sha256(json.dumps(params,sort_keys=True).encode()).hexdigest()[:16]
            if not valid(f,0.99): continue
            if ph in recent_hashes: continue
            if any(dist(f["norm"],[tuple(x) for x in n])<0.12 for n in recent_norms): continue
            if any(dist(f["norm"],c["f"]["norm"])<0.18 for c in chosen): continue
            chosen.append({"id":f"generated-{slot}-{ph}","pts":pts,"conf":1.0,"source":"runtime-generated","f":f,"params":params,"hash":ph})
            used_arm_modes.update((params["arm_left"],params["arm_right"]))
            hand_on_hip_count+=1 if params.get("hand_on_hip") else 0
            break
        else: raise RuntimeError(f"no novel pose for {slot}")
    out=Path(outdir); out.mkdir(parents=True,exist_ok=True); result=[]
    for slot,c in zip(SLOTS,chosen):
        f=c["f"]; load=sorted(EDGES,key=lambda j:-abs(f["angles"].get(j,90)-90))[:3]
        ov=out/f"{slot}-skeleton.png"; overlay(c["pts"],ov,f"{slot} {c['id']}")
        brief={"slot":slot,"pose_id":c["id"],"source":c["source"],"primitives":c["params"],
          "keypoints_coco17":[{"joint":JOINTS[i],"x":round(c["pts"][i][0],4),"y":round(c["pts"][i][1],4)} for i in range(17)],
          "angles":f["angles"],"hip_width_norm":f["hip_width"],"shoulder_width_norm":f["shoulder_width"],
          "canon":"39-27-42 at five seven, hips 42 no fuller, deep U",
          "load_bearing":[{"joint":j,"garment_edge":EDGES[j]} for j in load],"overlay":str(ov),
          "prompt_pose":"match skeleton joint for joint: "+", ".join(f"{j} {f['angles'].get(j,'')}deg" for j in load)+f", hip tilt {f['angles']['hip_tilt_deg']}deg, stance {f['stance_width']}, arms {c['params']['arm_left']}/{c['params']['arm_right']}, legs {c['params']['leg_mode']}"}
        result.append(brief); usage.append({"seed":seed_text,"run_id":run_id,"slot":slot,"pose_id":c["id"],"pose_hash":c["hash"],
          "arm_left":c["params"]["arm_left"],"arm_right":c["params"]["arm_right"],
          "hand_on_hip":bool(c["params"].get("hand_on_hip")),
          "leg_mode":c["params"]["leg_mode"],"norm":f["norm"]})
    json.dump(usage,open(usage_file,"w"),indent=1)
    ledger_after=frequency_ledger(usage)
    json.dump({"before":ledger_before,"after":ledger_after,"run_id":run_id},
              open(Path(usage_file).parent/"frequency-ledger.json","w"),indent=1)
    pairwise=[dist(chosen[i]["f"]["norm"],chosen[j]["f"]["norm"]) for i in range(len(chosen)) for j in range(i+1,len(chosen))]
    arm_modes=[mode for r in result for mode in (r["primitives"]["arm_left"],r["primitives"]["arm_right"])]
    arm_mode_spread=dict(sorted(Counter(arm_modes).items()))
    doc={"seed":seed_text,"run_id":run_id,"generation":"runtime forward-kinematics from primitives, bank is measured distributions only, no bank pose picked",
         "arm_mode_spread":arm_mode_spread,"arm_modes_distinct":len(arm_mode_spread),
         "hand_on_hip_count":hand_on_hip_count,"hand_on_hip_cap":HAND_ON_HIP_CAP,
         "hand_on_hip_cooldown_active":cooldown_active,
         "hand_on_hip_cooldown_runs":hand_on_hip_cooldown_runs,
         "frequency_ledger":{"before":ledger_before,"after":ledger_after},
         "bank":{"measured_skeletons":len(bank),"modules":mods.get("module_count"),"rust_poses":len(rust.get("poses",[]))},
         "pairwise_deviation":pairwise,"slots":list(SLOTS),"quattro":result,"trio":result}
    json.dump(doc,open(out/"quattro-poses.json","w"),indent=1); json.dump(doc,open(out/"trio-poses.json","w"),indent=1)
    md=["# Quattro poses: "+seed_text,"",doc["generation"],f"Bank {len(bank)} measured + {mods.get('module_count')} modules + {len(rust.get('poses',[]))} Rust. Pairwise deviation {pairwise}.",
        f"Arm mode spread ({len(arm_mode_spread)} distinct of {len(arm_modes)} arms): "+", ".join(f"{mode} x{count}" for mode,count in arm_mode_spread.items())+".",
        f"Hand on hip: {hand_on_hip_count} of {len(result)} slots (cap {HAND_ON_HIP_CAP}); cross-run cooldown {'active, hand_on_hip barred this run' if cooldown_active else 'inactive'}.",
        f"Frequency ledger (last {ledger_before['window_runs']} runs): overused arms {ledger_before['overused_arm_modes'] or 'none'}, overused legs {ledger_before['overused_leg_modes'] or 'none'}; penalized by weight 1/(1+excess)."]
    for r in result: md+=["",f"## {r['slot']}: {r['pose_id']}",r["prompt_pose"],"Load: "+", ".join(x["joint"]+" / "+x["garment_edge"] for x in r["load_bearing"]),f"Overlay: {r['overlay']}"]
    (out/"quattro-brief.md").write_text("\n".join(md)+"\n"); (out/"trio-brief.md").write_text("\n".join(md)+"\n")
    return doc
if __name__=="__main__":
    ap=argparse.ArgumentParser(); ap.add_argument("seed"); ap.add_argument("--out",default=str(HERE/"out/test-quattro"))
    a=ap.parse_args(); d=compile_quattro(a.seed,a.out)
    print(json.dumps({k:d[k] for k in ("bank","generation","pairwise_deviation","arm_mode_spread","arm_modes_distinct","hand_on_hip_count","hand_on_hip_cap","hand_on_hip_cooldown_active")},indent=1))
    for r in d["quattro"]: print(r["slot"],r["pose_id"],r["angles"])

compile_trio=compile_quattro  # back-compat alias, now four slots
