import sys,os,json,shutil,subprocess,glob
os.environ.setdefault('RAT','1');sys.path.insert(0,'/root/work/glb');import hum;from hum import *
import numpy as np
O='/home/claude/bashnya/';M=json.load(open('/root/work/np/meas.json'))
no=lambda r,g,b:(r>250)&(g<3)&(b>250)
# плечо y, локоть y, кончики пальцев, шея, полуширина головы, радиус руки, бедро, колено, стопа, радиус ноги, юбка, есть ли хвост, имя
C={'elfm':dict(s=.52,e=.25,h=(.53,-.1,.06),n=.65,hx=.16,r=.13,hip=(.1,-.05,-.02),k=(.135,-.42,-.01),f=(.165,-.82,-.05),lr=.13,sk=-.14,t='Лесной эльф'),
'nelf':dict(s=.52,e=.22,h=(.47,-.14,.05),n=.68,hx=.15,r=.16,hip=(.11,-.05,-.02),k=(.15,-.42,-.01),f=(.19,-.82,-.05),lr=.15,sk=-.27,t='Северный эльф'),
'dwar':dict(s=.48,e=.16,h=(.6,-.29,.1),n=.6,hx=.24,r=.2,hip=(.15,-.14,-.02),k=(.185,-.5,-.03),f=(.21,-.82,-.06),lr=.19,sk=-.3,t='Старый дворф'),
'cat1':dict(s=.53,e=.27,h=(.52,-.1,.1),n=.66,hx=.19,r=.11,hip=(.1,-.03,.02),k=(.165,-.42,.04),f=(.2,-.84,.02),lr=.12,sk=0,t='Рысь с серебряной гривой',tail=-.085),
'cat2':dict(s=.53,e=.27,h=(.52,-.1,.1),n=.66,hx=.19,r=.11,hip=(.1,-.03,.02),k=(.155,-.42,.03),f=(.19,-.84,.0),lr=.12,sk=-.05,t='Рысь с красной гривой',tail=-.085),
'wol1':dict(s=.52,e=.27,h=(.56,-.1,.1),n=.66,hx=.18,r=.15,hip=(.1,-.05,.01),k=(.15,-.42,.02),f=(.185,-.83,-.01),lr=.14,sk=-.05,t='Степной волк',tail=-.115),
'wol2':dict(s=.52,e=.27,h=(.56,-.1,.1),n=.66,hx=.18,r=.15,hip=(.1,-.05,.01),k=(.15,-.42,.02),f=(.18,-.83,-.01),lr=.14,sk=-.05,t='Белый волк',tail=-.115),
'cris':dict(s=.52,e=.26,h=(.555,-.07,.06),n=.66,hx=.14,r=.13,hip=(.09,-.05,-.02),k=(.12,-.42,-.02),f=(.145,-.82,-.05),lr=.12,sk=-.14,t='Криспин, смотритель нижних этажей'),
'aris':dict(s=.52,e=.25,h=(.325,-.17,.04),n=.66,hx=.16,r=.1,hip=(.09,-.05,-.02),k=(.125,-.42,-.02),f=(.145,-.82,-.05),lr=.12,sk=-.34,t='Аристократ'),
'velo':dict(s=.52,e=.24,h=(.516,-.12,.05),n=.7,hx=.14,r=.18,hip=(.1,-.05,-.02),k=(.135,-.45,-.02),f=(.155,-.82,-.05),lr=.13,sk=-.42,t='Велор, голос башни'),
'voin':dict(s=.52,e=.25,h=(.42,-.13,.1),n=.7,hx=.16,r=.15,hip=(.11,-.05,-.02),k=(.15,-.45,-.01),f=(.19,-.82,-.03),lr=.15,sk=-.4,t='Воин'),
'elfw':dict(s=.52,e=.25,h=(.53,-.09,.09),n=.66,hx=.2,r=.13,hip=(.1,-.05,-.02),k=(.13,-.42,-.01),f=(.17,-.82,-.03),lr=.13,sk=-.42,t='Лучница'),
'gnom':dict(s=.5,e=.18,h=(.64,-.2,.12),n=.66,hx=.22,r=.2,hip=(.15,-.12,-.02),k=(.19,-.48,-.02),f=(.225,-.82,-.04),lr=.19,sk=-.4,t='Гном'),
'star':dict(s=.52,e=.25,h=(.52,-.08,.14),n=.66,hx=.19,r=.14,hip=(.1,-.05,-.02),k=(.15,-.42,-.02),f=(.17,-.82,-.045),lr=.13,sk=-.6,t='Старик-странник'),
'naem':dict(s=.52,e=.25,h=(.39,-.15,.13),n=.66,hx=.2,r=.14,hip=(.11,-.05,-.02),k=(.15,-.45,-.01),f=(.2,-.82,-.02),lr=.15,sk=-.45,t='Наёмник'),
'nae2':dict(s=.52,e=.25,h=(.336,-.137,.09),n=.7,hx=.16,r=.13,hip=(.1,-.05,-.02),k=(.15,-.45,-.01),f=(.19,-.82,-.045),lr=.15,sk=-.3,t='Второй наёмник'),
'cele':dict(s=.52,e=.25,h=(.46,-.11,.05),n=.66,hx=.14,r=.11,hip=(.09,-.05,-.02),k=(.12,-.42,-.035),f=(.15,-.82,-.06),lr=.12,sk=-.3,t='Целительница'),
'orkk':dict(s=.52,e=.22,h=(.49,-.2,.12),n=.67,hx=.2,r=.18,hip=(.13,-.05,-.02),k=(.17,-.45,0),f=(.22,-.82,-.03),lr=.18,sk=-.4,t='Полуорк'),
'luch':dict(s=.52,e=.25,h=(.466,-.145,.13),n=.69,hx=.17,r=.15,hip=(.11,-.05,-.02),k=(.16,-.42,-.03),f=(.2,-.82,0),lr=.16,sk=-.75,t='Особый герой в маске'),
'valk':dict(s=.51,e=.27,h=(.553,-.07,.115),n=.67,hx=.17,r=.13,hip=(.11,-.05,-.02),k=(.16,-.42,-.01),f=(.2,-.82,-.03),lr=.15,sk=-.5,t='Валькрис, палач администрации'),
'morv':dict(s=.52,e=.26,h=(.496,-.05,.05),n=.65,hx=.13,r=.12,hip=(.09,-.05,-.02),k=(.115,-.42,-.02),f=(.14,-.82,-.04),lr=.12,sk=-.33,t='Морвен, безмолвная')}
C.update({'goba':dict(ti=0.49,s=.46,e=.2,h=(.6,-.08,.1),n=.6,hx=.27,hz=-.115,r=.13,hip=(.11,-.1,-.01),k=(.18,-.46,.0),f=(.2,-.82,-.04),lr=.13,sk=-.35,t='Гоблин-лучник'),
'gobs':dict(ti=0.46,s=.27,e=.03,h=(.6,-.27,.1),n=.42,hx=.37,r=.14,hip=(.13,-.22,-.02),k=(.24,-.5,.01),f=(.21,-.82,-.06),lr=.15,sk=-.52,t='Гоблин-шаман'),
'gobw':dict(ti=0.45,s=.33,e=.06,h=(.64,-.24,.1),n=.51,hx=.45,ex=lambda a,y,z:(a<.15)&(y>.435)&(z>.02),r=.15,hip=(.15,-.2,-.05),k=(.24,-.52,-.01),f=(.25,-.82,-.09),lr=.16,sk=-.45,t='Гоблин в кастрюле'),
'gobt':dict(ti=0.49,s=.4,e=.13,h=(.64,-.2,.08),n=.525,hx=.4,r=.13,hip=(.13,-.2,-.05),k=(.21,-.5,-.03),f=(.25,-.82,-.09),lr=.15,sk=-.3,t='Гоблин-воришка'),
'hobs':dict(ti=0.4,s=.5,e=.23,h=(.53,-.1,.08),n=.62,hx=.17,r=.16,hip=(.12,-.15,-.02),k=(.2,-.45,.02),f=(.22,-.82,-.06),lr=.15,sk=-.38,t='Хобгоблин-солдат'),
'hobc':dict(ti=0.425,s=.47,e=.16,h=(.56,-.17,.06),n=.5,hx=.21,hz=-.11,r=.18,hip=(.13,-.15,-.02),k=(.23,-.45,.03),f=(.24,-.82,-.04),lr=.17,sk=-.45,t='Хобгоблин-вождь')})
C['mamo']=dict(s=.5,e=.26,h=(.55,.01,.19),n=.66,hx=.17,r=.13,hip=(.1,-.05,-.02),k=(.15,-.42,.02),f=(.18,-.82,-.03),lr=.14,sk=-.93,zc=lambda y:-.085+(.3-y).clip(0,.2)*.5,t='Незнакомец в дорогом плаще (Мамоа)')
def rig(n,out,big,tri):
    d='/root/work/np/'+out;os.makedirs(d,exist_ok=True)
    if out!=n:
        for f in('pos.bin','nrm.bin','uv.bin','idx.bin','c_full.png','m_full.png','n_full.png'):
            if not os.path.exists(f'{d}/{f}'):os.symlink(f'/root/work/np/{n}/{f}',f'{d}/{f}')
    if big and os.path.exists('/root/work/glb/dec'):subprocess.run(['/root/work/glb/dec',str(tri)],cwd=d,check=True,stdout=subprocess.DEVNULL)
    elif not big:subprocess.run(['python3','/root/work/np/light.py',d,str(tri)],check=True,stdout=subprocess.DEVNULL);print(subprocess.run(['python3','/root/work/glb/respeck.py','np/'+out,'1' if not big else '3'],capture_output=True,text=True).stdout.strip().split('\n')[-1])
    c=C[n];m=M[n];k,b=m['line'];gk,gb=m['gap'];arm=min(m['arm'],.42);S=(k*c['s']+b,c['s'],m['mz'] if m['mz']==m['mz'] else -.02);E=(k*c['e']+b,c['e'],S[2]*.6+c['h'][2]*.4);H=c['h'];dx,dy=E[0]-S[0],E[1]-S[1];l=np.hypot(dx,dy);dx/=l;dy/=l;R=c['r'];SL=(E[0]-S[0])*dx+(E[1]-S[1])*dy
    pr=lambda a,y:(a-S[0])*dx+(y-S[1])*dy;pe=lambda a,y:np.abs((a-S[0])*-dy+(y-S[1])*dx)
    ti=c.get('ti',9);low=lambda a,y:(y<arm)&((a>gk*y+gb)&(pe(a,y)<R*1.15)|(a>ti)&(y<c['e']-.12)&(pe(a,y)<R*2))&(pr(a,y)>0)
    A=lambda a,y,z:low(a,y)|(y>=arm-.02)&(pr(a,y)>.012)&(pe(a,y)<R)&(a>S[0]*.86)
    F=lambda a,y,z:low(a,y)&(pr(a,y)>SL)
    if c.get('zc'):# плащ за рукой: по глубине рука отделена от ткани
        zc=c['zc'];A0,F0=A,F;A=lambda a,y,z:A0(a,y,z)&(z>zc(y));F=lambda a,y,z:F0(a,y,z)&(z>zc(y))
    tail=None
    if c.get('tail'):
        zt=c['tail'];tail=(lambda x,y,z:((z<zt)&(y<.0)&(y>-.55)&(np.abs(x)<.32)|(x>.27)&(y<-.12)&(y>-.55)),(.03,-.02,zt-.03),(.24,-.33,-.17))
    hum.FOOT=c['f'];hum.HZ=c.get('hz',-9);hum.LE=None
    if n=='wol2':
        LE=np.array([.285,.25,.03]);v=LE[:2]-np.array(S[:2]);vl=np.linalg.norm(v);v/=vl;lw=lambda a,y,z:(a>.225)&(y<.3)&(y>-.32)&(z>-.07);pl=lambda a,y:(a-S[0])*v[0]+(y-S[1])*v[1]
        hum.LE=(LE.tolist(),lambda a,y,z:lw(a,y,z)|(y>=.28)&(pl(a,y)>.012)&(np.abs((a-S[0])*-v[1]+(y-S[1])*v[0])<.12)&(a>S[0]*.86),lambda a,y,z:lw(a,y,z)&(pl(a,y)>vl))
    hum.EX=c.get('ex');hum.LIM,hum.SMO=(14,9) if n[:3] in('gob','hob') else (None,None);hum.BIG={'c':2048,'m':512,'n':1024} if big else None
    import pack;pack.TEX=None if big else {'c':1024,'m':512,'n':512}
    human('np/'+out,out,c['t']+': модель из Meshy.',S,E,H,c['hip'],c['k'],c['n'],c['hx'],A,F,(c['f'][0],-.9,0),c['lr'],no,c['sk'],tail)
    for f in glob.glob(O+out+'_e.jpg'):os.remove(f)
    if out!=n:
        for f in glob.glob(O+out+'_[cmn].jpg'):os.remove(f)
if __name__=='__main__':
    for a in sys.argv[1:]:
        n,k=a.split(':')
        if k=='h':rig(n,n,True,26000)
        elif k=='f':rig(n,n+'_f',False,1700)# совсем лёгкий, для дальних рядов толпы
        else:rig(n,n+'_l',False,{'cele':14000,'voin':14000,'naem':14000,'nae2':14000,'star':14000,'elfw':8000}.get(n,4800))
