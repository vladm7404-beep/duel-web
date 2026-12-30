import numpy as np,subprocess
sr=44100;r=np.random.default_rng(4);n=int(sr*1.7);o=np.zeros(n)
def clk(t,a,f):
    k=int(sr*.07);e=np.exp(-np.arange(k)/sr*95);x=np.arange(k)/sr;s=sum(np.sin(2*np.pi*f*m*x+r.uniform(0,6))*w for m,w in((1,1),(1.83,.6),(2.71,.4),(.21,.9)))*e+r.normal(0,.5,k)*np.exp(-np.arange(k)/sr*500);i=int(t*sr);o[i:i+k]+=s*a
for t,a in((.375,1),(.42,.85),(.62,.35),(.775,.6),(.86,.5),(.93,.25),(1.05,.3),(1.16,.24),(1.24,.12),(1.32,.1)):clk(t,a,r.uniform(1500,2300))
o/=abs(o).max()*1.1;(o*32767).astype('<i2').tofile('/tmp/d.raw')
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','44100','-ac','1','-i','/tmp/d.raw','-af','aecho=.8:.5:60|110:.18|.1','-b:a','96k','/home/claude/bashnya/snd/dice.mp3'],check=True)
p='altar.js';s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("whip: ['whip', .9] })","whip: ['whip', .9], dice: ['dice', .8], coin: ['dice', .25, 1.9] })")
r("'mend'];","'mend', 'dice'];")
r("const GEST = {","const GEST = { offer: { R: [[.72, -.6, .3], [.62, .05, .75], 0, -1.3] }, toss: { R: [[.1, -.75, .55], [-.12, .05, 1], 0, .6] },")
r("spin.visible = false; return dice =","""spin.visible = false;
  const axe = H.torg.axe.clone(); axe.visible = true; g.add(axe); axe.position.set(-.98, .93, .02); axe.rotation.set(-.2, .5, .16); const eyes = [-1, 1].map(i => { const q = new T.Sprite(new T.SpriteMaterial({ map: puff, color: '#ffb02a', opacity: 0, blending: T.AdditiveBlending, depthWrite: false })), b = X.mamo.by.head, c = X.mamo.at0('head'); q.position.set(i * .034, .815, .125).sub(c); q.scale.setScalar(.05); b.add(q); return q; }); return dice =""")
