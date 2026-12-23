import type { Stage } from './stage'
/** A phone's browser paints flat bars above and below the page. They take the colour of the picture's own edges, so the sky goes all the way up and the ground all the way down.
    iPhone Safari takes those colours from whatever plain element lies in front along each edge, if it is more than ten pixels tall, and it never looks at the live picture. So two strips lie there for it, coloured but masked out: Safari sees them, we do not. */
const over = (a: number[], b: number[], k: number) => a.map((v, n) => v + (b[n] - v) * k)
export function bars(sky: HTMLElement, ground: HTMLElement, theme: HTMLMetaElement) {
  let next = 0, seen = -1, was = '', page = ''; const worn: number[][] = [[], []]
  return {
    /** a page has just opened: look at once */
    open() { next = 0 },
    tick(ms: number, stage: Stage, id: string, el: Element) {
      if (ms < next) return; next = ms + 500
      const root = document.documentElement.classList, look = `${id} ${el.className} ${root}`; if (stage.count === seen && look === was) return; was = look
      const e = stage.edges(); seen = stage.count
      if (id === 'door') { if (!root.contains('roof')) e[0] = e[1] = [234, 230, 219]; else if (el.classList.contains('in')) e[0] = over(e[0], [20, 36, 17], .8) }
      if (id === 'thanks' || id === 'year') e[1] = over(e[1], [3, 42, 25], .66)
      if (root.contains('nav-light')) e[1] = over(e[1], [14, 27, 12], ['year', 'thanks', 'iv'].includes(id) ? .36 : .52)      // the shade under the arrows (#nav::before)
      const near = id === page ? 9 : 2; page = id
      e.forEach((v, n) => { if (v.every((q, j) => Math.abs(q - worn[n][j]) < near)) return; worn[n] = v; const s = `rgb(${v.map(Math.round).join()})`; if (n) ground.style.backgroundColor = s; else sky.style.backgroundColor = document.body.style.backgroundColor = theme.content = s })
    },
  }
}
