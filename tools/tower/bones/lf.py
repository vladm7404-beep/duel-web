exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    for a in sys.argv[1:]:
        f,c,z,mode=a.split(':');p=b.new_page(viewport={'width':900,'height':420});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print('CON',m.text[:300]) if m.type=='warning' and 'GPU' not in m.text and 'GL Driver' not in m.text else None)
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','2')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe&&probe.life");p.wait_for_timeout(2500)
        r=p.evaluate("""([c,z,mode])=>{const B=probe,L=B.life;B.begin(c);window.hold=1;const P=B.st.p;if(mode==='bats')L.F.t=1.5;if(mode==='horse'&&L.horse){P.x=P.px=L.horse.x+3.4;P.z=P.pz=L.horse.z+2}for(let i=0;i<260;i++){P.hp=100;P.inv=99;for(const f of B.foes)if(f.on){f.on=false;f.rig.g.visible=false}B.step(1/60)}const n=L.C.filter(q=>q.on).length;if(mode==='near'){const q=L.C.filter(q=>q.on).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));for(let i=0;i<Math.min(4,q.length);i++){q[i].x=P.x-1.9+i*.75;q[i].z=P.z-.4-i*.75;q[i].y=P.y;q[i].k=1;q[i].run=0;q[i].v=0}L.step(1e-4,{x:P.x+90,y:P.y,z:P.z},[],0);for(const m of L.root.children)m.visible=true}if(mode==='ravn'&&L.RV){const q=L.RV.l.filter(q=>q.on===1)[0];if(q){P.x=P.px=q.x+1.8;P.z=P.pz=q.z+1.8;for(let i=0;i<32;i++){P.inv=9;B.step(1/60)}}}B.cam.zoom=z;B.cam.updateProjectionMatrix();B.draw();return [document.getElementById('c').toDataURL('image/jpeg',.9),n,L.RV?L.RV.l.filter(q=>q.on).length:'-',L.horse?[L.horse.x|0,L.horse.z|0,L.horse.g.scale.x.toFixed(2)].join():'нет коня']}""",[int(c),float(z),mode]);open('/tmp/_v.jpg','wb').write(base64.b64decode(r[0].split(',')[1]));print(a,r[1:]);ims.append(Image.open('/tmp/_v.jpg').copy());p.close()
o=Image.new('RGB',(1800,420*((len(ims)+1)//2)))
for i,x in enumerate(ims):o.paste(x,(900*(i%2),420*(i//2)))
o.save('/tmp/o.jpg',quality=86)
