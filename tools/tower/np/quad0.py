# середина каждой лапы по высоте: помогает ставить суставы четвероногим
import numpy as np,sys
from scipy.cluster.hierarchy import fcluster,linkage
def pts(n,rot=0):
    P=np.fromfile(f'/root/work/cc0/{n}/pos.bin','<f4').reshape(-1,3).astype(float);c,s=np.cos(rot),np.sin(rot);return P@np.array([[c,0,-s],[0,1,0],[s,0,c]])
def legs(P,top):
    y0=P[:,1].min();F=P[P[:,1]<y0+.05];F=F[np.random.default_rng(0).choice(len(F),min(3000,len(F)),False)];L=fcluster(linkage(F[:,[0,2]],'single'),.05,'distance');C=[F[L==k].mean(0) for k in np.unique(L) if (L==k).sum()>60];out=[]
    for c in C:
        q=c[[0,2]].copy();r=[]
        for y in np.arange(y0+.04,top,.06):
            S=P[abs(P[:,1]-y)<.03];d=np.hypot(S[:,0]-q[0],S[:,2]-q[1]);S=S[d<.13]
            if len(S)<20:break
            m=(S[:,[0,2]].min(0)+S[:,[0,2]].max(0))/2;q=q*.4+m*.6;r.append((round(float(y),2),*q.round(2)))
        out.append((c.round(2),r))
    return out
if __name__=='__main__':
    for a,t in(('corrupted_wolf_model',-.1),('Korgar_the_Shadow_Sovereign',-.05),('Inferno_Hound',-.05),('Embermane_Warhorse',-.2)):
        P=pts(a);print(a);[print('  ',c,' '.join(f'{y}:{x},{z}' for y,x,z in r)) for c,r in legs(P,t)]
