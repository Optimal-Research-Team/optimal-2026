import { m } from './kit'
/** Off until asked for: a quiet bed of music, and a note each time a stone lands. */
let ac: AudioContext | null = null, bus: GainNode, el: HTMLAudioElement | null = null, on = false, step = 0
const notes = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99]
export function sound(v: boolean) {
  on = v
  if (v && !ac) { ac = new AudioContext(); bus = ac.createGain(); bus.gain.value = .5; bus.connect(ac.destination) }
  if (v) { ac!.resume(); if (!el) { el = new Audio(m('bed.mp3')); el.loop = true; el.volume = .55 } el.play().catch(() => {}) } else el?.pause()
  return on
}
export function plink(k = 1) {
  if (!on || !ac) return; const t = ac.currentTime, f = notes[(step = (step + 3) % notes.length)] * (k > 1 ? .5 : 1), o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain()
  o.type = 'sine'; o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + 1.9)
  o2.type = 'triangle'; o2.frequency.value = f * 2.01; g2.gain.setValueAtTime(.06, t); g2.gain.exponentialRampToValueAtTime(.0006, t + .8); o.connect(g).connect(bus); o2.connect(g2).connect(bus); o.start(t); o2.start(t); o.stop(t + 2); o2.stop(t + 1)
}
document.addEventListener('visibilitychange', () => { if (!el || !on) return; if (document.hidden) el.pause(); else { ac?.resume(); el.play().catch(() => {}) } })
