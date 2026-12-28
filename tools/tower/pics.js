// Живые картинки: рисунок с глубиной, камера едет внутрь, огонь мерцает, летят искры, створки врат открываются.
import * as T from './three.module.min.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a + (b - a) * u;
/** Глубина каждой картинки: 0 даль, 1 у самых глаз. v: точка, куда едет камера. */
const DEEP = {
  war: { v: [.585, .45], f: (x, y) => Math.max(Math.abs(x - .585) * 1.25 * sm(.1, .3, y), (y - .45) * 1.55, 0) },
  gate: { v: [.5, .52], f: (x, y) => Math.max(sm(.3, .38, y) * (.16 + Math.abs(x - .5) * .5), (y - .76) * 3.4, .62 * sm(.755, .79, y) * sm(.22, .28, x) * sm(.79, .73, x)) },
  hall: { v: [.5, .47], f: (x, y) => Math.max(Math.abs(x - .5) * 1.5 - .12, (y - .5) * 1.75, 0) },
  dome: { v: [.5, .625], f: (x, y) => Math.max((Math.abs(x - .5) - .3) * 3.4 * sm(.12, .3, y), (Math.abs(x - .5) - .2) * .9, (.2 - y) * 1.6, (y - .72) * 2.1, 0) },
  wall: { v: [.5, .5], lum: 1, f: (x, y, l) => l * 1.15 + sm(.3, .0, x) * .45 + sm(.8, 1, y) * .3 },
  team: { v: [.5, .2], f: (x, y) => Math.max(sm(.24, .3, y) * sm(.52, .4, Math.abs(x - .5)) * .5 + sm(.42, .52, y) * .4, 0) } };
DEEP.rift = DEEP.war;
const FS = `precision highp float;uniform sampler2D A,B,D;uniform vec2 res,vp,cen,span,sway;uniform float t,par,mixB,white,suck,door,fog,ember,flick,lift,gold,dim;uniform vec3 tint;varying vec2 uv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.3+n(p*4.3+7.)*.2;}
float dp(vec2 p){return texture2D(D,p).r;}
const vec2 CR=vec2(.668,.13);
vec3 dots(vec2 s,vec3 c,float up){vec3 o=vec3(0);for(int i=0;i<3;i++){float k=float(i),z=7.+k*5.;vec2 g=vec2(s.x*res.x/res.y,s.y)*z;g.y+=t*(.35+k*.22)*up;g.x+=sin(t*.6+k*2.+g.y*.7)*.35;vec2 c0=floor(g),f=fract(g);float r=h(c0+k*17.);if(r>.62){vec2 q=vec2(.25+.5*h(c0+3.1),.25+.5*h(c0+5.7));float a=length((f-q)*vec2(1.,.8));o+=c*smoothstep(.055-.01*k,.0,a)*(.55+.45*sin(t*7.*r+r*40.));}}return o;}
void main(){vec2 s=vec2(uv.x,1.-uv.y),p=cen+(s-.5)*span,q=p;
 if(suck>0.){vec2 d=p-CR;float r=length(d*vec2(1.,1.78));float a=suck*suck*.5*exp(-r*1.4);d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;p=CR+d*(1.+suck*(.25+.5*r));}
 for(int i=0;i<5;i++){float d=dp(clamp(q,.002,.998));q=vp+(p-vp)/(1.+par*d)-sway*(d-.25);}
 // грузовик едет на зрителя и подпрыгивает
 if(lift>-9.){vec2 k=(q-vec2(.567,.598))/vec2(.1,.06);float m=exp(-dot(k,k)*1.3);q-=m*vec2(-.02,.024)*lift+m*vec2(0.,.0016)*sin(t*21.);}
 q=clamp(q,.001,.999);vec3 c;float gate=0.;
 if(door>=0.){vec2 P=q*vec2(756.,1344.);float L=262.-(P.y-690.)*.049,Rr=497.+(P.y-690.)*.043,o=mix(15.,104.,door),dx=P.x-377.,ar=700.-97.*sqrt(max(0.,1.-dx*dx/13900.));float in1=smoothstep(ar-3.,ar+3.,P.y)*smoothstep(1056.,1036.,P.y)*step(L,P.x)*step(P.x,Rr);vec2 w=P;if(P.x<377.-o)w.x=L+(P.x-L)*(362.-L)/(377.-o-L);else if(P.x>377.+o)w.x=Rr-(Rr-P.x)*(Rr-392.)/(Rr-377.-o);
  c=texture2D(A,mix(P,w,in1)/vec2(756.,1344.)).rgb;gate=in1*smoothstep(o+2.,o-3.,abs(dx));float ed=in1*(1.-gate)*exp(-(abs(dx)-o)/26.);vec3 li=mix(vec3(1.,.72,.36),vec3(1.,.97,.86),smoothstep(1.,.0,abs(P.y-815.)/330.)*.8+.2*n(vec2(P.x*.03,P.y*.012-t*.8)));c=mix(c,li,gate*smoothstep(0.,.12,door));c+=vec3(1.,.66,.3)*ed*.55*door;}
 else c=texture2D(A,q).rgb;
 if(mixB>0.){float r=length((q-CR)*vec2(1.,1.5));float m=smoothstep(0.,.25,mixB*1.9-r);c=mix(c,texture2D(B,q).rgb,m);c+=vec3(.75,.88,1.)*exp(-abs(mixB*1.9-r-.1)*18.)*(1.-mixB)*1.2;}
 float lum=dot(c,vec3(.3,.55,.15)),fr=smoothstep(.16,.5,c.r-c.b)*smoothstep(.3,.7,c.r);c*=1.+fr*flick*(n(vec2(t*9.,floor(q.x*5.)+floor(q.y*7.)*3.))*1.1-.45);
 if(mixB>0.){float cx=.668+.03*sin(q.y*38.)*smoothstep(0.,.1,q.y),b=exp(-abs(q.x-cx)*(60.-46.*white))*smoothstep(.36+white,.2,q.y);c+=vec3(.8,.92,1.)*b*mixB*(.35+.5*n(vec2(t*24.,1.))+2.*white);
  vec2 d=(q-CR)*vec2(1.,1.78);float r=length(d),an=atan(d.y,d.x);float ray=pow(n(vec2(an*9.,3.)+vec2(0.,t*.7)),3.)*.9+pow(n(vec2(an*26.,r*3.+t*9.)),7.)*2.2;c+=vec3(.9,.96,1.)*white*(exp(-r*(5.-4.4*white))*(2.6*white+.2)+ray*exp(-r*1.3)*1.4);}
 if(gold>0.){vec2 d=(q-vec2(.4985,.606))*vec2(1.,1.2);float r=length(d),an=atan(d.y,d.x);c+=vec3(1.,.74,.38)*gold*(exp(-r*5.)*.75+pow(n(vec2(an*8.,t*.4)),2.)*exp(-r*2.2)*.75);}
 c+=tint*(1.-lum)*.0;float fo=fog*fb(vec2(s.x*2.2+t*.05,s.y*3.5-t*.03))*smoothstep(.45,1.,s.y);c=mix(c,vec3(.32,.31,.36)*(.6+lum),fo);
 c+=dots(s,tint,1.)*ember;c*=mix(1.,.62+.38*smoothstep(1.02,.25,length((s-.5)*vec2(1.1,1.))),1.-white);c=mix(c,vec3(1.),smoothstep(.72,1.,white));c*=dim;c+=(h(s*res+fract(t))-.5)*.022;gl_FragColor=vec4(c,1.);}`;
