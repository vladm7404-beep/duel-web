exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':1000,'height':560});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f15-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
    p.evaluate("""()=>{const B=probe;B.begin(10);window.hold=1;const P=B.st.p;P.z-=20;P.pz=P.z;P.y=B.H0(P.x,P.z);window.tick=n=>{for(let i=0;i<n;i++){P.hp=100;P.inv=99;P.dead=0;B.step(1/60)}};tick(230);window.Q=B.foes.find(f=>f.on&&f.type==='sire')}""")
    def shot(n,z=1.35):
        r=p.evaluate("""([z])=>{const B=probe;B.cam.zoom=z;B.cam.updateProjectionMatrix();B.gl.render(B.scene,B.cam);return [document.getElementById('c').toDataURL('image/jpeg',.9),Q.s,Q.t,Q.x|0,Q.z|0,B.st.p.x|0,B.st.p.z|0,B.foes.filter(f=>f.on).length]}""",[z]);open(f'/tmp/bz_{n}.jpg','wb').write(base64.b64decode(r[0].split(',')[1]));print(n,r[1:])
    shot('q0')
    def move(k,wait,n,mad=0):
        p.evaluate("([k,w,m])=>{const P=probe.st.p;for(const f of probe.foes)if(f.on&&f!==Q){f.on=false;f.rig.g.visible=false};Q.mad=1;Q.hp=m?Q.max*.4:Q.max;Q.x=P.x-3;Q.z=P.z-3.2;Q.s=k;Q.t=Q.dur=.8;Q.k=0;Q.k2=0;Q.fired=0;tick(w)}",[k,wait,mad]);shot(n)
    move('fan',62,'q1');move('line',112,'q2',1);move('sweep',30,'q3');move('sweep',62,'q4');move('scream',95,'q5',1);move('cage',108,'q6')
    p.evaluate("()=>{const P=probe.st.p;P.z-=24;P.x+=0;P.pz=P.z;P.y=probe.H0(P.x,P.z)??P.y;Q.x=P.x-3;Q.z=P.z-3;Q.y=P.y;tick(60)}");shot('q7',1.1);p.evaluate("()=>{const P=probe.st.p;P.z-=8;P.pz=P.z;P.y=probe.H0(P.x,P.z)??P.y;Q.x=P.x-4;Q.z=P.z-2;Q.y=P.y;tick(60)}");shot('q8',1)
