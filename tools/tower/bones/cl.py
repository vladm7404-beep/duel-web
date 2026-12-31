exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
# ищет на этаже нужную клетку (символ) и снимает рядом
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    for a in sys.argv[1:]:
        f,ch,k,zm=a.split(':');p=b.new_page(viewport={'width':1000,'height':470});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print('CON',m.text[:200]) if m.type=='warning' and 'GPU' not in m.text and 'GL Driver' not in m.text else None)
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','2')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("""([ch,k,zm])=>{const B=probe,l=B.chunks.flatMap((q,n)=>q.cells.filter(c=>c.c===ch).map(c=>[c,n])),[c,n]=l[k%l.length];B.begin(n);window.hold=1;const P=B.st.p;let x=c.x+2.4,z=c.z+2.4;if(B.H0(x,z)===null){x=c.x+2.2;z=c.z}P.x=P.px=x;P.z=P.pz=z;P.y=B.H0(x,z)??c.y;for(let i=0;i<70;i++){P.hp=100;P.inv=99;for(const f of B.foes)if(f.on){f.on=false;f.rig.g.visible=false}B.chunks[n].live=0;B.step(1/60)}B.cam.zoom=zm;B.cam.updateProjectionMatrix();B.draw();return [document.getElementById('c').toDataURL('image/jpeg',.9),performance.getEntriesByType('resource').length]}""",[ch,int(k),float(zm)]);print(a,'файлов',r[1]);open('/tmp/_v.jpg','wb').write(base64.b64decode(r[0].split(',')[1]));ims.append(Image.open('/tmp/_v.jpg').copy());p.close()
o=Image.new('RGB',(2000,470*((len(ims)+1)//2)))
for i,x in enumerate(ims):o.paste(x,(1000*(i%2),470*(i//2)))
o.save('/tmp/o.jpg',quality=88)
