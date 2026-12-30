import sys,os,subprocess;os.environ.setdefault('RAT','1');sys.path.insert(0,'/root/work/glb')
import numpy as np,pack
from pack import *
d='/root/work/np/sire'
subprocess.run(['python3','light.py',d,'26000'],check=True)
pack.TEX={'c':2048,'m':512,'n':1024}
s=Mod(d);P=s.P;x,y,z=P.T;ax=np.abs(x);g_=lambda v,g:[g*v[0],v[1],v[2]]
A,E,H=(.15,.475,-.02),(.252,.335,-.01),(.365,.16,.08)
ty=[.04,-.1,-.22,-.34,-.46,-.57,-.68,-.8]
def cz(yy):
    q=(np.abs(y-yy)<.03)&(ax<.12);return [round(float(np.median(x[q])),3),yy,round(float((z[q].min()+z[q].max())/2),3)]
B=[['hips',-1,[0,.12,0]],['chest',0,[0,.24,0]],['head',1,[0,.6,0]]]
for S,g in(('R',-1),('L',1)):i=len(B);B+=[['sh'+S,1,g_(A,g)],['arm'+S,i,g_(A,g)],['fore'+S,i+1,g_(E,g)]]
t0=len(B)
for i,yy in enumerate(ty):B.append([f't{i}',t0+i-1 if i else 0,cz(yy)])
nm=[b[0] for b in B];ix={k:i for i,k in enumerate(nm)};n=len(B);print(B)
L=np.where(y>.27,1,0);L[(y>.62)|(y>.56)&(ax<.07)]=2
arm=lambda S,g:(g*x>0)
a0,e0,h0=map(np.array,(A,E,H));dr=(h0-a0)[:2];dr=dr/np.linalg.norm(dr)
for S,g in(('R',-1),('L',1)):
    sd=g*x>0;Q=np.c_[ax,y,z];d1=np.minimum(seg(Q,a0,e0),seg(Q,e0,h0+(h0-e0)*.35));u=(ax-a0[0])*dr[0]+(y-a0[1])*dr[1]
    # рука: то, что ближе к линии плеча и кисти, чем к телу
    sel=sd&(d1<.095)&(ax>.135)&(y<.56)&(u>.01)&(ax>.13+.0*(y))&~((y<.3)&(ax<.2))
    ue=(e0[0]-a0[0])*dr[0]+(e0[1]-a0[1])*dr[1];L[sel&(u<=ue)]=ix['arm'+S];L[sel&(u>ue)]=ix['fore'+S]
c=(L==0)&(y<ty[0])
for i,yy in enumerate(ty):L[c&(y<yy)]=t0+i
L=s.islands(L,n,60,12);print({k:int((L==i).sum()) for k,i in ix.items()})
up={'armR','armL','foreR','foreL'};ok={('arm'+S,'fore'+S) for S in'RL'}|{('arm'+S,'chest') for S in'RL'};bad=np.zeros((n,n),bool)
for a in range(n):
    for b in range(n):bad[a,b]=a!=b and (nm[a] in up or nm[b] in up) and (nm[a],nm[b]) not in ok and (nm[b],nm[a]) not in ok
s.cut(L,bad);W=np.eye(n)[L];W=s.smooth(W,10)
# хвост гнётся плавно
q=np.isin(L,range(t0,n))|(L==0)&(y<ty[0]+.05);yy=np.array([.12]+ty);k=np.clip(np.interp(-y,-yy,np.arange(len(yy))),0,len(yy)-1);lo=np.floor(k-.5).clip(0,len(yy)-1).astype(int);f=np.clip(k-.5-lo,0,1);hi=np.minimum(lo+1,len(yy)-1);bi=lambda v:np.where(v==0,0,t0+v-1)
W[q]=0;r=np.where(q)[0];W[r,bi(lo[r])]+=1-f[r];W[r,bi(hi[r])]+=f[r]
s.save('sire',B,W,'Костяная королева: модель из Meshy.',lambda r,g,b:(r>g*1.35)&(r>110)&(b>g*1.05))
