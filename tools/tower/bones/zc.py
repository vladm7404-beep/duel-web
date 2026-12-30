exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390});p.set_default_timeout(150000);p.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    p.add_init_script("window.hold=1");p.goto(f'http://127.0.0.1:{s.server_port}/zal.html');p.wait_for_function("document.body.classList.contains('ready')&&window.probe&&probe.cat")
    print(p.evaluate("""()=>{const B=probe;B.start();window.hold=1;const i=B.BEATS.findIndex(b=>b.free);const out=[i];B.begin(i);let l='';for(let k=0;k<60*14;k++){B.step(1/60);const c=B.cat.c,s=c.clip+' '+B.mo.k+' '+c.role;if(s!==l){out.push((k/60).toFixed(1)+' '+s+' d'+Math.hypot(c.x-B.morv.g.position.x,c.z-B.morv.g.position.z).toFixed(1));l=s}if(c.clip==='love'&&B.mo.k==='cat'&&B.mo.t<3)break}return out.join('\\n')}"""))
    p.evaluate("()=>{probe.draw()}")
    p.evaluate("()=>{const m=probe.morv.g.position,c=probe.cam;c.position.set(m.x+1.2,1.5,m.z+3.4);c.lookAt(m.x,.8,m.z);c.updateMatrixWorld();document.querySelectorAll('body>*:not(canvas)').forEach(e=>e.style.visibility='hidden')}")
    p.evaluate("()=>probe.gl.render(probe.scene,probe.cam)");p.screenshot(path='/tmp/o.jpg',type='jpeg',quality=90)
