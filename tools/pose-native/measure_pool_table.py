#!/usr/bin/env python3
import cv2, json, math, os
import numpy as np
from rtmlib import Wholebody
JOINTS=['nose','left_eye','right_eye','left_ear','right_ear','left_shoulder','right_shoulder','left_elbow','right_elbow','left_wrist','right_wrist','left_hip','right_hip','left_knee','right_knee','left_ankle','right_ankle']
EDGES=[(5,6),(5,7),(7,9),(6,8),(8,10),(5,11),(6,12),(11,12),(11,13),(13,15),(12,14),(14,16),(0,5),(0,6)]
wb=Wholebody(mode='balanced',backend='onnxruntime',device='cpu')
def measure(path):
    img=cv2.imread(path); h,w=img.shape[:2]
    kpts,scores=wb(img)
    areas=(kpts[:,:17,0].max(axis=1)-kpts[:,:17,0].min(axis=1))*(kpts[:,:17,1].max(axis=1)-kpts[:,:17,1].min(axis=1))
    i=int(np.argmax(areas))
    kp=kpts[i,:17]; sc=scores[i,:17]
    rec={'file':os.path.basename(path),'width':w,'height':h,'persons':int(len(kpts)),'mean_confidence':round(float(sc.mean()),4),'keypoints':[{'joint':JOINTS[j],'x_norm':round(float(kp[j][0]/w),4),'y_norm':round(float(kp[j][1]/h),4),'confidence':round(float(sc[j]),4)} for j in range(17)]}
    return img,kp,sc,rec
src=os.path.expanduser('~/workspace/user/files/1796784189697_9_rr7l.jpeg')
prev=os.path.expanduser('~/workspace/your_files/kaedra-renders/media-generation-kaedra-pool-table-red-editoria-0-b3c36a32-9c32-4729-92c0-60910b958a80.webp')
out={}
for label,path in [('source',src),('previous',prev)]:
    img,kp,sc,rec=measure(path); out[label]=rec
    canvas=np.full_like(img,20)
    for a,b in EDGES:
        cv2.line(canvas,tuple(kp[a].astype(int)),tuple(kp[b].astype(int)),(0,255,120),3)
    for j,p in enumerate(kp):
        cv2.circle(canvas,tuple(p.astype(int)),6,(0,200,255),-1)
        cv2.putText(canvas,JOINTS[j],(int(p[0])+6,int(p[1])-6),cv2.FONT_HERSHEY_SIMPLEX,0.45,(255,255,255),1,cv2.LINE_AA)
    dst=os.path.expanduser(f'~/workspace/your_files/kaedra-renders/kaedra-skeleton-pool-table-{label}.png')
    cv2.imwrite(dst,canvas); rec['skeleton']=dst
    print(label,rec['mean_confidence'],dst)
    for k in rec['keypoints']: print(' ',k)
json.dump(out,open(os.path.expanduser('~/workspace/pose-native/pool-table-keypoints.json'),'w'),indent=1)
