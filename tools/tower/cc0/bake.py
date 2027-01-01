# тяжёлая модель -> лёгкая с новой развёрткой, цвет и рельеф перенесены с оригинала
import numpy as np,subprocess,os
from numba import njit
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
def light(P,I,tri,T='/tmp/pk'):
    w=np.unique((P*20000).round().astype(np.int64)@np.array([1,1<<20,1<<40]),return_index=True,return_inverse=True);p=P[w[1]].astype('<f4');J=w[2].reshape(-1)[I].astype('<u4');J=J[(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2])]
    p.tofile(T+'/wp.bin');J.tofile(T+'/wi.bin');print(subprocess.run(['/root/work/glb/dec2',str(tri)],cwd=T,capture_output=True,text=True).stdout.strip());O=np.fromfile(T+'/wo.bin','<u4').reshape(-1,3);u,i=np.unique(O,return_inverse=True);p=p[u];i=i.reshape(-1,3)
    n=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);k=np.linalg.norm(n,axis=1)>1e-12;return p,i[k]
@njit
def grow(FN,adj,cosT):
    n=len(FN);c=np.full(n,-1);q=np.empty(n,np.int64);k=0
    for s in range(n):
        if c[s]>=0:continue
        c[s]=k;q[0]=s;a=0;b=1;m=FN[s].copy()
        while a<b:
            t=q[a];a+=1
            for e in range(3):
                o=adj[t,e]
                if o>=0 and c[o]<0 and FN[o]@m>cosT:c[o]=k;q[b]=o;b+=1
        k+=1
    return c
@njit
def raster(UV,S,ti,bc):
    for t in range(len(UV)):
        a,b,c=UV[t,0],UV[t,1],UV[t,2];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9:continue
        x0=max(0,int(min(a[0],b[0],c[0])-1));x1=min(S-1,int(max(a[0],b[0],c[0])+1));y0=max(0,int(min(a[1],b[1],c[1])-1));y1=min(S-1,int(max(a[1],b[1],c[1])+1))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5;py=y+.5;v=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/d;u=1-v-w;m=min(u,v,w)
                if m>-.02 or (m>-.35 and ti[y,x]<0):ti[y,x]=t;bc[y,x,0]=u;bc[y,x,1]=v;bc[y,x,2]=w
