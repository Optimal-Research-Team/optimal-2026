import { Stage, K, type Place } from './stage'
import { slides } from './places'
import { tall, calm, $, cl, type Ctx, type Live } from './kit'
import { sound, plink } from './sound'
import { inside } from './inside'
import { turn, rest, away, type Turn, type Event_ } from './turn'
import { UP, move, hold, lift, type Press } from './press'
import { Pace } from './pace'
import { bars } from './bars'

const root = document.documentElement, main = $(document, '#story'), cv = $(document, '#water') as unknown as HTMLCanvasElement, flat = $(document, '#flat'), LAST = slides.length - 1
const find = (id: string) => slides.findIndex(s => s.id === id), here = () => location.hash.slice(1)
let W = innerWidth, H = innerHeight, now: Turn = rest(cl(find(here()), 0, LAST)), begun = false
let stage: Stage | null = null; try { stage = new Stage(cv, slides[now.at].place) } catch { root.classList.add('flat') }

// ---- the pages: each is put together when the reader is one step away from it ----
const els = slides.map((s, n) => { const e = document.createElement('section'); e.className = `s s-${s.id}${s.dark ? ' dark' : ''}`; e.inert = true; e.setAttribute('aria-roledescription', 'page'); e.setAttribute('aria-label', `${n + 1} of ${slides.length}${s.month ? ', ' + s.month : ''}`); main.append(e); return e })
/** each word of a heading comes in by itself, as the ring reaches it */
function words(h: Element) {
  if (h.querySelector('sub,.br')) return; h.removeAttribute('data-w'); const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), all: Text[] = []; while (w.nextNode()) all.push(w.currentNode as Text); let k = 0
  for (const t of all) t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map(s => { if (!s.trim()) return s; const b = document.createElement('span'); b.className = 'wd'; b.dataset.w = String(k++); b.textContent = s; return b }))
}
const live: (Live | undefined)[] = []
const ctx = (n: number): Ctx => ({ stage, el: els[n], place: slides[n].place, get W() { return W }, get H() { return H }, next: (x, y) => say({ is: 'ask', to: n + 1, x, y }), to: (id, x, y) => say({ is: 'ask', to: find(id), home: n, x, y }), plink, hush: () => { if (now.at === n && now.home < 0) hint.classList.remove('in') } })
function wake(n: number) { const e = els[n]; if (!e.firstChild) { e.innerHTML = slides[n].html; e.querySelectorAll('h1[data-w],h2[data-w]').forEach(words) } return live[n] ??= slides[n].live?.(ctx(n)) ?? {} }

// ---- the lane lines, the month, the buttons ----
const lanes = $(document, '#lanes'); lanes.innerHTML = slides.map(() => '<i></i>').join(''); const lane = [...lanes.children] as HTMLElement[]
const month = $(document, '#month'), hint = $(document, '#hint'), back = $(document, '#back') as HTMLButtonElement, fwd = $(document, '#fwd') as HTMLButtonElement, snd = $(document, '#sound') as HTMLButtonElement, live_ = $(document, '#live')
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches; let shown = ''
function chrome(n: number) {
  const s = slides[n]; root.classList.remove('roof', 'night'); root.classList.toggle('first', n === 0); root.dataset.at = s.id; root.classList.toggle('ink-light', s.top ? s.top === 'light' : !!s.dark); root.classList.toggle('nav-light', s.nav ? s.nav === 'light' : !!s.dark); lane.forEach((l, k) => l.className = k < n ? 'past' : k === n ? 'now' : '')
  if (s.month !== shown) { shown = s.month; const o = month.lastElementChild; if (o) { o.className = 'up'; setTimeout(() => o.remove(), 500) } const b = document.createElement('span'); b.textContent = s.month; b.className = 'down'; month.append(b); requestAnimationFrame(() => requestAnimationFrame(() => b.className = '')) }
  hint.classList.remove('in'); setTimeout(() => { if (now.at !== n) return; const h = away(now) ? 'Tap to go back to the drops' : !stage && s.id === 'drops' ? '' : s.hint || ''; hint.textContent = fine ? h.replace(/Tap/g, 'Click').replace('a finger', 'your cursor') : h; hint.classList.toggle('in', !!h) }, 700)
  back.disabled = n === 0; fwd.disabled = n === LAST; $(document, '#logo').classList.toggle('hide', n === LAST)
}
/** words arrive as the ring reaches them */
function wave(el: HTMLElement, x: number, y: number, R: number, D: number) {
  const all = [...el.querySelectorAll<HTMLElement>('[data-w]')], box = all.map(w => w.getBoundingClientRect())   // look at all of them first, then write: one layout instead of one for each word
  all.forEach((w, k) => { const r = box[k], d = Math.hypot(cl(x, r.left, r.right) - x, cl(y, r.top, r.bottom) - y); w.style.transitionDelay = calm ? '0ms' : `${Math.round(Math.pow(cl(d / R), .8) * D * 1000 + 90 + (+w.dataset.w! || 0) * 55)}ms` })
}
// without WebGL each place is one still picture: the finished one where there are two
const image = (p: Place) => p.still?.url || ((p.kind === K.Reveal || p.kind === K.Liquid) && p.t1?.url) || p.t0?.url || ''
const still = (p: Place) => { flat.style.backgroundImage = `url("${image(p)}")`; flat.style.backgroundSize = p.contain ? 'contain' : 'cover'; flat.style.backgroundPosition = p.contain ? '50% 78%' : '50% 50%'; flat.style.transform = p.kind === K.Fog ? 'scale(1.55)' : '' }
/** the next page is made ready, the one after it is sent for, and whatever is far behind is let go */
const thrifty = !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData
function ahead(n: number) { for (const k of [n + 1, n + 2]) if (slides[k] && (k === n + 1 || !thrifty)) { stage?.load(slides[k].place).catch(() => {}); if (k === n + 1) wake(k) } stage?.prune([n - 2, n - 1, n, n + 1, n + 2].map(k => slides[k]?.place).filter(Boolean)) }

