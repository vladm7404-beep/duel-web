# Карта Окаёма: своя, нарисована кодом. Башня в середине, земли вокруг, края осыпаются.
import numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
from scipy.ndimage import gaussian_filter as gf,map_coordinates,distance_transform_edt as edt
W,H=2400,1600;r=np.random.default_rng(21);yy,xx=np.mgrid[:H,:W].astype(float)
def noise(s,o=5,sd=0):
    q=np.random.default_rng(sd);a=np.zeros((H,W));k=1.;t=0
    for i in range(o):
        n=max(3,int(W/s*2**i));g=q.random((int(n*H/W)+3,n+3));a+=k*map_coordinates(g,[yy*(g.shape[0]-3)/H,xx*(g.shape[1]-3)/W],order=3);t+=k;k*=.5
    return a/t
c=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
n1=noise(700,6,1);n2=noise(260,5,2);n3=noise(60,4,3)
d=np.hypot((xx-1200)/930,(yy-800)/590);an=np.arctan2(yy-800,xx-1200);f=1-d+(n1-.5)*1.15+(n2-.5)*.25
bay=np.exp(-(((xx-560)/230)**2+((yy-1120)/170)**2))*.75+np.exp(-(((xx-1870)/210)**2+((yy-560)/120)**2))*.55;f-=bay;land=f>.06
lab=None
from scipy.ndimage import label
L,k=label(land);sz=np.bincount(L.ravel());land=np.isin(L,[i for i in range(1,k+1) if sz[i]>900]);di=edt(land);do=edt(~land)
paper=mix(c('#e9d6ab')*np.ones((H,W,1)),c('#c9a56c'),(n1-.35)*1.3)+(n3-.5)[...,None]*16;edge=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy));paper=mix(paper,c('#7d5526'),np.clip(1-edge/(120+120*n2),0,1)**1.6*.75)
I=mix(paper,c('#7fa9ad'),np.where(land,0,.42*np.exp(-do/210)+.16));
# земли: акварель по областям
RG=[('Мшистый Лес',610,640,'#7d9a52'),('Белые Пики',1180,330,'#dfe3e4'),('Рдяные Степи',1770,800,'#cf8a4e'),('Янтарные Горы',1560,1180,'#d3a64a'),('Чернильная Топь',830,1130,'#77688c'),('Пепельный Берег',1240,1330,'#8f8580'),('Подножие',1200,800,'#b9b97a')]
D=np.stack([np.hypot(xx-a+(n1-.5)*330,yy-b+(n2-.5)*330)*(1 if i<6 else 1.25) for i,(_,a,b,_) in enumerate(RG)]);w=np.exp(-(D-D.min(0))/46);w/=w.sum(0);col=sum(w[i][...,None]*c(RG[i][3]) for i in range(7));idx=D.argmin(0)
I=np.where(land[...,None],I*.38+col*.62+(n3-.5)[...,None]*26+(n2-.5)[...,None]*34,I);I=mix(I,c('#5a3a1c'),np.where(land,np.exp(-di/9)*.45,np.exp(-do/5)*.35))
for k_ in(12,26,44):I=mix(I,c('#3d5f66'),np.where(~land,np.exp(-((do-k_)/1.3)**2)*(.5-.009*k_),0))
im=Image.fromarray(I.clip(0,255).astype('u1'));Z=2;im=im.resize((W*Z,H*Z),Image.LANCZOS);D_=ImageDraw.Draw(im,'RGBA');INK=(58,34,16)
ok=lambda x,y,m=14:0<=x<W and 0<=y<H and di[int(y),int(x)]>m
def ln(p,w,col=INK,a=255):D_.line([(x*Z,y*Z) for x,y in p],fill=(*col,a),width=int(w*Z),joint='curve')
def pg(p,col,a=255):D_.polygon([(x*Z,y*Z) for x,y in p],fill=(*col,a))
LAB=[(610,640,230,46),(1120,205,200,40),(1790,800,250,46),(1570,1190,250,46),(880,1135,230,46),(1250,1345,260,46),(1200,800,125,175)]
free=lambda x,y:all(abs(x-a)>p or abs(y-b)>q for a,b,p,q in LAB)
def mount(x,y,s,snow,tone):
    h=s*r.uniform(1,1.35);p=[(x-s,y)];
    for i in range(1,6):t=i/6;p.append((x-s+s*t,y-h*t+r.normal(0,s*.05)))
    p.append((x,y-h));R_=[(x,y-h)]
    for i in range(1,7):t=i/6;R_.append((x+s*t*.95,y-h*(1-t)+(r.normal(0,s*.05) if i<6 else 0)))
    pg(p+[(x,y)],tone[0]);pg([(x,y-h)]+R_[1:]+[(x,y),(x+s*.12,y-h*.45),(x-s*.08,y-h*.7)],tone[1])
    if snow:pg([(x,y-h),(x-s*.3,y-h*.7),(x-s*.14,y-h*.74),(x-s*.05,y-h*.6),(x+s*.1,y-h*.72),(x+s*.28,y-h*.7)],(250,250,248))
    ln(p,1.7);ln(R_,2.3)
    for i in range(4):t=.25+.18*i;ln([(x+s*t*.9,y-h*(1-t)+3),(x+s*t*.9-s*.16,y-h*(1-t)+h*.22)],1,INK,150)
