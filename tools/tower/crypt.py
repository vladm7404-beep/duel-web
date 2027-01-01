# Кладбищенские монстры из галереи: лёгкая модель и скелет по капсулам. python3 crypt.py имя…   картинка разметки /tmp/lab.png
import sys,os;os.environ.setdefault('RAT','1');sys.path[:0]=['/root/work/glb','/root/work/cc0','/root/work/np']
import numpy as np,pack
from PIL import Image,ImageDraw
sys.modules['gpack']=pack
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
    d='/root/work/np/'+n;os.makedirs(d,exist_ok=True);os.makedirs('/tmp/pk',exist_ok=True)
    if os.path.exists(d+'/idx_o.bin') and 'заново' not in sys.argv:return Mod(d)
    P,U,I=load(src);N=norm(P,I);im=Image.open(f'/root/work/cc0/{src}/c.img').convert('RGB')
    if len(I)>20000:p,nn,u,i,A,Q=bake(P,U,N,I,im,tri,S);Image.fromarray(A).save(d+'/c_full.png');Image.fromarray(Q).save(d+'/n_full.png')
    else:p,nn,u,i=P,N,U,I;im.save(d+'/c_full.png');Image.open(f'/root/work/cc0/{src}/n.img').convert('RGB').save(d+'/n_full.png')
    for a,f,t in((p,'pos','<f4'),(nn,'nrm','<f4'),(u,'uv','<f4'),(i,'idx','<u4')):np.asarray(a).astype(t).tofile(f'{d}/{f}_o.bin')
    Image.new('RGB',(64,64),(255,165,40)).save(d+'/m_full.png');return Mod(d)
