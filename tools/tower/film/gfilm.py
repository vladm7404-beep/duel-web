# видео гоблинов: портреты, потом бой. gfilm.py выход хэш портреты бой кадров_боя
import sys,subprocess,base64;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
O,H,P,B,N=sys.argv[1],sys.argv[2],sys.argv[3].split(','),sys.argv[4].split(','),int(sys.argv[5])
NM=dict(gob='Гоблин-боец',gobthief='Гоблин-воришка',gobarch='Гоблин-лучник',gobsham='Гоблин-шаман',hob='Хобгоблин-солдат',hobchief='Хобгоблин-вождь')
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','20','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',O],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':540,'height':960});p.set_default_timeout(60000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script('window.requestAnimationFrame=()=>0');p.goto(f'http://127.0.0.1:{S.s.server_port}/play.html#{H}')
    p.wait_for_function('window.probe&&!document.querySelector("#go").disabled&&/Начать/.test(document.querySelector("#go").textContent)',polling=400);p.evaluate("document.querySelector('#go').click()")
    p.evaluate("""()=>{const P=probe,k=P.chunks.find(c=>c.lock&&!c.boss),i=P.chunks.indexOf(k);P.reset(i);const st=P.st,c=k.cells.filter(o=>o.walk&&!o.ramp),m=c[c.length>>1];st.p.x=m.x;st.p.z=m.z;st.p.y=m.y;st.ci=i;k.live=1;k.calm=0;k.wt=0;k.w=[[999,'gob',1]];k.sl=[];k.spots=[];k.way=P.scout.reachable(k.entry||m);window.k=k;window.M=m;for(let i=0;i<90;i++)P.step(1/30);const s=document.createElement('style');s.id='hid';s.textContent='body>*:not(canvas):not(#cap){visibility:hidden!important}body>* *{visibility:inherit}';document.head.append(s);const e=document.createElement('div');e.id='cap';e.style.cssText='position:fixed;left:0;right:0;bottom:9%;text-align:center;color:#fff;font:800 34px Montserrat,sans-serif;text-shadow:0 2px 14px #000;z-index:99';document.body.append(e);window.X0=m.x;window.Z0=m.z;window.n=0;
      window.pose=(t,u)=>{const p=P.st.p;if(u===0){for(const f of P.foes){f.on=false;f.rig.g.visible=false}const f=window.F=P.foes.find(f=>f.type===t),c=k.cells.filter(o=>o.walk&&!o.ramp&&Math.abs(o.y-M.y)<.1&&Math.hypot(o.x-M.x,o.z-M.z)>2.5&&Math.hypot(o.x-M.x,o.z-M.z)<4.5)[0];Object.assign(f,{x:c.x,z:c.z,y:c.y,s:'walk',t:9,age:1,w:0,f:Math.atan2(P.cam.position.x-c.x,P.cam.position.z-c.z),hit:0,up:1,air:0,op:1});f.rig.g.visible=true;if(f.rig.shield)f.rig.shield.visible=true;document.querySelector('#cap').textContent=window.CAP;H=f.rig}
        const f=F,T=u*2.6,q=T<1.15?'walk':T<1.6?'wind':T<1.9?'hit':T<2.15?'rest':'walk';if(q!==f.s){f.s=q;f.t={walk:9,wind:.45,hit:.3,rest:.25}[q]}for(let i=0;i<2;i++){f.t-=1/40;f.age+=1/40;f.rig.g.position.set(f.x,f.y,f.z);f.rig.g.rotation.y=f.f;f.rig.extra?.(f,1/40,0);f.rig.after?.(f,1/40,0)}
        const a=f.f-.75+u*1.3,h=f.D.h,C=P.cam;C.position.set(f.x+Math.sin(a)*h*1.55,f.y+h*.72,f.z+Math.cos(a)*h*1.55);C.lookAt(f.x,f.y+h*.47,f.z);C.updateMatrixWorld();P.draw()};let H;
      window.start=W=>{for(const f of P.foes){f.on=false;f.rig.g.visible=false}document.querySelector('#hid').remove();document.querySelector('#cap').remove();k.wt=0;k.w=W.map((t,i)=>[.1+(i>4?6+i*.4:i*.1),t,1]).concat([[999,'gob',1]]);window.nr=0};
      window.go=()=>{const p=P.st.p,dt=1/40;for(let j=0;j<2;j++){n++;const F=P.foes.filter(f=>f.on);if(n===50){let a=.4;for(const f of F)for(let t=0;t<40;t++){a+=.9;const r=4.5+t*.08,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,y=P.hAt(x,z);if(y!==null&&y!==undefined&&Math.abs(y-p.y)<.3){f.x=f.px=x;f.z=f.pz=z;f.y=y;break}}}
        const f=F.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];let mx=(X0-p.x)*.3,mz=(Z0-p.z)*.3;if(f){const d=Math.hypot(f.x-p.x,f.z-p.z)||1,ax=(p.x-f.x)/d,az=(p.z-f.z)/d;mx+=-az*.7+ax*(d<2.6?.7:-.1);mz+=ax*.7+az*(d<2.6?.7:-.1)}const q=Math.hypot(mx,mz)||1;P.inp.mx=mx/q*.75;P.inp.mz=mz/q*.75;P.inp.fire=n>90&&n%150<75;if(p.hp<30)p.hp=30;P.step(dt)}P.draw();return P.foes.filter(f=>f.on).length}}""")
    c=p.context.new_cdp_session(p);shot=lambda:ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
    for t in P:
        p.evaluate("t=>{window.CAP=t}",NM[t])
        for i in range(52):p.evaluate("([t,u])=>pose(t,u)",[t,i/52]);shot()
        print(t,flush=True)
    p.evaluate("W=>start(W)",B);z=0
    for i in range(N):
        r=p.evaluate('go()');shot()
        if i%80==0:print(i,r,flush=True)
        z=z+1 if i>200 and r==0 else 0
        if z>25:break
ff.stdin.close();ff.wait()
