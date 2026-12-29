import numpy as np
from PIL import Image
from scipy import ndimage as nd
d='/root/work/np/cris/';P=np.fromfile(d+'pos_o.bin','<f4').reshape(-1,3);U=np.fromfile(d+'uv_o.bin','<f4').reshape(-1,2);I=np.fromfile(d+'idx_o.bin','<u4').reshape(-1,3)
im=np.asarray(Image.open('/home/claude/bashnya/cris_c.jpg').convert('RGB')).astype(float);N=im.shape[0]
pos=np.full((N,N,3),np.nan)
for t in I:
    p=P[t]
    if p[:,2].mean()<.03 or p[:,1].max()<.79 or p[:,1].min()>.88 or abs(p[:,0]).min()>.085:continue
    q=U[t]*N;x0,y0=np.floor(q.min(0)-1).astype(int);x1,y1=np.ceil(q.max(0)+1).astype(int);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a,b,c=q;D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(D)<1e-9:continue
    l0=((b[1]-c[1])*(X+.5-c[0])+(c[0]-b[0])*(Y+.5-c[1]))/D;l1=((c[1]-a[1])*(X+.5-c[0])+(a[0]-c[0])*(Y+.5-c[1]))/D;l2=1-l0-l1;m=(l0>-.25)&(l1>-.25)&(l2>-.25)&(X>=0)&(X<N)&(Y>=0)&(Y<N)
    pos[Y[m],X[m]]=(l0[m][:,None]*p[0]+l1[m][:,None]*p[1]+l2[m][:,None]*p[2])
ax=np.abs(pos[...,0]);y=pos[...,1];L=im.mean(2)
lo=np.interp(ax,[0,.009,.03,.045,.06,.075],[.803,.803,.8135,.8195,.818,.814]);hi=np.interp(ax,[0,.01,.04,.066,.075],[.822,.826,.846,.852,.850])
z=(y>lo)&(y<hi)&(ax<.0725);core=z&(L<175);M=nd.binary_dilation(core,iterations=4)&z
# кожа: чистый лоб над бровью
sk=(y>.856)&(y<.872)&(ax<.05)&(L>190);S=np.median(im[sk],0);print('кожа',S,sk.sum(),core.sum(),M.sum())
rng=np.random.default_rng(3);n=nd.gaussian_filter(rng.standard_normal((N,N)),2);n/=n.std();n2=nd.gaussian_filter(rng.standard_normal((N,N)),7);n2/=n2.std()
C=S*np.array([.965,.90,.875])*(1+.02*n[...,None])*(1+.025*n2[...,None]);stub=(rng.random((N,N))<.012)&M;C[stub]*=.62
w=nd.gaussian_filter(M.astype(float),1.6)*nd.binary_dilation(M,iterations=2);w=np.clip(w*1.25,0,1)[...,None]
out=im*(1-w)+C*w;Image.fromarray(out.clip(0,255).astype('u1')).save('/root/work/zal/models/crnb_c.jpg',quality=91,subsampling=0)
Image.fromarray(out.clip(0,255).astype('u1')).save('/root/work/np/crnb_c.jpg',quality=91)
