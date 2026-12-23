"""The clinic film's outermost pixels, smoothed: the page and the trailer both carry them on to the edge of the screen."""
import cv2, numpy as np
def rim(a, m=28):          # the page carries the film's outermost pixels on to the edge of the screen, where any grain in them would draw streaks
    b = a.astype(np.float32); n = a.shape[0]; f = 1 - np.clip((np.arange(m) - 12) / (m - 12), 0, 1)[:, None, None]
    for s in (slice(0, m), slice(n - m, n)):
        r = b[s]; g = np.repeat(cv2.GaussianBlur(r.mean(0, keepdims=True), (0, 0), 60, borderType=cv2.BORDER_REPLICATE), m, 0); k = f if s.start == 0 else f[::-1]; b[s] = r * (1 - k) + g * k
    return b
def soft(a): b = rim(a); return np.clip(rim(b.transpose(1, 0, 2)).transpose(1, 0, 2) + .5, 0, 255).astype(np.uint8)
