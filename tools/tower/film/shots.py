import sys,os,json;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
# shots.py от до [доли] -> /tmp/tw/f/NN_k.jpg
a,b=int(sys.argv[1]),int(sys.argv[2]);fr=[float(x) for x in (sys.argv[3] if len(sys.argv)>3 else '.35,.9').split(',')];vp=(392,704) if len(sys.argv)<5 else (844,390)
os.makedirs('/tmp/tw/f',exist_ok=True)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':vp[0],'height':vp[1]});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:300],(e.stack or '')[:400]));p.on('console',lambda m:m.type=='error' and print('CON',m.text[:300]))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("ready")')
    p.evaluate("()=>{const c=document.createElement('style');c.textContent='#say.in{animation:none!important;opacity:1!important}*{transition:none!important}#skip{display:none!important}';document.head.append(c);probe.start();probe.fx.quality=.7}")
    n=p.evaluate('probe.BEATS.length')
    for i in range(a,min(b,n)):
        for k,f in enumerate(fr):
            p.evaluate('([i,f])=>{let g=0;while((probe.i<i||(probe.i===i&&probe.t<probe.BEATS[i].d*f))&&g++<20000)probe.step(probe.i<i-1?1/12:1/30);probe.draw()}',[i,f]);p.screenshot(path=f'/tmp/tw/f/{i:02d}_{k}.jpg',type='jpeg',quality=85)
    print('всего',n)