// ---- turning the page: turn.ts decides, this part only makes the screen follow ----
let ring = { t: 0, D: 1, R: 1 }
function say(e: Event_) {
  if (!begun) return; const was = now; now = turn(was, e, slides.length); if (now === was) return
  if (was.is === 'opening' && now.is !== 'opening') settle(was.from, was.at)
  if (was.is === 'fetching') lane[was.to].classList.remove('wait')
  if (now.is === 'fetching') bring(now.to); else if (now.is === 'opening') open(now)
}
async function bring(n: number) {
  wake(n); if (stage?.ok) { const slow = setTimeout(() => { if (now.is === 'fetching' && now.to === n) lane[n].classList.add('wait') }, 350); await Promise.race([stage.load(slides[n].place).catch(() => {}), new Promise(r => setTimeout(r, 7000))]); clearTimeout(slow) }
  say({ is: 'arrived', to: n })
}
function open(o: Extract<Turn, { is: 'opening' }>) {
  const n = o.at, s = slides[n], e = els[n], old = els[o.from], x = o.x ?? W / 2, y = o.y ?? H / 2, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), D = calm ? .01 : cl(.62 + R / 1500, .8, 1.35)
  history.replaceState(null, '', n ? '#' + s.id : location.pathname + location.search)
  e.classList.remove('left'); e.classList.add('near'); wave(e, x, y, R, D)
  old.inert = true; old.classList.remove('here'); old.classList.add('left'); old.querySelectorAll<HTMLElement>('[data-w]').forEach(w => w.style.transitionDelay = '0ms'); chrome(n); e.classList.add('here'); e.inert = false
  live[n]!.enter?.(); stage?.play(s.place, true)
  live_.textContent = ''; setTimeout(() => { if (now.at === n) live_.textContent = (s.month ? s.month + '. ' : '') + [...e.querySelectorAll('h1,h2,.say p')].map(q => q.textContent).join('. ') }, 250)
  if (stage?.ok) { stage.b = s.place; stage.c = [x, y]; stage.r = 0; stage.drop(x, y, 1.6); ring = { t: 0, D, R: R / H + .12 } } else { still(s.place); say({ is: 'opened' }) }
}
/** the ring has passed: the old page is put away */
function settle(from: number, n: number) {
  if (stage) { stage.a = stage.b = slides[n].place; stage.r = -1; if (from !== n) stage.play(slides[from].place, false); const q = pace.page(); if (q) sharp(q) }
  live[from]?.leave?.(); edge.open(); setTimeout(() => { if (now.at !== from) els[from].classList.remove('left', 'near') }, 60); setTimeout(() => { if (now.at === n) ahead(n) }, 90)
}

