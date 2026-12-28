import numpy as np,base64,sys
from PIL import Image
r=lambda n,t,k:np.fromfile(f'/root/work/pist/{n}_o.bin',t).reshape(-1,k)
P,N,U,I=r('pos','f4',3),r('nrm','f4',3),r('uv','f4',2),r('idx','u4',3)
G=np.array([float(x) for x in sys.argv[1:3]]+[0.]);L=float(sys.argv[3]) # точка хвата в осях модели, длина в метрах
k=L/(P[:,0].max()-P[:,0].min());c=lambda a:np.stack([a[:,2],a[:,1],-a[:,0]],1);p=c((P-G)*k).astype('<f4');n=c(N).astype('<f4');print(len(p),len(I),p.min(0),p.max(0))
b=p.tobytes()+n.tobytes()+U.astype('<f4').tobytes()+I.astype('<u2').tobytes();O='/home/claude/bashnya/'
open(O+'pist.js','w').write('// Пистолет: модель из Meshy. Начало координат в рукояти, ствол вдоль +z.\nexport const V = %d, F = %d, TIP = %s;\nexport const DATA = "%s";\n'%(len(p),len(I),[0,round(float(p[p[:,2]>p[:,2].max()-.004,1].mean()),4),round(float(p[:,2].max()),4)],base64.b64encode(b).decode()))
for q in'cmn':Image.open(f'/root/work/pist/{q}_full.png').convert('RGB').resize((1024,1024),Image.LANCZOS).save(f'{O}pist_{q}.jpg',quality=88)
a=np.asarray(Image.open('/root/work/pist/c_full.png').convert('RGB').resize((512,512),Image.BOX)).astype(int);g=(a[...,2]>165)&(a[...,2]>1.35*a[...,0]);Image.fromarray((a*g[...,None]).astype('u1')).save(O+'pist_e.jpg',quality=85);print('светится',g.mean())