export async function makePics(names) { const L = new T.TextureLoader(), P = {}; await Promise.all(names.map(async n => { const x = await L.loadAsync(`./art/s_${n}.webp`); x.colorSpace = T.NoColorSpace; x.flipY = false; x.generateMipmaps = true; x.anisotropy = 4; P[n] = { x, d: depth(n, x.image) }; }));
  function depth(n, im) { const W = 72, H = 128, D = DEEP[n], a = new Uint8Array(W * H * 4); let lum = null; if (D.lum) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(1.6px)'; g.drawImage(im, 0, 0, W, H); lum = g.getImageData(0, 0, W, H).data; } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, v = cl(D.f(i / (W - 1), j / (H - 1), lum ? (lum[o] * .4 + lum[o + 1] * .6) / 255 : 0)) * 255; a[o] = a[o + 1] = a[o + 2] = v; a[o + 3] = 255; } const t = new T.DataTexture(a, W, H); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }
  const u = { A: { value: null }, B: { value: null }, D: { value: null }, res: { value: new T.Vector2(1, 1) }, vp: { value: new T.Vector2() }, cen: { value: new T.Vector2() }, span: { value: new T.Vector2() }, sway: { value: new T.Vector2() }, tint: { value: new T.Color() }, t: { value: 0 } }, Z = { par: .3, mixB: 0, white: 0, suck: 0, door: -1, fog: 0, ember: 0, flick: 0, lift: -10, gold: 0, dim: 1 }; for (const k in Z) u[k] = { value: Z[k] };
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'.replace('varying vec2 uv;', 'varying vec2 uv_;').replace('uv=position', 'uv_=position'), fragmentShader: FS.replace('varying vec2 uv;', 'varying vec2 uv_;').replace('vec2(uv.x,1.-uv.y)', 'vec2(uv_.x,1.-uv_.y)') })); m.frustumCulled = false; scene.add(m);
  return { scene, cam, u,
    /** Кадр: o.pic, o.b вторая картинка, o.at [x, y] центр, o.zoom, o.par ход внутрь, остальное эффекты. */
    set(o, t, W, H) { const p = P[o.pic]; u.A.value = p.x; u.B.value = P[o.b || o.pic].x; u.D.value = p.d; for (const k in Z) u[k].value = o[k] ?? Z[k]; u.t.value = t; u.res.value.set(W, H); u.vp.value.set(...DEEP[o.pic].v); u.tint.value.set(o.tint || '#ff9a4a'); const ia = 9 / 16, a = W / H, z = o.zoom || 1.04, sx = a > ia ? 1 : a / ia, sy = a > ia ? ia / a : 1; u.span.value.set(sx / z, sy / z); const j = o.shake || 0, cx = cl(o.at[0], sx / z / 2, 1 - sx / z / 2), cy = cl(o.at[1], sy / z / 2, 1 - sy / z / 2); u.cen.value.set(cx + (Math.random() - .5) * j * .02, cy + (Math.random() - .5) * j * .014); u.sway.value.set(Math.sin(t * .5) * .008, Math.cos(t * .37) * .004); } }; }
