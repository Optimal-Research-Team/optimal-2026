"""The pieces that move: cut-out runners, the man on the track, the door, colour papers, the day in miniature.
python3 tools/pieces.py [name …]   (iso and tree read captured frames from the folder in $FRAMES)"""
import os, sys, glob
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
CC = __import__('os').path.expanduser('~/Claude Code')+'/'; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../public/m/'
SITE = CC + 'beoptimal-site-'
def put(im, name, q=78, w=None):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    p = OUT + name + '.webp'; os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, quality=q, method=6); return im.size, os.path.getsize(p) // 1024

def up(im, H, soft=60):
    """Carry the sky on upward: the top rows, blurred, continued to height H."""
    a = np.asarray(im).astype(np.float32); add = H - a.shape[0]
    top = Image.fromarray(a[:soft].mean(0, keepdims=True).astype(np.uint8)).resize((a.shape[1], 1)); t = np.asarray(top).astype(np.float32)[0]
    k = 301; pad = np.pad(t, ((k // 2, k // 2), (0, 0)), 'edge'); t = np.stack([np.convolve(pad[:, c], np.ones(k) / k, 'valid') for c in range(3)], 1)
    g = np.repeat(t[None], add, 0); rng = np.random.default_rng(4); g += rng.normal(0, 1.1, g.shape)
    for i in range(120):                                             # ease the join
        e = (i + 1) / 121; a[i] = t * (1 - e) + a[i] * e
    return Image.fromarray(np.clip(np.concatenate([g, a]), 0, 255).astype(np.uint8))

def climb():
    for k in ('empty', 'full'):
        im = Image.open(SITE + f'vo2/public/images/vo2-max/climb-{k}-square.webp').convert('RGB')
        print(put(up(im, 2140), 'climb' + ('0' if k == 'empty' else '1') + '-t', 80, 1080))
def hills():
    for k, n in (('hills', 'hills'), ('hills-pale', 'hillspale')):
        im = Image.open(SITE + f'iron-v2/public/images/iron/v2/{k}-tall-960.webp').convert('RGB')
        print(put(up(im, 1714, 14), n + '-t', 74))
def lake():
    im = Image.open(CC + 'optimal-reception-tv/public/media/v5/emerald-ring.webp').convert('RGB').rotate(90, expand=True)
    print(put(im, 'lake-t', 80))
def dusk():
    b = SITE + 'inbody/public/images/services/inbody580/'
    print(put(Image.open(b + 'foot-tall-1170.webp').convert('RGB'), 'dusk-t', 78, 1080), put(Image.open(b + 'foot-wide-3000.webp').convert('RGB'), 'dusk-w', 76, 2200))
def drop():
    im = Image.open(CC + 'optimal-reception-tv/public/media/v5/drop.webp').convert('RGB'); w, h = im.size
    x = round(w * .698 - 640); t = im.crop((x, 0, x + 1280, h)); t = up(t.transpose(Image.FLIP_TOP_BOTTOM), 2286, 40).transpose(Image.FLIP_TOP_BOTTOM)
    print(put(im, 'drop-w', 78, 2200), put(t, 'drop-t', 80, 1080))
def masks():
    T = CC + 'optimal-reception-tv/public/media/v5/'
    for n, cx in (('two', .755), ('stones', .30)):
        im = Image.open(T + n + '-water.webp').convert('L'); w, h = im.size; nw = round(h * .56); x = max(0, min(w - nw, round(w * cx - nw / 2)))
        print(put(im, n + '-mask-w', 80), put(im.crop((x, 0, x + nw, h)), n + '-mask-t', 80))
    f = Image.open(SITE + 'wellness-iv/public/images/wellness-iv/lake-float-mask.webp').convert('L'); t = Image.open(SITE + 'wellness-iv/public/images/wellness-iv/lake-float-tall-mask.webp').convert('L')
    inv = lambda i: Image.eval(i, lambda v: 255 - v)
    print(put(inv(f), 'float-mask-w', 80), put(inv(t).crop((0, 0, 238, 425)), 'float-mask-t', 80))
def one(im):
    """Only the runner: the one piece that is joined up, so no neighbour's hand and no scrap of shadow."""
    from collections import deque
    al = np.asarray(im.getchannel('A')); on = al > 110; lab = np.zeros(on.shape, np.int32); best = (0, 0); n = 0
    for sy, sx in zip(*np.where(on)):
        if lab[sy, sx]: continue
        n += 1; q = deque([(sy, sx)]); lab[sy, sx] = n; c = 1
        while q:
            y, x = q.popleft()
            for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= ny < on.shape[0] and 0 <= nx < on.shape[1] and on[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; c += 1; q.append((ny, nx))
        best = max(best, (c, n))
    m = Image.fromarray(np.where(lab == best[1], 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)); im = im.copy(); im.putalpha(Image.fromarray(np.minimum(al, np.asarray(m)))); return im
def runner():
    im = Image.open(SITE + 'creator-600/public/images/services/creator600/stride/stride-2880.webp').convert('RGB'); a = np.asarray(im).astype(np.float32)
    H = 1040; a = a[:H]; ground = 976                                 # the page's cream ends where the track begins
    bg = a[4:40].reshape(-1, 3).mean(0); d = np.abs(a - bg).max(2); near = d < np.where(np.arange(H)[:, None] < 620, 15, 7)
    seen = np.zeros(near.shape, bool); q = deque([(0, x) for x in range(near.shape[1]) if near[0, x]])
    for y, x in q: seen[y, x] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
            if 0 <= ny < H and 0 <= nx < near.shape[1] and near[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; q.append((ny, nx))
    # pockets of page between arm and body: large flat areas that the outside cannot reach
    left = near & ~seen; lab = np.zeros(near.shape, np.int32); n = 0
    ys, xs = np.where(left)
    for sy, sx in zip(ys, xs):
        if lab[sy, sx]: continue
        n += 1; q = deque([(sy, sx)]); lab[sy, sx] = n; px = [(sy, sx)]
        while q:
            y, x = q.popleft()
            for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= ny < H and 0 <= nx < near.shape[1] and left[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx)); px.append((ny, nx))
        v = np.array(px)
        if len(px) > 25 and v[:, 0].mean() < 620: seen[v[:, 0], v[:, 1]] = True      # (below that, white means a shoe)
    alpha = np.where(seen, 0, 255).astype(np.uint8); A = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); al = np.asarray(A).astype(np.float32) / 255
    soft = np.clip(d / 60, 0, 1); edge = np.asarray(Image.fromarray(np.where(seen, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
    al = np.where(edge, np.maximum(np.minimum(al, 1), soft * .9) * np.clip(soft * 1.6 + al * .4, 0, 1), al)
    rgb = np.where(al[..., None] > .02, (a - bg * (1 - al[..., None])) / np.maximum(al[..., None], .02), a); rgb = np.clip(rgb, 0, 255)
    # shoes stand on the track: below its top edge keep only what is not track-coloured
    g = a[ground:H]; red = (g[..., 0] - g[..., 2] > 40) & (g[..., 0] - g[..., 1] > 34); keep = ~red
    K = Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8)); al[ground:H] = np.asarray(K).astype(np.float32) / 255
    rgb[ground:H] = g
    full = Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), 'RGBA')
    cx = [235, 652, 1035, 1445, 1866, 2284, 2690]; W = 600
    for i, c in enumerate(cx):
        box = one(full.crop((c - W // 2, 110, c + W // 2, H))); print(put(box, f'run/{i}', 80))
def man():
    for i in range(1, 6):
        im = Image.open(CC + f'optimal-film-lander/trt/img/tk-run-{i}.webp'); im = im.crop((0, 0, im.width, 1034)); print(put(im, f'man/{i}', 80))
def door():
    for i, a in enumerate(range(62, 105, 2)): print(put(Image.open(SITE + f'home/public/images/home/doors/door-{a}-840.webp'), f'door/{i}', 76, 720))
def papers():
    for n in ('water', 'protein', 'minerals', 'fat'): print(put(Image.open(SITE + f'inbody/public/images/services/inbody580/part-{n}-1500.webp').convert('RGB'), 'paper-' + n, 78, 1300))
    for n in ('vitamin-c', 'glutathione', 'b12', 'vitamin-d', 'biotin', 'b1-b6', 'b5', 'amino', 'nad', 'taurine', 'phosphatidylcholine', 'glutathione-c-zinc', 'ala', 'mic'):
        print(put(Image.open(CC + f'optimal-reception-tv/public/media/v5/shot-{n}.webp').convert('RGB'), f'food/{n}', 76, 480))
def paint(): print(put(Image.open(CC + 'optimal-reception-tv/public/media/v5/paint.webp'), 'paint', 80), put(Image.open(CC + 'optimal-film-lander/trt/img/tk-floor.webp').convert('RGB'), 'clay', 74, 1600))
def books():
    for n in ('longevity', 'menopause'): print(Image.open(SITE + f'home/public/images/home/3d-book-{n}-1400.webp').size)
def iso():
    fs = sorted(glob.glob(os.environ['FRAMES'] + '/*.png')); print(len(fs))
    for i, f in enumerate(fs): r = put(Image.open(f).convert('RGB').crop((0, 60, 1240, 940)), f'iso/{i}', 74, 1120)
    print(r)
def tree():
    for d, n, w in (('tree916', 'tree/t', 720), ('tree191', 'tree/w', 1500)):
        fs = sorted(glob.glob(os.environ['FRAMES'] + f'/{d}/*.jpg')); print(d, len(fs))
        for i, f in enumerate(fs): r = put(Image.open(f).convert('RGB'), f'{n}{i}', 58, w)
        if fs: print(r)
if __name__ == '__main__':
    for f in (sys.argv[1:] or ['climb', 'hills', 'lake', 'dusk', 'drop', 'masks', 'runner', 'man', 'door', 'papers', 'paint']): globals()[f]()
