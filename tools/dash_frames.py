"""The dashboard's tree and its sample results, made ready for the page: python3 tools/dash_frames.py <folder with w/ and t/ from dash.cjs> <ale-v2-lab>
  public/m/tree/<w|t><n>.webp, <w|t>names.webp   the rounds from flat to raised, on clear ground     src/tree.json   where every pin stands, each year
  public/m/meadow-<w|t>.webp                     the drawn meadow at the dashboard's foot, on the page's own cream"""
import sys, os, json, glob, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D, L = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = ROOT + '/public/m/tree/'; os.makedirs(OUT, exist_ok=True); J = {}; kb = 0
for k, width in (('w', 1300), ('t', 800)):
    d = json.load(open(f'{D}/{k}/data.json')); fs = sorted(glob.glob(f'{D}/{k}/[0-9]*.png')); F = [Image.open(f).convert('RGBA') for f in fs]; dpr = F[0].width / (d['W'] + 40)
    bb = [f.getbbox() for f in F]; box = [min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb)]; mid = (d['cx'] + d['ox']) * dpr; half = max(mid - box[0], box[2] - mid); box = [max(0, round(mid - half)), box[1], min(F[0].width, round(mid + half)), box[3]]; s = min(1, width / (box[2] - box[0]))
    def put(a):
        n, im = a; im = im.crop(box); p = np.asarray(im).astype(np.float32); al = p[..., 3:] / 255; q = Image.fromarray(np.concatenate([p[..., :3] * al, p[..., 3:]], -1).round().astype(np.uint8)); q = q.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); q = np.asarray(q).astype(np.float32); al = np.maximum(q[..., 3:] / 255, 1 / 255); im = Image.fromarray(np.concatenate([np.clip(q[..., :3] / al, 0, 255), q[..., 3:]], -1).round().astype(np.uint8))
        im.save(f'{OUT}{k}{n}.webp', quality=66, method=6, alpha_quality=70); return os.path.getsize(f'{OUT}{k}{n}.webp')
    with ThreadPoolExecutor(5) as ex: kb += sum(ex.map(put, [*enumerate(F), ('names', Image.open(f'{D}/{k}/names.png').convert('RGBA'))])) // 1024
    J[k] = {q: d[q] for q in ('W', 'S', 'Q', 'cx', 'DR', 'Ri', 'Rf', 'cyI', 'cyF', 'STEP', 'PIN', 'FR')} | {'n': len(F), 'box': [round(box[0] / dpr - d['ox'], 2), round(box[1] / dpr - d['oy'], 2), round((box[2] - box[0]) / dpr, 2), round((box[3] - box[1]) / dpr, 2)], 'a': [round(x['a'], 2) for x in d['dots']], 'f': [[None if r is None else round(r, 4) for r in x['f']] for x in d['dots']], 'sys': [[x['n'], round(x['a'], 1)] for x in d['sys']]}
S = {'optimal': 0, 'in_range': 1, 'borderline': 2, 'out_of_range': 3}; M = {m['id']: m for m in d['m']}
J['m'] = [{'n': M[x['id']]['n'], 'v': ' '.join(filter(None, [M[x['id']]['last'], M[x['id']]['u']])), 'h': x['h'], 's': [S.get(q) for q in x['s']]} for x in d['dots']]
json.dump(J, open(ROOT + '/src/tree.json', 'w'), ensure_ascii=False, separators=(',', ':'))
mead = Image.open(f'{L}/assets/land/meadow-engraved-2400.webp').convert('RGBA'); cream = (255, 252, 247)
for k, (W, H), h, x in (('w', (2400, 1500), .50, .5), ('t', (1080, 2340), .33, .985)):
    c = Image.new('RGB', (W, H), cream); hh = round(H * h); z = max(W / mead.width, hh / mead.height); im = mead.resize((round(mead.width * z), round(mead.height * z)), Image.LANCZOS); lay = Image.new('RGBA', (W, H), (*cream, 0)); lay.paste(im, (round((W - im.width) * x), H - im.height), im)
    a = np.asarray(lay).copy(); f = np.clip((np.arange(H) - H * (1 - h) - 0) / (H * h * .34), 0, 1); a[..., 3] = (a[..., 3] * (f * f * (3 - 2 * f))[:, None] * .9).astype(np.uint8); g = a[..., 3:] / 255; c = Image.fromarray((np.asarray(c) * (1 - g + g * a[..., :3] / 255)).round().astype(np.uint8)); c.save(f'{ROOT}/public/m/meadow-{k}.webp', quality=76, method=6)
print(kb, 'KB of tree;', [os.path.getsize(f'{ROOT}/public/m/meadow-{k}.webp') // 1024 for k in 'wt'], 'KB meadow;', os.path.getsize(ROOT + '/src/tree.json') // 1024, 'KB data', J['w']['box'], J['t']['box'])
