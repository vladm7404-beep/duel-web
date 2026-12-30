# film.py кадр_от кадр_до(глобальные, 30/с) имя шаг
import sys,time,os;sys.path.insert(0,'/tmp');import s as S,subprocess
from playwright.sync_api import sync_playwright
a,b,name,k=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4]);W,H=(int(x) for x in (sys.argv[5] if len(sys.argv)>5 else '540x960').split('x'))
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(30//k),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-threads','1',f'/tmp/tw/v11/{name}.mp4'],stdin=subprocess.PIPE)
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=br.new_page(viewport={'width':W,'height':H});p.set_default_timeout(300000);p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{S.s.server_port}/altar.html');p.wait_for_function('window.probe&&document.body.classList.contains("all")')
    p.evaluate("()=>{const c=document.createElement('style');c.textContent='#say.in{animation:none!important;opacity:1!important}*{transition:none!important}#skip{display:none!important}';document.head.append(c);probe.start();probe.fx.quality=probe.city.fx.quality=probe.gate.fx.quality=.75;window.N=0}")
    t=time.time();p.evaluate('a=>{while(N<a){probe.step(1/30);N++}}',a);t1=time.time()
    c=p.context.new_cdp_session(p);import base64
    for i in range(a,b,k):
        p.evaluate('k=>{for(let j=0;j<k;j++){probe.step(1/30);N++}probe.draw()}',k)
        ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'optimizeForSpeed':True})['data']))
        if (i-a)%(k*100)==0:print(name,i,round(time.time()-t1),flush=True)
    print(name,'готово',round(t1-t),round(time.time()-t1),(b-a)//k,p.evaluate('probe.i'),flush=True)
ff.stdin.close();ff.wait()
