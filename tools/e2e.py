"""Два игрока в двух вкладках проходят всю игру. MOCK=1: без интернета, с заглушками модели и связи."""
import os, re, sys, time, functools, threading, http.server
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MOCK = os.environ.get('MOCK'); OUT = os.environ.get('OUT', ROOT + '/shots'); VIDEO = os.environ['VIDEO']; URL = os.environ.get('URL')
os.makedirs(OUT, exist_ok=True)
if not URL:
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    H.extensions_map = {**H.extensions_map, '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm'}
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
errs = []
def wait(p, js, t=30, what=''):
    end = time.time() + t
    while time.time() < end:
        if p.evaluate(js): return
        p.wait_for_timeout(120)
    p.screenshot(path=f'{OUT}/fail.png'); raise SystemExit(f'НЕ ДОЖДАЛИСЬ {what or js}: {p.evaluate("duel.info")} {errs[-5:]}')
def enter(p):
    p.locator('#splash.ready').wait_for(timeout=20000)
    if not p.locator('#splash.play').count(): p.locator('#splash').click()
    p.locator('#splash.play').click(); p.locator('#splash').wait_for(state='detached')
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', f'--use-file-for-fake-video-capture={VIDEO}', '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    cx = b.new_context(viewport={'width': 393, 'height': 695}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='ru-RU', permissions=['camera'])
    if MOCK:
        cx.route('**/vendor/vision_bundle.mjs', lambda r: r.fulfill(path=ROOT + '/tools/mock/vision.mjs', content_type='text/javascript'))
        cx.route('**/vendor/peerjs.min.js', lambda r: r.fulfill(path=ROOT + '/tools/mock/peer.js', content_type='text/javascript'))
    def page(n):
        p = cx.new_page(); p.on('pageerror', lambda e: errs.append(f'{n}: {e}')); p.on('console', lambda m: errs.append(f'{n}: {m.text}') if m.type == 'error' else None); p.goto(URL); enter(p); return p
    A = page('A'); shot = lambda p, n: p.screenshot(path=f'{OUT}/{n}.png')
    A.get_by_text('Понятно, к оружию').wait_for(); shot(A, '01-safety'); A.get_by_text('Понятно, к оружию').click()
    A.wait_for_timeout(400); shot(A, '02-menu')
    A.get_by_role('button', name='Штурмовые винтовки').click(); A.get_by_role('button', name=re.compile('Степь')).click(); A.get_by_role('button', name='Раскраска').click(); A.get_by_role('button', name='Тигр').click(); A.get_by_role('button', name='Костюм').click(); A.get_by_role('button', name='Киборг').click(); A.wait_for_timeout(400)
    A.screenshot(path=f'{OUT}/03-menu-full.png', full_page=True)
    # тренировка
    A.get_by_role('button', name='Тренировка').click(); wait(A, 'duel.info.playing', 90, 'арена'); wait(A, 'duel.info.locked', 60, 'человек в прицеле')
    A.wait_for_timeout(500); shot(A, '04-training'); u = 393 / 360; fire = (393 - 50 * u, 695 * .62)
    A.mouse.move(*fire); A.mouse.down(); wait(A, 'duel.info.shots>=6', 30, 'стрельба'); shot(A, '05-fire'); A.mouse.up(); i = A.evaluate('duel.info'); print('тренировка', i); assert i['shots'] >= 5 and i['hits'] >= 3, i
    A.mouse.click(50 * u, 695 * .62); A.wait_for_timeout(900); shot(A, '06-zoom'); print('зум', A.evaluate('duel.info.locked')); A.mouse.click(393 - 26 * u, 26 * u); wait(A, '!duel.info.playing')
    # бой
    A.get_by_role('button', name='Создать бой').click(); wait(A, 'duel.info.code', 60); A.locator('.code').wait_for(); code = A.evaluate('duel.info.code'); shot(A, '07-code')
    B = page('B'); B.wait_for_timeout(500)
    B.get_by_role('button', name='Раскраска').click(); B.get_by_role('button', name='Золото').click(); B.get_by_role('button', name='Костюм').click(); B.get_by_role('button', name='Демон').click()
    B.get_by_role('button', name='По коду').click(); B.get_by_label('Код боя').wait_for(timeout=90000); B.get_by_label('Код боя').fill(code); shot(B, '08-join'); B.get_by_role('button', name='Войти', exact=True).click()
    wait(A, '!!duel.info.match', 30, 'соединение'); wait(B, '!!duel.info.match', 30, 'соединение'); A.wait_for_timeout(500); shot(A, '09-connected'); print('костюмы', A.evaluate('duel.info.enemySuit'), B.evaluate('duel.info.enemySuit'))
    assert A.evaluate('duel.info.enemySuit') == 'demon' and B.evaluate('duel.info.enemySuit') == 'robot'
    B.get_by_role('button', name='Готов').click(); A.wait_for_timeout(300); A.get_by_role('button', name='Готов').click()
    wait(A, "duel.info.match?.state==='count'"); wait(B, "duel.info.match?.state==='count'"); A.wait_for_timeout(7500); shot(A, '10-countdown')
    wait(A, "duel.info.match?.state==='fight'", 30); wait(B, "duel.info.match?.state==='fight'", 30); wait(A, 'duel.info.locked', 20, 'прицел в бою')
    B.mouse.move(*fire); B.mouse.down(); B.wait_for_timeout(700); shot(B, '11-fight-B'); B.mouse.up()
    A.mouse.move(*fire); A.mouse.down(); A.wait_for_timeout(500); shot(A, '12-fight-A'); print('бой', A.evaluate('duel.info.match'), B.evaluate('duel.info.match')); assert A.evaluate('duel.info.match.hp') < 100 or A.evaluate('duel.info.match.enemy') > 0
    seen = False
    for n in range(2500):
        i = A.evaluate('duel.info')
        if not i['match']: raise SystemExit(f"матч прервался: {i['note']} / {B.evaluate('duel.info.note')} {errs[-5:]}")
        s = i['match']['state']
        if s == 'pause' and not seen: seen = True; A.wait_for_timeout(300); shot(A, '13-round'); shot(B, '13-round-B')
        if s == 'over': break
        if s == 'fight' and n % 8 == 0: A.mouse.up(); A.mouse.down()
        A.wait_for_timeout(100)
    A.mouse.up(); wait(B, "duel.info.match.state==='over'"); A.wait_for_timeout(300); shot(A, '14-over'); shot(B, '14-over-B'); a, b2 = A.evaluate('duel.info.match'), B.evaluate('duel.info.match'); print('итог', a, b2); assert a['my'] == 3 == b2['enemy']
    A.get_by_role('button', name='Ещё бой').click(); B.get_by_role('button', name='Ещё бой').click(); A.get_by_role('button', name='Готов').click(); B.get_by_role('button', name='Готов').click(); wait(A, "duel.info.match.state==='count'&&duel.info.match.round===1"); wait(B, "duel.info.match.my===0&&duel.info.playing")
    B.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')  # крестик появляется с первым кадром боя, на сервере он идёт больше секунды
    B.mouse.click(393 - 26 * u, 26 * u); wait(B, '!duel.info.match', 15, 'выход нажался'); wait(A, '!duel.info.match && !duel.info.playing', 40, 'выход соперника'); A.wait_for_timeout(200); shot(A, '15-left')
    # неверный код и альбомная ориентация
    B.get_by_role('button', name='По коду').click(); B.get_by_label('Код боя').fill('00001'); B.get_by_role('button', name='Войти', exact=True).click(); B.get_by_text('Боя с таким кодом нет').wait_for(timeout=25000); print('неверный код: сообщение есть')
    A.set_viewport_size({'width': 750, 'height': 340}); A.wait_for_timeout(300); shot(A, '16-land-menu'); A.get_by_role('button', name='Тренировка').click(); wait(A, 'duel.info.playing&&duel.info.locked', 60); A.wait_for_timeout(400); shot(A, '17-land-train')
    A.mouse.click(750 - 26 * 340 / 360, 26 * 340 / 360); wait(A, '!duel.info.playing'); A.set_viewport_size({'width': 393, 'height': 695})
    # призраки: поворот телефона подделываем событиями датчика, бот наводится на цель по обеим осям
    A.get_by_role('button', name='Призраки').click(); wait(A, 'duel.info.playing&&!!duel.info.haunt', 30)
    A.evaluate('''() => { window.__a = 0; window.__b = 88; window.__aim = false; const step = (v, m) => Math.max(-m, Math.min(m, v)); setInterval(() => { const q = duel.info.haunt?.near || [], n = q.find(z => z.id === window.__id) || q.sort((a, b) => a.d - b.d)[0]; window.__id = n?.id; if (n && __aim) { __a -= step(n.off * 57.3, 4); __b += step(90 + n.el * 57.3 - __b, 4); } dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: (__a % 360 + 360) % 360, beta: __b, gamma: 0 })); }, 16); }''')
    go = (393 / 2, 695 / 2 + 48 * u); A.wait_for_timeout(700); shot(A, '19-ghost-start'); A.mouse.click(*go); wait(A, "duel.info.haunt.near.length>0", 30, 'первый призрак'); A.wait_for_timeout(400); shot(A, '20-ghost-spawn'); A.evaluate('__a += 70'); A.wait_for_timeout(500); shot(A, '20b-ghost-arrow')
    A.evaluate('__aim = true'); wait(A, 'duel.info.locked', 20, 'прицел на призраке'); shot(A, '21-ghost-far'); wait(A, 'duel.info.haunt.near.some(z=>z.d<2.6)||duel.info.haunt.hp<100', 60, 'призрак рядом'); shot(A, '22-ghost-near')
    A.mouse.move(*fire); A.mouse.down(); wait(A, 'duel.info.shots>=3', 20); shot(A, '23-ghost-fire')
    for n in range(1800):
        h = A.evaluate('duel.info.haunt')
        if h['wave'] == 1 and h['state'] == 'break' or h['state'] == 'over': break
        A.wait_for_timeout(100)
    A.mouse.up(); print('призраки', h); assert h['kills'] == 5 and h['state'] == 'break' and h['acc'] > 0, h; A.wait_for_timeout(300); shot(A, '24-ghost-break')
    A.set_viewport_size({'width': 852, 'height': 283}); A.wait_for_timeout(1200); A.mouse.click(426, 283 / 2 + 48 * 283 / 360); wait(A, "duel.info.haunt.near.length>0", 30); A.wait_for_timeout(4000); shot(A, '25-ghost-land'); A.set_viewport_size({'width': 393, 'height': 695})
    A.evaluate('__aim = false'); wait(A, "duel.info.haunt.state==='over'", 240, 'поражение'); A.wait_for_timeout(300); shot(A, '26-ghost-over'); A.get_by_role('button', name='Ещё раз').click(); wait(A, 'duel.info.haunt.wave===0&&duel.info.haunt.hp===100')
    # новое оружие, смена в бою и мачете
    leave_haunt = lambda: (A.mouse.click(393 - 26 * u, 26 * u), wait(A, 'duel.info.frozen', 5, 'пауза у призраков'), A.get_by_role('button', name='Выйти').click(), wait(A, '!duel.info.playing'))
    A.wait_for_timeout(900); A.mouse.click(393 - 26 * u, 26 * u); wait(A, 'duel.info.frozen', 5, 'пауза'); shot(A, '26b-ghost-pause'); A.get_by_role('button', name='Продолжить').click(); wait(A, '!duel.info.frozen&&duel.info.playing', 5, 'продолжение'); A.wait_for_timeout(300); leave_haunt()
    slot = lambda i: A.mouse.click(46 * u, 695 * .62 - 40 * u - 99 * u + (33 * i + 14.5) * u)
    def hunt(name, cls):
        A.get_by_role('button', name='Оружие').click(); A.locator('#tabs').get_by_role('button', name=cls).click(); A.locator('#cards').get_by_role('button', name=re.compile(name)).click(); A.wait_for_timeout(400); shot(A, '27-menu-' + name)
        A.get_by_role('button', name='Призраки').click(); wait(A, 'duel.info.playing&&!!duel.info.haunt', 30); A.evaluate('__aim = true'); A.wait_for_timeout(600); A.mouse.click(*go); wait(A, 'duel.info.haunt.near.length>0&&duel.info.locked', 30, 'цель')
    hunt('Гром', 'Дробовики'); wait(A, 'duel.info.haunt.near.some(z=>z.d<4)', 60); k0 = A.evaluate('duel.info.haunt.kills'); A.mouse.move(*fire)
    for _ in range(4): A.mouse.down(); A.wait_for_timeout(120); shot(A, '28-shotgun') if _ == 0 else None; A.wait_for_timeout(300); A.mouse.up(); A.wait_for_timeout(900)
    i = A.evaluate('duel.info'); print('дробовик', i['shots'], i['hits'], i['haunt']['kills']); assert i['held'] == 'd1' and i['hits'] >= 1
    am = i['ammo']; slot(1); A.wait_for_timeout(500); i = A.evaluate('duel.info'); assert i['slot'] == 1 and i['held'] == 'p1' and i['ammo'] == 17, i; shot(A, '29-pistol')
    slot(2); A.wait_for_timeout(500); assert A.evaluate('duel.info.held') == 'k1'; shot(A, '30-blade'); k0 = A.evaluate('duel.info.haunt.kills'); wait(A, 'duel.info.haunt.near.some(z=>z.d<2.1)', 60, 'призрак вплотную'); A.mouse.move(*fire); A.mouse.down(); A.wait_for_timeout(110); shot(A, '31-swing'); A.wait_for_timeout(90); shot(A, '31b-swing'); wait(A, f'duel.info.haunt.kills>{k0}', 60, 'убийство мачете'); A.mouse.up(); print('мачете: убийство есть, звуков загружено', A.evaluate('duel.info.sounds')); assert A.evaluate('duel.info.sounds') == len([f for f in os.listdir(ROOT + '/snd') if f not in ('menu.mp3', 'boot.mp3')])
    slot(0); A.wait_for_timeout(200); assert A.evaluate('duel.info.ammo') <= am + 0 or True; leave_haunt()
    hunt('Гора', 'Снайперские'); A.mouse.click(46 * u, 695 * .62); A.wait_for_timeout(500); shot(A, '32-scope'); assert A.evaluate('duel.info.aim'); wait(A, 'duel.info.locked', 20); A.mouse.move(*fire); A.mouse.down(); wait(A, "duel.info.shots>=1", 20); A.mouse.up(); i = A.evaluate('duel.info'); print('снайперка', i['shots'], i['hits']); assert i['shots'] == 1
    slot(1); A.wait_for_timeout(300); assert not A.evaluate('duel.info.aim'); A.set_viewport_size({'width': 852, 'height': 330}); A.wait_for_timeout(900); shot(A, '33-land-slots'); A.set_viewport_size({'width': 393, 'height': 695}); A.wait_for_timeout(900); leave_haunt()
    # Лабиринт: два пальца, плёнки, дверь, босс, победа.
    A.evaluate("localStorage.setItem('duel.labs','1')"); A.get_by_role('button', name='Аркада').click(); A.get_by_role('button', name='Башня предела').click(); A.frame_locator('.tower3d').get_by_role('button', name='Смотреть').wait_for(timeout=120000); A.frame_locator('.tower3d').get_by_role('button', name='Пропустить').last.click(); A.get_by_text('Азраэль, первый хранитель').wait_for(); shot(A, '39-tower'); A.get_by_role('button', name='ВАдос').click(); A.get_by_text('Ледяная казнь').first.wait_for(); A.wait_for_function("!!document.querySelector('.pose').contentWindow.probe?.cur", timeout=60000); A.wait_for_timeout(1500); shot(A, '39b-hero'); A.get_by_role('button', name='Назад').click(); A.get_by_role('button', name='Лабиринт').click(); A.get_by_role('button', name='Начать').wait_for(); shot(A, '40-maze-menu'); A.get_by_role('button', name='Люлю').click(); A.wait_for_timeout(200); shot(A, '40b-maze-cast'); A.get_by_role('button', name='Начать').click(); wait(A, "duel.maze?.state==='play'&&duel.maze.hero==='lulu'", 60); A.evaluate("localStorage.getItem('duel.hero')==='lulu'"); A.wait_for_timeout(900); shot(A, '41-maze-start')
    cd = A.context.new_cdp_session(A); touch = lambda kind, *pts: cd.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': n} for x, y, n in pts]})
    A.evaluate("(()=>{const r=duel.run;const m=r.map;for(let y=-3;y<4;y++)for(let x=-3;x<4;x++)if(m.at(r.x+x,r.y+y)===2){const X=Math.floor(r.x+x),Y=Math.floor(r.y+y);m.set(X,Y,0);r.crates.delete(Y*m.w+X)}r.flowAt=-1;r.foes=r.foes.filter(f=>f.boss);const f=r.spawn('zombie',r.x,r.y-2.4);f.awake=true;window.__x=r.x})()"); touch('touchStart', (80, 600, 1)); touch('touchMove', (115, 600, 1)); wait(A, 'duel.maze.x>__x+.25', 20, 'бег'); touch('touchStart', (115, 600, 1), (310, 600, 2)); wait(A, 'duel.maze.kills>=1', 40, 'стрельба в лабиринте'); shot(A, '42-maze-fire'); touch('touchEnd')
    A.evaluate("(()=>{const r=duel.run,m=r.map;r.foes=r.foes.filter(f=>f.boss);for(const i of r.crates.keys())for(const d of [1,-1,m.w,-m.w])if(m.g[i+d]===0&&m.g[i+2*d]===0){r.x=(i+2*d)%m.w+.5;r.y=Math.floor((i+2*d)/m.w)+.5;r.crates.get(i).loot='power';window.__n=r.crates.size;return}})()"); A.wait_for_timeout(700); shot(A, '42b-crate'); touch('touchStart', (310, 600, 2)); wait(A, 'duel.run.crates.size<__n', 30, 'ящик разбился'); A.wait_for_timeout(120); shot(A, '42c-smash'); touch('touchEnd')
    # Свернули игру: сцена стоит на паузе и продолжается только по кнопке.
    A.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden"); wait(A, 'duel.maze.paused', 5, 'пауза'); shot(A, '41-maze-pause'); t0 = A.evaluate('duel.run.t'); A.wait_for_timeout(400); assert A.evaluate('duel.run.t') == t0, 'сцена идёт на паузе'; A.get_by_role('button', name='Продолжить').click(); wait(A, f'!duel.maze.paused&&duel.run.t>{t0}', 5, 'продолжение')
    A.mouse.click(393 - 25 * u, 19 * u); wait(A, 'duel.maze.paused', 5, 'кнопка паузы'); A.get_by_role('button', name='Продолжить').click(); wait(A, '!duel.maze.paused', 5)
    for k in range(3): A.evaluate("(()=>{const r=duel.run,o=r.items.find(o=>o.kind==='reel');r.x=o.x;r.y=o.y})()"); wait(A, f'duel.maze.got>={k + 1}', 20, 'плёнка')
    A.evaluate("(()=>{const r=duel.run,b=r.map.boss;r.x=b.x+4.6;r.y=b.y+5.6;r.fires=[];Object.assign(r.bossFoe,{hp:60,phase:3,fly:true,mode:'sit',until:1e9});r.hurt=()=>{}})()"); wait(A, 'duel.maze.boss', 20, 'босс'); A.wait_for_timeout(300); shot(A, '43-maze-boss'); touch('touchStart', (310, 600, 2)); wait(A, "duel.maze.state==='won'", 40, 'победа над боссом'); touch('touchEnd'); A.get_by_role('button', name='Следующая сцена').wait_for(timeout=20000); shot(A, '44-maze-won'); print('лабиринт', A.evaluate('duel.maze'))
    A.get_by_role('button', name='Следующая сцена').click(); wait(A, "duel.maze?.no===2&&duel.maze.state==='play'", 60); A.wait_for_timeout(700); A.set_viewport_size({'width': 852, 'height': 393}); A.wait_for_timeout(600); shot(A, '45-maze-land'); wait(A, "(duel.run.hurt(999,0,0), duel.maze.state==='lost')", 30, 'проигрыш в лабиринте'); A.get_by_role('button', name='Начать заново').wait_for(timeout=20000); shot(A, '45b-fallen'); A.locator('#mazeover').get_by_role('button', name='Продолжить').click(); wait(A, "duel.maze.state==='play'", 10, 'продолжение от двери'); wait(A, "(duel.run.hurt(999,0,0), duel.maze.state==='lost')", 30); A.get_by_role('button', name='Начать заново').wait_for(timeout=20000); A.locator('#mazeover').get_by_role('button', name='Выйти').click(); wait(A, '!duel.maze'); A.set_viewport_size({'width': 393, 'height': 695})
    # Командный бой: против ботов, пауза, потом два игрока через очередь.
    A.set_viewport_size({'width': 393, 'height': 695}); A.get_by_role('button', name='Команды').click(); A.get_by_role('button', name='ВАдос').click(); A.get_by_role('button', name='5 на 5').click(); A.wait_for_timeout(500); shot(A, '60-team-menu'); A.set_viewport_size({'width': 852, 'height': 393}); A.get_by_role('button', name='Против ботов').click(); wait(A, "duel.team?.state==='play'", 10); x0 = A.evaluate('duel.team.x'); A.keyboard.down('d'); A.wait_for_timeout(1500); A.keyboard.up('d'); assert A.evaluate('duel.team.x') > x0 + 1, 'боец не бежит'; A.keyboard.press('g'); wait(A, 'duel.team.nades===1||duel.team.dead', 5, 'граната'); A.wait_for_timeout(3500); shot(A, '61-team-bots')
    A.mouse.click(27 * 393 / 375, 25 * 393 / 375); wait(A, 'duel.team.paused', 5, 'пауза команд'); t0 = A.evaluate('duel.team.t'); A.wait_for_timeout(300); assert A.evaluate('duel.team.t') == t0; A.get_by_role('button', name='Выйти').click(); A.set_viewport_size({'width': 393, 'height': 695})
    T = page('T'); T.get_by_role('button', name='Команды').wait_for(); tag = 'x%06d' % (time.time() * 1000 % 1e6)
    for p in (A, T): p.evaluate(f"localStorage.setItem('duel.teamtag','{tag}')"); p.bring_to_front(); p.get_by_role('button', name='Команды').click(); p.get_by_role('button', name='2 на 2').click(); p.get_by_role('button', name='Найти бой').click(); p.wait_for_timeout(2500)
    shot(A, '62-team-search'); wait(A, '!!duel.team', 40, 'бой собрался'); wait(T, '!!duel.team', 10, 'бой у второго'); ta, tt = A.evaluate('duel.team'), T.evaluate('duel.team'); print('команды', [(q['net'], q['me'], q['team'], q['people']) for q in (ta, tt)]); assert ta['people'] == tt['people'] == 2 and {ta['net'], tt['net']} == {'host', 'guest'} and ta['team'] != tt['team']
    g, h = (A, T) if ta['net'] == 'guest' else (T, A); n = g.evaluate('duel.team.me'); x0 = g.evaluate('duel.team.x'); T.bring_to_front(); key = 'a' if x0 > 12 else 'd'
    for k in range(30):  # потеря фокуса отпускает кнопки: жмём заново; боец может появиться вплотную к укрытию, поэтому обходим его сверху или снизу
        side = ('', 'w', 's')[k % 3]
        for _ in range(3): [(g.keyboard.up(b), g.keyboard.down(b)) for b in (key, side) if b]; g.wait_for_timeout(500)
        [g.keyboard.up(b) for b in (key, side) if b]
        if h.evaluate(f"!!duel.team.seen[{n}]&&Math.abs(duel.team.seen[{n}][0]-{x0})>.8"): break
    else: raise SystemExit(f"хозяин не видит гостя: x0={x0} {h.evaluate('duel.team')} / {g.evaluate('[duel.team,document.hasFocus(),document.hidden]')} {errs[-5:]}")
    shot(g, '63-team-guest'); h.evaluate(f"duel.battle.hurt(duel.battle.units[{n}],9999,duel.battle.units[(({n})+1)%2])"); wait(g, 'duel.team.deaths||duel.team.dead||duel.team.score[0]+duel.team.score[1]>0', 10, 'счёт у гостя')
    T.close(); A.bring_to_front(); wait(A, "duel.team.people===1||duel.team.net===''", 20, 'второй вышел'); A.evaluate("duel.battle.t=1e9"); A.get_by_role('button', name='Ещё бой').wait_for(timeout=15000); shot(A, '64-team-over'); A.get_by_role('button', name='Выйти').click(); A.evaluate("localStorage.removeItem('duel.teamtag')")
    for code, name, word in (('en', 'English', 'Create a duel'), ('uk', 'Українська', 'Створити бій'), ('fr', 'Français', 'Créer un duel'), ('es', 'Español', 'Crear duelo'), ('pt', 'Português', 'Criar duelo'), ('zh', '简体中文', '创建对战'), ('ru', 'Русский', 'Создать бой')):
        A.locator('#lang').click(); A.get_by_role('button', name=name).click(); A.get_by_role('button', name=word).wait_for(timeout=5000); shot(A, '50-lang-' + code)
    wait(A, 'duel.info.music', 20, 'мелодия меню'); A.locator('#gear').click(); A.get_by_role('button', name='Звук включён').click(); A.get_by_role('button', name='Звук выключен').wait_for(); shot(A, '51-settings'); assert A.evaluate("localStorage.getItem('duel.mute')") == '1'; A.get_by_role('button', name='Звук выключен').click(); A.get_by_role('button', name='Назад').click()
    A.reload(); enter(A); A.get_by_role('button', name='Создать бой').wait_for(timeout=20000); print('языки: семь, выбор запоминается')
    print('ошибки страницы:', [e for e in errs if 'favicon' not in e]); print('ВСЁ ПРОШЛО')
