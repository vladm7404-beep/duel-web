exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
# тронный зал игровой камерой из нескольких мест (x,z от центра арены)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    p=b.new_page(viewport={'width':1000,'height':470});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','2')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f15-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
    for a in (sys.argv[1:] or ['0:-10:1','-14:-12:1','4:-27:1','0:4:.55']):
        x,z,zm=map(float,a.split(':'))
        r=p.evaluate("""([x,z,zm])=>{const B=probe,n=B.chunks.length-1;B.begin(n);window.hold=1;const P=B.st.p,A=B.chunks[n].rnd;P.x=P.px=A.cx+x;P.z=P.pz=A.cz+z;P.y=B.H0(P.x,P.z)??A.y0;for(let i=0;i<70;i++){P.hp=100;P.inv=99;for(const f of B.foes)if(f.on){f.on=false;f.rig.g.visible=false}B.chunks[n].live=0;B.step(1/60)}B.cam.zoom=zm;B.cam.updateProjectionMatrix();B.draw();return document.getElementById('c').toDataURL('image/jpeg',.9)}""",[x,z,zm]);open('/tmp/_v.jpg','wb').write(base64.b64decode(r.split(',')[1]));ims.append(Image.open('/tmp/_v.jpg').copy())
o=Image.new('RGB',(2000,470*((len(ims)+1)//2)))
for i,x in enumerate(ims):o.paste(x,(1000*(i%2),470*(i//2)))
o.save('/tmp/o.jpg',quality=88)
