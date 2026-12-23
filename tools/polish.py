"""Pictures for the pages polished on Dec 22: the scanner by the lake, the blood draw, the still water, the arm and its drip, the door.
  python3 tools/polish.py scan|blood|float|arm|door ..."""
import os, sys, cv2, numpy as np
from PIL import Image, ImageFilter
CC = os.path.expanduser('~/Claude Code/'); SITE = CC + 'beoptimal-site-'; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/m/')
def put(im, name, q=80, w=None, **k):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    p = OUT + name + '.webp'; os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, quality=q, method=6, **k); return name, im.size, os.path.getsize(p) // 1024
def scan():
    """the machine stands still; only the lake behind it moves (white in the mask)"""
    B = SITE + 'inbody/public/images/services/inbody580/'
    for k, f, w, y0, y1 in (('t', 'hero-tall-1170.webp', 1170, .585, .80), ('w', 'hero-wide-3200.webp', 2400, .575, .99)):
        im = Image.open(B + f).convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
        water = (b > r + 6) & (b > g - 4); water[:int(H * y0)] = 0; water[int(H * y1):] = 0
        m = (water * 255).astype(np.uint8); s = W / 1170; ks = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(n * s) | 1,) * 2)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ks(9)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, ks(21)); n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = np.where(np.isin(lab, [i for i in range(1, n) if st[i, 4] > H * W * .004]), 255, 0).astype(np.uint8)
        m = cv2.GaussianBlur(cv2.erode(m, ks(13)), (0, 0), 6 * s); print(put(im, 'scan-' + k, 82, w), put(Image.fromarray(m).resize((W // 4, H // 4), Image.LANCZOS), 'scan-mask-' + k, 70)); Image.fromarray(np.clip(a * .5 + np.dstack([m] * 3) * .5, 0, 255).astype(np.uint8)).resize((W * 900 // H, 900)).save(os.environ.get('LOOK', '/tmp') + f'/scan-{k}.jpg')
def blood():
    for k, w in (('t', 1152), ('w', 2400)): print(put(Image.open(os.environ['BLOOD'] + f'/{k}.png').convert('RGB'), 'blood-' + k, 82, w))
def flo():
    B = SITE + 'wellness-iv/public/images/wellness-iv/'
    for k, f, g, w in (('t', 'lake-float-tall-960.webp', 'lake-float-tall-mask.webp', 960), ('w', 'lake-float-2720.webp', 'lake-float-mask.webp', 2560)): print(put(Image.open(B + f).convert('RGB'), 'float-' + k, 80, w), put(Image.open(B + g).convert('RGB'), 'float-mask-' + k, 80), 'white is', np.asarray(Image.open(B + g).convert('L')).mean().round())
def arm():
    im = Image.open(SITE + 'wellness-iv/public/images/wellness-iv/drip-tall-1170.webp').convert('RGB'); print(im.size, put(im.crop((0, 300, 1170, 1462)), 'arm', 82, 900))
A = [0, 2, 4, 6, 8, 10, 12] + [13.5 + 1.5 * i for i in range(32)] + list(range(62, 105, 2))
def door():
    """tools/door.py renders 0 to 60 degrees (web, web2); 62 to 104 came from the first set (old)"""
    from concurrent.futures import ThreadPoolExecutor
    R = os.environ['DOOR']; n = lambda a: f'{R}/old/{int(a - 62) // 2}.webp' if a > 60 else next(f for f in (f'{R}/web/door-{a:.0f}-840.webp' if a % 1 == 0 else '', f'{R}/web2/door-{a:.0f}-840.webp') if f and os.path.exists(f))
    with ThreadPoolExecutor(6) as ex: t = list(ex.map(lambda q: put(Image.open(n(q[1])).convert('RGBA').resize((720, 1070), Image.LANCZOS), f'door/{q[0]}', 62, alpha_quality=80)[2], enumerate(A)))
    print(len(A), 'door frames', sum(t), 'KB')
for f in sys.argv[1:]: globals()[f]()
