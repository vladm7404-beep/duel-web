exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import sys,io
from PIL import Image
mode=sys.argv[1]; W,H=(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '844x390').split('x'))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    p=b.new_page(viewport={'width':W,'height':H});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:700]));p.on('console',lambda m:print(m.text[:300]) if m.type in('warning','error') and 'GL' not in m.text else 0)
    fl=18 if mode=='hurt' else 20
    p.add_init_script("window.LINK=0;{const o=WebGL2RenderingContext.prototype.linkProgram;WebGL2RenderingContext.prototype.linkProgram=function(p){window.LINK++;return o.call(this,p)}}window.hold=1;try{localStorage.setItem('duel.gfx','2');localStorage.setItem('duel.wolf','%d')}catch{}"%(fl==20))
    p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{fl}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
    p.evaluate("()=>{window.run=(n,keep)=>{const B=probe;for(let i=0;i<n;i++){if(keep){B.st.p.hp=keep;B.st.p.inv=9}B.step(1/60)}B.draw()}}")
    def shot():
        import base64;d=p.evaluate("()=>{probe.draw();return document.getElementById('c').toDataURL('image/jpeg',.9)}");ims.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((W,H)))
    if mode=='hurt':
        print(p.evaluate("""()=>{const B=probe,q=B.wolf.seat;const i=B.chunks.indexOf(q.q);B.begin(i);window.hold=1;const P=B.st.p;P.x=P.px=q.x+Math.sin(q.f)*3;P.z=P.pz=q.z+Math.cos(q.f)*3;P.y=B.H0(P.x,P.z);run(90);return [i,q.q.id,q.q.W,q.x,q.z,q.f,B.wolf.w.mode,B.wolf.btn.hidden,P.hp,B.skills.mana]}"""))
        shot()
        for a,d,h in ((1.4,4.5,1),(.3,4,1.6)):
            import base64
            x=p.evaluate("([a,d,h])=>{const B=probe,w=B.wolf.w,c=B.cam,f=w.f+a;c.position.set(w.x+Math.sin(f)*d,w.y+h,w.z+Math.cos(f)*d);c.lookAt(w.x,w.y+.6,w.z);c.updateMatrixWorld();B.gl.render(B.scene,c);return document.getElementById('c').toDataURL('image/jpeg',.9)}",[a,d,h]);ims.append(Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB').resize((W,H)))
        p.evaluate("()=>{probe.wolf.heal();run(60)}");shot()
        for n in (60,120,60,45,70,130,180): p.evaluate(f"()=>run({n})");shot()
        p.evaluate("()=>{const B=probe,w=B.wolf.w;window.side=1}")
        print(p.evaluate("()=>[probe.wolf.w.mode,!!probe.wolf.cut,probe.wolf.friend.on,probe.st.p.hp,probe.skills.mana,document.getElementById('hud').hidden]"));p.evaluate("()=>run(1000)");print(p.evaluate("()=>[probe.wolf.w.mode,probe.wolf.g.visible]"))
    else:
        print(p.evaluate("""()=>{const B=probe,n=B.chunks.length-1;B.begin(n);window.hold=1;const P=B.st.p,q=B.chunks[n];const E=q.boss;P.x=E.x+7;P.z=E.z+7;P.px=P.x;P.pz=P.z;P.y=B.H0(P.x,P.z);run(420,100);const e=B.st.elite;P.inv=0;P.hp=49;run(1);return [e?.type,e?.s,!!B.wolf.cut,e?.hp]}"""))
        L0=p.evaluate('LINK')
        for n in (24,16,14,20,30,30,30,24,20): p.evaluate(f"()=>run({n})");shot()
        p.evaluate("()=>run(90)");print(p.evaluate("()=>[probe.wolf.w.mode,!!probe.wolf.cut,probe.st.elite?.hp,probe.st.elite?.s]"))
        print('сборок за съёмку',p.evaluate('LINK')-L0);r=[]
        for _ in range(6): p.evaluate("()=>run(100,100)");r.append(p.evaluate("()=>[Math.round(probe.st.elite?.hp),probe.wolf.w.s,+Math.hypot(probe.wolf.w.x-probe.st.elite?.x,probe.wolf.w.z-probe.st.elite?.z).toFixed(1),probe.foes.filter(f=>f.on).length]"))
        print(r);shot()
k=2 if W>H else 5
o=Image.new('RGB',(W*k,H*-(-len(ims)//k)));[o.paste(x,(i%k*W,i//k*H)) for i,x in enumerate(ims)];o.save('/tmp/full.jpg',quality=90);o.thumbnail((1500,1900));o.save('/tmp/o.jpg',quality=88)
