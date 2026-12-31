exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
import os,base64
os.makedirs('/tmp/jh',exist_ok=True);[os.remove('/tmp/jh/'+f) for f in os.listdir('/tmp/jh')]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':640,'height':360});p.set_default_timeout(280000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f3-ella-hunt-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
    print(p.evaluate("""()=>{const B=probe;B.begin(1);B.inp.fire=false;const q=B.chunks[1],C=q.cells.filter(c=>c.walk&&c.c==='.').sort((a,b)=>Math.hypot(a.x-(q.x0+q.x1)/2,a.z-(q.z0+q.z1)/2)-Math.hypot(b.x-(q.x0+q.x1)/2,b.z-(q.z0+q.z1)/2))[0];const P=B.st.p;P.x=P.px=C.x;P.z=P.pz=C.z;P.y=B.H0(C.x,C.z);for(const k of B.chunks){k.e=[];k.a=[];k.w=[];k.live=0;k.done=1}let n=0;const ty=B.foes.filter(f=>!f.D.elite).map(f=>f.type);for(let i=0;i<7;i++){const f=B.spawn(ty[i%ty.length],P.x+Math.sin(i*.9)*(3+i*.7),P.z+Math.cos(i*.9)*(3+i*.7));if(f){f.hp=f.max=420;n++}}for(let i=0;i<110;i++){P.hp=100;P.inv=9;B.step(1/60)}for(let q=0;q<900&&!B.skills.ready(2);q++){B.skills.gain(1e6);P.cast=null;B.skills.step(.05)}const S=B.skills,was=[S.ready(2),P===B.st.p,B.st.phase,B.st.p.cast];return n+' '+was+' '+S.use(2)}"""))
    for i in range(110):
        x=p.evaluate("""()=>{const B=probe;for(let i=0;i<2;i++){B.st.p.hp=100;B.step(1/60)}B.cam.zoom=1.5;B.cam.updateProjectionMatrix();B.draw();return document.getElementById('c').toDataURL('image/jpeg',.9)}""")
        open(f'/tmp/jh/{i:04d}.jpg','wb').write(base64.b64decode(x.split(',')[1]))
