# лучник вблизи в настоящем бою: bfilm.py хэш вид подпись выход кадров
import sys,subprocess,base64;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
H,t,cap,O,N=sys.argv[1:6]
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','20','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',O],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':540,'height':960});p.set_default_timeout(60000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script('window.requestAnimationFrame=()=>0');p.goto(f'http://127.0.0.1:{S.s.server_port}/play.html#{H}')
    p.wait_for_function('window.probe&&!document.querySelector("#go").disabled&&/Начать/.test(document.querySelector("#go").textContent)',polling=400);p.evaluate("document.querySelector('#go').click()")
    p.evaluate("""([t,cap])=>{const P=probe,k=P.chunks.find(c=>c.lock&&!c.boss),i=P.chunks.indexOf(k);P.reset(i);const st=P.st,c=k.cells.filter(o=>o.walk&&!o.ramp),m=c[c.length>>1];st.p.x=m.x;st.p.z=m.z;st.p.y=m.y;st.ci=i;k.live=1;k.calm=0;k.wt=0;k.w=[[.1,t,1],[999,'gob',1]];k.sl=[];k.spots=[];k.way=null;for(let i=0;i<70;i++)P.step(1/30);const s=document.createElement('style');s.textContent='body>*:not(canvas):not(#cap){visibility:hidden!important}';document.head.append(s);const e=document.createElement('div');e.id='cap';e.textContent=cap;e.style.cssText='position:fixed;left:0;right:0;bottom:8%;text-align:center;color:#fff;font:800 34px Montserrat,sans-serif;text-shadow:0 2px 14px #000;z-index:99';document.body.append(e);
      const f=P.foes.find(f=>f.on&&f.type===t),ok=(x,z)=>{for(let u=0;u<=1;u+=.1){const y=P.hAt(m.x+(x-m.x)*u,m.z+(z-m.z)*u);if(y==null||Math.abs(y-m.y)>.1)return false}return true};let q;for(let a=0;a<6.3&&!q;a+=.2){const x=m.x+Math.sin(a)*7,z=m.z+Math.cos(a)*7;if(ok(x,z))q={x,z}}Object.assign(f,{x:q.x,px:q.x,z:q.z,pz:q.z,y:m.y,s:'walk',t:.2});
      window.n=0;window.go=()=>{f.x=q.x;f.z=q.z;P.st.p.hp=100;P.inp.fire=false;P.step(1/40);if(n>75)P.step(1/40);n++;const h=f.D.h||1.9,C=P.cam,a=f.f-1.45+Math.min(1,n/130)*.8,r=h*1.75;C.position.set(f.x+Math.sin(a)*r,f.y+h*.85,f.z+Math.cos(a)*r);C.lookAt(f.x+Math.sin(f.f)*.35,f.y+h*.52,f.z+Math.cos(f.f)*.35);C.updateMatrixWorld();P.draw();return f.s}}""",[t,cap])
    c=p.context.new_cdp_session(p);L=[]
    for i in range(int(N)):L.append(p.evaluate('go()'));ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
    print(t,{s:L.count(s) for s in set(L)})
ff.stdin.close();ff.wait()
