/** A phone or laptop that cannot keep up draws fewer pixels, rather than fewer frames.

    watching ──too many slow frames──▶ comparing (a fifth fewer pixels) ──it helped──▶ watching
                                          └──two cuts have bought nothing──▶ settled, at full sharpness: a phone in Low Power Mode is held at 30 frames a second whatever it draws */
export class Pace {
  is: 'watching' | 'comparing' | 'settled' = 'watching'; q = 1
  private slow = 0; private warm = 0; private mean = .016; private before = 0; private vain = 0; private ups = 0
  private cut(q: number) { this.q = q; this.slow = 0; this.warm = 1.2; return q }
  /** one drawn frame took `s` seconds; gives the new sharpness, or nothing */
  frame(s: number): number | undefined {
    if (this.is === 'settled') return
    if (s > .2 || (this.warm += s) < 2.5) { this.mean = Math.min(s, .2); return }
    this.mean += (s - this.mean) * .04; this.slow += ((s > .024 ? 1 : 0) - this.slow) * .03
    if (this.is === 'comparing' && this.warm > 4.3) { this.is = 'watching'; if (this.mean <= this.before * .88) this.vain = 0; else if (++this.vain > 1) { this.is = 'settled'; return this.cut(1) } }
    if (this.is === 'watching' && this.slow > .55 && this.q > .5) { this.is = 'comparing'; this.before = this.mean; return this.cut(this.q * .8) }
  }
  /** a slow moment, such as the first pictures arriving, is not held against it: twice, on a new page, it may try to be sharper again */
  page(): number | undefined { if (this.is === 'watching' && this.q < 1 && this.slow < .04 && this.warm > 5 && this.ups < 2) { this.ups++; return this.cut(Math.min(1, this.q / .8)) } }
}
