"""The dashboard's rings, growing outward a year at a time and then lifting: python3 tools/ringfilm.py <folder from rings.cjs> -> public/m/rings/<n>.webp"""
import sys, os, glob, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/m/rings/'); os.makedirs(OUT, exist_ok=True)
F = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(D + '/*.png'))]; bb = [f.getbbox() for f in F]; box = (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb)); cream = (255, 252, 247)
b = bb[0]; cx, cy, R = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[2] - b[0]) / 2; w, h = F[0].size; yy, xx = np.mgrid[0:h, 0:w]; rr = np.hypot(xx - cx, yy - cy)
# the flat disc sits where the raised one will be, and every frame shares one box
mid = (box[0] + box[2]) / 2; pad = 40; half = max(mid - box[0], box[2] - mid) + pad; crop = [round(v) for v in (mid - half, box[1] - pad, mid + half, box[3] + pad)]
edges = [0, 42 / 194, 83 / 194, 131 / 194, 166 / 194, 1.01]; G = 15
def grow(i):
    k = i / (G - 1) * 5; n = min(4, int(k)); u = k - n; u = 1 - (1 - u) ** 2.2; r = R * (edges[n] + (edges[n + 1] - edges[n]) * u); a = np.asarray(F[0]).copy(); a[..., 3] = (a[..., 3] * np.clip(r - rr + .5, 0, 1)).astype(np.uint8); return Image.fromarray(a)
def save(t):
    i, im = t; c = Image.new('RGB', im.size, cream); c.paste(im, (0, 0), im); c = c.crop(crop) if crop[0] >= 0 and crop[1] >= 0 else c.transform((crop[2] - crop[0], crop[3] - crop[1]), Image.AFFINE, (1, 0, crop[0], 0, 1, crop[1]), fillcolor=cream)
    c = c.resize((1440, round(c.height * 1440 / c.width)), Image.LANCZOS); c.save(f'{OUT}{i}.webp', quality=74, method=6); return c.size, os.path.getsize(f'{OUT}{i}.webp') // 1024
with ThreadPoolExecutor(6) as ex: r = list(ex.map(save, enumerate([grow(i) for i in range(G)] + F[1:])))
print(len(r), r[0], r[-1], sum(x[1] for x in r), 'KB', 'crop', crop, 'grow frames', G)
