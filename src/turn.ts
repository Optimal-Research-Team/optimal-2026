/** Which page is on screen and what is on its way. There is one value and one function that moves it on; the screen only follows it (main.ts), so two pages can never be half open at once.

      resting ──ask/step──▶ fetching ──arrived──▶ opening ──opened──▶ resting
                               │  back, or the page we are on: called off         ▲
                               └──────────────────────────────────────────────────┘ */
type Spot = { x?: number; y?: number }                     // where the finger was: the ring opens from there
export type Turn = { at: number; /** the page of drops to go back to, or -1 */ home: number } & Spot & ({ is: 'resting' } | { is: 'fetching'; to: number } | { is: 'opening'; from: number })
export type Event_ =
  | ({ is: 'ask'; to: number; home?: number } & Spot)      // a named page
  | ({ is: 'step'; by: 1 | -1 } & Spot)                    // on or back
  | { is: 'arrived'; to: number }                          // its picture is here
  | { is: 'opened' }                                       // the ring has reached the corners
export const rest = (at: number, home = -1): Turn => ({ is: 'resting', at, home })
/** a visitor who stepped into a drop, and has not gone back yet */
export const away = (s: Turn) => s.home >= 0 && s.at !== s.home

export function turn(s: Turn, e: Event_, count: number): Turn {
  switch (e.is) {
    case 'ask': {
      if (e.to < 0 || e.to >= count) return s
      const home = e.home ?? s.home
      if (e.to === s.at) return s.is === 'fetching' ? rest(s.at, home) : home === s.home ? s : { ...s, home }
      if (s.is === 'fetching' && s.to === e.to) return s
      return { is: 'fetching', at: s.at, to: e.to, home, x: e.x, y: e.y }
    }
    case 'step':
      if (s.is === 'fetching') return e.by < 0 ? rest(s.at) : s      // one more tap must not skip the page on its way; back calls it off
      return turn({ ...s, home: -1 }, { is: 'ask', to: away(s) ? s.home : s.at + e.by, x: e.x, y: e.y }, count)
    case 'arrived': return s.is === 'fetching' && s.to === e.to ? { is: 'opening', at: s.to, from: s.at, home: s.home, x: s.x, y: s.y } : s
    case 'opened': return s.is === 'opening' ? rest(s.at, s.home) : s
  }
}
