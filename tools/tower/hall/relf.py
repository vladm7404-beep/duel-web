# Рельеф, снятый с картинки под углом (Stone_Wall_Figures_Re.glb): выпрямляет лицевую сторону в ровную стену. relf.py файл имя
import sys,struct,json,io,os,base64,numpy as np;from PIL import Image,ImageFilter
from scipy.interpolate import griddata
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc
b=open(sys.argv[1],'rb').read();name=sys.argv[2];n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
def acc(i,t,k):a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];s=o+v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(b,t,a['count']*k,s).reshape(-1,k)
P=acc(0,'<f4',3);v=j['bufferViews'][5];s=o+v.get('byteOffset',0);im=Image.open(io.BytesIO(b[s:s+v['byteLength']])).convert('RGB');W,H=im.size
# высота по пикселям картинки
f=P[:,2]>-.0009;x=((P[f,0]+.03)/.06*W).round().clip(0,W-1).astype(int);y=((.0225-P[f,1])/.045*H).round().clip(0,H-1).astype(int);Z=np.full((H,W),np.nan);Z[y,x]=P[f,2]
m=np.isnan(Z);w=(~m).astype(float);Z0=np.where(m,0,Z);Z=np.where(m,gf(Z0,2)/np.maximum(gf(w,2),1e-6),Z)
q=np.array([[201,113],[685,56],[687,622],[201,562]])*1.28 # углы лицевой стороны
U,Vv=1152,1152;A=[];B=[]
for (X,Y),(u,t) in zip(q,((0,0),(U,0),(U,Vv),(0,Vv))):A+=[[u,t,1,0,0,0,-X*u,-X*t],[0,0,0,u,t,1,-Y*u,-Y*t]];B+=[X,Y]
h=np.linalg.solve(np.array(A,float),np.array(B,float));g=np.mgrid[0:Vv,0:U].astype(float);t,u=g;D=h[6]*u+h[7]*t+1;sx,sy=(h[0]*u+h[1]*t+h[2])/D,(h[3]*u+h[4]*t+h[5])/D
C=np.stack([mc(np.asarray(im,float)[...,k],[sy,sx],order=1) for k in range(3)],2);R=mc(Z,[sy,sx],order=1)
R=R-gf(R,160);R=(R-np.percentile(R,3))/(np.percentile(R,99.5)-np.percentile(R,3));R=R.clip(-.3,1.15);print('высота',R.min(),R.max())
# края стены чуть утоплены, чтобы соседние стыковались
L=C.mean(2);d=gf(R,1.2)*60+ (gf(L,1)-gf(L,14))*.10;gy,gx=np.gradient(d);N=np.stack([-gx,gy,np.ones_like(d)],2);N/=np.linalg.norm(N,axis=2,keepdims=True)
O='/home/claude/bashnya/';Image.fromarray(C.clip(0,255).astype('u1')).save(O+name+'_c.jpg',quality=82);Image.fromarray(((N*.5+.5)*255).astype('u1')).save(O+name+'_n.jpg',quality=82)
K=84;Rs=gf(R,3);ix=np.linspace(0,U-1,K+1);uu,vv=np.meshgrid(ix,ix);z=mc(Rs,[vv,uu],order=1);hh=.837;P=np.stack([uu/(U-1)*1.9-.95,hh-vv/(Vv-1)*2*hh,z*.16],2).reshape(-1,3)
dz=z.reshape(K+1,K+1)*.16;a,b1=np.gradient(dz,2*hh/K,1.9/K);Nn=np.stack([-b1,a,np.ones_like(dz)],2).reshape(-1,3);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True);UV=np.stack([uu/(U-1),vv/(Vv-1)],2).reshape(-1,2)
i=np.arange((K+1)**2).reshape(K+1,K+1);I=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[:-1,1:]],2).reshape(-1,3),np.stack([i[:-1,1:],i[1:,:-1],i[1:,1:]],2).reshape(-1,3)])
zz=np.zeros((len(P),4),'u1');e=lambda a,l,h:np.round((a-l)/(h-l)*65535).clip(0,65535).astype('<u2');by=b''.join([e(P,-1,1).tobytes(),e(UV,0,1).tobytes(),np.round(Nn*127).astype('i1').tobytes(),zz.tobytes(),zz.tobytes(),I.astype('<u2').tobytes()])
open(O+name+'.js','w').write('// %s\nexport const V = %d, F = %d, BONES = [];\nexport const DATA = "%s";\n'%(name,len(P),len(I),base64.b64encode(by).decode()));print(name,len(P),len(I))
