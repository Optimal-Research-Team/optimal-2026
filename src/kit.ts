import type { Stage, Place, Pic } from './stage'
import kept from './webp.json'
export const tall = innerWidth / innerHeight < .82
/** a phone held sideways: wide, but hardly any height */
export const low = !tall && innerHeight < 500
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const base = import.meta.env.BASE_URL
export const m = (p: string) => `${base}m/${p}`
const light = document.documentElement.dataset.avif === '1', KEPT = new Set(kept)      // boot.ts asks the browser first
/** a picture by name: the lighter copy where the browser can read it */
export const art = (n: string) => m(n + (light && !KEPT.has(n) ? '.avif' : '.webp'))
/** the tall or the wide cut of a picture, and of its film */
export const pic = (n: string, video = false): Pic => { const k = `${n}-${tall ? 't' : 'w'}`; return { url: art(k), video: video ? m(`${k}.mp4`) : undefined } }
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => 1 - Math.pow(1 - cl(t), 3)
export const io = (t: number) => { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
export const toward = (v: number, to: number, dt: number, rate: number) => v + (to - v) * (1 - Math.exp(-dt * rate))
export const $ = <T extends Element = HTMLElement>(r: ParentNode, s: string) => r.querySelector(s) as T

export const link = (href: string, t: string) => `<a class="link" href="${href}" target="_blank" rel="noopener">${t}</a>`
export const say = (h: string, p = '', cls = '') => `<div class="say ${cls}"><h2 data-w>${h}</h2>${p ? `<p data-w>${p}</p>` : ''}</div>`
export interface Ctx { stage: Stage | null; el: HTMLElement; place: Place; W: number; H: number; next(x?: number, y?: number): void; to(id: string, x: number, y: number): void; plink(k?: number): void; /** the hint has done its job */ hush(): void }
export interface Live {
  enter?(): void; leave?(): void; tick?(t: number, dt: number): void
  down?(x: number, y: number): void; drag?(dx: number, dy: number, x: number, y: number): void; up?(): void
  move?(x: number, y: number): void; tap?(x: number, y: number): boolean; resize?(): void; /** a letter or number was pressed while nothing had the cursor */ letter?(): void
}
export interface Slide { id: string; month: string; dark?: boolean; nav?: string; top?: string; lens?: boolean; hint?: string; place: Place; html: string; live?(c: Ctx): Live }

/** 2-D canvas that fills its slide, sharp but never huge */
export function sheet(cv: HTMLCanvasElement, w: number, h: number) { const d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); return g }

/** a small picture of where the finger has been; the shader reads it to clear fog or bring colour back */
export function rubber(W: number, H: number) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = Math.round(128 * H / W); const g = cv.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height)
  const s = cv.width / W
  return {
    cv, dab(x: number, y: number, r: number, a = .55) { const gr = g.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.55, `rgba(255,255,255,${a * .8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fill() },
    line(x0: number, y0: number, x1: number, y1: number, r: number, a?: number) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * .28))); for (let i = 1; i <= n; i++) this.dab(mix(x0, x1, i / n), mix(y0, y1, i / n), r, a) },
    spread(k: number) { g.globalAlpha = k; g.globalCompositeOperation = 'lighten'; g.drawImage(cv, -1.2, -1.0, cv.width + 2.4, cv.height + 2.4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1 },
    clear() { g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height) },
    amount() { const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0, c = 0; for (let i = 0; i < d.length; i += 64) { n++; if (d[i] > 120) c++ } return c / n },
  }
}

/** points spread evenly inside a drawn shape */
export function scatter(n: number, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w); cv.height = Math.round(h); const g = cv.getContext('2d', { willReadFrequently: true })!; draw(g)
  const d = g.getImageData(0, 0, cv.width, cv.height).data; const inside = (x: number, y: number) => d[(Math.floor(y) * cv.width + Math.floor(x)) * 4 + 3] > 140
  let lo = 2, hi = 40, best: [number, number][] = [], step = 8
  for (let k = 0; k < 14; k++) { const s = (lo + hi) / 2, pts: [number, number][] = []; for (let r = 0, y = s / 2; y < h; y += s * .866, r++) for (let x = r % 2 ? s : s / 2; x < w; x += s) if (inside(Math.min(x, w - 1), Math.min(y, h - 1))) pts.push([x, y]); if (pts.length >= n) { best = pts; step = s; lo = s } else hi = s }
  while (best.length > n) best.splice(Math.floor(Math.random() * best.length), 1)
  return { pts: best, step }
}
