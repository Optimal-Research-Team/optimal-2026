import { K } from './stage'
import { tall, low, calm, pic, cl, io, toward, $, say, type Slide } from './kit'
import { flock } from './flock'
import { Tree, tally, states, STATE, ASPECT } from './tree'
/** The new longevity dashboard's own opening screen, with its sample results: 39 pins on a tree, over three years. */
const YEAR = [2024, 2025, 2026], N = YEAR.map((_, y) => tally(y)), S = YEAR.map((_, y) => states(y).sort((a, b) => (b ?? 0) - (a ?? 0)))
export const dash: Slide = {
  id: 'dash', month: 'January 2027', place: { kind: K.Still, t0: pic('meadow'), cy: 1 }, hint: 'Drag through the years',
  html: `<canvas class="geese"></canvas><canvas class="tree"></canvas>` + say('39 markers, <em>one tree.</em>', 'Your new longevity dashboard opens in January. Sample results shown.')
    + `<div class="tally" data-w><p class="n"><b>10</b> of 39 at target</p><p class="up">Up from 4 in 2024</p><div class="bar">${N[2].map((_, k) => `<i class="q${k}"></i>`).join('')}</div><ul>${STATE.map((n, k) => `<li><b></b><span class="q${k}">${n}</span></li>`).join('')}</ul></div>`
    + `<div class="yrs">${YEAR.map((y, i) => `<button type="button" data-w aria-pressed="false"><b>${y}</b><span class="g">${S[i].map(s => `<i class="q${s}"></i>`).join('')}</span><span class="c">${N[i][0]} at target</span></button>`).join('')}</div><output class="name tag" aria-hidden="true"></output>`,
  live(c) {
    const cv = $(c.el, '.tree') as unknown as HTMLCanvasElement, tree = new Tree(cv), tag = $(c.el, '.tag'), yr = [...c.el.querySelectorAll<HTMLButtonElement>('.yrs button')], bar = [...c.el.querySelectorAll<HTMLElement>('.bar i')], num = [...c.el.querySelectorAll<HTMLElement>('.tally li b')], big = $(c.el, '.tally .n b'), up = $(c.el, '.tally .up')
    const sky = $(c.el, '.geese') as unknown as HTMLCanvasElement, geese = flock(sky)
    let t = 0, wait = 0, to = 0, mine = false, at = -1, drag = false
    const lay = () => {   // the tree takes the room between the words and the years
      const a = $(c.el, '.say').getBoundingClientRect(), b = $(c.el, '.yrs'), top = tall ? $(c.el, '.say').offsetTop + $(c.el, '.say').offsetHeight + 4 : c.H * (low ? .10 : .13), end = b.offsetTop - (tall ? 8 : low ? 10 : 26), room = end - top, w = tall ? Math.min(c.W * .97, room / ASPECT) : Math.min(c.W - a.right - (low ? 40 : 150), room / ASPECT * 1.02, 1120)
      const x = tall ? (c.W - w) / 2 : c.W * .665 - w / 2, y = top + (room - w * ASPECT) * (tall ? .5 : .42); tree.lay(c.W, c.H, x, y, w); if (tall) { const h = c.W * .92 * 156 / 880, gap = y - top + 10; sky.style.top = `${top + Math.max(0, gap - h) * .5}px`; sky.style.display = gap < h * .7 ? 'none' : '' } }
    const show = (y: number) => { if (y === at) return; at = y; yr.forEach((e, i) => e.setAttribute('aria-pressed', String(i === y))); bar.forEach((e, k) => { e.style.flexGrow = String(N[y][k]); num[k].textContent = String(N[y][k]) }); big.textContent = String(N[y][0]); up.textContent = y ? `Up from ${N[0][0]} in 2024` : 'The first assessment' }
    yr.forEach((e, i) => e.onclick = () => { mine = true; to = i; c.plink(); c.hush() })
    lay(); show(0)
    return {
      resize: lay,
      enter() { lay(); t = calm ? 9 : 0; wait = 0; to = calm ? 2 : 0; mine = drag = false; tree.year = to; tree.age = -1; tree.grow = tree.tilt = tree.label = 0; tree.hot = -1; at = -1; show(to); tag.classList.remove('in'); if (!calm) geese.play(1) },
      leave() { geese.stop() },
      tick(_, dt) {
        wait += dt; if (tree.here > .9 || wait > 5) t += dt; geese.tick()
        tree.grow = cl((t - .3) / 1.35); tree.tilt = io((t - 1.35) / 1.6) - (calm ? 0 : .06 * io((t - 8) / 3) * (.5 - .5 * Math.cos((t - 8) * .55))); tree.age = t - 2.3; tree.label = (t - 2.7) / .6
        if (!mine) to = t > 6.6 ? 2 : t > 4.5 ? 1 : 0
        if (drag) tree.year = toward(tree.year, to, dt, 14); else tree.year += cl(to - tree.year, -dt / 1.05, dt / 1.05)
        show(Math.round(tree.year)); tree.draw()
        if (tree.hot >= 0) { const q = tree.about(tree.hot); if (q) { tag.style.transform = `translate(${cl(q.x, 120, c.W - 120).toFixed(1)}px,${(q.y - 16).toFixed(1)}px) translate(-50%,-100%)` } }
      },
      move(x, y) { const k = tree.year % 1 ? -1 : tree.hit(x, y); if (k === tree.hot) return; tree.hot = k; tag.classList.toggle('in', k >= 0); if (k >= 0) { const q = tree.about(k)!; tag.textContent = at === 2 ? `${q.name}, ${q.value}` : q.name } },
      down() { t = Math.max(t, 4.4); mine = drag = true; to = tree.year; tree.hot = -1; tag.classList.remove('in') }, drag(dx) { to = cl(to + dx / (c.W * (tall ? .36 : .22)), 0, 2) }, up() { drag = false; to = Math.round(to); c.plink() },
    }
  },
}
