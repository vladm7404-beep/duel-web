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
def put(n,w,side,H,k,grip,xdir,tri=1100):
    m=h.load(n+'_l');nm=[b[0] for b in m['B']];fi=nm.index('fore'+side);g=-1 if side=='R' else 1;E=np.array(m['B'][fi][2]);d=np.array(H)*[g,1,1]-E;L=np.linalg.norm(d);d/=L;P,N,U,I=low(w,tri);U=U-np.floor(U.min(0))
    Y=-d;X=np.array(xdir,float);X-=X@Y*Y;X/=np.linalg.norm(X);Z=np.cross(X,Y);M=np.stack([X,Y,Z],1);p=E+d*L*.8+((P-np.array(grip))*k)@M.T;nn=N@M.T;nn/=np.maximum(1e-9,np.linalg.norm(nn,axis=1,keepdims=True))
    assert abs(p).max()<1.0,(p.min(0),p.max(0));print(n,w,'низ',p[:,1].min().round(3),'верх',p[:,1].max().round(3));V=len(m['p']);u=m['u'].astype(float)/65535*[1,.8];v=np.clip(U,0,1)*[1,.2]+[0,.8]
    j=np.zeros((len(p),4),'u1');j[:,0]=fi;wt=np.zeros((len(p),4),'u1');wt[:,0]=255;m['p']=np.r_[m['p'],np.round((p+1)/2*65535).astype('<u2')];m['u']=np.round(np.r_[u,v]*65535).astype('<u2');m['n']=np.r_[m['n'],np.round(nn*127).astype('i1')];m['j']=np.r_[m['j'],j];m['w']=np.r_[m['w'],wt];m['i']=np.r_[m['i'].astype('<u4'),I.astype('<u4')+V].astype('<u2' if len(m['p'])<65536 else '<u4');h.save(n+'_l',m)
    for q in'cmn':
        T=Image.new('RGB',(1024,1280));T.paste(Image.open(f'/root/work/np/{n}/{q}_full.png').convert('RGB').resize((1024,1024),Image.LANCZOS),(0,0));T.paste(Image.open(f'/root/work/hall/{w}/{q}_full.png').convert('RGB').resize((1024,256),Image.LANCZOS),(0,1024));T.save(f'{A}{n}_{q}.jpg',quality=82)
put('star','wpos','R',(.52,-.08,.14),.84,(0,.12,0),(1,0,0))
put('elfw','welf','L',(.53,-.09,.09),.78,(-.09,0,0),(0,0,-1))
for n in('gnom','orkk'):
    for q in'cmn':Image.open(f'/root/work/np/{n}/{q}_full.png').convert('RGB').resize((1024,1024),Image.LANCZOS).save(f'{A}{n}_{q}.jpg',quality=82)
for n in('star','elfw','gnom','orkk'):
    if n!='star' and os.path.exists(A+n+'.js'):os.remove(A+n+'.js')
