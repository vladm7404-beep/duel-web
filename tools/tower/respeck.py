# Чинит грани, которые после облегчения цепляют чужой кусок развёртки
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy.spatial import cKDTree
d='/root/work/'+sys.argv[1]+'/';deep=int(sys.argv[2]) if len(sys.argv)>2 else 3
r=lambda f,t,k:np.fromfile(d+f,t).reshape(-1,k)
HP,HU=r('pos.bin','f4',3),r('uv.bin','f4',2);P,N,U,I=r('pos_o.bin','f4',3),r('nrm_o.bin','f4',3),r('uv_o.bin','f4',2),r('idx_o.bin','u4',3).astype(np.int64)
im=np.asarray(Image.open(d+'c_full.png').convert('RGB').filter(ImageFilter.GaussianBlur(2))).astype(float);S=im.shape[0]
tex=lambda u:im[((u[...,1]%1)*(S-1)).astype(int),((u[...,0]%1)*(S-1)).astype(int)]
T=cKDTree(HP);HC=tex(HU);n0=len(I)
B=np.array([[a,b,8-a-b] for a in range(9) for b in range(9-a)])/8.;B=B*.94+.02
def bad(PT,UT):
    x=np.einsum('sk,nkc->nsc',B,PT);u=np.einsum('sk,nkc->nsc',B,UT);_,j=T.query(x.reshape(-1,3),k=6,workers=-1);c=HC[j].reshape(*x.shape[:2],6,3);return (np.abs(tex(u)[:,:,None]-c).max(-1).min(-1)>42).mean(1)
PT,NT,UT=P[I],N[I],U[I];good=[]
for lv in range(deep+1):
    b=bad(PT,UT)>(.0 if lv<deep else .15);print('уровень',lv,'плохих',b.sum(),'из',len(PT))
    if lv==0:keep=I[~b]
    else:good.append((PT[~b],NT[~b],UT[~b]))
    PT,NT,UT=PT[b],NT[b],UT[b]
    if not len(PT):break
    if lv<deep:
        def sp(X):m=(X+np.roll(X,-1,1))/2;return np.concatenate([np.stack(q,1) for q in((X[:,0],m[:,0],m[:,2]),(m[:,0],X[:,1],m[:,1]),(m[:,2],m[:,1],X[:,2]),(m[:,0],m[:,1],m[:,2]))])
        PT,NT,UT=sp(PT),sp(NT),sp(UT)
if len(PT):
    _,j=T.query(PT.mean(1));UT=np.repeat(HU[j][:,None],3,1);good.append((PT,NT,UT))
if good:
    a,b,c=[np.concatenate([g[i] for g in good]).reshape(-1,3 if i<2 else 2) for i in range(3)];al,inv=np.unique(np.round(np.c_[a,c],5),axis=0,return_index=True,return_inverse=True)[1:];inv=inv.ravel();P,N,U=np.r_[P,a[al]],np.r_[N,b[al]],np.r_[U,c[al]];I=np.r_[keep,inv.reshape(-1,3)+len(P)-len(al)]
use=np.unique(I);m=np.zeros(len(P),int);m[use]=np.arange(len(use));P,N,U,I=P[use],N[use],U[use],m[I]
N=N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
P.astype('f4').tofile(d+'pos_o.bin');N.astype('f4').tofile(d+'nrm_o.bin');U.astype('f4').tofile(d+'uv_o.bin');I.astype('u4').tofile(d+'idx_o.bin');print('граней',n0,'->',len(I),'точек',len(P))
