# mfilm.py хэш что(slide|thief) подпись выход кадров : слежение камерой в настоящем бою
import sys,subprocess,base64;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
H,w,cap,O,N=sys.argv[1:6]
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','20','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',O],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':540,'height':960});p.set_default_timeout(60000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script('window.requestAnimationFrame=()=>0');p.goto(f'http://127.0.0.1:{S.s.server_port}/play.html#{H}')
    p.wait_for_function('window.probe&&!document.querySelector("#go").disabled&&/Начать/.test(document.querySelector("#go").textContent)',polling=400);p.evaluate("document.querySelector('#go').click()")
    p.evaluate("""([w,cap])=>{const P=probe,k=P.chunks.find(c=>c.lock&&!c.boss),i=P.chunks.indexOf(k);P.reset(i);const st=P.st,c=k.cells.filter(o=>o.walk&&!o.ramp),m=c[c.length>>1];st.p.x=m.x;st.p.z=m.z;st.p.y=m.y;st.ci=i;k.live=1;k.calm=0;k.wt=0;k.w=[[.1,'gobthief',w==='slide'?3:1],[999,'gob',1]];k.sl=[];k.spots=[];k.way=null;for(let i=0;i<60;i++)P.step(1/30);const s=document.createElement('style');s.textContent='body>*:not(canvas):not(#cap){visibility:hidden!important}';document.head.append(s);const e=document.createElement('div');e.id='cap';e.textContent=cap;e.style.cssText='position:fixed;left:0;right:0;bottom:8%;text-align:center;color:#fff;font:800 34px Montserrat,sans-serif;text-shadow:0 2px 14px #000;z-index:99';document.body.append(e);
      const ok=(x,z)=>{for(let u=0;u<=1;u+=.05){const y=P.hAt(m.x+(x-m.x)*u,m.z+(z-m.z)*u);if(y==null||Math.abs(y-m.y)>.1)return 0}return 1};let q,A=0;for(let r=9;r>5&&!q;r--)for(let a=0;a<6.3&&!q;a+=.2){const x=m.x+Math.sin(a)*r,z=m.z+Math.cos(a)*r;if(ok(x,z)){q={x,z};A=a}}
      const F=P.foes.filter(f=>f.on),f=F[0];if(w==='thief')Object.assign(f,{x:q.x,px:q.x,z:q.z,pz:q.z,y:m.y,s:'walk',t:.2});else F.forEach((g,i)=>Object.assign(g,{x:q.x+i,z:q.z,y:m.y}));
      window.n=0;window.dirA=A;window.lx=0;window.go=()=>{const p=st.p;p.hp=100;n++;P.inp.fire=false;P.inp.mx=P.inp.mz=0;if(w==='slide'){const t=n%50;let vx=P.inp;const back=(n/50|0)%2;vx.mx=Math.sin(A+(back?Math.PI:0));vx.mz=Math.cos(A+(back?Math.PI:0));if(t===16){vx.roll=true;p.rcd=0}F.forEach(g=>{g.on=false;g.rig.g.visible=false})}
        for(let j=0;j<(w==='slide'?1:2);j++)P.step(w==='slide'?1/32:1/40);const C=P.cam;let T=w==='slide'?p:f,h=w==='slide'?1.9:1.6;const a=w==='slide'?A+1.35:A+2.2,r=w==='slide'?4.2:3.9;C.position.set(T.x+Math.sin(a)*r,(T.y||0)+1.5,T.z+Math.cos(a)*r);C.lookAt(T.x,(T.y||0)+h*.5,T.z);C.updateMatrixWorld();P.draw();return w==='slide'?(p.slide&&p.roll>0?'slide':p.roll>0?'roll':'run'):f.s+(f.sneak?' sneak':'')+(f.skid>0?' skid':'')}}""",[w,cap])
    c=p.context.new_cdp_session(p);L=[]
    for i in range(int(N)):L.append(p.evaluate('go()'));ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
    print(w,{s:L.count(s) for s in set(L)})
ff.stdin.close();ff.wait()
