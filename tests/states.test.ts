// npm test: the three small machines that decide what a tap does, which page is open, and how sharp the picture is
import test from 'node:test'
import assert from 'node:assert/strict'
import { turn, rest, away, type Turn, type Event_ } from '../src/turn.ts'
import { UP, move, hold, lift, type Press } from '../src/press.ts'
import { Pace } from '../src/pace.ts'
const N = 24, run = (s: Turn, ...e: Event_[]) => e.reduce((a, b) => turn(a, b, N), s), on: Event_ = { is: 'step', by: 1 }, back: Event_ = { is: 'step', by: -1 }, opened: Event_ = { is: 'opened' }, got = (to: number): Event_ => ({ is: 'arrived', to })

test('a page is fetched, opened, and then rests', () => {
  const a = run(rest(3), { ...on, x: 10, y: 20 }); assert.deepEqual(a, { is: 'fetching', at: 3, to: 4, home: -1, x: 10, y: 20 })
  const b = run(a, got(4)); assert.equal(b.is, 'opening'); assert.equal(b.at, 4); assert.equal(b.x, 10); assert.deepEqual(run(b, opened), rest(4)) })
test('tapping again while a page loads neither skips it nor stacks two', () => { const s = run(rest(3), on, on, on); assert.equal(s.is === 'fetching' && s.to, 4); assert.equal(run(s, got(4), opened).at, 4) })
test('back calls off a page that is still loading, and a late picture changes nothing', () => { const s = run(rest(3), on, back); assert.deepEqual(s, rest(3)); assert.equal(run(s, got(4)), s) })
test('a late picture for another page is ignored', () => { const s = run(rest(3), on, { is: 'ask', to: 9 }); assert.equal(run(s, got(4)), s); assert.equal(run(s, got(9)).at, 9) })
test('asking for the page we are on calls off the one on its way', () => assert.deepEqual(run(rest(3), on, { is: 'ask', to: 3 }), rest(3)))
test('a tap while the ring is still travelling starts from the new page', () => { const s = run(rest(3), on, got(4), on); assert.equal(s.is, 'fetching'); assert.equal(s.at, 4); assert.equal(s.is === 'fetching' && s.to, 5) })
test('the first and the last page have nothing beyond them', () => { for (const [s, e] of [[rest(0), back], [rest(N - 1), on], [rest(5), { is: 'ask', to: -1 }]] as const) assert.deepEqual(run(s, e), s) })
test('stepping into a drop, then any tap, comes back to the drops once', () => {
  const s = run(rest(22), { is: 'ask', to: 6, home: 22 }, got(6), opened); assert.ok(away(s)); const b = run(s, on, got(22), opened); assert.deepEqual(b, rest(22)); assert.ok(!away(b)); assert.equal(run(b, on, got(23)).at, 23)
  assert.equal(run(s, back, got(22), opened).at, 22) })
test('no order of events ever leaves the story, or opens a page that was not asked for', () => {
  let r = 9; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  for (let k = 0; k < 400; k++) { let s = rest(Math.floor(rnd() * N)); for (let j = 0; j < 60; j++) { const d = rnd(), e: Event_ = d < .35 ? on : d < .5 ? back : d < .62 ? { is: 'ask', to: Math.floor(rnd() * (N + 4)) - 2, home: rnd() < .4 ? 22 : undefined } : d < .85 ? got(s.is === 'fetching' && rnd() < .8 ? s.to : Math.floor(rnd() * N)) : opened, was = s; s = turn(s, e, N)
    assert.ok(s.at >= 0 && s.at < N); if (s.at !== was.at) assert.ok(was.is === 'fetching' && was.to === s.at && s.is === 'opening'); if (s.is === 'fetching') assert.notEqual(s.to, s.at) } } })

const down = (x = 200, wrote = false): Press => ({ is: 'down', id: 1, x, y: 300, t: 0, wrote }), page = { W: 390, first: false, plays: true, cancelled: false }
test('a tap goes on; on the left it goes back, but not from the first page', () => { assert.equal(lift(down(), 200, 300, 90, page), 'on'); assert.equal(lift(down(40), 40, 300, 90, page), 'back'); assert.equal(lift(down(40), 40, 300, 90, { ...page, first: true }), 'on') })
test('a drag plays, and does not turn the page', () => { const p = move(down(), 240, 300); assert.equal(p.is, 'playing'); assert.equal(lift(p, 300, 300, 400, page), 'nothing') })
test('where a drag has nothing to play with, it turns the page', () => { const p = move(down(), 150, 300); assert.equal(lift(p, 100, 305, 200, { ...page, plays: false }), 'swipe on'); assert.equal(lift(p, 300, 305, 200, { ...page, plays: false }), 'swipe back'); assert.equal(lift(p, 210, 420, 200, { ...page, plays: false }), 'nothing') })
test('a slow press is still a tap; a long hold is play', () => { assert.equal(hold(down(), 300).is, 'down'); const p = hold(down(), 330); assert.equal(p.is === 'playing' && p.still, true); assert.equal(lift(p, 201, 300, 600, page), 'on'); assert.equal(lift(p, 201, 300, 900, page), 'nothing') })
test('a tap beside the writing puts the keyboard away', () => assert.equal(lift(down(200, true), 200, 300, 90, page), 'put the keyboard away'))
test('a touch the phone takes away means nothing', () => { assert.equal(lift(down(), 200, 300, 90, { ...page, cancelled: true }), 'nothing'); assert.equal(lift(UP, 0, 0, 0, page), 'nothing') })

const play = (p: Pace, s: (q: number) => number, secs: number) => { for (let t = 0; t < secs;) { const d = s(p.q); t += d; p.frame(d) } }
test('a fast screen keeps every pixel', () => { const p = new Pace(); play(p, () => 1 / 60, 30); assert.equal(p.q, 1) })
test('a slow chip gets fewer pixels until it keeps up', () => { const p = new Pace(); play(p, q => .034 * q * q, 40); assert.ok(p.q < 1 && .034 * p.q * p.q <= .0245, String(p.q)) })
test('held at 30 frames a second whatever it draws, the sharp picture comes back for good', () => { const p = new Pace(); play(p, () => 1 / 30, 40); assert.equal(p.is, 'settled'); assert.equal(p.q, 1) })
test('one slow moment is forgiven on a later page', () => { const p = new Pace(); play(p, () => .034, 5); assert.ok(p.q < 1); play(p, () => 1 / 60, 12); p.page(); p.page(); assert.ok(p.q > .8) })
