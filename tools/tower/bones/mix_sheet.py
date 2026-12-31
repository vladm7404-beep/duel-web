import sys;sys.path.insert(0,'.');from fbx import *
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
L=[l.split('|') for l in sys.argv[2:]];ED=[('Hips','Spine2'),('Spine2','Head'),('Hips','LeftUpLeg'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('LeftFoot','LeftToeBase'),('Spine2','LeftArm'),('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand')]
fig,ax=plt.subplots(len(L),1,figsize=(17,1.75*len(L)))
for a,(f,) in zip(np.atleast_1d(ax),L):
    W,B,n=load(f+'.fbx');N=12;v=W['RightHand'][:,:3,3]-W['Hips'][:,:3,3];sp=np.r_[0,np.linalg.norm(np.diff(v,axis=0),axis=1)]
    for j,i in enumerate(np.linspace(0,n-1,N).astype(int)):
        P={k:W[k][i][:3,3]-[W['Hips'][0][0,3],0,W['Hips'][0][2,3]] for k in W}
        for x,y in ED:
            for s,c in (('Left','#c33'),('Right','#26c')):
                if 'Left' not in x+y:c='#222'
                p=P[x.replace('Left',s)];q=P[y.replace('Left',s)];g=lambda p:(j*190+p[2]*.9+p[0]*.35,p[1]+p[0]*.12)
                a.plot(*zip(g(p),g(q)),color=c,lw=2)
        a.text(j*190-60,-22,str(i),fontsize=8)
    pk=[i for i in range(2,n-2) if sp[i]>=sp[i-2:i+3].max() and sp[i]>sp.max()*.5];a.set_title(f+'  пики руки '+str(pk)+' '+str(sp[pk].round(0)),fontsize=9,loc='left');a.set_xlim(-200,2300);a.set_ylim(-30,215);a.set_aspect('equal');a.axis('off')
plt.tight_layout(pad=.2);plt.savefig(sys.argv[1],dpi=88)
