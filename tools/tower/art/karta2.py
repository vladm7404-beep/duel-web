# Карта мира по картинке автора: убираем нарисованные кнопки и рамки, остальное оставляем как есть.
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
im=Image.open('/root/work/menu/karta_sasha.png').convert('RGB');print(im.size);A=np.asarray(im).astype(float);H,W=A.shape[:2]
m=Image.new('L',(W,H),0);D=ImageDraw.Draw(m)
for b in((0,0,346,112),(360,0,1672,72),(1412,82,1672,198),(8,640,216,908),(1490,852,1672,922)):D.rectangle(b,fill=255)
D.polygon([(0,640),(14,640),(14,870),(40,912),(345,912),(345,941),(0,941)],fill=255);D.polygon([(1350,941),(1372,905),(1672,905),(1672,941)],fill=255)
M=np.asarray(m)>0
# плавная заливка от краёв
def fill(a,M):
    o=a.copy();ix=edt(M,return_distances=False,return_indices=True);o[M]=a[ix[0],ix[1]][M]
    for s in(60,30,15,8,4,2,1):
        for _ in range(14):b=np.stack([gf(o[...,c],s,mode='nearest') for c in range(3)],2);o[M]=b[M]
    return o
F=fill(A,M)
# живая фактура моря и облака из чистых мест той же картинки
def patch(sx,sy,w,h,dx,dy,k=1,flip=0):
    global F
    p=A[sy:sy+h,sx:sx+w].copy();p=p[:,::-1] if flip else p
    yy,xx=np.mgrid[:h,:w];e=np.minimum(np.minimum(xx,w-1-xx)/(w*.3),np.minimum(yy,h-1-yy)/(h*.3)).clip(0,1);e=e*e*(3-2*e)*k
    lo=np.stack([gf(p[...,c],26,mode='nearest') for c in range(3)],2);t=F[dy:dy+h,dx:dx+w];mm=M[dy:dy+h,dx:dx+w][...,None];hh,ww=t.shape[:2];new=t+(p-lo)[:hh,:ww]*e[:hh,:ww,None];F[dy:dy+h,dx:dx+w]=np.where(mm,new,t)
for a in((560,850,290,90,0,845),(560,850,290,90,60,760),(700,860,300,80,-0,700),(560,850,290,90,1380,851)):patch(*a)
patch(330,860,200,80,20,790,1);patch(1080,820,180,110,20,655,.9);patch(560,80,230,60,20,20,1);patch(560,80,230,60,120,50,1,1);patch(890,74,240,60,1420,100,1);patch(560,76,230,64,1180,2,.8);patch(560,76,230,64,420,2,.8,1)
# луч башни до самого верха
bx=slice(760,916);ref=A[74:96,bx].mean(0);b0=np.stack([gf(ref[:,c],1) for c in range(3)],1);yy=np.arange(0,74)[:,None,None];rng=np.random.default_rng(2)
side=F[0:74,bx].copy();x=np.arange(156);w=np.clip(1-np.abs(x-77)/74,0,1)**.6
F[0:74,bx]=side*(1-w[None,:,None])+b0[None]*w[None,:,None]
g=gf(M.astype(float),1.2)[...,None];O=A*(1-g)+F*g;O+=rng.normal(0,2.2,O.shape)*M[...,None]
Image.fromarray(O.clip(0,255).astype('u1')).save('/tmp/mn/karta2.png')
# небо сверху ровнее, а по углам облака: они закрывают залитые места
def fbm(w,h,s,seed,o=6):
    from scipy.ndimage import map_coordinates as mc
    q=np.random.default_rng(seed);y,x=np.mgrid[:h,:w].astype(float);a=np.zeros((h,w));k=1.;t=0
    for i in range(o):
        nx=max(3,int(w/s*2**i))+3;ny=max(3,int(h/(s*.62)*2**i))+3;a+=k*mc(q.random((ny,nx)),[y*(ny-3)/h,x*(nx-3)/w],order=3);t+=k;k*=.53
    return a/t
