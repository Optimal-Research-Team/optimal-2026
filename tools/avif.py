"""A lighter twin (.avif) beside every picture the story loads by script; phones that cannot read it take the .webp.
python3 tools/avif.py [names]   e.g. hills-t door laptop"""
import os, sys, glob, json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/m/')
LIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/webp.json')   # the pictures that stay as they are
SKIP = {'mini-t', 'mini-w', 'shade', 'drops', 'logo-green', 'logo-light', 'symbol'}          # the clinic belongs to its film; the other two are read as numbers or are remade often
Q = {'cover-longevity': 44, 'hills-t': 46, 'hills-w': 46, 'hillspale-t': 46, 'hillspale-w': 46, 'meadow-w': 48, 'tree': 46, 'door': 54, 'laptop': 56}   # leaves, clay and bark hide the most
def one(p):
    n = os.path.relpath(p, M)[:-5]; im = Image.open(p); a = os.path.getsize(p); out = p[:-5] + '.avif'
    im.save(out, 'AVIF', quality=Q.get(n.split('/')[0], 54), speed=5, max_threads=1); b = os.path.getsize(out)
    if b > a * .92: os.remove(out); return n, a, a, False
    return n, a, b, True
if __name__ == '__main__':
    want = sys.argv[1:]; ps = [p for p in sorted(glob.glob(M + '*.webp') + [p for d in ('door', 'laptop', 'tree') for p in glob.glob(M + d + '/*.webp')]) if (n := os.path.relpath(p, M)[:-5]) not in SKIP and (not want or n in want or n.split('/')[0] in want)]
    with ProcessPoolExecutor(5) as ex: R = list(ex.map(one, ps))
    fam = {}
    for n, a, b, ok in R: k = n.split('/')[0] + (n.split('/')[1][0] if n.startswith(('tree/', 'laptop/')) else ''); f = fam.setdefault(k, [0, 0, 0]); f[0] += a; f[1] += b; f[2] += not ok
    for k, (a, b, no) in fam.items(): print(f'{k:18}{a//1000:6} KB  {b//1000:6} KB', f'  ({no} kept as webp)' if no else '')
    old = set() if not want else set(json.load(open(LIST))); done = {r[0] for r in R}; keep = sorted((old - done) | {r[0] for r in R if not r[3]} | SKIP); json.dump(keep, open(LIST, 'w')); print('kept as webp:', len(keep))
    print('all', sum(r[1] for r in R)//1000, 'KB ->', sum(r[2] for r in R)//1000, 'KB')
