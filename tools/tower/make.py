import sys,json;sys.path.insert(0,'/root/work/anim');from clips import *
c,B=load(glob.glob('/mnt/user-data/uploads/1fd26826*animate.glb')[0])
ROT=['hips','chest','head','legR','shinR','footR','legL','shinL','footL'];LIMB=[('armR','foreR'),('foreR','RightHand'),('armL','foreL'),('foreL','LeftHand')]
P=lambda k:B[MAP.get(k,k)][:3,3];u=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
rest={k:u(P(b)-P(k)).round(4).tolist() for k,b in(('legR','shinR'),('shinR','footR'),('legL','shinL'),('shinL','footL'))};out={}
for name,src in(('charge','Rifle_Charge'),('walk','Walking')):
    C=c[src];W=C['W'];F=len(C['T'])-1;h=W['Hips'][:,:3,3]
    q=np.stack([(rot(W[MAP[k]])*rot(B[MAP[k]][None]).inv()).as_quat() for k in ROT],1)
    for i in range(q.shape[1]):
        for t in range(1,len(q)):
            if q[t,i]@q[t-1,i]<0:q[t,i]*=-1
    d=np.stack([u(W[MAP.get(b,b)][:,:3,3]-W[MAP[a]][:,:3,3]) for a,b in LIMB],1)
    v=(h[-1,2]-h[0,2])/C['T'][-1] if src=='Rifle_Charge' else 1.3
    out[name]={'sec':round(float(C['T'][-1]),4),'speed':round(float(v),3),'n':F,'y':(h[:F,1]-P('hips')[1]).round(4).tolist(),'x':h[:F,0].round(4).tolist(),'q':q[:F].round(4).reshape(F,-1).tolist(),'d':d[:F].round(4).reshape(F,-1).tolist()};print(name,F,v)
open('/home/claude/bashnya/clips.js','w').write('// Движения из Meshy, сняты с ВАдоса: повороты костей и направления рук по кадрам\nexport const ROT = %s, REST = %s, CLIPS = %s;\n'%(json.dumps(ROT),json.dumps(rest),json.dumps(out,separators=(',',':'))))
