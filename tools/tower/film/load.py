# load.py: сколько байт браузер берёт до кнопки «Смотреть»; числа вписать в altar.html (ALL). Второй прогон с кадрами: load.py кадры
import sys,time;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for lite in(1,0):
        c=b.new_context(**pw.devices['iPhone 13']) if lite else b.new_context(viewport={'width':1100,'height':620});p=c.new_page();p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        p.add_init_script("window.TT=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(/\\.(js|jpg|webp)/.test(e.name)&&!document.body?.classList.contains('ready'))TT+=e.decodedBodySize}).observe({type:'resource',buffered:true});window.PP=[];setInterval(()=>{const e=document.getElementById('pc');if(e&&PP.at(-1)!==e.textContent)PP.push(e.textContent)},50)")
        p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html',wait_until='commit')
        if len(sys.argv)>1:
            p.wait_for_function("parseInt(document.getElementById('pc')?.textContent)>30",polling=50);p.screenshot(path=f'/tmp/tw/ld{lite}a.png')
        p.wait_for_function('document.body.classList.contains("ready")');print('телефон' if lite else 'компьютер',p.evaluate('TT'),p.evaluate('PP.join(" ")'))
        if len(sys.argv)>1:p.wait_for_timeout(1500);p.screenshot(path=f'/tmp/tw/ld{lite}b.png')
        c.close()
    b.close()
