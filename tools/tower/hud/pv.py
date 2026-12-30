exec(open('/root/work/hud/sk.py').read().split("with sync_playwright")[0])
W=Image.new('RGB',(393*4+30,852))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for i,(pg,who) in enumerate((('play.html#f3-','torg'),('play.html#f1-','vados'),('play.html#f5-','ella-kill'),('tron.html#','zuza'))):
        p=b.new_page(viewport={'width':393,'height':852});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/{pg}{who}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        p.evaluate("""pg=>{const B=probe;document.getElementById('load').remove();document.getElementById('go').click();if(B.begin)B.begin(pg.includes('f5')?10:1);window.hold=1;for(let i=0;i<150;i++){B.step(1/60);if(pg[0]==='t'){B.st.p.x=0;B.st.p.z=9;B.st.p.hp=90}}B.skills.gain(1600);B.panel.tap(0);for(let i=0;i<26;i++){B.step(1/60);B.panel.draw(1/60)}B.draw()}""",pg)
        p.screenshot(path='/tmp/pq.png');W.paste(Image.open('/tmp/pq.png').convert('RGB'),(403*i,0));p.close()
W.save('/tmp/pv.jpg',quality=90)
