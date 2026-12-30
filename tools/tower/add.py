# python3 add.py <начало имени файла>: новые движения в запас moves.npz + раскадровка /tmp/new.jpg
# у другой модели оси костей свои: переводим в оси запаса
import sys;sys.path.insert(0,'/root/work/anim')
from clips import *
import cv2
P='/home/claude/duel-web/tools/tower/moves.npz'
z=dict(np.load(P));K=[str(k) for k in z['bones']];c,B=load(sys.argv[1] if '/' in sys.argv[1] else glob.glob(f'/mnt/user-data/uploads/{sys.argv[1]}*')[0]);Bo=z['bind'];fix={k:rot(B[k][None])[0].inv()*rot(Bo[i][None])[0] for i,k in enumerate(K)};n0=len(z);new=[]
for m,C in c.items():
    if m in z: print('уже было',m);continue
    new.append(m);z[m]=np.stack([np.concatenate([C['W'][k][:,:3,3],(rot(C['W'][k])*fix[k]).as_quat()],1) for k in K],1).astype('f2')
    h=z[m][:,K.index('Hips'),:3];print('НОВОЕ',m,'%.1fс'%C['T'][-1],'ход',np.round(h[-1]-h[0],2),'таз',h[:,1].min().round(2),h[:,1].max().round(2))
np.savez_compressed(P,**z);print(n0-2,'->',len(z)-2)
L=[('Hips','Spine','Spine1','Spine2','Neck','Head')]+[(s+'Shoulder',s+'Arm',s+'ForeArm',s+'Hand') for s in('Left','Right')]+[(s+'UpLeg',s+'Leg',s+'Foot',s+'ToeBase') for s in('Left','Right')]
N=12;w=150;H=200;im=np.full((H*len(new),w*N,3),25,'u1')
for r,m in enumerate(new):
    A=z[m].astype('f8')
    for i in range(N):
        f=A[int(i*(len(A)-1)/(N-1))];o=f[K.index('Hips')][:3]*[1,0,1];a=np.radians(40)
        def p(k):
            q=f[K.index(k)][:3]-o;return int(i*w+w/2+(q[0]*np.cos(a)+q[2]*np.sin(a))*82),int(r*H+H-14-q[1]*82)
        for j,l in enumerate(L):
            l=[k for k in l if k in K];col=[(230,230,230),(90,170,255),(90,255,120),(90,170,255),(90,255,120)][j]
            for u,v in zip(l,l[1:]): cv2.line(im,p(u),p(v),col,4,cv2.LINE_AA)
        cv2.circle(im,p('Head'),9,(230,230,230),-1,cv2.LINE_AA)
    cv2.putText(im,m,(5,r*H+14),0,.5,(0,220,255),1,cv2.LINE_AA)
cv2.imwrite('/tmp/new.jpg',im)
