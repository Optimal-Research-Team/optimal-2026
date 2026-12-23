import { K, type Place } from './stage'
import { tall, calm, m, pic, cl, io, toward, $, type Slide } from './kit'

/** Members see this page once beoptimal.ca can save the answers. Until then it only opens with ?ask in the address, and sends nothing. */
const LIVE = false
const TEST = import.meta.env.VITE_WISH_URL as string | undefined
const SAVE = TEST || 'https://www.beoptimal.ca/api/year-wish'
export const asking = LIVE || !!TEST || new URLSearchParams(location.search).has('ask')
const trial = !LIVE && !TEST

const Q = 'What do you want most in 2027?', NOTE = trial ? 'Preview. Nothing is sent or saved yet.' : 'Anonymous. No names or health details, please.'
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
const mail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/

/** one answer for each visit. It is kept for as long as the tab is open, so turning the phone does not lose what was written */
interface Kept { id: string; text: string; sent: boolean; mail: boolean }
const fresh = (): Kept => ({ id: btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_'), text: '', sent: false, mail: false })
const kept: Kept = (() => { try { return { ...fresh(), ...JSON.parse(sessionStorage.getItem('wish') || '{}') } } catch { return fresh() } })()
const keep = (k: Partial<Kept>) => { Object.assign(kept, k); try { sessionStorage.setItem('wish', JSON.stringify(kept)) } catch { /* private window */ } }

/** true only when the clinic's site says it has it */
async function post(body: Record<string, string>) {
  if (trial) { await new Promise(r => setTimeout(r, 500)); return true }
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000)
  try { const r = await fetch(SAVE, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: kept.id, ...body }), signal: stop.signal }); return r.ok && (await r.json()).ok === true } catch { return false } finally { clearTimeout(t) }
}

const cv = document.createElement('canvas'), place: Place = { kind: K.Pool, t0: pic('wish'), t1: { draw: cv }, p: [1, 0, 1, .5] }
/** a word as it lies on the water, on its way to where the line wants it */
interface Word { t: string; x: number; y: number; s: number; a: number; tx: number; ty: number; ts: number }

