import { Stage, K, type Place } from './stage'
import { slides } from './places'
import { tall, calm, $, cl, type Ctx, type Live } from './kit'
import { sound, plink } from './sound'
import { inside } from './inside'

const root = document.documentElement, main = $(document, '#story'), cv = $(document, '#water') as unknown as HTMLCanvasElement, flat = $(document, '#flat')
const start = cl(slides.findIndex(s => s.id === location.hash.slice(1)), 0, slides.length - 1)
let stage: Stage | null = null; try { stage = new Stage(cv, slides[start].place) } catch { root.classList.add('flat') }
let W = innerWidth, H = innerHeight, i = start, moving: null | { t: number; D: number; R: number; to: number; done(): void } = null

// ---- build the pages ----
const els = slides.map((s, n) => { const e = document.createElement('section'); e.className = `s s-${s.id}${s.dark ? ' dark' : ''}`; e.innerHTML = s.html; e.inert = true; e.setAttribute('aria-roledescription', 'page'); e.setAttribute('aria-label', `${n + 1} of ${slides.length}${s.month ? ', ' + s.month : ''}`); main.append(e); return e })
// each word of a heading comes in by itself, as the ring reaches it
els.forEach(e => e.querySelectorAll('h1[data-w],h2[data-w]').forEach(h => {
  if (h.querySelector('sub,.br')) return; h.removeAttribute('data-w'); const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), all: Text[] = []; while (w.nextNode()) all.push(w.currentNode as Text); let k = 0
  for (const t of all) t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map(s => { if (!s.trim()) return s; const b = document.createElement('span'); b.className = 'wd'; b.dataset.w = String(k++); b.textContent = s; return b }))
}))
const live: (Live | undefined)[] = []
const ctx = (n: number): Ctx => ({ stage, el: els[n], place: slides[n].place, get W() { return W }, get H() { return H }, next: (x?: number, y?: number) => go(n + 1, x, y), to: (id, x, y) => { const k = slides.findIndex(s => s.id === id); if (k >= 0) { ret = n; go(k, x, y) } }, plink, hush: () => { if (i === n && ret < 0) hint.classList.remove('in') } })
let ret = -1   // where to go back to after stepping into a drop
const wake = (n: number) => live[n] ??= slides[n].live?.(ctx(n)) ?? {}

// ---- the lane lines, the month, the buttons ----
const lanes = $(document, '#lanes'); lanes.innerHTML = slides.map(() => '<i></i>').join(''); const lane = [...lanes.children] as HTMLElement[]
const month = $(document, '#month'), hint = $(document, '#hint'), back = $(document, '#back') as HTMLButtonElement, fwd = $(document, '#fwd') as HTMLButtonElement, snd = $(document, '#sound') as HTMLButtonElement, live_ = $(document, '#live')
let shown = ''; const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
function chrome(n: number) {
  const s = slides[n]; root.classList.remove('roof', 'night'); root.classList.toggle('first', n === 0); root.dataset.at = s.id; root.classList.toggle('ink-light', s.top ? s.top === 'light' : !!s.dark); root.classList.toggle('nav-light', s.nav ? s.nav === 'light' : !!s.dark); lane.forEach((l, k) => l.className = k < n ? 'past' : k === n ? 'now' : '')
  if (s.month !== shown) { shown = s.month; const o = month.lastElementChild; if (o) { o.className = 'up'; setTimeout(() => o.remove(), 500) } const b = document.createElement('span'); b.textContent = s.month; b.className = 'down'; month.append(b); requestAnimationFrame(() => requestAnimationFrame(() => b.className = '')) }
  hint.classList.remove('in'); setTimeout(() => { if (i === n) { const h = ret >= 0 && n !== ret ? 'Tap to go back to the drops' : !stage && s.id === 'drops' ? '' : s.hint || ''; hint.textContent = fine ? h.replace(/Tap/g, 'Click').replace('a finger', 'your cursor') : h; hint.classList.toggle('in', !!h) } }, 700)
  back.disabled = n === 0; fwd.disabled = n === slides.length - 1; $(document, '#logo').classList.toggle('hide', n === slides.length - 1)
}
/** words arrive as the ring reaches them */
function wave(el: HTMLElement, x: number, y: number, R: number, D: number) {
  el.querySelectorAll<HTMLElement>('[data-w]').forEach(w => { const r = w.getBoundingClientRect(), d = Math.hypot(cl(x, r.left, r.right) - x, cl(y, r.top, r.bottom) - y); w.style.transitionDelay = calm ? '0ms' : `${Math.round(Math.pow(cl(d / R), .8) * D * 1000 + 90 + (+w.dataset.w! || 0) * 55)}ms` })
}
// without WebGL each place is one still picture: the finished one where there are two
const image = (p: Place) => ((p.kind === K.Reveal || p.kind === K.Liquid) && p.t1?.url) || p.t0?.url || p.t0?.frames?.(p.contain ? 0 : p.t0.count! - 1) || ''
const still = (p: Place) => { flat.style.backgroundImage = `url("${image(p)}")`; flat.style.backgroundSize = p.contain ? 'contain' : 'cover'; flat.style.backgroundPosition = p.contain ? '50% 78%' : '50% 50%'; flat.style.transform = p.kind === K.Fog ? 'scale(1.55)' : '' }
const keep = (n: number) => [n - 2, n - 1, n, n + 1, n + 2].map(k => slides[k]?.place).filter(Boolean) as Place[]
function ahead(n: number) { for (const k of [n + 1, n + 2]) if (slides[k]) { stage?.load(slides[k].place); if (k === n + 1) wake(k) } stage?.prune(keep(n)) }

