# Картины этажей из самой игры: python3 poster.py этаж[:зал[:dx,dz]]…  → /root/work/post/{t,l}_N.webp
exec(open('/tmp/fuzz.py').read().split('d,secs=')[0])
import os
from PIL import Image,ImageEnhance
O='/root/work/post/';os.makedirs(O,exist_ok=True)
BOSS={15:0,20:0,25:0,30:'targor',35:'malveris',40:'nullar',45:'vargras',50:'kaedron'}
HERO={0:'vados-mage',1:'torg-fight',2:'ella-kill',3:'lulu-mage',4:'zuza-kill'}
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for a in sys.argv[1:]:
        q=(a+'::').split(':');f=int(q[0]);ch=int(q[1] or -1)
        for k,(w,h) in (('t',(960,540)),('l',(864,1152))):
            if k=='t' and f<36: continue
            p=b.new_page(viewport={'width':w,'height':h});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',f,str(e)[:300]));p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-{HERO[f%5]}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe");p.add_style_tag(content="body>*:not(canvas){visibility:hidden!important}canvas{visibility:visible!important;z-index:9999}")
            fg=p.evaluate("""([ch,boss,tall])=>{const B=probe;const big=B.chunks.map((q,i)=>[q,i]).filter(([q,i])=>i&&i<B.chunks.length-1&&q.id!=='turn'&&q.id!=='nook');let ci=ch>=0?ch:boss?B.chunks.length-1:big.sort((a,b)=>b[0].cells.length-a[0].cells.length)[0][1];if(boss&&ch<0)ci=B.chunks.findIndex(q=>q.id==='summit');B.begin(ci);window.hold=1;const P=B.st.p,Q=B.chunks[ci];for(const f of B.foes){f.on=false;f.rig.g.visible=false}
             const X=(Q.x0+Q.x1)/2,Z=(Q.z0+Q.z1)/2;const free=(x,z)=>{const c=B.at(x,z);return c&&c.walk&&!c.ramp&&c.q===Q&&!'POCTSgtrnNQ~jk'.includes(c.c)?c:null};
             // место героя: ближе к входу, с которого впереди больше всего свободного пола
             const all=[];for(const c of Q.cells){if(!free(c.x,c.z))continue;const dx=X-c.x,dz=Z-c.z,l=Math.hypot(dx,dz);if(l<7||l>18)continue;let s=0;for(let i=1;i<8;i++)for(const k of[-1,0,1]){const o=free(c.x+dx/l*i*1.6-dz/l*k*2,c.z+dz/l*i*1.6+dx/l*k*2);if(o&&Math.abs(B.hAt(o)-B.hAt(c))<.6)s++}for(let i=1;i<4;i++)if(B.at(c.x-dx/l*i*2,c.z-dz/l*i*2)?.c==='P')s-=6;all.push([s,c,dx/l,dz/l])}
             all.sort((a,b)=>b[0]-a[0]);Q.g&&B.scene.updateMatrixWorld(true);const ry=new B.T.Raycaster();const bk0=tall?6.2:5.6,hy=tall?4.6:3.1;const clear=a=>{const y=B.hAt(a[1]),o=new B.T.Vector3(a[1].x-a[2]*bk0-a[3]*1.5,y+hy,a[1].z-a[3]*bk0+a[2]*1.5);for(const k of[0,3,7]){const d=new B.T.Vector3(a[1].x+a[2]*k,y+1,a[1].z+a[3]*k).sub(o),L=d.length();ry.set(o,d.normalize());ry.far=L-.8;if(ry.intersectObjects(B.scene.children.filter(x=>!x.isPoints&&!x.isSprite),true).some(h=>h.object.visible&&!h.object.isSprite&&!h.object.isPoints&&!h.object.material.transparent))return false}return true};
             ry.camera=B.cam;const best=all.slice(0,40).find(clear)||all[0];
             const [,c,dx,dz]=best,y=B.hAt(c);P.x=c.x;P.z=c.z;P.y=y;P.f=Math.atan2(dx,dz);B.inp.mx=B.inp.mz=0;for(let i=0;i<40;i++){P.hp=100;P.x=c.x;P.z=c.z;P.f=Math.atan2(dx,dz);B.step(1/60);for(const f of B.foes)if(f.on){f.on=false;f.rig.g.visible=false}}
             const put=(t,d,s)=>{const x=c.x+dx*d-dz*s,z=c.z+dz*d+dx*s,o=free(x,z);if(!o&&!boss)return;const f=B.spawn(t,x,z,1);if(!f)return;f.s='walk';f.t=9;f.y=B.hAt(o||c);for(let i=0;i<30;i++){f.age+=1/60;f.rig.g.visible=true;f.w+=.1;f.rig.extra?.(f,1/60,0);f.rig.after?.(f,1/60,0)}f.rig.g.position.set(f.x,f.y,f.z);f.rig.g.rotation.y=Math.atan2(-dx,-dz)};
             const T=[...new Set(B.foes.filter(f=>!f.D.elite&&!f.D.boss&&!f.D.hunter&&f.type!==boss).map(f=>f.type))];if(boss)put(boss,7.5,.3);else{const L=B.chunks[ci].w.flat(3).filter(x=>typeof x==='string');const u=[...new Set([...L,...T])].filter(t=>T.includes(t));[[6,-1.6],[7.5,1.2],[9.5,-.2],[9,3.4],[8.4,-4]].forEach(([d,s],i)=>put(u[i%u.length],d,s))}
             const C=B.cam;C.fov=tall?46:40;C.updateProjectionMatrix();const bk=tall?6.2:5.6,si=1.5;C.position.set(c.x-dx*bk-dz*si,y+hy,c.z-dz*bk+dx*si);C.lookAt(c.x+dx*6.5,y+(tall?.9:boss?1.9:1.1),c.z+dz*6.5);if(B.scene.fog)B.scene.fog.far*=1.3;B.scene.traverse(o=>{if(o.isHemisphereLight)o.intensity*=1.9});C.updateMatrixWorld(true);B.draw();B.draw();return '#'+B.scene.fog.color.getHexString()}""",[ch,BOSS.get(f,0) or 0,k=='l']);p.screenshot(path='/tmp/po.png');p.close()
            m=Image.open('/tmp/po.png').convert('RGB');m=ImageEnhance.Contrast(ImageEnhance.Brightness(m).enhance(1.25)).enhance(1.08);
            FX={26:(60,110,190),31:(110,70,180),36:(90,80,220),41:(170,40,45)};z=f-(f-1)%5;z=z if z in FX else 41 if f>40 else 0
            if z:
                g=Image.linear_gradient('L').rotate(180).resize((w,h//2)).point(lambda v:v*.34);ov=Image.new('RGB',(w,h//2),FX[z]);top=m.crop((0,0,w,h//2));top=Image.composite(ov,top,g);m.paste(top,(0,0))
            m.save(O+f'{k}_{f}.webp',quality=82,method=6)
