"""The tall drop picture was made taller by stretching its last rows, which left faint vertical streaks under the drop.
This puts real soft ground there instead: the blurred garden from the top of the same frame, turned over.
python3 tools/ground.py <drop-t.mp4 in> <drop-t.mp4 out> [public/m/drop-t.webp]"""
import cv2, numpy as np, subprocess, sys, os
from scipy.ndimage import binary_fill_holes
FF = os.path.expanduser('~/.local/bin/ffmpeg'); W, H = 768, 1344; src, dst = sys.argv[1:3]
raw = subprocess.run([FF, '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout; A = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
def ground(f0):
    y, x = np.mgrid[0:H, 0:W]; hole = ((np.hypot(x - 392, (y - 505) / 1.08) < 325) | ((y < 300) & (np.abs(x - (505 - y * .5)) < 95))).astype(np.float32)
    keep = (1 - hole) * (y < 835); f = f0.astype(np.float32); s = (46, 46)                       # what is plainly garden, spread smoothly into everything else
    n = cv2.GaussianBlur(f * keep[..., None], (0, 0), s[0]); d = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), s[0]); n2 = cv2.GaussianBlur(f * keep[..., None], (0, 0), 170); d2 = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 170)
    wide = n2 / np.maximum(d2, 1e-4)[..., None]; g = (n + wide * .06) / (d + .06)[..., None]
    fold = 850; out = g.copy(); k = np.arange(fold, H); out[k] = g[np.clip(2 * fold - k, 0, H - 1)][:, ::1]; tint = f0[900:1300].reshape(-1, 3).mean(0) - out[900:1300].reshape(-1, 3).mean(0); out[k] += tint * np.clip((k - fold) / 160, 0, 1)[:, None, None] * .8
    return cv2.GaussianBlur(out, (0, 0), 24)
f0 = A[0].astype(np.float32); G = ground(A[0]); ramp = np.clip((np.arange(H) - 838) / 110, 0, 1); ramp = (ramp * ramp * (3 - 2 * ramp))[:, None]; rng = np.random.default_rng(3)
def fix(f, i):
    t = float(np.clip((70 - i) / 6, 0, 1))
    if t == 0: return f
    d = np.abs(cv2.GaussianBlur(f, (0, 0), 1.5).astype(np.float32) - cv2.GaussianBlur(f0, (0, 0), 1.5)).max(2) > 13; d[:842] = True
    d = binary_fill_holes(cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5)))); m = cv2.GaussianBlur(cv2.dilate(d.astype(np.float32), np.ones((9, 9))), (0, 0), 4); m[:842] = 0
    n, lab = cv2.connectedComponents((m > .02).astype(np.uint8)); w = (ramp * (1 - m) * t)[..., None]; return np.clip(f * (1 - w) + (G + rng.normal(0, .9, (H, W, 1))) * w, 0, 255).astype(np.uint8)
p = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '9', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
for i, f in enumerate(A):
    q = fix(f, i); p.stdin.write(q.tobytes())
    if len(sys.argv) > 4 and i in (0, 40, 58, 66, 69, 72): cv2.imwrite(f'{sys.argv[4]}/g{i}.png', q[..., ::-1])
p.stdin.close(); p.wait()
if len(sys.argv) > 3:
    s = cv2.imread(sys.argv[3])[..., ::-1]; h, w = s.shape[:2]; a = cv2.resize(G, (w, h), interpolation=cv2.INTER_CUBIC); r = cv2.resize(np.repeat(ramp, W, 1).astype(np.float32), (w, h))[..., None]
    cv2.imwrite(sys.argv[3], np.clip(s * (1 - r) + (a + rng.normal(0, .9, (h, w, 1))) * r, 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 86])