/** `i` is always the page really on screen; `bound` is the one still on its way, so tapping again while it loads cannot stack two pages */
let bound = -1
const halt = () => { if (bound >= 0) lane[bound].classList.remove('wait'); bound = -1 }
async function go(n: number, x = W * .5, y = H * .5) {
  if (n < 0 || n >= slides.length || n === bound) return
  if (moving) moving.done()
  halt(); if (n === i) return
  const s = slides[n], e = els[n]; bound = n; wake(n)
  if (stage?.ok) { const slow = setTimeout(() => { if (bound === n) lane[n].classList.add('wait') }, 350); await Promise.race([stage.load(s.place), new Promise(r => setTimeout(r, 7000))]); clearTimeout(slow); if (bound !== n) return }
  halt(); const from = i, o = els[from]; i = n
  history.replaceState(null, '', n ? '#' + s.id : location.pathname + location.search)
  const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), D = calm ? .01 : cl(.62 + R / 1500, .8, 1.35)
  o.inert = true; o.classList.remove('here'); o.classList.add('left'); o.querySelectorAll<HTMLElement>('[data-w]').forEach(w => w.style.transitionDelay = '0ms')
  e.classList.remove('left'); e.classList.add('near'); void e.offsetWidth; wave(e, x, y, R, D); chrome(n); e.classList.add('here'); e.inert = false
  live[n]!.enter?.(); stage?.play(s.place, true)
  const done = () => { moving = null; if (stage) { stage.a = stage.b = slides[n].place; stage.r = -1; stage.play(slides[from].place, false) } live[from]?.leave?.(); setTimeout(() => { if (i !== from) o.classList.remove('left', 'near') }, 60); ahead(n); sharpen() }
  live_.textContent = ''; setTimeout(() => { if (i === n) live_.textContent = (s.month ? s.month + '. ' : '') + [...e.querySelectorAll('h1,h2,.say p')].map(q => q.textContent).join('. ') }, 250)
  if (stage?.ok) { stage.b = s.place; stage.c = [x, y]; stage.drop(x, y, 1.6); moving = { t: 0, D, R: R / H + .12, to: n, done } } else { still(s.place); done() }
}

