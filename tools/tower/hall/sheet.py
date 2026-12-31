import http.server,threading,functools,json
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def translate_path(s,p):
        q=super().translate_path(p);import os
        g='/home/claude/bossy/gotovo/'+os.path.basename(q)
        return g if os.path.exists(g) else q
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bashnya'));threading.Thread(target=s.serve_forever,daemon=True).start()
L=[('verd','20 Вердакс'),('nere','25 Нерейда'),('targ','30 Таргор'),('tarb','30 молот'),('malv','35 Мальверис'),('malb','35 посох'),('null','40 Нуллар'),('esha','41–44 эшафот'),('varg','45 Варграс'),('kaed','50 Каэдрон'),('kaeb','50 клинок'),('ordg','55 Ордант'),('ordr','55 рука'),('drak','60 Дракхор'),('velz','65 Вельзар'),('sera','70 Серафион'),('serb','70 копьё'),('tavm','75 Тавмар'),('illi','80 Иллиар'),('zorv','85 Зорвек'),('karh','90 Кархеон'),('arka','95 Аркантис'),('arkb','95 циркуль'),('elds','100 Элдан'),('eldb','100 башня')]
html='''<body style="margin:0;background:#1b1614;display:grid;grid-template-columns:repeat(5,300px);font:700 20px sans-serif;color:#ffd45e;text-align:center"><script type=module>import * as T from './three.module.min.js';import{geometry}from'./skin.js';
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true});gl.setSize(300,320);const cam=new T.PerspectiveCamera(30,300/320,.1,50);cam.position.set(1.1,.7,3.9);cam.lookAt(0,0,0);const L=new T.TextureLoader();
for(const [n,t] of LIST){const s=new T.Scene();s.background=new T.Color('#4a454c');s.add(new T.HemisphereLight('#fff','#776',3));const d=new T.DirectionalLight('#fff',3);d.position.set(2,3,4);s.add(d);const g=geometry(await import('./'+n+'.js'));const x=async(e,c)=>{const q=await L.loadAsync('./'+n+'_'+e+'.jpg');q.flipY=false;if(c)q.colorSpace=T.SRGBColorSpace;return q};const em=['velz','kaed','drak'].includes(n)?{emissiveMap:await x('e',1),emissive:'#fff',emissiveIntensity:1.3}:{};if(n=='velz')g.rotateY(-1.1);s.add(new T.Mesh(g,new T.MeshStandardMaterial({...em,map:await x('c',1),normalMap:await x('n'),roughness:.8,side:2})));gl.render(s,cam);const b=document.createElement('div');b.innerHTML='<img src="'+gl.domElement.toDataURL('image/jpeg',.9)+'"><p style="margin:6px 0 14px">'+t+'</p>';document.body.append(b)}window.ok=1</script>'''
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':1500,'height':1500});p.on('pageerror',lambda e:print(e));p.route('**/_s.html',lambda r:r.fulfill(body=html.replace('LIST',json.dumps(L)),content_type='text/html; charset=utf-8'));p.goto(f'http://127.0.0.1:{s.server_port}/_s.html');p.wait_for_function('window.ok',timeout=120000);p.wait_for_timeout(500);p.screenshot(path='/home/claude/bossy/Боссы 3D.jpg',type='jpeg',quality=90,full_page=True)
