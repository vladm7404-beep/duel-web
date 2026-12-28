import re
CSS="""#load{position:fixed;inset:0;z-index:0;overflow:hidden;background:#07060a;transition:opacity .6s}#load i{position:absolute;inset:-2%;background:center 40%/cover;animation:drift 16s ease-in-out infinite alternate}#load:after{content:"";position:absolute;inset:0;background:linear-gradient(#07060a00 35%,#07060ae0 74%,#07060a)}#load.off{opacity:0;pointer-events:none}
@keyframes drift{from{transform:scale(1)}to{transform:scale(1.09)}}@media(orientation:landscape){#load i{background-position:center 32%}}@media(prefers-reduced-motion:reduce){#load i{animation:none}}
#over{z-index:1}#bar{width:min(340px,100%);margin-top:8px}#bar b{display:block;font-weight:700;font-size:15px;color:#cfc8c0;margin-bottom:8px}#bar span{display:block;height:6px;background:#ffffff26}#bar u{display:block;height:100%;width:0;background:var(--acid);transition:width .3s}
body:not(.ready) #go,body:not(.ready) #go2,body:not(.ready) #t2,.ready #bar{display:none!important}
</style>"""
JS="""<script>
// Экран загрузки: картинка этажа, полоса и выход в меню, пока едут модели
{ const n = +(location.hash.match(/f(\\d+)/) || [0, 10])[1], $ = i => document.getElementById(i), need = NEED[n], load = $('load'); let t = {}; try { t = JSON.parse(window.name); } catch { /* открыли сам этаж */ }
  load.firstElementChild.style.backgroundImage = `url(art/l_${n}.webp)`; $('t1').textContent = t.title || ''; $('bar').firstElementChild.textContent = t.wait || '…';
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
