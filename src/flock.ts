import { cl, m, type Ctx } from './kit'
/** A flock crossing the sky. The birds were filmed on white, and the big picture's own shader takes the white for clear, so they cost the page nothing. */
export function flock(c: Ctx) {
  const p = c.place, v = () => c.stage?.flock(p); let on = false; p.t2 = { video: m('geese.mp4') }; p.p = [0, 0, 0, 0]; v()
  return {
    /** left, top and width of the strip of sky they cross; no width, no birds */
    lay(x: number, y: number, w: number) { p.birds = w ? [x, y, w, w * 156 / 880] : undefined },
    play(from = 0) { if (on) return; on = true; const q = v(); if (!q) return; try { q.currentTime = from } catch { /* not loaded yet */ } q.play().catch(() => {}) },
    stop() { on = false; p.p![2] = 0; v()?.pause() },
    tick(dt: number) { p.p![2] = p.birds ? cl(p.p![2] + (on ? dt / 1.4 : 0)) : 0 },
  }
}
