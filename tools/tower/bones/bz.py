import http.server,threading,functools,sys,time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start()
# аргументы: этаж:кусок[:dx:dz[:шагов]] ...
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    by={}
    for a in sys.argv[2:]:by.setdefault(a.split(':')[0],[]).append(a.split(':'))
    for f,l in by.items():
        p=b.new_page(viewport={'width':1000,'height':560});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print('CON',m.text[:300]) if m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text else None)
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");t=time.time();p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-{sys.argv[1]}');p.wait_for_function("document.body.classList.contains('ready')&&window.probe");print(f,'загрузка',round(time.time()-t))
        for q in l:
            r=p.evaluate("""([c,dx,dz,n])=>{const B=probe;B.begin(c);window.hold=1;const P=B.st.p;for(let i=0;i<20;i++)B.step(1/60);P.x+=dx;P.z+=dz;P.px=P.x;P.pz=P.z;const h=B.H0?B.H0(P.x,P.z):null;if(h!=null)P.y=h;P.inv=99;for(let i=0;i<n;i++){P.hp=100;P.inv=99;B.step(1/60)}B.gl.render(B.scene,B.cam);const im=document.getElementById('c').toDataURL('image/jpeg',.9);return [im,B.st.ci,P.x|0,P.z|0,P.y,B.foes.filter(f=>f.on).map(f=>f.type+':'+f.s).join()]}""",[int(q[1]),*(float(v) for v in (q[2:4] or [0,0])),int(q[4]) if len(q)>4 else 40]);open(f"/tmp/bz_{'_'.join(q[:4]).replace('.','')}.jpg",'wb').write(__import__('base64').b64decode(r[0].split(',')[1]));print(q,r[1:])
        p.close()
