# Небо над садом гильдии: раннее утро, облака и дальние горы. Своё, без чужих картинок.
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
W,H=2048,1024;r=np.random.default_rng(11)
def fbm(x,y,z,o,f):
    s=np.zeros(x.shape);a=1.;t=0
    for i in range(o):
        g=r.random((32,32,32));s+=a*map_coordinates(g,[(x*f)%32,(y*f)%32,(z*f)%32],order=1,mode='grid-wrap');t+=a;a*=.52;f*=2.03
    return s/t
u,v=np.meshgrid((np.arange(W)+.5)/W*2*np.pi,(np.arange(H)+.5)/H*np.pi);el=np.pi/2-v;dx,dy,dz=np.cos(el)*np.cos(u),np.sin(el),np.cos(el)*np.sin(u)
def mix(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
c=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
e=np.maximum(dy,0);C=mix(c('#ffe0b8')*np.ones((H,W,1)),c('#f4d3c6')*1.,e/.1);C=mix(C,c('#a9cbee'),(e-.05)/.28);C=mix(C,c('#4f86cf'),(e-.3)/.6)
sun=np.array([np.cos(.75)*np.cos(.17),np.sin(.17),np.sin(.75)*np.cos(.17)]);sd=np.clip(dx*sun[0]+dy*sun[1]+dz*sun[2],0,1);C=C+(c('#fff0c8')[None,None]*(sd**24*.5+sd**400*1.2)[...,None])
k=1/(np.maximum(dy,0)+.16);X,Z=dx*k,dz*k
n=fbm(X+5,Z+3,np.zeros_like(X)+.3,7,1.5);warp=fbm(X+9,Z+1,np.zeros_like(X)+5.3,4,1.1)
d=np.clip((n*.72+warp*.4-.56)/.16,0,1);d=d*d*(3-2*d);n2=fbm(X+5+sun[0]*.1,Z+3+sun[2]*.1,np.zeros_like(X)+.3,1,1.5)
lit=np.clip(.55+(n-.5)*-1.9+.35*sd+.25*dy,0,1);cl=mix(c('#b79fb4')*np.ones((H,W,1)),c('#fff6ea'),lit);cl=mix(cl,c('#ffc99a'),sd**6*.5);C=mix(C,cl,d*np.clip((dy-.02)/.12,0,1)*.92)
# горы слоями
for i,(b,h,co,f) in enumerate([(.02,.17,'#b9c3dc',2.2),(.0,.11,'#93a6c6',3.6),(-.02,.07,'#6f8b9c',6.5)]):
    a=np.linspace(0,2*np.pi,W,endpoint=False);rr=fbm(np.cos(a)[None]*1.3+20+i*7,np.sin(a)[None]*1.3+20,np.zeros((1,W))+i,7,f)[0];rr=1-abs(rr-.5)*3.2;top=b+h*np.clip(rr,0,1)**1.4;dd=(top[None]-dy);m=np.clip(dd/.0022,0,1);snow=np.clip((fbm(dx*3+4,dy*9+4,dz*3+4,6,5)-.47)*7,0,1)*np.clip((dy-(top[None]*.5))/.02,0,1)*(i<2)
    base=mix(c(co)*np.ones((H,W,1)),c('#f7dcc6'),np.clip(1-dy/.05,0,1)*(.75-.18*i));base=mix(base,c('#fbf3f0'),snow*(.75-.2*i));C=C*(1-m[...,None])+base*m[...,None]
C=np.where(dy[...,None]<0,c('#dcd3bd'),C);C+=r.normal(0,1.2,C.shape);Image.fromarray(C.clip(0,255).astype('u1')).save('/home/claude/bashnya/tx/sky.jpg',quality=88)
# трава: бесшовная
S=1024;yy,xx=np.mgrid[:S,:S]/S
def tile(f,sg):
    g=r.random((S,S));return gaussian_filter(g,sg,mode='wrap')
def nm(a):return (a-a.min())/(a.max()-a.min())
b=nm(tile(0,26))*.5+nm(tile(0,6))*.25+nm(tile(0,1.1))*.5;st=np.zeros((S,S));im=np.zeros((S,S,3))
from PIL import ImageDraw
I=Image.new('RGB',(S*2,S*2),(58,82,34));D=ImageDraw.Draw(I)
for i in range(26000):
    x,y=r.random(2)*S*2;a=r.normal(0,.9);L=r.uniform(14,40);g=r.random();col=tuple(int(q) for q in np.array([44,70,24])*(1-g)+np.array([142,164,70])*g+r.normal(0,8,3))
    for ox in(-S*2,0,S*2):
        for oy in(-S*2,0,S*2):
            if -50<x+ox<S*2+50 and -50<y+oy<S*2+50:D.line([(x+ox,y+oy),(x+ox+np.sin(a)*L,y+oy-np.cos(a)*L)],fill=col,width=3)
A=np.asarray(I.resize((S,S),Image.LANCZOS)).astype(float)*(.78+.4*nm(tile(0,40)))[...,None];Image.fromarray(A.clip(0,255).astype('u1')).save('/home/claude/bashnya/tx/trava.jpg',quality=82)
