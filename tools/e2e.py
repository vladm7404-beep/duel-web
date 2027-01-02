"""Проверка оболочки: меню, герои, свой герой, магазин, этажи, вход в башню, встреча с призванным и возвращение. SITE=папка, OUT=снимки."""
import functools, http.server, json, os, threading
from playwright.sync_api import sync_playwright
ROOT = os.environ.get('SITE') or os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.environ.get('OUT', '/tmp/shots'); os.makedirs(OUT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{s.server_port}/'
def wait_frame(p, name):
    for _ in range(300):
        for x in p.frames:
            if name in x.url: return x
        p.wait_for_timeout(200)
    raise AssertionError('не открылось: ' + name)
def enter(p):
    p.locator('#splash.ready').wait_for(timeout=20000)
    if not p.locator('#splash.play').count(): p.locator('#splash').click()
    p.locator('#splash.play').click(); p.locator('#splash').wait_for(state='detached')
get = lambda p, k: p.evaluate('k=>localStorage.getItem("duel."+k)', k)
# всё меню на экране, ничего не вылезает и не накладывается
FIT = "()=>{const r=e=>e.getBoundingClientRect(),l=['#card','#go','#tiles'].map(q=>r(document.querySelector(q)));return scrollY===0&&l.every(b=>b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1)&&l[0].bottom<=l[1].top&&(l[1].bottom<=l[2].top||l[2].right<=l[1].left)&&[...document.querySelectorAll('#menu b,#menu small,#menu h1')].every(b=>r(b).right<=innerWidth+1&&r(b).left>=-1)}"
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    for w, h in ((393, 800), (360, 600), (844, 390), (1280, 800)):
        for loc in ('ru-RU', 'en-US', 'uk-UA', 'fr-FR', 'es-ES', 'pt-BR', 'zh-CN'):
            c = b.new_context(viewport={'width': w, 'height': h}, locale=loc); p = c.new_page(); p.goto(URL); p.wait_for_function("document.querySelector('#tiles b')"); p.evaluate("document.getElementById('splash').remove()"); p.wait_for_timeout(250); p.screenshot(path=f'{OUT}/menu-{w}-{loc[:2]}.png'); assert p.evaluate(FIT), f'меню не помещается: {w}x{h} {loc}'; c.close()
    print('меню помещается на четырёх экранах и семи языках')
    c = b.new_context(viewport={'width': 393, 'height': 800}, locale='ru-RU', has_touch=True); p = c.new_page(); p.set_default_timeout(90000); errs = []
    p.on('pageerror', lambda e: errs.append(str(e)[:300])); p.on('response', lambda r: r.status > 399 and errs.append(f'{r.status} {r.url}')); p.goto(URL); enter(p)
    asks = p.evaluate("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/vendor|pose\\.task|peer/.test(n)).length"); assert asks == 0, 'грузится старьё лазертага'
    p.click('#tiles .heroes'); assert p.locator('.climbers .shut').count() == 5; p.get_by_role('button', name='Орки').click(); p.click('[data-id=gorkk]'); assert p.locator('.stick .main').is_disabled(); p.get_by_role('button', name='Люди').click(); HERO = "k=>document.querySelector('.scene3 iframe')?.contentWindow.probe?.cur?.key===k"
    for i, k in (('gvoin', 'torg+voin+kon'), ('vik', 'torg'), ('lulu', 'lulu'), ('E', ''), ('gelfw', 'torg+elfw+lulu'), ('L', ''), ('gvoin', 'torg+voin+kon')): p.get_by_role('button', name={'E': 'Эльфы', 'L': 'Люди'}[i]).click() if not k else (p.click(f'[data-id={i}]'), p.wait_for_function(HERO, arg=k))
    p.wait_for_timeout(600); p.screenshot(path=f'{OUT}/heroes.png'); p.get_by_role('button', name='Выбрать').click(); assert get(p, 'hero') == 'gvoin'; print('призванные: двое открыты, остальные ждут в башне')
    p.click('#card'); p.click('.plus'); p.get_by_role('button', name='Эльф', exact=True).click(); p.get_by_role('button', name='Пистолеты').click(); p.get_by_role('button', name='Огонь').click(); p.fill('.sheet input', '<b>Левиан'); p.screenshot(path=f'{OUT}/maker.png'); p.get_by_role('button', name='Создать').click()
    own = json.loads(get(p, 'own')); assert len(own) == 1 and own[0]['body'] == 'elfm' and own[0]['arm'] == 'vados' and own[0]['el'] == 'zuza'; assert p.locator('#card b').inner_text() == '<b>Левиан'; print('свой герой создан')
    p.evaluate("localStorage.setItem('duel.gold','5000')"); p.click('#tiles .shop'); p.get_by_text('Щиты').click(); p.locator('details[open] .tile').first.click(); p.wait_for_function("document.querySelector('details[open] iframe').contentWindow.fine"); p.locator('.about').get_by_role('button', name='Купить').click(); p.wait_for_function("+localStorage.getItem('duel.gold')<5000", timeout=8000); p.get_by_role('button', name='Назад').click(); assert int(p.locator('#coins').inner_text()) < 5000; print('магазин продаёт')
    # первый вход: сначала завязка, за ней сам этаж
    p.click('#go'); f = p.frame_locator('.tower3d'); f.locator('body').wait_for(); assert 'altar.html#wake-zuza-wvados-belfm' in p.locator('.tower3d').get_attribute('src'); p.evaluate("postMessage({menu:1},'*')"); p.wait_for_function("document.querySelector('.tower3d')?.src.includes('altar.html#altar-zuza-wvados-belfm')"); p.evaluate("postMessage({menu:1},'*')"); p.wait_for_function("document.querySelector('.tower3d')?.src.match(/play\\.html\\S*#f1-zuza-wvados-belfm-d1$/)"); fr = wait_frame(p, 'play.html'); fr.wait_for_function("document.body.classList.contains('ready')&&window.probe", timeout=180000); print('этаж 1 своим героем: ок')
    p.evaluate("postMessage({met:'orkk'},'*');postMessage({xp:900},'*');postMessage({win:1,time:77,xp:0},'*');postMessage({menu:1},'*')"); p.locator('.tower3d').wait_for(state='detached'); assert json.loads(get(p, 'met')) == ['orkk'] and json.loads(get(p, 'tower')) == {'1': 77} and json.loads(get(p, 'grow'))[own[0]['id']]['xp'] == 900; assert 'Этаж 2' in p.locator('#go').inner_text()
    p.click('#tiles .heroes'); p.get_by_role('button', name='Орки').click(); assert p.locator('.climbers .shut').count() == 0; p.locator(f"[data-id={own[0]['id']}]").click(); d = p.get_by_role('button', name='Удалить героя'); d.click(); p.get_by_role('button', name='Точно удалить?').click(); p.wait_for_timeout(200); assert json.loads(get(p, 'own')) == []; p.get_by_role('button', name='Назад').click(); assert 'Торгрим' in p.locator('#card').inner_text(); print('встреча, опыт, этаж и удаление: ок')
    p.click('#tiles .floors'); p.screenshot(path=f'{OUT}/floors.png'); p.get_by_role('button', name='Назад').click(); p.goto(URL + '?vse'); enter(p); p.click('#tiles .heroes'); assert p.locator('.climbers .shut').count() == 0; p.get_by_role('button', name='Назад').last.click(); p.click('.newhall'); p.wait_for_function("document.querySelector('.tower3d')?.contentDocument?.body?.classList.contains('ready')", timeout=120000); print('зал новичков открывается'); assert not errs, errs; print('ВСЁ ПРОШЛО')
