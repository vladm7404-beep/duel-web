# Прыжки героев -> clips.js: jump (с разбега) и hop (с места). Кадр выбирается по скорости взлёта.
import re
src=open('/root/work/anim/make3.py').read().split("G={}")[0];exec(src)
P='/home/claude/bashnya/clips.js';s=open(P).read()
if 'jump:' not in s and '"jump"' not in s:
    add=''
    for k,n,t in(('jump','Back_Jump_inplace',np.linspace(4,19.5,16)),('hop','Jumping_Down',np.concatenate([np.linspace(29,38,8),np.linspace(39,45,8)]))):
        q,p=clip(n,t);q=q[:,:14]
        for i in range(1,len(q)):q[i][(q[i]*q[i-1]).sum(1)<0]*=-1
        add+='"%s":%s,'%(k,json.dumps({'n':len(q),'q':q.round(4).reshape(len(q),-1).tolist()},separators=(',',':')))
    i=re.search(r'CLIPS\s*=\s*\{',s).end();s=s[:i]+add+s[i:];open(P,'w').write(s)
