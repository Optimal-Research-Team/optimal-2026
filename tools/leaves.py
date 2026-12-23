"""The shadow of a tree outside the window, for the plaster pages: python3 tools/leaves.py -> public/m/shade.webp. Red: near leaves, green: far ones, softer."""
import math, os, random, numpy as np
from PIL import Image, ImageDraw, ImageFilter
random.seed(11); N, K = 512, 3; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def leaf(d, x, y, a, s):
    p = [(t, math.sin(math.pi * t ** .8) * .27 * (1 - .25 * t)) for t in [i / 12 for i in range(13)]]; p = p + [(t, -v) for t, v in reversed(p)]; c, q = math.cos(a), math.sin(a); d.polygon([(x + s * (t * c - v * q), y + s * (t * q + v * c)) for t, v in p], fill=255)
def bough(d, x, y, a, n, s, w):
    for i in range(n):
        u = i / n; a += random.uniform(-.16, .16); X, Y = x + math.cos(a) * s * .74, y + math.sin(a) * s * .74; d.line([(x, y), (X, Y)], fill=255, width=max(1, round(w * (1 - u)))); x, y = X, Y
        for k in (-1, 1): leaf(d, x, y, a + k * random.uniform(.45, 1.2), s * random.uniform(.75, 1.3) * (1 - .45 * u))
        if i in (2, 5): bough(d, x, y, a + random.choice((-1, 1)) * random.uniform(.5, .8), max(2, (n - i) // 2), s * .84, w * .6)
    leaf(d, x, y, a, s)
def sheet(many, s, blur):
    im = Image.new('L', (N * K, N * K)); d = ImageDraw.Draw(im)
    for x, y, a, n in many: bough(d, x * N * K, y * N * K, a, n, s * K, 5 * K)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur * K)).resize((N, N), Image.LANCZOS))
near = sheet([(1.04, .04, 2.75, 7), (1.05, .46, 2.95, 5), (.62, -.05, 2.3, 5)], 66, 4.5); far = sheet([(1.06, .24, 2.8, 8), (.84, -.05, 2.2, 7), (1.05, .74, 3.3, 5), (.34, -.05, 1.9, 4)], 60, 10)
Image.fromarray(np.stack([near, far, np.zeros_like(near)], -1)).save(ROOT + '/public/m/shade.webp', quality=70, method=6); Image.fromarray(255 - np.maximum(near, (far * .7).astype(np.uint8))).save(os.environ.get('LOOK', '/dev/null'), 'JPEG')
print(os.path.getsize(ROOT + '/public/m/shade.webp') // 1024, 'KB')
