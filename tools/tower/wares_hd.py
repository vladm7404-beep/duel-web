# Подробные модели вещей для просмотра в магазине: родная развёртка, родные картинки, много граней. python3 hd.py имя…
import sys,os,subprocess,json,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None;s=open('/root/work/wares/mk.py').read();ns={};exec(s[s.index('N={'):s.index('\nfor n in sys.argv')],ns);N,PART=ns['N'],ns['PART']
O='/home/claude/bashnya/hd/';os.makedirs(O,exist_ok=True);BIG=('pmana','pspeed','ppower','cind','brac','coin','gem');meta=json.load(open(O+'hd.json')) if os.path.exists(O+'hd.json') else {}
for n in sys.argv[1:] or N:
    d,a,g,L,_,th=N[n];src=d;d='/root/work/cc0/'+d;P=np.fromfile(d+'/pos.bin','<f4').reshape(-1,3);U=np.fromfile(d+'/uv.bin','<f4').reshape(-1,2);I=np.fromfile(d+'/idx.bin','<u4').reshape(-1,3)
    if n in PART:
        C=P[I].mean(1);x=C[:,0];gr=(x>-.4)&(((C-[-.01,-.56,0])**2).sum(1)<.392**2)|(x>-.4)&(x<np.where(C[:,1]>-.2,.2,np.where(C[:,1]<-.76,.34,.24)));I=I[gr if n=='pspeed' else (x<-.4) if n=='pmana' else (x>-.4)&~gr];uq,I=np.unique(I,return_inverse=True);I=I.reshape(-1,3);P,U=P[uq],U[uq]
    if n=='brac':
        t=P*(.95/abs(P[:,1]).max());I=I[(t[I][:,:,1]*(N[n][3]/1.9)>-.04).all(1)];uq,I=np.unique(I,return_inverse=True);I=I.reshape(-1,3);P,U=P[uq],U[uq]
    if n in('onyx','infer','skulr','rose','wing'):P=np.stack([P[:,2],P[:,1],-P[:,0]],1)
    t=np.radians(a);P=P@np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]],'f4').T;lo,hi=P.min(0),P.max(0);P=((P-(lo+hi)/2)*(1.96/(hi-lo).max())).astype('<f4')
    _,w=np.unique((P*30000).round().astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True);w=w.reshape(-1);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);M=np.zeros((w.max()+1,3))
    for k in range(3):
        for b in range(3):M[:,b]+=np.bincount(w[I[:,k]],f[:,b],len(M))
    M/=np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-12);T='/tmp/pk/hd_'+n;os.makedirs(T,exist_ok=True);P.tofile(T+'/pos.bin');M[w].astype('<f4').tofile(T+'/nrm.bin');U.tofile(T+'/uv.bin');I.astype('<u4').tofile(T+'/idx.bin');F0=len(I)
    if F0>90000:print(subprocess.run(['/root/work/glb/dec','80000'],cwd=T,capture_output=True,text=True).stdout.replace('\n','; '));r=lambda q,t,k:np.fromfile(f'{T}/{q}_o.bin',t).reshape(-1,k);P,V,U,I=r('pos','<f4',3),r('nrm','<f4',3),r('uv','<f4',2),r('idx','<u4',3)
    else:V=M[w]
    subprocess.run(['rm','-rf',T]);U=U-np.floor(U.min(0));assert U.max()<=1.01,U.max();q=lambda a,lo,hi:np.round((a-lo)/(hi-lo)*65535).clip(0,65535).astype('<u2');V=V/np.maximum(1e-9,np.linalg.norm(V,axis=1,keepdims=True));wide=len(P)>65535
    b=q(P,-1,1).tobytes()+q(U,0,1).tobytes()+np.round(V*127).astype('i1').tobytes();b+=b'\0'*(-len(b)%4)+I.astype('<u4' if wide else '<u2').tobytes();open(O+n+'.bin','wb').write(b)
    c=Image.open(d+'/c.img').convert('RGB');Z=min(c.width,4096 if n in BIG else 2048);A=c.resize((Z,Z),Image.LANCZOS);pic='pots' if n in PART else n;im={'c':A,'n':Image.open(d+'/n.img').convert('RGB')}
    im['n']=im['n'].resize((min(im['n'].width,2048),)*2,Image.LANCZOS)
    x=np.asarray(c.resize((1024,1024),Image.LANCZOS)).astype(float);mx,mn=x.max(2),x.min(2);m=np.clip((mx-mn-th)/60,0,1)*np.clip((mx-95)/70,0,1);im['e']=Image.fromarray((x*m[...,None]).clip(0,255).astype('u1'))
    if os.path.exists(d+'/m.img'):im['m']=Image.open(d+'/m.img').convert('RGB').resize((1024,1024),Image.LANCZOS)
    for k,t in im.items():t.save(f'{O}{pic}_{k}.webp',quality={'c':88,'n':88,'e':80,'m':82}[k],method=5)
    mr=np.asarray(im['m']).reshape(-1,3).mean(0).round().astype(int).tolist() if 'm' in im else None;meta[n]=[len(P),len(I),int(wide),pic,int('m' in im)];json.dump(meta,open(O+'hd.json','w'))
    print(n,F0,'->',len(I),'верш',len(P),'бин',len(b)//1024,'К картинки',sum(os.path.getsize(f'{O}{pic}_{k}.webp') for k in im)//1024,'К; металл/шерох.',mr,'светится',round(float((m>.3).mean()),3),flush=True)
