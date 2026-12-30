# hfilm.py часть подпись выход кадров : лошади у врат вблизи. части: walk, look, beat (кадр пролога как есть)
import sys,subprocess,base64;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
W,cap,O,N=sys.argv[1:5]
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','15','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',O],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':540,'height':960});p.set_default_timeout(90000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("all")')
    p.evaluate("""([w,cap])=>{const c=document.createElement('style');c.textContent='*{transition:none!important}#skip,#say{display:none!important}';document.head.append(c);const e=document.createElement('div');e.textContent=cap;e.style.cssText='position:fixed;left:0;right:0;bottom:12%;text-align:center;color:#fff;font:800 32px Montserrat,sans-serif;text-shadow:0 2px 14px #000;z-index:99;padding:0 6%';document.body.append(e);
      const P=probe;P.start();P.step(1/30);P.begin(P.BEATS.findIndex(b=>b.world==='carts'));let t=0;window.go=()=>{P.step(1/30);P.step(1/30);t+=1/15;const C=P.gate.cam;
      if(w==='walk'){const z=25.5-t*1.15-3.75;C.position.set(-1.6,1.55,z-1.6);C.lookAt(3.2,1.0,z-.25);C.fov=52}
      if(w==='look'){const a=.62,X=x=>-6.4+Math.cos(a)*x+Math.sin(a)*0,h=[-6.4-3.75*Math.cos(a)-.3*Math.sin(a),16.4+3.75*Math.sin(a)-.3*Math.cos(a)];C.position.set(h[0]-2.6+t*.1,1.75,h[1]+2.6);C.lookAt(h[0]-.35,1.2,h[1]+.1);C.fov=56}
      if(w!=='beat'){C.updateProjectionMatrix();C.updateMatrixWorld()}P.draw()}}""",[W,cap])
    c=p.context.new_cdp_session(p)
    for i in range(int(N)):p.evaluate('go()');ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
ff.stdin.close();ff.wait()