pack.TEX={'c':1024,'m':64,'n':512}
c01=lambda x:np.clip(x,0,1)
# суставы: R это x<0. (x,y) или (x,y,z); без z он берётся по самой модели
M={
'brev':('Bone_Reaver','Костяной потрошитель',9500,dict(head=(0,.62,.1),S=((-.27,.47),(.27,.47)),E=((-.47,.16),(.47,.16)),H=((-.54,-.15),(.54,-.15)),hip=((-.22,.26),(.22,.26)),k=((-.26,-.19),(.26,-.19)),f=((-.34,-.7),(.34,-.7)),r=(.14,.2,.17,.1,.1),hips=(0,.22,-.02),chest=(0,.42,0),more=(('hips',(0,.1,.05),(0,-.7,.05),.14),('foreR',(-.55,-.2),(-.6,-.55),.12),('foreL',(.55,-.2),(.6,-.55),.12)))),
'scrp':('Scythe_Reaper','Ночной убийца',9500,dict(head=(0,.6,.1),S=((-.2,.58),(.2,.6)),E=((-.45,.52),(.48,.63)),H=((-.66,.44),(.65,.67)),hip=((-.06,.1),(.11,.07)),k=((-.38,.03),(.05,-.33)),f=((-.18,-.25),(-.25,-.72)),r=(.18,.22,.17,.1,.11),hips=(.04,.15,-.02),chest=(.01,.38,0),more=(('foreR',(-.68,.42),(-.88,.05),.07),('foreR',(-.9,.05),(-.86,-.5),.12),('foreL',(.66,.66),(.88,.35),.07),('foreL',(.92,.3),(.86,-.22),.12)))),
'shrp':('Shadow_Reaper','Серповщик',9000,dict(head=(.02,.56,.1),S=((-.2,.47),(.22,.47)),E=((-.33,.28),(.35,.28)),H=((-.44,.14),(.48,.14)),hip=((-.1,-.03),(.15,-.03)),k=((-.3,-.38),(.35,-.34)),f=((-.43,-.82),(.4,-.84)),r=(.2,.22,.18,.1,.12),hips=(.02,.05,0),chest=(.02,.3,0),more=(('foreR',(-.36,.0),(-.7,.52),.09),('foreR',(-.72,.5),(-.86,.3),.16),('foreL',(.4,.0),(.7,.52),.09),('foreL',(.72,.5),(.86,.3),.16)))),
'ironb':('Ironbone_Wraith_Knight','Железный костяк',8500,dict(head=(0,.63,.0),S=((-.18,.56),(.18,.56)),E=((-.45,.55),(.45,.55)),H=((-.71,.54),(.71,.54)),hip=((-.09,.05),(.09,.05)),k=((-.115,-.4),(.115,-.4)),f=((-.145,-.84),(.145,-.84)),r=(.17,.2,.17,.1,.09),hips=(0,.12,-.01),chest=(0,.33,-.01))),
'shbow':('Shadowbow_Sentinel','Теневой лучник',8500,dict(head=(-.03,.6,.02),S=((-.2,.48),(.22,.47)),E=((-.23,.2),(.27,.16)),H=((-.23,-.03),(.21,-.08)),hip=((-.09,-.1),(.13,-.1)),k=((-.06,-.42),(.18,-.43)),f=((-.12,-.8),(.19,-.87)),r=(.2,.22,.17,.09,.1),hips=(.01,0,0),chest=(.01,.28,-.02),bow=((-.645,-.38,.31),(.62,.59,.01),(.24,-.1,.25),(-.01,.1,.16)))),
'behe':('Infernal_Obsidian_Behemoth','Обсидиановый бегемот',10000,dict(head=(-.16,.47,.3),S=((-.42,.44),(.34,.42)),E=((-.58,.13),(.56,.07)),H=((-.74,-.33),(.7,-.42)),hip=((-.22,-.1),(.08,-.1)),k=((-.35,-.38),(.24,-.45)),f=((-.32,-.72),(.35,-.84)),r=(.27,.34,.2,.17,.17),hips=(-.07,-.05,-.12),chest=(-.07,.25,-.08))),
'grvc':('Graveborn_Colossus','Могильный колосс',9000,dict(head=(.03,.48,.15),S=((-.37,.36),(.42,.36)),E=((-.52,.03),(.54,.03)),H=((-.53,-.42),(.52,-.42)),hip=((-.17,-.15),(.2,-.15)),k=((-.24,-.5),(.24,-.5)),f=((-.29,-.84),(.27,-.84)),r=(.27,.33,.2,.16,.15),hips=(.02,-.05,-.02),chest=(.02,.22,-.05),back=1)),
'gosh':('Boneveil_Goblin_Shaman','Старший шаман',8000,dict(head=(0,.58,.05),S=((-.21,.48),(.21,.48)),E=((-.5,.24),(.5,.24)),H=((-.72,.03),(.72,.03)),hip=((-.11,-.15),(.11,-.15)),k=((-.18,-.55),(.18,-.55)),f=((-.21,-.84),(.21,-.84)),r=(.24,.22,.2,.1,.09),hips=(0,-.05,-.02),chest=(0,.25,-.03))),
'ggol':('Azure_Crag_Golem','Скальный голем',8500,dict(head=(.24,.52,.12),S=((-.3,.5),(.6,.45)),E=((-.48,.12),(.76,.05)),H=((-.6,-.45),(.8,-.3)),hip=((.04,-.18),(.36,-.18)),k=((-.14,-.45),(.44,-.45)),f=((-.22,-.76),(.5,-.76)),r=(.27,.33,.17,.18,.16),hips=(.2,-.1,-.02),chest=(.2,.25,-.05))),
'revn':('Rotting_Revenant','Мертвяк',6500,dict(head=(0,.66,.1),S=((-.24,.6),(.26,.6)),E=((-.38,.27),(.42,.27)),H=((-.51,-.02),(.5,-.02)),hip=((-.12,-.05),(.13,-.05)),k=((-.24,-.43),(.25,-.43)),f=((-.26,-.84),(.33,-.84)),r=(.19,.2,.15,.085,.1))),
'flay':('The_Flayed_Horror','Ободранный',6500,dict(head=(-.02,.64,.34),S=((-.28,.68),(.27,.68)),E=((-.66,.46),(.56,.42)),H=((-.85,.17),(.78,.17)),hip=((-.28,.08),(.12,.06)),k=((-.53,-.2),(.48,-.2)),f=((-.68,-.78),(.37,-.78)),r=(.19,.24,.16,.09,.12),hips=(-.08,.12,-.15),chest=(-.03,.35,0))),
'blig':('The_Blight_Colossus','Гнойный громила',7500,dict(head=(.17,.7,.1),S=((-.32,.64),(.37,.62)),E=((-.5,.3),(.47,.24)),H=((-.54,-.08),(.6,.0)),hip=((-.13,-.08),(.17,-.08)),k=((-.22,-.42),(.33,-.42)),f=((-.3,-.82),(.35,-.82)),r=(.23,.26,.13,.13,.13),hips=(.02,.05,-.03),chest=(0,.3,-.05))),
'hagg':('Pustule_Wraith','Вопящая старуха',7500,dict(head=(.13,.62,.08),S=((-.25,.58),(.28,.55)),E=((-.49,.43),(.39,.27)),H=((-.47,.16,.38),(.52,.02)),hip=((-.19,0),(.16,0)),k=((-.36,-.42),(.33,-.42)),f=((-.5,-.84),(.37,-.84)),r=(.2,.22,.17,.085,.11),hips=(-.03,.05,-.2),chest=(0,.3,-.14))),
'ragg':('The_Ragged_Colossus','Палач',7500,dict(head=(.1,.68,.1),S=((-.3,.48),(.39,.48)),E=((-.4,.14),(.5,.14)),H=((-.39,-.2),(.52,-.16)),hip=((-.13,-.15),(.2,-.15)),k=((-.17,-.5),(.3,-.5)),f=((-.18,-.8),(.33,-.8)),r=(.27,.3,.15,.12,.13),hips=(.04,-.05,-.08),chest=(.03,.25,-.1),axe=1)),
'arca':('ArceniaSkeletonArcher3D','Лучник мёртвых',7500,dict(head=(-.16,.64,-.14),S=((-.4,.53),(.06,.55)),E=((-.53,.3),(.12,.2)),H=((-.24,.2,.06),(.2,.0,.2)),hip=((-.27,-.08),(-.04,-.08)),k=((-.38,-.42),(.06,-.44)),f=((-.44,-.82),(.17,-.82)),r=(.16,.19,.15,.07,.09),hips=(-.16,.05,-.12),chest=(-.17,.2,-.14),bow=((-.07,-.68,.1),(.42,.88,.3),(.2,0,.22),(-.05,.15,.14)),arrow=((-.06,.16,.13),(.6,-.16,.42)))),
'arcb':('skeleton_archer_model','Чёрный лучник',7500,dict(head=(-.12,.64,.02),S=((-.42,.52),(.08,.52)),E=((-.46,.15),(.15,.18)),H=((-.5,-.1),(.17,-.08)),hip=((-.28,-.08),(-.02,-.08)),k=((-.33,-.42),(.03,-.42)),f=((-.28,-.84),(.1,-.84)),r=(.16,.18,.15,.07,.09),hips=(-.15,.05,0),chest=(-.15,.2,-.02),bow=((-.62,-.4,.3),(.65,.59,.2),(.17,-.08,.25),(0,.1,.2))))}
def auto(P,q):
    if len(q)==3:return list(q)
    m=(abs(P[:,0]-q[0])<.07)&(abs(P[:,1]-q[1])<.05);z=P[m,2];return [q[0],q[1],float((np.percentile(z,8)+np.percentile(z,92))/2) if len(z) else 0.]
