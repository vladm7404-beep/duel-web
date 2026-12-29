# лёгкая копия: форма от сваренной сетки, развёртка переносится по кускам с подробной
import sys,subprocess,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
d=sys.argv[1];subprocess.run(['/root/work/np/weld',sys.argv[2]],cwd=d,check=True)
r=lambda f,t,k:np.fromfile(d+'/'+f,t).reshape(-1,k);HP,HN,HU,HI=r('pos.bin','f4',3),r('nrm.bin','f4',3),r('uv.bin','f4',2),r('idx.bin','u4',3).astype(np.int64);P,I=r('w_pos.bin','f4',3),r('w_idx.bin','u4',3).astype(np.int64)
nv=len(HP);key=np.unique(np.round(np.c_[HP*20000,HU*8192]).astype(np.int64),axis=0,return_inverse=True)[1].ravel();K=key[HI];n=key.max()+1;_,cc=connected_components(coo_matrix((np.ones(len(K)*2),(np.r_[K[:,0],K[:,1]],np.r_[K[:,1],K[:,2]])),(n,n)),directed=False);ch=cc[key];print('кусков развёртки',cc.max()+1)
T=cKDTree(HP);A=P[I];fn=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);fn/=np.maximum(1e-9,np.linalg.norm(fn,axis=1,keepdims=True));ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1)
B=[(1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)];votes=[]
for b in B:
    x=np.einsum('k,nkc->nc',np.array(b),A);dd,j=T.query(x,k=12,workers=-1);sc=dd+.03*(1-np.einsum('nkc,nc->nk',HN[j],fn)).clip(0,2);votes.append(ch[np.take_along_axis(j,sc.argmin(1)[:,None],1)[:,0]])
V=np.stack(votes,1);best=np.array([np.bincount(np.unique(v,return_inverse=True)[1]).argmax() for v in V]);cf=np.array([np.unique(v)[b] for v,b in zip(V,best)])
o=np.argsort(ch,kind='stable');st=np.searchsorted(ch[o],np.arange(ch.max()+2));C=A.reshape(-1,3);cq=np.repeat(cf,3);uv=np.zeros((len(C),2));nn=np.zeros((len(C),3))
for c in np.unique(cf):
    ids=o[st[c]:st[c+1]];q=np.where(cq==c)[0];_,j=cKDTree(HP[ids]).query(C[q]);uv[q]=HU[ids[j]];nn[q]=HN[ids[j]]
_,j=T.query(C);same=np.einsum('nc,nc->n',nn,np.repeat(fn,3,0))<0;nn[same]=np.repeat(fn,3,0)[same]
al,inv=np.unique(np.round(np.c_[C*20000,uv*8192]).astype(np.int64),axis=0,return_index=True,return_inverse=True)[1:];inv=inv.ravel();ok=ar>1e-9;I2=inv.reshape(-1,3)[ok]
C[al].astype('f4').tofile(d+'/pos_o.bin');nn[al].astype('f4').tofile(d+'/nrm_o.bin');uv[al].astype('f4').tofile(d+'/uv_o.bin');I2.astype('u4').tofile(d+'/idx_o.bin');print('граней',len(I2),'точек',len(al))
