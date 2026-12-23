import { K, type Place } from './stage'
import { tall, calm, m, pic, film, cl, mix, ease, io, toward, $, sheet, rubber, type Slide, type Ctx, type Live } from './kit'
import { Dots } from './dots'
import { Beads } from './beads'
import { stepIn } from './inside'
import { makeCard } from './card'

const site = 'https://www.beoptimal.ca'
const link = (href: string, t: string) => `<a class="link" href="${href}" target="_blank" rel="noopener">${t}</a>`
const say = (h: string, p = '', cls = '') => `<div class="say ${cls}"><h2 data-w>${h}</h2>${p ? `<p data-w>${p}</p>` : ''}</div>`
const serif = (px: number) => `400 ${px}px Castoro, Georgia, serif`

/** words that lie in the water: drawn once, then bent by the ripples */
function water(words: (g: CanvasRenderingContext2D, W: number, H: number) => void) {
  const cv = document.createElement('canvas'); const paint = () => { const d = Math.min(1.5, 1700 / Math.max(innerWidth, innerHeight)); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); const g = cv.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; words(g, innerWidth, innerHeight) }
  paint(); return { cv, paint }
}
const big = water((g, W, H) => { if (tall) { const s = Math.min(W * .74, H * .36); g.font = serif(s); g.fillText('20', W / 2, H * .5 - s * .06); g.fillText('26', W / 2, H * .5 + s * .70) } else { const s = Math.min(W * .40, H * .74); g.font = serif(s); g.fillText('2026', W / 2, H * .5 + s * .30) } })
let phrase = ''
const mine = water((g, W, H) => { if (!phrase) return; let s = tall ? W * .175 : Math.min(W * .1, H * .17); g.font = serif(s); const lines = ['In 2026', 'I ' + phrase + '.']; while (g.measureText(lines[1]).width > W * .86) { s *= .95; g.font = serif(s) } lines.forEach((l, i) => g.fillText(l, W / 2, H * (tall ? .30 : .36) + i * s * .98)) })

/** something that runs by itself until a finger takes over */
const auto = (c: { t: number; mine: boolean }, dt: number) => { if (!c.mine) c.t += dt; return c.t }

/** the places that have a drop of their own, in the order they sit on the sheet of pictures */
const IN: [string, string][] = [['members', '700+ members'], ['messages', 'Secure messages'], ['menopause', 'Menopause program'], ['inbody', 'InBody 580'], ['door', 'Our own front door'], ['core', 'The yearly evaluation'], ['hbot', 'Hyperbaric oxygen'], ['guides', 'Two free books'], ['cycle', 'Cycle & Hormone Care'], ['iron', 'IV iron'], ['steps', 'More steps'], ['mini', 'The clinic in miniature'], ['trt', 'Testosterone therapy'], ['vo2', 'VO\u2082 max'], ['run', 'The AI treadmill'], ['iv', 'Wellness IVs'], ['dash', 'Longevity dashboard'], ['labs', 'Lab panels']]

const P = {
  drop: { kind: K.Still, t0: pic('drop', true) } as Place,
  year: { kind: K.Pool, t0: pic('lake'), t1: { draw: big.cv }, p: [0, 0, 0, 0] } as Place,
  cream: () => ({ kind: K.Colour, colour: [1, .988, .968] }) as Place,
  plaster: { kind: K.Still, t0: pic('plaster') } as Place,
}

