# лист моделей: python3 view.py out.jpg файл.glb …  (спереди, сбоку, сверху)
import sys,json,struct,os,http.server,threading,functools,numpy as np
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
W='/root/work/cc0/';DT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def unpack(f,d):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=NC[a['type']];t=np.dtype(DT[a['componentType']]);s=v.get('byteStride',0)
        if s and s!=t.itemsize*c:return np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])])
        return np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION']);os.makedirs(d,exist_ok=True);P.astype('<f4').tofile(d+'/pos.bin');acc(p['attributes']['TEXCOORD_0']).astype('<f4').tofile(d+'/uv.bin');I=acc(p['indices']) if 'indices' in p else np.arange(len(P));I.astype('<u4').tofile(d+'/idx.bin')
    m=j['materials'][p.get('material',0)];q=m['pbrMetallicRoughness'];
    def img(t,name):
        if not t:return
        v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']];open(d+'/'+name,'wb').write(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
    img(q.get('baseColorTexture'),'c.img');img(m.get('normalTexture'),'n.img');img(q.get('metallicRoughnessTexture'),'m.img');return len(I.reshape(-1))//3,P.min(0),P.max(0)
H="""<body style="margin:0"><script type="module">import * as T from '/three.module.min.js';const D=location.search.slice(1),b=async(f,C)=>new C(await(await fetch('/'+D+'/'+f)).arrayBuffer());const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(await b('pos.bin',Float32Array),3));g.setAttribute('uv',new T.BufferAttribute(await b('uv.bin',Float32Array),2));g.setIndex(new T.BufferAttribute(await b('idx.bin',Uint32Array),1));g.computeVertexNormals();g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3()),z=g.boundingBox.getSize(new T.Vector3());const L=async(f,s)=>{try{const t=await new T.TextureLoader().loadAsync('/'+D+'/'+f);t.flipY=false;if(s)t.colorSpace=T.SRGBColorSpace;return t}catch{return null}};const mr=await L('m.img');const m=new T.MeshStandardMaterial({map:await L('c.img',1),normalMap:await L('n.img'),roughnessMap:mr,metalnessMap:null,side:2});const s=new T.Scene();s.background=new T.Color('#6d7078');s.add(new T.HemisphereLight('#fff','#556',2.4));const d=new T.DirectionalLight('#fff',2.6);d.position.set(1,2,3);s.add(d);const r=new T.WebGLRenderer({preserveDrawingBuffer:true});r.setSize(1200,420);document.body.append(r.domElement);r.autoClear=false;r.setScissorTest(true);const q=new T.Mesh(g,m);q.position.copy(c).negate();const G=new T.Group();G.add(q);s.add(G);const M=Math.max(z.x,z.y,z.z);const a=new T.PerspectiveCamera(30,400/420,M*.01,M*10);[[0,.3],[1.57,.3],[.6,1.3]].forEach(([w,h],i)=>{a.position.set(Math.sin(w)*Math.cos(h*.6)*M*2.2,Math.sin(h*.6)*M*2.2,Math.cos(w)*Math.cos(h*.6)*M*2.2);a.lookAt(0,0,0);r.setViewport(i*400,0,400,420);r.setScissor(i*400,0,400,420);r.render(s,a)});document.title='ok'</script>"""
open(W+'v.html','w').write(H)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda s,*a:None}),directory=W));threading.Thread(target=s.serve_forever,daemon=True).start()
ims=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for f in sys.argv[2:]:
        n=os.path.basename(f).split('Meshy_AI_')[-1].split('_2026')[0][:40];t,lo,hi=unpack(f,W+n);p=b.new_page(viewport={'width':1200,'height':420});p.goto(f'http://127.0.0.1:{s.server_port}/v.html?{n}');p.wait_for_function("document.title==='ok'",timeout=120000);p.screenshot(path=W+n+'/v.png');p.close();im=Image.open(W+n+'/v.png').convert('RGB');ImageDraw.Draw(im).text((8,6),f'{n}  {t} tris  {(hi-lo).round(2)}',fill='#fff');ims.append(im);print(n,t,[Image.open(W+n+'/'+x).size for x in('c.img','n.img','m.img') if os.path.exists(W+n+'/'+x)])
o=Image.new('RGB',(1200,420*len(ims)))
for i,m in enumerate(ims):o.paste(m,(0,420*i))
o.save(sys.argv[1])