def human(n):
    src,t,tri,c=M[n];s=prep(src,n,tri);P=s.P;x,y,z=P.T;g=lambda k,i:auto(P,c[k][i]);hp=list(c.get('hips',(0,.05,-.02)));ch=list(c.get('chest',(0,.2,-.02)));hd=list(c['head']);J={}
    for i,S in enumerate('RL'):
        for k in('S','E','H','hip','k','f'):J[k+S]=g(k,i)
    B=[['hips',-1,hp],['chest',0,ch],['head',1,hd]]
    for S in'RL':i=len(B);B+=[['sh'+S,1,J['S'+S]],['arm'+S,i,J['S'+S]],['fore'+S,i+1,J['E'+S]]]
    for S in'RL':i=len(B);B+=[['leg'+S,0,J['hip'+S]],['shin'+S,i,J['k'+S]],['foot'+S,i+1,J['f'+S]]]
    if 'bow' in c:B+=[['bow',[b[0] for b in B].index('foreL'),list(c['bow'][2])]]
    nm=[b[0] for b in B];ix={k:i for i,k in enumerate(nm)};A=np.array;r=c['r'];neck=A(hd)*.35+A([(J['SR'][0]+J['SL'][0])/2,(J['SR'][1]+J['SL'][1])/2,(J['SR'][2]+J['SL'][2])/2])*.65
    ext=lambda a,b,l:(A(b)+(A(b)-A(a))/np.linalg.norm(A(b)-A(a))*l)
    C=[('hips',A(hp)+[0,-.06,0],A(hp)+[0,.08,0],r[0]),('chest',A(ch),neck,r[1]),('head',hd,A(hd)+[0,.16,.06],r[2])]
    for S in'RL':C+=[('arm'+S,J['S'+S],J['E'+S],r[3]),('fore'+S,J['E'+S],J['H'+S],r[3]*.95),('fore'+S,J['H'+S],ext(J['E'+S],J['H'+S],.2),r[3]*1.25),('leg'+S,J['hip'+S],J['k'+S],r[4]),('shin'+S,J['k'+S],J['f'+S],r[4]*.9),('foot'+S,J['f'+S],A(J['f'+S])+[0,-.07,.14],r[4]*.7)]
    for k,a,b,q in c.get('more',()):C+=[(k,auto(P,a),auto(P,b),q)]
    D=np.stack([seg(P,a,b)/q for _,a,b,q in C],1);L=A([ix[k[0]] for k in C])[D.argmin(1)]
    kill=np.zeros(len(P),bool)
    if n=='scrp':L[(L==ix['foreL'])&(y<-.08)&(x<.8)]=ix['hips']
    if n=='behe':L[((z>.33)&(y>.2)&(x<.2)|(z>.12)&(y>.42)&(x<.12)&(x>-.5))&(L!=ix['armR'])&(L!=ix['armL'])]=ix['head']
    if c.get('back'):L[((y>.5)&(z<.02)&(np.abs(x-.02)>.12))|(y>.66)&(z<.0)]=ix['chest']
    if c.get('axe'):
        a,b=A((-.27,.22,-.62)),A((-.58,-.66,.42));q=(seg(P,a,b)<.062)&~((L==ix['foreR'])&(seg(P,J['ER'],ext(J['ER'],J['HR'],.14))<.12));q|=(y<-.5)&(x<-.4);L[q]=ix['foreR'];axe=q
    if 'bow' in c:
        a,b,h,k=map(A,c['bow']);st=np.minimum(seg(P,a,k),seg(P,b,k)) if n=='arca' else seg(P,a,b);hand=np.linalg.norm(P-A(J['HR']),axis=1)<.1
        # дужка лука: дуга от хвата к концам, наружу от тетивы
        ax_=(b-a)/np.linalg.norm(b-a);o=h-a;out=o-ax_*(o@ax_);dep=np.linalg.norm(out);out/=dep;v=P-a;tt=v@ax_/np.linalg.norm(b-a);w_=v@out;side=np.linalg.norm(v-np.outer(v@ax_,ax_)-np.outer(w_,out),axis=1);arc=dep*(1-np.abs(2*tt-1)**2.0)
        lhand=np.linalg.norm(P-A(J['HL']),axis=1)<.085
        bw=(tt>-.05)&(tt<1.05)&(side<.075)&(np.abs(w_-arc)<(.13 if n=='arca' else .12))&~lhand
        if n=='arca':
            bw&=(x>.24)|(y<-.1)&(z>.03)&(x>.0)|(y<-.36)&(z>.03);aw=seg(P,*c['arrow'])<.03;aw&=~hand|(x>-.1);kill=((st<.02)&~hand&(z>.06))|(aw&~lhand)|((x>.4)&(y<.05)&(z>.25));bw&=~kill
        else:bw&=(x>.2)|(z>.16);kill=(st<.022)&~bw&((z>.13)|(x>.2))
        if n=='shbow':s2=seg(P,A((-.56,-.35,.31)),A((.58,.49,.03)));kill=(s2<.045)&((x<-.17)|(x>.33)&(y>.15))&~((x<-.17)&(y<-.3)&(s2>.012))&~((x>.5)&(s2>.02))&(x>-.42);q=(L==ix['foreL'])&((y<-.2)|(z<.06)&(y<.05));L[q]=ix['hips'];bw&=~kill
        if n=='arcb':q=(x>.27)&(y>.05);kill|=q&(st<.045)&(x<.5);bw|=q&~kill;kill|=(st<.05)&(x>.215)&(x<.5)&(y>.2)
        if n=='arca':kill|=(seg(P,*c['arrow'])<.05)&(x>-.06)&(x<.14)&(z>.1)&~lhand
        L[bw]=ix['bow']
    if not('bow' in c):L=s.islands(L,len(B),30,10)
    else:
        L0=L.copy();L=s.islands(L,len(B),14,8)
    if kill.any():s.I=s.I[~kill[s.I].any(1)];print('убрано',int(kill.sum()))
    return s,B,L,ix,C
