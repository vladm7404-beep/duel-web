exec(open('/root/work/hud/sk.py').read().split("with sync_playwright")[0])
V=[(734,283),(852,393),(375,560),(393,695)];im=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for who in('vados','ella'):
        p=b.new_page(viewport={'width':734,'height':283});p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        p.add_init_script('window.hold=1');p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f1-{who}-d1');p.wait_for_function("document.body.classList.contains('ready')&&window.probe")
        p.evaluate("()=>{const B=probe;document.getElementById('load').remove();B.begin(3);for(let i=0;i<200;i++)B.step(1/60);B.skills.gain(1700);B.skills.use(1)}")
        for w,h in V:
            p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(300);p.evaluate("()=>{probe.size();for(let i=0;i<14;i++){probe.step(1/60);probe.panel.draw(1/60)}probe.draw()}");p.screenshot(path='/tmp/pz.png');im.append(Image.open('/tmp/pz.png').convert('RGB'))
            r=p.evaluate("""()=>{const g=i=>document.querySelector(i)?.getBoundingClientRect(),L=[['map',g('#map')],['gear',g('#gear')],['goal',g('#goal')],['F',g('#F')],['who',g('#who')],['L',g('#L')],...[...document.querySelectorAll('.sk')].map((e,i)=>['sk'+i,e.getBoundingClientRect()])],o=[];for(let i=0;i<L.length;i++){const a=L[i][1];if(a.top<0||a.right>innerWidth||a.bottom>innerHeight||a.left<0)o.push(L[i][0]+' за краем');for(let j=0;j<i;j++){const b=L[j][1],R=n=>/map|F|L|sk/.test(n);if(R(L[i][0])&&R(L[j][0])){const d=Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2);if(d<(a.width+b.width)/2+4)o.push(L[i][0]+'×'+L[j][0]+' '+d.toFixed(0))}else if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)o.push(L[i][0]+'×'+L[j][0])}}return o}""");print(who,w,h,r)
        p.close()
W=Image.new('RGB',(734+852+20,283+393+20+283+393+20),(20,18,20))
W=Image.new('RGB',(852+393+375+20,393+283+10+393),(20,18,20));W.paste(im[0],(0,0));W.paste(im[1],(0,293));W.paste(im[4],(0,696));W.paste(im[3],(862,0));W.paste(im[6],(1265,0));W.save('/tmp/ph.jpg',quality=92)
