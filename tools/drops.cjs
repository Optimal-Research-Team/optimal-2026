// The picture inside each water drop of the finale: every place photographed off the real page, without its words.
// node tools/drops.cjs <out dir>   (dev server running, CHROMIUM and PW set), then tools/drops.py puts them on one sheet
const { chromium } = require(process.env.PW)
const at = { members: 374, messages: 480, menopause: 470, inbody: 583, door: 512, core: 555, hbot: 610, guides: 540, cycle: 604, iron: 645, blood: 620, mini: 600, trt: 600, vo2: 615, run: 645, iv: 649, dash: 506, labs: 597 }
const wait = { menopause: 6200, inbody: 4000, door: 6500, core: 6000, iron: 6500, trt: 6000, vo2: 5200, dash: 7000, run: 3400, members: 3500 }
;(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); const ids = Object.keys(at).filter(x => !process.argv[3] || process.argv[3].split(',').includes(x))
  await Promise.all([0, 1, 2].map(async k => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage()
    for (const id of ids.filter((_, i) => i % 3 === k)) { await p.goto(`http://localhost:5287/?test&${id}#${id}`); await p.addStyleTag({ content: '#top,#nav,.say,.made,.ivwrap,.s-guides a{visibility:hidden!important}.s-door::before{display:none}' }); await p.waitForTimeout(wait[id] || 2600); await p.screenshot({ path: `${process.argv[2]}/${id}.png`, clip: { x: 0, y: Math.min(at[id] - 195, 454), width: 390, height: 390 } }) } }))
  await b.close(); console.log(ids.length) })()
