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
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', f'--use-file-for-fake-video-capture={VIDEO}', '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    cx = b.new_context(viewport={'width': 393, 'height': 695}, device_scale_factor=2, has_touch=True, is_mobile=True, permissions=['camera'])
    if MOCK:
        cx.route('**/vendor/vision_bundle.mjs', lambda r: r.fulfill(path=ROOT + '/tools/mock/vision.mjs', content_type='text/javascript'))
        cx.route('**/vendor/peerjs.min.js', lambda r: r.fulfill(path=ROOT + '/tools/mock/peer.js', content_type='text/javascript'))
    def page(n):
        p = cx.new_page(); p.on('pageerror', lambda e: errs.append(f'{n}: {e}')); p.on('console', lambda m: errs.append(f'{n}: {m.text}') if m.type == 'error' else None); p.goto(URL); return p
    A = page('A'); shot = lambda p, n: p.screenshot(path=f'{OUT}/{n}.png')
    A.get_by_text('Понятно, к оружию').wait_for(); shot(A, '01-safety'); A.get_by_text('Понятно, к оружию').click()
    A.wait_for_timeout(400); shot(A, '02-menu')
    A.get_by_role('button', name='Штурмовые винтовки').click(); A.get_by_role('button', name=re.compile('Степь')).click(); A.get_by_role('button', name='Тигр').click(); A.get_by_role('button', name='Робот').click(); A.wait_for_timeout(400)
    A.screenshot(path=f'{OUT}/03-menu-full.png', full_page=True)
    # тренировка
    A.get_by_role('button', name='Тренировка').click(); wait(A, 'duel.info.playing', 90, 'арена'); wait(A, 'duel.info.locked', 60, 'человек в прицеле')
    A.wait_for_timeout(500); shot(A, '04-training'); u = 393 / 360; fire = (393 - 50 * u, 695 * .62)
    A.mouse.move(*fire); A.mouse.down(); wait(A, 'duel.info.shots>=6', 30, 'стрельба'); shot(A, '05-fire'); A.mouse.up(); i = A.evaluate('duel.info'); print('тренировка', i); assert i['shots'] >= 5 and i['hits'] >= 3, i
    A.mouse.click(50 * u, 695 * .62); A.wait_for_timeout(900); shot(A, '06-zoom'); print('зум', A.evaluate('duel.info.locked')); A.mouse.click(393 - 26 * u, 26 * u); wait(A, '!duel.info.playing')
    # бой
    A.get_by_role('button', name='Создать бой').click(); wait(A, 'duel.info.code', 60); A.locator('.code').wait_for(); code = A.evaluate('duel.info.code'); shot(A, '07-code')
    B = page('B'); B.wait_for_timeout(500)
    B.get_by_role('button', name='Золото').click(); B.get_by_role('button', name='Демон').click()
    B.get_by_role('button', name='Войти по коду').click(); B.get_by_label('Код боя').wait_for(timeout=90000); B.get_by_label('Код боя').fill(code); shot(B, '08-join'); B.get_by_role('button', name='Войти', exact=True).click()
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
    B.mouse.click(393 - 26 * u, 26 * u); wait(A, '!duel.info.match && !duel.info.playing', 15, 'выход соперника'); A.wait_for_timeout(200); shot(A, '15-left')
    # неверный код и альбомная ориентация
    B.get_by_role('button', name='Войти по коду').click(); B.get_by_label('Код боя').fill('00001'); B.get_by_role('button', name='Войти', exact=True).click(); B.get_by_text('Боя с таким кодом нет').wait_for(timeout=25000); print('неверный код: сообщение есть')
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
    print('ошибки страницы:', [e for e in errs if 'favicon' not in e]); print('ВСЁ ПРОШЛО')