O=O.clip(0,255);yy,xx=np.mgrid[:H,:W].astype(float)
top=np.array([7,14,36.])+(np.array([14,34,78.])-np.array([7,14,36.]))*(yy/110).clip(0,1)[...,None]
tm=(gf(((yy<74)|((yy<108)&(xx<350))).astype(float),14)*1.15).clip(0,1)*(1-np.exp(-((xx-838)/95)**2));O=O*(1-tm[...,None])+top*tm[...,None]
lb=np.interp(xx[0],[1080,1150,1230,1300,1412,1530,1672],[129,132,143,157,190,235,290])[None]
sm=((lb-9-yy)/16).clip(0,1)*((xx-1090)/130).clip(0,1);O=O*(1-sm[...,None])+top*sm[...,None];gm=np.exp(-((yy-lb)/5)**2)*((xx-1400)/20).clip(0,1)*(yy<204);O=O*(1-gm[...,None]*.9)+np.array([120,190,255.])*gm[...,None]*.9
bm=((yy-lb)/10).clip(0,1)*((xx-1404)/10).clip(0,1)*((212-yy)/10).clip(0,1);O=O*(1-bm[...,None])+np.array([30,74,140.])*bm[...,None]
q=np.random.default_rng(4)
for _ in range(150):
    x,y=q.integers(0,W),int(q.integers(0,86)*q.random()**.4);
    if abs(x-838)>60:O[y,x]=O[y,x]*.3+np.array([210,225,255])*q.uniform(.35,.95)
reg=np.zeros((H,W))
for a,b,rx,ry,k in((105,785,200,165,1.25),(40,660,140,70,.9),(200,905,270,70,1),(1600,905,210,62,1.1),(1640,820,90,80,.7),(150,118,330,42,1.05),(1600,205,190,40,.95),(1470,170,120,30,.6),(20,900,120,90,1),(440,72,150,24,.6)):reg=np.maximum(reg,k*np.exp(-(((xx-a)/rx)**2+((yy-b)/ry)**2)**1.3))
n=fbm(W,H,230,8);n=(n-n.min())/(n.max()-n.min());n=gf(n,1.3);gy,gx=np.gradient(gf(n,3));sh=n-(gy*6+gx*4);al=((n+reg*.62-.72)/.3).clip(0,1);al=al*al*(3-2*al)*(reg>.02)*.97;lit=(.62+(n-sh)*3.2+(n-.5)*.5).clip(0,1);cl=np.array([58,84,132.])+(np.array([214,226,246.])-np.array([58,84,132.]))*lit[...,None]
O=O*(1-al[...,None])+cl*al[...,None];I=Image.fromarray(O.clip(0,255).astype('u1'));I.save('/tmp/mn/karta2.png');I.resize((2508,1411),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,60,2)).save('/home/claude/bashnya/mir.jpg',quality=86)
# плывущие облака: бесшовная полоса
w,h=1024,512;f=np.fft.fft2(np.random.default_rng(6).normal(size=(h,w)));fy=np.fft.fftfreq(h)[:,None];fx=np.fft.fftfreq(w)[None]*1.9;r_=np.hypot(fx,fy);r_[0,0]=1;c_=np.real(np.fft.ifft2(f/r_**1.75*(r_>.002)));c_=(c_-c_.min())/(c_.max()-c_.min());a=((c_-.58)/.3).clip(0,1);a=a*a*(3-2*a);L=(.7+(c_-np.roll(np.roll(c_,5,0),4,1))*7).clip(0,1)
o=np.zeros((h,w,4),'u1');o[...,:3]=(np.array([120,146,190])+(np.array([240,246,255])-np.array([120,146,190]))*L[...,None]).astype('u1');o[...,3]=(a*205).astype('u1');Image.fromarray(o).save('/home/claude/bashnya/oblaka.webp',quality=80)