export const slides: Slide[] = [
  { id: 'start', month: '', place: P.drop, hint: 'Tap to let it fall', html: `<div class="say cover"><h1 data-w>Your year<br>with Optimal.</h1></div>`,
    live(c) {
      let fell = false, done = false, wait = 0; const at = tall ? 3.72 : 3.30
      const land = () => { if (done) return; done = true; const p = c.stage?.at(c.place, .507, tall ? .512 : .52) ?? [c.W / 2, c.H / 2]; c.plink(2); c.next(p[0], p[1]) }
      const v = () => c.stage?.video(c.place)
      return {
        enter() { fell = done = false; wait = 0; c.el.classList.remove('gone'); const q = v(); if (q) { q.loop = false; q.currentTime = 0.001; q.playbackRate = .55; if (!calm) q.play().catch(() => {}) } },
        tick(_, dt) { const q = v(); if (!q) return; if (!fell) { if (q.currentTime > 1.25) q.pause(); return } wait += dt; if (q.currentTime >= at || (wait > 1.1 && q.currentTime < 1.4) || wait > 5) land() },
        tap() { const q = v(); if (fell) { land(); return true } if (!q || calm || q.readyState < 2) return false; fell = true; c.el.classList.add('gone'); q.playbackRate = 1.15; q.currentTime = Math.max(q.currentTime, 1.3); q.play().catch(land); return true },
        leave() { v()?.pause() },
      }
    } },

  { id: 'year', month: '', dark: true, place: P.year, hint: 'Drag to play. Tap to go on.', html: `<h2 class="sr">2026</h2><div class="say foot"><p data-w>Everything your clinic built, opened and learned this year.</p></div>`,
    live(c) { let o = 0, a = 0; return { enter() { o = 0; big.paint(); c.stage?.touch(big.cv) }, tick(t, dt) { o = Math.min(1, o + dt * .9); c.place.p![0] = io(o); a -= dt; if (a < 0 && !calm) { a = 2.6; c.stage?.drop(c.W * (.25 + .5 * ((t * .618) % 1)), c.H * (.3 + .4 * ((t * .37) % 1)), .8) } }, drag(_dx, _dy, x, y) { c.stage?.drop(x, y, .55) }, down(x, y) { c.stage?.drop(x, y, 1.3) }, resize() { big.paint(); c.stage?.touch(big.cv) } } } },

  { id: 'members', month: '', place: P.cream(), hint: 'Run a finger through them', html: `<canvas class="fill"></canvas><h2 class="sr">700+ members served</h2><div class="say foot"><p class="lead" data-w>members served.</p><p data-w>One dot for each of you.</p></div>`,
    live(c) {
      const d = new Dots($(c.el, 'canvas'), c.W, c.H), s = Math.min(c.W * (tall ? .38 : .27), c.H * .42), w = c.W * .94, h = s * 1.1
      d.shape(c.W * .03, c.H * (tall ? .44 : .46) - h * .55, w, h, g => { g.font = serif(s); g.textAlign = 'center'; g.fillText('700+', w / 2, h * .80) })
      return { enter() { d.throwIn(c.W / 2, c.H / 2) }, tick: (_, dt) => d.tick(dt), move(x, y) { d.mx = x; d.my = y }, drag(_x, _y, x, y) { d.mx = x; d.my = y }, up() { d.mx = d.my = -999 } }
    } },

  { id: 'messages', month: 'January', place: P.plaster, hint: 'Drag to turn the phone', html: say('You got a direct line.', 'Secure messages, straight to your care team.') + `<div class="phone" data-w><div class="glass"><b>Your care team</b><i class="day">Sample conversation</i><q class="me">Can I move my visit to Friday morning?</q><q>Yes. Friday at 9:30 is open. Want it?</q><q class="me">Perfect, thank you.</q><q>You're booked. See you Friday.</q></div></div>`,
    live(c) { const ph = $(c.el, '.phone'), q = [...c.el.querySelectorAll('q')]; let rx = 0, ry = 0, tx = 6, ty = -16, t = 0, h = false; return { enter() { t = 0; q.forEach(e => e.classList.remove('in')) }, tick(_, dt) { t += dt; q.forEach((e, i) => { if (t > .9 + i * .95) { if (!e.classList.contains('in')) { e.classList.add('in'); if (i) c.plink() } } }); if (!h) { ty = -14 + Math.sin(t * .7) * 9; tx = 5 + Math.cos(t * .5) * 3 } rx = toward(rx, tx, dt, 8); ry = toward(ry, ty, dt, 8); ph.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`; ph.style.setProperty('--g', ry.toFixed(1)) }, drag(dx, dy) { h = true; ty = cl(ty + dx * .32, -48, 48); tx = cl(tx - dy * .22, -26, 26) }, up() { h = false; t = Math.max(t, 5) } } } },

  { id: 'menopause', month: 'March', place: { kind: K.Fog, t0: pic('dawn'), p: [0, 0, 0, 0], zoom: tall ? 1.12 : 1.3, cy: 0 }, hint: 'Wipe the glass', html: say('Menopause got a program of its own.', 'Care for perimenopause and menopause.'),
    live(c) { const r = rubber(c.W, c.H); c.place.t2 = { draw: r.cv }; const s = { t: 0, mine: false }; let px = 0, py = 0; const R = Math.min(c.W, c.H) * .17
      const path = (t: number) => { const k = cl((t - .9) / 3.0); return [c.W * (-.04 + 1.08 * (.5 - .5 * Math.cos(k * 12.57))), c.H * mix(tall ? .47 : .50, tall ? .84 : .80, k)] as const }
      return { enter() { s.t = 0; s.mine = false; [px, py] = path(0) }, tick(_, dt) { const t = auto(s, dt); if (!s.mine && t > .9 && t < 3.95) { const [x, y] = path(t); r.line(px, py, x, y, R * (tall ? 1.45 : 1.9), .34); px = x; py = y; c.stage?.touch(r.cv) } if (t > 3) c.hush() }, down(x, y) { s.mine = true; px = x; py = y; r.dab(x, y, R); c.stage?.touch(r.cv) }, drag(_x, _y, x, y) { r.line(px, py, x, y, R); px = x; py = y; c.stage?.touch(r.cv) } } } },

  { id: 'inbody', nav: '', month: 'March', place: P.cream(), hint: 'Slide across the colours', html: say('What are you made of?', 'The InBody 580 answers in about 30 seconds.') + `<div class="bands" data-w>${['water', 'protein', 'minerals', 'fat'].map(n => `<div class="band" style="background-image:url(${m(`paper-${n}.webp`)})"><span>${n[0].toUpperCase() + n.slice(1)}</span></div>`).join('')}</div>`,
    live(c) { const b = [...c.el.querySelectorAll<HTMLElement>('.band')], box = $(c.el, '.bands'), g = [1, 1, 1, 1]; const s = { t: 0, mine: false }; let on = 0; const pick = (x: number, y: number) => { const r = box.getBoundingClientRect(); s.mine = true; on = Math.floor(cl(tall ? (y - r.top) / r.height : (x - r.left) / r.width, 0, .999) * 4) }
      return { enter() { s.t = 0; s.mine = false }, tick(_, dt) { const t = auto(s, dt); if (!s.mine) on = t < 1.2 ? -1 : Math.floor((t - 1.2) / 1.5) % 4; b.forEach((e, i) => { g[i] = toward(g[i], on < 0 ? 1 : i === on ? 3.6 : .8, dt, 7); e.style.flexGrow = g[i].toFixed(3); e.classList.toggle('on', i === on); e.classList.toggle('thin', on >= 0 && i !== on) }) }, down: pick, drag: (_x, _y, x, y) => pick(x, y), move: (x, y) => { if (!tall) pick(x, y) } } } },

  { id: 'door', month: 'April', place: { kind: K.Still, t0: pic('lounge'), zoom: 1.12 }, hint: 'Pull the door open', html: `<div class="wall"><i></i><i></i><i></i><i></i><canvas width="720" height="1070"></canvas></div>` + say('We got our own front door.', '', 'one') + say('Come on in.', '630 Huronia Road, Unit 5', 'two'),
    live(c) {
      const wall = $(c.el, '.wall'), g = ($(c.el, '.wall canvas') as unknown as HTMLCanvasElement).getContext('2d')!, im = Array.from({ length: 22 }, (_, i) => { const e = new Image(); e.src = m(`door/${i}.webp`); return e })
      const h = Math.min(c.H * (tall ? .66 : .80), c.W * 1.42), sc = h / 1070; wall.style.setProperty('--s', String(sc)); wall.style.top = (tall ? c.H * .30 : c.H * .16) + 'px'; wall.style.left = (tall ? c.W / 2 - 372 * sc : c.W * .70 - 372 * sc) + 'px'
      let k = 0, to = 0, walk = 0, last = -1; const s = { t: 0, mine: false }
      return { enter() { k = to = walk = 0; s.t = 0; s.mine = false; c.el.classList.remove('in') }, tick(_, dt) {
        const t = auto(s, dt); if (!s.mine) to = t < .9 ? 0 : t < 3 ? .34 : 1; k = toward(k, to, dt, s.mine ? 14 : 3); const f = Math.round(cl(k) * 21); if (f !== last && im[f].complete && im[f].naturalWidth) { g.clearRect(0, 0, 720, 1070); g.drawImage(im[f], 0, 0, 720, 1070); last = f }
        if (k > .93) walk = Math.min(1, walk + dt / 1.7); const w = io(walk); wall.style.transform = `scale(${sc * (1 + w * w * 9)})`; wall.style.visibility = walk >= 1 ? 'hidden' : ''; c.place.zoom = mix(1.0, 1.16, w); c.el.classList.toggle('in', walk > .45); if (walk > .3) c.hush() },
        drag(dx) { s.mine = true; to = cl(to + Math.abs(dx) / (c.W * .55)) }, up() { if (to > .5) to = 1 } }
    } },

  { id: 'core', nav: '', month: 'June', place: { kind: K.Lake, t0: pic('two'), t1: pic('two-mask'), p: [0, 0, 0, 0] }, hint: tall ? '' : 'Drag around the hour', html: `<svg class="hour" viewBox="-110 -110 220 220">${Array.from({ length: 60 }, (_, i) => `<path d="M0-${i % 5 ? 101 : 98}V-107" transform="rotate(${i * 6})"/>`).join('')}</svg>` + say('One hour, all about you.', 'A yearly 60-minute evaluation, now part of the Longevity Membership.'),
    live(c) { const sv = $(c.el, 'svg') as unknown as SVGElement, k = [...sv.querySelectorAll('path')]; const s = { t: 0, mine: false }; let v = 0, to = 0, n = -1, cx = 0, cy = 0; const put = () => { const p = c.stage?.at(c.place, tall ? .48 : .765, tall ? .66 : .52) ?? [c.W / 2, c.H * .6]; cx = p[0]; cy = p[1]; const r = Math.min(c.W * .92, c.H * (tall ? .44 : .66)); sv.style.cssText = `left:${cx - r / 2}px;top:${cy - r / 2}px;width:${r}px;height:${r}px` }
      return { enter() { put(); s.t = 0; s.mine = false; v = to = 0 }, tick(_, dt) { const t = auto(s, dt); if (!s.mine) to = cl((t - .8) / 4.2); v = toward(v, to, dt, 9); const q = Math.round(v * 60); if (q !== n) { k.forEach((e, i) => e.classList.toggle('on', i < q)); if (s.mine && q % 5 === 0) c.plink(); n = q } c.place.p![0] = v * .85 }, drag(_x, _y, x, y) { s.mine = true; let a = Math.atan2(x - cx, cy - y) / 6.2832; if (a < 0) a += 1; if (Math.abs(a - to) < .5 || to === 0) to = a; else to = to > .5 ? 1 : 0 }, down(x, y) { c.stage?.drop(x, y, 1) }, resize: put } } },

  { id: 'hbot', month: 'September', place: { kind: K.Still, t0: pic('afloat', true) }, hint: 'Hold to breathe in', html: say('<span class="br a">Breathe in.</span><span class="br b">And out.</span>', 'Hyperbaric oxygen therapy arrived, with a partner clinic.'),
    live(c) { let z = 1, h = false, t = 0, held = false; return { enter() { t = 0; h = held = false; c.place.zoom = 1.001 }, tick(_, dt) { t += dt; const inn = held ? h : (t % 8) < 4; if (held && !h && t > 6) held = false; c.el.classList.toggle('out', !inn); z = toward(z, inn ? 1.09 : 1.0, dt, .9); c.place.zoom = z; c.place.cy = tall ? .8 : .7 }, down() { h = held = true; t = 0 }, up() { h = false; t = 0 } } } },

  { id: 'guides', month: 'October', place: P.plaster, hint: 'Drag to turn the books', html: say('Two books. Both free.', 'The Longevity and Menopause Protocols, free to read.') + `<div class="books">${[['longevity', 'The Optimal<br>Longevity<br>Protocol', '/optimal-longevity-protocol', 'Read Longevity'], ['menopause', 'The Optimal<br>Menopause<br>Protocol', '/optimal-menopause-protocol', 'Read Menopause']].map(b => `<div class="bk" data-w><div class="book"><div class="f" style="background-image:url(${m(`cover-${b[0]}.webp`)})"><strong>${b[1]}</strong><img alt="" src="${m('logo-light.png')}"></div><div class="sp ${b[0]}"></div><div class="pg"></div><div class="bkc ${b[0]}"></div></div>${link(site + b[2], b[3])}</div>`).join('')}</div>`,
    live(c) { const b = [...c.el.querySelectorAll<HTMLElement>('.book')], a = [0, 0], v = [0, 0]; let t = 0, w = -1; return { enter() { t = 0; a[0] = -200; a[1] = 220 }, tick(_, dt) { t += dt; b.forEach((e, i) => { if (w !== i) { const home = (i ? -30 : 26) + Math.sin(t * .8 + i * 2) * 7; let d = home - a[i]; while (d > 180) d -= 360; while (d < -180) d += 360; v[i] += d * dt * 5; v[i] *= Math.exp(-dt * 3.4); a[i] += v[i] * dt * 3 } e.style.transform = `rotateX(${-7}deg) rotateY(${a[i]}deg)` }) }, down(x, y) { w = tall && c.el.querySelector('.books')!.clientWidth < 1 ? 0 : x < c.W / 2 ? 0 : 1; if (!tall) { const r = b.map(e => e.getBoundingClientRect()); w = Math.abs(x - (r[0].left + r[0].width / 2)) < Math.abs(x - (r[1].left + r[1].width / 2)) ? 0 : 1 } void y }, drag(dx) { if (w >= 0) { a[w] += dx * .7; v[w] = dx * 4 } }, up() { w = -1 } } } },

  { id: 'cycle', month: 'October', dark: true, place: { kind: K.Still, t0: pic('dusk', true), zoom: tall ? 1 : 1.18, cx: .62, cy: 0 }, hint: 'Drag the moon', html: `<canvas class="moon"></canvas>` + say('Care for every phase.', 'Cycle &amp; Hormone Care opened its doors.'),
    live(c) { const cv = $(c.el, 'canvas') as unknown as HTMLCanvasElement, S = Math.min(c.W * .34, c.H * .24, 230), g = sheet(cv, S, S); const s = { t: 0, mine: false }; let d = 0, to = 0
      const tex = document.createElement('canvas'); { const n = 220; tex.width = tex.height = n; const q = tex.getContext('2d')!; q.fillStyle = '#F4EFE4'; q.fillRect(0, 0, n, n); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(150,146,136,${.05 + rnd() * .11})`; q.beginPath(); q.ellipse(n * (.12 + rnd() * .7), n * (.1 + rnd() * .75), n * (.04 + rnd() * .15), n * (.03 + rnd() * .12), rnd() * 3, 0, 7); q.fill() } for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(120,116,108,${.10 + rnd() * .12})`; q.beginPath(); q.arc(n * rnd(), n * rnd(), 1 + rnd() * 3.4, 0, 7); q.fill() } }
      const draw = (ph: number) => { const R = S / 2 - 1, C = S / 2; g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(C, C, R, 0, 7); g.clip(); g.fillStyle = 'rgba(120,150,170,.16)'; g.fillRect(0, 0, S, S); const w = Math.cos(ph * 6.2832); g.beginPath(); const right = ph < .5; g.arc(C, C, R, -Math.PI / 2, Math.PI / 2, !right); g.ellipse(C, C, Math.abs(w) * R, R, 0, Math.PI / 2, -Math.PI / 2, right ? w > 0 : w < 0); g.closePath(); g.save(); g.clip(); g.drawImage(tex, 0, 0, S, S); g.restore(); g.restore() }
      return { enter() { s.t = 0; s.mine = false; d = 0; to = 0 }, tick(_, dt) { const t = auto(s, dt); if (!s.mine) to = .06 + cl((t - .5) / 6) * .44; d = toward(d, to, dt, 8); draw(((d % 1) + 1) % 1); const u = cl(d, 0, 1), x = tall ? mix(.12, .70, u) : mix(.46, .68, u), y = (tall ? .47 : .38) - Math.sin(u * 3.14) * (tall ? .055 : .13); cv.style.transform = `translate(${c.W * x - S * (tall ? .1 : .5)}px,${c.H * y - S * .5}px)` }, drag(dx) { s.mine = true; to = cl(to + dx / (c.W * .9), .02, .98) } } } },

  { id: 'iron', nav: 'light', dark: !tall, month: 'November', place: { kind: K.Reveal, t0: pic('hillspale'), t1: pic('hills'), p: [0, 0, 0, 0], zoom: tall ? 1 : 1.13, cy: 1 }, hint: 'Rub the hills', html: say('Iron makes these hills red.', 'It does the same for blood. IV iron infusions began in November.'),
    live(c) { const r = rubber(c.W, c.H); c.place.t2 = { draw: r.cv }; const s = { t: 0, mine: false }; let px = 0, py = 0, sp = 0; const R = Math.min(c.W, c.H) * .15
      return { enter() { s.t = 0; s.mine = false }, tick(_, dt) { const t = auto(s, dt); if (!s.mine && t > .8 && t < 2.1) { const k = (t - .8) / 1.3; r.dab(c.W * mix(.05, 1, k), c.H * (.74 + Math.sin(k * 7) * .09), R * .8, .4); } sp += dt; if (sp > .05 && (s.mine || t < 9)) { sp = 0; r.spread(.94); c.stage?.touch(r.cv) } }, down(x, y) { s.mine = true; px = x; py = y; r.dab(x, y, R) }, drag(_x, _y, x, y) { r.line(px, py, x, y, R); px = x; py = y } } } },

  { id: 'steps', nav: tall ? 'light' : '', month: 'All year', place: { kind: K.Still, t0: pic('stones', true) }, hint: 'Drag to walk ahead', html: say('And a few more steps.', '') + `<ol class="steps">${['The Optimal Journal', 'A new website', 'A living screen in reception', 'Blood draws at the clinic', 'A film of the clinic', 'Our first evening talk'].map(x => `<li>${x}</li>`).join('')}</ol>`,
    live(c) { const li = [...c.el.querySelectorAll('li')]; let on = -1, t = 0, push = 0; return { enter() { t = -.7; on = -1; push = 0; li.forEach(e => e.className = ''); const v = c.stage?.video(c.place); if (v) { v.loop = false; v.currentTime = .001 } }, tick(_, dt) { push = toward(push, 0, dt, 2); t += dt * (1 + push); const v = c.stage?.video(c.place); if (v) { v.playbackRate = cl(.52 * (1 + push), .3, 2.4); if (v.ended) v.pause() } const n = Math.min(5, Math.floor(t / 1.75)); if (n !== on && n >= 0) { li.forEach((e, i) => e.className = i < n ? 'past' : i === n ? 'on' : ''); on = n; c.plink() } }, drag(dx, dy) { push = cl(push + (Math.abs(dx) + Math.abs(dy)) * .02, 0, 4) } } } },

  { id: 'mini', month: 'December', place: { kind: K.Film, t0: film('iso', 54, tall ? 2 : 1), contain: true, zoom: tall ? (innerWidth / innerHeight > .55 ? 1.16 : 1.36) : .94, at: tall ? [.5, .69] : [.69, .54], colour: [1, .988, .968] }, hint: 'Drag to turn it', html: say('The whole clinic, in your hand.', 'Every room, in miniature, from first light to lights out.').replace(/<\/div>$/, '<button type="button" class="enter" data-w>Step inside</button></div>'),
    live(c) { const n = tall ? 27 : 54; let f = 0, v = 0, h = false; const go = $(c.el, '.enter'); go.onclick = () => { const r = go.getBoundingClientRect(); c.plink(2); stepIn(r.left + r.width / 2, r.top + r.height / 2) }; const dusk = (on: boolean) => document.documentElement.classList.toggle('night', on)   // the lights go out: the words turn light
      return { enter() { f = 0; v = .4 }, tick(_, dt) { if (!h) { v = toward(v, .105, dt, 1.6); f += v * dt * n } f = ((f % n) + n) % n; c.place.frame = Math.floor(f); dusk(f / n > .765 && f / n < .90) }, leave() { document.documentElement.classList.remove('night') }, down() { h = true }, drag(dx) { f += -dx / c.W * n * .9; v = -dx * .03 }, up() { h = false } } } },

  { id: 'trt', nav: 'light', month: 'December', place: { kind: K.Film, t0: { frames: i => m(`rise/${tall ? 't' : 'w'}${i}.webp`), count: 42 }, frame: 0 }, hint: tall ? '' : 'Drag him to his feet', html: say('Testosterone therapy is here.', `Men's health at Optimal starts with a simple blood test. ${link(site + '/services/mens-health', 'See how it works')}`),
    live(c) { const s = { t: 0, mine: false }; let f = 0, to = 0; return { enter() { s.t = 0; s.mine = false; f = to = 0 }, tick(_, dt) { const m = c.stage?.film(c.place), t = auto(s, !m || m.here > .92 ? dt : 0); if (!s.mine) to = cl((t - 1.1) / 3.9); f = toward(f, to, dt, 14); c.place.frame = f * 41 }, drag(dx) { s.mine = true; to = cl(to + dx / (c.W * .7)) } } } },

  { id: 'marks', nav: 'light', month: 'January 2027', place: { kind: K.Still, t0: pic('start', true) }, hint: '', html: say('On your marks.', '', 'one light') + say('January<br>2027', 'Here is what comes next.', 'two'),
    live(c) { let t = 0; return { enter() { t = 0; c.el.classList.remove('in'); const v = c.stage?.video(c.place); if (v) { v.loop = false; v.pause(); v.currentTime = .001 } }, tick(_, dt) { t += dt; const v = c.stage?.video(c.place); if (v && t > 1.3 && v.paused && !v.ended) v.play().catch(() => {}); if (v && t < 1.3) v.pause(); c.el.classList.toggle('in', v ? v.currentTime > 3.2 || t > 7 : t > 2) } } } },

  { id: 'vo2', nav: tall ? 'light' : '', month: 'January 2027', place: { kind: K.Liquid, t0: pic('climb0'), t1: pic('climb1'), p: [0, 0, 0, 0] }, hint: 'Drag up to fill them', html: say('How much oxygen can you use?', 'VO<sub>2</sub> max testing starts in January.'),
    live(c) { const s = { t: 0, mine: false }; let v = 0, to = 0, sl = 0; return { enter() { s.t = 0; s.mine = false; v = to = 0 }, tick(_, dt) { const t = auto(s, dt); if (!s.mine) to = ease((t - .7) / 3.4); const o = v; v = toward(v, to, dt, 5); sl = toward(sl, cl(Math.abs(v - o) / Math.max(dt, .001) * 1.6), dt, 3); c.place.p![0] = v; c.place.p![1] = sl }, drag(dx, dy) { s.mine = true; to = cl(to + (-dy + dx * .4) / (c.H * .5)) } } } },

  { id: 'run', month: 'January 2027', place: { kind: K.Colour, colour: [.888, .914, .858] }, hint: 'Drag for speed', html: `<canvas class="fill"></canvas>` + say('How do you run?', 'The AI treadmill reads every stride. Starting in January.') + `<output class="speed" data-w><b>6.0</b> km/h</output>`,
    live(c) { const cv = $(c.el, 'canvas') as unknown as HTMLCanvasElement, g = sheet(cv, c.W, c.H), out = $(c.el, 'output b'), im = Array.from({ length: 7 }, (_, i) => { const e = new Image(); e.src = m(`run/${i}.webp`); return e }); let sp = 0, to = 6, ph = 0, x = 0, t = 0, h = false; const hh = c.H * (tall ? .50 : .66), ww = hh * 600 / 930, gy = c.H * .885
      const trail: { x: number; f: number; a: number }[] = []; let last = -1
      return { enter() { sp = 0; to = 6; t = 0; h = false }, tick(_, dt) { t += dt; if (!h) to = 6 + 9 * (.5 - .5 * Math.cos(Math.max(0, t - 1) * .55)); sp = toward(sp, to, dt, 3); ph += dt * (3.2 + sp * .62); x += sp * dt * c.H * .085; const f = Math.floor(ph) % 7; g.clearRect(0, 0, c.W, c.H)
        g.fillStyle = '#CFD9C6'; g.fillRect(0, gy - 3, c.W, c.H); g.strokeStyle = 'rgba(28,49,24,.55)'; g.lineWidth = 2; const st = 26; g.beginPath(); for (let k = -(x % st); k < c.W; k += st) { const major = Math.round((k + x) / st) % 5 === 0; g.moveTo(k, gy + 8); g.lineTo(k, gy + (major ? 26 : 16)) } g.stroke()
        const cx = c.W * (tall ? .5 : .68); if (f !== last) { trail.push({ x: 0, f, a: .16 }); last = f; if (trail.length > 5) trail.shift() } for (const q of trail) { q.x += sp * dt * c.H * .055; q.a *= Math.exp(-dt * 3.2); const e = im[q.f]; if (e.complete && sp > 8) { g.globalAlpha = q.a * cl((sp - 8) / 6); g.drawImage(e, cx - ww / 2 - q.x, gy - hh * .985, ww, hh) } } g.globalAlpha = 1
        g.fillStyle = 'rgba(28,49,24,.20)'; g.beginPath(); g.ellipse(cx, gy + 1, ww * .30, 6, 0, 0, 7); g.fill(); const e = im[f]; if (e.complete && e.naturalWidth) g.drawImage(e, cx - ww / 2, gy - hh * .985, ww, hh); out.textContent = sp.toFixed(1) }, drag(dx) { h = true; to = cl(to + dx * .055, .5, 20) } } } },

  { id: 'iv', month: 'January 2027', dark: true, place: { kind: K.Pool, t0: pic('float', true), p: [0, 1, 0, 0] }, hint: 'Touch the water', html: say('Wellness IVs.', 'Lie back. We start in January.'),
    live(c) { let a = 1.2; return { tick(t, dt) { a -= dt; if (a < 0 && !calm) { a = 3.4; c.stage?.drop(c.W * (.2 + .6 * ((t * .618) % 1)), c.H * .2, .6) } }, down(x, y) { c.stage?.drop(x, y, 1.2) }, drag(_x, _y, x, y) { c.stage?.drop(x, y, .5) } } } },

  { id: 'dash', month: 'January 2027', place: { kind: K.Film, t0: { frames: i => m(`tree/${tall ? 't' : 'w'}${i}.webp`), count: tall ? 43 : 41 }, frame: 0, cx: tall ? .5 : 1 }, hint: 'Drag to open it', html: say('Every year adds a ring.', 'Your new longevity dashboard opens in January.'),
    live(c) { const s = { t: 0, mine: false }, N = tall ? 42 : 40; let f = 0, to = 0; return { enter() { s.t = 0; s.mine = false; f = to = 0 }, tick(_, dt) { const m = c.stage?.film(c.place), ready = !m || m.here > .92, t = auto(s, ready ? dt : 0); if (!s.mine) to = cl((t - .7) / 4.6); f = toward(f, to, dt, 10); c.place.frame = f * N; c.el.classList.toggle('in', !m || m.showing > N * .80) }, drag(dx, dy) { s.mine = true; to = cl(to + (dx - dy) / (c.W * 1.1)) } } } },

  { id: 'labs', month: 'Later in 2027', lens: true, place: { kind: K.Still, t0: pic('tubes'), zoom: 1.06 }, hint: tall ? 'Hold to look closer' : '', html: say('And later, lab panels.', 'More answers from one visit.'),
    live(c) { let x = .5, to = .5, t = 0; return { tick(_, dt) { t += dt; x = toward(x, to + Math.sin(t * .5) * .25, dt, 3); c.place.cx = x; c.place.zoom = 1.06 + Math.sin(t * .35) * .02 }, drag(dx) { if (!tall) to = cl(to - dx / c.W, 0, 1) } } } },

  { id: 'drops', month: '', place: { kind: K.Drops, t0: pic('plaster'), t1: { url: m('drops.webp') }, p: [0, 0, 0, 0] }, hint: 'Drag to throw them', html: say('Every last drop.', matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Click one to go back in.' : 'Tap one to go back in.') + `<output class="name" aria-hidden="true"></output><ul class="again-list">${IN.map(([, n]) => `<li><button type="button">${n}</button></li>`).join('')}</ul>`,
    live(c) {
      const pad = tall ? 14 : 40, top = Math.max(c.H * (tall ? .30 : .36), $(c.el, '.say').offsetTop + $(c.el, '.say').offsetHeight + (tall ? 20 : 26)), b = new Beads(IN.length, { l: pad, r: c.W - pad, t: top, b: c.H - (tall ? 74 : 66) }, tall ? .56 : .60), tag = $(c.el, '.name'); let first = true, over = -1, lx = 0, ly = 0
      const dive = (k: number) => { b.swell[k] = 1; c.plink(2); c.to(IN[k][0], b.x[k], b.y[k]) }
      const point = (k: number) => { over = k; tag.classList.toggle('in', k >= 0); if (k >= 0) tag.textContent = IN[k][1] }
      c.el.querySelectorAll<HTMLButtonElement>('.again-list button').forEach((e, k) => { e.onclick = () => dive(k); e.onfocus = () => point(k); e.onblur = () => point(-1) })
      return {
        enter() { if (first) { b.rain(); if (calm) b.settle(); first = false } point(-1) },
        tick(_, dt) { b.tick(dt); for (let i = 0; i < b.n; i++) b.swell[i] = toward(b.swell[i], i === over || i === b.held ? 1.14 : 1, dt, 9); if (c.stage) b.pack(c.stage.beads, c.H); if (over >= 0) { const r = b.r[over] * b.swell[over]; tag.style.transform = `translate(${cl(b.x[over], 90, c.W - 90).toFixed(1)}px,${(b.y[over] - r - 12).toFixed(1)}px) translate(-50%,-100%)` } },
        move(x, y) { point(b.hit(x, y)) },
        down(x, y) { b.held = b.hit(x, y); b.hx = lx = x; b.hy = ly = y; if (b.held >= 0) point(b.held) },
        drag(_x, _y, x, y) { b.hx = x; b.hy = y; if (b.held < 0) { const dx = x - lx, dy = y - ly; for (let i = 0; i < b.n; i++) { const d = Math.hypot(x - b.x[i], y - b.y[i]); if (d < b.r[i] * 1.8) { b.ox[i] -= dx * .25; b.oy[i] -= dy * .25 } } } lx = x; ly = y },
        up() { b.held = -1; if (tall) point(-1) },
        tap(x, y) { const k = b.hit(x, y, 1.6); if (k < 0) return false; dive(k); return true },
      }
    } },

  { id: 'you', month: '', dark: true, place: { kind: K.Pool, t0: pic('lake'), t1: { draw: mine.cv }, p: [0, 0, 0, 0] }, hint: '', html: say('How was your 2026?', '', 'ask') + `<div class="pick" data-w>${['showed up', 'slept more', 'got stronger', 'asked for help', 'ran further', 'slowed down'].map(x => `<button type="button">I ${x}</button>`).join('')}</div><div class="share"><button type="button" class="go">Save my card</button></div>`,
    live(c) { let o = 0; c.el.querySelectorAll<HTMLButtonElement>('.pick button').forEach(b => b.onclick = () => { phrase = b.textContent!.slice(2); c.el.querySelectorAll('.pick button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); mine.paint(); c.stage?.touch(mine.cv); o = 0; c.el.classList.add('picked'); const r = b.getBoundingClientRect(); c.stage?.drop(c.W / 2, c.H * .33, 2); c.stage?.drop(r.left + r.width / 2, r.top + r.height / 2, 1.4); c.plink(2) }); const go = $(c.el, '.go') as HTMLButtonElement; go.onclick = async () => { go.disabled = true; go.textContent = 'Making it'; try { go.textContent = await makeCard(phrase) } catch { go.textContent = 'Try again' } go.disabled = false }
      return { enter() { if (phrase) { mine.paint(); c.stage?.touch(mine.cv) } }, tick(_, dt) { o = Math.min(1, o + dt * 1.1); c.place.p![0] = phrase ? io(o) : 0 }, down(x, y) { c.stage?.drop(x, y, 1) }, drag(_x, _y, x, y) { c.stage?.drop(x, y, .5) }, resize() { mine.paint(); c.stage?.touch(mine.cv) } } } },

  { id: 'thanks', month: '', place: P.cream(), hint: '', html: `<canvas class="fill"></canvas><div class="say end"><h2 data-w>Thank you for being here.</h2><p data-w>See you in January.</p><p class="links" data-w>${link('https://book.beoptimal.ca/', 'Book a visit')}${link(site, 'beoptimal.ca')}<button type="button" class="link again">Play it again</button></p><p class="small" data-w>Optimal, 630 Huronia Road, Unit 5, Barrie, ON. <span class="nb">(437) 370-0291</span><br>People shown are not patients.</p></div>`,
    live(c) { const d = new Dots($(c.el, 'canvas'), c.W, c.H), im = new Image(), S = Math.min(c.W * .62, c.H * (tall ? .36 : .37)); let ok = false; const X = c.W / 2 - S / 2, Y = c.H * (tall ? .10 : .09); im.onload = () => { d.shape(X, Y, S, S, g => g.drawImage(im, 0, 0, S, S)); ok = true; d.throwIn(c.W / 2, c.H / 2) }; im.src = m('symbol-green-nobg.png'); $(c.el, '.again').onclick = () => { location.hash = ''; location.reload() }
      return { enter() { if (ok) d.throwIn(c.W / 2, c.H / 2) }, tick: (_, dt) => d.tick(dt), move(x, y) { d.mx = x; d.my = y }, drag(_x, _y, x, y) { d.mx = x; d.my = y }, up() { d.mx = d.my = -999 } } } },
]
export type { Ctx, Live }
