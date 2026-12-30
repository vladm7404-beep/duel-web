# dq.py ширина высота "сек,сек" : кадры сцены костей подряд (время от начала сцены)
import sys;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
from PIL import Image
w,h=int(sys.argv[1]),int(sys.argv[2]);ts=[float(x) for x in sys.argv[3].split(',')];O=sys.argv[4]
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':w,'height':h});p.set_default_timeout(100000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("all")')
    b0=p.evaluate("()=>{const c=document.createElement('style');c.textContent='*{transition:none!important}#skip{display:none!important}';document.head.append(c);probe.start();for(let i=0;i<10;i++)probe.step(1/30);for(const k in probe.H){probe.H[k].g.visible=true;probe.scene.add(probe.H[k].g)}probe.H.torg.armed(false);const i=probe.BEATS.findIndex(b=>b.dice);probe.begin(i);return i}")
    t=0;L=[]
    for k,x in enumerate(ts):
        p.evaluate('k=>{for(let j=0;j<k;j++)probe.step(1/30);probe.draw()}',round((x-t)*30));t=x;f=f'/tmp/tw/{O}_{k:02d}.jpg';p.screenshot(path=f,type='jpeg',quality=88);L.append(f)
W=286;Hh=round(W*h/w);n=7;o=Image.new('RGB',(n*(W+4),-(-len(L)//n)*(Hh+4)))
for i,f in enumerate(L):o.paste(Image.open(f).resize((W,Hh)),(i%n*(W+4),i//n*(Hh+4)))
o.save(f'/tmp/tw/{O}.jpg',quality=90)
