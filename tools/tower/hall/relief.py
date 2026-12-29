# Рельефная панель Meshy в бесшовную текстуру: relief.py файл.glb имя сила [картинка_покрупнее]
import sys,struct,json,io,numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter
f,name,K=sys.argv[1],sys.argv[2],float(sys.argv[3]);N=2048;b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o0=28+n
def acc(i,t,k):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(b,t,a['count']*k,o0+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
p=j['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION'],'<f4',3);I=acc(p['indices'],'<u4',1).ravel();P=P[np.unique(I)]
M=1024;x=((P[:,0]+.03)/.06*(M-1)).round().astype(int).clip(0,M-1);y=((.03-P[:,1])/.06*(M-1)).round().astype(int).clip(0,M-1);h=np.zeros((M,M));c=np.zeros((M,M));np.add.at(h,(y,x),P[:,2]);np.add.at(c,(y,x),1)
from scipy.ndimage import distance_transform_edt as edt
ix=edt(c==0,return_distances=False,return_indices=True);h=(h/np.maximum(c,1))[ix[0],ix[1]]
v=j['bufferViews'][j['images'][0]['bufferView']];s=o0+v.get('byteOffset',0);im=Image.open(sys.argv[4] if len(sys.argv)>4 else io.BytesIO(b[s:s+v['byteLength']])).convert('RGB')
C=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(float);h=np.asarray(Image.fromarray(h.astype('f4')).resize((N,N),Image.BICUBIC)).astype(float)/.06*N
def seam(a):
    d=max(abs(a[:,0]-a[:,-1]).mean(),abs(a[0]-a[-1]).mean());return round(float(d/ (abs(a[:,40]-a[:,41]).mean()+1e-9)),1)
print(name,'картинка',im.size,'шов цвет',seam(C),'шов высота',seam(h),'перепад',round(np.ptp(h)/N,3))
def tile(a,w=70):# узкая полоса у края плавно переходит в противоположный край
    for ax in(0,1):
        a=np.moveaxis(a,ax,0).copy();t=.5*(1-np.arange(w)/w)**2;t=t.reshape((-1,)+(1,)*(a.ndim-1));A=a[:w].copy();B=a[-w:][::-1].copy();a[:w]=A*(1-t)+B*t;a[-w:]=(B*(1-t)+A*t)[::-1];a=np.moveaxis(a,0,ax)
    return a
C=tile(C);h=tile(h);g=C.mean(2);d=gaussian_filter(g,5,mode='wrap');det=(g-d)*.05;H=gaussian_filter(h,1.2,mode='wrap')*K+det
gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2;gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2;n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
# сгладить крупные пятна, чтобы повтор не бросался в глаза, и поднять яркость
big=gaussian_filter(g,220,mode='wrap')[...,None];C=C/big*big.mean();C=C*(105/C.mean());O='/home/claude/bashnya/tx/'
Image.fromarray(C.clip(0,255).astype('u1')).save(O+name+'.jpg',quality=84);Image.fromarray(((n*.5+.5)*255).astype('u1')).save(O+name+'n.jpg',quality=84)
