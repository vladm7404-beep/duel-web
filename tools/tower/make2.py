# Приёмы для врагов: добавляются в clips.js к тому, что сделал make.py; z: шаг тела вперёд по кадрам
import sys,json,re;sys.path.insert(0,'/root/work/anim');from clips import *
p='/home/claude/bashnya/clips.js';s=open(p).read();i=s.index('CLIPS = ')+8;C0=json.loads(s[i:s.rindex(';')]);ROT=json.loads(re.search(r'ROT = (\[.*?\])',s)[1])
c,B=load(glob.glob('/mnt/user-data/uploads/82351d34*')[0])
for name,src,a,b in(('combo','Weapon_Combo',0,96),('dance','Weapon_Combo_1',0,99),('reap','Reaping_Swing',52,150),('judge','Sword_Judgment',4,72),('kick','High_Kick',6,50),('spin','Step_Step_Turn_Kick',14,61),('pound','Chest_Pound_Taunt',29,120),('dodge','Quick_Step_and_Spin_Dodge',0,36),('triple','Triple_Combo_Attack',0,90),('slice','Right_Hand_Sword_Slash',0,42),('hurl','Crouch_Charge_and_Throw',138,200),('bow','Archery_Aim_with_Lateral_Scan',0,30),('sprint','Lean_Forward_Sprint',0,17),('fall','Shot_and_Fall_Backward',24,100),('fall2','Shot_and_Slow_Fall_Backward',50,112),('retreat','Walk_Backward_with_Gun',0,30)):
    W=c[src]['W'];F=list(range(a,b));h=W['Hips'][:,:3,3]
    Y=R.identity()
    if name=='bow':
        v=(W['LeftHand'][F][:,:3,3]-W['LeftArm'][F][:,:3,3]).mean(0);Y=R.from_euler('y',-np.arctan2(v[0],v[2]));print('поворот стойки',np.degrees(np.arctan2(v[0],v[2])))
    q=np.stack([(Y*rot(W[MAP[k]][F])*rot(B[MAP[k]][None]).inv()).as_quat() for k in ROT],1)
    for i2 in range(q.shape[1]):
        for t in range(1,len(q)):
            if q[t,i2]@q[t-1,i2]<0:q[t,i2]*=-1
    C0[name]={'sec':round(len(F)/30,3),'speed':{'sprint':4.9,'retreat':1.0}.get(name,0),'n':len(F),'y':(h[F,1]-B['Hips'][1,3]).round(3).tolist(),'x':(h[F,0]-h[a,0]).round(3).tolist(),'z':(h[F,2]-h[a,2]).round(3).tolist(),'q':q.round(3).reshape(len(F),-1).tolist()}
    print(name,len(F),C0[name]['z'][-1],C0[name]['x'][-1])
open(p,'w').write(s[:i]+json.dumps(C0,separators=(',',':'))+';\n')
