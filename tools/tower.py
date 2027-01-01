# Башня на собранном сайте: python3 tools/tower.py папка_сайта. Герой прыгает на бегу, получает удары, враги падают; любая ошибка валит проверку
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
JS="""()=>{const B=probe,inp=B.inp;window.hold=1;B.begin(1);window.hold=1;let jumps=0,hits=0,falls=0;for(let i=0;i<1500;i++){const p=B.st.p;p.hp=Math.max(p.hp,70);const a=i/50;inp.mx=Math.sin(a);inp.mz=Math.cos(a);if(i%37===0){inp.jump=true}if(p.air)jumps++;
if(i%53===0){p.inv=0;B.hurtHero(i%2?13:40,Math.sin(a),Math.cos(a));hits++}if(i%400===200)inp.roll=true;
if(i%30===0){for(const t of B.foes)if(!t.on&&!t.D.elite&&B.foes.filter(o=>o.on).length<6)B.spawn(t.type,p.x+Math.sin(i)*4,p.z+Math.cos(i)*4)}
if(i%41===40){const f=B.foes.find(o=>o.on&&o.up>.9&&!o.D.elite);if(f){B.hurtFoe(f,i%3?20:9999,.7,.7);falls++}}
if(i%60===30)B.skills.use(i/60%3|0);B.step(1/60)}return [jumps,hits,falls]}"""
bad=[];d=sys.argv[1]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=d));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for f in ('4-ella-kill-d1','1-torg-fight-d1','12-lulu-mage-d1','30-torg-tank-d1','41-vados-mage-d1'):
        p=b.new_page(viewport={'width':300,'height':200});p.set_default_timeout(150000);e=[];p.on('pageerror',lambda x:e.append(str(x)));p.on('console',lambda m:e.append(m.text) if m.type=='error' and '404' not in m.text else None)
        p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/tower/play.html#f{f}')
        try:p.wait_for_function("document.body.classList.contains('ready')&&window.probe");print(f,p.evaluate(JS),flush=True)
        except Exception as x:e.append(str(x)[:400])
        print(f,'ОШИБКИ' if e else 'чисто',e[:3],flush=True);bad+=e;p.close()
sys.exit(1 if bad else 0)
