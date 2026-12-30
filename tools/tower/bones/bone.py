import build as b,numpy as np,os,json,sys
from hum import *
import hum,pack
C=b.C;M=b.M
C['dskl']=dict(s=.52,e=.22,h=(.44,-.08,.08),n=.62,hx=.3,r=.19,hip=(.1,-.1,-.01),k=(.125,-.42,.0),f=(.14,-.8,-.04),lr=.16,sk=-.05,t='Зелёный скелет');M['dskl']['line']=[-.18,.345];M['dskl']['gap']=[-.25,.265];M['dskl']['mz']=-.02
C['zomb']=dict(s=.5,e=.2,h=(.5,-.08,.05),n=.64,hx=.17,r=.17,hip=(.12,-.08,-.01),k=(.16,-.42,.0),f=(.19,-.82,-.05),lr=.15,sk=-.3,t='Недокаменевший')
glow={'dskl':lambda r,g,b:(g>85)&(g>r*1.25)&(g>b*1.25),'zomb':lambda r,g,b:(b>120)&(b>r+22)&(b>g+3)}
def go(n,tri):
    b.no=glow[n];rm=os.remove;os.remove=lambda f:None
    b.rig(n,n+'_l',False,tri);os.remove=rm
    O='/home/claude/bashnya/'
    for e in('.js','_c.jpg','_m.jpg','_n.jpg','_e.jpg'):os.replace(O+n+'_l'+e,O+n+e)
if __name__=='__main__':
    for n in sys.argv[1:]:go(n,14000)
