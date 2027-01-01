# Клинки и щиты из коллекции -> оружие игры: python3 mk.py имя…
import sys,os,subprocess,base64,numpy as np
sys.path.insert(0,'/root/work/cc0')
from PIL import Image
from bake import bake
Image.MAX_IMAGE_PIXELS=None;os.makedirs('/tmp/pk',exist_ok=True);O='/home/claude/bashnya/'
# папка, угол, хват (x,y), длина в метрах, грани, порог свечения
N={'demo':('Demon_Shield',0,(0,0),.84,7000,95),'gem':('Celestial_Prism',0,(0,0),1,2400,60),'coin':('Tower_Coin',0,(0,0),1,700,60),'night':('Obsidian_Nightblade',0,(0,-.48),1.05,5000,999),'plague':('Plague_Sword',213.26,(-.04,-.63),1.0,6500,95),'thorn':('Bloodthorn_Reaver',0,(0,-.52),1.1,6000,90),'great':('Bloodthorn_Greatsword',180,(0,-.68),1.2,5000,70),
 'rift':('Riftbound_Mythic_Sword_3D',180,(0,-.65),1.15,6000,75),'doom':('Crimson_Doomblade',180,(0,-.65),1.15,5000,80),'necro':('Necrotic_Reaver',-90,(.16,-.38),.98,6500,95),'moon':('Crimson_Moon_Reaper',0,(0,-.35),1.18,7000,100),
 'phoen':('Infernal_Phoenix_Aegis',0,(0,0),.82,7000,90),'wrai':('Wraithbone_Bulwark',0,(0,0),.82,7000,60),'abys':('bulwark_of_the_abyss_3d',0,(0,0),.84,7000,60),
 'cind':('balrogs_cinderplate_3d',0,(0,0),1.9,9000,90),'void':('Voidspike_Battlegear',0,(0,0),1.9,12000,60),'brac':('Crimson_Ivory_Gauntlets',0,(0,0),1.9,9000,999),
 'tomea':('Floating_Magic_Book',0,(0,0),1.9,9000,70),
 'tomeb':('Grimoire_of_the_Watching_Abyss',0,(0,0),1.9,11000,95),
 'tomec':('Brown_Spellbook',0,(0,0),1.9,9000,110),'tomed':('The_Grimoire_of_the_Wyrm_s_Eye',0,(0,0),1.9,10000,95),
 'tomee':('The_Watcher_s_Grimoire',0,(0,0),1.9,11000,95),
 'pmana':('Celestial_Alchemy',0,(0,0),1.9,7000,95),'pspeed':('Celestial_Alchemy',0,(0,0),1.9,7000,95),'ppower':('Celestial_Alchemy',0,(0,0),1.9,7000,95),'pheal':('Crimson_Reliquary',0,(0,0),1.9,8000,95),
 'lava':('i_want_only_the_sword_in_the_image_same',180,(0,-.62),1.1,6500,95),
 'jade':('dark_blade_3d',180,(0,-.68),1.08,6500,90),'wyrm':('Moonlit_Wyrmblade',0,(0,-.5),1.12,6500,999),
 'sick':('Thornreaper',-33,(.13,-.58),1.0,7000,95),'onyx':('Celestial_Onyx_Revolver',0,(.7,-.2),.37,7000,80),'infer':('Infernal_Carvings_Revolver',0,(.76,-.19),.38,7000,999),'skulr':('Crimson_Skull_Revolver',0,(.69,-.18),.37,7000,100),
 'thread':('Crimson_Thread_in_the_Dark',-137.6,(.04,-.71),1.2,6000,110),'kat':('Shadow_Katana',-21.7,(-.01,-.67),1.15,6000,999),'viol':('Create_only_the_weapon_no_character',180,(0,-.68),1.12,15000,90),
 'sent':('Crimson_Sentinel_Shield',0,(0,0),.86,7000,100),'horn':('Bloodhorn_Reaver',0,(0,-.38),1.05,7500,110),'emer':('Emerald_Nightblade',0,(.04,-.52),.95,7000,80),'rose':('Blue_Rose_Sniper',0,(.54,-.1),1.2,8000,999),'wing':('Winged_Assault_Rifle',0,(.24,-.2),.8,9000,999),
 'ldag':('fantasy_lava_dagger_lowpoly',180,(0,-.68),.85,6000,90),'hroot':('Bloodroot_Harbinger',90,(0,-.3),2.05,9000,95),'hvoid':('Voidfang_Halberd',90,(0,-.3),2.05,9000,95),'hash':('Ashen_Doomblade',-90,(0,-.3),2.05,9000,80),'hcha':('Hellforged_Chainblade',90,(0,-.35),1.95,9000,95),
 'eyeb':('1Eye',0,(0,0),.5,6000,90)}
