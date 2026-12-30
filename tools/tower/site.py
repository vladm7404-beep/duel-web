# Собирает башню для сайта: /home/claude/bashnya -> duel-web/tower, с переводом надписей
import os,shutil,re
A='/home/claude/bashnya/';B='/home/claude/duel-web/tower/'
shutil.rmtree(B,ignore_errors=True);shutil.copytree(A,B,ignore=shutil.ignore_patterns('index.html','pic.html','t_*.webp','old.js'))
open(B+'words.js','w').write("""// Язык тот же, что выбран в игре; надписи берутся из общего словаря.
import { tr, trf, setLang, guess } from '../lang.js';
let k = null; try { k = localStorage.getItem('duel.lang'); } catch { /* приватный режим */ }
document.documentElement.lang = setLang(k || guess());
for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', tr(e.getAttribute('aria-label')));
for (const e of document.querySelectorAll('button,h1,p,span')) if (!e.children.length && e.textContent.trim()) e.textContent = tr(e.textContent.trim());
export { tr, trf };
""")
def patch(f,rs):
    s=open(B+f).read()
    for a,b,*n in rs:
        n=n[0] if n else 1;assert s.count(a)==n,(f,a[:80],s.count(a));s=s.replace(a,b)
    open(B+f,'w').write(s)
msg=("$('msg').textContent = t;","$('msg').textContent = tr(t);")
lab=("`Графика: ${QN[Q]}, ${Math.round(avg)} к/с`","trf('Графика: {0}, {1} к/с', tr(QN[Q]), Math.round(avg))")
patch('play.js',[("import { LEVELS } from './levels.js';","import { LEVELS } from './levels.js';\nimport { tr, trf } from './words.js';"),msg,lab,
 ("$('go').textContent = HALL ? 'Загружаю Гравена…' : 'Загружаю этаж…';","$('go').textContent = tr('Загружаю этаж…');"),
 ("$('go').textContent = 'Загружаю врагов…';","$('go').textContent = tr('Загружаю этаж…');"),
 ("$('go').textContent = 'Начать этаж';","$('go').textContent = tr('Начать этаж');",2),
 ("$('bossname').textContent = LV.eliteName;","$('bossname').textContent = tr(LV.eliteName);"),
 ("$('bossname').textContent = 'Гравен, палач забытых'","$('bossname').textContent = tr('Гравен, палач забытых')"),
 ("$('bossname').textContent = 'Валькрис, палач администрации'","$('bossname').textContent = tr('Валькрис, палач администрации')"),
 ("`Ключ ${n} из ${all}`","trf('Ключ {0} из {1}', n, all)"),
 ("win ? `Этаж ${FL} пройден` : 'Вы пали'","win ? trf('Этаж {0} пройден', FL) : tr('Вы пали')"),
 ("`${HALL ? 'Гравен повержен. ' : ''}Время: ${mmss(runT)}. В среднем ${Math.round(avg)} кадров в секунду.`","trf('Время: {0}', mmss(runT))"),
 ("`${LV.hint} В среднем ${Math.round(avg)} кадров в секунду.`","tr(LV.hint)"),
 ("$('t1').textContent = `Этаж ${FL}. ${LV.name}`; $('t2').textContent = LV.hint;","$('t1').textContent = trf('Этаж {0}. {1}', FL, tr(LV.name)); $('t2').textContent = (FL === 1 ? tr('Слева ведите пальцем, чтобы идти, справа держите прицел.') + ' ' + tr('Кнопка со стрелкой: перекат, во время него вас не ранить.') + ' ' : '') + tr(LV.hint);"),
 ("'Пауза'; $('t2').textContent = LV.hint;","tr('Пауза'); $('t2').textContent = tr(LV.hint);"),
 ("$('go').textContent = 'Продолжить';","$('go').textContent = tr('Продолжить');"),
 ("win ? 'Пройти ещё раз' : 'Начать этаж сначала'","tr(win ? 'Пройти ещё раз' : 'Начать этаж сначала')")])
