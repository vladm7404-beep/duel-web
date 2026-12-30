exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    for h in ('torg-mage','zuza-hunt'):
        p=b.new_page(viewport={'width':844,'height':390},has_touch=True);p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f13-{h}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("""()=>{const B=probe;B.begin(11);window.hold=1;const P=B.st.p,q=B.chunks[11];for(const k of B.chunks){k.e=[];k.a=[];k.w=[];k.live=0;k.done=1}const js=q.cells.filter(c=>c.c==='j'),W=q.W;const out=[],im=[];
         const shot=()=>{B.cam.zoom=1.9;B.cam.updateProjectionMatrix();B.draw();im.push(document.getElementById('c').toDataURL('image/jpeg',.88));B.cam.zoom=1;B.cam.updateProjectionMatrix()};
         const J=js[0],bx=W?J.x+4:J.x,bz=W?J.z:J.z+4;const put=()=>{P.x=P.px=bx;P.z=P.pz=bz;P.y=B.H0(bx,bz);P.air=0;P.vx=P.vz=0};put();B.inp.mx=W?-1:0;B.inp.mz=W?0:-1;let j=0,top=0;for(let i=0;i<90;i++){P.hp=100;const d=W?P.x-J.x:P.z-J.z;if(!j&&d<1.35){B.inp.jump=true;j=i}B.step(1/60);top=Math.max(top,P.y);if(j&&[8,20,34].includes(i-j))shot();if(j&&!P.air&&i>j+5){out.push('приземлился через '+(i-j)+' кадров, d '+(W?P.x-J.x:P.z-J.z).toFixed(2)+' верх '+top.toFixed(2)+' клетка '+B.at(P.x,P.z).c);break}}
         put();P.hp=100;let mn=9;for(let i=0;i<150;i++){B.step(1/60);mn=Math.min(mn,P.y);if(P.hp<100){out.push('упал: '+P.hp.toFixed(0)+' низ '+mn.toFixed(1)+' вернулся d '+(W?P.x-J.x:P.z-J.z).toFixed(2)+' у '+P.y.toFixed(1));break}}B.inp.mx=B.inp.mz=0;return [out,im]}""")
        print(h,r[0])
        for x in r[1]:open('/tmp/_v.jpg','wb').write(base64.b64decode(x.split(',')[1]));ims.append(Image.open('/tmp/_v.jpg').copy())
        if h[0]=='t':
            p.evaluate("()=>{document.getElementById('over').hidden=true;document.getElementById('load')?.remove();document.getElementById('hud').hidden=false;probe.panel.draw(.2)}");p.screenshot(path='/tmp/u1.png');p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300);p.screenshot(path='/tmp/u2.png')
        p.close()
o=Image.new('RGB',(844*2,390*3+850))
for i,x in enumerate(ims):o.paste(x,(844*(i//3),390*(i%3)))
o.paste(Image.open('/tmp/u1.png').convert('RGB'),(0,1175));o.paste(Image.open('/tmp/u2.png').convert('RGB'),(900,1175));o.save('/tmp/o.jpg',quality=88)