// ---- the clock ----
const pace = new Pace(), sharp = (q: number) => { if (stage) { stage.q = q; stage.size() } }, edge = bars($(document, '#sky'), $(document, '#ground'), $(document, 'meta[name=theme-color]') as unknown as HTMLMetaElement)
/** the water lens: carried by the cursor, or by a finger where a page asks for it */
const lens = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0, vx: 0, vy: 0 }, DRY = new Set(['start', 'members', 'messages', 'inbody', 'door', 'guides', 'mini', 'drops', 'dash', 'mens', 'wish', 'thanks'])
function carry(dt: number) {
  if (!stage) return; const l = lens, s = slides[now.at], ok = fine ? !DRY.has(s.id) : !!s.lens && press.is === 'playing', to = ok && l.to && now.is !== 'opening' ? 1 : 0; if (!to && l.on < .004) { l.on = 0; stage.lens[3] = 0; return }
  l.on += (to - l.on) * (1 - Math.exp(-dt * 7)); const k = 1 - Math.exp(-dt * (fine ? 9 : 16)), ox = l.x, oy = l.y; l.x += (l.tx - l.x) * k; l.y += (l.ty - l.y) * k
  const f = 1 - Math.exp(-dt * 12); l.vx += ((l.x - ox) / Math.max(dt, .004) - l.vx) * f; l.vy += ((l.y - oy) / Math.max(dt, .004) - l.vy) * f; const v = Math.hypot(l.vx, l.vy)
  stage.lens = [l.x, l.y, fine ? Math.min(W, H) * .085 : W * .23, l.on]; stage.lv = v > 1 ? [l.vx / v, l.vy / v, Math.min(.38, v / 4200)] : [1, 0, 0]
}
function aim(x: number, y: number, on: boolean) { if (!lens.to || lens.on < .02) { lens.x = x; lens.y = y } lens.tx = x; lens.ty = y; lens.to = on ? 1 : 0 }
let last = 0
function frame(ms: number) {
  requestAnimationFrame(frame); const t = ms / 1000, raw = t - last || .016, dt = Math.min(.05, raw); last = t; if (document.hidden || inside.full) return   // one 3-D scene at a time
  if (now.is === 'opening' && stage) { ring.t += dt; const k = cl(ring.t / ring.D); stage.r = Math.pow(k, 1.25) * ring.R; if (k >= 1) say({ is: 'opened' }) }
  live[now.at]?.tick?.(t, dt); carry(dt); if (!stage) return
  const n = stage.count; stage.render(t, true); if (stage.count > n) { const q = pace.frame(raw); if (q) sharp(q) }
  if (!fine && stage.ok && now.is !== 'opening') edge.tick(ms, stage, slides[now.at].id, els[now.at])
}

// ---- tap goes on, drag plays: press.ts tells them apart ----
let press: Press = UP
const button = (e: Event) => (e.target as Element).closest?.('a,button,textarea,input'), field = (t: EventTarget | null) => (t as Element | null)?.closest?.('textarea,input') as HTMLTextAreaElement | HTMLInputElement | null
/** the finger has begun to play */
function play(x: number, y: number) { root.classList.add('drag'); live[now.at]?.down?.(x, y) }
main.addEventListener('pointerdown', e => { if (button(e) || !e.isPrimary || e.button) return; press = { is: 'down', id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), wrote: !!field(document.activeElement) }; setTimeout(held, 330); try { main.setPointerCapture(e.pointerId) } catch { /* fine */ } })
/** holding still counts as playing too */
function held() { const was = press; press = hold(was, performance.now()); if (press.is === 'playing' && was.is === 'down') { if (!fine) aim(press.x, press.y - W * .30, true); play(press.x, press.y) } }
main.addEventListener('pointermove', e => {
  const x = e.clientX, y = e.clientY; if (e.pointerType === 'mouse') aim(x, y, !button(e))
  if (press.is === 'up') { if (e.pointerType === 'mouse') live[now.at]?.move?.(x, y); return }
  if (e.pointerId !== press.id) return; const was = press; press = move(was, x, y); if (press.is !== 'playing') return
  if (was.is === 'down') { hint.classList.remove('in'); play(press.x, press.y) }
  if (!fine) aim(x, y - W * .30, true); live[now.at]?.drag?.(x - press.lx, y - press.ly, x, y); press = { ...press, lx: x, ly: y }
})
function up(e: PointerEvent) {
  if (press.is === 'up' || e.pointerId !== press.id) return; const q = press, l = live[now.at]; press = UP; root.classList.remove('drag'); if (!fine) lens.to = 0; if (q.is === 'playing') l?.up?.()
  const v = lift(q, e.clientX, e.clientY, performance.now(), { W, first: now.at === 0, plays: !!l?.drag, cancelled: e.type === 'pointercancel' })
  if (v === 'on' || v === 'back') step(v === 'on' ? 1 : -1, q.x, q.y); else if (v === 'swipe on' || v === 'swipe back') step(v === 'swipe on' ? 1 : -1, e.clientX, e.clientY); else if (v === 'put the keyboard away') (document.activeElement as HTMLElement | null)?.blur()
}
main.addEventListener('pointerup', up); main.addEventListener('pointercancel', up)
/** `arrow`: from the arrows or the keyboard. Those only ever turn the page; they never touch what lies on it. */
function step(by: 1 | -1, x?: number, y?: number, arrow = false) {
  if (by > 0 && now.is === 'resting' && !away(now) && live[now.at]?.tap?.(arrow ? NaN : x ?? W / 2, arrow ? NaN : y ?? H / 2)) return
  const was = now; say({ is: 'step', by, x, y }); if (now !== was && now.is === 'fetching') plink()
}
const middle = (b: HTMLElement) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const }
fwd.onclick = () => step(1, ...middle(fwd), true); back.onclick = () => step(-1, ...middle(back))
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return; const f = field(e.target); if (f && (f.value || !['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', ' '].includes(e.key))) return   // someone is writing
  if (e.key.length === 1 && e.key !== ' ') live[now.at]?.letter?.(); const inBtn = (e.target as Element).closest?.('a,button'); if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !inBtn)) { e.preventDefault(); step(1, undefined, undefined, true) } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1) } })
