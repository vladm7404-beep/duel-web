"""Дымовая проверка на движке Safari: страница, меню и модель распознавания загружаются без ошибок."""
import functools, http.server, os, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
def wait_frame(p, name):
    for _ in range(300):
        for x in p.frames:
            if name in x.url: return x
        p.wait_for_timeout(200)
    raise AssertionError('не открылось: ' + name)
def still(p):
    """Живая модель рисуется процессором и не даёт снять экран: на время снимка замирает."""
    for x in p.frames:
        if 'pose.html' in x.url: x.evaluate('window.hold = 1')
    p.wait_for_timeout(1500)
def enter(p):
    p.locator('#splash.ready').wait_for(timeout=20000)
    if not p.locator('#splash.play').count(): p.locator('#splash').click()
    p.locator('#splash.play').click(); p.locator('#splash').wait_for(state='detached')
with sync_playwright() as pw:
    b = pw.webkit.launch(); c = b.new_context(**pw.devices['iPhone 15 Pro'], locale='ru-RU'); p = c.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e))); p.goto(f'http://127.0.0.1:{s.server_port}/'); enter(p); p.wait_for_timeout(500); os.makedirs(ROOT + '/shots', exist_ok=True); p.screenshot(path=ROOT + '/shots/18-webkit.png')
    fit = "()=>{const r=e=>e.getBoundingClientRect();return scrollY===0&&['#card','#go','#tiles'].every(q=>{const b=r(document.querySelector(q));return b.top>=0&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1})}"
    assert p.evaluate(fit), 'меню не помещается'
    p.locator('#tiles .heroes').click(); p.locator('[data-id=gvoin]').click(); p.wait_for_timeout(8000); still(p); p.screenshot(path=ROOT + '/shots/18-webkit-heroes.png'); p.locator('.plus').click(); p.wait_for_timeout(6000); still(p); p.screenshot(path=ROOT + '/shots/18-webkit-maker.png'); p.get_by_role('button', name='Назад').click(); p.get_by_role('button', name='Назад').click()
    p.on('console', lambda m: 'THREE.WebGLProgram' in m.text and errs.append(m.text[:300])); p.locator('#go').click()
    # завязка из двух кусков: дорога с пробуждением, потом алтарь
    for part in ('wake', 'altar'):
        p.locator(f'.tower3d[src*="altar.html#{part}-"]').wait_for(timeout=60000); p.frame_locator('.tower3d').get_by_role('button', name='Смотреть').click(timeout=240000); p.wait_for_timeout(2000); fr = next(x for x in p.frames if f'altar.html#{part}' in x.url)
        bright = fr.evaluate("l => { window.hold = 1; const P = probe, c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); return l.map(b => { P.begin(b); for (let i = 0; i < 24; i++) P.step(1 / 30); P.draw(); g.drawImage(P.gl.domElement, 0, 0, 32, 32); return g.getImageData(0, 0, 32, 32).data.reduce((a, v, i) => a + (i % 4 < 3 ? v : 0), 0) / 3072 | 0; }); }", [0, 3, 7] if part == 'wake' else [0, 5, 10, 13]); print(part, 'яркость кадров:', bright); assert min(bright) > 4, 'завязка не рисуется'
        fr.evaluate('window.hold = 0'); n = 0
        while p.locator(f'.tower3d[src*="altar.html#{part}-"]').count() and n < 20:
            n += 1
            try: fr.evaluate("() => probe.skip()")
            except Exception: pass
            p.wait_for_timeout(1500)
    fr = wait_frame(p, 'play.html'); fr.wait_for_function("document.body.classList.contains('ready')&&window.probe", timeout=240000); print('завязка и первый этаж: ок')
    assert not errs, errs; print('ошибок нет')
