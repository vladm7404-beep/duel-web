# kit.py файл.glb имя клип=ключ,... : зверь из Meshy с движениями -> bashnya/имя.js + имя_c.jpg, имя_n.jpg (играет beast.js).
# котёнок: kit cat_idle=stand,cat_idle1=wash,cat_idle2=stretch,cat_run=run,cat_sajiao=love,cat_shuijiao=sleep,cat_walk=walk
# конь: loshad horse_Idle=stand,horse_Idle1=look,horse_Walk=walk,horse_Walk_Back=back,horse_Canter=canter,horse_Sprint=sprint,horse_Jump_Canter=jump,horse_Turn_Left=left,horse_Turn_Right=right
# Кости плоские, каждый кадр хранит готовое смещение от позы привязки
import sys,json,struct,io,base64,numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation as Q,Slerp
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);o0=28+n;O='/home/claude/bashnya/'
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']];s=o0+v.get('byteOffset',0)+a.get('byteOffset',0);z=np.dtype(t).itemsize*k;st=v.get('byteStride') or z
    return np.stack([np.frombuffer(d,t,k,s+st*i) for i in range(a['count'])]) if st!=z else np.frombuffer(d,t,a['count']*k,s).reshape(-1,k)
import os
if os.path.exists(O+sys.argv[2]+'.js') and 'Зверь саши' not in open(O+sys.argv[2]+'.js').read(400) and 'Котёнок саши' not in open(O+sys.argv[2]+'.js').read(400):sys.exit('имя уже занято другой моделью: '+sys.argv[2])
p=g['meshes'][0]['primitives'][0];A=p['attributes'];P,N,U,J,W=(acc(A[k]) for k in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'));I=acc(p['indices']).ravel()

sk=g['skins'][0];JN=sk['joints'];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);ND=g['nodes'];par={c:i for i,x in enumerate(ND) for c in x.get('children',[])}
def world(loc):
    M={}
    def f(i):
        if i not in M:
            t,q,s=loc[i];m=np.eye(4);m[:3,:3]=Q.from_quat(q).as_matrix()*s;m[:3,3]=t;M[i]=f(par[i])@m if i in par else m
        return M[i]
    return np.stack([f(j)@ib for j,ib in zip(JN,IB)])
rest={i:(np.array(x.get('translation',[0,0,0.])),np.array(x.get('rotation',[0,0,0,1.])),np.array(x.get('scale',[1,1,1.]))) for i,x in enumerate(ND)}
FPS=20;NM=sys.argv[2];NAME=dict(x.split('=') for x in sys.argv[3].split(','));C={};fr=[]
for a in g['animations']:
    if a['name'] not in NAME:continue
    T=max(g['accessors'][s['input']]['max'][0] for s in a['samplers']);m=max(2,round(T*FPS));C[NAME[a['name']]]=[len(fr),m];ch=[]
    for c in a['channels']:
        s=a['samplers'][c['sampler']];t=acc(s['input']).ravel();v=acc(s['output']).astype(float);ch.append((c['target']['node'],{'translation':0,'rotation':1,'scale':2}[c['target']['path']],t,v,s.get('interpolation','LINEAR')))
    for f in range(m):
        x=f/m*T;loc={i:list(v) for i,v in rest.items()}
        for nd,k,t,v,ip in ch:
            y=min(max(x,t[0]),t[-1]);assert ip!='CUBICSPLINE'
            loc[nd][k]=(Slerp(t,Q.from_quat(v))([y])[0].as_quat() if len(t)>1 else Q.from_quat(v[0]).as_quat()) if k==1 else np.array([np.interp(y,t,v[:,e]) for e in range(3)])
        fr.append(world(loc))
F=np.stack(fr);R=F[:,:,:3,:3];sc=np.linalg.norm(R,axis=2);print('кадров',len(F),'масштаб костей',sc.min().round(3),sc.max().round(3),C)
q=Q.from_matrix((R/sc[...,None]).reshape(-1,3,3)).as_quat().reshape(len(F),-1,4)
for f in range(1,len(F)):q[f]*=np.where((q[f]*q[f-1]).sum(1)<0,-1,1)[:,None]
tr=F[:,:,:3,3];tm=abs(tr).max();lo,hi=P.min(0),P.max(0);e=lambda a,l,h:np.round((a-l)/(h-l)*65535).clip(0,65535).astype('<u2').tobytes()
w=np.round(W/W.sum(1,keepdims=True)*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1);U=U-np.floor(U.min(0))
by=e(P,lo,hi)+e(U,0,1)+I.astype('<u2').tobytes()+np.round(q*32767).astype('<i2').tobytes()+np.round(tr/tm*32767).astype('<i2').tobytes()+np.round(N*127).astype('i1').tobytes()+J.astype('u1').tobytes()+w.astype('u1').tobytes()
assert len(P)<65536 and len(I)%2==0
open(O+NM+'.js','w').write('// Зверь саши: модель и движения из Meshy (делает tools/tower/kit.py)\nexport const V = %d, F = %d, N = %d, FR = %d, TM = %r, LO = %s, HI = %s, CLIPS = %s;\nexport const DATA = "%s";\n'%(len(P),len(I)//3,len(JN),len(F),float(tm),lo.tolist(),hi.tolist(),json.dumps(C),base64.b64encode(by).decode()))
img=lambda k:Image.open(io.BytesIO(d[o0+g['bufferViews'][g['images'][g['textures'][k]['source']]['bufferView']].get('byteOffset',0):][:g['bufferViews'][g['images'][g['textures'][k]['source']]['bufferView']]['byteLength']])).convert('RGB').resize((1024,1024),Image.LANCZOS)
import os;img(0).save(O+NM+'_c.jpg',quality=86);img(1).resize((512,512)).save(O+NM+'_n.jpg',quality=84);print(len(P),len(by)//1024,'КБ',[os.path.getsize(O+f)//1024 for f in(NM+'.js',NM+'_c.jpg',NM+'_n.jpg')])

# рост, стороны и скорость шага: как быстро опорная нога уходит назад (чтобы копыта не скользили)
print('размер',lo.round(3),hi.round(3));X=np.c_[P,np.ones(len(P))]
for k,(a,m) in C.items():
    V=np.stack([np.einsum('vk,vkij,vj->vi',W/W.sum(1,keepdims=True),F[f][J],X)[:,:3] for f in range(a,a+m)]);low=V[:,:,1].min();v=np.diff(V,axis=0)[:,:,2]*FPS;g0=(V[:-1,:,1]<low+.03)&(V[1:,:,1]<low+.03);print(k,m,'низ',round(low,3),'верх',V[:,:,1].max().round(3),'скорость',np.median(v[g0]).round(2) if g0.any() else None,'сдвиг',(V[-1]-V[0]).mean(0).round(3))
