import { calm } from './kit'

/** the clinic itself, live: the 3-D model with its little people going about a made-up day. Loaded only when somebody steps in. */
const URL_ = 'https://optimal-research-team.github.io/optimal-clinic-iso-site/?view=model&people=1&events=1&t=10:00'
let el: HTMLElement | null = null, was: Element | null = null, at = '50% 50%'
export const inside = { on: false, full: false, change(_on: boolean) { /* main.ts listens here */ } }

export function stepIn(x: number, y: number) {
  if (el) return; was = document.activeElement; at = `${x}px ${y}px`; const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  el = document.createElement('div'); el.id = 'inside'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The clinic in 3-D')
  el.innerHTML = `<button type="button" class="out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m6.5-6.5L4 12l6.5 6.5"/></svg>Back to your year</button><div class="wait"><p>Opening the doors</p><i></i><small>This takes a few seconds the first time.</small></div>`
  // the address goes on before the frame joins the page: set afterwards, Safari counts it as a step of its own and the back button lands on an empty frame
  const f = document.createElement('iframe'); f.title = 'The Optimal clinic in 3-D. A simulated day, not live clinic data.'; f.allow = 'fullscreen'; f.src = URL_; const mine = el; f.onload = () => settle(f, mine, 0)
  el.style.clipPath = `circle(0px at ${at})`; document.body.append(el); void el.offsetWidth; el.style.clipPath = `circle(${Math.ceil(R) + 4}px at ${at})`
  inside.on = true; inside.change(true); setTimeout(() => { if (!el) return; el.append(f); el.querySelector<HTMLElement>('.out')!.focus({ preventScroll: true }) }, calm ? 0 : 120); setTimeout(() => { if (el) inside.full = true }, 1000)
  el.querySelector<HTMLElement>('.out')!.onclick = leave
  history.pushState({ inside: 1 }, '')
}
/** Our own words stay up until the model says it is standing. It builds itself for some seconds on a first visit, and the page can do nothing else meanwhile. */
function settle(f: HTMLIFrameElement, e: HTMLElement, n: number) {
  if (e !== el) return
  let app: HTMLElement | null | undefined; try { app = f.contentDocument?.getElementById('app') } catch { /* another address: it cannot be asked */ }
  if (app?.dataset.state === 'loading' && n < 300) setTimeout(settle, 150, f, e, n + 1); else e.classList.add('ready')
}
/** close at once, then take our own step out of the history */
function leave() { stepOut(); history.back() }
/** the phone's own back button, Escape and the button on the page all come through here */
function stepOut() {
  if (!el) return; const e = el; el = null; inside.on = inside.full = false; e.style.clipPath = `circle(0px at ${at})`; e.classList.add('going'); inside.change(false); (was as HTMLElement | null)?.focus?.({ preventScroll: true })
  setTimeout(() => { e.remove() }, calm ? 0 : 620)
}
addEventListener('popstate', stepOut)
addEventListener('keydown', e => { if (el) { if (e.key === 'Escape') leave(); e.stopImmediatePropagation() } }, true)
