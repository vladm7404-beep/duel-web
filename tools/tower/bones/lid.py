exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import io,base64
from PIL import Image
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':500,'height':400});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:700]))
    p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','2');localStorage.setItem('duel.wolf','0')}catch{}")
    p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f18-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
    p.evaluate("()=>{const B=probe,q=B.wolf.seat;B.begin(B.chunks.indexOf(q.q));window.hold=1;const P=B.st.p;P.x=P.px=q.x+Math.sin(q.f)*3;P.z=P.pz=q.z+Math.cos(q.f)*3;for(let i=0;i<30;i++)B.step(1/60);const w=B.wolf;B.scene.add(new B.T.AmbientLight('#fff',2.5))}")
    ims=[]
    for at,sc,yaw in eval(sys.argv[1]):
        d=p.evaluate("""([at,sc,yaw])=>{const B=probe,T=B.T,w=B.wolf,l=0;w.lids.value.set(...at);w.g.updateMatrixWorld(true);const h=w.by.head,c=B.cam,o=h.localToWorld(new T.Vector3(Math.sin(yaw)*sc+.0,.12,Math.cos(yaw)*sc)),t=h.localToWorld(new T.Vector3(0,.1,.1));c.position.copy(o);c.near=.1;c.fov=20;c.updateProjectionMatrix();c.lookAt(t);c.updateMatrixWorld();B.gl.render(B.scene,c);return document.getElementById('c').toDataURL('image/jpeg',.92)}""",[at,sc,yaw]);ims.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((500,400)))
    o=Image.new('RGB',(1500,400*-(-len(ims)//3)));[o.paste(x,(i%3*500,i//3*400)) for i,x in enumerate(ims)];o.save('/tmp/o.jpg')
