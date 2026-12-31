# Кости боссам: boss_rig.py verd|nere (после prop.py, полные картинки должны лежать в work/hall/имя)
import sys;sys.path.insert(0,'/root/work/glb')
import numpy as np,json,base64
from scipy.sparse import coo_matrix,diags
from pack import Mod,seg
k=sys.argv[1];d='/root/work/hall/'+k
class M(Mod):
    def __init__(s,d):
        r=lambda n,t,q:np.fromfile(f'{d}/{n}_o.bin',t).reshape(-1,q);s.d=d;s.P,s.N,s.U,s.I=r('pos','f4',3),r('nrm','f4',3),r('uv','f4',2),r('idx','u4',3).astype(np.int64)
        _,w=np.unique(np.round(s.P*4000).astype(int),axis=0,return_inverse=True);s.wl=w.ravel();s.n=s.wl.max()+1
s=M(d);P=s.P;x,y,z=P.T;ax=np.abs(x);B=[];add=lambda n,p,v:B.append([n,-1 if p is None else [b[0] for b in B].index(p),[round(float(q),3) for q in v]])
if k=='verd':
    add('hips',None,(0,-.05,0));add('chest','hips',(0,.06,0));add('head','chest',(0,.29,.02))
    for S,g in(('R',-1),('L',1)):add('arm'+S,'chest',(g*.2,.27,0));add('fore'+S,'arm'+S,(g*.47,.16,0))
    for S,g in(('R',-1),('L',1)):add('leg'+S,'hips',(g*.09,-.12,0));add('shin'+S,'leg'+S,(g*.17,-.33,0))
    n=[b[0] for b in B];I={q:i for i,q in enumerate(n)};L=np.where(y>.06,1,0);L[(y>.3)&(ax<.2)]=2
    # крона: ветви над плечами тоже голова
    L[(y>.36)&(ax<.42)]=2
    for S,g in(('R',-1),('L',1)):
        q=(g*x>.23)&(y>-.35)&(L!=2);L[q]=I['arm'+S];L[q&(ax>.47)]=I['fore'+S];l=(g*x>0)&(y<-.1)&(ax<.5)&(L==0);L[l]=I['leg'+S];L[l&(y<-.33)]=I['shin'+S]
    it=14
else:
    add('hips',None,(0,.08,0));add('chest','hips',(0,.22,0));add('head','chest',(0,.6,0))
    for S,g in(('R',-1),('L',1)):add('arm'+S,'chest',(g*.18,.46,-.03));add('fore'+S,'arm'+S,(g*.35,.23,-.11))
    n=[b[0] for b in B];I={q:i for i,q in enumerate(n)};L=np.where(y>.2,1,0);L[(y>.6)&(ax<.2)]=2
    # длинные волосы держатся за голову, если ушли назад
    for S,g in(('R',-1),('L',1)):
        A0,E0,H0=(g*.18,.46,-.03),(g*.35,.23,-.11),(g*.55,.01,.09);d1,d2=seg(P,A0,E0),seg(P,E0,H0);q=(g*x>.17)&(np.minimum(d1,d2)<.11)&(y<.52)&(z>-.24)&~((g*x<.3)&(y<.2));L[q]=I['arm'+S];L[q&(d2<d1)]=I['fore'+S]
    low=y<-.02;a=np.arctan2(x,z);N=8;c=np.argmin(np.abs(np.angle(np.exp(1j*(a[:,None]-(np.arange(N)+.5)/N*2*np.pi)))),1)
    # центры щупалец по самим точкам: k-средних по углу внизу
    lo=(y<-.45);cen=(np.arange(N)+.5)/N*2*np.pi-np.pi
    for _ in range(40):
        c=np.argmin(np.abs(np.angle(np.exp(1j*(a[lo][:,None]-cen)))),1);cen=np.array([np.angle(np.exp(1j*a[lo][c==i]).mean()) if (c==i).any() else cen[i] for i in range(N)])
    print('углы',np.degrees(cen).round());c=np.argmin(np.abs(np.angle(np.exp(1j*(a[:,None]-cen)))),1);r=np.hypot(x,z)
    for i in range(N):
        q=low&(c==i)&(L<3);
        for j,(y0,y1) in enumerate(((-.02,-.35),(-.35,-.68),(-.68,-1))):
            m=q&(y<=y0+.05)&(y>y0-.05);v=(np.median(x[m]),y0,np.median(z[m])) if m.sum()>4 else (np.sin(cen[i])*.2*(j+1),y0,np.cos(cen[i])*.2*(j+1));add(f't{i}{"abc"[j]}','hips' if j==0 else f't{i}{"abc"[j-1]}',v)
            L[q&(y<=y0)]=len(B)-1
    it=9
nb=len(B);print({b[0]:int((L==i).sum()) for i,b in enumerate(B)});W=np.eye(nb)[L]
e=s.edges();A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(s.n,s.n)).tocsr();A.data[:]=1;A=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A;X=np.zeros((s.n,nb));np.add.at(X,s.wl,W);X/=X.sum(1,keepdims=True)
for _ in range(it):X=.35*X+.65*(A@X)
W=X[s.wl];o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);o=np.where(w8>0,o,0)
q=lambda a,l,h:np.round((a-l)/(h-l)*65535).clip(0,65535).astype('<u2');U=s.U-np.floor(s.U.min(0));Nn=s.N/np.maximum(1e-9,np.linalg.norm(s.N,axis=1,keepdims=True))
by=b''.join([q(P,-1,1).tobytes(),q(U,0,1).tobytes(),np.round(Nn*127).astype('i1').tobytes(),o.astype('u1').tobytes(),w8.astype('u1').tobytes(),s.I.astype('<u2' if len(P)<65536 else '<u4').tobytes()])
open(f'/home/claude/bashnya/{k}.js','w').write('// %s: босс, модель из Meshy, кости hall/boss_rig.py\nexport const V = %d, F = %d, BONES = %s;\nexport const DATA = "%s";\n'%(k,len(P),len(s.I),json.dumps(B),base64.b64encode(by).decode()))
import shutil
for c in'cmn':shutil.copy(f'/home/claude/bossy/gotovo/{k}_{c}.jpg','/home/claude/bashnya/')
print(k,len(P),len(s.I))