r("coins, spin, gold }; }","coins, spin, gold, axe, eyes }; }")
r("clip: 'stand', f: R(70)","at0, clip: 'stand', f: R(70)")
r("o.leanTo = 0; }\n","o.leanTo = 0; a.mat.userData.fate.di.value = 0; a.gk = 'offer'; h.gk = 'toss'; }\n/** Незнакомец рассыпается золотой пылью, пока на него никто не смотрит. */\nfunction vanish(k, dt) { const a = X.mamo, U = a.mat.userData.fate; U.gc.value.set(1.5, .85, .18); U.di.value = k * 1.02; if (k >= 1) a.g.visible = false; if (k > 0 && k < 1) for (let i = 0; i < 3; i++) if (R() < dt * 45) { const p = a.g.position, y = (1 - k) * 2; fx.puff({ x: p.x + R(-.35, .35), y: y + R(-.2, .2), z: p.z + R(-.35, .35), vx: R(-.2, .2), vy: R(.1, .7), vz: R(-.2, .2), g: -.1, s: R(.007, .017), life: R(.8, 1.8), kind: 'spark', el: 'earth', e: 1.7, st: .04 }); } }\n")
i=s.index("  { dice: 1,");j=s.index("  // Торгрим\n",i)
s=s[:i]+"""  { dice: 1, d: 4.4, cam: dcam([2.7, 1.5, 2.5, 0, 1.3, 0], [2.1, 1.55, 2.2, -.1, 1.3, -.1]), fov: 44, on() { rep.bad.a.gestTo = 0; dicers(); roll(-1); dice.axe.visible = true; crowdBed(.22); mus('malt', .15, 3); }, at: [[1.1, () => { X.mamo.gestTo = 1; X.mamo.headTo = -.35; }], [2.1, () => { H.torg.headTo = .5; }], [3.5, () => { X.mamo.gestTo = 0; X.mamo.headTo = 0; H.torg.headTo = 0; }]] },
  { d: 2.6, cam: dcam([-.62, 1.78, 2.1, .1, 1.62, -.86], [-.5, 1.76, 1.75, .06, 1.64, -.86]), fov: 32, on() { X.mamo.nodTo = -.1; }, at: [[1, () => { X.mamo.nodTo = .16; }], [1.6, () => { X.mamo.nodTo = -.04; }]] },
  { d: 3.1, cam: dcam([.62, 1.62, -.55, .04, 1.03, .2], [.4, 1.42, -.4, .08, 1.03, 0]), fov: 40, on() { H.torg.gestTo = 1; H.torg.gest = .6; H.torg.HN.curl('R', .8); roll(-1); }, at: [[.45, () => { S.dice(); H.torg.HN.curl('R', .15); }], [1, () => { H.torg.gestTo = 0; }], [2, () => S.beat(.6)]], go: (u, dt, t) => roll(t - .45) },
  { d: 2.8, cam: dcam([.5, 1.66, .72, 0, 1.8, -.86], [.34, 1.7, .4, 0, 1.82, -.86]), fov: 30, on() { X.mamo.nodTo = .22; X.mamo.headTo = .08; H.torg.g.visible = false; }, at: [[1, () => { X.mamo.nodTo = -.05; S.dread(.7); }]], go: (u, dt, t) => { const k = ease(clamp((t - 1.1) / .5)) * (1 - .35 * ease(clamp((t - 2) / .6))); dice.eyes.forEach(q => { q.material.opacity = k * .95; }); }, end() { dice.eyes.forEach(q => { q.material.opacity = 0; }); } },
  { d: 4.2, cam: dcam([1.5, 1.35, 3, .15, 1.35, .4], [1.35, 1.4, 2.75, .15, 1.4, .4]), fov: 42, on() { const h = H.torg; h.g.visible = true; h.gest = h.gestTo = 0; h.armed(true); dice.axe.visible = false; const q = dp(.35, 0, .95); h.place(q.x, q.z, DF + .35); h.g.position.y = 0; h.play('raise', .01); h.headTo = 0; h.nodTo = -.1; mus(null, 0, 2); }, at: [[.5, () => S.crack(.3)], [1.6, () => S.fairy(.8)]], go: (u, dt, t) => vanish(clamp((t - 1.3) / 2.2), dt) },
  { d: 3.6, cam: dcam([1.05, 1.42, 1.9, -.05, 1.15, -.3], [.8, 1.38, 1.45, 0, 1.12, -.25]), fov: 40, on() { const h = H.torg, q = dp(-.55, 0, .8); h.place(q.x, q.z, DF + PI); h.g.position.y = 0; h.play('stand', .01, 20); h.headTo = -.3; h.nodTo = .1; X.mamo.g.visible = false; dice.spin.visible = true; S.coin(); }, at: [[1.2, () => { H.torg.headTo = .45; }], [2.2, () => { H.torg.headTo = -.25; }], [2.5, () => S.coin(.6)]], go: (u, dt, t) => { const w = clamp(1 - t / 2.7), q = dice.spin; q.rotation.order = 'YXZ'; q.rotation.set(w > 0 ? PI / 2 * (.55 + .45 * w) : 0, t * (26 - t * 3), 0); q.position.y = DH + .004 + .022 * (w > 0 ? .5 + .5 * w : 0); }, end() { dice.g.visible = false; H.torg.place(...WAIT.torg, Math.atan2(-WAIT.torg[0], -WAIT.torg[1])); H.torg.gk = 'spread'; H.torg.headTo = H.torg.nodTo = 0; } },
"""+s[j:]
r("function dicers() { diceSet();","function dicers() { diceSet().g.visible = true; dice.spin.visible = false;")
open(p,'w').write(s)
