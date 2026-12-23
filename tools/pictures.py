"""Makes every picture the story uses, from the clinic's own finished artwork.

Each place comes in two shapes: tall (phones, 0.5 wide) and wide (desktops). A picture that has no tall version of its
own is cropped, never stretched. Run: python3 tools/pictures.py
"""
import os, sys
from PIL import Image
CC = __import__('os').path.expanduser('~/Claude Code')+'/'
TV = CC + 'optimal-reception-tv/public/media/v5/'
SITE = CC + 'beoptimal-site-'
OUT = os.path.join(os.path.dirname(__file__), '../public/m/')
S = 'public/images/'
# name: (wide source, tall source or None, tall crop centre 0..1, wide crop box or None)
P = {
 'lake':     (TV+'emerald-ring.webp', TV+'emerald-ring.webp', .50),
 'lounge':   (CC+'optimal-design-system/assets/real/clinic/lounge-wide-2400.webp', SITE+'inbody/'+S+'services/inbody580/lounge-tall-1600.webp', .5),
 'dawn':     (SITE+'hbot-v2/'+S+'hbot/still-lake-2400.webp', SITE+'hbot-v2/'+S+'hbot/still-lake-tall-900.webp', .5),
 'two':      (TV+'two.webp', TV+'two.webp', .755),
 'hills':    (SITE+'iron-v2/'+S+'iron/v2/hills-2000.webp', SITE+'iron-v2/'+S+'iron/v2/hills-tall-960.webp', .5),
 'hillspale':(SITE+'iron-v2/'+S+'iron/v2/hills-pale-2000.webp', SITE+'iron-v2/'+S+'iron/v2/hills-pale-tall-960.webp', .5),
 'afloat':   (SITE+'hbot-v2/'+S+'hbot/afloat-2400.webp', SITE+'hbot-v2/'+S+'hbot/afloat-tall-1100.webp', .5),
 'summit':   (SITE+'hbot-v2/'+S+'hbot/summit-2800.webp', SITE+'hbot-v2/'+S+'hbot/summit-tall-1200.webp', .5),
 'scan':     (SITE+'inbody/'+S+'services/inbody580/hero-wide-3200.webp', SITE+'inbody/'+S+'services/inbody580/hero-tall-1170.webp', .5),
 'plaster':  (TV+'plaster.webp', TV+'plaster.webp', .3),
 'climb0':   (SITE+'vo2/'+S+'vo2-max/climb-empty-2400.webp', SITE+'vo2/'+S+'vo2-max/climb-empty-square.webp', .5),
 'climb1':   (SITE+'vo2/'+S+'vo2-max/climb-full-2400.webp', SITE+'vo2/'+S+'vo2-max/climb-full-square.webp', .5),
 'start':    (SITE+'home/'+S+'home/place-start-2720.webp', SITE+'home/'+S+'home/place-start-tall-950.webp', .5),
 'track':    (CC+'optimal-film-lander/trt/img/tk-overnight.webp', CC+'optimal-film-lander/trt/img/tk-overnight.webp', .3),
 'float':    (SITE+'wellness-iv/'+S+'wellness-iv/lake-float-2720.webp', SITE+'wellness-iv/'+S+'wellness-iv/lake-float-tall-960.webp', .5),
 'tubes':    (TV+'tubes.webp', TV+'tubes.webp', .755),
 'stones':   (TV+'stones.webp', TV+'stones.webp', .30),
 'leaf':     (SITE+'wellness-iv/'+S+'b12-shots/foot-leaf-2720.webp', SITE+'wellness-iv/'+S+'b12-shots/foot-leaf-tall-960.webp', .5),
}
def crop(im, r, cx=.5):
    w, h = im.size
    if w / h > r:
        nw = round(h * r); x = max(0, min(w - nw, round(w * cx - nw / 2))); return im.crop((x, 0, x + nw, h))
    return im
def save(im, name, maxw, q):
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(OUT + name + '.webp', quality=q, method=6); return im.size, os.path.getsize(OUT + name + '.webp') // 1024
if __name__ == '__main__':
    only = sys.argv[1:]
    os.makedirs(OUT, exist_ok=True)
    for n, (w, t, cx) in P.items():
        if only and n not in only: continue
        a = save(Image.open(w).convert('RGB'), n + '-w', 2200, 76)
        b = save(crop(Image.open(t).convert('RGB'), .56, cx), n + '-t', 1080, 76)
        print(n, a, b)
