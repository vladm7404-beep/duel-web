exec(open('/tmp/jv.py').read().split("import subprocess")[0]);import base64
from PIL import Image
o=Image.new('RGB',(1688,1170))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n,h in enumerate(('zuza-shot','lulu-mage','vados-shot','kon-ward','ella-kill','torg-fight')):
        p=b.new_page(viewport={'width':844,'height':390},has_touch=True);p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f1-{h}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("""()=>{const B=probe,out={};B.begin(3);const P=B.st.p;window.hold=1;{const q=B.chunks[3],C=q.cells.filter(c=>c.walk&&c.c==='.'||c.c==='1').sort((a,b)=>Math.hypot(a.x-(q.x0+q.x1)/2,a.z-(q.z0+q.z1)/2)-Math.hypot(b.x-(q.x0+q.x1)/2,b.z-(q.z0+q.z1)/2))[0];P.x=P.px=C.x;P.z=P.pz=C.z-0;P.y=B.H0(C.x,C.z)}const res=[];let x0=P.x,z0=P.z;for(const D of [4,6,7.5,9,11,13]){for(const q of B.foes)q.on=false;let a=0,ok=0;for(let k=0;k<72&&!ok;k++){a=k/72*6.283;let z=1;for(let l=.5;l<=D;l+=.5)if(B.H0(P.x+Math.sin(a)*l,P.z+Math.cos(a)*l)===null)z=0;ok=z}if(!ok){res.push(D+':нет места');continue}let dmg=0;const f=B.spawn('skel',x0+Math.sin(a)*D,z0+Math.cos(a)*D);if(!f){res.push(D+':нет');continue}f.s='rest';f.max=f.hp=1e6;for(let i=0;i<180;i++){P.x=x0;P.z=z0;P.hp=100;f.x=x0+Math.sin(a)*D;f.z=z0+Math.cos(a)*D;f.y=P.y;f.t=9;f.s='rest';B.inp.fire=true;B.step(1/60)}res.push(D+':'+Math.round((1e6-f.hp)/3));P.x=x0;P.z=z0}
          {const g=B.foes.find(q=>q.on);if(g){g.x=x0+4;g.z=z0;}}for(let i=0;i<40;i++){P.x=x0;P.z=z0;B.step(1/60)}B.draw();return [res.join('  '),document.getElementById('c').toDataURL('image/jpeg',.88)]}""")
        print(h,r[0]);open('/tmp/_v.jpg','wb').write(base64.b64decode(r[1].split(',')[1]));o.paste(Image.open('/tmp/_v.jpg').resize((844,390)),(844*(n%2),390*(n//2)));p.close()
o.save('/tmp/o.jpg',quality=88)
