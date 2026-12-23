import { tall, cl, m } from './kit'
/** a flock crossing the sky: dark birds filmed on white, so the white is taken for clear */
export function flock(cv: HTMLCanvasElement) {
  const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.src = m('geese.mp4')
  const w = tall ? 588 : 880, h = Math.round(w * 156 / 880); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true })!; let last = -1
  return { play(from = 0) { try { v.currentTime = from } catch { /* not loaded yet */ } v.play().catch(() => {}) }, stop() { v.pause() }, tick() { if (v.readyState < 2 || v.currentTime === last) return; last = v.currentTime; g.drawImage(v, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const a = cl((238 - d[i + 1]) / 175); d[i] = 52; d[i + 1] = 66; d[i + 2] = 48; d[i + 3] = a * 235 } g.putImageData(im, 0, 0) } }
}
