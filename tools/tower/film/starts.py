import sys;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':64,'height':112});p.set_default_timeout(280000);p.on('pageerror',lambda e:print('ERR',e))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("all")')
    r=p.evaluate("()=>{probe.start();const o=[];let l=-9,n=0;const T=probe.BEATS.length;while(n<17600){probe.step(1/30);n++;if(probe.i!==l){l=probe.i;o.push([l,n-1,probe.BEATS[l]?.d])}}return o}")
    print(' '.join(f'{a}:{b}({c})' for a,b,c in r))
