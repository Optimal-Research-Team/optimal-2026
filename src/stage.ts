import { picture, type Bits } from './pictures'
/* One full-screen WebGL picture. It shows a "place", and when the story moves on a stone lands in the water where you
   tapped and the next place opens inside the ring. Everything that is read (words, links) stays in the DOM above it. */

export const enum K { Still, Pool, Lake, Reveal, Liquid, Fog, Film, Colour, Drops, Flute }

export type Pic = { url?: string; /** the page's own first picture, already on its way */ from?: HTMLImageElement; video?: string; draw?: HTMLCanvasElement; frames?: (i: number) => string; count?: number; /** lay the next frame over this one between steps */ smooth?: boolean }
export interface Place {
  kind: K
  t0?: Pic; t1?: Pic; t2?: Pic
  cx?: number; cy?: number; zoom?: number; contain?: boolean; at?: [number, number]   // contain: where the middle of the picture stands on screen
  colour?: [number, number, number]
  p?: [number, number, number, number]
  frame?: number
  still?: Pic                  // what stands in where nothing can move
  birds?: [number, number, number, number]   // a flock on t2, filmed on white: left, top, width, height in px; p[2] is how plainly it shows
}

const VERT = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`

const FRAG = `#version 300 es
precision highp float; precision highp int;
in vec2 v; out vec4 o;
uniform float uS, uT, uR; uniform vec2 uC; uniform vec4 uD[8];
uniform int kA, kB; uniform vec4 fA, fB, pA, pB; uniform vec3 cA, cB;
uniform vec4 uL, uB[20], uG; uniform vec3 uV; uniform float uQ;
uniform sampler2D a0, a1, a2, b0, b1, b2;

float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }

// rings from every stone still travelling: xy = push, z = slope toward the light
vec3 rings(vec2 q, float sq){
  vec3 s = vec3(0.);
  for(int i=0;i<8;i++){ float age = uT-uD[i].z; if(uD[i].w<=0. || age<0. || age>4.5) continue;
    vec2 d = (q-uD[i].xy)*vec2(1., sq); float l = length(d)+1e-4, e = l-age*.36;
    float w = sin(e*78.)*exp(-abs(e)*(e>0.?46.:13.))*exp(-age*1.05)*uD[i].w*smoothstep(0.,.05,l);
    s.xy += d/l*w; s.z += w*dot(d/l, vec2(-.6,-.8)); }
  return s; }

// a drop of water resting on the glass: n is the spot inside it, -1..1
vec3 bead(vec3 c, vec2 n, float l){
  float rim = smoothstep(.70,1.,l); vec2 L = normalize(vec2(-.5,-.86));
  c *= 1.-rim*(.40-.34*dot(n,-L));                                   // the edge goes dark, more so toward the light
  c += smoothstep(.52,.94,l)*(1.-smoothstep(.94,1.,l))*smoothstep(.35,1.,dot(n/max(l,.001),-L))*vec3(.40,.42,.36);   // light gathers at the far side
  vec2 g = (n-L*.62)*mat2(.86,.5,-.5,.86); float w = smoothstep(.19,.13,abs(g.x))*smoothstep(.085,.045,abs(g.y+g.x*g.x*1.4));   // the window
  c += w*.62; vec2 g2 = n-L*-.70; c += smoothstep(.09,.0,length(g2*vec2(1.,1.5)))*.30;
  return c; }

// a tree outside the window moves in the wind: its near leaves (red) and far ones (green) fall on the wall
vec3 shade(sampler2D t1, vec2 q, float k){
  float s = min(uS,1.25), a = sin(uT*.42)*.030+sin(uT*.93)*.010, b = sin(uT*.35+1.3)*.022; vec2 c = vec2(uS,0.), e = (q-c)/max(s,.60);
  vec2 u = mat2(cos(a),sin(a),-sin(a),cos(a))*e*.92+vec2(1.,0.)+vec2(sin(uT*.6)*.008,0.), w = mat2(cos(b),sin(b),-sin(b),cos(b))*e*.80+vec2(1.,0.);
  float n = texture(t1,u).r*step(0.,u.x)*step(u.y,1.), f = texture(t1,w).g*step(0.,w.x)*step(w.y,1.); return 1.-k*(1.-(1.-n)*(1.-f*.62))*vec3(.33,.31,.35); }