COL=np.array([[200,200,200],[240,200,60],[255,90,90],[90,90,90],[80,160,255],[0,230,255],[90,90,90],[255,120,255],[180,60,255],[80,220,80],[20,140,60],[220,255,120],[255,150,40],[170,90,20],[255,230,160],[255,255,255],[255,0,0],[0,255,160],[120,120,255],[200,120,160]])
def pic(s,B,L):
    S=560;im=np.full((S,S*2,3),40,'u1');I=s.I;rng=np.random.default_rng(0);P=s.P;ar=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1);t=I[rng.choice(len(I),260000,p=ar/ar.sum())];r=rng.random((len(t),2));r=np.where(r.sum(1,keepdims=True)>1,1-r,r);p=P[t[:,0]]+(P[t[:,1]]-P[t[:,0]])*r[:,:1]+(P[t[:,2]]-P[t[:,0]])*r[:,1:];C=COL[L[t[:,0]]];n=s.N[t[:,0]]
    for e,(a,d,o) in enumerate(((0,2,p[:,2]),(2,0,p[:,0]))):
        od=np.argsort(o);X=(e*S+S/2+p[od,a]*275).astype(int).clip(0,S*2-1);Y=(S/2-p[od,1]*275).astype(int).clip(0,S-1);im[Y,X]=(C[od]*(.45+.55*np.abs(n[od,d]))[:,None]).astype('u1')
    o=Image.fromarray(im);D=ImageDraw.Draw(o)
    for b in B:
        for e,a in((0,0),(1,2)):
            X,Y=e*S+S/2+b[2][a]*275,S/2-b[2][1]*275;D.ellipse((X-3,Y-3,X+3,Y+3),outline='white')
            if b[1]>=0:q=B[b[1]][2];D.line((X,Y,e*S+S/2+q[a]*275,S/2-q[1]*275),fill='white')
    return o
