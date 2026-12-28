import sys,json;sys.path.insert(0,'/root/work/anim');from clips import *
U='/mnt/user-data/uploads/';c,B=load(glob.glob(U+'c38ce548*')[0]);c.update({k:v for k,v in load(glob.glob(U+'cdc3d646*')[0])[0].items() if k not in c})
ROT=['hips','chest','head','legR','shinR','footR','legL','shinL','footL','armR','foreR','armL','foreL','handR'];LIMB=[('armR','foreR'),('foreR','handR'),('armL','foreL'),('foreL','LeftHand')]
P=lambda k:B[MAP.get(k,k)][:3,3];u=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
rest={k:u(P(b)-P(k)).round(4).tolist() for k,b in(('legR','shinR'),('shinR','footR'),('legL','shinL'),('shinL','footL'))+tuple(LIMB)};out={}
c.update({'Roll_Dodge_1':load(glob.glob(U+'e89f9c15*')[0])[0]['Roll_Dodge_1']})
# имя, источник, кадры, есть ли направления рук, поворот вокруг вертикали
for name,src,fr,dirs,yaw,speed in(('charge','Rifle_Charge',range(15),1,0,0),('aim','Crouch_Walk_Left_with_Gun',range(0,38,38),1,-.44,0),('walk','Walking',range(31),0,0,1.35),('run','Running',range(19),0,0,5.5),('guard','Combat_Stance',range(0,50,5),0,0,0),('idle','Axe_Breathe_and_Look_Around',range(0,336,12),0,0,0),('smash','Attack',range(85),0,0,0),('slash','Weapon_Combo_1',range(0,44),0,0,0),('roll','Roll_Dodge_1',range(2,38),0,0,0)):
    C=c[src];W=C['W'];F=list(fr);h=W['Hips'][:,:3,3];Y=R.from_euler('y',yaw)
    q=np.stack([(Y*rot(W[MAP[k]][F])*rot(B[MAP[k]][None]).inv()).as_quat() for k in ROT],1)
    for i in range(q.shape[1]):
        for t in range(1,len(q)):
            if q[t,i]@q[t-1,i]<0:q[t,i]*=-1
    dt=C['T'][1];v=speed or ((h[-1,2]-h[0,2])/C['T'][-1] if name=='charge' else 0)
    o={'sec':round(float((F[-1]-F[0]+(F[1]-F[0] if len(F)>1 else 1))*dt),4),'speed':round(float(v),3),'n':len(F),'y':(h[F,1]-P('hips')[1]).round(3).tolist(),'x':h[F,0].round(3).tolist(),'q':q.round(3).reshape(len(F),-1).tolist()}
    if dirs:o['d']=np.stack([Y.apply(u(W[MAP.get(b,b)][F][:,:3,3]-W[MAP[a]][F][:,:3,3])) for a,b in LIMB],1).round(4).reshape(len(F),-1).tolist()
    out[name]=o;print(name,len(F),o['sec'],v,min(o['y']))
open('/home/claude/bashnya/clips.js','w').write('// Движения из Meshy, сняты с ВАдоса: повороты костей и направления рук по кадрам\nexport const ROT = %s, REST = %s, CLIPS = %s;\n'%(json.dumps(ROT),json.dumps(rest),json.dumps(out,separators=(',',':'))))