// ---- the clock ----
let last = 0
/** A phone's browser paints flat bars above and below the page. They take the colour of the picture's own edges, so the sky goes all the way up and the ground all the way down. */
let dyed = 0, look = 0, wore = ''; const ground = $(document, '#ground'), theme = $(document, 'meta[name=theme-color]') as unknown as HTMLMetaElement, worn: number[][] = [[], []]
function dye(ms: number) {
  if (!stage?.ok) return; const e = stage.edges(), id = slides[i].id, c = root.classList, over = (a: number[], b: number[], k: number) => a.map((v, n) => v + (b[n] - v) * k)
  if (id === 'door') { if (!c.contains('roof')) e[0] = e[1] = [234, 230, 219]; else if (els[i].classList.contains('in')) e[0] = over(e[0], [20, 36, 17], .8) }
  if (id === 'thanks') e[1] = over(e[1], [3, 42, 25], .66)
  const near = id === wore ? 9 : 2; if (id !== wore) look = ms + 800; wore = id   // Safari looks again only when something along the edge changes size, so it is nudged once the shade has settled
  e.forEach((v, n) => { if (v.every((q, j) => Math.abs(q - worn[n][j]) < near)) return; look ||= ms + 60; worn[n] = v; const s = `rgb(${v.map(Math.round).join()})`; if (n) ground.style.backgroundColor = s; else { theme.content = s; document.body.style.backgroundColor = s } })
}
let slow = 0, warm = 0, mean = .016, before = 0, tries = 0, fixed = false, ups = 0
const clarity = (q: number) => { if (stage) { stage.q = q; stage.size(); slow = 0; warm = 1.2 } }
/** A phone or laptop that cannot keep up draws fewer pixels, rather than fewer frames. A phone in Low Power Mode is held at 30 frames a second whatever it draws: when two cuts have bought nothing, the sharp picture comes back for good. */
function pace(raw: number) {
  if (!stage || fixed || raw > .2 || (warm += raw) < 2.5) { mean = Math.min(raw, .2); return } mean += (raw - mean) * .04; slow += ((raw > .024 ? 1 : 0) - slow) * .03
  if (before && warm > 4.3) { if (mean > before * .88) { if (++tries > 1) { fixed = true; clarity(1); return } } else tries = 0; before = 0 }
  if (!before && slow > .55 && stage.q > .5) { before = mean; clarity(stage.q * .8) }
}
/** and a slow moment, such as the first pictures arriving, is not held against it: twice, on a new page, it may try to be sharper again */
function sharpen() { if (stage && stage.q < 1 && !before && slow < .04 && warm > 5 && ups < 2) { ups++; clarity(Math.min(1, stage.q / .8)) } }
/** the water lens: carried by the cursor, or by a finger where a page asks for it */
const lens = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0, vx: 0, vy: 0 }
function carry(dt: number) {
  if (!stage) return; const l = lens, s = slides[i], ok = fine ? !['start', 'members', 'messages', 'inbody', 'door', 'guides', 'mini', 'drops', 'dash', 'mens', 'wish', 'thanks'].includes(s.id) : !!s.lens && !!p?.far
  l.on += ((ok && l.to && !moving ? 1 : 0) - l.on) * (1 - Math.exp(-dt * 7)); const k = 1 - Math.exp(-dt * (fine ? 9 : 16)), ox = l.x, oy = l.y; l.x += (l.tx - l.x) * k; l.y += (l.ty - l.y) * k
  const f = 1 - Math.exp(-dt * 12); l.vx += ((l.x - ox) / Math.max(dt, .004) - l.vx) * f; l.vy += ((l.y - oy) / Math.max(dt, .004) - l.vy) * f; const v = Math.hypot(l.vx, l.vy)
  stage.lens = [l.x, l.y, fine ? Math.min(W, H) * .085 : W * .23, l.on < .004 ? 0 : l.on]; stage.lv = v > 1 ? [l.vx / v, l.vy / v, Math.min(.38, v / 4200)] : [1, 0, 0]
}
function aim(x: number, y: number, on: boolean) { if (!lens.to || lens.on < .02) { lens.x = x; lens.y = y } lens.tx = x; lens.ty = y; lens.to = on ? 1 : 0 }
function frame(ms: number) {
  requestAnimationFrame(frame); const t = ms / 1000, raw = t - last || .016, dt = Math.min(.05, raw); last = t; if (document.hidden || inside.full) return; pace(raw)   // one 3-D scene at a time
  if (moving && stage) { moving.t += dt; const k = cl(moving.t / moving.D); stage.r = Math.pow(k, 1.25) * moving.R; if (k >= 1) { moving.done(); dyed = 0 } }
  live[i]?.tick?.(t, dt); carry(dt); stage?.render(t); if (!fine && !moving) { if (ms - dyed > 500) { dyed = ms; dye(ms) } if (look && ms > look) { look = 0; ground.style.height = ground.style.height === '40%' ? '41%' : '40%' } }
}

