# Mixamo FBX (двоичный) -> мировые матрицы костей по кадрам. Без Blender.
import struct,zlib,numpy as np
from scipy.spatial.transform import Rotation as R
KT=46186158000
def parse(fn):
    b=open(fn,'rb').read();assert b[:18]==b'Kaydara FBX Binary',fn;ver=struct.unpack('<I',b[23:27])[0];w=ver>=7500;H=25 if w else 13
    def prop(o):
        t=chr(b[o]);o+=1
        if t in'YCIFDL':
            f={'Y':'h','C':'?','I':'i','F':'f','D':'d','L':'q'}[t];n=struct.calcsize('<'+f);return struct.unpack('<'+f,b[o:o+n])[0],o+n
        if t in'fdlib':
            n,e,c=struct.unpack('<III',b[o:o+12]);o+=12;d={'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'u1'}[t];raw=b[o:o+c] if e else b[o:o+n*np.dtype(d).itemsize];return np.frombuffer(zlib.decompress(raw) if e else raw,d),o+len(raw)
        n=struct.unpack('<I',b[o:o+4])[0];return b[o+4:o+4+n],o+4+n
    def node(o):
        end,np_,pl=struct.unpack('<QQQ' if w else '<III',b[o:o+H-1]);nl=b[o+H-1];name=b[o+H:o+H+nl].decode();o+=H+nl
        if not end:return None,o
        P=[]
        for _ in range(np_):v,o=prop(o);P.append(v)
        K=[]
        while o<end:
            k,o=node(o)
            if k is None:break
            K.append(k)
        return (name,P,K),end
    o=27;out={}
    while o<len(b)-200:
        k,o=node(o)
        if k is None:break
        out[k[0]]=k
    return out
def load(fn,fps=30):
    D=parse(fn);obj={k[1][0]:k for k in D['Objects'][2]};con=[(c[1][1],c[1][2],c[1][3] if len(c[1])>3 else b'') for c in D['Connections'][2]]
    M={}
    for i,k in obj.items():
        if k[0]!='Model':continue
        p={}
        for q in k[2]:
            if q[0]=='Properties70':
                for z in q[2]:p[z[1][0].decode()]=z[1][4:]
        M[i]={'name':k[1][1].split(b'\0')[0].decode().split(':')[-1],'p':p,'par':None,'c':{}}
    for a,b_,_ in con:
        if a in M and b_ in M:M[a]['par']=b_
    cn={a:(b_,p.decode()) for a,b_,p in con if a in obj and obj[a][0]=='AnimationCurveNode' and b_ in M};T0,T1=1e30,-1e30
    for a,b_,p in con:
        if a in obj and obj[a][0]=='AnimationCurve' and b_ in cn:
            k={q[0]:q[1][0] for q in obj[a][2] if q[1]};t=k['KeyTime']/KT;v=k['KeyValueFloat'];m,ch=cn[b_];M[m]['c'][ch,'XYZ'.index(p.decode()[-1])]=(t,v)
            if len(t)>1:T0=min(T0,t[0]);T1=max(T1,t[-1])
    n=max(2,round((T1-T0)*fps)+1);tt=T0+np.arange(n)/fps
    def get(m,ch,rest):
        d=np.array(m['p'].get(ch,[1.,1,1] if 'Scal' in ch else [0.,0,0]),float)[:3]
        if rest:return d[None]
        o=np.repeat(d[None],n,0)
        for a in range(3):
            if (ch,a) in m['c']:t,v=m['c'][ch,a];o[:,a]=np.interp(tt,t,v)
        return o
    def world(rest):
        W={}
        def go(i):
            if i in W:return W[i]
            m=M[i];t=get(m,'Lcl Translation',rest);pre=R.from_euler('xyz',np.array(m['p'].get('PreRotation',[0.,0,0]),float),degrees=True)
            r=pre*(R.from_euler('xyz',np.zeros((1,3)) if rest else get(m,'Lcl Rotation',0),degrees=True));A=np.repeat(np.eye(4)[None],len(t),0);A[:,:3,:3]=r.as_matrix();A[:,:3,3]=t
            W[i]=go(m['par'])@A if m['par'] in M else A;return W[i]
        return {M[i]['name']:go(i) for i in M}
    return world(0),{k:v[0] for k,v in world(1).items()},n