def tree(x,y,s,kind):
    ln([(x,y),(x,y-s*.5)],1.6)
    if kind:
        for j in range(3):q=s*(.5-.12*j);b=y-s*(.3+.32*j);pg([(x-q,b),(x+q,b),(x,b-s*.55)],(66,92,50));ln([(x-q,b),(x,b-s*.55),(x+q,b),(x-q,b)],1)
    else:
        for a,b,q in((0,-.95,.42),(-.28,-.7,.34),(.28,-.7,.34)):D_.ellipse([(x+a*s-q*s)*Z,(y+b*s-q*s)*Z,(x+a*s+q*s)*Z,(y+b*s+q*s)*Z],fill=(98,126,62),outline=INK,width=2)
S=[]
for i in range(9000):
    x,y=r.uniform(60,W-60),r.uniform(60,H-60)
    if not ok(x,y,26) or not free(x,y):continue
    g=idx[int(y),int(x)];gap={0:19,1:44,2:80,3:46,4:40,5:62,6:58}[g]
    if all(math.hypot(x-a,(y-b)*1.5)>max(gap,q)*.98 for a,b,q,_ in S):S.append((x,y,gap,g))
for x,y,_,g in sorted(S,key=lambda q:q[1]):
    if g==0:tree(x,y,r.uniform(17,24),r.random()<.45)
    elif g==1:mount(x,y,r.uniform(24,42),1,((224,228,232),(150,160,176)))
    elif g==3:mount(x,y,r.uniform(23,40),0,((222,180,104),(150,104,54)))
    elif g==2:
        for j in range(5):a=x+(j-2)*5;ln([(a,y),(a+(j-2)*2.2,y-r.uniform(10,17))],1.3,(120,66,24))
    elif g==4:
        ln([(x-15,y),(x-6,y-2),(x+4,y),(x+15,y-1)],1.5,(64,50,84))
        for j in range(3):ln([(x-7+j*7,y-1),(x-7+j*7+r.normal(0,2),y-r.uniform(11,18))],1.3,(64,50,84))
    elif g==5:
        if r.random()<.45:mount(x,y,r.uniform(17,26),0,((150,138,132),(84,74,72)));D_.ellipse([(x-3)*Z,(y-26)*Z,(x+3)*Z,(y-21)*Z],fill=(214,84,40,220))
        else:ln([(x,y),(x+2,y-15),(x+9,y-23)],2);ln([(x+2,y-12),(x-7,y-20)],1.4)
    elif g==6:
        if r.random()<.6:tree(x,y,15,0)
# осколки по краям: земля крошится
for i in range(95):
    t=r.uniform(0,2*np.pi);q=r.uniform(.98,1.2);x,y=1200+math.cos(t)*1010*q,800+math.sin(t)*650*q
    if not(70<x<W-70 and 70<y<H-70) or do[int(y),int(x)]<34:continue
    s=r.uniform(5,20)*(1.25-.5*(q-.98)/.22);m=r.integers(5,8);P=[(x+math.cos(a)*s*r.uniform(.7,1.1),y+math.sin(a)*s*.62*r.uniform(.7,1.1)) for a in np.linspace(0,2*np.pi,m,endpoint=False)];pg([(a,b+s*.75*(.4+.6*abs(math.sin(j*2.1)))) for j,(a,b) in enumerate(P)],(112,80,48));pg(P,(176,160,104));ln(P+P[:1],1.5)
