exec(open('/tmp/jv.py').read().split("import subprocess")[0]);import base64
from PIL import Image
o=Image.new('RGB',(1920,720));n=0
JS="""([sk,mode])=>{const B=probe,o=[];B.begin(1);B.inp.fire=false;const q=B.chunks[1],P=B.st.p,C=q.cells.filter(c=>c.walk&&c.c==='.').sort((a,b)=>Math.hypot(a.x-(q.x0+q.x1)/2+4,a.z-(q.z0+q.z1)/2)-Math.hypot(b.x-(q.x0+q.x1)/2+4,b.z-(q.z0+q.z1)/2))[0];for(const k of B.chunks){k.e=[];k.a=[];k.w=[];k.live=0;k.done=1}for(const f of B.foes)f.on=false;P.x=P.px=C.x;P.z=P.pz=C.z;P.y=B.H0(C.x,C.z);const ty=B.foes.find(f=>!f.D.elite&&!f.D.fly).type,F=[];const D=mode==='ring'?[2,3.5,5,6.5,8,10,12]:[4];D.forEach((d,i)=>{const a=mode==='ring'?i*.9:Math.PI/2;const f=B.spawn(ty,P.x+Math.sin(a)*d,P.z+Math.cos(a)*d);if(f){f.d0=d;F.push(f)}});for(let i=0;i<110;i++){P.hp=100;P.inv=9;F.forEach((f,j)=>{const a=mode==='ring'?j*.9:Math.PI/2;f.x=C.x+Math.sin(a)*f.d0;f.z=C.z+Math.cos(a)*f.d0;f.hp=f.max=5000});P.x=C.x;P.z=C.z;B.step(1/60)}for(let q=0;q<900&&!B.skills.ready(sk);q++){B.skills.gain(1e6);B.skills.drink(99);P.cast=null;B.skills.step(.05)}
 if(mode!=='ring'){F[0].f=mode==='away'?Math.PI/2:-Math.PI/2;F[0].froze=.3}const ok=B.skills.use(sk),im=[];for(let i=0;i<60;i++){P.hp=60;B.step(1/60);if(mode==='ring')for(const f of F){const a=F.indexOf(f)*.9;if(f.hp===5000&&i<50){f.x=C.x+Math.sin(a)*f.d0;f.z=C.z+Math.cos(a)*f.d0}}if((mode==='ring'?[14,22,32,44]:[6,11,16,24]).includes(i)){B.cam.zoom=mode==='ring'?1:1.7;B.cam.updateProjectionMatrix();B.draw();im.push(document.getElementById('c').toDataURL('image/jpeg',.9))}if(mode==='ring'&&i===46)o.push('после круга: '+F.map(f=>f.d0+'м:'+Math.round(5000-f.hp)).join(' '))}
 const f=F[0];o.push(mode+' '+ok+' урон '+Math.round(5000-f.hp)+' за спиной '+(((P.x-f.x)*Math.sin(f.f)+(P.z-f.z)*Math.cos(f.f))<0)+' расстояние '+Math.hypot(P.x-f.x,P.z-f.z).toFixed(2));return [o.join(' | '),im]}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for h,sk,mode in (('lulu-mage',2,'ring'),('ella-hunt',0,'face'),('ella-hunt',0,'away')):
        p=b.new_page(viewport={'width':640,'height':360});p.set_default_timeout(280000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f1-{h}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate(JS,[sk,mode]);print(r[0])
        for x in r[1]:
            open('/tmp/_v.jpg','wb').write(base64.b64decode(x.split(',')[1]));o.paste(Image.open('/tmp/_v.jpg').resize((480,240) if 0 else (427,240)),(n%4*480,n//4*240));n+=1
        p.close()
o.save('/tmp/o.jpg',quality=90)
