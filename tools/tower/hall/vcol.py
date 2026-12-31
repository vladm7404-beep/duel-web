# Мелкий предмет из Meshy без текстуры: цвет запечён в вершины. vcol.py файл.glb имя граней -> bashnya/имя.js (V,F,DATA: позиции u16, нормали i8, цвет u8, индексы u16)
import sys,struct,json,io,base64,subprocess,numpy as np;from PIL import Image;from scipy.spatial import cKDTree
src,name,tri=sys.argv[1:4];b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o0=28+n
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];return np.frombuffer(b,t,a['count']*k,o0+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
p=j['meshes'][0]['primitives'][0];A=p['attributes'];P=acc(A['POSITION']);lo,hi=P.min(0),P.max(0);P=(P-(lo+hi)/2)/((hi-lo).max()/1.9);N=acc(A['NORMAL']);U=acc(A['TEXCOORD_0']);I=acc(p['indices']).reshape(-1,3)
m=j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture'];v=j['bufferViews'][j['images'][j['textures'][m['index']]['source']]['bufferView']];s=o0+v.get('byteOffset',0);T=np.asarray(Image.open(io.BytesIO(b[s:s+v['byteLength']])).convert('RGB').resize((1024,1024),Image.BOX));C=T[((U[:,1]%1)*1023).astype(int),((U[:,0]%1)*1023).astype(int)].astype('f4')
G=110;q=np.round(P*G).astype('i8');key=(q[:,0]+400)*1000000+(q[:,1]+400)*1000+q[:,2]+400;_,inv,cnt=np.unique(key,return_inverse=True,return_counts=True);K=len(cnt)
W=np.stack([np.bincount(inv,P[:,k],K)/cnt for k in range(3)],1);t=inv[I];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];_,ix=np.unique(np.sort(t,1),axis=0,return_index=True);t=t[ix]
with open('/tmp/in.bin','wb') as f:f.write(np.array([K,len(t)],'<i4').tobytes()+W.astype('<f4').tobytes()+np.zeros((K,2),'<f4').tobytes()+np.zeros(K,'<i4').tobytes()+t.astype('<i4').tobytes())
print(K,len(t),subprocess.run(['/root/work/lod/simp','/tmp/in.bin','/tmp/out.bin',tri],capture_output=True,text=True).stderr)
r=open('/tmp/out.bin','rb').read();k=int(np.frombuffer(r,'<i4',1)[0]);t=np.frombuffer(r,'<i4',k*3,4).reshape(-1,3);u,t=np.unique(t,return_inverse=True);t=t.reshape(-1,3);W=W[u]
_,near=cKDTree(P).query(W,k=24);c=C[near].mean(1);nn=N[near].mean(1);nn/=np.maximum(1e-6,np.linalg.norm(nn,axis=1,keepdims=True))
by=np.round((W+1)/2*65535).clip(0,65535).astype('<u2').tobytes()+np.round(nn*127).astype('i1').tobytes()+c.round().astype('u1').tobytes()+t.astype('<u2').tobytes()
open(f'/home/claude/bashnya/{name}.js','w').write('// %s\nexport const V = %d, F = %d;\nexport const DATA = "%s";\n'%(name,len(W),k,base64.b64encode(by).decode()));print(name,len(W),k,W.min(0).round(2),W.max(0).round(2))
