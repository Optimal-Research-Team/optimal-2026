/** Pictures are unpacked away from the page's own thread. That work used to happen at the moment a picture was first shown, which is exactly when the page should be moving. */
export type Bits = ImageBitmap | HTMLImageElement
const nap = (ms: number) => new Promise(r => setTimeout(r, ms))
async function image(src: string) { const im = new Image(); im.src = src; await im.decode(); return im }
async function unpack(b: Blob): Promise<Bits> { try { return await createImageBitmap(b) } catch { const u = URL.createObjectURL(b); try { return await image(u) } finally { URL.revokeObjectURL(u) } } }
async function fetched(url: string, signal?: AbortSignal) { for (let miss = 1; ; miss++) try { const r = await fetch(url, { signal }); if (!r.ok) throw r.status; return await r.blob() } catch (e) { if (signal?.aborted || miss > 3) throw e; await nap(500 * miss) } }   // a phone in a lift: ask again
export async function picture(url: string, signal?: AbortSignal, from?: HTMLImageElement): Promise<Bits> { if (from) try { await from.decode(); return await createImageBitmap(from) } catch { /* the usual way, then */ } return unpack(await fetched(url, signal)) }

/** A run of pictures that is played or dragged through. All of them are kept as they came, small; only those around the one on show are unpacked. */
export class Strip {
  private raw: (Blob | undefined)[]; private open = new Map<number, Bits | null>(); private at = -1; n = 0
  /** `first`: the order to fetch them in */
  constructor(private urls: string[], first = urls.map((_, i) => i), private span = 7) {
    this.raw = urls.map(() => undefined); const q = [...first], next = async (): Promise<void> => { const i = q.shift(); if (i === undefined) return; try { this.raw[i] = await fetched(urls[i]); this.n++; if (this.at < 0 || i === 0 || i === urls.length - 1 || Math.abs(i - this.at) <= this.span) this.turn(Math.max(0, this.at)) } catch { /* its neighbour stands in */ } return next() }
    for (let k = 0; k < 6; k++) next()
  }
  /** 0 to 1: how much has arrived */
  get here() { return this.n / this.urls.length }
  has(i: number) { return !!this.open.get(i) }
  peek(i: number) { return this.open.get(i) }
  private turn(i: number) {
    this.at = i; for (const [k, b] of this.open) if (b && Math.abs(k - i) > this.span + 3 && k && k !== this.urls.length - 1) { if ('close' in b) b.close(); this.open.delete(k) }
    const want = [i, 0, this.urls.length - 1]; for (let d = 1; d <= this.span; d++) want.push(i + d, i - d)
    for (const k of want) if (this.raw[k] && !this.open.has(k)) { this.open.set(k, null); unpack(this.raw[k]!).then(b => { this.open.set(k, b) }, () => this.open.delete(k)) }
  }
  /** the picture at i, or the nearest one that is unpacked; [picture, its number] */
  get(i: number): [Bits, number] | undefined { if (i !== this.at) this.turn(i); for (let d = 0; d < this.urls.length; d++) for (const k of [i - d, i + d]) { const b = this.open.get(k); if (b) return [b, k] } }
}
