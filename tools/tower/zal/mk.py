L=open('/home/claude/bashnya/altar.js').read().split('\n')
g=lambda a,b:'\n'.join(L[a-1:b])
head=g(1,42).replace("// Завязка башни: Белый разлом, врата, зал новичков и шестеро у алтаря. Кадры и реплики лежат в BEATS.","// Зал призвания (черновик): пять статуй, пять классов. Кадры лежат в BEATS.").replace("import { makePics } from './pics.js';\n","")
cr=[l for l in L if l.startswith('const crack = ')][0]
sp=[l for l in L if l.startswith('const speck = ')][0]
bp=g(83,84).replace('turn = 0) {','turn = 0, arms = null, hold = null, grab = null) {').replace('  q.m.position.y = .951;','  if (grab) grab(by, B); q.m.position.y = .951;').replace("by.hips.position.copy(y0)","if (arms) for (const [k, d] of Object.entries(arms)) if (by[k]) { const v = NEXT[k] && by[NEXT[k]] ? at0(NEXT[k]).sub(at0(k)) : tip[k].clone().sub(at0(k)); Q[k] = new T.Quaternion().setFromUnitVectors(v.normalize(), V(...d).normalize()); } by.hips.position.copy(y0)",1).replace('q.m.skeleton.update();','q.m.skeleton.update(); if (hold) for (const s of "RL") hold[s] = by["fore" + s].localToWorld(tip["fore" + s].clone().sub(at0("fore" + s)).multiplyScalar(1.12));')
act=g(90,119).replace("if (who === 'torg') {","if (false) {").replace("y = r < 2.55 ? .2 : r < 3.15 ? .1 : 0; if","y = 0; if").replace("z * z + x * x < 9.6 ? .1 : 0","0").replace("const GEST = {","const GEST = { show: { R: [[.9, -.12, .3], [.8, .12, .55], 0, -1.2] }, lock: { R: [[.1, -.82, .55], [-.6, .8, .02], 0, .5] }, key: { R: [[.2, -.97, .1], [-.86, .3, .46], 0, .4], L: [[.25, -.95, .15], [-.75, -.2, .6], 0, 0] }, back: { R: [[.32, -.93, -.2], [-.72, -.3, -.62], 0, 0], L: [[.32, -.93, -.2], [-.72, -.42, -.55], 0, 0] }, stop: { R: [[.35, -.35, .85], [.0, .75, .75], 0, -.2], L: [[.35, -.45, .8], [.0, .7, .75], 0, -.2] }, nails: { R: [[.25, -.9, .35], [-.35, .5, .8], 0, 1.2], L: [[.32, -.93, -.2], [-.72, -.3, -.62], 0, 0] }, brow: { R: [[.15, -.05, .98], [-.5, .79, -.36], 0, .4], L: [[.25, -.95, .15], [-.75, -.2, .6], 0, 0] }, offer: { R: [[.3, -.5, .8], [.05, .45, .9], 0, -.9] },")
act=act.replace("if (A.nod) Q.head.premultiply","A.lean = damp(A.lean || 0, A.leanTo || 0, 4, dt); if (A.lean > .005) for (const b of ['chest', 'head', 'armR', 'armL', 'foreR', 'foreL', 'handR', 'handL']) Q[b].premultiply(qb.setFromAxisAngle(V(1, 0, 0), A.lean)); if (A.nod) Q.head.premultiply",1)
assert 'A.lean = damp' in act
act=act.replace("const d = GEST[A.gk][S], z","const d = GEST[A.gn][S], z",1).replace("A.gest = damp(A.gest, A.gestTo, 3.2, dt);","A.gn ??= A.gk; if (A.gn !== A.gk) { A.gest = damp(A.gest, 0, 6, dt); if (A.gest < .06) A.gn = A.gk; } else A.gest = damp(A.gest, A.gestTo, 3.2, dt);",1)
assert 'GEST[A.gn]' in act and 'A.gn ??=' in act
act=act.replace("tex(who + '_c', 1)","tex((who === 'cris' ? 'crnb' : who) + '_c', 1)",1);assert 'crnb' in act
npc=g(75,80)
beg=g(223,224)
sh=g(231,231); tail=g(233,237)
out=[head]
if sp not in head: out.append(sp)
if cr not in head: out.append(cr)
out+=["const TOP = .9, RAD = 15;",open('/root/work/zal/a.js').read().replace('/*NPC*/',npc).replace('/*BAKE*/',bp).replace('/*ACT*/',act).replace('/*BEG*/',beg).replace('/*SHOOT*/',sh).replace('/*TAIL*/',tail)]
src='\n'.join(out)
def rr(a,b):
    global src
    assert a in src,a
    src=src.replace(a,b)