def bake(P,U,N,I,img,tri,S,dense=0):
    p,i=light(P,I,tri);fn=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);ar=np.linalg.norm(fn,axis=1);fn/=ar[:,None];vn=np.zeros((len(p),3))
    for k in range(3):np.add.at(vn,i[:,k],fn*ar[:,None])
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
    E={};adj=np.full((len(i),3),-1)
    for t,f in enumerate(i):
        for e in range(3):
            a,b=int(f[e]),int(f[(e+1)%3]);k=(a,b) if a<b else (b,a)
            if k in E:
                o,oe=E.pop(k);adj[t,e]=o;adj[o,oe]=t
            else:E[k]=(t,e)
    c=grow(fn,adj,.55);K=c.max()+1;m=np.zeros((K,3));np.add.at(m,c,fn*ar[:,None]);m/=np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9)
    up=np.where(np.abs(m[:,1:2])<.9,[[0,1,0]],[[1,0,0]]);X=np.cross(up,m);X/=np.linalg.norm(X,axis=1,keepdims=True);Y=np.cross(m,X);q=p[i];uv=np.stack([(q*X[c][:,None]).sum(2),(q*Y[c][:,None]).sum(2)],2)
    lo=np.full((K,2),9e9);hi=-lo
    for k in range(3):np.minimum.at(lo,c,uv[:,k]);np.maximum.at(hi,c,uv[:,k])
    z=hi-lo;s=np.sqrt(S*S*.8/z.prod(1).sum());pad=2
    while 1:
        w=z*s+pad*2;rot=w[:,1]>w[:,0]*1.0;W=np.where(rot,w[:,0],w[:,1]);L=np.where(rot,w[:,1],w[:,0]);o=np.argsort(-W);pos=np.zeros((K,2));x=y=h=0;ok=1
        for k in o:
            if x+L[k]>S:x=0;y+=h;h=0
            if L[k]>S or y+W[k]>S:ok=0;break
            pos[k]=x,y;x+=L[k];h=max(h,W[k])
        if ok:break
        s*=.96
    r=(uv-lo[c][:,None])*s+pad;r=np.where(rot[c][:,None,None],r[...,::-1],r);r+=pos[c][:,None];ti=np.full((S,S),-1);bc=np.zeros((S,S,3));raster(r,S,ti,bc)
    M=ti>=0;t=ti[M];b=bc[M];at=np.einsum('ij,ijk->ik',b,p[i[t]]);nn=np.einsum('ij,ijk->ik',b,vn[i[t]]);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    g=np.asarray(img).astype('f4');H,Wd=g.shape[:2];tx=.6/s
    if dense:
        fa=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1);cs=np.cumsum(fa);rg=np.random.default_rng(5);n_=int(min(16e6,max(4e6,len(at)*3.2)));kk=np.searchsorted(cs,rg.random(n_)*cs[-1]).clip(0,len(I)-1);ab=rg.random((n_,2)).astype('f4');fl=ab.sum(1)>1;ab[fl]=1-ab[fl];b3=np.c_[1-ab.sum(1),ab]
        mix=lambda X:np.einsum('ij,ijk->ik',b3,X[I[kk]]).astype('f4');P,U,N=mix(P),mix(U),mix(N)
    KD=cKDTree(P,balanced_tree=False,compact_nodes=False);at=at.astype('f4');D,j=KD.query(at,k=8 if dense else 14,workers=-1)
    ww=np.exp(-(np.maximum(D-D[:,:1],0)/tx)**2)*np.where((N[j]*nn[:,None]).sum(2)<.1,1e-4,1);ww=(ww/ww.sum(1,keepdims=True)).astype('f4');cu=(U[j]%1.00001);C=(g[np.minimum((cu[...,1]*H).astype(int),H-1),np.minimum((cu[...,0]*Wd).astype(int),Wd-1)]*ww[...,None]).sum(1);HN=(N[j]*ww[...,None]).sum(1)
    # касательные по развёртке: как их считает three по производным
    d1=r[:,1]-r[:,0];d2=r[:,2]-r[:,0];e1=q[:,1]-q[:,0];e2=q[:,2]-q[:,0];dt=(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]);dt=np.where(np.abs(dt)<1e-9,1e-9,dt)[:,None];TT=(e1*d2[:,1:]-e2*d1[:,1:])/dt;BB=(e2*d1[:,:1]-e1*d2[:,:1])/dt
    f=lambda a:a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-9);hn=f(HN);bad=(hn*nn).sum(1)<.15;hn=np.where(bad[:,None],nn,hn);v=np.stack([(hn*f(TT)[t]).sum(1),(hn*f(BB)[t]).sum(1),(hn*nn).sum(1)],1);v=f(np.c_[v[:,:2],np.maximum(v[:,2],.2)])
    A=np.zeros((S,S,3),'u1');A[M]=C.clip(0,255).astype('u1');Q=np.zeros((S,S,3),'u1')+np.array([128,128,255],'u1');Q[M]=np.clip(v*127.5+127.5,0,255).astype('u1');ix=distance_transform_edt(~M,return_distances=False,return_indices=True);A=A[ix[0],ix[1]];Q=Q[ix[0],ix[1]]
    # вершины: своя на каждый кусок развёртки
    key=np.stack([np.repeat(c,3),i.reshape(-1)],1);u,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);print('кусков развёртки',K,'масштаб',round(s),'занято',round(float(M.mean()),2));return p[u[:,1]],vn[u[:,1]],(r.reshape(-1,2)/S)[fi],inv.reshape(-1,3),A,Q
