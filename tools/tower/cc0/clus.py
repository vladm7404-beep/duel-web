# разбивает набор на отдельные вещи и рисует лист с номерами: python3 clus.py имя [зазор]
import sys,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
def load(n):
    d='/root/work/cc0/'+n+'/';return np.fromfile(d+'pos.bin','<f4').reshape(-1,3),np.fromfile(d+'uv.bin','<f4').reshape(-1,2),np.fromfile(d+'idx.bin','<u4').reshape(-1,3)
def clusters(P,I,gap=.004,up=1):
    _,w=np.unique((P*20000).round().astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True);J=w[I];n=w.max()+1
    k,l=cc(coo_matrix((np.ones(len(J)*2,bool),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(n,n)),directed=False);t=l[J[:,0]]
    vt=np.zeros(len(P),int);vt[I.reshape(-1)]=np.repeat(t,3);lo=np.full((k,3),9.);hi=np.full((k,3),-9.);np.minimum.at(lo,vt,P);np.maximum.at(hi,vt,P)
    par=list(range(k))
    def f(a):
        while par[a]!=a:a=par[a]
        return a
    o=np.argsort(-np.bincount(t,minlength=k))[:600]
    for a in range(len(o)):
        for b in range(a):
            x,y=o[a],o[b]
            if np.all(lo[x]-gap<hi[y]) and np.all(lo[y]-gap<hi[x]):par[f(x)]=f(y)
    r=np.array([f(a) for a in range(k)]);u,i=np.unique(r,return_inverse=True);tc=i[t];c=np.bincount(tc);od=np.argsort(-c);rk=np.empty_like(od);rk[od]=range(len(od));return rk[tc]
if __name__=='__main__':
    n=sys.argv[1];P,U,I=load(n);t=clusters(P,I,float(sys.argv[2]) if len(sys.argv)>2 else .004);c=np.bincount(t)
    for q in range(min(len(c),24)):
        v=P[I[t==q].reshape(-1)];print(q,c[q],v.min(0).round(2),v.max(0).round(2))
