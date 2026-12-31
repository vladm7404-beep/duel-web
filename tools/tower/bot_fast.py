# fast.py папка минуты уровень этаж:герой-класс-dN ... быстрый прогон ботом
import http.server,threading,functools,sys,time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
d,mins,lv=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=d));threading.Thread(target=s.serve_forever,daemon=True).start();B=open('/home/claude/bashnya_src/bot.js').read()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for a in sys.argv[4:]:
        f,t=a.split(':');c=b.new_context(viewport={'width':300,'height':200});p=c.new_page();p.set_default_timeout(280000);p.on('pageerror',lambda e:print('ERR',str(e)[:1500],flush=True));t0=time.time()
        p.add_init_script('window.START=%s;window.hold=1;'%__import__('os').environ.get('START','0')+'window.name=JSON.stringify({title:"",wait:"",hard:"",grow:{lv:%s,got:[]}})'%lv);p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-{t}')
        try:p.wait_for_function("document.body.classList.contains('ready')&&window.probe");r=p.evaluate(f'({B})({mins})')
        except Exception as e:r='ИСКЛ '+str(e)[:900]
        print(a,f'{time.time()-t0:.0f}s |',r[:1500],'\n',flush=True);c.close()
