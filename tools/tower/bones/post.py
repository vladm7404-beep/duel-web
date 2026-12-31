import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
a=Image.open('/tmp/v0.jpg').convert('RGB');b=np.asarray(Image.open('/tmp/v1.png').convert('RGB')).astype(np.float32)/255;b=b**2.2
H,W,_=b.shape;lum=b.mean(-1);bright=np.clip(lum-.5,0,None)[...,None]*b*1.6
im=lambda x:Image.fromarray((np.clip(x,0,1)*255).astype('uint8'));f=lambda x,s:np.asarray(im(x).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)/255
bloom=f(bright,14)*.35+f(bright,60)*.4
# лучи: растягиваем яркое небо от солнца
sx,sy=215,75;ray=np.clip(lum-.62,0,.6)[...,None]*np.array([1,.74,.46]);yy,xx=np.mgrid[0:H,0:W];acc=np.zeros_like(b);n=48
for i in range(n):
    k=1-.8*i/n;X=np.clip(sx+(xx-sx)*k,0,W-1).astype(int);Y=np.clip(sy+(yy-sy)*k,0,H-1).astype(int);acc+=ray[Y,X]*(1-i/n)
acc=f(acc/n*2.1,2);c=b*1.06+bloom*.55+acc*.42
c=c/(1+c*.22)*1.16;g=c.mean(-1,keepdims=True);c=g+(c-g)*1.14;v=1-.28*(((xx/W-.5)**2+(yy/H-.5)**2)*2)[...,None];c=np.clip(c*v,0,1)**(1/2.2);b=Image.fromarray((c*255).astype('uint8'))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s);o=Image.new('RGB',(1600,1840),'#14100e')
for i,(m,t) in enumerate(((a,'Наш движок, как можно сделать уже сейчас'),(b,'Unity на максималках, примерно так'))):
    m=m.copy();d=ImageDraw.Draw(m);d.text((40,836),t,font=F(34),fill='#ffd45e',stroke_width=4,stroke_fill='#000');o.paste(m,(0,i*940))
o.save('/home/claude/bossy/Наш движок и Unity.jpg',quality=92);o.resize((1200,1380)).save('/tmp/o.jpg')
