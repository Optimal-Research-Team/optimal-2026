"""The site's own water sound, written out as a file: a short note that bends up as the bubble closes.
Laid under the music where the first drop lands, and very lightly where each place opens."""
import numpy as np, subprocess, sys, wave, os
FF = os.path.expanduser('~/.local/bin/ffmpeg'); R = 48000
def plink(f, n=.5):
    t = np.arange(int(R * n)) / R; hz = f * (1 + .9 * np.clip(t / .09, 0, 1) ** 1.5); return np.sin(2 * np.pi * np.cumsum(hz) / R) * np.exp(-t * 15) * np.clip(t / .004, 0, 1)
def mix(path):
    a = np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', path, '-ac', '2', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy(); bar = 2.353; hit = 2.35
    for at, f, g in [(hit - .03, 430, .20), (hit + .11, 700, .10)] + [(hit + b * bar, 520 + 60 * (i % 4), .035) for i, b in enumerate((1, 1.5, 2, 2.5, 3, 3.5, 4, 4.375, 4.75, 5))]:
        s = plink(f) * g; i = int(at * R); a[i:i + len(s)] += s[:, None]
    p = np.abs(a).max(); a *= min(1, .87 / p); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((a * 32767).astype('<i2').tobytes()); w.close(); print(path[-24:], 'peak was', round(float(p), 2))
if __name__ == '__main__': [mix(p) for p in sys.argv[1:]]
