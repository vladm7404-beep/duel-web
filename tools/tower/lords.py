# Скелеты боссов 30–50. python3 lords.py targ malv null kaed
import sys,os,subprocess;os.environ.setdefault('RAT','1');sys.path.insert(0,'/root/work/glb')
import numpy as np,pack
from pack import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
pack.TEX={'c':2048,'m':512,'n':1024}
C={'targ':dict(S=(.28,.53,-.03),E=(.415,.27,-.02),H=(.49,-.06,.07),r=.16,gap=(-.395,.365),top=.56,hip=(.13,-.05,-.02),k=(.185,-.45,.0),f=(.225,-.82,-.04),lr=.17,neck=.66,hx=.2,back=-.125,t='Таргор, владыка грома'),
'null':dict(S=(.235,.53,-.05),E=(.285,.27,-.03),H=(.365,-.07,.05),r=.1,gap=(-.25,.262),top=.58,hip=(.11,-.03,-.02),k=(.135,-.42,-.02),f=(.17,-.82,-.07),lr=.14,neck=.66,hx=.2,back=-9,t='Нуллар, архонт пустоты'),
'kaed':dict(S=(.2,.53,-.02),E=(.285,.245,-.03),H=(.42,-.07,.06),r=.085,gap=(-.16,.222),top=.57,hip=(.1,-.03,0),k=(.145,-.44,.0),f=(.17,-.82,-.03),lr=.12,neck=.62,hx=.17,back=-.065,t='Каэдрон, король Багровой Короны'),
'malv':dict(S=(.2,.53,-.03),E=(.265,.25,-.01),H=(.285,-.09,.05),r=.1,gap=(-.17,.232),top=.57,hip=(.1,-.03,-.0),k=(.13,-.42,-.0),f=(.155,-.82,-.05),lr=.12,neck=.63,hx=.13,back=-.06,wings=1,t='Мальверис, падший архонт')}
def rig(n):
    c=C[n];d='/root/work/np/'+n;os.makedirs(d,exist_ok=True);h='/root/work/hall/'+n
    for a,b in(('pos.bin','pos.bin'),('nrm.bin','nrm.bin'),('uv.bin','uv.bin'),('idx.bin','idx.bin'),('c_raw.png','c_full.png'),('m_raw.png','m_full.png'),('n_raw.png','n_full.png')):
        if not os.path.exists(f'{d}/{b}'):os.symlink(f'{h}/{a}',f'{d}/{b}')
    print(subprocess.run(['/root/work/glb/dec','22000'],cwd=d,capture_output=True,text=True).stdout.strip())
    s=Mod(d);P=s.P;x,y,z=P.T;ax=np.abs(x);m=lambda v,g:[g*v[0],v[1],v[2]]
    B=[['hips',-1,[0,.05,-.02]],['chest',0,[0,.16,-.02]],['head',1,[0,c['neck'],-.02]]]
    for S,g in(('R',-1),('L',1)):i=len(B);B+=[['sh'+S,1,m(c['S'],g)],['arm'+S,i,m(c['S'],g)],['fore'+S,i+1,m(c['E'],g)]]
    for S,g in(('R',-1),('L',1)):i=len(B);B+=[['leg'+S,0,m(c['hip'],g)],['shin'+S,i,m(c['k'],g)],['foot'+S,i+1,m(c['f'],g)]]
    cape=c['back']>-5 and not c.get('wings')
    if cape:t0=len(B);B+=[['cap1',1,[0,.42,c['back']-.03]],['cap2',t0,[0,-.05,c['back']-.06]]]
    if c.get('wings'):
        for S,g in(('R',-1),('L',1)):B+=[['wu'+S,1,[g*.1,.56,-.13]],['wd'+S,1,[g*.1,.2,-.13]]]
    nm=[b[0] for b in B];ix={k:i for i,k in enumerate(nm)};N=len(B);L=np.where(y>.12,1,0);L[(y>c['neck'])&(ax<c['hx'])]=2
    gk,gb=c['gap']
    for S,g in(('R',-1),('L',1)):
        sd=g*x>0;E,H,A=map(np.array,(c['E'],c['H'],c['S']));H2=H+(H-E)*.35;Q=np.c_[ax,y,z];d1=np.minimum(seg(Q,A,E),seg(Q,E,H2));dr=(E-A)/np.linalg.norm(E-A);u=(Q-A)@dr
        sel=sd&(d1<c['r'])&(ax>gk*y+gb)&(y<c['top'])&(z>c['back']+(.0 if n!='kaed' else .0));
        if c['back']>-5:sel|=sd&(d1<c['r']*(.85 if n=='malv' else .62))&(ax>gk*y+gb)&(y<c['top']);
        L[sel]=ix['arm'+S];L[sel&(u>np.linalg.norm(E-A))]=ix['fore'+S]
        ds=np.minimum(seg(P,m(c['hip'],g),m(c['k'],g)),seg(P,m(c['k'],g),m((c['f'][0],-.9,0),g)));q=sd&(ds<c['lr'])&(y<-.12)&(L==0);q&=(z>c['back']-.01)|(y<-.72)
        L[q]=ix['leg'+S];L[q&(y<c['k'][1])]=ix['shin'+S];L[sd&(y<c['f'][1]+.03)]=ix['foot'+S]
    free=(L<2)
    if cape:
        q=free&(z<c['back'])&(y<.5)&(y>-.8);L[q]=t0;L[q&(y<-.05)]=t0+1;CQ=q
    if c.get('wings'):
        q=(L!=2)&~np.isin(L,[ix[k] for k in nm if k[:3] in('arm','for')])&(z<-.055)&((ax>.17)|(z<-.13))&(y>-.62);w=q[s.I].all(1);wl=s.wl;e=wl[s.I[w]];K,lab=cc(coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,2]])),shape=(wl.max()+1,)*2),directed=False);lv=lab[wl]
        for k in np.unique(lv[q]):
            v=q&(lv==k)
            for S,g in(('R',-1),('L',1)):
                p=v&(g*x>0)
                if not p.any():continue
                up=np.median(y[p])>.25
                print('крыло',S,k,int(p.sum()),round(float(np.median(y[p])),2))if p.sum()>200 else 0
                L[p]=ix[('wu' if up else 'wd')+S]
    L=s.islands(L,N,60,12);print(n,{k:int((L==i).sum()) for k,i in ix.items()})
    up={'armR','armL','foreR','foreL'};ok={('arm'+S,'fore'+S) for S in'RL'}|{('arm'+S,'chest') for S in'RL'};bad=np.zeros((N,N),bool);wg={'wuR','wuL','wdR','wdL'}
    for a in range(N):
        for b in range(N):
            if a==b:continue
            A_,B_=nm[a],nm[b];bad[a,b]=((A_ in up or B_ in up) and (A_,B_) not in ok and (B_,A_) not in ok) or ({A_[:3],B_[:3]}&{'leg','shi','foo'} and {A_,B_}&({'cap1','cap2'}|wg)) or (A_ in wg and B_ in wg)
    s.cut(L,bad);W=np.eye(N)[L]
    if cape:
        q=np.isin(L,[t0,t0+1]);t=np.clip((.5-y)/.35,0,1);t2=np.clip((.1-y)/.4,0,1);W[q]=0;W[q,1]=(1-t)[q];W[q,t0]=(t*(1-t2))[q];W[q,t0+1]=(t*t2)[q]
    q=(L==0)&(y<-.05);k=np.clip((-.05-y)/.5,0,1)*.8;t=np.clip(x/.3+.5,0,1);W[q]=0;W[q,0]=(1-k)[q];W[q,ix['legR']]=(k*(1-t))[q];W[q,ix['legL']]=(k*t)[q]
    W=s.smooth(W,14);s.save(n,B,W,c['t']+': модель из Meshy.',lambda r,g,b:(r>250)&(g<3)&(b>250))
    sz=sum(os.path.getsize(f'/home/claude/bashnya/{f}') for f in os.listdir('/home/claude/bashnya') if f.startswith(n+'.') or f.startswith(n+'_'));print(n,sz//1024,'КБ')
for n in sys.argv[1:]:rig(n)
