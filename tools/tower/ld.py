import re
CSS="""#load{position:fixed;inset:0;z-index:0;overflow:hidden;background:#07060a;transition:opacity .6s}#load i{position:absolute;inset:-2%;background:center 40%/cover;animation:drift 16s ease-in-out infinite alternate}#load:after{content:"";position:absolute;inset:0;background:linear-gradient(#07060a00 35%,#07060ae0 74%,#07060a)}#load.off{opacity:0;pointer-events:none}
@keyframes drift{from{transform:scale(1)}to{transform:scale(1.09)}}@media(orientation:landscape){#load i{background-position:center var(--y,32%)}}@media(prefers-reduced-motion:reduce){#load i{animation:none}}
#over{z-index:1}#bar{width:min(340px,100%);margin-top:8px}#bar b{display:block;font-weight:700;font-size:15px;color:#cfc8c0;margin-bottom:8px}#bar span{display:block;height:6px;background:#ffffff26}#bar u{display:block;height:100%;width:0;background:var(--acid);transition:width .3s}
body:not(.ready) #go,body:not(.ready) #go2,body:not(.ready) #t2,.ready #bar{display:none!important}
</style>"""
JS="""<script>
// Экран загрузки: картинка этажа, полоса и выход в меню, пока едут модели
{ const n = +(location.hash.match(/f(\\d+)/) || [0, 10])[1], $ = i => document.getElementById(i), need = NEED[n], load = $('load'); let t = {}; try { t = JSON.parse(window.name); } catch { /* открыли сам этаж */ }
  load.firstElementChild.style.backgroundImage = `url(art/l_${n}.webp)`; load.style.setProperty('--y', [32,66,57,92,79,50,32,55,36,68,32][n] + '%'); $('t1').textContent = t.title || ''; $('bar').firstElementChild.textContent = t.wait || '…';
  let shown = 0; const u = $('bar').querySelector('u'), tick = setInterval(() => { shown = Math.max(shown, Math.min(97, performance.getEntriesByType('resource').length / need * 97)); u.style.width = shown + '%'; if (document.body.classList.contains('ready')) clearInterval(tick); }, 200);
  $('go3').addEventListener('click', () => { if (!document.body.classList.contains('ready')) parent.postMessage({ menu: 1 }, '*'); });
  $('go').addEventListener('click', () => { load.classList.add('off'); setTimeout(() => load.remove(), 700); }, { once: true }); $('go2')?.addEventListener('click', () => load.classList.add('off')); }
</script>
"""
import json,os
need=json.load(open('/tmp/need.json')) if os.path.exists('/tmp/need.json') else {str(i):60 for i in range(1,11)}
for f in('play.html','tron.html'):
    p='/home/claude/bashnya/'+f;s=open(p).read()
    s=re.sub(r"#load\{.*?</style>","</style>",s,flags=re.S);s=re.sub(r'<div id="load">.*?</div>\n','',s);s=re.sub(r'<script>\n// Экран загрузки.*?</script>\n','',s,flags=re.S);s=s.replace('<div id="bar"><b></b><span><u></u></span></div>','')
    s=s.replace('</style>',CSS,1).replace('<div id="over">','<div id="load"><i></i></div>\n<div id="over">').replace('<button id="go"','<div id="bar"><b></b><span><u></u></span></div><button id="go"')
    s=s.replace('<script type="module"',JS.replace('NEED','({ '+', '.join(f'{k}: {v}' for k,v in need.items())+' })')+'<script type="module"');open(p,'w').write(s)
for f in('play.js','tron.js'):
    p='/home/claude/bashnya/'+f;s=open(p).read();a="gl.compile(scene, cam); for (const f of foes) f.rig.g.visible = false;"
    if "add('ready')" not in s:assert s.count(a)==1;s=s.replace(a,a+" requestAnimationFrame(() => document.body.classList.add('ready'));");open(p,'w').write(s)
p='/home/claude/bashnya/index.html';s=open(p).read()
if 'fr.name' not in s:s=s.replace("fr.allow='autoplay';","fr.allow='autoplay';fr.name=JSON.stringify({title:'Этаж '+i+'. '+F[i-1][0],wait:'Загружаю этаж…'});");assert 'fr.name' in s;open(p,'w').write(s)

