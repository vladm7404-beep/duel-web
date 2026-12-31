# Дракхор: горн горит; Каэдрон: корона тлеет, штаны без джинсовых швов
import numpy as np
from PIL import Image,ImageFilter
D='/home/claude/bossy/gotovo/';s=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1)
def rd(n):
    a=np.asarray(Image.open(f'/tmp/{n}_orig.jpg').convert('RGB')).astype(float);return a,a[...,0],a[...,1],a[...,2]
def sv(n,k,v):Image.fromarray(np.clip(v,0,255).astype('uint8')).save(D+f'{n}_{k}.jpg',quality=88)
a,r,g,b=rd('drak');m=s(r-b,95,140)*s(r,170,215);sv('drak','e',a*m[...,None])
a,r,g,b=rd('kaed');red=s(r-g,55,85)*s(r,120,165)*(b>g*.8);sv('kaed','e',a*red[...,None]*.8)
l=a.mean(-1);d=((l<88)&(r-g<14)).astype('uint8')*255
d=np.asarray(Image.fromarray(d).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2))).astype(float)[...,None]/255
q=np.asarray(Image.open('/tmp/kaed_orig.jpg').convert('RGB').filter(ImageFilter.GaussianBlur(5))).astype(float)
sv('kaed','c',a*(1-d)+(q*.75+a*.25)*np.array([.92,.80,.74])*d)
