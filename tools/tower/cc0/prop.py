# Модель из галереи -> украшение башни: python3 prop.py папка имя граней [картинка] [glow]
# glow: светящиеся места (красное и оранжевое) уходят в серую маску имя_e.jpg, чтобы красить их под этаж
import sys,os,subprocess,base64,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src,name,tri=sys.argv[1],sys.argv[2],int(sys.argv[3]);size=int(sys.argv[4]) if len(sys.argv)>4 else 1024;glow='glow' in sys.argv;d='/root/work/cc0/'+src;O='/home/claude/bashnya/'
P=np.fromfile(d+'/pos.bin','<f4').reshape(-1,3);I=np.fromfile(d+'/idx.bin','<u4').reshape(-1,3)
_,w=np.unique((P*30000).round().astype(np.int64),axis=0,return_inverse=True);w=w.reshape(-1);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((w.max()+1,3))
for k in range(3):
    for a in range(3):N[:,a]+=np.bincount(w[I[:,k]],f[:,a],len(N))
N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);N[w].astype('<f4').tofile(d+'/nrm.bin')
print(subprocess.run(['/root/work/glb/dec',str(tri)],cwd=d,capture_output=True,text=True).stdout.strip())
r=lambda n,t,k:np.fromfile(f'{d}/{n}_o.bin',t).reshape(-1,k);p,n,u,i=r('pos','<f4',3),r('nrm','<f4',3),r('uv','<f4',2),r('idx','<u4',3)
V=len(p);assert abs(p).max()<=1,abs(p).max();q=lambda a,m:np.clip(a*m,-m,m)
b=((p+1)/2*65535).round().astype('<u2').tobytes()+(np.clip(u,0,1)*65535).round().astype('<u2').tobytes()+(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)*127).round().astype('i1').tobytes()+bytes(V*4)+bytes([255,0,0,0])*V+i.astype('<u2' if V<65536 else '<u4').tobytes()
open(O+name+'.js','w').write(f'// {src}: модель из общей галереи Meshy, CC0.\nexport const V = {V}, F = {len(i)}, BONES = [];\nexport const DATA = "{base64.b64encode(b).decode()}";\n');print(name,'вершин',V,'граней',len(i),'кб',os.path.getsize(O+name+'.js')//1024)
c=Image.open(d+'/c.img').convert('RGB').resize((size,size),Image.LANCZOS)
if glow:
    a=np.asarray(c).astype(float);R,G,B=a.transpose(2,0,1);m=np.clip((R-np.maximum(G*.9,B)-38)/70,0,1)*np.clip((R-70)/70,0,1);l=a.mean(2);g=np.stack([l*.55,l*.55,l*.58],2);a=a*(1-m[...,None])+g*m[...,None];c=Image.fromarray(a.astype('u1'));Image.fromarray((m*255).astype('u1')).resize((size//2,size//2),Image.LANCZOS).save(O+name+'_e.jpg',quality=86);print('светится',round(float((m>.3).mean()),3))
c.save(O+name+'_c.jpg',quality=88);c.resize((size//2,)*2,Image.LANCZOS).save(O+'s/'+name+'_c.jpg',quality=86)
for k,z in(('n',size),('m',size//2)):
    if os.path.exists(f'{d}/{k}.img'):
        t=Image.open(f'{d}/{k}.img').convert('RGB');t.resize((z,z),Image.LANCZOS).save(f'{O}{name}_{k}.jpg',quality=86);t.resize((z//2,z//2),Image.LANCZOS).save(f'{O}s/{name}_{k}.jpg',quality=84)
if glow:Image.open(O+name+'_e.jpg').resize((size//4,)*2).save(O+'s/'+name+'_e.jpg',quality=84)
