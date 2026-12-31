# Вельзар: темнее шкура, живот светится золотом, трещины, глаза, пасть и звёзды горят (velz_e.jpg)
import numpy as np
from PIL import Image,ImageFilter
D='/home/claude/bossy/gotovo/';im=Image.open('/tmp/velz_orig.jpg').convert('RGB')
a=np.asarray(im).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
bl=lambda m,s:np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(s))).astype(float)/255
lum=a.mean(-1);sat=a.max(-1)-a.min(-1);s=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1)
blue=s(b-r,8,30);crack=s(r-b,55,95)*(g>r*.55)*s(r,130,190)
belly=s(bl(((lum>92)&(sat<45)&(lum<175)&(b<=r+3)).astype(float),4),.55,.85)*(1-blue)
teeth=s(lum,165,200)*(sat<75)
mouth=s(bl(((r-g>22)&(r-g<60)&(np.abs(g-b)<22)&(lum>70)).astype(float),3),.5,.8)*(1-belly)
eye=s(lum,185,225)*s(b-r,5,25)
spark=s(lum-np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(9))).astype(float),28,70)*np.maximum(belly,blue)
rng=np.random.default_rng(65);H,W=lum.shape;st=np.zeros((H,W));yy,xx=np.mgrid[-5:6,-5:6]
for y,x in zip(rng.integers(6,H-6,2600),rng.integers(6,W-6,2600)):
    if blue[y-3:y+4,x-3:x+4].min()>.8:
        k=rng.random()**3;st[y-5:y+6,x-5:x+6]=np.maximum(st[y-5:y+6,x-5:x+6],(.45+.55*k)*np.exp(-(xx**2+yy**2)/(.7+2.2*k)))
E3=lambda m,c:m[...,None]*np.array(c,float)
c=a*(1-.42*blue[...,None]);c=c*(1-belly[...,None]*.45)+E3(belly*.45*lum/115,[150,96,40])
c=c*(1-mouth[...,None]*.5)+E3(mouth*.5*lum/110,[200,90,30]);c+=E3(st,[190,210,255])
e=E3(crack,[255,140,30])+E3(belly*s(lum,70,150)*(1-teeth),[120,62,14])+E3(spark*belly,[255,215,120])+E3(spark*blue,[170,200,255])+E3(st,[180,205,255])+E3(eye,[255,255,255])+E3(mouth,[190,84,14])
for n,v in(('c',c),('e',e)):Image.fromarray(np.clip(v,0,255).astype('uint8')).save(D+f'velz_{n}.jpg',quality=88)
