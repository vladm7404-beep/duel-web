# Движения из Meshy (скелет Mixamo) -> повороты костей относительно позы модели, в осях мира
import struct,json,sys,glob,numpy as np
from scipy.spatial.transform import Rotation as R
MAP={'handR':'RightHand','hips':'Hips','chest':'Spine2','head':'Head','armR':'RightArm','foreR':'RightForeArm','armL':'LeftArm','foreL':'LeftForeArm','legR':'RightUpLeg','shinR':'RightLeg','footR':'RightFoot','legL':'LeftUpLeg','shinL':'LeftLeg','footL':'LeftFoot'}
def load(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];A=j['accessors'];BV=j['bufferViews']
    def acc(i):
        a=A[i];v=BV[a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];assert a['componentType']==5126 and not v.get('byteStride') or v.get('byteStride')==4*c or a['componentType']==5126,a;return np.frombuffer(b,'<f4',a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
    N=j['nodes'];par={c:i for i,x in enumerate(N) for c in x.get('children',[])};nm={x['name'].split(':')[-1]:i for i,x in enumerate(N)};sk=j['skins'][0];ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);bind={x:np.linalg.inv(m) for x,m in zip(sk['joints'],ib)}
    clips={}
    for a in j['animations']:
        T=max((acc(s['input']) for s in a['samplers']),key=len).ravel();F=len(T);loc={}
        for i,x in enumerate(N):loc[i]=[np.tile(x.get('translation',[0,0,0]),(F,1)).astype(float),np.tile(x.get('rotation',[0,0,0,1]),(F,1)).astype(float),np.tile(x.get('scale',[1,1,1]),(F,1)).astype(float)]
        for c in a['channels']:
            s=a['samplers'][c['sampler']];t=acc(s['input']).ravel();v=acc(s['output']).astype(float);k={'translation':0,'rotation':1,'scale':2}[c['target']['path']]
            if k==1:
                for q in range(1,len(v)):
                    if v[q]@v[q-1]<0:v[q:]*=-1
            loc[c['target']['node']][k]=np.stack([np.interp(T,t,v[:,q]) for q in range(v.shape[1])],1)
        W={}
        def world(i):
            if i in W:return W[i]
            M=np.tile(np.eye(4),(F,1,1));q=loc[i][1];M[:,:3,:3]=R.from_quat(q/np.linalg.norm(q,axis=1,keepdims=True)).as_matrix()*loc[i][2][:,None,:];M[:,:3,3]=loc[i][0]
            if i in par:M=world(par[i])@M
            W[i]=M;return M
        clips[a['name']]={'T':T,'W':{k:world(i) for k,i in nm.items()}}
    return clips,{k:bind[i] for k,i in nm.items() if i in bind}
rot=lambda M:R.from_matrix(M[...,:3,:3]/np.linalg.norm(M[...,:3,:3],axis=-2,keepdims=True))
if __name__=='__main__':
    c,B=load(sys.argv[1])
    for n,C in c.items():
        W=C['W'];dt=C['T'][1]-C['T'][0];h=W['Hips'][:,:3,3];print('\n',n,len(C['T']),round(C['T'][-1],3),'таз',h.min(0).round(3),h.max(0).round(3),'шов',np.abs(rot(W['LeftUpLeg'][0:1]).as_matrix()-rot(W['LeftUpLeg'][-1:]).as_matrix()).max().round(3))
        for s in('LeftToeBase','RightToeBase'):
            p=W[s][:,:3,3];v=np.diff(p[:,2])/dt;g=p[:-1,1]<p[:,1].min()+.04;print(s,'y',p[:,1].min().round(3),p[:,1].max().round(3),'z',p[:,2].min().round(3),p[:,2].max().round(3),'скорость опоры',v[g].mean().round(2) if g.any() else None,g.sum())
        for s in('RightHand','LeftHand'):print(s,W[s][:,:3,3].mean(0).round(3),np.ptp(W[s][:,:3,3],0).round(3))
        print('ладони',np.linalg.norm(W['LeftHand'][:,:3,3]-W['RightHand'][:,:3,3],axis=1).round(2))
    print({k:B[v][:3,3].round(3).tolist() for k,v in MAP.items()})
