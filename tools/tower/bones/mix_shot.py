exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import sys,io,base64
from PIL import Image,ImageDraw
mode=sys.argv[1]
JS_SET="""()=>{const B=probe,b=B.begin;window.hold=1;window.arena=i=>{B.begin(i);window.hold=1;const q=B.chunks[i],P=B.st.p,C=q.cells.filter(c=>c.walk&&c.c==='.').sort((a,b)=>Math.hypot(a.x-(q.x0+q.x1)/2,a.z-(q.z0+q.z1)/2)-Math.hypot(b.x-(q.x0+q.x1)/2,b.z-(q.z0+q.z1)/2))[0];for(const k of B.chunks){k.e=[];k.a=[];k.w=[];k.live=0;k.done=1}for(const f of B.foes)f.on=false;P.x=P.px=C.x;P.z=P.pz=C.z;P.y=B.H0(C.x,C.z);return [C.x,C.z]};
window.shoot=(x,y,z,d,a,h)=>{const c=B.cam,o=[c.fov,c.aspect];c.fov=30;c.aspect=1;c.updateProjectionMatrix();c.position.set(x+Math.sin(a)*d,y+h,z+Math.cos(a)*d);c.lookAt(x,y+.8,z);c.updateMatrixWorld();B.gl.render(B.scene,c);const u=document.getElementById('c').toDataURL('image/jpeg',.88);c.fov=o[0];c.aspect=o[1];c.updateProjectionMatrix();return u}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);R=[]
    def page(h):
        p=b.new_page(viewport={'width':360,'height':360});p.set_default_timeout(280000);p.on('pageerror',lambda e:print('ERR',str(e)[:600]));p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#{h}');p.wait_for_function("document.body.classList.contains('ready')&&window.probe");p.evaluate(JS_SET);return p
    add=lambda t,l:R.append((t,[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((230,230)) for u in l]))
    if mode=='cast':
        for h,n in (('torg',3),('kon',3),('lulu',3),('zuza',3),('vados',4)):
            p=page(f'f1-{h}-mage-d1')
            for k in range(n):
                add(f'{h} {k}',p.evaluate("""k=>{const B=probe;arena(1);const P=B.st.p,o=[];for(let i=0;i<20;i++)B.step(1/60);const t=B.foes.find(f=>!f.D.elite&&!f.D.fly).type,f=B.spawn(t,P.x+3,P.z);for(let i=0;i<110;i++){P.hp=100;P.inv=9;if(f)f.hp=f.max=9e5;B.step(1/60)}for(let q=0;q<900&&!B.skills.ready(k);q++){B.skills.gain(1e6);B.skills.drink(99);P.cast=null;B.skills.step(.05)}B.skills.use(k);for(let i=0;i<48;i++){P.hp=100;P.inv=9;if(f)f.hp=9e5;B.step(1/60);if(i%8===3)o.push(shoot(P.x,P.y,P.z,4.6,P.f+.7,1.5))}return o}""",k))
            p.close()
    elif mode=='roll':
        for h in ('ella','torg'):
            p=page(f'f1-{h}-mage-d1')
            for w in ('roll','land'):
                add(h+' '+w,p.evaluate("""w=>{const B=probe;arena(1);const P=B.st.p,o=[];for(let i=0;i<30;i++)B.step(1/60);const m=Math.random;Math.random=()=>.1;B.inp.mx=1;B.inp.mz=0;for(let i=0;i<14;i++){P.inv=9;B.step(1/60)}P.vx=0;P.vz=0;if(w==='roll'){P.roll=.62;P.slide=0;P.f=Math.PI/2}else B.inp.jump=true;for(let i=0;i<64;i++){P.hp=100;P.inv=9;B.step(1/60);if(w==='roll'?i%6===2&&i<48:i>18&&i%6===0)o.push(shoot(P.x,P.y,P.z,4.6,.2,1.5))}Math.random=m;B.inp.mx=0;return o}""",w))
            p.close()
    else:
        fl,ty,arr=mode.split(':')[:3] if ':' in mode else ('16','hob','dSpin,dSit,dGut,dArch,dKnee,dFace,dCurl,hit')
        p=page(f'f{fl}-torg-mage-d1');print(p.evaluate("()=>[...new Set(probe.foes.map(f=>f.type+(f.rig.after?'*':'')+(f.D.die||'')))].join(' ')"))
        for c in arr.split(','):
            add(ty+' '+c,p.evaluate("""([ty,c])=>{const B=probe;arena(1);const P=B.st.p,o=[],f=B.spawn(ty,P.x+4,P.z);if(!f)return [];for(let i=0;i<120;i++){P.hp=100;P.inv=9;f.hp=f.max;f.x=P.x+4;f.z=P.z;B.step(1/60)}
              if(c==='hit'){for(let i=0;i<40;i++){if(i%6===0){f.hp=f.max=9999;B.hurtFoe(f,20,1,0)}B.step(1/60);if(i%7===3)o.push(shoot(f.x,f.y,f.z,5,f.f+.8,1.6))}return o}
              if('walk'==c){f.x=P.x+9;f.s='walk';f.t=9;for(let i=0;i<64;i++){P.inv=9;f.t=9;B.step(1/60);if(i%8===3)o.push(shoot(f.x,f.y,f.z,5,f.f+1.2,1.4))}return o}
              if(c==='stun'){f.froze=2;for(let i=0;i<72;i++){P.inv=9;B.step(1/60);if(i%9===3)o.push(shoot(f.x,f.y,f.z,5,f.f+.8,1.6))}return o}
              if(c.startsWith('d')){const m=Math.random;const k=['dSpin','dSit','dGut','dArch','dKnee','dFace','dCurl'].indexOf(c);Math.random=()=>(k+.5)/7;B.hurtFoe(f,1e6,1,0);Math.random=m;const n=Math.ceil((f.down?.n/f.down?.k)*2)+10;for(let i=0;i<n;i++){B.step(1/60);if(i%Math.ceil(n/6)===2)o.push(shoot(f.x,f.y,f.z,5.2*(f.down?.s||1),Math.PI*.1,1.8))}return o}
              const MV=c;f.s='walk';B.act(f,MV,2);for(let i=0;i<(c==='roar'?130:70)&&f.s==='act';i++){P.hp=100;P.inv=9;B.step(1/60);if(i%(c==='roar'?16:c==='hopB'?5:9)===3)o.push(shoot(f.x,f.y,f.z,5.4*(f.move?.s||1),f.f+.8,1.6))}return o}""",[ty,c]))
o=Image.new('RGB',(230*8+90,232*len(R)));d=ImageDraw.Draw(o)
for j,(t,l) in enumerate(R):
    d.text((4,j*232+100),t,fill='white')
    for i,x in enumerate(l[:8]):o.paste(x,(90+i*230,j*232))
o.save('/tmp/o.jpg',quality=86);print(o.size)
#dizzy
