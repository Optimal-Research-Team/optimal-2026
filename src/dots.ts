import { sheet, scatter, calm } from './kit'
/** Seven hundred dots, one for each member. They gather into a shape, and scatter from a finger. */
export class Dots {
  g!: CanvasRenderingContext2D; x!: Float32Array; y!: Float32Array; vx!: Float32Array; vy!: Float32Array; hx!: Float32Array; hy!: Float32Array; r = 3; n = 700; mx = -999; my = -999; one = 0; on = false; born = 0
  constructor(private cv: HTMLCanvasElement, private W: number, private H: number, private ink = '#2C4E25', private lone = '#D27818') { this.g = sheet(cv, W, H); for (const k of ['x', 'y', 'vx', 'vy', 'hx', 'hy'] as const) this[k] = new Float32Array(this.n) }
  shape(x: number, y: number, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const { pts, step } = scatter(this.n, w, h, draw); this.r = step * .37
    for (let i = 0; i < this.n; i++) { const p = pts[i % Math.max(1, pts.length)] || [w / 2, h / 2]; this.hx[i] = x + p[0]; this.hy[i] = y + p[1] }
    let b = 1e9; for (let i = 0; i < this.n; i++) { const d = Math.hypot(this.hx[i] - (x + w * .93), this.hy[i] - (y + h * .30)); if (d < b) { b = d; this.one = i } }
  }
  throwIn(cx: number, cy: number) { for (let i = 0; i < this.n; i++) { if (calm) { this.x[i] = this.hx[i]; this.y[i] = this.hy[i]; continue } const a = Math.random() * 6.283, d = Math.random() * Math.max(this.W, this.H) * .7; this.x[i] = cx + Math.cos(a) * d; this.y[i] = cy + Math.sin(a) * d; this.vx[i] = -Math.sin(a) * 6; this.vy[i] = Math.cos(a) * 6 } this.on = true; this.born = 0 }
  /** how much they still move, the fastest of them, in px */
  get stir() { let v = 0; for (let i = 0; i < this.n; i++) v = Math.max(v, Math.abs(this.vx[i]) + Math.abs(this.vy[i])); return v }
  tick(dt: number, on?: CanvasRenderingContext2D) {
    if (!this.on) return; const { W, H, n, r } = this, g = on ?? this.g, k = Math.min(dt * 60, 2); this.born += dt; if (!on) g.clearRect(0, 0, W, H); g.fillStyle = this.ink
    const pull = Math.min(.055, .012 + this.born * .03), R = Math.min(W, H) * .17; g.beginPath()
    for (let i = 0; i < n; i++) {
      const dx = this.x[i] - this.mx, dy = this.y[i] - this.my, d2 = dx * dx + dy * dy
      if (d2 < R * R) { const d = Math.sqrt(d2) + .01, f = (1 - d / R) * 3.4; this.vx[i] += dx / d * f * k; this.vy[i] += dy / d * f * k }
      this.vx[i] += (this.hx[i] - this.x[i]) * pull * k; this.vy[i] += (this.hy[i] - this.y[i]) * pull * k; const f = Math.pow(.80, k); this.vx[i] *= f; this.vy[i] *= f; this.x[i] += this.vx[i] * k; this.y[i] += this.vy[i] * k
      if (i === this.one) continue; const s = on || calm ? 0 : Math.sin(this.hx[i] * .011 - this.hy[i] * .006 - this.born * 1.5) * Math.min(1, this.born * .3), X = this.x[i], Y = this.y[i] + s * r * .9, q = r * (1 + s * .17); g.moveTo(X + q, Y); g.arc(X, Y, q, 0, 6.2832)   // a slow swell runs through them
    }
    g.fill(); const i = this.one; g.fillStyle = this.lone; g.beginPath(); g.arc(this.x[i], this.y[i], r * 1.5, 0, 6.2832); g.fill()
  }
}
