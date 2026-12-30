# Облегчённые списки треугольников для врагов и героев: подробный остаётся в файле модели, здесь два запасных (вид в игре и тень).
import re,base64,numpy as np,subprocess,json,sys,os
D='/home/claude/bashnya/'
heroes='torg ella vados zuza lulu kon'.split()
src=open(D+'models.js').read()+open(D+'goblins.js').read()
names=sorted(set(re.findall(r"(\w+): \{ files: \[",src)))+heroes+[x for x in ['azra','azrael'] if os.path.exists(D+x+'.js')]
if len(sys.argv)>1: names=sys.argv[1:]
out={};tot=0
for n in names:
    fn=D+n+'.js'
    if not os.path.exists(fn): print('нет',n);continue
    s=open(fn).read();m=re.search(r'V = (\d+), F = (\d+)',s);d=re.search(r'DATA = ["\'`]([^"\'`]+)',s)
    if not m or not d: print('формат',n);continue
    V,F=map(int,m.groups());b=base64.b64decode(d[1]);w=2 if V<65536 else 4
    if len(b)<V*21+F*3*w: print('размер',n,len(b),V*21+F*3*w);continue
    o=0
    def cut(t,k):
        global o
        a=np.frombuffer(b,t,k,o);o+=a.nbytes;return a
    p=cut('<u2',V*3);u=cut('<u2',V*2);cut('i1',V*3);j=cut('u1',V*4).reshape(-1,4);wt=cut('u1',V*4).reshape(-1,4);ix=cut('<u2' if w==2 else '<u4',F*3)
    bone=j[np.arange(V),wt.argmax(1)].astype('<i4')
    with open('/tmp/in.bin','wb') as f: f.write(np.array([V,F],'<i4').tobytes()+(p/65535*2-1).astype('<f4').tobytes()+(u/65535).astype('<f4').tobytes()+bone.tobytes()+ix.astype('<i4').tobytes())
    hero=F>80000
    a,c=(34000,6000) if hero else (min(13000,int(F*.45)),3000)
    r=subprocess.run(['/root/work/lod/simp','/tmp/in.bin','/tmp/out.bin',str(a),str(c)],capture_output=True,text=True);q=open('/tmp/out.bin','rb').read();o=0;parts=[]
    for _ in range(2):
        k=int(np.frombuffer(q,'<i4',1,o)[0]);o+=4;t=np.frombuffer(q,'<i4',k*3,o).reshape(-1,3);o+=k*12
        parts.append(t)
    enc=b''
    for t in parts: enc+=t.astype('<u2' if w==2 else '<u4').tobytes()
    out[n]=[len(parts[0]),len(parts[1]),base64.b64encode(enc).decode()];tot+=len(enc)
    print(n,r.stderr.strip(),flush=True)
for n,(a,c,e) in out.items(): open(f'{D}lo_{n}.js','w').write(f"export const N = [{a}, {c}], IX = '{e}';\n")
print('всего МБ',tot/1e6)
