import data from './tree.json'
import { tall, m, cl, mix, io, sheet } from './kit'
/** The longevity dashboard's own tree: four rounds of birch, a pin for each of the 39 sample results, and three years of them.
    The rounds are pictures taken from the dashboard; the pins are placed with its own sums, so they can walk from year to year. */
const G = tall ? data.t : data.w, SIDE = tall ? 't' : 'w', rad = (a: number) => a * Math.PI / 180
const INK = ['#2C4E25', '#9C978D', '#C97B2D', '#B3402F']
export const STATE = ['Optimal', 'In range', 'Borderline', 'Out of range']
export const ASPECT = G.box[3] / G.box[2], YEARS = 3
const back = <T,>(a: (T | null)[], y: number) => { for (let i = y; i >= 0; i--) if (a[i] !== null) return a[i] as T; return null }
/** how many of the 39 stand in each state in year y */
export const tally = (y: number) => { const n = [0, 0, 0, 0]; for (const q of data.m) { const s = back(q.s, y); if (s !== null) n[s]++ } return n }
export const states = (y: number) => data.m.map(q => back(q.s, y))
export class Tree {
  g!: CanvasRenderingContext2D; im: HTMLImageElement[]; names = new Image(); x = 0; y = 0; k = 1; heads: { i: number; x: number; y: number; s: number }[] = []
  grow = 0; tilt = 0; year = 0; age = -1; label = 0; hot = -1; private seen = ''
  constructor(private cv: HTMLCanvasElement) { this.im = Array.from({ length: G.n }, (_, i) => { const e = new Image(); e.src = m(`tree/${SIDE}${i}.webp`); return e }); this.names.src = m(`tree/${SIDE}names.webp`) }
  private ok(i: number) { const e = this.im[i]; return e.complete && e.naturalWidth > 0 }
  get here() { let n = 0; for (let i = 0; i < G.n; i++) if (this.ok(i)) n++; return n / G.n }
  /** lay it out: the picture's left, top and width on the page */
  lay(W: number, H: number, x: number, y: number, w: number) { this.g = sheet(this.cv, W, H); this.k = w / G.box[2]; this.x = x - G.box[0] * this.k; this.y = y - G.box[1] * this.k; this.seen = '' }
  private z(r: number) {   // the height of the step a pin stands on; crossing an edge it climbs
    const F = G.FR, w = 1.1 * G.DR / G.Ri; let k = 1; while (k < 4 && r >= F[k + 1]) k++; let z = G.STEP * (5 - k); const s3 = (s: number) => s * s * (3 - 2 * s)
    if (k > 1 && Math.abs(r - F[k]) < w) z += G.STEP * s3((F[k] + w - r) / (2 * w)); else if (k < 4 && Math.abs(r - F[k + 1]) < w) z -= G.STEP * s3((r - F[k + 1] + w) / (2 * w)); return [z, k - 1] as const }
  draw() {
    const { g, k, im } = this, t = cl(this.tilt), key = [this.grow.toFixed(3), t.toFixed(4), this.year.toFixed(3), this.age.toFixed(2), this.label.toFixed(2), this.hot, this.here].join(); if (key === this.seen) return; this.seen = key
    const W = innerWidth, H = innerHeight, R = mix(G.Rf, G.Ri, t), q = 1 - t * (1 - G.Q), cy = mix(G.cyF, G.cyI, t), P = (r: number, a: number, z: number) => { const A = rad(a + 180); return [G.cx + r * R * Math.sin(A), cy - r * R * q * Math.cos(A) - z * t] as const }
    g.clearRect(0, 0, W, H); if (this.grow <= 0) return; g.save(); g.translate(this.x, this.y); g.scale(k, k)
    const f = t * (G.n - 1); let a = Math.floor(f); const u = f - a; while (a > 0 && !this.ok(a)) a--; const put = (e: HTMLImageElement) => g.drawImage(e, G.box[0], G.box[1], G.box[2], G.box[3])
    if (this.grow < 1) {   // a ring at a time, out from the heart
      const v = this.grow * 5, n = Math.min(4, Math.floor(v)), e = 1 - Math.pow(1 - (v - n), 2.4), r = R * mix(G.FR[n], n === 4 ? 1.06 : G.FR[n + 1], e); g.save(); g.beginPath(); g.arc(G.cx, cy, r, 0, 7); g.clip(); if (this.ok(0)) put(im[0]); g.restore()
    } else { if (this.ok(a)) put(im[a]); if (u > .02 && a + 1 < G.n && this.ok(a + 1)) { g.globalAlpha = u; put(im[a + 1]); g.globalAlpha = 1 } }
    const nm = cl((t - .8) * 8) * cl(this.label); if (nm > 0 && this.names.complete && this.names.naturalWidth) { g.globalAlpha = nm; put(this.names); g.globalAlpha = 1 }
    if (!tall && this.label > 0) { g.font = '400 15px "Public Sans", sans-serif'; g.fillStyle = '#4A5945'; g.globalAlpha = cl(this.label) * cl((t - .6) * 2.5); g.textBaseline = 'middle'
      for (const [n, d] of G.sys as [string, number][]) { const s = Math.sin(rad(d + 180)), lo = Math.max(0, -Math.cos(rad(d + 180))), [x, y0] = P(1.09 + lo * .02, d, 0), y = y0 + lo * 26 - Math.max(0, Math.cos(rad(d + 180))) * 20 * t; g.textAlign = s > .25 ? 'left' : s < -.25 ? 'right' : 'center'; if (Math.abs(s) < .25 && Math.cos(rad(d + 180)) < 0) continue; g.shadowColor = '#FFFCF7'; g.shadowBlur = 7; const X = x + s * 6, Y = y - (Math.abs(s) < .25 ? 8 : 0); g.fillText(n, X, Y); g.fillText(n, X, Y) } g.shadowBlur = 0; g.globalAlpha = 1 }
    // the pins
    this.heads = []; if (this.age >= 0) {
      const y0 = Math.floor(cl(this.year, 0, 2)), y1 = Math.min(2, y0 + 1), v = this.year - y0, all: { i: number; x: number; y: number; s: number; e: number; h: number }[] = []
      for (let i = 0; i < 39; i++) { const A = back(G.f[i], y0), B = back(G.f[i], y1); if (A === null || B === null) continue; const lag = cl((v - (i % 7) * .035) / .79), r = mix(A, B, io(lag)), [z, s] = this.z(r), e = cl((this.age - i * .026) / .5); if (e <= 0) continue
        const [x, y] = P(r, G.a[i], z); all.push({ i, x, y, s, e, h: G.PIN * t * (s === 3 ? 1.15 : 1) + Math.sin(cl(v) * Math.PI) * Math.abs(A - B) * 60 }) }
      all.sort((p, o) => p.y - o.y)
      for (const p of all) { const hollow = !!data.m[p.i].h && p.s === 1, r = G.DR * (hollow ? .9 : p.s > 1 ? 1.2 : 1) * (p.i === this.hot ? 1.35 : 1), fall = Math.pow(1 - p.e, 2) * 70, hop = p.e < 1 ? Math.abs(Math.sin(p.e * 9)) * (1 - p.e) * 9 : 0, hy = p.y - p.h - fall - hop
        g.globalAlpha = cl(p.e * 4); g.fillStyle = `rgba(37,37,37,${.2 * t * p.e})`; g.beginPath(); g.ellipse(p.x, p.y, r * .75, r * .75 * q, 0, 0, 7); g.fill()
        if (p.h > 2) { g.strokeStyle = '#4A4842'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y - fall - hop); g.lineTo(p.x, hy + r * .7); g.stroke() }
        g.beginPath(); g.arc(p.x, hy, r, 0, 7); g.fillStyle = hollow ? '#FFFCF7' : INK[p.s]; g.fill(); g.strokeStyle = hollow ? '#8A857D' : '#FFFCF7'; g.lineWidth = hollow ? 1.3 : 1.2; g.stroke(); g.globalAlpha = 1; this.heads.push({ i: p.i, x: this.x + p.x * k, y: this.y + hy * k, s: p.s }) }
      const [x, y] = P(0, 0, 4 * G.STEP), n = this.heads.filter(h => h.s === 0).length, s = tall ? 21 : 27; g.globalAlpha = cl(this.age - .4) * cl((t - .5) * 3); g.fillStyle = '#1F3D1A'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `400 ${s}px Castoro, Georgia, serif`; g.fillText(`${n} of 39`, x, y + s * .3); g.globalAlpha = 1
    }
    g.restore()
  }
  /** the pin under a point, if there is one */
  hit(x: number, y: number, r = 16) { let b = -1, d = r; for (const h of this.heads) { const l = Math.hypot(h.x - x, h.y - y); if (l < d) { d = l; b = h.i } } return b }
  about(i: number) { const h = this.heads.find(q => q.i === i), q = data.m[i]; return h && { ...h, name: q.n, value: q.v } }
}