# перекат: кнопка, управление, шаг героя
D='<button class="act" id="D" type="button" aria-label="Перекат"><svg viewBox="0 0 24 24" fill="none" stroke="#d6ff2e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a7 7 0 1 1 3 5.7"/><path d="M3 8.5 4 13l4.4-1.2"/><path d="M14 20h7M18.5 17.5 21 20l-2.5 2.5"/></svg></button>\n'
for f in('play.html','tron.html'):
    p='/home/claude/bashnya/'+f;s=open(p).read()
    if 'id="D"' not in s:
        s=s.replace('<button class="act" id="F"',D+'<button class="act" id="F"',1);a='.num{position:fixed';assert s.count(a)==1
        s=s.replace(a,'#D{right:calc(env(safe-area-inset-right) + 34px);bottom:calc(env(safe-area-inset-bottom) + 118px);width:58px;height:58px;overflow:hidden;--k:0}#D:after{content:"";position:absolute;inset:0;background:conic-gradient(#000c calc(var(--k)*360deg),#0000 0)}\n'+a);open(p,'w').write(s)
for f in('play.js','tron.js'):
    p='/home/claude/bashnya/'+f;s=open(p).read()
    if 'ROLL' in s:continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,a[:80],s.count(a));s=s.replace(a,b)
    r("import { dress } from './heroes.js';","import { dress, ROLL } from './heroes.js';")
    r("go = p.dead ? 0 : Math.min(1, l); if (l > 1) { mx /= l; mz /= l; }","go = p.dead ? 0 : Math.min(1, l); if (l > 1) { mx /= l; mz /= l; } rollStep(p, dt, mx, mz, l);")
    i=s.index("function heroStep(dt)")
    s=s[:i]+"""/** Перекат: рывок туда, куда бежит герой (или куда смотрит). Почти весь рывок он неуязвим и не стреляет. */
function rollStep(p, dt, mx, mz, l) { p.rcd = Math.max(0, (p.rcd || 0) - dt); if (inp.roll && !p.rcd && !p.dead && st.phase !== 'intro') { p.f = l > .1 ? Math.atan2(mx, mz) : p.f; p.roll = ROLL.time; p.rcd = ROLL.wait; p.inv = Math.max(p.inv, ROLL.safe); S.swing(); dust(V(p.x, (p.y || 0) + .15, p.z), 6, .5, .35, .3); }
  inp.roll = false; if (p.roll > 0) { if (p.dead) p.roll = 0; else { p.roll -= dt; const v = ROLL.speed * Math.min(1, .35 + p.roll / ROLL.time * 1.6); p.x += Math.sin(p.f) * v * dt; p.z += Math.cos(p.f) * v * dt; if (R() < dt * 26) dust(V(p.x, (p.y || 0) + .1, p.z), 1, .4, .3, .25); if (p.roll <= 0) dust(V(p.x, (p.y || 0) + .1, p.z), 4, .5, .3, .25); } } $('D').style.setProperty('--k', p.rcd / ROLL.wait); }
const hot = () => inp.fire && !(st.p.roll > 0);
"""+s[i:]
    if f=='play.js':r("{ p.x += p.vx * dt; p.z += p.vz * dt; }","{ if (p.roll > 0) { p.vx = Math.sin(p.f) * 5; p.vz = Math.cos(p.f) * 5; } else { p.x += p.vx * dt; p.z += p.vz * dt; } }")
    else:r("if (!p.dead) { p.x += mx * 4.9 * dt;","if (!p.dead && !(p.roll > 0)) { p.x += mx * 4.9 * dt;")
    r("let want = p.f; const tg = target(); if (inp.fire && tg)","let want = p.f; const tg = target(); if (p.roll > 0) want = p.f; else if (hot() && tg)")
    r("-(inp.fire ? 24 : 12)","-(hot() ? 24 : 12)");r("if (inp.fire && !p.dead","if (hot() && !p.dead");r("H.tick(p, dt, rel, go, inp.fire)","H.tick(p, dt, rel, go, hot())")
    r("$('Z').onpointerdown = zap;","$('Z').onpointerdown = zap; $('D').onpointerdown = () => { inp.roll = true; };")
    r("if (e.code === 'Space' && !e.repeat) zap();","if (e.code === 'Space' && !e.repeat) zap(); if (e.code.startsWith('Shift') && !e.repeat) inp.roll = true;")
    open(p,'w').write(s)
