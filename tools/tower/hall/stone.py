# Бесшовный камень для большого зала: стена (блоки) и пол (плиты). Цвет + нормали, 2048.
import numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter,map_coordinates
import sys;OUT=sys.argv[1];N=2048
def fbm(rng,b,o=6,p=.55):
    s=np.zeros((N,N));a=1;t=0
    for k in range(o):
        n=min(N,b*2**k);g=rng.standard_normal((n,n));y=np.arange(N)*n/N
        yy,xx=np.meshgrid(y,y,indexing='ij');s+=a*map_coordinates(g,[yy,xx],order=3 if n<N else 0,mode='grid-wrap');t+=a*a;a*=p
    return s/np.sqrt(t)
def cracks(rng,b,w,mask):
    n=fbm(rng,b,5,.5);gy,gx=np.gradient(n);d=abs(n)/(np.hypot(gx,gy)+1e-4);return np.clip(1-d/w,0,1)*mask
def make(name,seed,rows,wmin,wmax,gap,tint,irr):
    rng=np.random.default_rng(seed);y,x=np.mgrid[0:N,0:N].astype(float)
    x=(x+irr*fbm(rng,6,5))%N;y=(y+irr*fbm(rng,6,5))%N
    hs=rng.uniform(.8,1.25,rows);hs=np.r_[0,np.cumsum(hs)/hs.sum()*N];r=np.clip(np.searchsorted(hs,y,'right')-1,0,rows-1)
    D=np.minimum(y-hs[r],hs[r+1]-y);ID=np.zeros((N,N),int);k=0;tones=[]
    for i in range(rows):
        w=[]; 
        while sum(w)<1:w.append(rng.uniform(wmin,wmax))
        w=np.r_[0,np.cumsum(w)/sum(w)*N];o=rng.uniform(0,N);m=r==i;xx=(x[m]+o)%N;c=np.clip(np.searchsorted(w,xx,'right')-1,0,len(w)-2)
        D[m]=np.minimum(D[m],np.minimum(xx-w[c],w[c+1]-xx));ID[m]=k+c;k+=len(w)-1
    tone=rng.normal(0,1,k)[ID];tx=rng.normal(0,.05,k)[ID];ty=rng.normal(0,.05,k)[ID]
    f=fbm(rng,8,8,.62);f2=fbm(rng,48,5,.7);big=fbm(rng,3,3)
    D=D+f2*3.2+f*4;e=np.clip((D-gap)/26,0,1);bev=np.sqrt(np.clip(1-(1-e)**2,0,1));gapm=np.clip((gap+3-D)/6,0,1)
    cr=cracks(rng,5,2.6,(fbm(rng,4,3)>.35)*1.)*(1-gapm);pit=np.clip(f2-1.5,0,1)
    h=bev*22+f*4.2+f2*1.5+(tx*(x%341)+ty*(y%341))*.5-cr*9-pit*7
    gy,gx=np.gradient(gaussian_filter(h,.7,mode='wrap'));gx=np.clip(gx,-3,3);gy=np.clip(gy,-3,3)
    n=np.dstack([-gx*.85,gy*.85,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    ao=gaussian_filter(h,14,mode='wrap')-h;v=.40+tone*.035+f*.030+f2*.018+big*.018-np.clip(ao,0,20)*.006;edge=np.clip(1-abs(e-.35)/.3,0,1)*.035
    v=v+edge;v=v*(1-.55*gapm)*(1-.6*cr)*(1-.35*pit);warm=(fbm(rng,5,5)*.02+tone*.008)[...,None]
    c=v[...,None]*np.array(tint)+warm*np.array([1,.35,-.6])*v[...,None]*2
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(f'{OUT}/{name}.jpg',quality=88);Image.fromarray(((n*.5+.5)*255).astype('u1')).save(f'{OUT}/{name}n.jpg',quality=88)
if sys.argv[2]=='w':make('hw',11,7,.13,.3,3,[1.0,1.,.985],5)
else:make('hf',23,5,.17,.34,3,[1.01,1.,.97],7)
