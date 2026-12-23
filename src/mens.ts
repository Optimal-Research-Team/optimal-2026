import data from './mens.json'
import { K } from './stage'
import { tall, calm, pic, cl, ease, toward, $, say, type Slide } from './kit'
import { tube } from './tube'
/** The men's health dashboard's opening screen, with its sample results: leaves behind fluted glass, and a tick for every result. */
type R = [string, string, number]
const ALL = (data as [string, R[]][]).flatMap(([s, r]) => r.map(q => ({ s, n: q[0], v: q[1], k: q[2] }))), IN = ALL.filter(q => q.k === 1).length, OUT = ALL.filter(q => q.k === 2).length
const row = (n: string, v: string, u: string) => `<li><span>${n}</span><b>${v}</b> <small>${u}</small></li>`
export const mens: Slide = {
  id: 'mens', month: 'Coming soon', dark: true, place: { kind: K.Flute, t0: pic('leaf', true), p: [.2, 0, 1, .001] }, hint: 'Slide across the results',
  html: say('Your men’s <span class="nb">health results.</span>', 'A first look at the men’s health dashboard, with sample results.')
    + `<div class="mh"><div class="score" data-w><p class="t">Results in range</p><p class="n"><b>${IN}</b> of ${IN + OUT}</p><div class="bar"><i></i><i></i></div><p class="u">Up from 46 in June</p></div>`
    + `<div class="test" data-w><h3>Testosterone</h3><ul>${row('Total', '22.8', 'nmol/L')}${row('Free', '441', 'pmol/L')}${row('SHBG', '41.8', 'nmol/L')}</ul><canvas></canvas></div>`
    + `<div class="strip" data-w><p class="read"><span></span><b></b></p><div class="ticks">${(data as [string, R[]][]).map(([, r]) => `<span style="flex-grow:${r.length}">${r.map(q => `<i class="k${q[2]}"></i>`).join('')}</span>`).join('')}</div></div></div>`,
  live(c) {
    const tick = [...c.el.querySelectorAll<HTMLElement>('.ticks i')], big = $(c.el, '.score .n b'), bar = [...c.el.querySelectorAll<HTMLElement>('.bar i')], read = $(c.el, '.read span'), val = $(c.el, '.read b'), roll = tube($(c.el, '.test canvas') as unknown as HTMLCanvasElement)
    let t = 0, lit = -1, on = -1, a = 2.4, va = .44, ph = 0, vp = 0, held = false, xs: number[] = [], y0 = 0, y1 = 0
    const mh = $(c.el, '.mh'), lay = () => { if (tall) { const s = $(c.el, '.say'); mh.style.top = `${s.offsetTop + s.offsetHeight + 14}px` } const H = c.H, w = Math.max(128, Math.min(300, c.W / (tall ? 3.4 : 7))); c.place.p = [w / H, ph, 1, 1 / H]; const r = c.el.getBoundingClientRect(); xs = tick.map(e => { const q = e.getBoundingClientRect(); return q.left - r.left + q.width / 2 }); const s = $(c.el, '.strip'), p = $(c.el, '.mh'); y0 = p.offsetTop + s.offsetTop - 12; y1 = y0 + s.offsetHeight + 24 }
    const rest = () => { read.textContent = `${ALL.length} results, by body system`; val.textContent = '' }
    const point = (k: number) => { if (k === on) return; if (on >= 0) tick[on].classList.remove('at'); on = k; if (k < 0) { rest(); return } tick[k].classList.add('at'); read.textContent = ALL[k].n; val.textContent = ALL[k].v }
    const near = (x: number) => { let b = 0; for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[b] - x)) b = i; return b }
    return {
      resize: lay,
      enter() { t = calm ? 9 : 0; lit = -1; on = -1; a = 2.0; va = 2.6; held = false; tick.forEach(e => e.className = e.className.replace(/ ?(on|at)\b/g, '')); rest(); lay() },
      tick(_, dt) {
        t += dt; const k = Math.min(ALL.length, Math.floor(ease((t - .9) / 2.3) * ALL.length + .001))
        if (k !== lit) { let n = 0, o = 0; for (let i = 0; i < k; i++) { tick[i].classList.add('on'); if (ALL[i].k === 1) n++; else if (ALL[i].k === 2) o++ } lit = k; big.textContent = String(n); bar[0].style.transform = `scaleX(${n / (IN + OUT)})`; bar[1].style.transform = `scaleX(${o / (IN + OUT)})`; if (!held && k && k < ALL.length) { read.textContent = ALL[k - 1].n; val.textContent = ALL[k - 1].v } else if (!held && k === ALL.length) rest() }
        if (!held) va = toward(va, .44, dt, 1.6); a += va * dt; roll?.(calm ? 3.5 : a); vp = toward(vp, calm ? 0 : .006, dt, 1.4); ph += vp * dt; c.place.p![1] = ph
      },
      move(x, y) { point(y > y0 && y < y1 && lit === ALL.length ? near(x) : -1) },
      down(x) { held = true; t = Math.max(t, 4); point(near(x)) }, drag(dx, _dy, x) { const o = on; point(near(x)); if (on !== o && ALL[on].k === 2) c.plink(); va = cl(dx * 1.1, -7, 7); vp = cl(dx / c.H * 3, -.25, .25) }, up() { held = false },
    }
  },
}
