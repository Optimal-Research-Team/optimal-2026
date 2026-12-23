"""Phone versions of two wide pictures, with more open air above so the words have somewhere to stand."""
from PIL import Image, ImageFilter
import numpy as np
CC=__import__('os').path.expanduser('~/Claude Code')+'/'; TV=CC+'optimal-reception-tv/public/media/v5/'; M=CC+'optimal-2026/public/m/'
def air(im, x0, x1, ratio, tail=60):
    w,h=im.size; c=im.crop((round(x0*w),0,round(x1*w),h)); cw=c.width; H=round(cw/ratio); add=H-h
    a=np.asarray(c).astype(np.float32); top=a[:tail].mean(0); g=np.asarray(Image.fromarray(top[None].clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(90))).astype(np.float32)[0]
    slope=(a[:tail].mean((0,1))-a[tail*3:tail*4].mean((0,1)))/(tail*3.0); y=np.arange(add,0,-1)[:,None,None]
    ext=g[None]+slope*np.minimum(y,260)*.55; n=np.random.default_rng(4).normal(0,1.1,(add,cw,1)); ext=ext+n
    out=np.concatenate([ext,a]).clip(0,255); k=90
    for i in range(k): t=i/k; out[add+i]=out[add+i]*t+(g+n[0])*(1-t)      # melt the join
    return Image.fromarray(out.astype(np.uint8)), add, H
def mask(name, x0, x1, add, H, h, w):
    m=Image.open(TV+name).convert('L'); m=m.resize((w,h)); c=m.crop((round(x0*w),0,round(x1*w),h)); o=Image.new('L',(c.width,H),0); o.paste(c,(0,add)); return o.resize((320,round(320*H/c.width)))
for n,x0,x1 in (('two',.545,.985),('tubes',.525,.965)):
    im=Image.open(TV+n+'.webp').convert('RGB'); o,add,H=air(im,x0,x1,.50); o.resize((1080,2160),Image.LANCZOS).save(M+n+'-t.webp',quality=78); print(n,im.size,o.size,add)
    if n=='two':
        import glob; c=[f for f in glob.glob(TV+'*two*') if 'mask' in f]; print(c); 
        if c: mask(c[0].split('/')[-1],x0,x1,add,H,im.height,im.width).save(M+'two-mask-t.webp',quality=90)
# the logo in cream, from the green one's own shape
g=Image.open(M+'OptimalLogo-Green.png').convert('RGBA'); l=Image.new('RGBA',g.size,(255,252,247,0)); l.putalpha(g.getchannel('A')); l.resize((874,267),Image.LANCZOS).save(M+'logo-light.png',optimize=True); g.resize((874,267),Image.LANCZOS).save(M+'logo-green.png',optimize=True); print('alpha',np.asarray(g)[...,3].mean())
