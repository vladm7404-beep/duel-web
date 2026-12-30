import sys;sys.path.insert(0,'/tmp');import s as S,base64,json,time
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':64,'height':112});p.set_default_timeout(280000);p.on('pageerror',lambda e:print('ERR',e))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("ready")')
    t=time.time();r=p.evaluate('async()=>await probe.wav(Math.ceil(probe.BEATS.reduce((s,b)=>s+b.d,0)*1.15))');open('/tmp/tw/mix.pcm','wb').write(base64.b64decode(r['pcm']));r.pop('pcm');json.dump(r,open('/tmp/tw/mix.json','w'));print(r['t'],r['miss'],time.time()-t)
