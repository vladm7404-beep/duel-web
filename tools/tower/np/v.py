import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/root/work/np'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':1900,'height':1400});p.on('pageerror',lambda e:print('ERR',e));p.goto(f'http://127.0.0.1:{s.server_port}/v.html?'+sys.argv[2]);p.wait_for_function('window.ok',timeout=120000);p.locator('canvas').screenshot(path=sys.argv[1],type='jpeg',quality=90)