# дороги
def road(p):
    p=np.array(p,float);t=np.linspace(0,1,len(p));u=np.linspace(0,1,160);from scipy.interpolate import CubicSpline as CS;q=CS(t,p)(u);acc=0
    for a,b in zip(q[:-1],q[1:]):
        acc+=math.hypot(*(b-a))
        if int(acc/13)%2==0:ln([a,b],3,(120,46,24))
TOWN=[('Стылая Гавань',1262,262),('Семь Кузниц',1690,1075),('Вольный Стан',1905,905),('Сень',455,760),('Мутный Брод',1010,1060),('Зольный',1130,1400)]
for _,x,y in TOWN:road([(1200,830),((1200+x)/2+r.uniform(-60,60),(830+y)/2+r.uniform(-50,50)),(x,y)])
F=lambda s,b='Lora-Italic-Variable.ttf',v=None:(lambda f:(f.set_variation_by_axes([v]) if v else None,f)[1])(ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/'+b,int(s*Z)))
def text(x,y,s,t,v=600,sp=0,col=INK,halo=4):
    f=F(s,'Lora-Italic-Variable.ttf',v);w=sum(f.getlength(q)+sp*Z for q in t)-sp*Z;X=x*Z-w/2
    for q in t:
        D_.text((X,y*Z),q,font=f,fill=(*col,255),anchor='lm',stroke_width=halo*Z//2,stroke_fill=(238,222,180,215));X+=f.getlength(q)+sp*Z
for t,x,y in TOWN:
    for a,b,q in((-13,0,9),(0,-3,12),(12,1,8)):pg([(x+a-q*.6,y+b),(x+a+q*.6,y+b),(x+a+q*.6,y+b-q),(x+a,y+b-q*1.9),(x+a-q*.6,y+b-q)],(196,120,76));ln([(x+a-q*.6,y+b),(x+a+q*.6,y+b),(x+a+q*.6,y+b-q),(x+a,y+b-q*1.9),(x+a-q*.6,y+b-q),(x+a-q*.6,y+b)],1.4)
    text(x,y+17,19,t,500)
# башня
x,y=1200,880;g=Image.new('RGBA',im.size);GD=ImageDraw.Draw(g)
for q in range(46,0,-1):GD.ellipse([(x-q*5)*Z,(y-120-q*6)*Z,(x+q*5)*Z,(y-120+q*6)*Z],fill=(255,236,180,int(4+ (46-q)*.9)))
im.paste(Image.alpha_composite(im.convert('RGBA'),g.filter(ImageFilter.GaussianBlur(16))).convert('RGB'));D_=ImageDraw.Draw(im,'RGBA')
for j in range(24):a=j/24*2*np.pi;s=r.uniform(9,13);X,Y=x+math.cos(a)*104,y+math.sin(a)*34;
houses=sorted([(x+math.cos(a)*q,y+6+math.sin(a)*q*.33,r.uniform(8,13)) for a,q in zip(r.uniform(0,2*np.pi,46),r.uniform(48,112,46))],key=lambda q:q[1])
def hs(l):
    for a,b,q in l:P=[(a-q*.6,b),(a+q*.6,b),(a+q*.6,b-q*.9),(a,b-q*1.7),(a-q*.6,b-q*.9)];pg(P,(206,150,104));ln(P+P[:1],1.2)
hs([q for q in houses if q[1]<y+2])
for a,b,h0,h1 in((36,30,0,70),(29,25,70,140),(23,19,140,205),(17,13,205,262)):
    pg([(x-a,y-h0),(x+a,y-h0),(x+b,y-h1),(x-b,y-h1)],(86,78,92));pg([(x+a*.15,y-h0),(x+a,y-h0),(x+b,y-h1),(x+b*.15,y-h1)],(54,47,62));ln([(x-a,y-h0),(x-b,y-h1),(x+b,y-h1),(x+a,y-h0)],2.4);pg([(x-b-5,y-h1+4),(x+b+5,y-h1+4),(x+b+5,y-h1-4),(x-b-5,y-h1-4)],(112,100,112));ln([(x-b-5,y-h1+4),(x+b+5,y-h1+4),(x+b+5,y-h1-4),(x-b-5,y-h1-4),(x-b-5,y-h1+4)],1.5)
    for v in range(int(h0+18),int(h1-6),17):
        for e in(-.5,0,.5):D_.ellipse([(x+e*a-2.2)*Z,(y-v-4)*Z,(x+e*a+2.2)*Z,(y-v+3)*Z],fill=(255,214,120))
for e in(-11,0,11):pg([(x+e-5,y-262),(x+e+5,y-262),(x+e,y-262-(40 if e else 66))],(66,58,76));ln([(x+e-5,y-262),(x+e,y-262-(40 if e else 66)),(x+e+5,y-262)],2)
hs([q for q in houses if q[1]>=y+2]);pg([(x-9,y),(x+9,y),(x+9,y-18),(x,y-28),(x-9,y-18)],(255,206,110));ln([(x-9,y),(x-9,y-18),(x,y-28),(x+9,y-18),(x+9,y)],2)
text(x,y+62,34,'Башня Предела',700,1,(110,24,18));text(x,y+94,20,'город Подножие',500)
for (t,a,b,_),(A,B,_,_) in zip(RG[:6],LAB):text(A,B,37,t,700,3)
text(520,1180,30,'Тихое море',500,7,(44,78,86));text(1900,560,26,'Залив Осколков',500,5,(44,78,86));text(1990,1290,24,'Осыпь',500,10,(96,66,40));text(330,330,24,'Осыпь',500,10,(96,66,40))
# роза ветров, рамка, заглавие
x,y=2090,290
for k_,R_ in((0,92),(1,56)):
    for j in range(4):a=j*np.pi/2+k_*np.pi/4;p=(x+math.sin(a)*R_,y-math.cos(a)*R_)
    for j in range(4):
        a=j*np.pi/2+k_*np.pi/4;p=(x+math.sin(a)*R_,y-math.cos(a)*R_)
        for s_,co in((-1,(122,40,26) if not k_ else (150,110,60)),(1,(240,222,176))):q=(x+math.sin(a+s_*np.pi/4)*R_*.24,y-math.cos(a+s_*np.pi/4)*R_*.24);pg([(x,y),p,q],co);ln([(x,y),p,q,(x,y)],1.3)
for q in(68,74):D_.ellipse([(x-q)*Z,(y-q)*Z,(x+q)*Z,(y+q)*Z],outline=INK,width=3)
for t,a,b in(('С',0,-110),('Ю',0,110),('В',110,0),('З',-110,0)):text(x+a,y+b,26,t,700)
for q,w_ in((34,7),(50,2)):ln([(q,q),(W-q,q),(W-q,H-q),(q,H-q),(q,q)],w_)
for a,b in((50,50),(W-50,50),(50,H-50),(W-50,H-50)):
    for q in(26,16,7):pg([(a,b-q),(a+q,b),(a,b+q),(a-q,b)],INK if q!=16 else (190,140,60))
X,Y=390,1400;pg([(X-250,Y-62),(X+250,Y-62),(X+282,Y),(X+250,Y+62),(X-250,Y+62),(X-282,Y)],(236,216,168));
for q in(0,9):ln([(X-250+q,Y-62+q),(X+250-q,Y-62+q),(X+282-q*1.6,Y),(X+250-q,Y+62-q),(X-250+q,Y+62-q),(X-282+q*1.6,Y),(X-250+q,Y-62+q)],2.4 if not q else 1.2)
text(X,Y-4,66,'Окаём',700,12,(104,30,20))
im=im.resize((W,H),Image.LANCZOS);A=np.asarray(im).astype(float)
# сгибы
for u in(600,1200,1800):A*=(1-.13*np.exp(-((xx-u)/4)**2)+.06*np.exp(-((xx-u-9)/7)**2))[...,None]
for u in(533,1066):A*=(1-.13*np.exp(-((yy-u)/4)**2)+.06*np.exp(-((yy-u-9)/7)**2))[...,None]
Image.fromarray(A.clip(0,255).astype('u1')).save('/tmp/mn/karta.png')
