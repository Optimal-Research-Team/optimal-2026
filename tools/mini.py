"""One day in the clinic in miniature, seen by a camera that never moves. FRAMES=<folder with t/ and w/> python3 tools/mini.py t|w
The frames come from tools/mini.cjs, 420 for the loop and 16 more that are folded over the start so the end meets it."""
import os, sys, subprocess, cv2, numpy as np
k = sys.argv[1]; F = os.environ['FRAMES'] + '/' + k; OUT = os.path.join(os.path.dirname(__file__), '../public/m/'); FF = os.path.expanduser('~/.local/bin/ffmpeg'); N, X = 420, 16
w, h = dict(t=(1200, 1500), w=(2000, 1440))[k]; rd = lambda i: cv2.resize(cv2.imread(f'{F}/{i:04d}.jpg'), (w, h), interpolation=cv2.INTER_AREA)
p = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-g', '60', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-movflags', '+faststart', '-an', f'{OUT}mini-{k}.mp4'], stdin=subprocess.PIPE)
def rim(a, m=28):          # the page carries the film's outermost pixels on to the edge of the screen, where any grain in them would draw streaks
    b = a.astype(np.float32); n = a.shape[0]; f = 1 - np.clip((np.arange(m) - 12) / (m - 12), 0, 1)[:, None, None]
    for s in (slice(0, m), slice(n - m, n)):
        r = b[s]; g = np.repeat(cv2.GaussianBlur(r.mean(0, keepdims=True), (0, 0), 60, borderType=cv2.BORDER_REPLICATE), m, 0); k = f if s.start == 0 else f[::-1]; b[s] = r * (1 - k) + g * k
    return b
def soft(a): b = rim(a); return np.clip(rim(b.transpose(1, 0, 2)).transpose(1, 0, 2) + .5, 0, 255).astype(np.uint8)
lum = []
for i in range(N):
    a = rd(i)
    if i < X: u = (i + .5) / X; a = np.clip(a * u + rd(N + i) * (1 - u), 0, 255).astype(np.uint8)
    a = soft(a)
    if i == 100: cv2.imwrite(f'{OUT}mini-{k}.webp', a, [cv2.IMWRITE_WEBP_QUALITY, 82])
    if i % 6 == 0: lum.append(int(a[10:70, 10:200].mean()))
    p.stdin.write(a.tobytes())
p.stdin.close(); p.wait(); print(k, w, h, os.path.getsize(f'{OUT}mini-{k}.mp4') // 1024, 'KB', 'dark while', [round(i * 6 / N, 3) for i, v in enumerate(lum) if v < 120][::99] and (min(i for i, v in enumerate(lum) if v < 120) * 6 / N, max(i for i, v in enumerate(lum) if v < 120) * 6 / N)); print(lum)
