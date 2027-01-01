# python3 trapv.py этаж:кусок:вид[:сек] … : ловушки крупно; вид: s шипы, b лезвие, a стрелок, r руна, w пила
exec(open('/tmp/fuzz.py').read().split('d,secs=')[0])
from PIL import Image
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start();ims=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg={}
    for a in sys.argv[1:]:
        v=a.split(':');fl=v[0]
        if fl not in pg:
            p=pg[fl]=b.new_page(viewport={'width':800,'height':500});p.set_default_timeout(300000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]));p.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None);p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{fl}-torg-fight-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe");p.add_style_tag(content="body>*:not(canvas){visibility:hidden!important}canvas{visibility:visible!important;z-index:9999}")
            print(fl,p.evaluate("()=>JSON.stringify(probe.traps&&Object.fromEntries(Object.entries(probe.traps).map(([k,v])=>[k,v.length+' '+[...new Set(v.map(q=>probe.chunks.indexOf(q.q)+q.q.id))].join()])))"))
        p=pg[fl]
        if len(v)<3:continue
        print(a,p.evaluate("""([ci,k,sec])=>{const B=probe,T=B.traps,q=B.chunks[ci],L=(k==='s'?T.spikes:k==='b'?T.blades:k==='a'?T.shooters:k==='r'?T.runes:T.saws).filter(o=>o.q===q);if(!L.length)return 'нет';B.begin(ci);for(const f of B.foes){f.on=false;f.rig.g.visible=false}const o=L[L.length>>1],x=k==='s'||k==='a'?o.c.x:o.cx??o.x,z=k==='s'||k==='a'?o.c.z:o.z,y=k==='s'?o.c.y:o.y,P=B.st.p;const go=()=>{P.hp=100;P.inv=9;P.x=x+.2;P.z=z+4.4;P.y=B.H0(P.x,P.z)??y;B.step(1/60);for(const f of B.foes){f.on=false;f.rig.g.visible=false}};for(let i=0;i<60*sec;i++)go();const c=B.cam;c.fov=46;c.updateProjectionMatrix();c.position.set(x+3.4,y+5.6,z+8.6);c.lookAt(x,y+.8,z-.4);B.draw();return [q.id,L.length].join()}""",[int(v[1]),v[2],float(v[3]) if len(v)>3 else 1]))
        p.screenshot(path='/tmp/tr.png');ims.append(Image.open('/tmp/tr.png').convert('RGB'))
if ims:
    n=(len(ims)+1)//2;o=Image.new('RGB',(1600,500*n))
    for i,m in enumerate(ims):o.paste(m,(800*(i%2),500*(i//2)))
    o.save('/tmp/trap.jpg',quality=88)
