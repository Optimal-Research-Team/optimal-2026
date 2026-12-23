"""The woman on the AI treadmill, running: a made clip laid over the Creator 600 page's own hero, only where she moves,
so the machine, its screen and the track stay the real picture. A whole number of strides, so it loops.
  FRAMES=<folder with rt.mp4 and rw.mp4> python3 tools/runner.py"""
import os, sys, subprocess, cv2, numpy as np
CC = os.path.expanduser('~/Claude Code/'); V = os.environ['FRAMES']; H = CC + 'creator-600-handoff/preview/img/'; OUT = os.path.join(os.path.dirname(__file__), '../public/m/'); FF = os.path.expanduser('~/.local/bin/ffmpeg')
JOB = dict(t=('rt.mp4', 'hero-tall-1290.webp', (0, 1400, 1290, 2830), 1080), w=('rw.mp4', 'hero-2880.webp', (1155, 1, 2880, 1917), 2200))
def go(k):
    clip, hero, (x0, y0, x1, y1), W = JOB[k]; base = cv2.imread(H + hero).astype(np.float32); w, h = x1 - x0, y1 - y0
    c = cv2.VideoCapture(f'{V}/{clip}'); fs = []
    while True:
        ok, f = c.read()
        if not ok: break
        fs.append(f)
    small = np.stack([cv2.resize(f, (180, 200), interpolation=cv2.INTER_AREA) for f in fs]).astype(np.float32); n = len(fs)
    # the two moments most alike, a second or more apart: position and direction of travel both have to match
    best = min(((np.abs(small[a:a + 3] - small[b:b + 3]).mean() - (b - a) * .002, a, b) for a in range(4, n - 60) for b in range(a + 48, n - 3)), key=lambda q: q[0]); _, a, b = best
    st = np.stack([cv2.resize(f, (w // 2, h // 2), interpolation=cv2.INTER_AREA) for f in fs[::3]]).astype(np.float32); sd = st.std(0).max(-1)
    m = (cv2.GaussianBlur(sd, (0, 0), 3) > 9).astype(np.uint8); q, lab, stt, _ = cv2.connectedComponentsWithStats(m); keep = np.isin(lab, [i for i in range(1, q) if stt[i, 4] > 1500]).astype(np.uint8)
    keep = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37))); M = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 7); M = cv2.resize(M, (w, h))[..., None]
    # the clip's colours brought back to the picture's, measured where nothing moves
    pl = base[y0:y1, x0:x1]; f0 = cv2.resize(fs[0], (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); ring = ((M[..., 0] > .02) & (M[..., 0] < .6)); gain = np.array([np.median(pl[ring][:, i] - f0[ring][:, i]) for i in range(3)], np.float32)
    print(k, n, 'frames, loop', a, b, 'seam', round(float(best[0]), 2), 'gain', gain.round(1), 'moving', round(float((M > .5).mean()), 3))
    hh = round(base.shape[0] * W / base.shape[1] / 2) * 2; crf = '23' if k == 't' else '24'
    p = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{hh}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-g', '24', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-movflags', '+faststart', '-an', f'{OUT}run-{k}.mp4'], stdin=subprocess.PIPE)
    fade = 3
    for i in range(a, b):
        f = fs[i].astype(np.float32); j = i - (b - fade)
        if j >= 0: u = (j + 1) / (fade + 1); f = f * (1 - u) + fs[a - fade + j].astype(np.float32) * u      # the last frames lean into the ones before the first
        f = cv2.resize(f, (w, h), interpolation=cv2.INTER_CUBIC) + gain; o = base.copy(); o[y0:y1, x0:x1] = pl * (1 - M) + f * M
        o = np.clip(cv2.resize(o, (W, hh), interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8); p.stdin.write(o.tobytes())
        if i == a: cv2.imwrite(f'{OUT}run-{k}.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 82])
    p.stdin.close(); p.wait(); print(k, W, hh, os.path.getsize(f'{OUT}run-{k}.mp4') // 1024, 'KB', os.path.getsize(f'{OUT}run-{k}.webp') // 1024, 'KB')
go(sys.argv[1])
