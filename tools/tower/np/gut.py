import sys,os,numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
d=sys.argv[1];U=np.fromfile(d+'/uv.bin','f4').reshape(-1,2);I=np.fromfile(d+'/idx.bin','u4').reshape(-1,3);U=U-np.floor(U.min(0));S=2048;M=np.zeros((S,S),np.uint8)
T=np.round(U[I]*S-.5).astype(np.int32);T=T[(np.ptp(T,1).max(1)<64)];M[T[...,1].clip(0,S-1),T[...,0].clip(0,S-1)]=1
big=T[np.ptp(T,1).max(1)>1]
for i in range(0,len(big),4000):cv2.fillPoly(M,list(big[i:i+4000]),1) if False else [cv2.fillConvexPoly(M,t,1) for t in big[i:i+4000]]
M=cv2.erode(M,np.ones((3,3),np.uint8));ix=edt(M==0,return_distances=False,return_indices=True);print(d,'занято',round(M.mean(),3))
for k in'cmn':
    f=f'{d}/{k}_full.png'
    if not os.path.exists(f):continue
    if not os.path.exists(f'{d}/{k}_raw.png'):os.rename(f,f'{d}/{k}_raw.png')
    a=np.asarray(Image.open(f'{d}/{k}_raw.png').convert('RGB'));o=Image.fromarray(a[ix[0],ix[1]]);o.save(f,compress_level=1)
    if k=='c':o.resize((1024,1024),Image.LANCZOS).save(d+'/c.jpg',quality=88)