FORE={'rose':(-.15,-.03),'wing':(-.68,-.13)}
def clip(P,U,M,I,f):
    # ровный срез: треугольники на границе делятся, а не выбрасываются. f>0 остаётся
    d=f(P);k=(d[I]>0).sum(1);out=[I[k==3]];nP,nU,nM=[P],[U],[M];n=len(P)
    for c in(1,2):
        T=I[k==c];s_=d[T]>0;a=np.where(s_,0,1).argmin(1) if c==1 else np.where(s_,1,0).argmin(1);r=np.arange(len(T));A,B,C=T[r,a],T[r,(a+1)%3],T[r,(a+2)%3];tb,tc=[(d[A]/(d[A]-d[X]))[:,None] for X in(B,C)]
        for X,t in((B,tb),(C,tc)):nP.append(P[A]+(P[X]-P[A])*t);nU.append(U[A]+(U[X]-U[A])*t);nM.append(M[A]+(M[X]-M[A])*t)
        b0=n+np.arange(len(T));c0=b0+len(T);n+=2*len(T);out+=[np.stack([A,b0,c0],1)] if c==1 else [np.stack([b0,B,C],1),np.stack([b0,C,c0],1)]
    P,U,M,I=np.concatenate(nP),np.concatenate(nU),np.concatenate(nM),np.concatenate(out);q,I=np.unique(I,return_inverse=True);return P[q].astype('<f4'),U[q].astype('<f4'),M[q].astype('<f4'),I.reshape(-1,3).astype('<u4')
