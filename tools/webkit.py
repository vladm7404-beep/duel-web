"""Дымовая проверка на движке Safari: страница, меню и модель распознавания загружаются без ошибок."""
import functools, http.server, os, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H.extensions_map = {**H.extensions_map, '.mjs': 'text/javascript', '.wasm': 'application/wasm'}
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
def enter(p):
    p.locator('#splash.ready').wait_for(timeout=20000)
    if not p.locator('#splash.play').count(): p.locator('#splash').click()
    p.locator('#splash.play').click(); p.locator('#splash').wait_for(state='detached')
with sync_playwright() as pw:
    b = pw.webkit.launch(); c = b.new_context(**pw.devices['iPhone 15 Pro'], locale='ru-RU'); p = c.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e))); p.goto(f'http://127.0.0.1:{s.server_port}/'); enter(p); p.get_by_text('Понятно, к оружию').click(); p.get_by_role('button', name='Костюм').click(); p.get_by_role('button', name='Киборг').click(); p.wait_for_timeout(500); os.makedirs(ROOT + '/shots', exist_ok=True); p.screenshot(path=ROOT + '/shots/18-webkit.png')
    fit = "() => { const m = document.getElementById('menu'), r = e => e.getBoundingClientRect(), f = r(document.getElementById('bar')); return m.scrollTop === 0 && scrollY === 0 && r(m).top === 0 && f.bottom <= innerHeight + 1 && [...document.querySelectorAll('.pick button')].every(b => !b.offsetParent || (r(b).height < 160 && r(b).bottom <= f.top + 1)); }"
    assert p.evaluate(fit), 'меню не помещается: костюмы'
    for tab in ('Раскраска', 'Оружие'):
        p.get_by_role('button', name=tab).click(); p.wait_for_timeout(300); p.screenshot(path=ROOT + f'/shots/18-webkit-{tab}.png'); assert p.evaluate(fit), 'меню не помещается: ' + tab
    p.evaluate("localStorage.setItem('duel.labs','1')")
    p.get_by_role('button', name='Аркада').click(); p.get_by_role('button', name='Башня предела').click(); f = p.frame_locator('.tower3d'); f.get_by_role('button', name='Смотреть').click(timeout=180000); p.wait_for_timeout(3000)
    fr = next(x for x in p.frames if 'altar.html' in x.url); p.on('console', lambda m: 'THREE.WebGLProgram' in m.text and errs.append(m.text[:300]))
    fr.evaluate("probe.late()")
    bright = fr.evaluate("() => { window.hold = 1; const P = probe, c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); return [37, 40, 49, 62, 112].map(b => { P.begin(b); for (let i = 0; i < 24; i++) P.step(1 / 30); P.draw(); g.drawImage(P.gl.domElement, 0, 0, 32, 32); return g.getImageData(0, 0, 32, 32).data.reduce((a, v, i) => a + (i % 4 < 3 ? v : 0), 0) / 3072 | 0; }); }"); print('алтарь, яркость кадров:', bright); assert min(bright) > 4, 'эффекты у алтаря не рисуются'
    fr.evaluate('window.hold = 0'); n = 0
    while not p.get_by_role('button', name='Как всё началось').count() and n < 40:
        n += 1; k = fr.evaluate("async () => { await probe.skip(); return document.getElementById('out').classList.contains('on'); }") if not fr.is_detached() else True; p.wait_for_timeout(1500 if k else 100)
    print('глав пропущено:', n); p.get_by_role('button', name='Как всё началось').wait_for(timeout=60000); p.get_by_role('button', name='Назад').click(); print('завязка: ок')
    p.get_by_role('button', name='Лабиринт').click(); p.wait_for_timeout(300); p.screenshot(path=ROOT + '/shots/18-webkit-maze-menu.png'); p.get_by_role('button', name='Начать').click(); t = time.time(); p.wait_for_function("duel.maze.state === 'play'", timeout=120000); print('лабиринт загрузился за', round(time.time() - t, 1), 'с')
    p.evaluate("(()=>{const r=duel.run;r.hurt=()=>{};['zombie','duck','toaster','cactus','ghost'].forEach((k,i)=>{r.spawn(k,r.x+Math.cos(i*1.25)*2.2,r.y+Math.sin(i*1.25)*2.2).awake=true})})()"); p.wait_for_timeout(500); p.screenshot(path=ROOT + '/shots/18-webkit-maze.png')
    ms = p.evaluate("new Promise(r=>{let n=0,t=performance.now();const f=()=>++n<40?requestAnimationFrame(f):r((performance.now()-t)/40);f()})"); print('лабиринт в WebKit, мс на кадр:', round(ms, 1)); p.reload(); enter(p); p.wait_for_timeout(500); p.get_by_role('button', name='Команды').click(); p.wait_for_timeout(500); p.screenshot(path=ROOT + '/shots/18-webkit-team-menu.png'); p.get_by_role('button', name='Против ботов').click(); p.wait_for_timeout(5000); assert p.evaluate("duel.team.state") == 'play'; p.screenshot(path=ROOT + '/shots/18-webkit-team.png'); ms = p.evaluate("new Promise(r=>{let n=0,t=performance.now();const f=()=>++n<40?requestAnimationFrame(f):r((performance.now()-t)/40);f()})"); print('команды в WebKit, мс на кадр:', round(ms, 1)); p.reload(); enter(p); p.wait_for_timeout(500)
    t = time.time()
    while time.time() - t < 90 and not p.evaluate('duel.info.model'): p.wait_for_timeout(500)
    print('модель в WebKit:', p.evaluate('duel.info.model'), f'{time.time() - t:.1f} с', 'ошибки:', errs)
    # Прямой вызов модели на кадре с человеком.
    r = p.evaluate("""async () => { const v = await import('./vendor/vision_bundle.mjs'), f = await v.FilesetResolver.forVisionTasks('./vendor/wasm'); const m = await v.PoseLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: './vendor/pose.task', delegate: 'CPU' }, runningMode: 'IMAGE' }); const i = new Image(); i.src = 'tools/data/person.jpg'; await i.decode(); return m.detect(i).landmarks.length; }""")
    print('людей на кадре:', r); assert r == 1 and not errs, errs
