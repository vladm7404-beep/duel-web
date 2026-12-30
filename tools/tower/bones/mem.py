exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
import subprocess
with sync_playwright() as pw:
    for f in sys.argv[1:]:
        b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']);p=b.new_page(viewport={'width':300,'height':200});p.set_default_timeout(150000)
        p.add_init_script("window.hold=1");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        r=p.evaluate("()=>{const B=probe;B.begin(1);window.hold=1;for(let i=0;i<90;i++)B.step(1/60);B.draw();let v=0,t=0;const seen=new Set();B.scene.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);for(const a of Object.values(o.geometry.attributes))v+=a.array.byteLength}});return [v/1e6|0,performance.memory.usedJSHeapSize/1e6|0,JSON.stringify(B.gl.info.memory),B.gl.info.render.triangles,performance.getEntriesByType('resource').length]}")
        rss=[int(l) for l in subprocess.run("ps -eo rss,args | grep '[c]hrom' | awk '{print $1}'",shell=True,capture_output=True,text=True).stdout.split()];print(f,r,'память МБ',sorted(x//1024 for x in rss)[-3:],flush=True);b.close()
