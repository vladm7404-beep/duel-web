exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
# этаж, кусок, dx, dz, список врагов вокруг
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for a in sys.argv[1:]:
        f,c,dx,dz,ty,n=a.split(':');p=b.new_page(viewport={'width':1000,'height':560});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("""([c,dx,dz,ty,n])=>{const B=probe;B.begin(c);window.hold=1;const P=B.st.p;P.x+=dx;P.z+=dz;P.px=P.x;P.pz=P.z;const h=B.H0(P.x,P.z);if(h!=null)P.y=h;P.inv=99;B.step(1/60);for(const f of B.foes)f.on=false,f.rig.g.visible=false;ty.split(',').forEach((t,i,l)=>{const a=.4+i*6.28/l.length;B.spawn(t,P.x+Math.sin(a)*4,P.z+Math.cos(a)*4)});for(let i=0;i<n;i++){P.hp=100;P.inv=99;B.step(1/60)}B.cam.zoom=1.7;B.cam.updateProjectionMatrix();B.gl.render(B.scene,B.cam);return [document.getElementById('c').toDataURL('image/jpeg',.9),B.foes.filter(f=>f.on).map(f=>f.type+':'+f.s).join()]}""",[int(c),float(dx),float(dz),ty,int(n)])
        open(f'/tmp/bz_e{f}.jpg','wb').write(base64.b64decode(r[0].split(',')[1]));print(f,r[1]);p.close()
