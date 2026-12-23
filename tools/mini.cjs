// node isof.cjs still|film <t|w> <outdir> [part/of] : the clinic model with a locked camera, stepped on its own clock
const { chromium } = require('/Users/peterphua/Claude Code/longevity-exam-dashboard/tools/design-loop/node_modules/playwright-core'), fs = require('fs')
const [,, mode, shape, out, part = '0/1'] = process.argv, V = { t: [1440, 1800, 1], w: [2000, 1440, 1] }[shape]
const CLOCK = `(() => { let now = 0; const q = []; performance.now = () => now; window.requestAnimationFrame = cb => { q.push(cb); return q.length }; window.cancelAnimationFrame = () => {}; window.__step = ms => { now += ms; const r = q.splice(0); for (const cb of r) { try { cb(now) } catch (e) { console.error(e) } } } })()`
;(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const p = await (await b.newContext({ viewport: { width: V[0], height: V[1] }, deviceScaleFactor: V[2] })).newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.addInitScript(CLOCK)
  await p.goto('http://127.0.0.1:5388/?embed=1&view=model&quality=high&people=1&events=0&intro=0&pace=0&paused=1&t=9:30&px=12', { waitUntil: 'load' })
  for (let i = 0; i < 500; i++) { await p.evaluate('__step(1000/30)'); await p.waitForTimeout(20); if (await p.evaluate('!!(window.clinic && clinic.arrived && clinic.world.rig.sized)')) break }
  await p.addStyleTag({ content: '.hud,header,nav,button,#who,.chrome{opacity:0!important}' })
  const go = async (n = 1) => { for (let i = 0; i < n; i++) await p.evaluate('__step(1000/24)') }
  if (mode === 'keys') { console.log(await p.evaluate(`JSON.stringify(Object.keys(clinic.rig).map(k=>[k,typeof clinic.rig[k]==='number'?+clinic.rig[k].toFixed(3):typeof clinic.rig[k]]))`)); console.log(await p.evaluate(`document.body.innerHTML.slice(0,1500)`)) }
  if (mode === 'still') { for (const az of process.env.AZ.split(',')) { await p.evaluate(`clinic.rig.still=true;clinic.rig.gAz=${az};if('az' in clinic.rig)clinic.rig.az=${az};clinic.state.light=${+(process.env.HR || 10) * 60};0`); await go(40); await p.screenshot({ path: `${out}/${shape}_${az}.jpg`, type: 'jpeg', quality: 86, scale: 'css' }) } }
  if (mode === 'film') { const FPS = 30, N = 420, X = 16, az = { t: 3.6, w: 3.86 }[shape]
    const io = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, hour = u => u < .60 ? 7.7 + (17.4 - 7.7) * (u / .60) : u < .72 ? 17.4 + 2.2 * ((u - .60) / .12) : u < .87 ? 19.6 + 1.2 * ((u - .72) / .15) : 20.8 + (31.7 - 20.8) * io((u - .87) / .13)
    await p.evaluate(`clinic.rig.still=true;clinic.rig.gAz=clinic.rig.az=${az};clinic.state.speed=1;clinic.state.playing=true;0`); await go(50)
    await p.evaluate('clinic.seek(9,38);0'); await go(4); const t0 = Date.now()
    for (let i = 0; i < N + X; i++) { const u = (i % N) / N; const d = await p.evaluate(`clinic.state.light=${(hour(u) * 60).toFixed(3)};__step(1000/${FPS});document.getElementById('view').toDataURL('image/jpeg',.96)`); fs.writeFileSync(`${out}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(d.slice(23), 'base64')) }
    console.log(shape, N + X, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s') }
  await b.close() })().catch(e => { console.error(e); process.exit(1) })
