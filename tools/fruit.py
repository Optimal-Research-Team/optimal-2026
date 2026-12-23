"""The four things on the IV card, lifted clean off the paper they were photographed on: python3 tools/fruit.py <folder with thumb-*-900.webp> -> public/m/iv-*.webp. The page gives them their shadow."""
import os, sys, subprocess, tempfile, numpy as np, cv2
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D = tempfile.mkdtemp(); X = D + '/cutout'; subprocess.run(['xcrun', 'swiftc', '-O', H + '/cutout.swift', '-o', X], check=True, stderr=subprocess.DEVNULL)
for n in ('myers', 'vitamin-c', 'glutathione', 'nad'):
    a = np.asarray(Image.open(f'{sys.argv[1]}/thumb-{n}-900.webp').convert('RGBA')).astype(np.float32); al = a[..., 3]; full = (al > 250).astype(np.uint8); edge = (full > 0) & (cv2.erode(full, np.ones((25, 25))) == 0); paper = np.median(a[edge][:, :3], 0)
    if n == 'nad':                                   # a white stem on blue paper: whatever is less blue than green is the plant
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.clip((np.maximum(g, r) * 1.0 - b - 1) / 14, 0, 1) * (al > 250); m = cv2.GaussianBlur(m, (0, 0), .7)
        k, lab, st, _ = cv2.connectedComponentsWithStats((m > .4).astype(np.uint8)); keep = np.isin(lab, [i for i in range(1, k) if st[i, 4] > 160]); m *= cv2.dilate(keep.astype(np.uint8), np.ones((5, 5)))
    else:
        k = np.clip((cv2.GaussianBlur((al > 235).astype(np.float32), (0, 0), 6)[..., None] - .6) / .4, 0, 1); Image.fromarray((a[..., :3] * k + paper * (1 - k)).astype(np.uint8)).save(D + '/a.png'); subprocess.run([X, D + '/a.png', D + '/m.png'], check=True, stdout=subprocess.DEVNULL)
        m = np.asarray(Image.open(D + '/m.png').convert('L')).astype(np.float32) / 255; m = np.clip((cv2.GaussianBlur(m, (0, 0), 1.1) - .42) / .5, 0, 1)
    c = a[..., :3].copy(); inside = (m > .97).astype(np.uint8); fill = cv2.inpaint(c.astype(np.uint8), ((m > .0) & (inside == 0)).astype(np.uint8), 4, cv2.INPAINT_TELEA) if n != 'nad' else c   # the rim takes the fruit's own colour, not the paper's
    im = Image.fromarray(np.dstack([fill, m * 255]).clip(0, 255).astype(np.uint8), 'RGBA').resize((480, 480), Image.LANCZOS); im.save(f'{H}/../public/m/iv-{n}.webp', quality=84, method=6, alpha_quality=92)
