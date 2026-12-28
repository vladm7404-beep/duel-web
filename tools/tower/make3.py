# Коронные жесты для шторки героя -> bashnya/gest.js. Берёт движения из запаса moves.npz, склеивает плавно и кончает стойкой.
import json,re,numpy as np
from scipy.spatial.transform import Rotation as R,Slerp
P='/home/claude/duel-web/tools/tower/moves.npz';z=np.load(P);K=list(map(str,z['bones']));B=z['bind']
MAP={'hips':'Hips','chest':'Spine2','head':'Head','legR':'RightUpLeg','shinR':'RightLeg','footR':'RightFoot','legL':'LeftUpLeg','shinL':'LeftLeg','footL':'LeftFoot','armR':'RightArm','foreR':'RightForeArm','armL':'LeftArm','foreL':'LeftForeArm','handR':'RightHand','handL':'LeftHand'}
ROT=list(MAP);bq=[R.from_matrix(B[K.index(v)][:3,:3]/np.linalg.norm(B[K.index(v)][:3,:3],axis=0)) for v in MAP.values()];H0=B[K.index('Hips')][:3,3]
def clip(n,times,home=1):
    A=z[n].astype(float);N=len(A);t=np.clip(np.asarray(times,float),0,N-1);i=np.floor(t).astype(int);j=np.minimum(i+1,N-1);f=(t-i)[:,None]
    q=[]
    for k,b in zip(MAP.values(),bq):
        r=(R.from_quat(A[:,K.index(k),3:]/np.linalg.norm(A[:,K.index(k),3:],axis=1,keepdims=True))*b.inv()).as_quat();a,c=r[i],r[j].copy();c[(a*c).sum(1)<0]*=-1;m=a*(1-f)+c*f;q.append(m/np.linalg.norm(m,axis=1,keepdims=True))
    h=A[:,K.index('Hips'),:3];p=h[i]*(1-f)+h[j]*f-H0
    return np.stack(q,1),p
def join(a,b,n):
    """Плавная склейка: последние n кадров a перетекают в первые n кадров b, без перескока поворота через 180."""
    t=np.arange(1,n+1)/(n+1);t=t*t*(3-2*t);qa,pa=a;qb,pb=b;m=np.empty((n,)+qa.shape[1:])
    for k in range(qa.shape[1]):
        X=R.from_quat(qa[-n:,k]);d=(X.inv()*R.from_quat(qb[:n,k])).as_quat()
        if d[0,3]<0:d[0]*=-1
        for i in range(1,n):
            if d[i]@d[i-1]<0:d[i]*=-1
        w=np.clip(d[:,3],-1,1);an=2*np.arccos(w);ax=d[:,:3]/np.maximum(1e-9,np.linalg.norm(d[:,:3],axis=1,keepdims=True));m[:,k]=(X*R.from_rotvec(ax*(an*t)[:,None])).as_quat()
    s=t[:,None];return np.concatenate([qa[:-n],m,qb[n:]]),np.concatenate([pa[:-n],pa[-n:]*(1-s)+pb[:n]*s,pb[n:]])
r=lambda a,b,sp=1:np.arange(a,b,sp)
ST=lambda n=40:clip('Idle_15',np.concatenate([r(165,205),r(204,165,-1)])[:n])
sh=lambda c,d:(c[0],c[1]+np.array(d))
G={}
v=join(clip('Idle_15',np.concatenate([r(6,80),80+6*np.sin(np.linspace(0,3.14,22))])),clip('Draw_and_Shoot_Left',r(8,102)),16);G['vados']=join(v,ST(),18)
def turn(c,a):
    Y=R.from_euler('y',a);q=np.stack([(Y*R.from_quat(c[0][:,k])).as_quat() for k in range(c[0].shape[1])],1);return q,Y.apply(c[1])
def AIM(n):
    q,p=clip('Combat_Stance',25-25*np.cos(np.arange(n)/14));p[:,0]*=0;p[:,2]*=0;return q,p
def flat(c,n):c[1][-n:,[0,2]]*=np.linspace(1,0,n)[:,None];return c
M={} # начало частей: печатается, чтобы ставить события
t=sh(clip('Charged_Axe_Chop',np.concatenate([r(42,84),r(84,146)])),(.05,0,-.35));a=join(t,sh(clip('Charged_Axe_Chop',r(150,184)),(.05,0,-.35)),8)
b=clip('Chest_Pound_Taunt',r(40,114));G['torg']=join(join(a,b,16),ST(20),16)
u=np.arange(18)/18;k=clip('Charged_Ground_Slam',np.concatenate([34+18*u**1.7,r(52,62),r(62,70,.5)]));k[1][:18,1]+=3.3*(1-u**1.8) # падает сверху с занесённым кулаком, удар на кадре 18
k=join(k,clip('mage_soell_cast_6',r(18,50)),8);G['kon']=join(join(k,AIM(78),14),ST(24),18) # рывок рукой вверх: шипы
e=sh(clip('Dive_Down_and_Land_2',np.concatenate([r(6,22),r(22,60)])),(0,0,-.2));e=join(e,sh(clip('Skill_02',r(0,38.6,.8)),(0,0,-.1)),12);G['ella']=join(join(e,clip('Right_Hand_Sword_Slash',r(5,42)),9),ST(26),14)
l=join(ST(16),clip('Backflip_Sweep_Kick_inplace',r(0,143,1.12)),12);G['lulu']=join(join(l,AIM(74),18),ST(24),18)
s=np.linspace(0,1,40);zz=sh(clip('Upside_Down_Rope_Hang_2',np.concatenate([4+3*np.sin(s*9.42),r(4,16,.6),r(16,36)])),(-.05,0,0));zz=join(zz,AIM(52),12);G['zuza']=join(zz,ST(58),16)
out={};L=lambda c:{'n':len(c[0]),'p':c[1].round(3).ravel().tolist(),'q':(c[0]*1000).round().astype(int).ravel().tolist()}
for k,c in {**G,'stand':ST(79)}.items():
    q=c[0]
    for i in range(1,len(q)):
        q[i][(q[i]*q[i-1]).sum(1)<0]*=-1
    out[k]=L(c);print(k,len(q),round(len(q)/30,1),'с')
# куда смотрит кисть в момент выстрела: по ней ставится пистолет
A=z['Draw_and_Shoot_Left'].astype(float);best=48;d=A[best,K.index('LeftHand'),:3]-A[best,K.index('LeftForeArm'),:3];print('выстрел кадр',best,'направление',d/np.linalg.norm(d))
sh0=(R.from_quat(A[best,K.index('LeftHand'),3:])*bq[ROT.index('handL')].inv()).as_quat().round(4).tolist()
open('/home/claude/bashnya/gest.js','w').write('// Коронные жесты героев для шторки: ~/work/anim/make3.py\nexport const BONES = %s, SHOT = %s, GEST = %s;\n'%(json.dumps(ROT),json.dumps(sh0),json.dumps(out,separators=(',',':'))))