export const wish: Slide = {
  id: 'wish', month: '2027', dark: true, place, hint: '',
  html: `<div class="say ask"><h2 data-w>${Q}</h2></div>
  <form class="wish" novalidate autocomplete="off"><p class="small-q" aria-hidden="true">${Q}</p><div class="mirror" aria-hidden="true"></div>
  <textarea id="wish" rows="1" maxlength="240" enterkeyhint="send" aria-label="${Q}" aria-describedby="wish-note"></textarea>
  <button class="stone" type="submit" disabled><img src="${m('stone.webp')}" alt="" draggable="false"><span>Send</span></button><p class="note" id="wish-note" data-w>${NOTE}</p></form>
  <div class="got" inert><h2 class="sr">Got it.</h2><form novalidate><label for="wish-mail">Leave your email and we’ll tell you if it happens.</label><div class="line"><input id="wish-mail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" enterkeyhint="send" placeholder="you@email.com"><button type="submit">Send</button></div></form><button type="button" class="link change">Change my answer</button></div><p class="sr" role="status"></p>`,
  live(c) {
    const el = c.el, form = $<HTMLFormElement>(el, '.wish'), ta = $<HTMLTextAreaElement>(el, 'textarea'), mirror = $(el, '.mirror'), stone = $<HTMLButtonElement>(el, '.stone'), note = $(el, '.note'), got = $(el, '.got'), mf = $<HTMLFormElement>(got, 'form'), mi = $<HTMLInputElement>(got, 'input'), status = $(el, '[role=status]')
    const g = cv.getContext('2d')!, root = document.documentElement
    /** ask: writing. gone: the stone is in the air or we are waiting to hear. sent: saved. */
    let state: 'ask' | 'gone' | 'sent' = kept.sent ? 'sent' : 'ask'
    /** what lies on the water now, and what should: the page swaps them while they are under */
    let on: 'text' | 'got' = kept.sent ? 'got' : 'text', want = on, under = false, deep = 1
    let words: Word[] = [], W = 0, H = 0, d = 1, dirty = true, focus = false, lx = 0, ly = 0, zone = { t: 0, h: 0 }, timer = 0
    ta.value = kept.text; ta.placeholder = fine ? 'Click here and type' : 'Tap here and type'

    const text = () => ta.value.trim().replace(/\s+/g, ' ')
    const set = (s: typeof state) => { state = s; el.dataset.state = s; form.inert = s === 'sent'; got.inert = s !== 'sent'; ready() }
    const ready = () => { stone.disabled = state !== 'ask' || text().length < 2; el.classList.toggle('some', !stone.disabled) }
    const say = (t: string) => { note.textContent = t; status.textContent = t }

    /** where the writing may lie: between the question and the stone, and above the keyboard when it is up */
    function room() {
      const v = visualViewport, h = c.stage?.h ?? innerHeight, top = v?.offsetTop ?? 0, seen = v?.height ?? h, keys = focus && !fine
      root.classList.toggle('typing', keys); el.classList.toggle('tight', keys && seen <= 330); W = innerWidth; H = h
      const st = stone.offsetHeight || 80, q = $(el, '.small-q'), hd = $(el, '.ask')
      const t = keys ? top + q.offsetTop + q.offsetHeight + (seen > 330 ? note.offsetHeight + 4 : 0) + 8 : hd.offsetTop + hd.offsetHeight + (tall ? 18 : 30), b = keys ? top + seen - st - 18 : note.offsetTop - st - (tall ? 26 : 16)
      zone = { t, h: Math.max(48, b - t) }; form.style.setProperty('--vt', top + 'px'); if (state !== 'gone') stone.style.top = b + (keys ? 6 : tall ? 6 : 4) + 'px'
    }
    /** the biggest size at which it all fits; then each word is told where its place is */
    function lay(jump = false) {
      room(); const v = on === 'got' ? 'Got it.' : ta.value || (focus ? '' : ta.placeholder)
      const big = on === 'got' ? (tall ? W * .25 : Math.min(W * .13, H * .26)) : ta.value ? (tall ? Math.min(W * .128, 60) : Math.min(W * .046, H * .092, 80)) : (tall ? 32 : Math.max(38, W * .026))
      const box = on === 'got' ? { t: H * (tall ? .24 : .20), h: big * 1.2 } : zone; mirror.textContent = v + '\u200b'; let s = big
      for (; s > 17; s *= .955) { form.style.setProperty('--s', s.toFixed(2) + 'px'); if (mirror.offsetHeight <= box.h && mirror.scrollWidth <= mirror.clientWidth + 1) break }
      const mh = mirror.offsetHeight, y = box.t + Math.max(0, (box.h - mh) / 2); mirror.style.top = y + 'px'; if (on === 'text') { ta.style.top = zone.t + 'px'; ta.style.height = zone.h + 'px'; ta.style.paddingTop = Math.max(0, (zone.h - mh) / 2) + 'px' }
      place.p![3] = cl((y + mh / 2) / H, .05, .95)
      g.font = `400 ${s}px Castoro, Georgia, serif`; const fm = g.measureText('H'), asc = fm.fontBoundingBoxAscent ?? s * .9, des = fm.fontBoundingBoxDescent ?? s * .3, node = mirror.firstChild!, r = document.createRange(), off = on === 'text' ? ta.scrollTop : 0, out: Word[] = []
      const add = (a: number, b: number) => { r.setStart(node, a); r.setEnd(node, b); const q = r.getClientRects(); if (q.length > 1 && b - a > 1) { let k = a; for (let i = a + 1; i <= b; i++) { r.setStart(node, k); r.setEnd(node, i); if (r.getClientRects().length > 1) { add(k, i - 1); k = i - 1 } } if (k > a) add(k, b); return } const z = q[0]; if (!z) return; const o = words[out.length], x = z.left, by = z.top - off + z.height * asc / (asc + des), was = !jump && o
        out.push({ t: v.slice(a, b), x: was ? o.x : x, y: was ? o.y : by, s: was ? o.s : s, a: was ? o.a : jump ? 1 : 0, tx: x, ty: by, ts: s }) }
      for (const w of v.matchAll(/\S+/g)) add(w.index!, w.index! + w[0].length)
      words = out; dirty = true
    }
    function paint() {
      const k = Math.min(devicePixelRatio || 1, 2, 2300 / Math.max(W, H)); if (k !== d || cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { d = k; cv.width = Math.round(W * k); cv.height = Math.round(H * k) }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; const dim = on === 'text' && !ta.value ? .74 : 1
      for (const w of words) { g.globalAlpha = w.a * dim; g.font = `400 ${w.s}px Castoro, Georgia, serif`; g.fillText(w.t, w.x, w.y) } g.globalAlpha = 1; c.stage?.touch(cv)
    }

    const middle = () => place.p![3] * H
    /** let the stone go: it lands at x, y and the words go down with it */
    async function send(x = W / 2, y = middle()) {
      if (state !== 'ask' || text().length < 2) return
      const t = text(); keep({ text: t }); set('gone'); ta.blur(); c.hush(); room(); lay(); y = Math.min(y, H - 40)
      const r = stone.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, saved = post({ wish: t })
      if (!calm && stone.animate) await stone.animate([{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.3,.1,.6,1)' }, { transform: `translate(${dx * .5}px,${Math.min(dy * .62, -30) - 40}px) rotate(-16deg) scale(1.16)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${dx}px,${dy}px) rotate(-52deg) scale(.24)`, opacity: 1, offset: .97 }, { transform: `translate(${dx}px,${dy}px) rotate(-54deg) scale(.2)`, opacity: 0 }], { duration: 620 }).finished.catch(() => {})
      c.stage?.drop(x, y, 2.3); setTimeout(() => c.stage?.drop(x, y, 1.2), 240); c.plink(2); under = true
      const [ok] = await Promise.all([saved, new Promise(f => setTimeout(f, calm ? 50 : 1000))])
      under = false
      if (ok) { keep({ sent: true }); want = 'got'; set('sent'); status.textContent = 'Got it.'; c.stage?.drop(W / 2, H * .36, 1.2) } else { set('ask'); lay(); say('That didn’t send. Please try again.') }
      if (!c.stage) { on = want; lay(true) }
    }
    form.onsubmit = e => { e.preventDefault(); send() }
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send() } else if (e.key === 'Escape') ta.blur() })
    ta.addEventListener('input', () => { if (/\n/.test(ta.value)) ta.value = ta.value.replace(/\s*\n\s*/g, ' '); keep({ text: ta.value }); ready(); if (note.textContent !== NOTE) note.textContent = NOTE; lay(); const w = words[words.length - 1]; if (w && !calm) { g.font = `400 ${w.ts}px Castoro, Georgia, serif`; c.stage?.drop(w.tx + g.measureText(w.t).width, w.ty - w.ts * .3, .3) } })
    ta.addEventListener('focus', () => { focus = true; c.hush(); lay(); setTimeout(lay, 350) })
    ta.addEventListener('blur', () => { focus = false; lay(); setTimeout(() => { scrollTo(0, 0); dispatchEvent(new Event('resize')) }, 320) })
    ta.addEventListener('scroll', () => lay())
    visualViewport?.addEventListener('resize', () => { if (el.classList.contains('here')) lay() }); visualViewport?.addEventListener('scroll', () => { if (focus) lay() })

    // the stone can also be picked up and dropped anywhere on the water
    let held: null | { x: number; y: number; far: boolean } = null, let_go = 0
    stone.addEventListener('pointerdown', e => { if (stone.disabled) return; held = { x: e.clientX, y: e.clientY, far: false }; stone.setPointerCapture(e.pointerId) })
    stone.addEventListener('pointermove', e => { if (!held) return; const x = e.clientX - held.x, y = e.clientY - held.y; if (!held.far && Math.hypot(x, y) < 8) return; held.far = true; stone.classList.add('held'); stone.style.translate = `${x}px ${y}px`; c.stage?.drop(e.clientX, e.clientY + 30, .16) })
    const letGo = (e: PointerEvent) => { const h = held; held = null; stone.classList.remove('held'); if (!h) return; if (e.type !== 'pointerup') { stone.style.translate = ''; return }
      let_go = performance.now(); if (!h.far) { send(); return } const r = stone.getBoundingClientRect(); send(r.left + r.width / 2, r.top + r.height / 2).then(() => stone.style.translate = '') }
    // sent as the finger lifts, not on the click: by then the keyboard is going down, the page has moved, and the click would miss the stone
    stone.addEventListener('pointerup', letGo); stone.addEventListener('pointercancel', letGo); stone.addEventListener('click', e => { if (performance.now() - let_go < 800) e.preventDefault() })

    // the email, if they want to hear back
    if (!fine) { mi.addEventListener('focus', () => root.classList.add('keys')); mi.addEventListener('blur', () => { root.classList.remove('keys'); setTimeout(() => scrollTo(0, 0), 320) }) }
    const told = () => { got.classList.add('told'); $(got, 'label').textContent = 'We’ll let you know.' }; if (kept.mail) told()
    mf.onsubmit = async e => { e.preventDefault(); const v = mi.value.trim(), lb = $(got, 'label'), b = $<HTMLButtonElement>(mf, 'button'); if (!mail.test(v)) { lb.textContent = status.textContent = 'That email doesn’t look right.'; mi.focus(); return } b.disabled = true; const ok = await post({ email: v }); b.disabled = false; if (ok) { mi.blur(); mi.value = ''; keep({ mail: true }); told(); status.textContent = 'We’ll let you know.'; c.stage?.drop(W / 2, H * .55, 1.1); c.plink() } else lb.textContent = status.textContent = 'That didn’t send. Please try again.' }
    $(got, '.change').onclick = () => { keep({ sent: false }); want = 'text'; note.textContent = NOTE; set('ask'); room(); c.stage?.drop(W / 2, H * .36, 1); c.plink(); if (!c.stage) { on = want; lay(true) } }

    set(state)
    return {
      enter() { deep = calm ? 0 : 1; lay(true); document.fonts?.ready.then(() => lay(true)) },
      leave() { ta.blur(); mi.blur(); clearTimeout(timer) },
      tick(_, dt) {
        const down = under || on !== want; deep = cl(deep + (down ? dt / (calm ? .01 : 1) : -dt / (calm ? .01 : 1.5))); place.p![2] = down ? deep : io(deep); if (on !== want && deep >= 1) { on = want; lay(true) }
        for (const w of words) { const go = Math.abs(w.tx - w.x) + Math.abs(w.ty - w.y) + Math.abs(w.ts - w.s) > .15 || w.a < .995; if (!go) { if (w.x !== w.tx || w.y !== w.ty || w.s !== w.ts) { w.x = w.tx; w.y = w.ty; w.s = w.ts; dirty = true } continue } w.x = toward(w.x, w.tx, dt, 26); w.y = toward(w.y, w.ty, dt, 22); w.s = toward(w.s, w.ts, dt, 22); w.a = toward(w.a, 1, dt, 14); dirty = true }
        if (dirty) { dirty = false; paint() }
      },
      down(x, y) { c.stage?.drop(x, y, 1.2) }, drag(_x, _y, x, y) { c.stage?.drop(x, y, .5) }, move(x, y) { if (Math.hypot(x - lx, y - ly) > 30) { lx = x; ly = y; c.stage?.drop(x, y, .2) } },
      tap() { return state === 'gone' },
      letter() { if (state === 'ask' && document.activeElement !== ta) ta.focus({ preventScroll: true }) },
      resize() { lay(true) },
    }
  },
}
