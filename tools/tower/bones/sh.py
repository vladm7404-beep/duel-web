exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import base64
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for f in sys.argv[1].split(','):
        p=b.new_page(viewport={'width':844,'height':390});p.set_default_timeout(120000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        p.add_init_script("window.hold=1;try{localStorage.setItem('duel.gfx','1');localStorage.setItem('duel.gold','95')}catch{}");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        def shot(n):
            d=p.evaluate("()=>{probe.gl.render(probe.scene,probe.cam);return document.getElementById('c').toDataURL('image/jpeg',.9)}");open(f'/tmp/bz_{n}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        print(f,p.evaluate("""()=>{const B=probe,seen=new Map();let bad=0;for(const q of B.chunks)for(const c of q.cells){const k=c.i+','+c.j;if(seen.has(k)&&seen.get(k)!==q)bad++;seen.set(k,q)}const i=B.chunks.findIndex(q=>q.id==='nook'),q=B.chunks[i];window.NI=i;window.w=q.cells.find(c=>c.c==='W');window.seat=q.cells.find(c=>c.c==='$');B.begin(i);window.hold=1;window.go=(x,z,n)=>{const P=B.st.p;P.x=P.px=x;P.z=P.pz=z;P.y=B.H0(x,z)??P.y;for(let i=0;i<n;i++){P.hp=Math.max(P.hp,1);B.step(1/60)}};const m=q.W?[w.x,w.z+4]:[w.x+4,w.z];go(...m,60);return ['наложений',bad,'кусок',i,'из',B.chunks.length,q.W?'влево':'прямо',B.items.filter(o=>o.k==='B').length+' синих',B.items.filter(o=>o.k==='C').length+' сундуков',document.getElementById('msg').textContent]}"""))
        shot(f's{f}a')
        print(p.evaluate("""()=>{const B=probe,q=B.chunks[NI];B.st.p.hp=40;B.skills.drink(-70);B.hitObj(B.objs.find(o=>o.c===w),999);const m=q.W?[seat.x,seat.z+3.6]:[seat.x+3.6,seat.z];go(...m,50);return [B.st.p.x-seat.x,B.st.p.z-seat.z,document.getElementById('deal').hidden,document.getElementById('msg').textContent,B.skills.mana|0]}"""))
        shot(f's{f}b')
        if f==sys.argv[1].split(',')[0]:
            p.evaluate("()=>{document.getElementById('over').hidden=true;document.getElementById('load')?.remove();document.getElementById('hud').hidden=false;probe.panel.draw(.2)}");p.screenshot(path='/tmp/u1.png')
            p.evaluate("()=>document.getElementById('deal').click()");p.wait_for_timeout(300);p.screenshot(path='/tmp/u2.png')
            p.evaluate("()=>document.querySelectorAll('#shop .it')[1].click()");p.evaluate("()=>document.querySelectorAll('#shop .it')[0].click()");print(p.evaluate("[probe.st.p.hp,probe.skills.mana,probe.skills.top,localStorage.getItem('duel.gold')]"))
            p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300);p.screenshot(path='/tmp/u3.png')
        p.close()
