import numpy as np,base64,json
from PIL import Image
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components
import os
R_=float(os.environ.get('RAT','1'));TEX=json.loads(os.environ.get('TEX','null'))
class Mod:
    def __init__(s,d):
        s.d=d;r=lambda n,t,k:np.fromfile(f'{d}/{n}_o.bin',t).reshape(-1,k)
        s.P,s.N,s.U,s.I=r('pos','f4',3),r('nrm','f4',3),r('uv','f4',2),r('idx','u4',3).astype(np.int64)
        im=np.asarray(Image.open(d+'/c_full.png').resize((1024,1024),Image.BOX)).astype(float);U=s.U-np.floor(s.U);s.c=im[(U[:,1]*1023).astype(int),(U[:,0]*1023).astype(int)]
        _,w=np.unique(np.round(s.P*4000).astype(int),axis=0,return_inverse=True);s.wl=w.ravel();s.n=s.wl.max()+1
    def edges(s):e=s.wl[np.concatenate([s.I[:,[0,1]],s.I[:,[1,2]],s.I[:,[2,0]]])];return e
    def comps(s):
        e=s.edges();_,cc=connected_components(coo_matrix((np.ones(len(e)),e.T),(s.n,s.n)),directed=False);return cc[s.wl]
    def islands(s,L,nb,lim=40,it=6):
        if R_>1:lim=lim*R_;it=it*2
        l=np.zeros(s.n,int);l[s.wl]=L;E=s.edges()
        for _ in range(it):
            sm=l[E[:,0]]==l[E[:,1]];_,cc=connected_components(coo_matrix((np.ones(sm.sum()),E[sm].T),(s.n,s.n)),directed=False);small=np.bincount(cc)[cc]<lim;V=np.zeros((s.n,nb))
            for a,b in((0,1),(1,0)):np.add.at(V,(E[:,a],l[E[:,b]]),np.where(small[E[:,b]],.01,1))
            V[np.arange(s.n),l]=0;ch=small&(V.max(1)>.5);l[ch]=V.argmax(1)[ch]
        return l[s.wl]
    def cut(s,L,bad):
        T=L[s.I];dr=bad[T[:,0],T[:,1]]|bad[T[:,1],T[:,2]]|bad[T[:,2],T[:,0]];print('разрезано',dr.sum());s.I=s.I[~dr]
    def smooth(s,W,k,f=.65):
        k=round(k*R_)
        e=s.edges();A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(s.n,s.n)).tocsr();A.data[:]=1;A=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
        X=np.zeros((s.n,W.shape[1]));np.add.at(X,s.wl,W);X/=X.sum(1,keepdims=True)
        for _ in range(k):X=(1-f)*X+f*(A@X)
        return X[s.wl]
    def save(s,name,B,W,note,green):
        use=np.unique(s.I);m=np.full(len(s.P),-1);m[use]=np.arange(len(use));I=m[s.I];P,N,U,W=s.P[use],s.N[use],s.U[use],W[use]
        if W.shape[1]<4:W=np.pad(W,((0,0),(0,4-W.shape[1])))
        o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);o=np.where(w>0,o,0);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
        q=lambda a,lo,hi:np.round((a-lo)/(hi-lo)*65535).clip(0,65535).astype('<u2');U=U-np.floor(U.min(0));assert U.max()<=1.001,U.max();N=N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
        b=b''.join([q(P,-1,1).tobytes(),q(U,0,1).tobytes(),np.round(N*127).astype('i1').tobytes(),o.astype('u1').tobytes(),w8.astype('u1').tobytes(),I.astype('<u2' if len(P)<65536 else '<u4').tobytes()]);O='/home/claude/bashnya/'
        open(O+name+'.js','w').write('// %s\nexport const V = %d, F = %d, BONES = %s;\nexport const DATA = "%s";\n'%(note,len(P),len(I),json.dumps(B),base64.b64encode(b).decode()));print(name,'v',len(P),'tri',len(I),'байт',len(b))
        im=Image.open(s.d+'/c_full.png').resize((1024,1024),Image.LANCZOS)
        z=getattr(s,'big',None) or TEX or {'c':1024,'m':512,'n':512}
        for k in'cmn':Image.open(f'{s.d}/{k}_full.png').convert('RGB').resize((z[k],z[k]),Image.LANCZOS).save(f'{O}{name}_{k}.jpg',quality=90 if s.__dict__.get('big') else 86,subsampling=0 if s.__dict__.get('big') else 2)
        a=np.asarray(im.resize((512,512),Image.BOX)).astype(int);g=green(a[...,0],a[...,1],a[...,2]);print('светится',g.mean());Image.fromarray((a*g[...,None]).astype('u1')).save(f'{O}{name}_e.jpg',quality=80)
def seg(P,a,b):a,b=np.array(a),np.array(b);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[:,None]*d,axis=1)

