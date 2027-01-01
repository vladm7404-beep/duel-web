# Клинки и щиты из коллекции -> оружие игры: python3 mk.py имя…
import sys,os,subprocess,base64,numpy as np
sys.path.insert(0,'/root/work/cc0')
from PIL import Image
from bake import bake
Image.MAX_IMAGE_PIXELS=None;os.makedirs('/tmp/pk',exist_ok=True);O='/home/claude/bashnya/'
# папка, угол, хват (x,y), длина в метрах, грани, порог свечения
N={'night':('Obsidian_Nightblade',0,(0,-.48),1.05,5000,999),'plague':('Plague_Sword',213.26,(-.04,-.63),1.0,6500,95),'thorn':('Bloodthorn_Reaver',0,(0,-.52),1.1,6000,90),'great':('Bloodthorn_Greatsword',180,(0,-.68),1.2,5000,70),
 'rift':('Riftbound_Mythic_Sword_3D',180,(0,-.65),1.15,6000,75),'doom':('Crimson_Doomblade',180,(0,-.65),1.15,5000,80),'necro':('Necrotic_Reaver',-90,(.16,-.38),.98,6500,95),'moon':('Crimson_Moon_Reaper',0,(0,-.35),1.18,7000,100),
 'phoen':('Infernal_Phoenix_Aegis',0,(0,0),.82,7000,90),'wrai':('Wraithbone_Bulwark',0,(0,0),.82,7000,60),'abys':('bulwark_of_the_abyss_3d',0,(0,0),.84,7000,60),
 'cind':('balrogs_cinderplate_3d',0,(0,0),1.9,9000,90),'void':('Voidspike_Battlegear',0,(0,0),1.9,12000,60),'brac':('Crimson_Ivory_Gauntlets',0,(0,0),1.9,9000,999),
 'tomea':('Floating_Magic_Book',0,(0,0),1.9,9000,70),
 'tomeb':('Grimoire_of_the_Watching_Abyss',0,(0,0),1.9,11000,95),
 'tomec':('Brown_Spellbook',0,(0,0),1.9,9000,110),'tomed':('The_Grimoire_of_the_Wyrm_s_Eye',0,(0,0),1.9,10000,95),
 'pmana':('Celestial_Alchemy',0,(0,0),1.9,7000,95),'pspeed':('Celestial_Alchemy',0,(0,0),1.9,7000,95),'ppower':('Celestial_Alchemy',0,(0,0),1.9,7000,95),'pheal':('Crimson_Reliquary',0,(0,0),1.9,8000,95),
 'eyeb':('1Eye',0,(0,0),.5,6000,90)}
PART={'pmana':(-9,-.4),'pspeed':(-.4,.3),'ppower':(.3,9)} # склянки из одной модели
for n in sys.argv[1:] or N:
    d,a,g,L,tri,th=N[n];d='/root/work/cc0/'+d;P=np.fromfile(d+'/pos.bin','<f4').reshape(-1,3);U=np.fromfile(d+'/uv.bin','<f4').reshape(-1,2);I=np.fromfile(d+'/idx.bin','<u4').reshape(-1,3)
    if n in PART:
        C=P[I].mean(1);x=C[:,0];gr=(x>-.4)&(((C-[-.01,-.56,0])**2).sum(1)<.392**2)|(x>-.4)&(x<np.where(C[:,1]>-.2,.2,np.where(C[:,1]<-.76,.34,.24)));I=I[gr if n in('pspeed','pheal') else (x<-.4) if n=='pmana' else (x>-.4)&~gr];uq,I=np.unique(I,return_inverse=True);I=I.reshape(-1,3);P,U=P[uq],U[uq];P=P-(P.min(0)+P.max(0))/2
    t=np.radians(a);P=P@np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]],'f4').T;P=(P*(.95/abs(P[:,1]).max())).astype('<f4')
    _,w=np.unique((P*30000).round().astype(np.int64),axis=0,return_inverse=True);w=w.reshape(-1);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);M=np.zeros((w.max()+1,3))
    for k in range(3):
        for b in range(3):M[:,b]+=np.bincount(w[I[:,k]],f[:,b],len(M))
    M/=np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-12)
    im=Image.open(d+'/c.img').convert('RGB');im.thumbnail((4096,4096));img=np.asarray(im).copy()
    if n in ('plague','necro','phoen','wrai','abys','cind','void','brac','eyeb') or n[:4] in ('tome','pman','pspe','ppow','phea') and n!='tomea':p,v,u,i,A,Q=bake(P,U,M[w],I,img,tri,1024)
    else: # лёгкие модели: родная развёртка и родные картинки
        T_='/tmp/pk/w';os.makedirs(T_,exist_ok=True);P.tofile(T_+'/pos.bin');M[w].astype('<f4').tofile(T_+'/nrm.bin');U.tofile(T_+'/uv.bin');I.tofile(T_+'/idx.bin')
        if len(I)>tri+2000 and n!='thorn':
            print(subprocess.run(['/root/work/glb/dec',str(tri)],cwd=T_,capture_output=True,text=True).stdout.strip());r=lambda q,t,k:np.fromfile(f'{T_}/{q}_o.bin',t).reshape(-1,k);p,v,u,i=r('pos','<f4',3),r('nrm','<f4',3),r('uv','<f4',2),r('idx','<u4',3)
        else:p,v,u,i=P,M[w],U,I
        ok=lambda f:np.asarray(Image.open(f).convert('RGB').resize((1024,1024),Image.LANCZOS));A=ok(d+'/c.img');Q=ok(d+'/n.img')
    s=L/1.9;p=(p-[g[0],g[1],0])*s;tip=p[:,1].max();V=len(p);assert V<65536
    if n=='brac': # нужны только наручи, без кистей
        i=i[(p[i][:,:,1]>-.04).all(1)];uq,i=np.unique(i,return_inverse=True);i=i.reshape(-1,3);p,v,u=p[uq],v[uq],u[uq];V=len(p)
    b=p.astype('<f4').tobytes()+v.astype('<f4').tobytes()+u.astype('<f4').tobytes()+i.astype('<u2').tobytes()
    open(O+f'x_{n}.js','w').write(f'// {d.split("/")[-1]}: модель из общей галереи Meshy, CC0.\nexport const V = {V}, F = {len(i)}, FORE = null, TIP = [0, {tip:.3f}, 0];\nexport const DATA = "{base64.b64encode(b).decode()}";\n')
    c=A.astype(float);mx,mn=c.max(2),c.min(2);m=np.clip((mx-mn-th)/60,0,1)*np.clip((mx-95)/70,0,1);E=(c*m[...,None]).clip(0,255).astype('u1')
    lum=c.mean(2);mr=np.zeros((1024,1024,3),'u1');mr[...,1]=np.clip(190-lum*.55,70,200);mr[...,2]=90
    for k,a_,z,q in (('c',A,1024,88),('n',Q,1024,86),('m',mr,256,85),('e',E,512,85)):
        t=Image.fromarray(a_).resize((z,z),Image.LANCZOS);t.save(f'{O}x_{n}_{k}.jpg',quality=q);t.resize((z//2,z//2),Image.LANCZOS).save(f'{O}s/x_{n}_{k}.jpg',quality=84)
    print(n,'верш',V,'граней',len(i),'остриё',round(float(tip),3),'светится',round(float((m>.3).mean()),3),p.min(0).round(2),p.max(0).round(2),flush=True)