def out(n,s,B,L,k,glow,note):
    N=len(B);up=('arm','for','bow');nm=[b[0] for b in B];bad=np.zeros((N,N),bool)
    for a in range(N):
        for b in range(N):
            A_,B_=nm[a],nm[b];u,v=A_[:3] in up,B_[:3] in up
            if u!=v:bad[a,b]=not({A_,B_}&{'armR','armL'} and 'chest' in(A_,B_))
            elif u and v:bad[a,b]=A_[-1]!=B_[-1] and 'bow' not in(A_,B_)
    s.cut(L,bad);W=np.eye(N)[L];W=s.smooth(W,k);R_=[i for i,q in enumerate(nm) if q=='bow']
    for i in R_:q=L==i;W[q]=0;W[q,i]=1
    s.save(n,B,W,note+' (общая галерея Meshy, CC0).',lambda r,g,b:(r>250)&(g<3)&(b>250));a=np.asarray(Image.open(s.d+'/c_full.png').convert('RGB').resize((1024,1024))).astype(float);m=glow(*a.transpose(2,0,1));Image.fromarray((a*m[...,None]).clip(0,255).astype('u1')).resize((512,512)).save(f'/home/claude/bashnya/{n}_e.jpg',quality=84)
GL={'scrp':lambda r,g,b:c01((g-r-40)/50)*c01((g-90)/60),'behe':lambda r,g,b:c01((r-b-70)/60)*c01((r-130)/60),'grvc':lambda r,g,b:c01((b-r-25)/35)*c01((b-90)/50),'ggol':lambda r,g,b:c01((b-r-40)/50)*c01((b-110)/60),'ragg':lambda r,g,b:c01((r-g-70)/50)*c01((r-150)/50),'blig':lambda r,g,b:c01((r-b-75)/50)*c01((g-95)/50)*.5,'arca':lambda r,g,b:c01((b-r-45)/40)*c01((b-120)/50)}
if __name__=='__main__':
    ims=[]
    for n in [a for a in sys.argv[1:] if a in M] or list(M):
        s,B,L,ix,C=human(n);print(n,{k:int((L==i).sum()) for k,i in ix.items()});ims.append((n,pic(s,B,L)));out(n,s,B,L,9 if n!='hagg' else 14,GL.get(n,lambda r,g,b:r*0),M[n][1])
    w=Image.new('RGB',(1120*2,570*((len(ims)+1)//2)))
    for i,(n,m) in enumerate(ims):ImageDraw.Draw(m).text((6,4),n,fill='white');w.paste(m,(i%2*1120,i//2*570))
    w.save('/tmp/lab.png')
