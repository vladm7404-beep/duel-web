# на сколько отдельных кусков распадается модель: python3 parts.py имя
import sys,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
d='/root/work/cc0/'+sys.argv[1]+'/';P=np.fromfile(d+'pos.bin','<f4').reshape(-1,3);I=np.fromfile(d+'idx.bin','<u4').reshape(-1,3)
_,w=np.unique((P*20000).round().astype(int),axis=0,return_inverse=True);w=w.reshape(-1);J=w[I];n=w.max()+1
k,l=cc(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(n,n)),directed=False);t=l[J[:,0]];c=np.bincount(t);o=np.argsort(-c)
print('кусков',k)
for q in o[:20]:
    v=P[I[t==q].reshape(-1)];print(c[q],'граней, низ',v.min(0).round(2),'верх',v.max(0).round(2))