vec3 place(int k, sampler2D t0, sampler2D t1, sampler2D t2, vec4 f, vec4 p, vec3 c, vec2 uv, vec2 q){
  vec2 t = uv*f.xy+f.zw;
  if(k==7) return c - (noise(q*420.)-.5)*.012;
  if(k==0 && p.w>0.) return texture(t0, t).rgb*shade(t1, q, p.w);
  if(k==0 || k==6){ vec3 c0 = texture(t0, t).rgb; if(uQ>0.){ vec2 px = .8/vec2(textureSize(t0,0)); vec3 av = (texture(t0,t+vec2(px.x,0)).rgb+texture(t0,t-vec2(px.x,0)).rgb+texture(t0,t+vec2(0,px.y)).rgb+texture(t0,t-vec2(0,px.y)).rgb)*.25; c0 += clamp((c0-av)*uQ,-.07,.07); }
    if(p.z>0.){ vec2 g = (uv-uG.xy)/uG.zw; if(g.x>0. && g.x<1. && g.y>0. && g.y<1.) c0 = mix(c0, vec3(.204,.259,.188), clamp((.933-texture(t2,g).g)*1.457,0.,1.)*.92*p.z*smoothstep(0.,.09,g.x)*smoothstep(1.,.91,g.x)); }   // dark birds on white: the white is taken for clear
    return c0; }
  if(k==9){                                        // a view behind a sheet of fluted glass: p = a reed's width, how far the glass has slid, how strong, one pixel
    vec2 d = vec2(.956,-.292); float W = p.x, X = p.w, s = (dot(q,d)+p.y)/W, id = floor(s), h = s-id, k2 = p.z*(.78+.22*sin(id*1.7)), x = h*W, r = W-x;
    vec2 off = d*(h-.5)*W*.9*k2 + vec2(0., sin(id*2.31)*5.33*X*k2); vec3 col = texture(t0, clamp((uv+off/vec2(uS,1.))*f.xy+f.zw, .002, .998)).rgb;
    float e = x/X, g = r/X, lip = 1.-smoothstep(.75,1.6,e), seam = 1.-smoothstep(.5,1.4,g), bow = sin(h*3.14159);
    float calm = mix(.26, 1., smoothstep(.42,.80,uv.y));   // the edges of the glass stay quiet behind the words
    col *= (1.-.42*k2*calm*seam)*(1.-.20*k2*calm*exp(-g/9.))*(1.+.16*k2*(bow-.5)); col += vec3(1.,.98,.94)*k2*calm*(lip*.30+.07*exp(-e/8.)); return col*.97; }
  if(k==8){                                        // the whole year, a drop for each place
    vec3 col = texture(t0,t).rgb; if(p.w>0.) col *= shade(t2, q, p.w); float sh = 0., glow = 0.;
    for(int i=0;i<20;i++){ vec4 b = uB[i]; if(b.z<=0.) continue; vec2 e = (q-b.xy)/b.z-vec2(.13,.24); float s = length(e);
      if(s<1.5){ sh = max(sh, smoothstep(1.28,.62,s)); glow = max(glow, smoothstep(.75,.0,length(e-vec2(.30,.52)))); } }
    col *= 1.-sh*.36*(1.-p.y); col += glow*sh*vec3(.16,.17,.12)*(1.-p.y); col = mix(col, vec3(1.,.988,.968), p.z);
    for(int i=0;i<20;i++){ vec4 b = uB[i]; if(b.z<=0.) continue; vec2 n = (q-b.xy)/b.z; float an = atan(n.y,n.x), l = length(n)*(1.+(.012*sin(an*3.+uT*1.7+b.w*2.)+.007*sin(an*5.-uT*2.3+b.w))*(1.-p.y)); if(l>=1.02) continue;
      vec2 cq = clamp(.5+n*mix(.385,.50,l*l*l),.008,.992); vec3 c1 = texture(t1,(vec2(mod(b.w,5.),floor(b.w/5.+.001))+cq)/vec2(5.,4.)).rgb;
      c1 = mix(c1, vec3(.173,.306,.145), p.x); float e = max(.0016/b.z,.004);
      col = mix(col, mix(bead(c1,n,min(l,1.)), c1, p.y), 1.-smoothstep(1.-e*2.,1.,l)); }
    return col; }
  if(k==1){                                        // looking straight down into water
    vec3 r = rings(q, 1.);
    vec2 sw = vec2(noise(q*5.+uT*.22)-.5, noise(q*5.-uT*.19+9.)-.5);
    vec2 d = r.xy*.020 + sw*.012;
    float wet = 1.;
    if(p.y>.5){ wet = 1.-texture(t1,t).r; d = (d+sw*.010)*wet; wet *= 1.-texture(t1,t+d*f.xy).r; d *= wet; }                 // whoever floats here lies still; only the water moves
    vec3 col = texture(t0, t+d*f.xy).rgb; col *= 1.+r.z*.55*wet;
    if(p.y>.5){ float n = noise(q*7.+vec2(uT*.16,-uT*.11)), g = noise(q*13.-vec2(uT*.13,uT*.19)); col += wet*pow(1.-abs(n-g),14.)*vec3(.030,.052,.034); }   // light wandering over it
    if(p.w>0.){ float s = p.z, z = s*s; vec2 c = vec2(.5,p.w), dt = r.xy*(.026+.10*s) + sw*(.006+.13*s), u2 = c+(uv-c)*(1.+z*.42)+dt;   // words a visitor writes: they float, then go down; p.z is how deep, p.w how high up they lie
      vec4 w = texture(t1,u2); if(s>0.) for(int i=0;i<6;i++){ float an = float(i)*1.0472; w += texture(t1,u2+vec2(cos(an)/uS,sin(an))*z*.016); } if(s>0.) w /= 7.;
      float up = (1.-z)*p.x, sh = 0.; for(int i=0;i<8;i++){ float an = float(i)*.7854+.4; sh += texture(t1, u2-vec2(.004,.010)*(1.-s)+vec2(cos(an)/uS,sin(an))*(i%2==0?.010:.0045)).a; } col *= 1.-sh*.125*.46*up*(1.-w.a);
      col = mix(col, mix(vec3(.62,.80,.86), min(w.rgb/max(w.a,.02),vec3(1.))*vec3(1.,.988,.968), 1.-s)*(1.+r.z*.35), w.a*up*.97); return col; }
    if(p.x>0.){ vec2 dt = r.xy*.034 + sw*.010; vec2 o = vec2(.010,.014)*(1.-.62*p.z), so = o*.34; float w = texture(t1, uv+dt).a, sh = .25*(texture(t1, uv+dt-o-so).a+texture(t1, uv+dt-o+so).a+texture(t1, uv+dt-o+vec2(so.x,-so.y)).a+texture(t1, uv+dt-o-vec2(so.x,-so.y)).a);   // p.z: how close the words lie to the bottom; smaller words, a closer shadow
      col *= 1.-sh*.44*p.x*(1.-w); col = mix(col, vec3(1.,.988,.968)*(1.+r.z*.35), w*p.x*.97); }
    return col; }
  if(k==2){                                        // standing at the shore
    float m = texture(t1, t).r; vec3 r = rings(q, 3.4)*m;
    float y = max(t.y-.45, 0.); vec2 d = r.xy*vec2(.012,.030);
    d += m*vec2(sin(t.y*(260.-y*170.)+uT*1.5)*.0011 + (noise(vec2(q.x*7., q.y*46.+uT*.6))-.5)*.0052, (noise(vec2(q.x*9.+uT*.3, q.y*60.-uT*.7))-.5)*.0036);
    vec3 col = texture(t0, t+d).rgb*(1.+r.z*.4);
    vec3 eve = col*mix(vec3(1.), vec3(.93,.74,.74), smoothstep(0.,1.,p.x)); return mix(col, eve, p.x); }
  if(k==3){                                        // rub the colour back in
    float r = texture(t2, uv).r; float n = noise(q*9.)*.45+noise(q*31.)*.33+noise(q*96.)*.22;
    float m = smoothstep(.34,.66, r+(n-.5)*1.05*(1.-r)*smoothstep(.0,.12,r)+p.x*1.4-(1.-uv.y)*.001);
    vec3 a = texture(t0,t).rgb, b = texture(t1,t).rgb; float e = m*(1.-m)*4.; return mix(a,b,m)*(1.-e*.10); }
  if(k==4){                                        // liquid climbing behind glass
    float s = 1.-p.x + (sin(q.x*9.+uT*1.7)*.006 + sin(q.x*17.-uT*2.3)*.0035)*(1.+p.y*5.);
    float m = smoothstep(-.0022,.0022, t.y-s); vec3 r = rings(q,1.);
    return mix(texture(t0,t).rgb, texture(t1,t+r.xy*.01*m).rgb, m); }
  // k==5: a fogged window onto the lake
  float r = max(texture(t2, uv).r, p.x*(1.05-.35*noise(q*4.)*(1.-p.x)));
  float g = noise(q*190.)*.5 + noise(q*90.)*.5;
  float clear = smoothstep(.30,.62, r+(g-.5)*.22*step(.02,r));
  float bead = 0.; vec2 fr = vec2(0.), off = vec2(0.);
  for(int j=0;j<2;j++){ float sc = j==0 ? 62. : 27.; vec2 cell = q*mat2(.83,-.56,.56,.83)*sc; vec2 id = floor(cell), g2 = fract(cell)-.5; float rd = h21(id+float(j)*17.); vec2 o2 = (vec2(h21(id+3.),h21(id+7.))-.5)*.72;
    float b = smoothstep(.17*rd+.03, .02, length(g2-o2))*step(j==0?.50:.80,rd)*(1.-clear); if(b>bead){ bead=b; fr=g2; off=o2*2.; } }
  vec3 sharp = texture(t0, t + (fr-off*.5)*bead*.05).rgb;
  vec3 mist = textureLod(t0, t+(g-.5)*.006, 5.2).rgb; mist = mix(mist, vec3(.90,.915,.92), .50+.10*noise(q*3.))+(g-.5)*.022;
  float edge = clear*(1.-clear)*4.;
  return mix(mix(mist, sharp, clear), sharp*1.02, bead*.55) - edge*.05; }

