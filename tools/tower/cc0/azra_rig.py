# Новый Азраэль (Crimson Halo Fallen Knight, CC0): скелет, меч отдельно, правая рука опущена. python3 rig2.py граней имя
import sys,os,subprocess,base64,json,shutil,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components
Image.MAX_IMAGE_PIXELS=None
S='/root/work/cc0/Crimson_Halo_Fallen_Knight/';tri,name=int(sys.argv[1]),sys.argv[2];O='/home/claude/bashnya/'
if not os.path.exists(S+'nrm.bin'):
    P=np.fromfile(S+'pos.bin','<f4').reshape(-1,3);I=np.fromfile(S+'idx.bin','<u4').reshape(-1,3);_,w=np.unique((P*30000).round().astype(np.int64),axis=0,return_inverse=True);w=w.reshape(-1);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((w.max()+1,3))
    for k in range(3):
        for a in range(3):N[:,a]+=np.bincount(w[I[:,k]],f[:,a],len(N))
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);N[w].astype('<f4').tofile(S+'nrm.bin')
print(subprocess.run(['/root/work/glb/dec',str(tri)],cwd=S,capture_output=True,text=True).stdout.strip())
r=lambda n,t,k:np.fromfile(f'{S}{n}_o.bin',t).reshape(-1,k).astype(float if t!='<u4' else np.int64);P,N,U,I=r('pos','<f4',3),r('nrm','<f4',3),r('uv','<f4',2),r('idx','<u4',3)
x,y,z=P.T
def split(mask_v):
    m=mask_v[I].all(1);return I[m],I[~mask_v[I].any(1)|~m&~(mask_v[I].sum(1)>=2)]
# --- меч
sw=(abs(z-.23)<.075)&(((y<.045)&(x<-.225)&(x>-.67))|((abs(x+.435)<.055)&((y<.165)|(y>.275))&(y<.42)))
IS,IB=split(sw)
def pack(P,N,U,I):
    u,i=np.unique(I,return_inverse=True);return P[u],N[u],U[u],i.reshape(-1,3)
sP,sN,sU,sI=pack(P,N,U,IS);print('меч граней',len(sI),sP.min(0).round(2),sP.max(0).round(2))
g=np.array([-.435,.22,.23]);T=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1)
sP=T((sP-g)*.9);sN=T(sN)
b=sP.astype('<f4').tobytes()+sN.astype('<f4').tobytes()+sU.astype('<f4').tobytes()+sI.astype('<u2').tobytes()
open(O+name+'_sw.js' if tri>20000 else '/dev/null','w').write(f'// Меч нового Азраэля, снят с модели.\nexport const V = {len(sP)}, F = {len(sI)};\nexport const DATA = "{base64.b64encode(b).decode()}";\n')
P,N,U,I=pack(P,N,U,IB);x,y,z=P.T;ax=abs(x);n0=len(P)
# --- разметка по срезам
nm=['hips','chest','head','crown','armR','foreR','handR','legR','shinR','armL','foreL','handL','legL','shinL','w1R','w1Ro','w1L','w1Lo'];ix={a:i for i,a in enumerate(nm)}
J={'hips':(0,.02,.02),'chest':(0,.14,.02),'head':(0,.57,-.01),'crown':(0,.865,-.01),'armR':(-.17,.5,-.03),'foreR':(-.265,.225,-.02),'handR':(-.42,.225,.22),'legR':(-.09,-.02,-.02),'shinR':(-.105,-.42,-.06),'armL':(.17,.5,0),'foreL':(.24,.21,.045),'handL':(.285,-.03,.12),'legL':(.09,-.02,.06),'shinL':(.135,-.42,.09),'w1R':(-.13,.46,-.15),'w1Ro':(-.5,.45,-.2),'w1L':(.13,.46,-.15),'w1Lo':(.5,.45,-.12)}
def seg(a,b):
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[:,None]*d,axis=1)
L=np.full(n0,ix['chest'])
L[y<.1]=ix['hips'];L[(y>.585)&(ax<.16)]=ix['head'];L[y>.815]=ix['crown']
for s,k,f in((-1,'R',(-.13,-.85,-.04)),(1,'L',(.18,-.85,.13))):
    a=seg(J['leg'+k],J['shin'+k]);c=seg(J['shin'+k],f);m=(y<-.05)&(a<.085)&(z>-.13);L[m]=ix['leg'+k];m=(y<-.40)&(c<(.10+.09*(y<-.8)));L[m]=ix['shin'+k]
A={'armR':seg(J['armR'],J['foreR']),'foreR':seg(J['foreR'],(-.42,.225,.2)),'handR':seg((-.435,.2,.23),(-.435,.27,.23)),'armL':seg((.175,.52,0),J['foreL']),'foreL':seg(J['foreL'],J['handL']),'handL':seg(J['handL'],(.27,-.14,.12))}
R_={'armR':.095,'foreR':.085,'handR':.075,'armL':.095,'foreL':.075,'handL':.075}
D=np.stack([A[k]/R_[k] for k in A]);b_=D.argmin(0);dm=D.min(0);arm=(dm<1)&(ax>.135)&(y>-.2);arm&=~((y>.44)&(ax<.155))
for i,k in enumerate(A):L[arm&(b_==i)]=ix[k]
# крылья: дуга за спиной и по бокам
for s,k in((-1,'R'),(1,'L')):
    X=x*s;ed=np.interp(y,[-.7,-.3,0,.1,.3,.45,.55,.62,.82],[.5,.48,.43,.36,.22,.14,.17,.2,.2]);w=(X>ed)&((z<-.115)|(X>np.interp(y,[-.7,0,.3,.45,.6,.8],[.5,.47,.42,.33,.23,.2])))&~(arm&(z>-.1)&(X<.5)&(y<.62)&(dm<.95));w&=(y>-.72)&~((y<-.3)&(X<.52))
    if s<0:w&=~((A['foreR']<.09)|(A['handR']<.09))
    L[w]=ix['w1'+k];L[w&(X>.5)]=ix['w1'+k+'o'];L[w&(y<.12)]=ix['w1'+k+'o']
