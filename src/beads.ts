import { cl, mix } from './kit'
/** Round bodies that fall, stack, roll and can be thrown. Positions are in px; the shader draws each as a drop of water. */
export class Beads {
  x: Float32Array; y: Float32Array; r: Float32Array; ox: Float32Array; oy: Float32Array; born: Float32Array; swell: Float32Array
  t = 0; held = -1; hx = 0; hy = 0; gx = 0; gy = 1
  /** water finds its level: a drop left standing above the top of the box, over the words, rolls off towards the middle */
  level = false
  constructor(public n: number, public box: { l: number; r: number; t: number; b: number }, fill: number) {
    const F = () => new Float32Array(n); this.x = F(); this.y = F(); this.r = F(); this.ox = F(); this.oy = F(); this.born = F(); this.swell = F()
    const area = (box.r - box.l) * (box.b - box.t) * fill, k = Array.from({ length: n }, (_, i) => .78 + .52 * ((i * .618 + .3) % 1)), s = Math.sqrt(area / Math.PI / k.reduce((a, b) => a + b * b, 0)), most = (box.r - box.l) * .19
    k.forEach((v, i) => { this.r[i] = Math.min(v * s, most) }); this.rain()
  }
  rain() { this.t = 0; const { l, r } = this.box; for (let i = 0; i < this.n; i++) { const u = (i * .618 + .12) % 1; this.x[i] = this.ox[i] = mix(l + this.r[i], r - this.r[i], u); this.y[i] = this.oy[i] = -this.r[i] * 1.4; this.born[i] = .25 + i * .085; this.swell[i] = 1 } }
  /** everything in place at once, for people who asked for less motion */
  settle() { for (let i = 0; i < 420; i++) this.tick(1 / 60) }
  hit(x: number, y: number, near = 1) { let b = -1, d = near; for (let i = 0; i < this.n; i++) { const e = Math.hypot(x - this.x[i], y - this.y[i]) / this.r[i]; if (e < d) { d = e; b = i } } return b }
  tick(dt: number) {
    this.t += dt; const { l, r, b } = this.box, n = this.n, x = this.x, y = this.y, ox = this.ox, oy = this.oy, R = this.r, sub = 2, h = Math.min(dt, .034) / sub, G = (b - this.box.t) * 3.4
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < n; i++) {
        if (this.t < this.born[i]) continue
        let vx = (x[i] - ox[i]) * .9965, vy = (y[i] - oy[i]) * .9965; const sp = Math.hypot(vx, vy); if (sp < .012) { vx *= .6; vy *= .6 } const cap = R[i] * .55; if (sp > cap) { vx *= cap / sp; vy *= cap / sp }
        ox[i] = x[i]; oy[i] = y[i]
        if (i === this.held) { x[i] += (this.hx - x[i]) * .34; y[i] += (this.hy - y[i]) * .34 } else { const high = this.level && this.t > this.born[i] + 1.2 && y[i] - R[i] < this.box.t ? (x[i] < (l + r) / 2 ? 1.3 : -1.3) : 0; x[i] += vx + (this.gx + high) * G * h * h; y[i] += vy + this.gy * G * h * h }
      }
      for (let k = 0; k < 7; k++) {
        for (let i = 0; i < n; i++) { if (this.t < this.born[i]) continue
          for (let j = i + 1; j < n; j++) { if (this.t < this.born[j]) continue; const dx = x[j] - x[i], dy = y[j] - y[i], m = (R[i] * this.swell[i] + R[j] * this.swell[j]) * 1.012, d2 = dx * dx + dy * dy; if (d2 >= m * m || d2 < 1e-6) continue; const d = Math.sqrt(d2), p = (m - d) / d * .46, a = R[j] * R[j] / (R[i] * R[i] + R[j] * R[j]), wi = i === this.held ? 0 : j === this.held ? 1 : a, wj = 1 - wi; x[i] -= dx * p * wi * 1.0; y[i] -= dy * p * wi; x[j] += dx * p * wj; y[j] += dy * p * wj }
          const q = R[i]; if (x[i] < l + q) x[i] = l + q; if (x[i] > r - q) x[i] = r - q; if (y[i] > b - q) { y[i] = b - q; ox[i] += (x[i] - ox[i]) * .02 } }
      }
    }
  }
  /** what the shader wants: centre and radius in screen heights, and which picture is inside */
  pack(out: Float32Array, H: number) { out.fill(0); for (let i = 0; i < this.n; i++) { const a = cl((this.t - this.born[i]) * 6); out.set([this.x[i] / H, this.y[i] / H, this.r[i] / H * this.swell[i] * a, i], i * 4) } return out }
}
