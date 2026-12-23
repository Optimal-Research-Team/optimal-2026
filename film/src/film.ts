/* The trailer. Same water, same places, same drops as the site: one engine, driven by the film's clock instead of a finger.
   Everything on screen is worked out from t alone, so any frame can be drawn on its own, in any order. */
import { Stage, type Place, type Pic } from '../../src/stage'
import { Beads } from '../../src/beads'

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t
const io = (t: number) => { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }, out = (t: number) => 1 - Math.pow(1 - cl(t), 3), inn = (t: number) => Math.pow(cl(t), 2.4)
const BAR = 2.353, P = BAR / 8, HIT = 2.35                        // the music: a pulse, eight to a bar; the drop lands on the first big hit
const FPS = 30

/** the seven circles of the mark, as they stand in the logo file (874 x 267) */
const MARK = [[51.1, 120.9, 24.6], [73.6, 169.3, 21.1], [75.1, 74.1, 19.6], [122.8, 169.4, 17.2], [122.9, 73.9, 15.6], [149.9, 105.1, 12.6], [149.9, 136.8, 12.6]]

export async function film(cv: HTMLCanvasElement, W: number, H: number, word: HTMLElement) {
  const tall = H > W, k = tall ? 't' : 'w', A = (p: string) => `assets/${p}`
  cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true })
  const pic = (n: string): Pic => ({ url: A(`m/${n}-${k}.webp`) }), seq = (n: string, count: number, ext = 'jpg'): Pic => ({ frames: i => A(`${n}/${i}.${ext}`), count })
  const water = document.createElement('canvas'); water.width = W; water.height = H; const g = water.getContext('2d')!
  await document.fonts.load(`100px Castoro`); g.fillStyle = '#fff'; g.textAlign = 'center'; const face = (s: number) => { g.font = `${s}px Castoro, Georgia, serif`; try { (g as unknown as { letterSpacing: string }).letterSpacing = `${-s * .02}px` } catch { /* fine */ } }
  if (tall) { const s = Math.min(W * .80, H * .36); face(s); g.fillText('20', W / 2, H * .5 - s * .06); g.fillText('26', W / 2, H * .5 + s * .70) } else { const s = Math.min(W * .40, H * .74); face(s); g.fillText('2026', W / 2, H * .5 + s * .30) }

  type Shot = { at: number; pl: Place; x: number; y: number; D?: number; go(l: number): void }
  const run = (pl: Place, n: number, z0 = 1, z1 = 1, rate = 1) => (l: number) => { pl.frame = cl(Math.round(l * FPS * rate), 0, n - 1); pl.zoom = mix(z0, z1, cl(l / 1.7)) }
  const drop: Place = { kind: 6, t0: seq('drop', 92) }, year: Place = { kind: 1, t0: { url: A(`m/drop-${k}-water.jpg`) }, t1: { draw: water }, p: [0, 0, 0, 0], zoom: 1.02 }
  const door: Place = { kind: 0, t0: pic('lounge') }, hills: Place = { kind: 3, t0: pic('hillspale'), t1: pic('hills'), p: [0, 0, 0, 0], cy: 1 }
  const scan: Place = { kind: 2, t0: pic('scan'), t1: pic('scan-mask'), p: [0, 0, 0, 0], cx: tall ? .46 : 1, cy: 1 }, runner: Place = { kind: 6, t0: seq('run', 40), cy: 1 }, dusk: Place = { kind: 6, t0: seq('dusk', 54) }, rise: Place = { kind: 6, t0: seq('rise', 72) }, float: Place = { kind: 1, t0: pic('float'), t1: pic('float-mask'), p: [0, 1, 0, 0] }
  const mini: Place = { kind: 6, t0: seq('mini', 44), contain: true, zoom: tall ? 1.12 : 1.0, at: [.5, .5] }
  const climb: Place = { kind: 4, t0: pic('climb0'), t1: pic('climb1'), p: [0, 0, 0, 0] }, rings: Place = { kind: 6, t0: { ...seq('m/rings', 41, 'webp'), smooth: true }, frame: 1, contain: true, zoom: tall ? 1.02 : .92, at: [.5, .5] }
  const pile: Place = { kind: 8, t0: pic('plaster'), t1: { url: A('m/drops.webp') }, p: [0, 0, 0, 0] }
  const b = (bar: number, pulse = 0) => HIT + bar * BAR + pulse * P
  const S: Shot[] = [
    { at: -9, pl: drop, x: 0, y: 0, go: run(drop, 92) },
    { at: HIT, pl: year, x: .507, y: tall ? .512 : .52, D: .85, go: l => { year.p![0] = io((l - .12) / 1.0); year.zoom = mix(1.10, 1.0, out(l / 3)) } },
    { at: b(1), pl: door, x: .5, y: .60, go: l => { door.zoom = mix(1.0, 1.17, io(cl(l / 1.9) * .5 + .1) * 1.6) } },
    { at: b(1, 4), pl: hills, x: .30, y: .72, go: l => { hills.p![0] = io((l - .10) / 1.05); hills.zoom = mix(1.12, 1.0, out(l / 1.9)) } },
    { at: b(2), pl: scan, x: tall ? .3 : .75, y: .60, go: l => { scan.zoom = mix(1.12, 1.0, out(l / 2)) } },
    { at: b(2, 4), pl: dusk, x: tall ? .62 : .76, y: .55, go: run(dusk, 54, 1.16, 1.02) },
    { at: b(3), pl: mini, x: .5, y: .5, go: l => { mini.frame = cl(Math.round(l * FPS), 0, 43) } },
    { at: b(3, 4), pl: rise, x: .5, y: .82, go: run(rise, 72, 1.08, 1.0, 1.3) },
    { at: b(4), pl: climb, x: tall ? .5 : .75, y: .75, D: .5, go: l => { climb.p![0] = out(l / .8) * .96; climb.p![1] = cl(1 - l) } },
    { at: b(4, 2), pl: runner, x: tall ? .55 : .68, y: .72, D: .5, go: run(runner, 40, 1.05, 1.0) },
    { at: b(4, 4), pl: rings, x: .5, y: .5, D: .5, go: l => { rings.frame = mix(2, 40, io(l / 1.05)) } },
    { at: b(4, 6), pl: float, x: tall ? .47 : .76, y: tall ? .68 : .40, D: .5, go: l => { float.zoom = mix(1.10, 1.0, out(l / 1.4)) } },
    { at: b(5), pl: pile, x: .5, y: .5, D: .6, go: () => {} },
  ]

  const stage = new Stage(cv, drop); Object.assign(stage, { wide: true })
  stage.size = () => {}; stage.w = W; stage.h = H; cv.width = W; cv.height = H; stage.gl.viewport(0, 0, W, H)
  await Promise.all(S.map(s => stage.load(s.pl)))
  for (let i = 0; i < 600; i++) { if (S.every(s => !s.pl.t0?.frames || stage.film(s.pl).here >= 1)) break; await new Promise(r => setTimeout(r, 50)) }

  // the drops: let the site's own physics run once, ahead of time, and keep where everything was on each frame
  const START = b(5) - .25, GATHER = b(5, 4.6), SHUT = b(6), LOCK = SHUT + .62, N = 18, SPEED = 1.7
  const m = W * .03, beads = new Beads(N, { l: m, r: W - m, t: H * (tall ? .40 : .30), b: H * (tall ? .93 : .95) }, tall ? .72 : .78), path: Float32Array[] = []
  for (let f = 0; f <= Math.ceil((GATHER + .3 - START) * FPS); f++) { path.push(beads.pack(new Float32Array(80), H).slice()); for (let q = 0; q < 4; q++) beads.tick(SPEED / FPS / 4) }
  const last = path[Math.round((GATHER - START) * FPS)]
  // the mark first stands large in the middle, then settles into the logo beside the word
  const mk = Math.min(W, H) * (tall ? .62 : .60) / 135, big = MARK.map(([x, y, r]) => [(W / 2 + (x - 94.5) * mk) / H, (H / 2 + (y - 121.5) * mk) / H, r * mk / H])
  const lw = Math.min(W * .66, 980), s = lw / 874, X = (W - lw) / 2, Y = H / 2 - 121.5 * s, small = MARK.map(([x, y, r]) => [(X + x * s) / H, (Y + y * s) / H, r * s / H])
  word.style.cssText += `;left:${X}px;top:${Y}px;width:${lw}px;clip-path:inset(0 0 0 ${190 / 874 * 100}%)`
  // which drops make which circle: every circle takes its nearest, then the rest flow into whichever is closest
  const home = new Int8Array(N).fill(-1), lead = new Int8Array(7).fill(-1)
  for (let c = 0; c < 7; c++) { let best = -1, d = 1e9; for (let i = 0; i < N; i++) if (home[i] < 0) { const e = Math.hypot(last[i * 4] - big[c][0], last[i * 4 + 1] - big[c][1]) - last[i * 4 + 2] * .5; if (e < d) { d = e; best = i } } home[best] = c; lead[c] = best }
  for (let i = 0; i < N; i++) if (home[i] < 0) { let d = 1e9; big.forEach((c, j) => { const e = Math.hypot(last[i * 4] - c[0], last[i * 4 + 1] - c[1]); if (e < d) { d = e; home[i] = j } }) }

  const falls: [number, number, number, number][] = S.slice(1).map(q => [q.x * W / H, q.y, q.at, 1.6]); for (let i = 0; i < 3; i++) falls.push([[.30, .72, .45][i] * W / H, [.32, .60, .75][i], HIT + .75 + i * .42, .8])
  const D8 = (stage as unknown as { drops: Float32Array }).drops

  return (t: number) => {
    let c = 0; while (c < S.length - 1 && t >= S[c + 1].at) c++
    const q = S[c], D = q.D ?? .66, l = t - q.at, open = c > 0 && l < D
    if (open) S[c - 1].go(c === 1 ? t : t - S[c - 1].at); q.go(c === 0 ? t : l)
    stage.b = q.pl; stage.a = open ? S[c - 1].pl : q.pl; stage.c = [q.x * W, q.y * H]
    const R = Math.hypot(Math.max(q.x, 1 - q.x) * W, Math.max(q.y, 1 - q.y) * H) / H + .12; stage.r = open ? Math.pow(l / D, 1.25) * R : -1
    const now = falls.filter(d => d[2] <= t).sort((a, b) => a[2] - b[2]).slice(-8); D8.fill(0); now.forEach((d, i) => D8.set(d, i * 4))
    if (t >= START) {
      const f = (t - START) * FPS, i0 = Math.min(path.length - 1, Math.floor(f)), i1 = Math.min(path.length - 1, i0 + 1), u = f - Math.floor(f), B = stage.beads; B.fill(0)
      const lock = io((t - LOCK) / .95)
      for (let i = 0; i < N; i++) {
        const o = i * 4, h = home[i], isLead = lead[h] === i, px = mix(path[i0][o], path[i1][o], u), py = mix(path[i0][o + 1], path[i1][o + 1], u), pr = mix(path[i0][o + 2], path[i1][o + 2], u)
        const far = Math.max(0, .34 - py) * 3, lag = isLead ? 0 : .05 * ((i * .618) % 1), a = inn((t - GATHER - lag) / ((SHUT - GATHER) * (isLead ? 1 : .80 - .3 * cl(far)) - lag)), cx = mix(big[h][0], small[h][0], lock), cy = mix(big[h][1], small[h][1], lock), cr = mix(big[h][2], small[h][2], lock)
        const turn = Math.sin(a * Math.PI) * .10 * (i % 2 ? 1 : -1), dx = cx - px, dy = cy - py, over = isLead && t > SHUT ? 1 + .16 * Math.exp(-(t - SHUT) * 7) * Math.sin((t - SHUT) * 17) : 1
        B.set([px + dx * a - dy * turn, py + dy * a + dx * turn, isLead ? mix(pr, cr, a) * over : pr * Math.pow(1 - a, .8), i], o)
      }
      pile.p = [cl((t - (SHUT - .42)) / .5), io((t - SHUT - .25) / .7), io((t - SHUT + .10) / .8), 0]
      word.style.opacity = String(cl((t - LOCK - .74) / .5)); word.style.transform = `translateX(${(1 - out((t - LOCK - .74) / .8)) * lw * .012}px)`
    } else { stage.beads.fill(0); word.style.opacity = '0' }
    stage.render(t)
  }
}
Object.assign(window, { film })
