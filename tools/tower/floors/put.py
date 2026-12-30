# put.py номер=файл[:центр] ... : картинка этажа на карточку башни. Центр 0..1 для квадратной обрезки. Запуск из корня сайта
import sys,re,os
from PIL import Image
N=[]
for s in sys.argv[1:]:
    n,f=s.split('=');f,_,c=f.partition(':');n=int(n);c=float(c or .5);N.append(n)
    a=Image.open(f).convert('RGB');a.save(f'tools/tower/floors/{n}.jpg',quality=92);w,h=a.size
    if n%5:x=min(max(int(w*c-h/2),0),w-h);b=a.crop((x,0,x+h,h)).resize((480,480),3)
    else:t=round(w*9/16);y=max(0,(h-t)//2);b=a.crop((0,y,w,min(h,y+t))).resize((960,540),3)
    b.save(f'art/t_{n}.webp',quality=80,method=6);print(n,a.size,os.path.getsize(f'art/t_{n}.webp')//1000,'КБ')
m=open('mazeview.js').read();q=re.search(r'DRAWN = new Set\(\[([\d, ]*)\]\)',m);S=sorted({*map(int,q[1].split(',')),*N});m=m.replace(q[0],f"DRAWN = new Set([{', '.join(map(str,S))}])");open('mazeview.js','w').write(m)
