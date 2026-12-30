# Земля с травой: картинка саши src/zemlya.jpg -> tx/zem.jpg и карта нормалей tx/zemn.jpg
from PIL import Image;import numpy as np,os
D=os.path.dirname(os.path.abspath(__file__));O='/home/claude/bashnya/tx/';im=Image.open(D+'/src/zemlya.jpg').convert('RGB');im.save(O+'zem.jpg',quality=84)
g=np.asarray(im.convert('L')).astype(float);f=np.fft.fft2(g);fy=np.fft.fftfreq(1024)[:,None];fx=np.fft.fftfreq(1024)[None];h=np.fft.ifft2(f*np.exp(-(fx**2+fy**2)*2*(np.pi*1.3)**2)).real
dx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;dy=(np.roll(h,-1,0)-np.roll(h,1,0))/2;k=.09;n=np.stack([-dx*k,dy*k,np.ones_like(h)],2);n/=np.linalg.norm(n,axis=2,keepdims=True);Image.fromarray(((n*.5+.5)*255).round().astype('u1')).save(O+'zemn.jpg',quality=86)
