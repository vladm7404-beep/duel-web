# Выстрел из лука от саши (Archery_Shot_1) -> CLIPS.shot в clips.js: стрела из колчана, на тетиву, натянуть. Стрелок повёрнут левой рукой вперёд.
import sys,json,re;sys.path.insert(0,'/root/work/anim');from clips import *
p='/home/claude/bashnya/clips.js';s=open(p).read();i=s.index('CLIPS = ')+8;C0=json.loads(s[i:s.rindex(';')]);ROT=json.loads(re.search(r'ROT = (\[.*?\])',s)[1]);REST=json.loads(re.search(r'REST = (\{.*?\})',s)[1])
c,B=load(sys.argv[1] if len(sys.argv)>1 else '/mnt/project-files/dvizheniya/strelba_iz_luka_1_2.glb');W=c['Archery_Shot_1']['W'];n=len(W['Hips']);h=W['Hips'][:,:3,3]
v=W['LeftHand'][-1][:3,3]-W['LeftArm'][-1][:3,3];Y=R.from_euler('y',-np.arctan2(v[0],v[2]))
NEXT={'armR':'foreR','foreR':'handR','armL':'foreL','foreL':'handL','legR':'shinR','shinR':'footR','legL':'shinL','shinL':'footL'};M2={**MAP,'handL':'LeftHand'}
def arc(a,b): # кратчайший поворот a -> b
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);x=np.cross(a,b);return R.from_quat(np.append(x,1+a@b)/np.linalg.norm(np.append(x,1+a@b)))
q=[]
for k in ROT:
    r=Y*rot(W[MAP[k]])*rot(B[MAP[k]][None]).inv()
    if k in NEXT and k in REST:own=B[M2[NEXT[k]]][:3,3]-B[M2[k]][:3,3];r=r*arc(np.array(REST[k]),own)
    a=r.as_quat()
    for t in range(1,n):
        if a[t]@a[t-1]<0:a[t]*=-1
    q.append(a)
q=np.stack(q,1);C0['shot']={'sec':1,'speed':0,'n':n,'y':((h[:,1]-B['Hips'][1,3])).round(3).tolist(),'x':[0]*n,'z':[0]*n,'q':q.round(3).reshape(n,-1).tolist()}
print(n,C0['shot']['y'][::6]);open(p,'w').write(s[:i]+json.dumps(C0,separators=(',',':'))+';\n')