// ---- tap goes on, drag plays ----
let p: null | { x: number; y: number; lx: number; ly: number; t: number; far: boolean; held: boolean; id: number; wrote: boolean } = null
const button = (e: Event) => (e.target as Element).closest?.('a,button,textarea,input')
main.addEventListener('pointerdown', e => { if (button(e) || !e.isPrimary || e.button) return; p = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), far: false, held: false, id: e.pointerId, wrote: !!field(document.activeElement) }; try { main.setPointerCapture(e.pointerId) } catch { /* fine */ } })
main.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') aim(e.clientX, e.clientY, !button(e))
  if (!p) { if (e.pointerType === 'mouse') live[i]?.move?.(e.clientX, e.clientY); return }
  if (e.pointerId !== p.id) return; const dx = e.clientX - p.lx, dy = e.clientY - p.ly
  if (p.held && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) p.held = false
  if (!p.far && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) { p.far = true; root.classList.add('drag'); hint.classList.remove('in'); live[i]?.down?.(p.x, p.y) }
  if (p.far) { if (!fine) aim(e.clientX, e.clientY - W * .30, true); live[i]?.drag?.(dx, dy, e.clientX, e.clientY); p.lx = e.clientX; p.ly = e.clientY }
})
// holding still counts as playing too
setInterval(() => { if (p && !p.far && performance.now() - p.t > 320) { p.far = p.held = true; if (!fine) aim(p.x, p.y - W * .30, true); root.classList.add('drag'); live[i]?.down?.(p.x, p.y) } }, 80)
const lift = (e: PointerEvent) => { if (!p || e.pointerId !== p.id) return; const q = p; p = null; root.classList.remove('drag'); if (!fine) lens.to = 0; if (q.far) { live[i]?.up?.(); const dx = e.clientX - q.x; if (e.type === 'pointercancel') return
    if (!live[i]?.drag && !q.held && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - q.y) * 1.4) { step(dx < 0 ? 1 : -1, e.clientX, e.clientY); return }   // where a drag has nothing to play with, it turns the page
    if (!q.held || performance.now() - q.t > 700) return } if (e.type === 'pointercancel') return   // a slow press is still a tap
  if (q.wrote) { (document.activeElement as HTMLElement | null)?.blur(); return }   // a tap beside the writing puts the keyboard away; it does not turn the page
  step(q.x < W * .3 && i > 0 ? -1 : 1, q.x, q.y) }
main.addEventListener('pointerup', lift); main.addEventListener('pointercancel', lift)
/** `arrow`: from the arrows or the keyboard. Those only ever turn the page; they never touch what lies on it. */
function step(d: number, x?: number, y?: number, arrow = false) {
  if (bound >= 0) { if (d < 0) { halt(); ret = -1 } return }   // the next page is on its way: one more tap must not skip it, and back calls it off
  if (ret >= 0 && i !== ret) { const r = ret; ret = -1; plink(); go(r, x, y); return } ret = -1; if (d > 0 && !moving && live[i]?.tap?.(arrow ? NaN : x ?? W / 2, arrow ? NaN : y ?? H / 2)) return; if (i + d < 0 || i + d >= slides.length) return; plink(); go(i + d, x, y) }
