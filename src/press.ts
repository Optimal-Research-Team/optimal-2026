/** One finger, from touching down to letting go: a tap turns the page, a drag or a long press plays with what lies on it. */
export type Press =
  | { is: 'up' }
  | { is: 'down'; id: number; x: number; y: number; t: number; /** something was being written when it came down */ wrote: boolean }
  | { is: 'playing'; id: number; x: number; y: number; t: number; wrote: boolean; lx: number; ly: number; /** held still so far */ still: boolean }
export const UP: Press = { is: 'up' }
const SLIP = 9, HOLD = 320, SLOW = 700
export const move = (p: Press, x: number, y: number): Press => {
  if (p.is === 'up') return p; const far = Math.hypot(x - p.x, y - p.y) > SLIP
  if (p.is === 'down') return far ? { ...p, is: 'playing', lx: p.x, ly: p.y, still: false } : p
  return far && p.still ? { ...p, still: false } : p
}
export const hold = (p: Press, now: number): Press => p.is === 'down' && now - p.t > HOLD ? { ...p, is: 'playing', lx: p.x, ly: p.y, still: true } : p
export type Verdict = 'nothing' | 'on' | 'back' | 'swipe on' | 'swipe back' | 'put the keyboard away'
/** what letting go means. `plays`: a drag does something on this page */
export function lift(p: Press, x: number, y: number, now: number, page: { W: number; first: boolean; plays: boolean; cancelled: boolean }): Verdict {
  if (p.is === 'up' || page.cancelled) return 'nothing'
  if (p.is === 'playing') {
    const dx = x - p.x; if (!page.plays && !p.still && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(y - p.y) * 1.4) return dx < 0 ? 'swipe on' : 'swipe back'
    if (!p.still || now - p.t > SLOW) return 'nothing'                 // a slow press is still a tap
  }
  return p.wrote ? 'put the keyboard away' : p.x < page.W * .3 && !page.first ? 'back' : 'on'
}
