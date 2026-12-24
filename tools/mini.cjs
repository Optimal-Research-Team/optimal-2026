// The clinic in miniature, filmed for the December page: one day from morning to lamps-on, seen by a camera that never moves.
//   node tools/mini.cjs still <t|w> <out dir>              HR=10,17.4,20 : one picture at each hour, to set the camera by
//   node tools/mini.cjs film  <t|w> <out dir> [part/of]    436 frames; tools/mini.py cuts them into the loop
// CLINIC is where the clinic viewer is running (its dev server, or the live site). PW and CHROMIUM as for the other tools.
// Its clock is stepped here, a thirtieth of a second a frame, so the film does not care how long a frame takes to draw.
const { chromium } = require(process.env.PW || '/Users/peterphua/Claude Code/longevity-exam-dashboard/tools/design-loop/node_modules/playwright-core'), fs = require('fs')
const [,, mode, shape, out, part = '0/1'] = process.argv, V = { t: [1200, 1500], w: [2000, 1440] }[shape], [mine, of] = part.split('/').map(Number)
const SITE = process.env.CLINIC || 'https://optimal-research-team.github.io/optimal-clinic-iso-site/'
// where the camera stands: how far round and how high (degrees), and how much of the whole floor's fit it keeps
const AT = { t: { az: 208, el: 40, near: .85 }, w: { az: 221, el: 35, near: .86 } }[shape]
const CLOCK = `(() => { let now = 0; const q = []; performance.now = () => now; window.requestAnimationFrame = cb => { q.push(cb); return q.length }; window.cancelAnimationFrame = () => {}; window.__step = ms => { now += ms; const r = q.splice(0); for (const cb of r) { try { cb(now) } catch (e) { console.error(e) } } } })()`
const FPS = 30, N = 420, X = 16                                    // the loop, and the frames folded over its start
const io = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2
const hour = u => u < .60 ? 7.7 + (17.4 - 7.7) * (u / .60) : u < .72 ? 17.4 + 2.2 * ((u - .60) / .12) : u < .87 ? 19.6 + 1.2 * ((u - .72) / .15) : 20.8 + (31.7 - 20.8) * io((u - .87) / .13)
;(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const p = await (await b.newContext({ viewport: { width: V[0], height: V[1] }, deviceScaleFactor: 1 })).newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.addInitScript(CLOCK)
  // the shade of a passing cloud falls on the paper round the model as well, and the page carries the picture's edge on to the edge of the screen: it would draw streaks
  await p.route(/\.js(\?|$)/, async r => { const a = await r.fetch(), t = await a.text(); r.fulfill({ response: a, body: t.replaceAll('1.0 - uCloud *', '1.0 - 0.0 *') }) })
  await p.goto(SITE + '?embed=1&look=new&view=model&quality=high&people=1&events=0&weather=snow&intro=0&pace=0&paused=1&day=' + (process.env.DAY || 3) + '&t=9:30&px=12', { waitUntil: 'load' })
  for (let i = 0; i < 900; i++) { await p.evaluate('__step(1000/30)'); await p.waitForTimeout(20); if (await p.evaluate('!!(window.clinic && clinic.arrived && clinic.world.rig.sized)')) break }
  await p.addStyleTag({ content: '#app > *:not(#stage):not(canvas){visibility:hidden!important} #view{-webkit-mask-image:none!important;mask-image:none!important}' })
  const go = async n => { for (let i = 0; i < n; i++) await p.evaluate('__step(1000/24)') }
  // a camera held still, with the front of house's own walls standing (the viewer's hands-free camera, given one place to be)
  await p.evaluate(`(() => { const r = clinic.rig, az = ${AT.az} * Math.PI / 180, el = ${AT.el} * Math.PI / 180, f = r.fitFor('whole', az, el), g = { az, el, ppm: f.ppm * ${AT.near}, x: f.target.x, z: f.target.z, fit: f.fit, room: null, front: true, fast: false }; r.guide = () => g })();0`); await go(90)
  // the pigeons keep the day's own clock, which stands at half past nine while the light goes round to night: without them none peck about in the dark
  await p.evaluate(`clinic.people.wild = false;0`)
  const seek = process.env.AT || '14,50'
  if (mode === 'still') for (const h of (process.env.HR || '10').split(',')) { await p.evaluate(`clinic.seek(${seek});clinic.state.light=${h * 60};0`); await go(24); await p.screenshot({ path: `${out}/${shape}_${h}.jpg`, type: 'jpeg', quality: 90 }) }
  if (mode === 'film') { await p.evaluate(`clinic.state.speed=1;clinic.state.playing=true;clinic.seek(${seek});0`); await go(4); const t0 = Date.now(), from = Math.floor(mine * (N + X) / of), to = Math.floor((mine + 1) * (N + X) / of)
    // (a part starts from the same minute as the whole and steps through the frames before its own without keeping them)
    for (let i = 0; i < to; i++) { const u = (i % N) / N, keep = i >= from; const d = await p.evaluate(`clinic.state.light=${(hour(u) * 60).toFixed(3)};__step(1000/${FPS});${keep ? "document.getElementById('view').toDataURL('image/jpeg',.96)" : "''"}`); if (keep) fs.writeFileSync(`${out}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(d.slice(23), 'base64')) }
    console.log(shape, part, from, to, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s') }
  await p.unrouteAll({ behavior: 'ignoreErrors' }); await b.close(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) })
