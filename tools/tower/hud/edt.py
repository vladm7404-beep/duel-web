exec(open('/root/work/hud/sk.py').read().split("with sync_playwright")[0])
im=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':734,'height':283},has_touch=True,is_mobile=True);p=c.new_page();p.set_default_timeout(200000);p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    p.add_init_script('window.hold=1');u=f'http://127.0.0.1:{s.server_port}/play.html#f1-vados-d1'
    def go():
        p.goto('about:blank');p.goto(u);p.wait_for_function("document.body.classList.contains('ready')&&window.probe");p.evaluate("()=>{const B=probe;document.getElementById('load').remove();document.getElementById('go').click();window.hold=1;for(let i=0;i<30;i++){B.step(1/60);B.panel.draw(1/60)}B.draw()}")
    def snap():p.evaluate("probe.size();probe.draw()");p.wait_for_timeout(150);p.screenshot(path='/tmp/ed.png');im.append(Image.open('/tmp/ed.png').convert('RGB'))
    pos=lambda:p.evaluate("[...document.querySelectorAll('.sk,#F')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2|0,r.y+r.height/2|0,r.width|0].join()}).join(' ')")
    go();a0=pos();p.locator('#gear').tap();p.wait_for_timeout(300);snap();p.locator('#place').tap();p.wait_for_timeout(200)
    r=p.locator('.sk.ult').bounding_box();x,y=r['x']+r['width']/2,r['y']+r['height']/2;p.mouse.move(x,y);p.mouse.down();p.mouse.move(x-130,y+60,steps=5);p.mouse.move(x-190,y+130,steps=5);p.mouse.up();p.get_by_role('button',name='Больше').tap();p.get_by_role('button',name='Больше').tap();snap();a1=pos()
    p.mouse.move(5,5);p.set_viewport_size({'width':393,'height':695});p.wait_for_timeout(300);snap();v1=pos();p.set_viewport_size({'width':734,'height':283});p.wait_for_timeout(300);print('вернулось',pos()==a1)
    p.get_by_role('button',name='Готово').tap();p.wait_for_timeout(200);p.locator('#go').tap();p.wait_for_timeout(200);print('игра идёт',p.evaluate("!document.getElementById('hud').hidden&&!document.body.classList.contains('edit')&&!document.getElementById('ed')"))
    go();print('после перезапуска',pos()==a1);print(a0,'\n',a1,'\n',v1);snap()
    p.locator('#gear').tap();p.locator('#place').tap();p.get_by_role('button',name='Сбросить').tap();p.wait_for_timeout(100);print('сброс',pos()==a0)
W=Image.new('RGB',(734+10+393,283*3+20),(20,18,20))
for i,k in enumerate((0,1,3)):W.paste(im[k],(0,i*293))
W.paste(im[2],(744,0));W.save('/tmp/ed.jpg',quality=92)
