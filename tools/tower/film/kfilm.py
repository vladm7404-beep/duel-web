# kfilm.py часть подпись выход : котёнок на этаже. части: run (за героем), home (умывается), war (бой и ласка)
import sys,subprocess,base64;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
W,cap,O,FL=sys.argv[1:5]
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','20','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',O],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':540,'height':960});p.set_default_timeout(60000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script('window.requestAnimationFrame=()=>0');p.goto(f'http://127.0.0.1:{S.s.server_port}/play.html#{FL}')
    p.wait_for_function('window.probe&&probe.kitty&&!document.querySelector("#go").disabled&&/Начать/.test(document.querySelector("#go").textContent)',polling=400);p.evaluate("document.querySelector('#go').click()")
    p.evaluate("""([w,cap])=>{const P=probe,K=P.kitty,T=P.T;const s=document.createElement('style');s.textContent='body>*:not(canvas):not(#cap){visibility:hidden!important}';document.head.append(s);const e=document.createElement('div');e.id='cap';e.textContent=cap;e.style.cssText='position:fixed;left:0;right:0;bottom:8%;text-align:center;color:#fff;font:800 32px Montserrat,sans-serif;text-shadow:0 2px 14px #000;z-index:99;padding:0 6%';document.body.append(e);
      const k=w==='war'?P.chunks.find(c=>c.lock&&!c.boss):P.chunks[1],c=k.cells.filter(o=>o.walk&&!o.ramp),m=c[c.length>>1];let n=0,look=null,cp=null;const st=()=>P.st.p;
      if(w!=='run'&&w!=='game'){P.reset(P.chunks.indexOf(k));const p=st();p.x=m.x;p.z=m.z;p.y=m.y;P.st.ci=P.chunks.indexOf(k);if(w==='home'){k.w=[];k.sl=[]}for(let i=0;i<30;i++)P.step(1/30);K.put(m.x-1,m.z+.6)||K.put(m.x,m.z)}
      if(w==='war'){k.live=1;k.calm=0;k.wt=0;k.sl=[];k.spots=[];k.way=null;k.w=[[.1,'gob',2]]}
      let ti=0,tg=null;const path=P.chunks.slice(1,4).flatMap(q=>{const l=q.cells.filter(o=>o.walk&&!o.ramp).sort((a,b)=>(a.z-b.z));return [l.at(-1),l[l.length>>1],l[0]]});let pi=0;
      window.go=()=>{const p=st();p.hp=100;p.f0??=p.f;P.inp.fire=false;P.inp.mx=P.inp.mz=0;if(w==='run'||w==='game'){if(n>8){const q=path[pi];if(q){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<1.2||++ti>90){pi++;ti=0}const a=Math.atan2(q.x-p.x,q.z-p.z);P.inp.mx=Math.sin(a);P.inp.mz=Math.cos(a)}}for(const f of P.foes)f.on&&(f.on=false,f.rig.g.visible=false)}
        if(w==='home'){if(n===10)K.play('wash',.3),K.c.t=7,K.c.goal=null;if(n===150)K.play('stretch',.3),K.c.t=5,K.c.goal=null,K.c.mode='near';}
        if(w==='war'&&n>105&&n%6===0){const f=P.foes.find(f=>f.on&&f.hp>0);if(f)P.hurtFoe(f,9999)}
        for(let i=0;i<2;i++)P.step(1/40);n++;if(w==='war'&&K.c.clip==='love')e.textContent='После боя ластится';const C=P.cam,q=K.c;
        if(w!=='game'){const R=w==='home'?2.3:w==='war'?6.4:9,mid={x:w==='home'?q.x:(w==='war'?q.x*.95+p.x*.05:(q.x+p.x)/2),z:w==='home'?q.z:(w==='war'?q.z*.95+p.z*.05:(q.z+p.z)/2),y:q.y};look=look?look.lerp(new T.Vector3(mid.x,mid.y+.45,mid.z),.2):new T.Vector3(mid.x,mid.y+.45,mid.z);C.position.set(look.x+(w==='war'?Math.sin(p.f0+.6)*R*.95:R*.42),look.y+R*(w==='home'?.42:.62),look.z+(w==='war'?Math.cos(p.f0+.6)*R*.95:R*.9));C.lookAt(look);C.updateMatrixWorld()}if(w==='war'&&n%20===0)(window.LG=window.LG||[]).push([n,q.clip,q.mode,P.foes.filter(f=>f.on).length,+Math.hypot(q.x-p.x,q.z-p.z).toFixed(1),+q.love.toFixed(1),+q.t.toFixed(1),+Math.hypot(p.sx||0,p.sz||0).toFixed(1)].join(' '));probe.draw();return q.clip+' '+q.mode}}""",[W,cap])
    
    if W=='war':p.evaluate('()=>{const d=probe.draw;probe.draw=()=>{};try{for(let i=0;i<55;i++)go()}finally{probe.draw=d}}')
    c=p.context.new_cdp_session(p);L=[]
    for i in range(int(sys.argv[5])):L.append(p.evaluate('go()'));ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
    print(p.evaluate('window.LG'));print(W,{s:L.count(s) for s in set(L)})
ff.stdin.close();ff.wait()
