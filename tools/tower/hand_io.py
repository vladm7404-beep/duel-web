import re,base64,json,numpy as np
A='/home/claude/bashnya/'
def load(n,src=A):
    s=open(src+n+'.js').read();V=int(re.search(r'V = (\d+)',s)[1]);F=int(re.search(r'F = (\d+)',s)[1]);B=json.loads(re.search(r'BONES = (.*?);\n',s)[1]);D=base64.b64decode(re.search(r'DATA = "(.*?)"',s)[1]);o=0;out={}
    for k,t,c in(('p','<u2',3),('u','<u2',2),('n','i1',3),('j','u1',4),('w','u1',4)):
        a=np.frombuffer(D,t,V*c,o).reshape(V,c);o+=a.nbytes;out[k]=a.copy()
    out['i']=np.frombuffer(D,'<u2' if V<65536 else '<u4',F*3,o).reshape(F,3).copy();out['B']=B;out['head']=s[:s.index('export')];out['P']=out['p']/65535*2-1;return out
def save(n,m,dst=A):
    b=b''.join(m[k].tobytes() for k in('p','u','n','j','w','i'));open(dst+n+'.js','w').write(m['head']+'export const V = %d, F = %d, BONES = %s;\nexport const DATA = "%s";\n'%(len(m['p']),len(m['i']),json.dumps(m['B']),base64.b64encode(b).decode()))
