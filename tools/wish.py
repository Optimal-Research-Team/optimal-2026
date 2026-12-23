"""The two pictures on the "What do you want most in 2027?" page: the lake at dusk, and the stone that sends the answer.
python3 tools/wish.py"""
import os, numpy as np
from PIL import Image, ImageFilter
M = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public/m/')
hx = lambda s: [int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)]

def dusk():
    """the lake from the last page, with its green turned to the blue of ten minutes after sunset"""
    c = [hx(k) for k in ('06293A', '0D4A66', '2B7590', 'A9CDD2')]; xs = [0, .38, .72, 1]
    for k in 'tw':
        a = np.asarray(Image.open(M + f'lake-{k}.webp').convert('RGB')).astype(np.float64) / 255; l = a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11; x = np.clip(l / .62, 0, 1)
        if k == 't': v, u = np.mgrid[0:a.shape[0], 0:a.shape[1]]; v = v / a.shape[0]; q = np.clip((.40 - v) / .16, 0, 1); x = np.minimum(x, x * (1 - q) + q * (np.minimum(x, .50) + np.clip(x - .50, 0, 1) * .34))   # calmer where the question stands
        o = np.stack([np.interp(x, xs, [q[i] for q in c]) for i in range(3)], -1); Image.fromarray((o * 255).astype(np.uint8)).save(M + f'wish-{k}.webp', quality=70, method=6); print(k, a.shape, os.path.getsize(M + f'wish-{k}.webp'))

def noise(n, cells, seed):
    r = np.random.default_rng(seed).random((cells + 1, cells + 1)).astype(np.float32); return np.asarray(Image.fromarray(r).resize((n, n), Image.BICUBIC)).astype(np.float64) - .5

def stone(n=1024):
    """a flat grey-cream skipping stone, lit from the upper left"""
    y, x = np.mgrid[0:n, 0:n] / n * 2 - 1; x = x / .94; y = y / .69; an = np.arctan2(y, x)
    edge = 1 + .026 * np.sin(an * 2 + .5) + .012 * np.sin(an * 3 - 1.1) + .008 * np.sin(an * 5 + 2.2)
    r = np.hypot(x, y) / edge; inside = np.clip((1 - r) * n * .42, 0, 1)
    h = np.power(np.clip(1 - np.power(r, 2.7), 0, 1), .56) * .52 + noise(n, 5, 3) * .018 + noise(n, 14, 4) * .006
    gy, gx = np.gradient(h, 2 / n); nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); nx, ny = -gx * nz, -gy * nz
    L = np.array([-.42, -.62, .66]); L = L / np.linalg.norm(L); d = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1); H = L + [0, 0, 1]; H = H / np.linalg.norm(H); s = np.power(np.clip(nx * H[0] + ny * H[1] + nz * H[2], 0, 1), 22)
    base = np.array(hx('DED8CB')); g = noise(n, 230, 5) * .10 + noise(n, 470, 6) * .11 + noise(n, 30, 7) * .06
    speck = np.clip((noise(n, 260, 8) - .33) * 9, 0, 1) * .22; band = np.exp(-((y * .92 + x * .22 + .05 * np.sin(x * 3.1) - .47) / .035) ** 2) * .10
    col = base[None, None] * (1 + g - speck)[..., None] + band[..., None] * .55
    sh = .30 + .80 * d; bounce = np.clip(ny, 0, 1) * .16 * (1 - d); col = col * sh[..., None] + bounce[..., None] * np.array(hx('6FA3B4')) + s[..., None] * .10
    im = np.dstack([np.clip(col, 0, 1), inside]); im = Image.fromarray((im * 255).astype(np.uint8)).resize((360, 360), Image.LANCZOS); im.save(M + 'stone.webp', quality=86, method=6); print('stone', os.path.getsize(M + 'stone.webp')); return im

if __name__ == '__main__': dusk(); stone()
