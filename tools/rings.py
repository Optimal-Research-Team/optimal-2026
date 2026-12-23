"""The birch that splits into rings, taken from our own finished teaser (LD1), with the film's captions painted out."""
import subprocess, os, sys, glob, numpy as np
from PIL import Image
CC=__import__('os').path.expanduser('~/Claude Code')+'/'; O=CC+'optimal-2026/public/m/tree/'; F=os.path.expanduser('~/.local/bin/ffmpeg'); T=sys.argv[1]+'/ring'
for f in glob.glob(O+'*.webp'): os.remove(f)
for s,src,w,box,(ca,cb) in (('t','9x16',720,(.03,.985,.14,.365),(2.95,3.55)),('w','191',1500,(.035,.418,.14,.64),(3.55,3.55))):
    d=T+s; os.makedirs(d,exist_ok=True); subprocess.run([F,'-v','error','-y','-ss','0.2','-t','4.25','-i',CC+f'meta-ad-studio/motion/jan-2027/out/LD1_{src}.mp4','-vf',f'fps=10,scale={w}:-2',d+'/%02d.png'],check=True)
    fs=sorted(glob.glob(d+'/*.png')); ref=np.asarray(Image.open(fs[23]).convert('RGB')).astype(np.int16); end=np.asarray(Image.open(fs[-1]).convert('RGB')).astype(np.int16); tot=0; n=0
    for i,f in enumerate(fs):
        if s=='w' and i in (32,33): continue                     # one frame where the caption crosses the falling bark
        t=.2+i/10; a=np.asarray(Image.open(f).convert('RGB')).astype(np.int16).copy(); H,W=a.shape[:2]
        if t>=ca:
            x0,x1,y0,y1=round(box[0]*W),round(box[1]*W),round(box[2]*H),round(box[3]*H)
            # clean paper: the empty column at the edge for the tall cut, the same spot before the tree opened for the wide one
            bg=np.repeat(end[y0:y1,2:8].mean(1)[:,None],x1-x0,1) if s=='t' else ref[y0:y1,x0:x1]
            r=a[y0:y1,x0:x1]
            if t>=cb: r[:]=bg
            else:
                full=a[:y1,x0:x1]; tan=((full[...,0]-full[...,2])>24)&(full[...,0]>165); first=np.where(tan.any(0),tan.argmax(0),y1)-3
                for c in range(x1-x0):
                    e=max(0,first[c]-y0)
                    if e>0: r[:e,c]=bg[:e,c]
        p=O+f'{s}{n}.webp'; n+=1; Image.fromarray(a.clip(0,255).astype(np.uint8)).save(p,quality=60,method=6); tot+=os.path.getsize(p)
    print(s,n,tot//1024,'KB')
