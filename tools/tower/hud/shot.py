import http.server,threading,functools
from playwright.sync_api import sync_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start()
J=open('/root/work/hud/hud.js').read()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for who,cfg in(('torg',"{mana:62,cd:[null,[4.2,9]],ult:1}"),('vados',"{mana:28,ammo:19,cd:[null,[6.4,14],null],ult:.62}")):
        p=b.new_page(viewport={'width':393,'height':852},device_scale_factor=2);p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        p.route('**/hudx.js',lambda r:r.fulfill(body=J,content_type='text/javascript'))
        p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f1-{who}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        p.evaluate("""()=>{const B=probe;document.getElementById('load').remove();B.begin(1);for(let i=0;i<60;i++)B.step(1/60);const P=B.st.p;for(let i=0;i<420;i++){B.st.p.hp=100;B.step(1/60);const f=B.foes.filter(f=>f.on)[0];if(i%60==0){if(f){B.inp.mx=Math.sign(f.x-P.x)*.7;B.inp.mz=Math.sign(f.z-P.z)*.7}else{B.inp.mz=-1;B.inp.mx=0}}}B.inp.mx=B.inp.mz=0;B.st.p.hp=78}""")
        p.evaluate("async([w,c])=>{const m=await import('./hudx.js');window.HU=m.makeHud(w,'art/p_'+w+'.webp',probe);window.HC=eval('('+c+')');document.getElementById('msg').style.display='none'}",[who,cfg])
        for n,(w,h) in(('v',(393,852)),('h',(852,393))):
            p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(400);p.evaluate("()=>{probe.size();for(let i=0;i<8;i++){probe.st.p.hp=78;probe.step(1/60)}probe.draw();HU.draw(HC)}");p.wait_for_timeout(200);p.screenshot(path=f'/root/work/hud/{who}_{n}.png')
        p.close()
