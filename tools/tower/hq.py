# Качество: полная резкость экрана с автоснижением и камера ближе. Идёт после ld.py
for f in('play.js','tron.js'):
    p='/home/claude/bashnya/'+f;s=open(p).read()
    if 'let RES' in s:continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,a[:80],s.count(a));s=s.replace(a,b)
    r("Math.min(devicePixelRatio, [1, 1.5, 2][Q])","Math.min(devicePixelRatio, [1, 1.5, RES][Q])")
    r("let Q = 2; const QN","""// Резкость экрана: начинаем с полной; если телефон не держит кадры, сбавляем по ступеньке и помним до закрытия игры
let RES = 3; try { RES = +sessionStorage.getItem('duel.pr') || 3; } catch { /* приватный режим */ }
let pn = 0, ps = 0; function pace(ms) { if (Q !== 2 || RES <= 2 || !on) { pn = -60; ps = 0; return; } if (++pn <= 0 || ms > 200) return; ps += ms; if (pn < 90) return; if (ps / pn > 18.6) { RES -= .5; try { sessionStorage.setItem('duel.pr', RES); } catch { /* приватный режим */ } size(); pn = -40; } else pn = 0; ps = 0; }
let Q = 2; const QN""")
    r("if (last && t - last < 400) { frames++;","if (last) pace(t - last); if (last && t - last < 400) { frames++;")
    if f=='play.js':r("eli ? por ? 34 : 27 : por ? 31.5 : 25)","eli ? por ? 31 : 24 : por ? 26.5 : 20.5)")
    else:r("por ? 31 : 24)","por ? 26.5 : 20.5)")
    r("get st() { return st; }","size, get RES() { return RES; }, pace, get st() { return st; }")
    open(p,'w').write(s)
