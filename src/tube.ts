import { m } from './kit'
/** The men's health dashboard's collection tube: glass, a ribbed cap and a printed label, drawn by one small shader. It rolls. */
const FS = `precision highp float;uniform sampler2D L;uniform vec2 R,C;uniform float S,A;uniform vec4 G;uniform vec3 CAP;
  const float PI=3.14159265,XC0=-5.15,XC1=-2.9,RC=1.2,XG0=-4.,XG1=4.15,XL0=-2.3,XL1=3.3,WRAP=.88,RI=.9;
  vec3 toObj(vec3 v){v.xy=vec2(v.x*G.x+v.y*G.y,v.y*G.x-v.x*G.y);v.xz=vec2(v.x*G.z-v.z*G.w,v.x*G.w+v.z*G.z);return v;}
  vec3 toView(vec3 v){v.xz=vec2(v.x*G.z+v.z*G.w,v.z*G.z-v.x*G.w);v.xy=vec2(v.x*G.x-v.y*G.y,v.x*G.y+v.y*G.x);return v;}
  /* the room: a long light above, a strip below, a line behind and above, and a soft glow behind for the rims */
  vec3 env(vec3 r){float a=atan(r.y,r.z),ends=smoothstep(1.,.25,abs(r.x));
    float k1=smoothstep(.2,.08,abs(a-1.12)),k2=smoothstep(.065,.02,abs(a+.98)),k3=smoothstep(.05,.015,abs(a-2.3)),back=smoothstep(-.15,-1.,r.z);
    return vec3(.035,.045,.04)+vec3(.34,.37,.34)*back+vec3(1.,.985,.95)*(13.*k1+4.*k2+5.*k3)*ends;}
  vec2 cyl(vec3 o,vec3 d,float r){float a=dot(d.yz,d.yz),b=dot(o.yz,d.yz),c=dot(o.yz,o.yz)-r*r,h=b*b-a*c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h)/a;}
  vec2 sph(vec3 o,vec3 d,float cx,float r){vec3 oc=o-vec3(cx,0.,0.);float b=dot(oc,d),c=dot(oc,oc)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
  /* a tube of radius r: where the ray goes in and where it comes out, with the surface's own direction at each */
  void body(vec3 o,vec3 d,float r,out float tf,out vec3 nf,out float tb,out vec3 nb){tf=1e9;tb=-1e9;nf=vec3(0.,0.,1.);nb=vec3(0.,0.,-1.);
    vec2 c=cyl(o,d,r),s=sph(o,d,XG1,r);
    if(c.x<c.y){float xa=o.x+c.x*d.x,xb=o.x+c.y*d.x;if(xa>=XG0&&xa<=XG1){tf=c.x;nf=vec3(0.,(o.yz+c.x*d.yz)/r);}if(xb>=XG0&&xb<=XG1){tb=c.y;nb=vec3(0.,(o.yz+c.y*d.yz)/r);}}
    if(s.x<s.y){vec3 pa=o+s.x*d,pb=o+s.y*d;if(pa.x>XG1&&s.x<tf){tf=s.x;nf=(pa-vec3(XG1,0.,0.))/r;}if(pb.x>XG1&&s.y>tb){tb=s.y;nb=(pb-vec3(XG1,0.,0.))/r;}}}
  vec4 over(vec4 acc,vec3 c,float a){acc.rgb+=(1.-acc.a)*c*a;acc.a+=(1.-acc.a)*a;return acc;}
  vec4 lit(vec4 acc,vec3 c){acc.rgb+=(1.-acc.a)*c;acc.a+=(1.-acc.a)*clamp(max(c.r,max(c.g,c.b)),0.,1.);return acc;}
  float fres(float c){return .045+.955*pow(1.-clamp(c,0.,1.),5.);}
  vec4 trace(vec2 q){
    vec3 o=toObj(vec3(q,30.)),d=toObj(vec3(0.,0.,-1.)),lv=normalize(vec3(-.3,.8,.55));
    /* the cap: its side, ribbed where it is gripped, and its top with the stopper in a recess */
    float tc=1e9,kind=0.;vec3 nc=vec3(0.,0.,1.);vec2 c=cyl(o,d,RC);
    if(c.x<c.y){float xa=o.x+c.x*d.x;if(xa>=XC0&&xa<=XC1){tc=c.x;nc=vec3(0.,(o.yz+c.x*d.yz)/RC);}}
    if(abs(d.x)>1e-4){float tt=(XC0-o.x)/d.x;vec3 p=o+tt*d;if(dot(p.yz,p.yz)<=RC*RC&&tt<tc){tc=tt;nc=vec3(-1.,0.,0.);kind=1.;}}
    float tf,tb;vec3 nf,nb;body(o,d,1.,tf,nf,tb,nb);
    if(tc<1e8&&tc<=tf){vec3 p=o+tc*d,n=nc,col;
      if(kind<.5){float ph=atan(p.z,-p.y)+A,grip=smoothstep(XC0+.34,XC0+.46,p.x)*smoothstep(XC1-.3,XC1-.42,p.x);
        n=normalize(n+vec3(0.,-n.z,n.y)*sin(ph*34.)*.42*grip);
        /* the two ends are turned over: a soft bevel */
        float bev=smoothstep(XC0+.2,XC0,p.x)-smoothstep(XC1-.16,XC1,p.x);n=normalize(n+vec3(-1.,0.,0.)*bev*.9);}
      vec3 nv=toView(n);float dif=max(0.,dot(nv,lv)),f=fres(nv.z);
      col=CAP*(.3+.2*nv.y+.85*dif)+env(reflect(vec3(0.,0.,-1.),nv))*(.03+.25*f);
      if(kind>.5){float rr=length(p.yz);col=mix(col,CAP*.36+vec3(.015),smoothstep(.74,.7,rr));col*=1.-.3*smoothstep(.1,0.,abs(rr-.74));col+=vec3(.05)*smoothstep(.04,0.,abs(rr-RC+.07));}
      return vec4(col,1.);}
    if(tf>1e8)return vec4(0.);
    vec3 pf=o+tf*d,pb=o+tb*d,nfv=toView(nf);float fr=fres(nfv.z);
    vec3 refl=env(reflect(vec3(0.,0.,-1.),nfv))*fr;
    float uF=fract((atan(pf.z,-pf.y)+A)/(2.*PI)),vF=(pf.x-XL0)/(XL1-XL0),uB=fract((atan(pb.z,-pb.y)+A)/(2.*PI)),vB=(pb.x-XL0)/(XL1-XL0),g=(1.-WRAP)*.5;
    vec3 texF=texture2D(L,vec2(clamp(vF,0.,1.),clamp((uF-g)/WRAP,0.,1.))).rgb,texB=texture2D(L,vec2(clamp(vB,0.,1.),clamp((uB-g)/WRAP,0.,1.))).rgb;
    bool labF=vF>0.&&vF<1.&&uF>g&&uF<1.-g,labB=tb>tf&&vB>0.&&vB<1.&&uB>g&&uB<1.-g;
    if(labF){/* paper, with a soft sheen where the long light falls on it */
      float dif=.5+.5*max(0.,dot(nfv,lv)),sheen=pow(max(0.,dot(nfv,normalize(lv+vec3(0.,0.,1.)))),42.);vec3 col=texF*dif*(.94+.06*nfv.y)+refl*.4+vec3(1.,.99,.96)*sheen*.2+vec3(.3)*pow(1.-clamp(nfv.z,0.,1.),4.);
      return vec4(col,1.);}
    vec4 acc=lit(vec4(0.),refl);
    /* the glass itself: a faint body, darker where you look along it */
    acc=over(acc,vec3(.62,.72,.66),.05+.1*pow(1.-clamp(nfv.z,0.,1.),2.));
    /* the inside of the wall, which gives the glass its thickness */
    float ti,tj;vec3 ni,nj;body(o,d,RI,ti,ni,tj,nj);
    if(ti<1e8){vec3 niv=toView(ni);acc=lit(acc,env(reflect(vec3(0.,0.,-1.),niv))*fres(niv.z)*.5);}
    else acc=over(acc,vec3(.8,.9,.84),.16);
    if(labB){/* the label from behind, through the tube: paper with its print showing faintly */
      vec3 nbv=toView(nb);float sh=.42+.2*max(0.,-nbv.y*.6+.4);
      acc=over(acc,mix(vec3(.93,.91,.86),texB,.34)*sh,1.);}
    else if(tb>tf){vec3 nbv=toView(-nb);acc=lit(acc,env(reflect(vec3(0.,0.,-1.),nbv))*fres(nbv.z)*.3);}
    return acc;}
  void main(){vec4 s=vec4(0.);
    for(int i=0;i<4;i++){vec2 j=i==0?vec2(.125,.375):i==1?vec2(-.375,.125):i==2?vec2(.375,-.125):vec2(-.125,-.375);s+=trace((gl_FragCoord.xy+j-C)/S);}
    gl_FragColor=clamp(s*.25,0.,1.);}`
