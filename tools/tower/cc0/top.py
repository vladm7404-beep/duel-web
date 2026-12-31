import sys,numpy as np
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
from clus import load
n,out=sys.argv[1:3];ax=sys.argv[3] if len(sys.argv)>3 else 'xz';P,U,I=load(n);c=np.asarray(Image.open(n+'/c.img').convert('RGB').resize((1024,1024)))
a,b={'xz':(0,2),'xy':(0,1),'zy':(2,1)}[ax];d=3-a-b;o=np.argsort(P[:,d]) if ax!='zy' else np.argsort(P[:,0]);S=1000;x=((P[o,a]+1)/2*(S-1)).astype(int);y=((P[o,b]+1)/2*(S-1)).astype(int)
if ax!='xz':y=S-1-y
im=np.zeros((S,S,3),'u1')+60;u=(np.clip(U[o],0,.999)*1024).astype(int);im[y,x]=np.minimum(c[u[:,1],u[:,0]]*1.6,255)
im=Image.fromarray(im);D=ImageDraw.Draw(im)
for k in range(1,20):
    p=k*50;D.line([(p,0),(p,S)],fill=(90,90,120));D.line([(0,p),(S,p)],fill=(90,90,120));D.text((p,2),f'{p/500-1:.1f}',fill='#ff0');D.text((2,p),f'{(p/500-1)*(1 if ax=="xz" else -1):.1f}',fill='#ff0')
im.save(out)
