# Четвероногие: красный волк, волк Коргар, огненный пёс, боевой конь. Суставы по замерам quad0.py
import sys
from crypt import *
import crypt as CR
pack.TEX={'c':1024,'m':64,'n':1024}
if not os.path.exists('/root/work/cc0/q_hound/.s'):
    p='/root/work/cc0/q_hound/pos.bin';a=np.fromfile(p,'<f4')*np.float32(.85);a.tofile(p);open('/root/work/cc0/q_hound/.s','w').write('1')
def mk(b,F,H,T,rb=.28,rn=.22,rt=.09,rl=.085,rth=.13,neck=None):
    """b: hips,chest,neck,head,nose; F/H: лапы {R,L}: [плечо, локоть, запястье, конец]; T: хвост 4 точки"""
    B=[('hips',-1,b[0]),('chest',0,b[1]),('neck',1,b[2]),('head',2,b[3])];C=[('hips',(b[0][0],b[0][1]-.04,b[0][2]-.1),(b[0][0],b[0][1]-.04,b[0][2]+.22),rb),('chest',(b[1][0],b[1][1]-.06,b[1][2]-.14),(b[1][0],b[1][1]-.04,b[1][2]+.16),rb),('neck',b[2],b[3],rn),('head',b[3],b[4],rn*.9)]
    for s in 'RL':
        for k,par,L,r0 in(('f',1,F,rth),('h',0,H,rth*1.1)):
            i=len(B);q=L[s];B+=[(k+s+'1',par,q[0]),(k+s+'2',i,q[1]),(k+s+'3',i+1,q[2])];C+=[(k+s+'1',tuple((np.array(q[0])*.6+np.array(q[1])*.4).round(3)),q[1],r0*.8),(k+s+'2',q[1],q[2],rl),(k+s+'3',q[2],q[3],rl)]
    i=len(B);B+=[('tail1',0,T[0]),('tail2',i,T[1]),('tail3',i+1,T[2])];C+=[('tail1',T[0],T[1],rt),('tail2',T[1],T[2],rt),('tail3',T[2],T[3],rt)];return B,C
