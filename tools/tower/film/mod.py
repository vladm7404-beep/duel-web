import sys;sys.path.insert(0,'/tmp');import s as S
from playwright.sync_api import sync_playwright
H='''<body style="margin:0"><canvas id=c width=1200 height=800></canvas><script type=module>
import * as T from './three.module.min.js';import {model} from './dome.js';
const gl=new T.WebGLRenderer({canvas:c,preserveDrawingBuffer:true});gl.toneMapping=T.ACESFilmicToneMapping;gl.setScissorTest(true);const s=new T.Scene();s.background=new T.Color('#667');s.add(new T.HemisphereLight('#fff','#666',2.5));const d=new T.DirectionalLight('#fff',3);d.position.set(3,4,5);s.add(d);
const [g,m]=await model('%s');m.side=T.DoubleSide;s.add(new T.Mesh(g,m),new T.AxesHelper(1.2));const k=new T.PerspectiveCamera(30,1,.1,20);
[[0,.6,4],[4,.6,0],[-4,.6,0],[0,.6,-4],[3,2,3],[-3,2,-3]].forEach((p,i)=>{const x=i%%3*400,y=(i/3|0)*400;gl.setViewport(x,y,400,400);gl.setScissor(x,y,400,400);k.position.set(...p);k.lookAt(0,0,0);gl.render(s,k)});window.ok=1</script>'''
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n in sys.argv[1:]:
        p=b.new_page(viewport={'width':1200,'height':800});p.on('pageerror',lambda e:print('ERR',e));p.route('**/ct.html',lambda r:r.fulfill(body=H%n,content_type='text/html'));p.goto(f'http://127.0.0.1:{S.s.server_port}/ct.html');p.wait_for_function('window.ok',timeout=60000);p.screenshot(path=f'/tmp/tw/m/{n}.png');p.close()
