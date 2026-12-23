"""The email's picture: the drop the story opens on, breathing. A still, smooth background keeps the GIF light.
python3 tools/email_hero.py <drop-t.mp4>   ->  public/email/drop.gif, drop.jpg, top.png"""
import warnings; warnings.filterwarnings('ignore')
import numpy as np, subprocess, sys, os, tempfile, math
from PIL import Image, ImageFilter
FF = os.path.expanduser('~/.local/bin/ffmpeg'); OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public/email/'); W, H, K = 600, 560, .52
raw = subprocess.run([FF, '-v', 'error', '-i', sys.argv[1], '-frames:v', '54', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 1344, 768, 3)
w, h = round(768 * K), H; ox = (W - w) // 2; F = [np.asarray(Image.fromarray(a).resize((w, round(1344 * K)), Image.LANCZOS))[:h].astype(float) for a in A]
# the ground, fitted as one smooth surface through what is plainly background
yy, xx = np.mgrid[0:H, 0:W].astype(float); X, Y = (xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2); base = lambda x, y: np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1)
ys, xs = np.mgrid[0:h, 0:w]; cx, cy = 392 * K, 520 * K; clear = (np.hypot((xs - cx) / 1.0, (ys - cy) / 1.25) > 320 * K) & ~((xs > 320 * K) & (ys < 230 * K)) & (ys < 850 * K)
B = base((xs[clear] + ox - W / 2) / (W / 2), (ys[clear] - H / 2) / (H / 2)); G = np.stack([base(np.clip(X, -.62, .62), np.clip(Y, -1, .7)) @ np.linalg.lstsq(B, F[0][clear][:, c], rcond=None)[0] for c in range(3)], -1)
NOISE = np.random.default_rng(5).normal(0, 2.2, (H, W, 1))
G = np.asarray(Image.fromarray(np.clip(G, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(26))).astype(float) + NOISE
def comp(i):
    f = F[i]; c = G.copy(); g = G[:, ox:ox + w]; low = np.asarray(Image.fromarray(f.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float)
    d = np.abs(low - g).max(2); near = np.clip(1 - (np.hypot(xs - cx, (ys - (560 + i * 1.6) * K) / 1.22) - 318 * K) / 16, 0, 1); line = 500 - (ys / K - 0) * .50; twig = (ys < 235 * K) * np.clip((62 - np.abs(xs / K - line - 8)) / 34, 0, 1)
    body = np.clip((d - 20) / 14, 0, 1); fill = np.asarray(Image.fromarray((body * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))) / 255.
    inside = np.hypot(xs - cx, (ys - (520 + i * 3.0) * K) / 1.1) < 250 * K; m = np.maximum(fill * np.maximum(near, twig), inside * 1.)[..., None]; c[:, ox:ox + w] = g * (1 - m) + f * m; return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
N = 20; idx = [round(50 * (.5 - .5 * math.cos(2 * math.pi * k / N))) for k in range(N)]
with tempfile.TemporaryDirectory() as t:
    for k, i in enumerate(idx): comp(i).save(f'{t}/{k}.png')
    # the twig is a few pixels of the only warm colour here: show it to the palette often enough to be kept
    P = Image.new('RGB', (W * 2, H * 2)); [P.paste(comp(i), (j % 2 * W, j // 2 * H)) for j, i in enumerate((0, 26, 50))]; tw = comp(0).crop((285, 0, 365, 110)); [P.paste(tw, (W + (j % 7) * 80, H + (j // 7) * 110)) for j in range(35)]; P.save(f'{t}/pal.png')
    subprocess.run([FF, '-v', 'error', '-y', '-framerate', '8', '-i', f'{t}/%d.png', '-i', f'{t}/pal.png', '-filter_complex', '[1]palettegen=max_colors=128[p];[0][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle', '-loop', '0', OUT + 'drop.gif'], check=True)
comp(0).save(OUT + 'drop.jpg', quality=88)
L = Image.open(os.path.join(OUT, '../m/logo-green.png')).convert('RGBA'); T = Image.new('RGB', (1200, 220), (255, 252, 247)); q = L.resize((330, round(330 * L.height / L.width)), Image.LANCZOS); T.paste(q, ((1200 - q.width) // 2, (220 - q.height) // 2 + 2), q); T.save(OUT + 'top.png', optimize=True)
for n in ('drop.gif', 'drop.jpg', 'top.png'): print(n, os.path.getsize(OUT + n) // 1024, 'KB')
c = Image.new('RGB', (1800, H)); [c.paste(comp(i), (j * 600, 0)) for j, i in enumerate((0, 25, 50))]; c.save(sys.argv[2]) if len(sys.argv) > 2 else None