fwd.onclick = () => { const r = fwd.getBoundingClientRect(); step(1, r.left + r.width / 2, r.top + r.height / 2, true) }
back.onclick = () => { const r = back.getBoundingClientRect(); step(-1, r.left + r.width / 2, r.top + r.height / 2) }
const field = (t: EventTarget | null) => (t as Element | null)?.closest?.('textarea,input') as HTMLTextAreaElement | HTMLInputElement | null
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return; const f = field(e.target); if (f && (f.value || !['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', ' '].includes(e.key))) return   // someone is writing
  if (e.key.length === 1 && e.key !== ' ') live[i]?.letter?.(); const inBtn = (e.target as Element).closest?.('a,button'); if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !inBtn)) { e.preventDefault(); step(1, undefined, undefined, true) } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1) } })
let wt = 0, wa = 0; addEventListener('wheel', e => { if (inside.on || e.ctrlKey) return; const n = performance.now(), by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (n - wt > 260) wa = 0; wt = n; if (wa < 0) return; wa += Math.abs(by); if (wa > 60) { wa = -1; step(by > 0 ? 1 : -1, undefined, undefined, true) } }, { passive: true })
snd.onclick = () => { const on = snd.getAttribute('aria-pressed') !== 'true'; snd.setAttribute('aria-pressed', String(on)); snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); sound(on); if (on) plink(2) }
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(() => { if (field(document.activeElement) && innerWidth === W) return   // only the keyboard coming up
  if (innerWidth / innerHeight < .82 !== tall || Math.abs(innerWidth - W) > 60) { location.reload(); return } if (innerWidth === W && innerHeight === H) return; W = innerWidth; H = innerHeight; stage?.size()
  live.forEach((l, k) => { if (l && k !== i) live[k] = undefined }); if (live[i]?.resize) live[i]!.resize!(); else { live[i] = undefined; wake(i).enter?.() }   // the others are measured afresh when their turn comes
}, 180) })

document.addEventListener('pointerleave', () => { lens.to = 0 })

// stepping into the live clinic: the story waits underneath, holding as little as it can
inside.change = on => { main.inert = on; for (const q of ['#top', '#nav']) ($(document, q) as HTMLElement).inert = on; if (on) stage?.prune([slides[i].place]); else ahead(i) }

// ---- coming back ----
// phones stop films behind another app, and Low Power Mode refuses them until somebody touches the page
const roll = () => { if (document.hidden || inside.on || moving) return; const v = stage?.video(slides[i].place); if (v?.loop && v.paused) v.play().catch(() => {}) }
setInterval(roll, 1500); document.addEventListener('visibilitychange', roll); main.addEventListener('pointerup', roll)
// a phone short of memory takes the drawing away: the finished picture stands in, and once the phone gives it back the page opens again where it was
cv.addEventListener('webglcontextlost', () => still(slides[i].place))
cv.addEventListener('webglcontextrestored', () => { try { const k = 'optimal-2026-back', was = +(sessionStorage.getItem(k) || 0); if (Date.now() - was < 20000) return; sessionStorage.setItem(k, String(Date.now())) } catch { return } location.reload() })
addEventListener('hashchange', () => { ret = -1; go(Math.max(0, slides.findIndex(s => s.id === location.hash.slice(1)))) })
main.addEventListener('click', e => { if ((e.target as Element).closest('.again')) { ret = -1; go(0, e.clientX || W / 2, e.clientY || H / 2) } })

// ---- begin ----
;(async () => {
  await Promise.race([Promise.all([stage?.load(slides[i].place), document.fonts.load('60px Castoro'), document.fonts.load('18px "Public Sans"')]), new Promise(r => setTimeout(r, 3500))])
  wake(i); const e = els[i]; e.classList.add('near'); void e.offsetWidth; wave(e, W / 2, H / 2, Math.hypot(W, H) / 2, .9); e.classList.add('here'); e.inert = false; root.classList.add('ready'); chrome(i); live[i]!.enter?.(); stage?.play(slides[i].place, i > 0)
  if (!stage) still(slides[i].place)
  requestAnimationFrame(frame); ahead(i)
})()
if (import.meta.env.DEV || location.search.includes('test')) Object.assign(window, { __go: go, __s: () => ({ i, moving: !!moving, id: slides[i].id }), __stage: stage })
