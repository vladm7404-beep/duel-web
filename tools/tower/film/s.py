import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start()
def run(cb,floors,vp=(844,390)):
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for f in floors:
            p=b.new_page(viewport={'width':vp[0],'height':vp[1]});p.set_default_timeout(90000);errs=[]
            p.on('pageerror',lambda e:print('ERR',str(e)[:300],(e.stack or '')[:500]));p.on('console',lambda m:m.type in('error','warning') and print(m.text[:300]))
            p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}')
            try:p.wait_for_function('window.probe',timeout=15000)
            except Exception as e:print(f,'no probe');p.close();continue
            cb(p,f);p.close()
        b.close()