function label(done: (c: HTMLCanvasElement) => void) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d')!, mark = new Image(), forest = '#2C4E25', cream = '#FBF8F2'
  mark.onload = () => { const w = 780, h = w * mark.naturalHeight / mark.naturalWidth, t = document.createElement('canvas'); t.width = mark.naturalWidth; t.height = mark.naturalHeight; const g = t.getContext('2d')!; g.drawImage(mark, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = forest; g.fillRect(0, 0, t.width, t.height)
    x.fillStyle = cream; x.fillRect(0, 0, 1024, 512); x.drawImage(t, 150, 60, w, h); x.fillStyle = '#1F241C'; x.font = '400 66px Castoro, Georgia, serif'; x.fillText('Men’s Health', 154, 372); x.fillStyle = forest; x.fillRect(150, 430, 800, 3); x.fillRect(0, 512, 1024, 512); x.drawImage(mark, 150, 512 + (512 - h) / 2 - 8, w, h); x.fillRect(0, 0, 84, 512); x.fillRect(994, 0, 30, 512); done(c) }
  mark.src = m('logo-light.png')
}
export function tube(cv: HTMLCanvasElement) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true }); if (!gl) return null
  const sh = (t: number, s: string) => { const q = gl.createShader(t)!; gl.shaderSource(q, s); gl.compileShader(q); return q }, pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
  const u = (n: string) => gl.getUniformLocation(pr, n), U = { R: u('R'), C: u('C'), S: u('S'), A: u('A') }, tilt = -7 * Math.PI / 180, yaw = 20 * Math.PI / 180, SPAN = (10.35 * Math.cos(yaw) + 2.4 * Math.sin(yaw)) * Math.cos(tilt) + .99
  gl.uniform4f(u('G'), Math.cos(tilt), Math.sin(tilt), Math.cos(yaw), Math.sin(yaw)); gl.uniform3f(u('CAP'), .529, .643, .510)
  let ready = false; label(c => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); ready = true })
  return (a: number) => { if (!ready) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) } const px = Math.min(w / SPAN, h / 3.9); gl.uniform2f(U.R, w, h); gl.uniform2f(U.C, w / 2 + px * .12, h / 2); gl.uniform1f(U.S, px); gl.uniform1f(U.A, a); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3) }
}