rr("import { WHO, tex } from './heroes.js';","import { WHO, tex, chosen } from './heroes.js';\nimport { CLASSES, FATE } from './cls.js';")
rr("import { HAND } from './hands.js';","import { HAND } from './hands.js';")
rr("tag.textContent = B.name ? tr(B.name) : '';","tag.textContent = B.name ? tr(B.name) + (B.name2 ? '. ' + tr(B.name2) : '') : '';")
rr("$('skip').onclick = finish;","$('skip').onclick = () => { if (bi < 3) begin(3); else finish(); };")
rr("if (!window.hold) setTimeout(() => parent.postMessage({ menu: 1 }, '*'), 600);","setTimeout(() => parent.postMessage(crumble >= 0 || bi > 3 ? { cls: F0.k, gift: F0 === FAV } : { menu: 1 }, '*'), 600);")
rr("if (B?.cam && raw < .4)","if (B && raw < .4)")
open('/home/claude/bashnya/zal.js','w').write(src)
h=open('/home/claude/bashnya/altar.html').read().replace('altar.js','zal.js').replace('С чего всё началось','Зал призвания')
h=h.replace('</style>','''#ZL{position:fixed;z-index:3;left:0;bottom:0;width:55%;height:60%;touch-action:none;display:none}.free #ZL{display:block}
#L{position:absolute;left:calc(env(safe-area-inset-left) + 72px);top:calc(100% - env(safe-area-inset-bottom) - 64px);width:92px;height:92px;margin:-46px 0 0 -46px;opacity:.45;transition:opacity .2s}#L.on{opacity:.85}
#L:before{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid #a58a63;box-shadow:inset 0 0 0 2px #1a130c,0 0 0 2px #1a130c}#L b{position:absolute;left:29px;top:29px;width:34px;height:34px;rotate:45deg;border-radius:7px;background:linear-gradient(135deg,#c9ad80,#5e4a30);box-shadow:0 0 0 2px #1a130c,inset 0 0 0 3px #0003}
.free .b.t,.free .b.d{height:0}.free #say{visibility:hidden}
#quip{position:fixed;z-index:3;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 72px);text-align:center;opacity:0;transform:translateY(-6px);transition:opacity .3s,transform .3s;pointer-events:none}.free #quip.in{opacity:1;transform:none}#quip b{display:block;font-weight:800;font-size:15px;color:#c79bff;margin-bottom:3px;text-shadow:0 1px 6px #000}#quip span{display:block;margin:auto;max-width:28em;font-weight:600;font-size:clamp(17px,4.4vw,20px);line-height:1.32;text-shadow:0 1px 3px #000,0 2px 14px #000;text-wrap:balance}
@media(orientation:landscape){#quip{top:calc(env(safe-area-inset-top) + 14px);left:130px;right:130px}}
#pick{position:fixed;z-index:4;right:calc(env(safe-area-inset-right) + 14px);bottom:calc(env(safe-area-inset-bottom) + 18px);width:min(58vw,330px);text-align:right;opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;pointer-events:none}#pick.in{opacity:1;transform:none;pointer-events:auto}
#pn{display:block;font-weight:900;font-size:clamp(26px,7vw,36px);line-height:1.05;text-shadow:0 3px 16px #000,0 0 3px #000}#pt{display:block;margin:5px 0 3px;font-weight:600;font-size:16px;line-height:1.3;text-shadow:0 1px 3px #000,0 2px 12px #000}#pf{display:block;font-weight:800;font-size:14px;color:#d6ff2e;text-shadow:0 1px 4px #000}#pf[hidden]{display:none}
#take{margin-top:10px;border:0;background:#d6ff2e;color:#14130f;font:900 18px Montserrat,system-ui;min-height:54px;width:100%;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}
@media(orientation:landscape){#tag{bottom:calc(7% + 54px)!important}}
</style>''').replace('<div id="over">','<div id="quip"><b>Криспин</b><span id="qt"></span></div><div id="ZL"><div id="L"><b></b></div></div><div id="pick"><b id="pn"></b><span id="pt"></span><span id="pf">Башня видит вас здесь</span><button id="take" type="button">Коснуться статуи</button></div>\n<div id="over">').replace('<h1>Башня предела</h1><p>Зал призвания</p>','<h1>Зал призвания</h1><p>Подойдите к статуе и выберите свой путь</p>').replace('>Смотреть<','>Войти в зал<').replace('id="back" type="button">Пропустить<','id="back" type="button">В меню башни<').replace('<title>Башня предела. Начало','<title>Зал призвания')
open('/home/claude/bashnya/zal.html','w').write(h)
import shutil,glob
for f in glob.glob('/root/work/zal/models/*'):shutil.copy(f,'/home/claude/bashnya/')
shutil.copy('/root/work/zal/hand.json','/home/claude/bashnya/handst.json')