# --- выравнивание по сетке
_,wl=np.unique(np.round(P*4000).astype(int),axis=0,return_inverse=True);wl=wl.ravel();n=wl.max()+1;E0=wl[np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]])];l=np.zeros(n,int);l[wl]=L
for it in range(8):
    sm=l[E0[:,0]]==l[E0[:,1]];_,cc=connected_components(coo_matrix((np.ones(sm.sum()),E0[sm].T),(n,n)),directed=False);small=np.bincount(cc)[cc]<70;V0=np.zeros((n,len(nm)))
    for a_,c_ in((0,1),(1,0)):np.add.at(V0,(E0[:,a_],l[E0[:,c_]]),np.where(small[E0[:,c_]],.01,1))
    V0[np.arange(n),l]=0;ch=small&(V0.max(1)>.5);l[ch]=V0.argmax(1)[ch]
L=l[wl];print({a:int((L==i).sum()) for i,a in enumerate(nm)})
WG={'w1R','w1Ro','w1L','w1Lo'};ARM={'armR','foreR','handR','armL','foreL','handL'}
def bad(a,b):
    if a==b:return False
    for p,q in((a,b),(b,a)):
        if p in WG:return q[:3]!=p[:3] and q!='chest'
        if p in ARM and q not in ARM:return not(p[:3]=='arm' and q in('chest','head'))
    return a in ARM and b in ARM and a[-1]!=b[-1]
BD=np.array([[bad(a,c) for c in nm] for a in nm]);t=L[I];drop=BD[t[:,0],t[:,1]]|BD[t[:,1],t[:,2]]|BD[t[:,2],t[:,0]];print('разрезано',drop.sum());I=I[~drop]
e=wl[np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]])];G=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();G.data[:]=1;G=diags(1/np.maximum(1,np.asarray(G.sum(1)).ravel()))@G
W=np.zeros((n,len(nm)));np.add.at(W,(wl,L),1);W/=W.sum(1,keepdims=True)
for _ in range(14 if tri>20000 else 7):W=.35*W+.65*(G@W)
W=W[wl]
# --- правая рука вниз, как левая
def rot(a,b):
    a,b=a/np.linalg.norm(a),b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
e0=np.array(J['foreR']);M=rot(np.array(J['handR'])-e0,np.array([-.045,-.25,.07]));w=(W[:,ix['foreR']]+W[:,ix['handR']]);P=P+w[:,None]*((P-e0)@M.T+e0-P);N=N+w[:,None]*(N@M.T-N);J['handR']=tuple(e0+M@(np.array(J['handR'])-e0));print('кисть',np.round(J['handR'],3))
# --- масштаб под прежние движения
f=lambda a:np.asarray(a,float)*.9+np.array([0,.015,.07]);P=f(P);par={'hips':-1,'chest':0,'head':1,'crown':2,'armR':1,'foreR':4,'handR':5,'legR':0,'shinR':7,'armL':1,'foreL':9,'handL':10,'legL':0,'shinL':12,'w1R':1,'w1Ro':14,'w1L':1,'w1Lo':16};B=[[a,par[a],[round(float(v),4) for v in f(J[a])]] for a in nm]
u,i=np.unique(I,return_inverse=True);P,N,U,W,I=P[u],N[u],U[u],W[u],i.reshape(-1,3);print('итог',len(P),len(I),abs(P).max())
o4=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,o4,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
nn=N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True));blob=((P+1)/2*65535).round().clip(0,65535).astype('<u2').tobytes()+(U.clip(0,1)*65535).round().astype('<u2').tobytes()+np.round(nn*127).astype('i1').tobytes()+o4.astype('u1').tobytes()+w8.astype('u1').tobytes()+I.astype('<u2' if len(P)<65536 else '<u4').tobytes()
open(O+name+'.js','w').write('// Новый Азраэль: модель из общей галереи Meshy (CC0), скелет и два крыла поставлены вручную.\nexport const V = %d, F = %d, BONES = %s;\nexport const DATA = "%s";\n'%(len(P),len(I),json.dumps(B),base64.b64encode(blob).decode()))
if tri>20000:
    for k,q in(('c',2048),('n',1024),('m',512)):Image.open(f'{S}{k}.img').convert('RGB').resize((q,q),Image.LANCZOS).save(f'{O}{name}_{k}.jpg',quality=88);Image.open(f'{O}{name}_{k}.jpg').resize((q//2,q//2),Image.LANCZOS).save(f'{O}s/{name}_{k}.jpg',quality=85)