s=open(B+'play.js').read()
for a in re.findall(r"\$\('go2?'\)\.textContent = win \? [^;]{0,120};",s):print(a)
print(re.findall(r".{60}BUFFS\b.{160}",s)[:3])
patch('tron.js',[msg,lab,
 ("$('go').textContent = 'Загружаю Азраэля…'","$('go').textContent = tr('Загружаю этаж…')"),("$('go').textContent = 'Войти к трону'","$('go').textContent = tr('Войти к трону')"),
 ("win ? 'Азраэль склонил голову' : 'Вы пали'","tr(win ? 'Азраэль склонил голову' : 'Вы пали')"),
 ("`«Вы достойны идти выше». Время: ${mmss(runT)}. В среднем ${Math.round(avg)} кадров в секунду.`","tr('Вы достойны идти выше') + '. ' + trf('Время: {0}', mmss(runT))"),
 ("msg('Этаж 10');","msg(trf('Этаж {0}', 10));"),
 ("'Пауза'; $('t2').textContent = 'Из кругов уходите сразу, от дорожки отбегайте вбок.'; $('go').textContent = 'Продолжить'","tr('Пауза'); $('t2').textContent = tr('Из кругов уходите сразу, от дорожки отбегайте вбок.'); $('go').textContent = tr('Продолжить')")])
s=open(B+'tron.js').read()
print(re.findall(r"`Из-под[^`]*`",s),re.findall(r"\$\('go'\)\.textContent = win[^;]*;",s))
patch('play.js',[("$('go').textContent = win ? 'Следующий этаж' : 'Продолжить отсюда';","$('go').textContent = tr(win ? 'Следующий этаж' : 'Продолжить отсюда');"),("BUFFS[k][0], BUFFS[k][1], 26","tr(BUFFS[k][0]), BUFFS[k][1], 26"),("`${BUFFS[p.buff.k][0]} ${","`${tr(BUFFS[p.buff.k][0])} ${")])
patch('tron.js',[("`Из-под фиолетовых кругов уходите сразу, от дорожки отбегайте вбок. В среднем ${Math.round(avg)} кадров в секунду.`","tr('Из кругов уходите сразу, от дорожки отбегайте вбок.')"),("$('go').textContent = win ? 'Сразиться ещё раз' : 'Ещё раз';","$('go').textContent = tr(win ? 'Сразиться ещё раз' : 'Ещё раз');")])
for f in('play.html','tron.html'):
    s=open(B+f).read();s=re.sub(r'(<p id="t2">)[^<]*',r'\1'+('Из кругов уходите сразу, от дорожки отбегайте вбок.' if f[0]=='t' else ''),s);s=s.replace('<b></b><span><u>','<b></b><span><u>').replace('<h1 id="t1">Этаж 5</h1>','<h1 id="t1"></h1>').replace('Начать сначала','Начать этаж сначала').replace('aria-label="В меню"','aria-label="Меню"').replace('aria-label="Огонь"','aria-label="Урон"').replace('>Графика: высокая<','>Меню<' if 0 else '><');open(B+f,'w').write(s)
for f in('play.js','tron.js'):patch(f,[("{ try { ac ??= new","{ if (!muted) try { ac ??= new"),("import { tr, trf } from","import { tr, trf, muted } from")])
s=open(B+'words.js').read().replace("export { tr, trf };","let m = false; try { m = localStorage.getItem('duel.mute') === '1'; } catch { /* приватный режим */ }\nexport const muted = m; // звук выключен в настройках игры\nexport { tr, trf };");open(B+'words.js','w').write(s)
for f in('play.html','tron.html'):
    s=open(B+f).read();s,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>','<style>@font-face{font-family:Montserrat;src:url(../art/head.woff) format("woff");font-weight:500 900;font-display:swap}</style>',s);assert n==1;open(B+f,'w').write(s)
