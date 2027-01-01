# GLB -> папка для pack.py: python3 unglb.py файл.glb Имя
import sys,struct,json,os,numpy as np
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);o0=28+n;D='/root/work/cc0/'+sys.argv[2]+'/';os.makedirs(D,exist_ok=True)
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];assert not v.get('byteStride') or v['byteStride']==k*np.dtype(t).itemsize;return np.frombuffer(d,t,a['count']*k,o0+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
p=g['meshes'][0]['primitives'][0];A=p['attributes'];P=acc(A['POSITION']);P.astype('<f4').tofile(D+'pos.bin');acc(A['TEXCOORD_0']).astype('<f4').tofile(D+'uv.bin');acc(p['indices']).astype('<u4').tofile(D+'idx.bin')
m=g['materials'][p.get('material',0)];im=lambda t:(lambda v:d[o0+v.get('byteOffset',0):][:v['byteLength']])(g['bufferViews'][g['images'][g['textures'][t['index']]['source']]['bufferView']])
b=m['pbrMetallicRoughness'];open(D+'c.img','wb').write(im(b['baseColorTexture']))
if 'metallicRoughnessTexture' in b:open(D+'m.img','wb').write(im(b['metallicRoughnessTexture']))
if 'normalTexture' in m:open(D+'n.img','wb').write(im(m['normalTexture']))
print(P.min(0),P.max(0),acc(p['indices']).size//3)
