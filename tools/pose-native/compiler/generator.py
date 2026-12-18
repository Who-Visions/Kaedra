"""Runtime pose generation from primitives. Bank supplies measured distributions only.
No pose is picked from the bank; every skeleton is synthesized by forward kinematics
from sampled continuous joint parameters, then checked against constraints."""
import math, random
# Dave correction Dec 10 2026: hand_on_hip was too much. It stays available,
# but pose_compiler caps it at one quattro slot and cools it down across runs.
# The wider pool below is the variety lane: eight arms in a quattro should
# normally show eight different arm modes, not repeat a favourite.
ARM_MODES=["down","hand_on_hip","overhead","across_body","behind_back","raised_wave","elbow_out",
 "hand_in_hair","hand_at_collarbone","hand_on_thigh","extended_side","hand_behind_head","forearm_low_cross"]
ARM_ANGLES={
 "down":((4,26),(-18,28)),"hand_on_hip":((38,62),(-105,-70)),
 "overhead":((138,172),(-35,20)),"across_body":((-38,-8),(25,70)),
 "behind_back":((-18,8),(-55,-15)),"raised_wave":((95,135),(-70,-25)),
 "elbow_out":((55,85),(-95,-55)),"hand_in_hair":((112,148),(-118,-82)),
 "hand_at_collarbone":((18,42),(-128,-92)),"hand_on_thigh":((10,32),(-42,-12)),
 "extended_side":((72,104),(-18,18)),"hand_behind_head":((126,158),(-142,-104)),
 "forearm_low_cross":((8,30),(-88,-52))}
LEG_MODES=["contrapposto","stride","crossed","bent_knee","step_forward","wide_stance","one_leg_weight"]
def _pt(p,length,deg_from_down,side=1):
    r=math.radians(deg_from_down)
    return (p[0]+side*length*math.sin(r), p[1]+length*math.cos(r))
def _weighted_sample(rng,pool,weights,k):
    # Efraimidis-Spirakis weighted sampling without replacement.
    keyed=sorted(pool,key=lambda m: rng.random()**(1.0/max(weights.get(m,1.0),1e-9)),reverse=True)
    return keyed[:k]
def generate(rng,slot,allow_hand_on_hip=True,forbidden_arm_modes=None,arm_weights=None,leg_weights=None):
    forbidden=set(forbidden_arm_modes or ())
    if not allow_hand_on_hip:
        forbidden.add("hand_on_hip")
    pool=[mode for mode in ARM_MODES if mode not in forbidden]
    if len(pool)<2:
        raise ValueError("arm mode pool exhausted by forbidden modes")
    arm_l,arm_r=_weighted_sample(rng,pool,arm_weights or {},2)
    leg=_weighted_sample(rng,LEG_MODES,leg_weights or {},1)[0]
    hip_tilt=rng.uniform(-9,9) if slot!="mimic" else rng.uniform(-5,5)
    sho_tilt=-hip_tilt*rng.uniform(0.4,1.1)+rng.uniform(-4,4)
    lean=rng.uniform(-7,7); head=rng.uniform(-12,12)
    # normalized torso=1 units, y down, pelvis origin
    hw,sw=0.285,0.43  # half widths from measured medians hip .569 shoulder .863
    ht,st=math.radians(hip_tilt),math.radians(sho_tilt)
    lhip=(-hw*math.cos(ht),-hw*math.sin(ht)); rhip=(hw*math.cos(ht),hw*math.sin(ht))
    sc=(math.sin(math.radians(lean)),-1.0)
    lsho=(sc[0]-sw*math.cos(st),sc[1]-sw*math.sin(st)); rsho=(sc[0]+sw*math.cos(st),sc[1]+sw*math.sin(st))
    nose=(sc[0]+0.34*math.sin(math.radians(head+lean)),sc[1]-0.34*math.cos(math.radians(head+lean)))
    def arm(sho,mode,side):
        (base_lo,base_hi),(bend_lo,bend_hi)=ARM_ANGLES[mode]
        base=rng.uniform(base_lo,base_hi)
        elbow=_pt(sho,0.62,base,side)
        bend=rng.uniform(bend_lo,bend_hi)
        wrist=_pt(elbow,0.56,base+bend,side)
        return elbow,wrist,round(base,1),round(bend,1)
    lel,lwr,la,lb=arm(lsho,arm_l,-1); rel,rwr,ra,rb=arm(rsho,arm_r,1)
    def legp(hip,side,weight):
        if leg=="contrapposto": thigh=rng.uniform(2,14) if weight else rng.uniform(10,24); bend=rng.uniform(-4,10) if weight else rng.uniform(14,42)
        elif leg=="stride": thigh=rng.uniform(16,34); bend=rng.uniform(4,26)
        elif leg=="crossed": thigh=rng.uniform(-16,4) if side>0 else rng.uniform(8,22); bend=rng.uniform(2,24)
        elif leg=="bent_knee": thigh=rng.uniform(6,22); bend=rng.uniform(28,68) if not weight else rng.uniform(2,14)
        elif leg=="step_forward": thigh=rng.uniform(12,30); bend=rng.uniform(8,38)
        elif leg=="wide_stance": thigh=rng.uniform(20,38); bend=rng.uniform(0,16)
        else: thigh=rng.uniform(0,10) if weight else rng.uniform(14,30); bend=rng.uniform(0,8) if weight else rng.uniform(20,55)
        knee=_pt(hip,0.95,thigh,side); ankle=_pt(knee,0.92,thigh-bend,side)
        return knee,ankle,round(thigh,1),round(bend,1)
    weight_left=rng.random()<0.5
    lk,lan,lt,lkb=legp(lhip,-1,weight_left); rk,ran,rt,rkb=legp(rhip,1,not weight_left)
    pts=[nose,(nose[0]-0.07,nose[1]-0.03),(nose[0]+0.07,nose[1]-0.03),(nose[0]-0.13,nose[1]),(nose[0]+0.13,nose[1]),
         lsho,rsho,lel,rel,lwr,rwr,lhip,rhip,lk,rk,lan,ran]
    # fit into 0..1 frame preserving proportions
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    s=min(0.86/(max(xs)-min(xs) or 1),0.92/(max(ys)-min(ys) or 1))
    pts=[(0.5+(x-(min(xs)+max(xs))/2)*s,0.5+(y-(min(ys)+max(ys))/2)*s) for x,y in pts]
    params={"arm_left":arm_l,"arm_right":arm_r,
      "hand_on_hip":arm_l=="hand_on_hip" or arm_r=="hand_on_hip",
      "hand_on_hip_side":"left" if arm_l=="hand_on_hip" else "right" if arm_r=="hand_on_hip" else None,
      "leg_mode":leg,"hip_tilt":round(hip_tilt,2),
      "shoulder_tilt":round(sho_tilt,2),"lean":round(lean,2),"head":round(head,2),
      "arm_angles":[la,lb,ra,rb],"leg_angles":[lt,lkb,rt,rkb],"weight_left":weight_left}
    return pts,params
