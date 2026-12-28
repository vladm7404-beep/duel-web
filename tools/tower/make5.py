# Хромота, вздрагивание, ещё две гибели -> clips.js (из запаса moves.npz)
import json,re,numpy as np
from scipy.spatial.transform import Rotation as R
p='/home/claude/bashnya/clips.js';s=open(p).read();i=s.index('CLIPS = ')+8;C0=json.loads(s[i:s.rindex(';')]);ROT=json.loads(re.search(r'ROT = (\[.*?\])',s)[1])
exec(re.search(r"^MAP=.*$",open('/root/work/anim/clips.py').read(),re.M)[0]);z=np.load('/home/claude/duel-web/tools/tower/moves.npz');K=list(map(str,z['bones']));B=z['bind'];bq={k:R.from_matrix(B[K.index(MAP[k])][:3,:3]/np.linalg.norm(B[K.index(MAP[k])][:3,:3],axis=0)) for k in ROT}
A=z['Injured_Walk'].astype(float);leg=np.concatenate([A[:,K.index(k),3:] for k in('LeftUpLeg','LeftLeg','RightUpLeg','RightLeg')],1);best=min(((np.abs(np.abs(leg[a])-np.abs(leg[a+n])).max(),a,n) for a in range(10,150,2) for n in range(28,70)));print('шаг хромоты',best)
foot=A[:,K.index('RightFoot'),:3]-A[:,K.index('Hips'),:3];a0,n0=best[1],best[2];sp=np.ptp(foot[a0:a0+n0,2])*2/(n0/30);print('скорость',sp)
for name,src,a,b,v in(('limp','Injured_Walk',a0,a0+n0,sp),('limpB','Injured_Walk_Backward',0,48,.85),('fall3','Shot_and_Fall_Forward',16,66,0),('fall4','Shot_and_Blown_Back',20,62,0),('flinch','Hit_Reaction_to_Waist',0,20,0),('throat','Neck_Slashing_Gesture',14,112,0)):
    A=z[src].astype(float)[a:b];h=A[:,K.index('Hips'),:3];q=np.stack([(R.from_quat(A[:,K.index(MAP[k]),3:])*bq[k].inv()).as_quat() for k in ROT],1)
    for t in range(1,len(q)):q[t][(q[t]*q[t-1]).sum(1)<0]*=-1
    C0[name]={'sec':round(len(q)/30,3),'speed':round(float(v),3),'n':len(q),'y':(h[:,1]-B[K.index('Hips')][1,3]).round(3).tolist(),'x':(h[:,0]-h[0,0]).round(3).tolist(),'z':((h[:,2]-h[0,2])*(.4 if name=='fall4' else 1)).round(3).tolist(),'q':q.round(3).reshape(len(q),-1).tolist()};print(name,len(q))
open(p,'w').write(s[:i]+json.dumps(C0,separators=(',',':'))+';\n')