mir=lambda q:{'R':[(-abs(x),y,z) for x,y,z in q],'L':[(abs(x),y,z) for x,y,z in q]}
h=lambda *p:[tuple(round(c*.85,3) for c in q) for q in p]
Q={
'qwol':('q_wolf','Красный волк',9000,*mk([(0,.15,-.3),(0,.16,.25),(0,.28,.48),(0,.38,.66),(0,.3,.85)],mir([(.11,.08,.34),(.115,-.2,.31),(.115,-.5,.35),(.12,-.64,.43)]),mir([(.19,.1,-.3),(.2,-.18,-.3),(.21,-.44,-.46),(.24,-.64,-.39)]),[(.03,.2,-.53),(.09,.08,-.68),(.22,.03,-.8),(.6,0,-.92)],rb=.24,rn=.21)),
'qkor':('Korgar_the_Shadow_Sovereign','Коргар',10000,*mk([(0,.1,-.25),(0,.12,.25),(0,.2,.5),(0,.16,.68),(0,.06,.88)],mir([(.18,.08,.33),(.2,-.18,.36),(.22,-.38,.47),(.24,-.47,.54)]),mir([(.15,.08,-.25),(.17,-.12,-.3),(.18,-.3,-.4),(.23,-.47,-.32)]),[(0,.1,-.47),(0,-.03,-.63),(0,-.15,-.77),(0,-.32,-.95)],rb=.25,rn=.22,rt=.1)),
'qhnd':('q_hound','Огненный пёс',10000,*mk(h((0,.12,-.3),(0,.14,.35),(.02,.25,.65),(.08,.28,.85),(.2,.2,1.05)),dict(R=h((-.22,.05,.5),(-.21,-.19,.6),(-.2,-.42,.72),(-.2,-.56,.8)),L=h((.24,.05,.44),(.27,-.19,.49),(.35,-.42,.6),(.42,-.56,.68))),dict(R=h((-.16,.05,-.3),(-.2,-.17,-.33),(-.24,-.36,-.43),(-.26,-.56,-.31)),L=h((.16,.05,-.36),(.2,-.17,-.42),(.23,-.37,-.54),(.31,-.56,-.47))),h((.02,.12,-.55),(.04,0,-.75),(.06,-.02,-.92),(.1,.12,-1.1)),rb=.25,rn=.22)),
'qhor':('Embermane_Warhorse','Боевой конь',13000,*mk([(0,.05,-.5),(0,.05,.1),(0,.25,.32),(0,.55,.6),(0,.25,.82)],mir([(.15,-.1,.22),(.15,-.42,.23),(.145,-.68,.24),(.15,-.79,.28)]),mir([(.13,-.02,-.58),(.1,-.2,-.62),(.1,-.44,-.75),(.14,-.79,-.68)]),[(0,.08,-.84),(0,-.15,-.86),(0,-.35,-.86),(0,-.62,-.84)],rb=.32,rn=.26,rt=.09,rl=.08,rth=.12)),
}
GLW={'qwol':lambda r,g,b:c01((r-g-70)/50)*c01((r-130)/50),'qkor':lambda r,g,b:c01((b-g-35)/45)*c01((b-85)/50),'qhnd':lambda r,g,b:c01((r-b-95)/60)*c01((r-150)/50)*.9,'qhor':lambda r,g,b:c01((r-b-85)/50)*c01((r-140)/50)}
ims=[]
for n in [a for a in sys.argv[1:] if a in Q] or list(Q):
    src,t,tri,BB,C=Q[n];s=prep(src,n,tri);B=[[a,b,[float(x) for x in c]] for a,b,c in BB];ix={b[0]:i for i,b in enumerate(B)};D=np.stack([seg(s.P,a,b)/r for _,a,b,r in C],1);nm=[c[0] for c in C]
    for j,k in enumerate(nm): # чужая сторона и чужой край тела не тянут вершины к себе
        if k[0] in'fh' and k[1:2] in'RL':
            D[:,j]+=np.where(s.P[:,0]*(1 if k[1]=='L' else -1)<-.02,9,0)
            top=C[j][1][1]
            if k[2]=='1':D[:,j]+=np.where(s.P[:,1]>top+.1,9,0)
    L=np.array([ix[k] for k in nm])[D.argmin(1)];L=s.islands(L,len(B),30,10);print(n,len(s.I),{k:int((L==i).sum()) for k,i in ix.items()});ims.append((n,pic(s,B,L)))
    N=len(B);bad=np.zeros((N,N),bool)
    for a in range(N):
        for b in range(N):
            x,y=B[a][0],B[b][0]
            if x[0] in'f' and y[0]=='h' and y!='hips' and y!='head':bad[a,b]=bad[b,a]=True
            if x[:2] in('fR','fL','hR','hL') and y[:2] in('fR','fL','hR','hL') and x[:2]!=y[:2]:bad[a,b]=True
    s.cut(L,bad);W=s.smooth(np.eye(N)[L],9);s.save(n,B,W,t+' (общая галерея Meshy, CC0).',lambda r,g_,b:(r>250)&(g_<3)&(b>250));a=np.asarray(Image.open(s.d+'/c_full.png').convert('RGB').resize((1024,1024))).astype(float);m=GLW[n](*a.transpose(2,0,1));Image.fromarray((a*m[...,None]).clip(0,255).astype('u1')).resize((512,512)).save(f'/home/claude/bashnya/{n}_e.jpg',quality=84)
w=Image.new('RGB',(1120*2,570*((len(ims)+1)//2)))
for i,(n,m) in enumerate(ims):ImageDraw.Draw(m).text((6,4),n,fill='white');w.paste(m,(i%2*1120,i//2*570))
w.save('/tmp/lab4.png')
