import sys,json,re;sys.path.insert(0,'/root/work/mix');from fbx import *
MAP={'handR':'RightHand','hips':'Hips','chest':'Spine2','head':'Head','armR':'RightArm','foreR':'RightForeArm','armL':'LeftArm','foreL':'LeftForeArm','legR':'RightUpLeg','shinR':'RightLeg','footR':'RightFoot','legL':'LeftUpLeg','shinL':'LeftLeg','footL':'LeftFoot'}
s=open('/home/claude/bashnya/clips.js').read();ROT=json.loads(re.search(r'ROT = (\[.*?\])',s)[1]);REST=json.loads(re.search(r'REST = (\{.*?\})',s)[1])
NEXT={'armR':'RightForeArm','foreR':'RightHand','armL':'LeftForeArm','foreL':'LeftHand','legR':'RightLeg','shinR':'RightFoot','legL':'LeftLeg','shinL':'LeftFoot'}
rot=lambda M:R.from_matrix(M[...,:3,:3])
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);q=np.append(np.cross(a,b),1+a@b);return R.from_quat(q/np.linalg.norm(q))
out={}
def take(name,f,a=0,b=None,mir=0,st=1,seq=None):
    W,B,n=load('/root/work/mix/'+f+'.fbx');F=np.array(seq) if seq is not None else np.arange(a,min(n,b or n),st);h=W['Hips'][F][:,:3,3];S=.95/B['Hips'][1,3];q=[]
    for k in ROT:
        r=rot(W[MAP[k]][F])*rot(B[MAP[k]][None]).inv()
        if k in NEXT and k in REST:r=r*arc(np.array(REST[k]),B[NEXT[k]][:3,3]-B[MAP[k]][:3,3])
        x=r.as_quat()
        for t in range(1,len(x)):
            if x[t]@x[t-1]<0:x[t]*=-1
        q.append(x)
    q=np.stack(q,1);x=(h[:,0]-h[0,0])*S;z=(h[:,2]-h[0,2])*S
    def put(nm,q,x):out[nm]={'sec':round(len(F)*st/30,3),'speed':0,'n':len(F),'y':((h[:,1]-B['Hips'][1,3])*S).round(3).tolist(),'x':x.round(3).tolist(),'z':z.round(3).tolist(),'q':(q*1000).round().astype(int).reshape(len(F),-1).tolist()}
    put(name,q,x)
    if mir:
        sw={'R':'L','L':'R'};m=[ROT.index(k[:-1]+sw[k[-1]]) if k[-1] in 'RL' and k!='handR' else ROT.index('foreL' if k=='handR' else k) for k in ROT];put(name+'L',q[:,m]*[1,-1,-1,1],-x)
take('rGut','one/Standing_React_Large_Gut',0,40);take('rBack','ss/sword and shield impact (3)');take('rSide','one/Standing_React_Large_From_Right',2,36,1);take('rHead','one/Standing_React_Small_From_Headshot',0,24);take('rBig','gs/great sword impact (3)',0,32);take('rFold','ss/sword and shield impact (2)',0,28)
take('dSpin','one/Shoulder_Hit_And_Fall',8,72);take('dSit','one/Stunned',4,60);take('dGut','gs/two handed sword death',3,68);take('dKnee','gs/two handed sword death (2)',3,70);take('dArch','ss/sword and shield death',4,66);take('dFace','ss/sword and shield death (2)',4,116);take('dSide','one/Standing_React_Death_Right',4,96);take('dCurl','one/Kick_To_The_Groin',2,115)
take('cutA','ss/sword and shield slash');take('cutB','ss/sword and shield slash (3)');take('leapB','ss/sword and shield slash (4)');take('kickB','ss/sword and shield kick');take('swingA','gs/great sword slash');take('swingB','gs/great sword slash (3)');take('spinA','gs/great sword high spin attack');take('jumpA','gs/great sword jump attack')
take('skyA','one/Standing_1H_Cast_Spell_01',0,46);take('skyB','gs/great sword casting',30,112);take('fist','ss/sword and shield casting',28,76);take('wide','one/Wide_Arm_Spell_Casting',6,62);take('blast','one/Standing_2H_Magic_Area_Attack_02',30,80);take('slam','one/Standing_2H_Magic_Area_Attack_01',14,66)
take('toss','one/Standing_2H_Magic_Attack_01',12,58);take('push','one/Two_Hand_Spell_Casting',24,62);take('rise','one/Standing_2H_Cast_Spell_01',20,64)
take('dart','one/Standing_1H_Magic_Attack_01',8,52);take('sweep','one/Standing_1H_Magic_Attack_03',8,56)
take('kickC','bow/standing melee kick',0,42);take('sideL','bow/standing aim walk left');take('sideR','bow/standing aim walk right');take('rollS','one/Sprinting_Forward_Roll',2);take('landR','adv/falling to roll',8,42);take('armada','cap/armada');take('lua','cap/meia lua de compasso');take('martelo','cap/martelo 3',3,56)
take('roar','one/Mutant_Roaring',16,132);take('dizzy','one/Dizzy_Idle',0,90);take('claw','cre/mutant swiping',6,72);take('mwalk','cre/mutant walking');take('mrun','cre/mutant run');take('dBeast','cre/mutant dying',26,96);take('hopB','one/Standing_Dodge_Backward',3,34);take('jumpR','one/Running_Jump',3,24)
out['mwalk']['speed']=1.17;out['mrun']['speed']=2.08
take('zwalk','zom/zombie walk');take('zrun','zom/zombie run');take('zidle','zom/zombie idle',0,64);take('zatk','zom/zombie attack',4,58);take('zscream','zom/zombie scream',6,76);take('dZom','zom/zombie death',2,76);take('dZomF','zom/zombie dying',6,92)
take('axD','axe/standing melee attack downward',4,52);take('axH','axe/standing melee attack horizontal',4,54);take('axS','axe/standing melee attack 360 low',2,56);take('axB','axe/standing melee attack backhand',6,62);take('thump','axe/standing taunt chest thump',6,62)
out['zwalk']['speed']=.31;out['zrun']['speed']=2.7
take('talk','one/Talking_1',6,104)
take('calmA','axe/unarmed idle looking ver. 1',0,None,0,3);_f=[*range(88,108,2),*range(0,25,2)];take('fight','ss/sword and shield idle',0,None,0,2,_f+_f[-2:0:-1]);take('fidA','mg/Standing Idle 04',0,None,0,2);take('fidB','ss/sword and shield idle (2)',0,None,0,2);take('fidC','ss/sword and shield idle (3)',0,None,0,2);take('fidD','bow/standing idle 03 examine',0,None,0,2);take('fidE','adv/idle',0,None,0,2)
for k in('sideL','sideR'):out[k]['speed']=1.35
open('/home/claude/bashnya/mix.js','w').write('// Движения Mixamo, снято tools/tower/bones/mix_take.py: реакции на удар (r), падения (d), подъём и новые удары. Дополняют CLIPS, повороты в тысячных\nimport { CLIPS } from \'./clips.js\';\nconst M = '+json.dumps(out,separators=(',',':'))+';\nfor (const c of Object.values(M)) for (const f of c.q) for (let i = 0; i < f.length; i++) f[i] /= 1000;\nObject.assign(CLIPS, M);\n')
print({k:v['n'] for k,v in out.items()})
