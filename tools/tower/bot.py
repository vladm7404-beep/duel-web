import http.server,threading,functools,sys,time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
d,floors,tags,mins=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(','),sys.argv[4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=d));threading.Thread(target=s.serve_forever,daemon=True).start()
B=open(''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/bot.js').read()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for f in floors:
        for t in tags:
            c=b.new_context(viewport={'width':300,'height':200});p=c.new_page();p.set_default_timeout(560000);p.on('pageerror',lambda e:print('ERR',str(e)[:300],flush=True))
            p.add_init_script('window.hold=1');t0=time.time()
            try:
                p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-{t}');p.wait_for_function("document.body.classList.contains('ready')&&window.probe");t1=time.time()
                p.evaluate("probe.gl.render=()=>{};window.KK=0;window.MA=0;for(const f of probe.foes){let v=f.on;Object.defineProperty(f,'on',{get:()=>v,set(x){if(v&&!x&&f.hp<=0)KK++;v=x;if(x)MA=Math.max(MA,probe.foes.filter(q=>q.on).length)}})}");r=p.evaluate(f'({B})({mins})')
            except Exception as e:r='ИСКЛ '+str(e)[:300]
            print(f,t,'убито',p.evaluate('KK'),'разом',p.evaluate('MA'),'|',r[:900],f'| {t1-t0:.0f}+{time.time()-t1:.0f}s',flush=True);c.close()