PART={'pmana':(-9,-.4),'pspeed':(-.4,.3),'ppower':(.3,9)} # склянки из одной модели
for n in sys.argv[1:] or N:
    d,a,g,L,tri,th=N[n];d='/root/work/cc0/'+d;P=np.fromfile(d+'/pos.bin','<f4').reshape(-1,3);U=np.fromfile(d+'/uv.bin','<f4').reshape(-1,2);I=np.fromfile(d+'/idx.bin','<u4').reshape(-1,3)
    if n in PART:
        C=P[I].mean(1);x=C[:,0];gr=(x>-.4)&(((C-[-.01,-.56,0])**2).sum(1)<.392**2)|(x>-.4)&(x<np.where(C[:,1]>-.2,.2,np.where(C[:,1]<-.76,.34,.24)));I=I[gr if n in('pspeed','pheal') else (x<-.4) if n=='pmana' else (x>-.4)&~gr];uq,I=np.unique(I,return_inverse=True);I=I.reshape(-1,3);P,U=P[uq],U[uq];P=P-(P.min(0)+P.max(0))/2
    K_=1
    if n in('onyx','infer','skulr','rose','wing'):K_=.95/abs(P[:,1]).max();P=(np.stack([P[:,2],P[:,1],-P[:,0]],1)).astype('<f4')
    t=np.radians(a);P=P@np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]],'f4').T;P=(P*(.95/abs(P[:,1]).max())).astype('<f4')
    _,w=np.unique((P*30000).round().astype(np.int64),axis=0,return_inverse=True);w=w.reshape(-1);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);M=np.zeros((w.max()+1,3))
    for k in range(3):
        for b in range(3):M[:,b]+=np.bincount(w[I[:,k]],f[:,b],len(M))
    M/=np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-12)
    if n=='brac':P,U,N_,I=clip(P,U,M[w],I,lambda P:P[:,1]-.3*P[:,2]+.055);M,w=N_,np.arange(len(N_)) # только наручи: срез по краю нижней пластины
    im=Image.open(d+'/c.img').convert('RGB');im.thumbnail((4096,4096));img=np.asarray(im).copy()
    if n in ('plague','necro','phoen','wrai','abys','cind','void','brac','eyeb','sick','onyx','infer','skulr','horn','emer','sent','rose','wing','demo') or n[:4] in ('tome','pman','pspe','ppow','phea') and n!='tomea':p,v,u,i,A,Q=bake(P,U,M[w],I,img,tri,1024)
    else: # лёгкие модели: родная развёртка и родные картинки
        T_='/tmp/pk/w';os.makedirs(T_,exist_ok=True);P.tofile(T_+'/pos.bin');M[w].astype('<f4').tofile(T_+'/nrm.bin');U.tofile(T_+'/uv.bin');I.tofile(T_+'/idx.bin')
        if len(I)>tri+2000 and n!='thorn':
            print(subprocess.run(['/root/work/glb/dec',str(tri)],cwd=T_,capture_output=True,text=True).stdout.strip());r=lambda q,t,k:np.fromfile(f'{T_}/{q}_o.bin',t).reshape(-1,k);p,v,u,i=r('pos','<f4',3),r('nrm','<f4',3),r('uv','<f4',2),r('idx','<u4',3)
        else:p,v,u,i=P,M[w],U,I
        ok=lambda f:np.asarray(Image.open(f).convert('RGB').resize((1024,1024),Image.LANCZOS));A=ok(d+'/c.img');Q=ok(d+'/n.img')
    s=L/1.9/K_;p=(p-([0,g[1]*K_,-g[0]*K_] if K_!=1 else [g[0],g[1],0]))*s;tip=p[:,1].max();V=len(p);assert V<65536
    b=p.astype('<f4').tobytes()+v.astype('<f4').tobytes()+u.astype('<f4').tobytes()+i.astype('<u2').tobytes()
    open(O+f'x_{n}.js','w').write(f'// {d.split("/")[-1]}: модель из общей галереи Meshy, CC0.\nexport const V = {V}, F = {len(i)}, FORE = {[0]+[round(float(v),4) for v in((FORE[n][1]-g[1])*K_*s,(g[0]-FORE[n][0])*K_*s)] if n in FORE else 'null'}, TIP = {[0,{'rose':.117,'wing':.15}.get(n,round(float(tip*.72),4)),round(float(p[:,2].max()),4)] if K_!=1 else [0,round(float(tip),3),0]};\nexport const DATA = "{base64.b64encode(b).decode()}";\n')
    c=A.astype(float);mx,mn=c.max(2),c.min(2);m=np.clip((mx-mn-th)/60,0,1)*np.clip((mx-95)/70,0,1);E=(c*m[...,None]).clip(0,255).astype('u1')
    lum=c.mean(2);mr=np.zeros((1024,1024,3),'u1');mr[...,1]=np.clip(190-lum*.55,70,200);mr[...,2]=90
    for k,a_,z,q in (('c',A,1024,88),('n',Q,1024,86),('m',mr,256,85),('e',E,512,85)):
        t=Image.fromarray(a_).resize((z,z),Image.LANCZOS);t.save(f'{O}x_{n}_{k}.jpg',quality=q);t.resize((z//2,z//2),Image.LANCZOS).save(f'{O}s/x_{n}_{k}.jpg',quality=84)
    print(n,'верш',V,'граней',len(i),'остриё',round(float(tip),3),'светится',round(float((m>.3).mean()),3),p.min(0).round(2),p.max(0).round(2),flush=True)
