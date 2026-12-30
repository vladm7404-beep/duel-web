# gq.py ширина высота сцена "сек,сек" имя : кадры сцен у врат
import sys;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
from PIL import Image
w,h=int(sys.argv[1]),int(sys.argv[2]);ts=[float(x) for x in sys.argv[4].split(',')];O=sys.argv[5];cam=sys.argv[6] if len(sys.argv)>6 else ''
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':w,'height':h});p.set_default_timeout(100000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]));p.on('console',lambda m:m.type in('error','warning') and 'GL' in m.text and print('C',m.text[:600]))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("all")')
    print(p.evaluate("k=>{const c=document.createElement('style');c.textContent='*{transition:none!important}#skip,#say{display:none!important}';document.head.append(c);probe.start();probe.step(1/30);const i=probe.BEATS.findIndex(b=>b.world===k);probe.begin(i);return i}",sys.argv[3]));t=0;L=[]
    for k,x in enumerate(ts):
        p.evaluate('k=>{for(let j=0;j<k;j++)probe.step(1/30)}',round((x-t)*30));t=x
        p.evaluate('c=>{if(c){const [a,b,f]=JSON.parse(c),C=probe.gate.cam;C.position.set(...a);C.lookAt(...b);C.fov=f;C.updateProjectionMatrix();C.updateMatrixWorld()}probe.draw()}',cam);f=f'/tmp/tw/{O}_{k:02d}.jpg';p.screenshot(path=f,type='jpeg',quality=88);L.append(f)
W=480;Hh=round(W*h/w);n=min(4,len(L));o=Image.new('RGB',(n*(W+4),-(-len(L)//n)*(Hh+4)))
for i,f in enumerate(L):o.paste(Image.open(f).resize((W,Hh)),(i%n*(W+4),i//n*(Hh+4)))
o.save(f'/tmp/tw/{O}.jpg',quality=90)
