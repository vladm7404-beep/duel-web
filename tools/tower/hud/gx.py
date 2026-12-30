exec(open('/root/work/hud/sk.py').read().split("with sync_playwright")[0])
import sys
im=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for pg in('play.html#f1-zuza-d1-gfx','tron.html#zuza-d1-gfx'):
        for g in(0,1,2):
            p=b.new_page(viewport={'width':734,'height':340},device_scale_factor=2);p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
            p.add_init_script(f"window.hold=1;localStorage.setItem('duel.gfx','{g}')");p.goto(f'http://127.0.0.1:{s.server_port}/{pg}');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
            r=p.evaluate("""pg=>{const B=probe;document.getElementById('load').remove();document.getElementById('go').click();window.hold=1;if(pg[0]==='p')B.begin(3);const P=B.st.p;for(let i=0;i<90;i++){B.step(1/60);P.hp=100}if(B.spawn)for(let i=0;i<5;i++){const f=B.spawn('skel',P.x+Math.sin(i)*2.6,P.z+Math.cos(i)*2.6,1);if(f){f.hunt=1;f.s='walk'}}B.skills.use(1);for(let i=0;i<40;i++){B.step(1/60);P.hp=100;B.panel.draw(1/60)}B.gfx.feet([[P.x,P.y||0,P.z,1],...B.foes.filter(f=>f.on).map(f=>[f.x,f.y||0,f.z,1])]);B.draw();const gl=document.querySelector('canvas');const px=new Uint8Array(4),c=gl.getContext('webgl2');for(let i=0;i<3;i++){B.step(1/60);B.draw();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,px)}const t=performance.now();for(let i=0;i<8;i++){B.step(1/60);B.draw();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,px)}return [Math.round((performance.now()-t)/8)+' мс',gl.width+'x'+gl.height,B.gfx.q]}""",pg)
            p.screenshot(path='/tmp/gx.png');im.append(Image.open('/tmp/gx.png').convert('RGB').resize((734,340)));print(pg[:4],g,r,flush=True);p.close()
W=Image.new('RGB',(1478,1040),(20,18,20))
for i,m in enumerate(im):W.paste(m,((i//3)*744,(i%3)*350))
W.save('/tmp/gx.jpg',quality=92)
