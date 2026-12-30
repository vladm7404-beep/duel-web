# Снимки способностей: python3 sk.py герой [этаж]; кладёт листы /tmp/sk_герой.jpg
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for who in sys.argv[1].split(','):
        p=b.new_page(viewport={'width':852,'height':393});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f1-{who}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        p.evaluate("""()=>{const B=probe;document.getElementById('load').remove();B.begin(9);for(let i=0;i<60;i++)B.step(1/60);const Q=B.chunks[9],c=Q.cells.filter(c=>c.walk&&c.c==='.').sort((a,b)=>Math.hypot(a.x-(Q.x0+Q.x1)/2,a.z-(Q.z0+Q.z1)/2)-Math.hypot(b.x-(Q.x0+Q.x1)/2,b.z-(Q.z0+Q.z1)/2))[0];window.C0=c;}""")
        n=p.evaluate("probe.skills.KIT.length");W=Image.new('RGB',(852*3,393*n))
        for k in range(n):
            p.evaluate("""k=>{const B=probe,P=B.st.p,c=C0;B.skills.reset(1);P.x=P.px=c.x;P.z=P.pz=c.z;P.y=c.y;P.hp=60;P.f=.8;let i=0;for(const f of B.foes){f.on=false;f.rig.g.visible=false}for(let q=0;q<14&&i<7;q++){const a=.8+(q%7-3)*.34,r=2.4+(q%3)*1.2+(q>6?1:0),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(B.H0(x,z)===null)continue;const f=B.spawn('skel',x,z,1);if(!f)continue;f.home=B.chunks[9];f.hp=f.max=9e3;f.s='walk';f.up=1;f.hunt=1;i++}for(let j=0;j<20;j++){B.step(1/60);P.hp=60}if(k===B.skills.KIT.length-1)B.skills.gain(1e5);window.HP0=B.foes.filter(f=>f.on).map(f=>f.hp);window.OK=1;B.panel.tap(k)}""",k)
            T=[.12,.3,.45] if k<n-1 else [.4,.9,1.6]
            for j,t in enumerate(T):
                p.evaluate("t=>{const n=Math.round(t*60);for(let i=0;i<n;i++){probe.step(1/60);probe.st.p.hp=Math.max(60,probe.st.p.hp);probe.panel.draw(1/60)}probe.draw()}",t);p.screenshot(path='/tmp/q.png');W.paste(Image.open('/tmp/q.png').convert('RGB'),(852*j,393*k))
            print(who,k,p.evaluate("(()=>{for(let i=0;i<300;i++){probe.step(1/60);probe.st.p.hp=60}return [OK,probe.skills.mana|0,probe.foes.filter(f=>f.on).reduce((a,f)=>a+9000-f.hp,0)|0]})()"))
        W.save(f'/tmp/sk_{who}.jpg',quality=88);p.close()
