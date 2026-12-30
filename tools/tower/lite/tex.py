# уменьшенные картинки для телефона: цвет до 1024, рельеф и блеск вдвое, не меньше 512
import json,os,re
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
A='/home/claude/bashnya/';fs=set()
for u,_,s in json.load(open('/tmp/tw/req_full.json')):
    m=re.match(r'http://[^/]+/(.+\.jpg)$',u)
    if m and s==200:fs.add(m[1])
def one(f):
    i=Image.open(A+f).convert('RGB');w,h=i.size;aux=bool(re.search(r'_(m|n)\.jpg$|n\.jpg$',f)) and max(w,h)<=1024;t=min(1024,max(w,h)) if not aux else max(512,max(w,h)//2);k=t/max(w,h)
    o=A+'s/'+f;os.makedirs(os.path.dirname(o),exist_ok=True)
    if k<1:i=i.resize((round(w*k),round(h*k)),Image.LANCZOS)
    i.save(o,quality=82,optimize=True);a,b=os.path.getsize(A+f),os.path.getsize(o)
    if b>=a:
        import shutil;shutil.copy(A+f,o);b=a
    return a,b
with X(4) as x:r=list(x.map(one,sorted(fs)))
print(len(r),'картинок',sum(a for a,_ in r)/1e6,'->',sum(b for _,b in r)/1e6)
