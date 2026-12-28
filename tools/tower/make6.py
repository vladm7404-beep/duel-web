# Движения для сценки у алтаря -> bashnya/scn.js
import re
src=open('/root/work/anim/make3.py').read().split("G={}")[0];exec(src)
def inplace(n,t):
    q,p=clip(n,t);N=len(p);sp=(p[-1,2]-p[0,2])/(N/30)
    for a in(0,2):p[:,a]-=np.linspace(p[0,a],p[-1,a],N)
    return (q,p),abs(sp)
def zero(c):c[1][:,[0,2]]-=c[1][0,[0,2]];return c
O={};W,sp=inplace('Walking',r(0,31));print('шаг м/с',sp)
O['walk']=W;O['stand']=ST(79);O['raise']=clip('mage_soell_cast',np.concatenate([r(0,26),25+2*np.sin(np.linspace(0,9.4,40)),r(26,69)]))
O['burst']=clip('mage_soell_cast_1',r(0,len(z['mage_soell_cast_1'])));O['hit']=clip('Hit_Reaction',r(0,50));O['look']=clip('Axe_Breathe_and_Look_Around',r(0,min(120,len(z['Axe_Breathe_and_Look_Around']))))
out={}
for k,c in O.items():
    q,p=zero((c[0],c[1].copy())) if k!='walk' else c
    for i in range(1,len(q)):q[i][(q[i]*q[i-1]).sum(1)<0]*=-1
    out[k]={'n':len(q),'p':p.round(3).ravel().tolist(),'q':(q*1000).round().astype(int).ravel().tolist()};print(k,len(q))
open('/home/claude/bashnya/scn.js','w').write('// Движения для сценки у алтаря: ~/work/anim/make6.py\nexport const PACE = %.3f, CLIP = %s;\n'%(sp,json.dumps(out,separators=(',',':'))))
