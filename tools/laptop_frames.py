"""The laptop's pictures (tools/laptop.py), made ready for the page: python3 tools/laptop_frames.py <folder of NNN.N.png and screen.json>
  public/m/laptop/<w|t><n>.webp   the lid from shut to open, on clear ground        src/lid.json   where the screen's corners are in each"""
import sys, os, json, glob, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = ROOT + '/public/m/laptop/'; os.makedirs(OUT, exist_ok=True)
J = json.load(open(D + '/screen.json')); fs = [f'{D}/{a:05.1f}.png' for a in J['deg']]; N = J['w']
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / (N - 1); sm = lambda a, b, v: (lambda e: e * e * (3 - 2 * e))(np.clip((v - a) / (b - a), 0, 1))
EDGE = sm(0, .10, xx) * sm(0, .13, 1 - xx) * sm(0, .10, 1 - yy) * sm(0, .06, yy)
def load(f):
    p = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32) / 255; c, a = p[..., :3], p[..., 3]
    solid = np.clip((a - .93) / .06, 0, 1); lum = c.max(-1); shade = (1 - solid) * (lum < .12)          # the ground holds only shadow: nearly black, partly clear
    a2 = a * (1 - shade) + a * EDGE * .86 * shade; c = c * (1 - shade[..., None]) + np.array([.155, .185, .12], np.float32) * shade[..., None]
    return np.concatenate([c * a2[..., None], a2[..., None]], -1)
with ThreadPoolExecutor(4) as ex: P = list(ex.map(load, fs))
box = [N, N, 0, 0]
for p in P: r, c = np.where(p[..., 3] > .012); box = [min(box[0], c.min()), min(box[1], r.min()), max(box[2], c.max() + 1), max(box[3], r.max() + 1)]
W, H = int(box[2] - box[0]), int(box[3] - box[1]); size = {}
def put(a):
    i, k, w = a; q = P[i][box[1]:box[3], box[0]:box[2]]; h = round(w * H / W); q = np.stack([np.asarray(Image.fromarray(q[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)], -1); al = np.clip(q[..., 3:], 0, 1); c = np.where(al > .004, q[..., :3] / np.maximum(al, .004), 0)
    im = Image.fromarray((np.clip(np.concatenate([c, al], -1), 0, 1) * 255).round().astype(np.uint8)); f = f'{OUT}{k}{i}.webp'; im.save(f, quality=74, method=5, alpha_quality=78); return k, os.path.getsize(f)
with ThreadPoolExecutor(5) as ex:
    for k, s in ex.map(put, [(i, k, w) for i in range(len(P)) for k, w in (('w', 1360), ('t', 900))]): size[k] = size.get(k, 0) + s
json.dump({'n': len(P), 'r': round(H / W, 4), 'deg': J['deg'], 'q': [[[round((x * N - box[0]) / W, 5), round((y * N - box[1]) / H, 5)] for x, y in q[:4]] + [q[4]] for q in J['q']]}, open(ROOT + '/src/lid.json', 'w'), separators=(',', ':'))
print(size, 'box', box)
