import { m } from './kit'
const load = (s: string) => new Promise<HTMLImageElement>((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s })
/** Draws the card on this device. Nothing is sent anywhere. */
export async function makeCard(phrase: string) {
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!; const [lake, logo] = await Promise.all([load(m('lake-t.webp')), load(m('logo-light.png'))]); await document.fonts.load('200px Castoro')
  const s = Math.max(W / lake.width, H / lake.height); g.drawImage(lake, (W - lake.width * s) / 2, (H - lake.height * s) / 2, lake.width * s, lake.height * s)
  const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d')!; q.textAlign = 'center'; q.fillStyle = '#FFFCF7'; let z = 210; const l2 = `I ${phrase}.`; q.font = `${z}px Castoro`; while (q.measureText(l2).width > W * .86) { z -= 4; q.font = `${z}px Castoro` } q.fillText('In 2026', W / 2, 800); q.fillText(l2, W / 2, 800 + z * 1.0)
  const sh = document.createElement('canvas'); sh.width = W; sh.height = H; const k = sh.getContext('2d')!; k.drawImage(t, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#04240F'; k.fillRect(0, 0, W, H)   // its shadow (Safari has no canvas filters)
  // lay the words in the water: each row slides with the ripple under it
  const rip = (y: number, x: number) => { const d = Math.hypot(x - W / 2, (y - 880)) ; return Math.sin(d * .052) * 5 * Math.exp(-Math.pow((d - 520) / 330, 2)) }
  for (const [dy, a, c] of [[10, .35, true], [0, 1, false]] as const) { g.globalAlpha = a; for (let x = 0; x < W; x += 4) { const o = rip(860, x); g.drawImage(c ? sh : t, x, 0, 4, H, x, dy + o, 4, H) } } g.globalAlpha = 1
  const lw = 330, lh = lw * logo.height / logo.width; g.drawImage(logo, (W - lw) / 2, H - 250, lw, lh)
  const blob = await new Promise<Blob>((r, j) => cv.toBlob(b => b ? r(b) : j(), 'image/jpeg', .92)), file = new File([blob], 'my-2026.jpg', { type: 'image/jpeg' })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'Shared' } catch (e) { if ((e as Error).name === 'AbortError') return 'Save my card' } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-2026.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'Saved'
}
