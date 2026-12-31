exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
import subprocess,os,io
os.makedirs('/tmp/jv',exist_ok=True);[os.remove('/tmp/jv/'+f) for f in os.listdir('/tmp/jv')];n=0
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for h,run in (('ella-hunt',1),('torg-mage',1),('lulu-hunt',1),('vados-mage',1),('zuza-hunt',0),('kon-hunt',0)):
        p=b.new_page(viewport={'width':640,'height':360});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f13-{h}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("""(run)=>{const B=probe;B.begin(11);window.hold=1;const P=B.st.p,q=B.chunks[11];for(const k of B.chunks){k.e=[];k.a=[];k.w=[];k.live=0;k.done=1}const W=q.W,J=q.cells.filter(c=>c.c==='j')[0],im=[];P.x=P.px=W?J.x+5:J.x;P.z=P.pz=W?J.z:J.z+5;P.y=B.H0(P.x,P.z);P.air=0;P.vx=P.vz=0;let j=0,ok='';
         for(let i=0;i<140;i++){P.hp=100;const go=run&&i>15&&!(j&&i>j+75);B.inp.mx=go&&W?-1:0;B.inp.mz=go&&!W?-1:0;const d=W?P.x-J.x:P.z-J.z;if(!j&&(run?d<1.35:i>35)){B.inp.jump=true;j=i}B.step(1/60);if(j&&!ok&&i>j+5&&!P.air)ok='сел через '+(i-j)+' y '+P.y.toFixed(2);if(i>12&&i%2===0&&!(j&&i>j+80)){B.cam.zoom=2.7;B.cam.updateProjectionMatrix();B.draw();im.push(document.getElementById('c').toDataURL('image/jpeg',.9))}}return [ok,im]}""",run)
        print(h,r[0],len(r[1]))
        for x in r[1]:open(f'/tmp/jv/{n:04d}.jpg','wb').write(base64.b64decode(x.split(',')[1]));n+=1
        p.close()
E=1
