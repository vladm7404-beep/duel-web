# Видео боя с Валькрисом: герой стреляет и отходит, крупный план в начале
import sys,subprocess,base64;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
W,H,N=540,960,int(sys.argv[1])
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','20','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','/tmp/tw/valk.mp4'],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':W,'height':H});p.set_default_timeout(60000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script('window.requestAnimationFrame=()=>0');p.goto(f'http://127.0.0.1:{S.s.server_port}/play.html#3-valk')
    p.wait_for_function('window.probe&&!document.querySelector("#go").disabled&&/Начать/.test(document.querySelector("#go").textContent)',polling=400);p.evaluate("document.querySelector('#go').click()")
    p.evaluate("""()=>{const P=probe,k=P.chunks.find(c=>c.lock&&!c.boss),i=P.chunks.indexOf(k);P.reset(i);const st=P.st,c=k.cells.filter(o=>o.walk&&!o.ramp),m=c[c.length>>1];st.p.x=m.x;st.p.z=m.z;st.p.y=m.y;st.ci=i;k.live=1;k.calm=0;k.wt=0;k.w=[[999,'skel',1]];k.sl=[];for(let i=0;i<40;i++)P.step(1/30);P.callHunter(k);window.F=P.foes.find(f=>f.D.hunter);window.n=0;window.X0=st.p.x;window.Z0=st.p.z;
      window.go=()=>{const p=P.st.p,dt=1/40;for(let j=0;j<2;j++){n++;const d=Math.hypot(F.x-p.x,F.z-p.z);P.inp.fire=!F.inv&&d<11&&n>180&&n%220<100;let a=n*.013;const ax=(p.x-F.x)/d,az=(p.z-F.z)/d;let mx=-az*.75+ax*(d<3.4?.8:-.1)+(X0-p.x)*.12,mz=ax*.75+az*(d<3.4?.8:-.1)+(Z0-p.z)*.12;const q=Math.hypot(mx,mz)||1;P.inp.mx=mx/q*.8;P.inp.mz=mz/q*.8;if(p.hp<35)p.hp=35;P.step(dt)}
        const t=n/40;if(t<4.5){const k=Math.min(1,Math.max(0,(t-3.3)/1.2)),e=k*k*(3-2*k),c=P.cam,a=F.f+.35,o=[c.position.x,c.position.y,c.position.z],q0=c.quaternion.clone();c.position.set(F.x+Math.sin(a)*3.7,F.y+1.5,F.z+Math.cos(a)*3.7);c.lookAt(F.x,F.y+1.15,F.z);const f0=c.fov;c.position.set(c.position.x+(o[0]-c.position.x)*e,c.position.y+(o[1]-c.position.y)*e,c.position.z+(o[2]-c.position.z)*e);c.quaternion.slerp(q0,e);c.updateMatrixWorld();P.draw();c.position.set(...o);c.quaternion.copy(q0)}else P.draw();return [F.s,Math.round(F.hp),F.on]}}""")
    c=p.context.new_cdp_session(p);last=''
    for i in range(N):
        r=p.evaluate('go()');ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
        if r[0]!=last:print(i,r,flush=True);last=r[0]
        if not r[2]:
            N-=1
            if i>0 and not globals().get('E'):E=i
            if i-E>40:break
ff.stdin.close();ff.wait()