void main(){
  vec2 q = v*vec2(uS,1.); vec2 uv = v; float m = 1., spec = 0.;
  if(uR>=0.){
    vec2 d = q-uC; float l = length(d)+1e-4; vec2 n = d/l;
    float wob = (noise(n*3.+uT*.8)-.5)*.030*smoothstep(0.,.3,uR);
    float e = uR+wob-l, w = sin(e*44.)*exp(-abs(e)*(e<0.?22.:7.5));
    vec2 push = n*w*.034*smoothstep(0.,.04,l); uv -= push/vec2(uS,1.); q -= push;
    m = smoothstep(-.004,.004,e); spec = w*dot(n,vec2(-.55,-.83)); }
  // a drop carried by the cursor or the finger: it magnifies whatever it passes over
  vec2 ln = vec2(0.); float ll = 2.; vec2 lq = q;
  if(uL.w>.001){ vec2 d = q-uL.xy; float sp = uV.z; vec2 dir = uV.xy; d = vec2(dot(d,dir)/(1.+sp), dot(d,vec2(-dir.y,dir.x))*(1.+sp*.7)); d = vec2(d.x*dir.x-d.y*dir.y, d.x*dir.y+d.y*dir.x); ln = d/(uL.z*uL.w); ll = length(ln);
    if(ll<1.){ float k = mix(.56,1.02,ll*ll*ll*ll); vec2 to = uL.xy+(q-uL.xy)*k; uv += (to-q)/vec2(uS,1.); q = to; } }
  uv = clamp(uv, 0., 1.); vec3 col;
  if(m<=0.) col = place(kA,a0,a1,a2,fA,pA,cA,uv,q);
  else if(m>=1.) col = place(kB,b0,b1,b2,fB,pB,cB,uv,q);
  else col = mix(place(kA,a0,a1,a2,fA,pA,cA,uv,q), place(kB,b0,b1,b2,fB,pB,cB,uv,q), m);
  col *= 1.+spec*.22; col += max(spec,0.)*.05;
  if(uL.w>.001){ if(ll<1.) col = mix(col, bead(col,ln,ll), smoothstep(1.,.985,ll)); else col *= 1.-.20*smoothstep(1.32,.9,length((lq-uL.xy)/(uL.z*uL.w)-vec2(.10,.16)))*uL.w; }
  col += (h21(gl_FragCoord.xy*.7317+fract(uT*7.13)*61.)-.5)*.022;      // a breath of film grain, which also keeps skies smooth
  o = vec4(col,1.); }`

type Source = Bits | HTMLCanvasElement
class Tex {
  t: WebGLTexture; w = 1; h = 1; ready = false; el?: Source; dirty = true; vid?: HTMLVideoElement
  imgs?: HTMLImageElement[]; at = -1; private waiters: (() => void)[] = []; private off = new AbortController(); private news = false; private shown = -1; private tells = false; private mixer?: HTMLCanvasElement
  constructor(private gl: WebGL2RenderingContext, public pic: Pic, private mip: boolean) {
    this.t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([232, 237, 226, 0]))
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v)
    if (pic.draw) { this.el = pic.draw; this.ready = true; this.w = pic.draw.width; this.h = pic.draw.height }
    else if (pic.frames) {
      this.imgs = Array.from({ length: pic.count! }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.dataset.src = pic.frames!(i); return im })
      this.imgs[0].onload = () => { this.take(this.imgs![0]); this.done() }; this.imgs[0].src = this.imgs[0].dataset.src!; this.fill()
    } else {
      if (pic.url) picture(pic.url, this.off.signal, pic.from).then(b => this.take(b), () => {}).then(() => this.done())
      if (pic.video) this.reel(pic.video)
    }
  }
  private reel(src: string) {
    const v = this.vid = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.src = src
    const tell = () => { this.news = this.tells = true; v.requestVideoFrameCallback(tell) }; if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(tell)
    for (const e of ['seeked', 'pause', 'loadeddata']) v.addEventListener(e, () => { this.news = true })
  }
  private fill() {                                 // every fourth frame first, so a drag works long before the last one lands
    const n = this.imgs!.length, order: number[] = []
    for (const s of [4, 2, 1]) for (let i = 0; i < n; i += s) if (!order.includes(i)) order.push(i)
    let k = 1; const next = () => { const i = order[k++]; if (i === undefined) return; const im = this.imgs![i]; im.onload = im.onerror = next; im.src = im.dataset.src! }
    for (let j = 0; j < 5; j++) next()
  }
  private take(el: Source) { this.el = el; if (!this.running) [this.w, this.h] = 'naturalWidth' in el ? [el.naturalWidth, el.naturalHeight] : [el.width, el.height]; this.dirty = true }
  private done() { this.ready = true; this.waiters.splice(0).forEach(f => f()) }
  whenReady() { return this.ready ? Promise.resolve() : new Promise<void>(r => this.waiters.push(r)) }
  play(on: boolean) { const v = this.vid; if (!v) return; if (on) v.play().catch(() => {}); else v.pause() }
  /** how much of a run of pictures has arrived, 0 to 1, and which of them is really showing */
  get here() { return this.imgs ? this.imgs.filter(e => e?.src && e.complete && e.naturalWidth > 0).length / this.imgs.length : 1 }
  get showing() { return this.at }
  frame(i: number) {
    if (!this.imgs) return
    let k = Math.max(0, Math.min(this.imgs.length - 1, Math.round(i)))
    const ok = (j: number) => this.imgs![j]?.src && this.imgs![j].complete && this.imgs![j].naturalWidth > 0
    if (!ok(k)) { let d = 1; while (d < this.imgs.length && !ok(k - d) && !ok(k + d)) d++; k = ok(k - d) ? k - d : ok(k + d) ? k + d : -1 }
    if (k < 0) return
    if (this.pic.smooth) {
      const j = Math.max(0, Math.min(this.imgs.length - 1, i)), a = Math.floor(j), u = Math.round((j - a) * 16) / 16
      if (ok(a) && ok(Math.min(a + 1, this.imgs.length - 1))) {
        if (a + u === this.at) return; const im = this.imgs[a], c = this.mixer ??= Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight }), g = c.getContext('2d')!
        g.globalAlpha = 1; g.drawImage(im, 0, 0); if (u) { g.globalAlpha = u; g.drawImage(this.imgs[a + 1], 0, 0) } this.at = a + u; this.take(c); return
      }
    }
    if (k !== this.at) { this.at = k; this.take(this.imgs[k]) }
  }
  private get running() { const v = this.vid; return !!v && v.readyState >= 2 && v.currentTime > 0 }
  /** is there anything here that the chip has not been given yet? A film counts only when it has really moved to another frame. */
  get stale() { return this.running ? this.news || Math.abs(this.vid!.currentTime - this.shown) > (this.tells ? .12 : .03) : this.dirty && !!this.el }
  bind(unit: number) {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.t); if (!this.stale) return
    if (this.running) { const v = this.vid!; this.news = false; this.shown = v.currentTime; this.w = v.videoWidth; this.h = v.videoHeight; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); return }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.el as TexImageSource); this.dirty = false
    if (this.mip) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D) }
    if (this.el && 'close' in this.el) { this.el.close(); this.el = undefined }       // the chip has it now; ten megabytes less to carry
  }
  free() { this.off.abort(); this.gl.deleteTexture(this.t); if (this.el && 'close' in this.el) this.el.close(); if (this.vid) { this.vid.pause(); this.vid.removeAttribute('src'); this.vid.load() } this.imgs?.forEach(i => { i.onload = i.onerror = null; i.removeAttribute('src') }) }
}

/** kinds that move by themselves: water, liquid, drops of water, and leaves in the wind */
const stirs = (p: Place) => p.kind === K.Pool || p.kind === K.Lake || p.kind === K.Liquid || p.kind === K.Drops || (p.kind === K.Still && (p.p?.[3] ?? 0) > 0)
const wet = (p: Place) => p.kind === K.Pool || p.kind === K.Lake || p.kind === K.Liquid
const NAMES = ['uS', 'uT', 'uR', 'uC', 'uD', 'uL', 'uB', 'uG', 'uV', 'uQ', 'kA', 'kB', 'fA', 'fB', 'pA', 'pB', 'cA', 'cB', 'a0', 'a1', 'a2', 'b0', 'b1', 'b2'] as const
const NONE = [0, 0, 0, 0] as const, CREAM = [1, .988, .968] as const

export class Stage {
  gl: WebGL2RenderingContext; ok = true
  private u = {} as Record<typeof NAMES[number], WebGLUniformLocation | null>
  private tex = new Map<string, Tex>(); private drawn = new Map<HTMLCanvasElement, Tex>(); private blank: Tex
  lens: [number, number, number, number] = [0, 0, 0, 0]; lv: [number, number, number] = [1, 0, 0]; beads = new Float32Array(80); q = 1; private wide = matchMedia('(hover: hover) and (pointer: fine)').matches
  private drops = new Float32Array(32); private di = 0; private last = -99
  a: Place; b: Place; r = -1; c: [number, number] = [0, 0]; t = 0; w = 1; h = 1
  /** how many pictures have been drawn so far */
  count = 0
  private up: Promise<void>; private can = false
  constructor(public cv: HTMLCanvasElement, first: Place) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })
    if (!gl) throw new Error('no webgl2')
    this.gl = gl; this.a = this.b = first
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const p = gl.createProgram()!, v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); this.up = this.wake(p, f)
    const e = document.createElement('canvas'); e.width = e.height = 2; this.blank = new Tex(gl, { draw: e }, false)
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); this.ok = false; document.documentElement.classList.add('flat') })
    this.size(); new ResizeObserver(() => { if (cv.clientHeight && (Math.abs(cv.clientHeight - this.h) > 1 || Math.abs(innerWidth - this.w) > 1)) this.size() }).observe(cv)   // whenever its box changes, measure again
  }
  /** the chip prepares its program by itself while the pictures arrive; asking for it too early would hold up the page */
  private async wake(p: WebGLProgram, f: WebGLShader) {
    const gl = this.gl, side = gl.getExtension('KHR_parallel_shader_compile'), t = performance.now()
    while (side && !gl.isContextLost() && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR) && performance.now() - t < 6000) await new Promise(r => setTimeout(r, 12))
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.ok = false; throw new Error(gl.getProgramInfoLog(p) || gl.getShaderInfoLog(f) || 'link') }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0)
    for (const n of NAMES) this.u[n] = gl.getUniformLocation(p, n)
    ;(['a0', 'a1', 'a2', 'b0', 'b1', 'b2'] as const).forEach((n, i) => gl.uniform1i(this.u[n], i)); this.can = true
  }
  private tx(p: Pic | undefined, mip = false): Tex {
    if (!p) return this.blank
    if (p.draw) { let t = this.drawn.get(p.draw); if (!t) this.drawn.set(p.draw, t = new Tex(this.gl, p, false)); return t }
    const k = key(p); let t = this.tex.get(k); if (!t) this.tex.set(k, t = new Tex(this.gl, p, mip)); return t
  }
  touch(cv: HTMLCanvasElement) { const t = this.drawn.get(cv); if (t) t.dirty = true }
  /** everything a place needs before it can be shown */
  load(pl: Place): Promise<unknown> { return Promise.all([this.up, ...[pl.t0, pl.t1].filter(Boolean).map((p, i) => this.tx(p, pl.kind === K.Fog && i === 0).whenReady())]) }
  play(pl: Place, on: boolean) { if (pl.t0?.video) this.tx(pl.t0).play(on) }
  video(pl: Place) { return pl.t0?.video ? this.tx(pl.t0).vid : undefined }
  flock(pl: Place) { return pl.t2?.video ? this.tx(pl.t2).vid : undefined }
  film(p: Place) { const t = this.tx(p.t0, p.kind === K.Fog); return { here: t.here, showing: t.showing } }
  /** let go of pictures that are far from where the reader is */
  prune(keep: Place[]) { const ks = new Set(keep.flatMap(p => [p.t0, p.t1, p.t2]).filter(Boolean).map(p => key(p!))); for (const [k, t] of this.tex) if (!ks.has(k)) { t.free(); this.tex.delete(k) } }
  size() {
    const w = innerWidth, h = this.cv.clientHeight || innerHeight; let d = Math.min(devicePixelRatio || 1, 2); d = Math.min(d, Math.sqrt((this.wide ? 5.4e6 : 2.6e6) / (w * h))) * this.q
    this.w = w; this.h = h; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.gl.viewport(0, 0, this.cv.width, this.cv.height); this.wipe()
  }
  /** whatever is on screen, draw it again */
  wipe() { this.was[0] = NaN }
  drop(x: number, y: number, k = 1) { this.drops.set([x / this.h, y / this.h, this.t, k], this.di * 4); this.di = (this.di + 1) % 8; this.last = this.t }
  private fit(p: Place, t: Tex): [number, number, number, number] {
    const S = this.w / this.h, T = t.w / t.h, z = p.zoom ?? 1; let x = 1, y = 1
    if (p.contain ? S < T : S > T) y = T / S; else x = S / T
    x /= z; y /= z; if (p.at) return [x, y, .5 - p.at[0] * x, .5 - p.at[1] * y]; return [x, y, (1 - x) * (p.cx ?? .5), (1 - y) * (p.cy ?? .5)]
  }
  /** where a point of the picture (0..1) sits on screen, in px */
  at(p: Place, u: number, v: number) { const f = this.fit(p, this.tx(p.t0)); return [(u - f[2]) / f[0] * this.w, (v - f[3]) / f[1] * this.h] as const }
  /** size of the picture on screen, in px */
  span(p: Place) { const f = this.fit(p, this.tx(p.t0)); return [this.w / f[0], this.h / f[1]] as const }
  private row?: Uint8Array
  /** the picture's own colour along its top and its bottom edge; draws first, since only a fresh picture can be read */
  edges() {
    this.render(this.t); const gl = this.gl, w = this.cv.width, px = this.row?.length === w * 4 ? this.row : this.row = new Uint8Array(w * 4)
    return [this.cv.height - 2, 1].map(y => { gl.readPixels(0, y, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < px.length; i += 32) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++ } return [r / n, g / n, b / n] })
  }
  private was = new Float32Array(112); private now = new Float32Array(112); private on?: Place; private when = 0
  /** all that a drawing depends on, apart from time and the pictures themselves */
  private note(n: Float32Array) { const p = this.b; let k = 0; for (const v of [this.fit(p, this.tx(p.t0)), p.p ?? NONE, p.colour ?? CREAM, this.lens, p.birds ?? NONE]) for (const x of v) n[k++] = x; n[k] = this.lv[2]; if (p.kind === K.Drops) n.set(this.beads, 24); else n.fill(0, 24) }
  /** Would a new drawing look any different from the one on screen? Nothing has moved by an eighth of a pixel, no film has gone on a frame: then it stays, and the phone rests. What only stirs by itself is drawn half as often. */
  private same(t: number) {
    const B = this.b, n = this.now, all = [B.t0, B.t1, B.t2]; if (this.r >= 0 || this.on !== B || all.some((p, i) => p && this.tx(p, B.kind === K.Fog && i === 0).stale)) return false
    this.note(n); for (let i = 0; i < n.length; i++) if (!(Math.abs(n[i] - this.was[i]) < 1.5e-4)) return false
    return !stirs(B) || (t - this.when < (this.wide ? .012 : .028) && !(wet(B) && t - this.last < 4.6))
  }
  /** `ease`: skip the drawing when it would change nothing */
  render(t: number, ease = false) {
    if (!this.ok || !this.can) return; this.t = t; if (ease && this.same(t)) return
    const gl = this.gl, u = this.u; this.count++; this.when = t; this.on = this.b
    gl.uniform1f(u.uS, this.w / this.h); gl.uniform1f(u.uT, t); gl.uniform1f(u.uR, this.r); gl.uniform2f(u.uC, this.c[0] / this.h, this.c[1] / this.h); gl.uniform4fv(u.uD, this.drops)
    gl.uniform4f(u.uL, this.lens[0] / this.h, this.lens[1] / this.h, this.lens[2] / this.h, this.lens[3]); gl.uniform3fv(u.uV, this.lv); gl.uniform4fv(u.uB, this.beads); gl.uniform1f(u.uQ, this.wide ? 1.1 : 0)
    const g = this.b.birds ?? this.a.birds; if (g) gl.uniform4f(u.uG, g[0] / this.w, g[1] / this.h, g[2] / this.w, g[3] / this.h)
    if (this.r >= 0) this.lay(this.a, 'A', 0); this.lay(this.b, 'B', 3); gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.note(this.was)
  }
  private lay(p: Place, s: 'A' | 'B', o: number) {
    const gl = this.gl, u = this.u, t0 = this.tx(p.t0, p.kind === K.Fog); if (p.t0?.frames) t0.frame(p.frame ?? 0)
    t0.bind(o); this.tx(p.t1).bind(o + 1); this.tx(p.t2).bind(o + 2)
    gl.uniform1i(u[`k${s}`], p.kind); gl.uniform4fv(u[`f${s}`], this.fit(p, t0)); gl.uniform4fv(u[`p${s}`], p.p ?? NONE); gl.uniform3fv(u[`c${s}`], p.colour ?? CREAM)
  }
}
const key = (p: Pic) => p.video || p.url || p.frames?.(0) || ''
