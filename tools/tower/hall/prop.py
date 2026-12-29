# Предмет из Meshy (GLB) в игру: prop.py файл.glb имя граней [размер_цвета] -> /home/claude/bashnya/имя.js + имя_c/n/m.jpg
import sys,struct,json,io,os,subprocess,base64,numpy as np;from PIL import Image
src,name,tri=sys.argv[1],sys.argv[2],sys.argv[3];S=int(sys.argv[4]) if len(sys.argv)>4 else 2048;d='/root/work/hall/'+name;os.makedirs(d,exist_ok=True)
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o0=28+n
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];s=o0+v.get('byteOffset',0)+a.get('byteOffset',0);assert not v.get('byteStride') or v['byteStride']==k*np.dtype(t).itemsize
    return np.frombuffer(b,t,a['count']*k,s).reshape(-1,k)
p=j['meshes'][0]['primitives'][0];A=p['attributes'];P=acc(A['POSITION']);lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;k=(hi-lo).max()/1.9;P=(P-c)/k
N=acc(A['NORMAL']);U=acc(A['TEXCOORD_0']);I=acc(p['indices']).reshape(-1,3);print('исходно граней',len(I),'размер',((hi-lo)/k).round(3))
P.astype('f4').tofile(d+'/pos.bin');N.astype('f4').tofile(d+'/nrm.bin');U.astype('f4').tofile(d+'/uv.bin');I.astype('u4').tofile(d+'/idx.bin')
def img(t):
    v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']];s=o0+v.get('byteOffset',0);return Image.open(io.BytesIO(b[s:s+v['byteLength']])).convert('RGB')
m=j['materials'][p['material']];T={'c':img(m['pbrMetallicRoughness']['baseColorTexture']),'m':img(m['pbrMetallicRoughness']['metallicRoughnessTexture']),'n':img(m['normalTexture'])}
for q,t in T.items():
    for f in (q+'_raw.png',):
        if os.path.exists(f'{d}/{f}'):os.remove(f'{d}/{f}')
    t.save(f'{d}/{q}_full.png',compress_level=1);print(q,t.size)
NP='/root/work/np/';w=[subprocess.Popen([sys.executable,NP+'gut.py',name],cwd='/root/work/hall'),subprocess.Popen([sys.executable,NP+'light.py',d,tri])]
assert all(x.wait()==0 for x in w)
r=lambda f,t,k:np.fromfile(d+'/'+f,t).reshape(-1,k);P,N,U,I=r('pos_o.bin','f4',3),r('nrm_o.bin','f4',3),r('uv_o.bin','f4',2),r('idx_o.bin','u4',3);U=U-np.floor(U.min(0));N=N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
z=np.zeros((len(P),4),'u1');q=lambda a,l,h:np.round((a-l)/(h-l)*65535).clip(0,65535).astype('<u2');by=b''.join([q(P,-1,1).tobytes(),q(U,0,1).tobytes(),np.round(N*127).astype('i1').tobytes(),z.tobytes(),z.tobytes(),I.astype('<u2' if len(P)<65536 else '<u4').tobytes()])
O='/home/claude/bashnya/';open(O+name+'.js','w').write('// %s\nexport const V = %d, F = %d, BONES = [];\nexport const DATA = "%s";\n'%(name,len(P),len(I),base64.b64encode(by).decode()))
for k,s in (('c',S),('m',S//2),('n',S)):Image.open(f'{d}/{k}_full.png').convert('RGB').resize((s,s),Image.LANCZOS).save(f'{O}{name}_{k}.jpg',quality=80)
print(name,'точек',len(P),'граней',len(I),'лежит',P.min(0),P.max(0),[os.path.getsize(f'{O}{name}{e}')//1024 for e in('.js','_c.jpg','_m.jpg','_n.jpg')])
