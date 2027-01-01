# Оставляет от тяжёлой модели только то, что видно спереди и с боков: python3 -I cull.py Откуда Куда
import numpy as np,sys,os,shutil
a,b=sys.argv[1:3];W='/root/work/cc0/';A=W+a+'/';B=W+b+'/';os.makedirs(B,exist_ok=True)
P=np.fromfile(A+'pos.bin','<f4').reshape(-1,3);U=np.fromfile(A+'uv.bin','<f4').reshape(-1,2);I=np.fromfile(A+'idx.bin','<u4').reshape(-1,3)
F=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);ar=np.linalg.norm(F,axis=1);F/=np.maximum(ar,1e-20)[:,None];C=P[I].mean(1);r=np.random.default_rng(3);cs=np.cumsum(ar);n=14000000;k=np.searchsorted(cs,r.random(n)*cs[-1]).clip(0,len(I)-1);q=r.random((n,2)).astype('f4');m=q.sum(1)>1;q[m]=1-q[m];S=P[I[k,0]]+(P[I[k,1]]-P[I[k,0]])*q[:,:1]+(P[I[k,2]]-P[I[k,0]])*q[:,1:]
S=np.r_[S,C];k=np.r_[k,np.arange(len(I))];keep=np.zeros(len(I),bool);R=1300
for yaw in (-80,-60,-40,-20,0,20,40,60,80):
    for pit in (-32,-8,10):
        y,e=np.deg2rad(yaw),np.deg2rad(pit);d=np.array([np.sin(y)*np.cos(e),np.sin(e),np.cos(y)*np.cos(e)]);rt=np.cross([0,1,0],d);rt/=np.linalg.norm(rt);up=np.cross(d,rt);u=((S@rt)/2.9*R+R/2).astype('i4').clip(0,R-1);v=((S@up)/2.9*R+R/2).astype('i4').clip(0,R-1);z=(S@d).astype('f4');px=v.astype('i8')*R+u;Z=np.full(R*R,-9.,'f4');np.maximum.at(Z,px,z);ok=(z>Z[px]-.005)&((F[k]@d)>.03);keep[k[ok]]=1
    print(yaw,round(keep.mean(),3),round(ar[keep].sum()/ar.sum(),3),flush=True)
I[keep].astype('<u4').tofile(B+'idx.bin')
for f in('pos.bin','uv.bin','c.img','m.img','n.img'):
    if os.path.exists(A+f):shutil.copy(A+f,B+f)