/** one push of the wheel is one page, however long it goes on */
let push = { t: 0, sum: 0 }; addEventListener('wheel', e => { if (inside.on || e.ctrlKey) return; const n = performance.now(), by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; push = { t: n, sum: (n - push.t > 260 ? 0 : push.sum) + Math.abs(by) }; if (push.sum > 60 && push.sum < Infinity) { push.sum = Infinity; step(by > 0 ? 1 : -1, undefined, undefined, true) } }, { passive: true })
snd.onclick = () => { const on = snd.getAttribute('aria-pressed') !== 'true'; snd.setAttribute('aria-pressed', String(on)); snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); sound(on); if (on) plink(2) }
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(() => { if (field(document.activeElement) && innerWidth === W) return   // only the keyboard coming up
  if (innerWidth / innerHeight < .82 !== tall || Math.abs(innerWidth - W) > 60) { location.reload(); return } if (innerWidth === W && innerHeight === H) return; W = innerWidth; H = innerHeight; stage?.size(); const i = now.at
  live.forEach((l, k) => { if (l && k !== i) live[k] = undefined }); if (live[i]?.resize) live[i]!.resize!(); else { live[i] = undefined; wake(i).enter?.() }   // the others are measured afresh when their turn comes
}, 180) })
document.addEventListener('pointerleave', () => { lens.to = 0 })

// stepping into the live clinic: the story waits underneath, holding as little as it can
inside.change = on => { main.inert = on; for (const q of ['#top', '#nav']) ($(document, q) as HTMLElement).inert = on; if (on) stage?.prune([slides[now.at].place]); else ahead(now.at) }

// ---- coming back ----
// phones stop films behind another app, and Low Power Mode refuses them until somebody touches the page
const roll = () => { if (document.hidden || inside.on || now.is === 'opening') return; stage?.wipe(); const v = stage?.video(slides[now.at].place); if (v?.loop && v.paused) v.play().catch(() => {}) }
setInterval(roll, 1500); document.addEventListener('visibilitychange', roll); main.addEventListener('pointerup', roll)
// a phone short of memory takes the drawing away: the finished picture stands in, and once the phone gives it back the page opens again where it was
cv.addEventListener('webglcontextlost', () => still(slides[now.at].place))
cv.addEventListener('webglcontextrestored', () => { try { const k = 'optimal-2026-back', was = +(sessionStorage.getItem(k) || 0); if (Date.now() - was < 20000) return; sessionStorage.setItem(k, String(Date.now())) } catch { return } location.reload() })
addEventListener('hashchange', () => say({ is: 'ask', to: Math.max(0, find(here())), home: -1 }))
main.addEventListener('click', e => { if ((e.target as Element).closest('.again')) say({ is: 'ask', to: 0, home: -1, x: e.clientX || undefined, y: e.clientY || undefined }) })

// ---- begin ----
;(async () => {
  const i = now.at, p = slides[i].place, ready = stage?.load(p).then(() => true, () => false) ?? Promise.resolve(false)
  const drew = await Promise.race([Promise.all([ready, document.fonts.load('60px Castoro'), document.fonts.load('18px "Public Sans"')]).then(r => r[0]), new Promise<true>(r => setTimeout(() => r(true), 3500))])
  if (!drew && stage) { stage = null; root.classList.add('flat') }
  begun = true; wake(i); const e = els[i]; e.classList.add('near'); wave(e, W / 2, H / 2, Math.hypot(W, H) / 2, .9); if (stage) stage.render(performance.now() / 1000); else still(p)
  void e.offsetWidth; e.classList.add('here'); e.inert = false; root.classList.add('ready'); chrome(i); live[i]!.enter?.(); stage?.play(p, i > 0); requestAnimationFrame(frame); setTimeout(() => { ahead(now.at); $(document, '#first').remove() }, 400)
})()
if (import.meta.env.DEV || location.search.includes('test')) Object.assign(window, { __go: (to: number, x?: number, y?: number) => say({ is: 'ask', to, x, y }), __s: () => ({ i: now.at, is: now.is, moving: now.is === 'opening', id: slides[now.at].id }), __stage: stage })
