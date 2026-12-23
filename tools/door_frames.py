"""From Blender's two passes to the frames the page uses: the empty wall's own shade taken out, the sun laid on the floor.
  python3 frames.py IN OUT      two sizes of every frame"""
import sys, glob, re, cv2, numpy as np
from PIL import Image
IN,OUT=sys.argv[1:3]; SC=1; Q=72
BASE=1000                                              # the row where wall meets floor (TOP 2.5 m at 400 px)
rd=lambda p:cv2.imread(p,-1).astype(np.float32)[...,[2,1,0,3]]/65535
ref=1-rd(IN+'/ref.png')[...,3]; ref=cv2.GaussianBlur(ref,(0,0),6); H,W=ref.shape
edge=np.ones(W,np.float32); n=150; ease=(1-np.cos(np.linspace(0,np.pi,n)))/2; edge[:n]=ease; edge[-n:]=ease[::-1]; low=np.ones(H,np.float32); low[-50:]=np.linspace(1,0,50); low[:70]=(1-np.cos(np.linspace(0,np.pi,70)))/2
soft=np.minimum(edge[None],low[:,None])
SUN=np.array([255,251,243],np.float32)/255
def frame(d):
    a=rd(f'{IN}/a_{d}.png'); b=rd(f'{IN}/b_{d}.png'); al=a[...,3]; rgb=a[...,:3]*al[...,None]
    solid=np.clip(rgb.max(-1)*6,0,1)                   # door and frame, as against shadow alone
    T=1-al; T2=np.clip(T/ref,0,1); sh=np.clip(1-T2-.035,0,1)/.965; T2=1-sh; T=np.where(solid>.5,T,T2); T=1-(1-T)*np.maximum(solid,soft)
    m=b[...,:3].mean(-1); m[:BASE]=0; hi=np.percentile(m[BASE:],99); m=np.clip((m-.2)/(max(hi,.6)-.2),0,1)*.9*soft; m[:BASE+1]=0; m*=np.clip((BASE+185-np.arange(H))/85,0,1)[:,None]
    # sun under the shadows and the door
    A=m; C=SUN[None,None]*A[...,None]; C=rgb+C*T[...,None]; A=1-T*(1-A)
    # a shadow on cream is brown, not grey
    s1=(1-T)*(1-solid); C=C+np.array([.30,.215,.13],np.float32)[None,None]*(s1*1.26)[...,None]; A=np.clip(A+s1*.26,0,1); out=np.where(A[...,None]>1e-4,C/np.maximum(A,1e-4)[...,None],0)
    o=(np.dstack([out,A])*255).clip(0,255).round().astype(np.uint8); im=Image.fromarray(o)
    if SC!=1:
        p=np.dstack([C,A]); p=cv2.resize(p,None,fx=SC,fy=SC,interpolation=cv2.INTER_AREA); o=(np.dstack([np.where(p[...,3:]>1e-4,p[...,:3]/np.maximum(p[...,3:],1e-4),0),p[...,3]])*255).clip(0,255).round().astype(np.uint8); im=Image.fromarray(o)
    return im
if __name__=='__main__':
    import os
    from concurrent.futures import ProcessPoolExecutor
    def job(d):
        global SC
        t=[]
        for SC,w in ((1,840),(.65,546)):
            im=frame(d); p=f'{OUT}/door-{int(d)}-{w}.webp'; im.save(p,quality=Q,method=6,alpha_quality=86); t.append(os.path.getsize(p))
        return t
    ds=[re.search(r'b_(\d+)',f)[1] for f in sorted(glob.glob(IN+'/b_*.png'))]
    import multiprocessing as mp
    with ProcessPoolExecutor(3,mp_context=mp.get_context('fork')) as ex: r=list(ex.map(job,ds))
    print(len(ds),'frames',sum(a for a,_ in r)//1024,'KB large',sum(b for _,b in r)//1024,'KB small')
