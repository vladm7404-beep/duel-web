import functools,http.server,threading,time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
H.extensions_map={**H.extensions_map,'.mjs':'text/javascript'}
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.webkit.launch();c=b.new_context(**pw.devices['iPhone 15 Pro'],locale='ru-RU');p=c.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:400],flush=True));p.on('console',lambda m:print('LOG',m.type,m.text[:300],flush=True))
    p.add_init_script("addEventListener('message',e=>{const q=document.querySelectorAll('.tower3d');console.log('msg',JSON.stringify(e.data),q.length,e.source===null,e.source===q[0]?.contentWindow,e.origin===location.origin,e.source===window)})")
    p.goto(f'http://127.0.0.1:{s.server_port}/');p.locator('#splash.ready').wait_for()
    if not p.locator('#splash.play').count():p.locator('#splash').click()
    p.locator('#splash.play').click();p.locator('#splash').wait_for(state='detached');p.get_by_text('Понятно, к оружию').click();p.get_by_role('button',name='Аркада').click();t=time.time();p.get_by_role('button',name='Башня предела').click()
    f=p.frame_locator('.tower3d');f.get_by_role('button',name='Смотреть').click(timeout=200000);print('загрузка',time.time()-t,flush=True)
    fr=p.frames[-1];st="()=>JSON.stringify({i:window.probe?.i,t:window.probe?.t,cls:document.body.className,over:document.getElementById('over').hidden,out:document.getElementById('out').className})"
    for k in range(3):p.wait_for_timeout(1000);print(k,time.time()-t,fr.evaluate(st),flush=True)
    f.locator('#skip').click(timeout=120000);print('нажато',flush=True)
    for k in range(6):
        p.wait_for_timeout(1500)
        try:print(k,time.time()-t,p.evaluate("()=>[!!document.querySelector('.tower3d'),document.getElementById('menu').innerText.slice(0,90)]"),len(p.frames),flush=True);print(fr.evaluate(st),flush=True)
        except Exception as e:print('x',str(e)[:120],flush=True)
