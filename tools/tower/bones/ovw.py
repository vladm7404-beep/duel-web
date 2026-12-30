exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
from PIL import Image
# этаж:кусок[:масштаб[:dx:dz]] ... обзор зала сверху без тумана
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    for a in sys.argv[1:]:
        q=a.split(':');p=b.new_page(viewport={'width':1100,'height':760});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{q[0]}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("""([c,z,dx,dz])=>{const B=probe;if(c<0)c+=B.chunks.length;B.begin(c);window.hold=1;const P=B.st.p,q=B.chunks[c];const mx=(q.x0+q.x1)/2+dx,mz=(q.z0+q.z1)/2+dz;let best=null,bd=1e9;for(const o of q.cells)if(o.walk&&!o.ramp&&!(o.drop>.3)&&!'POCTSgtrnNQ$'.includes(o.c)){const d=Math.hypot(o.x-mx,o.z-mz);if(d<bd){bd=d;best=o}}P.x=P.px=best.x;P.z=P.pz=best.z;P.y=best.y;for(let i=0;i<50;i++){P.hp=100;P.inv=99;B.step(1/60)}if(B.scene.fog){B.scene.fog.near=200;B.scene.fog.far=400}B.scene.add(new B.T.AmbientLight('#fff',1.2));for(const o of B.chunks)o.g.visible=o===q;B.cam.zoom=z;B.cam.updateProjectionMatrix();B.cam.updateMatrixWorld();B.gl.render(B.scene,B.cam);return [document.getElementById('c').toDataURL('image/jpeg',.9),P.y,B.foes.filter(f=>f.on).length]}""",[int(q[1]),float(q[2]) if len(q)>2 else .4,*(float(v) for v in (q[3:5] or [0,0]))]);open('/tmp/_v.jpg','wb').write(base64.b64decode(r[0].split(',')[1]));print(a,r[1:]);ims.append(Image.open('/tmp/_v.jpg').copy());p.close()
o=Image.new('RGB',(1100,760*len(ims)))
for i,x in enumerate(ims):o.paste(x,(0,760*i))
o.save('/tmp/o.jpg',quality=88)
