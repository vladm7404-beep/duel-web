# Оружие из Meshy -> bashnya/<имя>.js: начало координат в хвате; у стволов дуло вдоль +z, у клинков остриё вдоль +y
import numpy as np,base64,json
from PIL import Image
O='/home/claude/bashnya/'
def pack(d,name,note,L,G,fore=None,tip=None,blade=0,lit=None,rot=0):
    r=lambda n,t,k:np.fromfile(f'/root/work/{d}/{n}_o.bin',t).reshape(-1,k)
    P,N,U,I=r('pos','f4',3),r('nrm','f4',3),r('uv','f4',2),r('idx','u4',3);(P,N)=(np.stack([a[:,1],-a[:,0],a[:,2]],1) for a in (P,N)) if rot else (P,N);k=L/np.ptp(P[:,1 if blade else 0]);G=np.array([*G,0.])
    c=(lambda a:a) if blade else (lambda a:np.stack([a[...,2],a[...,1],-a[...,0]],-1));p=c((P-G)*k).astype('<f4');n=c(N).astype('<f4');pt=lambda q:c((np.array([*q,0.])-G)*k).round(4).tolist()
    b=p.tobytes()+n.tobytes()+U.astype('<f4').tobytes()+I.astype('<u2').tobytes()
    open(O+name+'.js','w').write('// %s: модель из Meshy, начало координат в хвате.\nexport const V = %d, F = %d, FORE = %s, TIP = %s;\nexport const DATA = "%s";\n'%(note,len(p),len(I),json.dumps(fore and pt(fore)),json.dumps(tip and pt(tip)),base64.b64encode(b).decode()))
    for q,s in zip('cmn',(1024,512,1024)):Image.open(f'/root/work/{d}/{q}_full.png').convert('RGB').resize((s,s),Image.LANCZOS).save(f'{O}{name}_{q}.jpg',quality=86)
    a=np.asarray(Image.open(f'/root/work/{d}/c_full.png').convert('RGB').resize((512,512),Image.BOX)).astype(int);g=lit(a[...,0],a[...,1],a[...,2]);Image.fromarray((a*g[...,None]).astype('u1')).save(f'{O}{name}_e.jpg',quality=85);print(name,len(p),len(I),p.min(0).round(2),p.max(0).round(2),'светится %.3f'%g.mean(),pt(fore) if fore else '',pt(tip) if tip else '')
pack('waxe','waxe','Топор Торгрима',1.05,(0,-.046),tip=(0,.61),blade=1,lit=lambda r,g,b:(b>150)&(b>1.35*r))
pack('wdag','wdag','Клинок Эллы',.42,(.03,-.55),tip=(.1,.9),blade=1,lit=lambda r,g,b:(r>90)&(r>5.5*(g+1)))
pack('wvad','wvad','Пистолет ВАдоса',.36,(.74,-.05),tip=(-.94,.28),lit=lambda r,g,b:(b>150)&(b>1.12*r)&(b>r+22))
pack('wsmg','wsmg','Автомат Люлю',.68,(.24,-.08),fore=(-.5,.13),tip=(-.95,.26),lit=lambda r,g,b:(g>120)&(g>1.18*r))
pack('wsho','wsho','Дробовик Константиныча',.96,(.39,-.1),fore=(-.4,-.02),tip=(-.95,.16),lit=lambda r,g,b:(r>150)&(r>1.9*b)&(g>70))
pack('wrif','wrif','Винтовка Зузы',.94,(.49,-.09),fore=(-.3,.04),tip=(-.95,.14),lit=lambda r,g,b:(r>235)&(g>165)&(b<190))

pack('wsni','wsni','Снайперская винтовка',1.24,(.5,-.1),fore=(-.02,-.04),tip=(-.95,.03),lit=lambda r,g,b:r>999)
pack('wswd','wswd','Меч',1.06,(0,-.62),tip=(0,.95),blade=1,rot=1,lit=lambda r,g,b:(b>90)&(b>1.35*r))
pack('wgrn','wgrn','Гранатомёт',.74,(.5,-.2),fore=(-.56,-.12),tip=(-.95,.145),lit=lambda r,g,b:(r>190)&(r>1.5*b))
