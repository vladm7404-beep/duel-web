# два новых рядовых врага из галереи: пустой доспех (hollow) и жнец (reap). Перенос картинки на лёгкую модель, потом скелет
import sys,os;os.environ.setdefault('RAT','1');sys.path[:0]=['/root/work/glb','/root/work/cc0','/root/work/np']
import numpy as np,pack
from PIL import Image
sys.modules['gpack']=pack
from importlib.machinery import SourceFileLoader
from clus import load
from bake import bake
from pack import *
Image.MAX_IMAGE_PIXELS=None
def norm(P,I):
    w=np.unique((P*20000).round().astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True)[1].reshape(-1);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((w.max()+1,3))
    for k in range(3):
        for a in range(3):N[:,a]+=np.bincount(w[I[:,k]],f[:,a],len(N))
    return (N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12))[w].astype('<f4')
def prep(src,n,tri,S=1024):
    d='/root/work/np/'+n;os.makedirs(d,exist_ok=True);os.makedirs('/tmp/pk',exist_ok=True);P,U,I=load(src);N=norm(P,I);p,nn,u,i,A,Q=bake(P,U,N,I,Image.open(f'/root/work/cc0/{src}/c.img').convert('RGB'),tri,S)
    for a,f,t in((p,'pos','<f4'),(nn,'nrm','<f4'),(u,'uv','<f4'),(i,'idx','<u4')):a.astype(t).tofile(f'{d}/{f}_o.bin')
    Image.fromarray(A).save(d+'/c_full.png');Image.fromarray(Q).save(d+'/n_full.png');Image.new('RGB',(64,64),(255,150,60)).save(d+'/m_full.png');return Mod(d)
pack.TEX={'c':1024,'m':64,'n':512}
g=lambda v,s:[s*v[0],v[1],v[2]]
def done(s,n,B,L,note,k=8,glow=None):
    W=np.eye(len(B))[L];W=s.smooth(W,k);s.save(n,B,W,note,lambda r,g,b:(r>250)&(g<3)&(b>250));a=np.asarray(Image.open(s.d+'/c_full.png')).astype(float);r,gg,b=a.transpose(2,0,1);m=glow(r,gg,b);Image.fromarray((a*m[...,None]).clip(0,255).astype('u1')).resize((512,512)).save(f'/home/claude/bashnya/{n}_e.jpg',quality=84);print('свет',m.mean())
c=lambda x:np.clip(x,0,1)
# доспех
s=prep('Voidspike_Battlegear','holl',5200);x,y,z=s.P.T;ax=abs(x);S_,E,H=(.27,.74,-.02),(.42,.46,-.01),(.5,.15,.03);hip,kn,ft=(.13,.06,0),(.18,-.36,0),(.19,-.86,0)
B=[['hips',-1,[0,.2,0]],['chest',0,[0,.34,0]],['head',1,[0,.9,0]]]
for q,w in(('R',-1),('L',1)):i=len(B);B+=[['sh'+q,1,g(S_,w)],['arm'+q,i,g(S_,w)],['fore'+q,i+1,g(E,w)]]
for q,w in(('R',-1),('L',1)):i=len(B);B+=[['leg'+q,0,g(hip,w)],['shin'+q,i,g(kn,w)],['foot'+q,i+1,g(ft,w)]]
ix={b[0]:i for i,b in enumerate(B)};L=np.where(y>.3,1,0)
for q,w in(('R',-1),('L',1)):
    sd=w*x>0;arm=sd&(ax>.235+.0*y)&(ax>.235+.35*np.clip(.62-y,0,.3)*.35)&(y>.1)&~((y<.4)&(ax<.36));u=(np.c_[ax,y]-np.array(S_[:2]))@(np.array(E[:2])-np.array(S_[:2]))/np.linalg.norm(np.array(E[:2])-np.array(S_[:2]));L[arm]=ix['arm'+q];L[arm&(u>np.hypot(E[0]-S_[0],E[1]-S_[1]))]=ix['fore'+q]
    L[sd&(y<.02)]=ix['leg'+q];L[sd&(y<kn[1])]=ix['shin'+q]
L=s.islands(L,len(B),25,8);print({k:int((L==i).sum()) for k,i in ix.items()});done(s,'holl',B,L,'Пустой доспех (Voidspike Battlegear, общая галерея, CC0).',6,lambda r,g,b:c((b-g-45)/40)*c((b-90)/60))
# жнец
s=prep('Ember_Wraith','reap',5600);x,y,z=s.P.T;ax=abs(x);S_,E=(.2,.62,0),(.45,.6,0)
B=[['hips',-1,[0,.15,0]],['chest',0,[0,.3,0]],['head',1,[0,.66,0]]]
for q,w in(('R',-1),('L',1)):i=len(B);B+=[['sh'+q,1,g(S_,w)],['arm'+q,i,g(S_,w)],['fore'+q,i+1,g(E,w)]]
B+=[['hem',0,[0,-.25,0]]];ix={b[0]:i for i,b in enumerate(B)};L=np.where(y>.22,1,0);L[(y>.67)&(ax<.2)]=2;L[(y<-.25)]=ix['hem']
for q,w in(('R',-1),('L',1)):
    m=(w*x>0)&((ax>.24)&(y>.5)|(ax>.25+.0*y)&(y<=.5)&(ax>.25+.14*np.clip(.5-y,0,1)*1.0));L[m]=ix['arm'+q];L[m&(ax>E[0])]=ix['fore'+q]
L=s.islands(L,len(B),25,8);print({k:int((L==i).sum()) for k,i in ix.items()});done(s,'reap',B,L,'Жнец (Ember Wraith, общая галерея, CC0).',9,lambda r,g,b:c((r-b-70)/60)*c((r-130)/60))
