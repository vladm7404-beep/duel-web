exec(open('/tmp/jv.py').read().split("import subprocess")[0]);import base64
from PIL import Image
o=Image.new('RGB',(1688,1170));n=0
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for fl,S in ((20,['walk','slam','spore']),(25,['walk','wave','song'])):
        p=b.new_page(viewport={'width':844,'height':390});p.set_default_timeout(250000);p.on('pageerror',lambda e:print('ERR',str(e)[:700]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{fl}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        for x in p.evaluate("""(S)=>{const B=probe;B.begin(B.chunks.length-1);window.hold=1;const P=B.st.p,q=B.chunks.at(-1),c=q.boss,im=[];P.x=P.px=c.x+(q.W?6:1);P.z=P.pz=c.z+(q.W?1:6);P.y=B.H0(P.x,P.z);let f;for(let i=0;i<150;i++){P.hp=100;P.inv=9;B.step(1/60);f=B.foes.find(f=>f.on&&f.D.elite)}if(!f)return ['нет босса '+B.foes.filter(f=>f.on).map(f=>f.type)];
          for(const s of S){if(s!=='walk'){f.s='walk';f.t=0;f.mi=-1;const k=B.TY;f.s=s;f.t=f.dur=1;f.k=0;f.fired=0}else{f.s='walk';f.t=3}for(let i=0;i<(s==='walk'?30:s==='wave'?85:s==='song'?100:s==='spore'?100:42);i++){P.hp=100;P.inv=9;B.step(1/60)}B.cam.zoom=1.25;B.cam.updateProjectionMatrix();B.draw();im.push(document.getElementById('c').toDataURL('image/jpeg',.9))}return im}""",S):
            if len(x)<200:print(x);continue
            open('/tmp/_v.jpg','wb').write(base64.b64decode(x.split(',')[1]));o.paste(Image.open('/tmp/_v.jpg'),(844*(n//3),390*(n%3)));n+=1
        p.close()
o.save('/tmp/o.jpg',quality=90)
