# склеивает две монеты в одну: перед с глазом и ободок от первой, оборот с башней от второй
import numpy as np,os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
import glob
def L(n):
    d=glob.glob('/root/work/cc0/'+n)[0]+'/';return d,np.fromfile(d+'pos.bin','<f4').reshape(-1,3),np.fromfile(d+'uv.bin','<f4').reshape(-1,2),np.fromfile(d+'idx.bin','<u4').reshape(-1,3)
a,P,U,I=L('Fantasy_Eye*');b,Q,W,J=L('Tower_Coin_Side*')
for n,p in(('глаз',P),('башня',Q)):
    r=np.hypot(p[:,0],p[:,1]);print(n,'радиус по слоям',[(round(z,2),round(float(np.percentile(r[abs(p[:,2]-z)<.008],99)),3)) for z in(-.1,-.08,-.05,-.02,0,.02,.05,.08,.1) if (abs(p[:,2]-z)<.008).any()],'uv',p.shape,)
print(U.min(),U.max(),W.min(),W.max())
CUTE,CUTT=-.045,.035
def split(p,i,cut,name):
    c=p[i].mean(1);r=np.hypot(c[:,0],c[:,1]);n=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);n=n[:,2]/np.maximum(np.linalg.norm(n,axis=1),1e-12);up=(r<.84)&(n>.8);dn=(r<.84)&(n<-.8);print(name,'лицо z',np.percentile(c[up,2],[.5,5,50,95]).round(3),'изнанка',np.percentile(c[dn,2],[5,50,95,99.5]).round(3));return c,r
c,r=split(P,I,0,'глаз');I=I[np.where(r<.88,c[:,2]>0,c[:,2]>CUTE)];c,r=split(Q,J,0,'башня');J=J[np.where(r<.88,c[:,2]>-.012,c[:,2]>CUTT)]
# башня встаёт сзади: поворот вокруг вертикали
def rim(p,i,z):
    v=p[np.unique(i)];r=np.hypot(v[:,0],v[:,1]);k=abs(v[:,2]-z)<.012;return np.percentile(r[k],98)
k=rim(P,I,CUTE+.012)/rim(Q,J,CUTT+.012);print('подгон',k);Q=Q*[k,k,1];Q=np.stack([-Q[:,0],Q[:,1],-Q[:,2]],1);Q[:,2]+=(CUTT+CUTE)+.022
def cmp(p,u,i):
    q,i=np.unique(i,return_inverse=True);return p[q],u[q],i.reshape(-1,3)
P,U,I=cmp(P,U,I);Q,W,J=cmp(Q,W,J);U=U.clip(0,1)*[.5,1];W=W.clip(0,1)*[.5,1]+[.5,0]
o='/root/work/cc0/Tower_Coin/';os.makedirs(o,exist_ok=True);np.r_[P,Q].astype('<f4').tofile(o+'pos.bin');np.r_[U,W].astype('<f4').tofile(o+'uv.bin');np.r_[I,J+len(P)].astype('<u4').tofile(o+'idx.bin');print('граней',len(I),len(J))
for f,z in(('c',4096),('n',2048),('m',1024)):
    s=Image.new('RGB',(2*z,z));s.paste(Image.open(a+f+'.img').convert('RGB').resize((z,z),Image.LANCZOS),(0,0));t=Image.open(b+f+'.img').convert('RGB').resize((z,z),Image.LANCZOS)
    s.paste(t,(z,0));s.save(o+f+'.png');os.replace(o+f+'.png',o+f+'.img')
