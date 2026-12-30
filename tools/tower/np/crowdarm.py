# Кладёт посох и лук прямо в лёгкую фигуру толпы (одна модель, одна картинка): crowdarm.py  -> star_l, elfw_l и их картинки 1024x1280
import importlib.util,numpy as np,subprocess,sys,os
from PIL import Image
sp=importlib.util.spec_from_file_location('hio','/root/work/hand/io.py');h=importlib.util.module_from_spec(sp);sp.loader.exec_module(h);A='/home/claude/bashnya/'
def low(w,tri):
    d='/root/work/hall/'+w;t='/root/work/hall/'+w+'_l';os.makedirs(t,exist_ok=True)
    for f in('pos.bin','nrm.bin','uv.bin','idx.bin'):
        if not os.path.exists(t+'/'+f):os.symlink(d+'/'+f,t+'/'+f)
    for f in('c_full.png','m_full.png','n_full.png'):
        if not os.path.exists(t+'/'+f):os.symlink(d+'/'+f,t+'/'+f)
    subprocess.run([sys.executable,'/root/work/np/light.py',t,str(tri)],check=True,stdout=subprocess.DEVNULL);r=lambda f,q,k:np.fromfile(t+'/'+f,q).reshape(-1,k);return r('pos_o.bin','f4',3),r('nrm_o.bin','f4',3),r('uv_o.bin','f4',2),r('idx_o.bin','u4',3)
def fist(m,side,H,kn,wr=.225):
    """Сжимает пальцы вокруг рукояти. Возвращает точку хвата, ось ладони к большому пальцу, направление предплечья и нормаль ладони."""
    nm=[b[0] for b in m['B']];g=-1 if side=='R' else 1;E=np.array(m['B'][nm.index('fore'+side)][2]);P=m['p']/65535*2-1;d=np.array(H)*[g,1,1]-E;d/=np.linalg.norm(d);a=np.cross(d,[0,0,1.]);a/=np.linalg.norm(a);b=np.cross(d,a);nn=-a if (-a)@[-g,0,0]>0 else a;b=b if b[2]>0 else -b
    fw=((m['j']==nm.index('fore'+side))*m['w'].astype(int)).sum(1)/255;q=P-E;s=q@d;h=(fw>.5)&(s>wr-.03);u,v=q@nn,q@b;end=s[h].max();pal=h&(s>kn-.04)&(s<kn+.01);mid=np.median(u[pal]);face=np.percentile(u[pal],90);c=np.median(v[pal]);ln=end-kn
    N=m['n']/127.;f=h&(s>kn-.012)
    def bend(s0,u0,ang,sel,S,U,A,B):# поворот в плоскости (вдоль предплечья, к ладони)
        t=np.where(sel,np.clip((S-s0)/.018+.4,0,1),0)*ang;x,y=S-s0,U-u0;S2=s0+x*np.cos(t)-y*np.sin(t);U2=u0+x*np.sin(t)+y*np.cos(t);return np.where(sel,S2,S),np.where(sel,U2,U),np.where(sel,A*np.cos(t)-B*np.sin(t),A),np.where(sel,A*np.sin(t)+B*np.cos(t),B)
    A,B=N@d,N@nn;C=N@b;S,U=s.copy(),u.copy()
    for s0,an in((kn+ln*.68,1.25),(kn+ln*.36,1.45),(kn,1.2)):S,U,A,B=bend(s0,mid,an,f&(s>s0-.02),S,U,A,B)
    P2=E+S[:,None]*d+U[:,None]*nn+v[:,None]*b;P=np.where(f[:,None],P2,P);N=np.where(f[:,None],A[:,None]*d+B[:,None]*nn+C[:,None]*b,N);m['p']=np.round((P+1)/2*65535).clip(0,65535).astype('<u2');m['n']=np.round(N*127).clip(-127,127).astype('i1')
    return E+d*(kn+.012)+nn*(face+.018)+b*c,b,d,nn
