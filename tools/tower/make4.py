# Удары и броски героев в бою -> bashnya/moves.js (верх тела: корпус, голова, руки, кисти)
import sys;sys.argv=['x'];src=open('/root/work/anim/make3.py').read();exec(src[:src.index("v=join(")])
KY=['chest','head','armR','foreR','armL','foreL','handR','handL'];ix=[ROT.index(k) for k in KY];out={}
for name,m,a,b in(('slash','Right_Hand_Sword_Slash',5,31),('triple','Triple_Combo_Attack',8,86),('hurl','mage_soell_cast_4',7,37),('axe','Attack',9,42),('ready','Combat_Stance',0,1),('reload','Standing_Reload',4,78),('reloadRun','Running_Reload',4,86)):
    q=clip(m,r(a,b))[0][:,ix]
    for i in range(1,len(q)):q[i][(q[i]*q[i-1]).sum(1)<0]*=-1
    out[name]={'n':len(q),'q':(q*1000).round().astype(int).ravel().tolist()};print(name,len(q))
open('/home/claude/bashnya/moves.js','w').write('// Удары и броски героев: ~/work/anim/make4.py\nexport const UP = %s, MOVE = %s;\n'%(json.dumps(KY),json.dumps(out,separators=(',',':'))))
