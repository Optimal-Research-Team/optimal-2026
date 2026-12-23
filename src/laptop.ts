import lid from './lid.json'
import type { Place } from './stage'
import { tall, calm, m, cl, toward, $, say, type Slide } from './kit'
/** A laptop opens, and the conversation on it is live: the screen's words are laid on the picture corner by corner, so they stay sharp. */
const N = lid.n, SIDE = tall ? 't' : 'w', [SW, SH] = tall ? [300, 200] : [640, 427]
const TALK: [boolean, string][] = [[true, 'Can I move my visit to Friday?'], [false, 'Yes, 9:30 is open. Want it?'], [true, 'Perfect, thank you.'], [false, 'You’re booked. See you Friday.']]
const icon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
const RAIL = [['Home', '<path d="M4 11 12 4l8 7v9H4z"/>'], ['Appointments', '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'], ['Messages', '<path d="M4 5h16v12H9l-5 4z"/>'], ['Services', '<path d="M5 19C5 9 11 5 20 4c0 9-4 14-13 13M5 20l7-8"/>'], ['Account', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.500 18.500c1.500-3 9.500-3 11 0"/>']]
/** the transform that lays a w by h box onto four corners: top left, top right, bottom right, bottom left */
function onto(w: number, h: number, q: number[][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, k = (dx1 * dy3 - dx3 * dy1) / D
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(8)).join()})`
}
export const messages = (place: Place): Slide => ({
  id: 'messages', month: 'January', place, hint: 'Drag to open and close it',
  html: say('You got a direct line.', 'Secure messages, straight to your care team.') + `<div class="lap"><canvas></canvas><div class="scr" style="width:${SW}px;height:${SH}px">`
    + `<div class="rail"><img alt="" src="${m('logo-light.png')}">${tall ? '<small>Sample conversation</small>' : `<b>Book a visit</b>${RAIL.map(([n, d]) => `<span${n === 'Messages' ? ' class="on"' : ''}>${icon(d)}${n}</span>`).join('')}`}</div>`
    + `<div class="chat">${tall ? '' : '<div class="who"><strong>Your care team</strong><small>Sample conversation</small></div>'}<div class="talk">${TALK.map(([me, w]) => `<q class="${me ? 'me' : ''}"><span>${w}</span>${me ? '' : '<i></i><i></i><i></i>'}</q>`).join('')}</div>${tall ? '' : '<div class="box">Message your care team</div>'}</div><div class="sheen"></div></div></div>`,
  live(c) {
    const box = $(c.el, '.lap'), cv = $(c.el, '.lap canvas') as unknown as HTMLCanvasElement, scr = $(c.el, '.scr'), q = [...c.el.querySelectorAll('q')], im = Array.from({ length: N }, (_, i) => { const e = new Image(); e.decoding = 'async'; return Object.assign(e, { n: i }) }), ok = (i: number) => im[i].complete && im[i].naturalWidth > 0
    ;[...im].sort((a, b) => rank(a.n) - rank(b.n)).forEach(e => { e.src = m(`laptop/${SIDE}${e.n}.webp`) })   // shut, open, then the ones between
    const g = cv.getContext('2d')!; let W = 0, H = 0, k = 0, v = 0, to = 0, t = 0, said = -1, mine = false, held = false, seen = '', talk = 0
    const lay = () => {
      const s = $(c.el, '.say'), top = tall ? s.offsetTop + s.offsetHeight + (c.H < 700 ? 12 : 8) : c.H * .045, end = c.H - (tall ? 62 : 50); W = tall ? Math.min(c.W * 1.40, (end - top) / lid.r * 1.03) : Math.min(c.W * .62, (end - top) / lid.r, 1500); H = W * lid.r
      const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * d); cv.height = Math.round(H * d); box.style.cssText = `width:${W}px;height:${H}px;left:${tall ? c.W / 2 - W * .443 : c.W * .665 - W / 2}px;top:${top + (end - top - H) * (tall ? .4 : .55)}px`; seen = '' }
    const paint = () => {
      const a = Math.round(cl(k) * (N - 1)), key = `${a} ${ok(a)}`; if (key === seen) return; seen = key
      let j = a; while (j > 0 && !ok(j)) j--; if (!ok(j)) return; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(im[j], 0, 0, cv.width, cv.height)
      const A = lid.q[j] as [number[], number[], number[], number[], number], face = A[4], on = face > .16; scr.style.opacity = cl((face - .16) / .42).toFixed(3); scr.style.visibility = on ? 'inherit' : 'hidden'
      if (on) scr.style.transform = onto(SW, SH, (A.slice(0, 4) as number[][]).map(([x, y]) => [x * W, y * H])) }
    const quiet = () => { q.forEach(e => e.className = e.className.replace(/ ?(in|said)\b/g, '')); said = -1; talk = 0 }
    lay()
    return {
      resize: lay,
      enter() { lay(); quiet(); t = 0; k = v = 0; to = 0; mine = held = false; if (calm) { k = to = 1; q.forEach(e => e.classList.add('in', 'said')); said = 9 } paint() },
      tick(_, dt) {
        t += dt; if (!mine && t > .55 && ok(N - 1)) to = 1
        if (held) k = toward(k, to, dt, 16); else { v += ((to - k) * 26 - v * 8.4) * dt; k += v * dt; if (k > 1.0) { k = 1; v *= -.12 } if (k < 0) { k = 0; v = 0 } if (Math.abs(to - k) < .0015 && Math.abs(v) < .012) { k = to; v = 0 } } paint()
        if (k > .86 && !calm) { talk += dt; const n = Math.floor((talk - .25) / 1.15); for (let i = Math.max(0, said + 1); i <= Math.min(n, 3); i++) { q[i].classList.add('in'); said = i; if (i) c.plink() } q.forEach((e, i) => { if (i <= said && (TALK[i][0] || talk - .25 - i * 1.15 > .72)) e.classList.add('said') }) } else if (k < .2 && said >= 0) quiet()
      },
      down() { mine = held = true; to = k; v = 0 }, drag(_dx, dy) { to = cl(to - dy / (c.H * .36)) }, up() { held = false; to = to < .34 ? 0 : 1; if (!to) c.plink(2) },
    }
  },
})
/** which picture to fetch first: shut and open, then every fourth, then the rest */
const rank = (i: number) => i === 0 ? 0 : i === N - 1 ? 1 : i % 4 === 0 ? 2 : i % 2 === 0 ? 3 : 4