def put(n,L,out=None,sheet=None):
    """L: [(оружие, рука, кисть, размер, точка хвата в модели, вперёд, грани, доля полоски (от, до), костяшки или None)]"""
    out=out or n;m=h.load(n+'_l');nm=[b[0] for b in m['B']];m['u']=np.round(m['u']*[1,.8]).astype('<u2')
    for w,side,H,k,grip,xdir,tri,(u0,u1),kn in L:
        fi=nm.index('fore'+side);g=-1 if side=='R' else 1;E=np.array(m['B'][fi][2]);d=np.array(H)*[g,1,1]-E;l=np.linalg.norm(d);d/=l;P,N,U,I=low(w,tri);U=U-np.floor(U.min(0))
        if kn:c,b,_,nn=fist(m,side,H,kn);Y=b+d*.45;Y/=np.linalg.norm(Y);X=-d
        else:c=E+d*l*.8;Y=-d;X=np.array(xdir,float)
        X=X-X@Y*Y;X/=np.linalg.norm(X);Z=np.cross(X,Y);M=np.stack([X,Y,Z],1);p=c+((P-np.array(grip))*k)@M.T;q=N@M.T;q/=np.maximum(1e-9,np.linalg.norm(q,axis=1,keepdims=True))
        assert abs(p).max()<1.0,(p.min(0),p.max(0));print(out,w,side,'низ',p[:,1].min().round(3),'верх',p[:,1].max().round(3));V=len(m['p']);v=np.clip(U,0,1)*[u1-u0,.2]+[u0,.8]
        j=np.zeros((len(p),4),'u1');j[:,0]=fi;wt=np.zeros((len(p),4),'u1');wt[:,0]=255;m['p']=np.r_[m['p'],np.round((p+1)/2*65535).astype('<u2')];m['u']=np.r_[m['u'],np.round(v*65535).astype('<u2')];m['n']=np.r_[m['n'],np.round(q*127).astype('i1')];m['j']=np.r_[m['j'],j];m['w']=np.r_[m['w'],wt];m['i']=np.r_[m['i'].astype('<u4'),I.astype('<u4')+V].astype('<u2' if len(m['p'])<65536 else '<u4')
    h.save(out+'_l',m)
    if sheet:
        for q in'cmn':
            T=Image.new('RGB',(1024,1280));T.paste(Image.open(f'/root/work/np/{n}/{q}_full.png').convert('RGB').resize((1024,1024),Image.LANCZOS),(0,0))
            for w,(u0,u1) in sheet:T.paste(Image.open(f'/root/work/hall/{w}/{q}_full.png').convert('RGB').resize((round((u1-u0)*1024),256),Image.LANCZOS),(round(u0*1024),1024))
            T.save(f'{A}{out}_{q}.jpg',quality=82)
A1,A2=(0,.5),(.5,1);LUK=('welf','L',(.53,-.09,.09),.78,(-.09,0,0),(0,0,-1),1100,A1,None)
kin=lambda s,H,kn:('wkin',s,H,.27,(0,-.6,0),None,700,A2,kn)
put('star',[('wpos','R',(.52,-.08,.14),.84,(0,.12,0),(1,0,0),1100,(0,1),None)],sheet=[('wpos',(0,1))])
EW=(.53,-.09,.09);EM=(.53,-.1,.06)
put('elfw',[kin('R',EW,.3)],'elfk');put('elfw',[kin('R',EW,.3),kin('L',EW,.3)],'elft');put('elfw',[LUK],sheet=[('welf',A1),('wkin',A2)])# elfk и elft берут картинки elfw
put('elfm',[kin('R',EM,.305)],'elfd',sheet=[('wkin',A2)])
for n in('gnom','orkk'):
    for q in'cmn':Image.open(f'/root/work/np/{n}/{q}_full.png').convert('RGB').resize((1024,1024),Image.LANCZOS).save(f'{A}{n}_{q}.jpg',quality=82)
for n in('star','elfw','gnom','orkk'):
    if n!='star' and os.path.exists(A+n+'.js'):os.remove(A+n+'.js')
