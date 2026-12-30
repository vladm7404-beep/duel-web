# still.py от до шаг : кадры сцены без записи видео
import sys;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
a,b,k=map(int,sys.argv[1:4])
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':270,'height':480});p.set_default_timeout(300000);p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("all")')
    p.evaluate("()=>{const c=document.createElement('style');c.textContent='#say.in{animation:none!important;opacity:1!important}*{transition:none!important}#skip{display:none!important}';document.head.append(c);probe.start();window.N=0}")
    p.evaluate('a=>{while(N<a){probe.step(1/30);N++}}',a)
    for i in range(a,b,k):p.evaluate('k=>{for(let j=0;j<k;j++){probe.step(1/30);N++}probe.draw()}',k);p.screenshot(path=f'/tmp/tw/f2/z{i:05d}.jpg',type='jpeg',quality=80)
