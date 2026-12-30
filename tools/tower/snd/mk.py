# Звуки и музыка пролога: живые записи под CC0 (npm: game-sound-effects, @fastmotion/sfx, media-cut-workbench-sounds-sfx, supersonic-scsynth-samples) + свой синтез.
# python3 mk.py [имена]; записи лежат в SRC. Готовое: bashnya/snd/*.mp3
import sys,os,subprocess as P,numpy as np,scipy.signal as S,functools
SRC=os.environ.get('SRC','/tmp/sp');OUT='/home/claude/bashnya/snd/';sr=44100;rng=np.random.default_rng(5);IX={}
for d,_,f in os.walk(SRC):
    for x in f:
        if x.rsplit('.',1)[-1] in('mp3','flac','wav','ogg'):IX.setdefault(x.rsplit('.',1)[0],d+'/'+x)
@functools.lru_cache(None)
def smp(n,rate=1.):
    a=np.frombuffer(P.run(['ffmpeg','-v','error','-i',IX[n],'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float)
    a=a/(abs(a).max()+1e-9)
    if rate!=1:m=int(len(a)/rate);x=np.arange(m)*rate;a=np.stack([np.interp(x,np.arange(len(a)),a[:,c]) for c in(0,1)],1)
    return a
def flt(x,lo=None,hi=None,o=2):
    if lo:x=S.sosfilt(S.butter(o,lo,'hp',fs=sr,output='sos'),x,axis=0)
    if hi:x=S.sosfilt(S.butter(o,hi,'lp',fs=sr,output='sos'),x,axis=0)
    return x
Z=lambda t:np.zeros((int(t*sr),2));T=lambda t:np.arange(int(t*sr))/sr
def put(b,a,t,g=1.,pan=0.):
    i=int(t*sr);n=min(len(a),len(b)-i)
    if n>0:b[i:i+n]+=a[:n]*g*np.array([min(1,1-pan),min(1,1+pan)])
def nz(t,lo=None,hi=None,o=2):return flt(rng.normal(size=(int(t*sr),2)),lo,hi,o)
@functools.lru_cache(None)
def ir(sec,hi):n=int(sec*sr);h=flt(rng.normal(size=(n,2))*np.exp(-6.9*np.arange(n)/n)[:,None],120,hi);return h/np.sqrt((h**2).sum(0))
def verb(x,sec=2.5,wet=.35,hi=4500):
    h=ir(sec,hi);y=np.stack([S.fftconvolve(x[:,c],h[:,c]) for c in(0,1)],1)[:len(x)+int(sec*sr*.7)];o=np.zeros_like(y);o[:len(x)]=x*(1-wet*.5);return o+y*wet
def env(n,a,r):e=np.ones(n);i=min(n,int(a*sr));j=min(n,int(r*sr));e[:i]*=np.linspace(0,1,i)**1.5;e[-j:]*=np.linspace(1,0,j)**1.5;return e[:,None]
def loop(x,f=1.):k=int(f*sr);y=x[:-k].copy();u=np.linspace(0,1,k)[:,None];y[:k]=y[:k]*np.sqrt(u)+x[-k:]*np.sqrt(1-u);return y
def sub(a,b,t,dec=3.):x=T(t);f=b+(a-b)*np.exp(-x*5);s=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*dec);return np.stack([s,s],1)
def grains(t,names,n,r=(.4,1.),g=(.2,1.),shape=lambda u:1.):
    b=Z(t+1.5)
    for _ in range(n):u=rng.random();put(b,smp(names[rng.integers(len(names))],round(rng.uniform(*r),1)),u*t,rng.uniform(*g)*shape(u),rng.uniform(-.8,.8))
    return b
q=lambda p,*n:[f'{p}_{i:03d}' for i in(n or range(5))]
MIN=q('impactMining');GL=q('impactGlass_light');GH=q('impactGlass_heavy');ML=q('impactMetal_light');PL=q('impactPlate_heavy');EX=q('explosionCrunch');MIN=[m for m in MIN if m in IX];GL=[m for m in GL if m in IX]
F={}
def far(b,t,g,pan):put(b,verb(flt(np.vstack([smp(EX[rng.integers(5)],.4),Z(.1)]),None,420),3,.8,700),t,g,pan)
def war():
    b=Z(19);b+=nz(19,30,140)*(.10*(1+.4*np.sin(T(19)*.9))[:,None])
    for t,g,p in((.6,.9,-.5),(3.9,.6,.6),(6.3,1.,.2),(9.4,.5,-.7),(12.2,.9,.5),(15.6,.7,-.2)):far(b,t,g,p)
    gun=Z(19)
    for _ in range(9):
        t=rng.uniform(.5,17);n=rng.integers(3,9);d=rng.uniform(.07,.12);p=rng.uniform(-.8,.8)
        for i in range(n):k=int(.05*sr);put(gun,rng.normal(size=(k,2))*np.exp(-np.arange(k)/sr*90)[:,None],t+i*d,rng.uniform(.6,1),p)
    b+=verb(flt(gun,300,1700),2.2,.8,1800)[:len(b)]*.22
    x=T(19);f=430+170*np.sin(2*np.pi*x/6.5-1.5);s=np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/sr));s=np.stack([s,s],1);b+=flt(verb(s,3,.95,1500)[:len(b)],250,1300)*.022
    return loop(b,3)
def truck():
    t=16;x=T(t);f=31+2.5*np.sin(x*.8)+1.2*np.sin(x*2.3);ph=2*np.pi*np.cumsum(f)/sr;e=sum(np.sin(k*ph+k*k)/k**.8 for k in(1,2,3,4,6,8,12))*(1+.25*np.sin(ph/2));e=np.tanh(e*.8);b=np.stack([e,np.roll(e,90)],1);b=flt(b,28,380)*.45+nz(t,60,240)*.22
    for u in np.sort(rng.uniform(0,t-1,26)):put(b,flt(smp(ML[rng.integers(5)],.6),200,2600),u,rng.uniform(.04,.16),rng.uniform(-.6,.6))
    for u in(2.1,6.7,11.3):put(b,flt(smp('impactPlank_medium_000',.5),None,900),u,.5);put(b,sub(70,40,.5,8),u,.5)
    return loop(b,2)
def boom():b=Z(4.5);put(b,smp('cinematic-slam-massive'),0,.8);put(b,smp(EX[0],.6),0,.8);put(b,sub(90,30,2.5,2),0,.9);put(b,grains(1.6,MIN,22,(.5,.9),(.1,.35)),.25,.5);return verb(b,2.5,.3,3000)
def rift():
    # нарастание до 3.4 с, удар, звон
    b=Z(9);x=T(3.4);u=(x/3.4)[:,None];put(b,nz(3.4,150,2500)*u**3*.35,0);put(b,flt(smp('riser-4s-strong'),None,6000)[-int(3.4*sr):],0,.6);s=np.sin(2*np.pi*np.cumsum(50+520*(x/3.4)**3)/sr);put(b,np.stack([s,s],1)*u**2*.25,0)
    put(b,smp('cinematic-slam-massive'),3.4,1.);put(b,smp('cinematic-thunder-massive'),3.4,.7);put(b,sub(110,24,3,1.4),3.4,1.);y=T(5.5);r=(np.sin(2*np.pi*3150*y)*.5+np.sin(2*np.pi*3163*y)*.5)*np.exp(-y*.8)*np.minimum(1,y*3);put(b,np.stack([r,r],1),3.5,.05);return verb(b,3,.3)
def gate():
    b=Z(5.5);a=flt(np.vstack([smp('mechanical-slider-heavy',.3),smp('mechanical-slider-heavy',.25)]),60,2200);put(b,a*env(len(a),.4,.6),.3,.7);x=T(4.6);f=95+22*np.sin(x*1.7)+9*np.sin(x*7);c=S.sawtooth(2*np.pi*np.cumsum(f)/sr)*(.5+.5*np.sin(x*31+3*np.sin(x*3)));c=flt(np.stack([c,c],1),180,1500);put(b,c*env(len(c),.8,1.),.3,.16);put(b,nz(4.8,30,130)*env(int(4.8*sr),.6,1),.2,.28);put(b,smp('mechanical-latch-heavy',.5),0,1.);put(b,smp('impactPlate_heavy_001',.4),.05,.7);return verb(b,3.4,.5,3000)
def thun():b=Z(5);put(b,smp('cinematic-thunder-massive'),0,.9);put(b,smp('146-thunder'),0,.7);k=nz(.25,1800)*np.exp(-T(.25)*22)[:,None];put(b,k,0,.7);put(b,sub(120,30,2,2.5),0,.7);return verb(b,2.5,.25)
def quake():b=Z(6.5);put(b,smp('bass-rumble-long'),0,.7);put(b,nz(6,25,110)*env(6*sr,.15,4),0,.55);put(b,smp('cinematic-slam-big'),.05,.8);put(b,grains(4,MIN+PL,70,(.3,.8),(.1,.5),lambda u:1-u*.8),.1,.8);return verb(b,2.6,.3,3500)
def rocks():b=Z(3.5);put(b,grains(2.2,MIN+PL,46,(.4,.9),(.15,.6),lambda u:1-u*.7),0,1.);put(b,sub(75,34,1.2,3),0,.7);return verb(b,2,.3,4000)
def creep():
    b=grains(4,MIN+['foley-wood-slide'],85,(.7,1.6),(.05,.35),lambda u:.4+u);b=flt(b,180,5200);k=nz(4,400,2600)*(np.abs(np.sin(T(4)*13)*np.sin(T(4)*5.1))**3)[:,None];put(b,k,0,.12);return verb(b,2.2,.35)
def crumb():
    b=grains(4.2,MIN,110,(.5,1.8),(.05,.4),lambda u:np.exp(-u*1.6));put(b,smp('impactPlate_heavy_001',.45),0,.7);put(b,nz(4.6,900,6500)*env(int(4.6*sr),.5,3)**1.5,.1,.10);return verb(b,2.6,.35)
def crack():b=Z(1.4);put(b,smp(MIN[0],.7),0,.9);put(b,smp('impactGlass_medium_000',.6),.03,.35);put(b,smp(MIN[1],1.1),.11,.4);return verb(b,1.8,.3)
def ice():
    b=grains(3,GL,70,(.8,1.9),(.03,.22),lambda u:1-u*.5);b=flt(b,700);put(b,flt(smp('shimmer-long-soft'),600),0,.35);put(b,nz(3.2,3500,11000)*env(int(3.2*sr),.5,2),0,.05);return verb(b,2.8,.5,8000)
def shat():b=Z(3);put(b,smp('032-glass-break'),0,.8);put(b,smp('impactGlass_heavy_000',.6),0,.9);put(b,sub(100,35,1,4),0,.6);put(b,grains(1.3,GL,30,(.8,1.6),(.05,.3)),.1,.7);return verb(b,2.4,.35,7000)
def fire():b=Z(4.5);put(b,smp('034-explosion'),0,.8);put(b,smp('lowFrequency_explosion_000',.7),0,.8);x=T(4);put(b,nz(4,90,1300)*(np.exp(-x*1.1)*(1+.35*np.sin(x*29+np.sin(x*11)*3)))[:,None],0,.5);put(b,sub(95,30,2,2),0,.8);return verb(b,2.4,.25)
def suck():b=Z(1.9);r=flt(smp('reverse-whoosh-long-strong'),None,5000);put(b,r[-int(1.9*sr):],0,.9);x=T(1.9);put(b,nz(1.9,100,900)*(x/1.9)[:,None]**2,0,.35);return b
def wind():
    t=7;x=T(t);a=nz(t,220,900);b2=nz(t,700,2400);m=(.5+.5*np.sin(x*1.9-1.4))[:,None];w=(a*(.5+m*.6)+b2*m**2*.5)*env(int(t*sr),1.,2.5);return verb(w*.6,2,.25)
def breeze():
    # спокойный ветер в траве, по кругу без шва
    t=14;x=T(t);m=(.55+.3*np.sin(2*np.pi*x/7)+.15*np.sin(2*np.pi*x/3.5+1))[:,None];y=nz(t,160,800)*(.5+m*.6)+nz(t,2200,7500)*m**2*.32;k=2*sr;w=np.linspace(0,1,k)[:,None];o=y[:-k].copy();o[:k]=o[:k]*np.sqrt(w)+y[-k:]*np.sqrt(1-w);return o
def whip():# «фух»: резкий поворот головы
    b=Z(.5);n=int(.3*sr);x=np.arange(n)/n;u=np.exp(-((x-.42)/.17)**2)[:,None];w=np.clip((x-.2)/.5,0,1)[:,None];lo=nz(.3,220,900)[:n];hi=nz(.3,900,3800)[:n];lo/=abs(lo).max();hi/=abs(hi).max();put(b,(lo*(1-w)+hi*w*.7)*u,0,1.);put(b,(lo*w)*u,.03,.6);return verb(b,.6,.12,3500)
def fairy():b=Z(3.5);put(b,smp('shimmer-long-sparkle'),0,.7)
def fairy():
    b=Z(4)
    for i,f in enumerate((880,1175,1568,2093,2637)):x=T(1.8);s=np.sin(2*np.pi*f*x)*np.exp(-x*3.2)+.3*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*7);put(b,np.stack([s,s],1),i*.15,.2,(-1)**i*.4)
    put(b,smp('shimmer-long-sparkle'),0,.3);return verb(b,3,.5,9000)
def heal():b=Z(5);put(b,smp('ambi_choir',.75),0,.6);put(b,smp('shimmer-long-soft',.8),.3,.4);return verb(b,3.4,.55)
def beat():b=Z(1.3);put(b,sub(75,40,.35,9),0,1.);put(b,sub(66,36,.4,9),.24,.75);put(b,flt(smp('drum_bass_soft',.6),None,300),0,.5);put(b,flt(smp('drum_bass_soft',.55),None,260),.24,.4);return verb(b,1.8,.25,900)
def dread():
    t=6;x=T(t);b=Z(t)
    for f in(36.7,55,58.3,77.8):s=S.sawtooth(2*np.pi*f*x+3*np.sin(x*.7+f));b+=flt(np.stack([s,np.roll(s,300)],1),30,240)*.2
    put(b,flt(smp('ambi_dark_woosh',.7),None,1800),0,.4);return verb(b*env(len(b),1.2,2.5),3,.4,1500)
def step():b=Z(.7);put(b,flt(smp('footstep_concrete_001',.8),None,2600),0,.8);return verb(b,1.6,.35,2500)
def steps():
    b=Z(5.5);n=q('footstep_concrete')
    for w in range(6):
        t=rng.uniform(0,.5);p=(w-2.5)*.22
        while t<5:put(b,flt(smp(n[rng.integers(5)] if n[0] in IX else 'footstep_concrete_001',round(rng.uniform(.7,.95),2)),None,2600),t,rng.uniform(.3,.65)*(1-t*.07),p);t+=rng.uniform(.5,.62)
    return verb(b,2.4,.4,2500)
def birds():
    b=Z(4)
    for _ in range(46):put(b,flt(smp('foley-fabric-touch',round(rng.uniform(1.2,2.),1)),500,4500),rng.exponential(.8),rng.uniform(.1,.4),rng.uniform(-.8,.8))
    for t in(.4,.9,1.7):put(b,smp('misc_crow',round(rng.uniform(.85,1.1),2)),t,.25,rng.uniform(-.6,.6))
    return verb(b,1.6,.25)
def hall():
    t=17;b=flt(smp('ambi_haunted_hum',.6),40,700);b=np.tile(b,(int(t*sr/len(b))+1,1))[:t*sr]*.35 if len(b)<t*sr else b[:t*sr]*.35;x=T(t);b=b+nz(t,60,260)*.05*(1+.5*np.sin(x*.7))[:,None]
    for _ in range(40):put(b,flt(nz(.05,300,2200),None,2000)*env(int(.05*sr),.004,.03),rng.uniform(0,t-1),.05,rng.uniform(-.6,.6))
    return loop(b,3)
# ---- музыка: струнные, хор, большие барабаны
N=lambda m:440*2**((m-69)/12)
def pad(m,t,a=1.6,r=2.,hi=1100,v=1.):
    x=T(t);b=np.zeros((len(x),2))
    for k in range(5):d=1+rng.normal()*.0032;s=S.sawtooth(2*np.pi*N(m)*d*x+rng.random()*6+.12*np.sin(2*np.pi*(4.6+k*.13)*x));b+=np.outer(s,[.5+.1*(k-2),.5-.1*(k-2)])
    return flt(b,70,hi)*env(len(x),a,r)*v*.16
def oo(m,t,v=1.):
    x=T(t);b=np.zeros((len(x),2))
    for k in range(4):s=sum(np.sin(2*np.pi*N(m)*h*(1+rng.normal()*.0015)*x+.2*np.sin(2*np.pi*5.1*x+k))*g for h,g in((1,1),(2,.45),(3,.12)));b+=np.outer(s,[.5+.15*(k-1.5),.5-.15*(k-1.5)])
    return (b+flt(rng.normal(size=b.shape),400,1200)*.06)*env(len(x),1.4,1.8)*v*.10
def cello(m,t,v=1.):
    x=T(t);s=S.sawtooth(2*np.pi*N(m)*x+.35*np.sin(2*np.pi*5*x)*np.minimum(1,x));y=np.stack([s,s],1);return flt(y,80,900,2)*env(len(x),.35,.7)*v*.16
def taiko(v=1.):b=Z(2.2);put(b,smp('drum_tom_lo_hard',.45),0,.8);put(b,sub(80,42,1.2,4),0,.7);return b*v
def pno(m,v=1.):x=T(4);f=N(m);s=sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*x)*np.exp(-x*(1.1+.7*h))/h**1.3 for h in range(1,7));return np.stack([s,s],1)*v*.16
def song(ch,bar,ex=None,tail=4):
    b=Z(len(ch)*bar+tail+3)
    for i,c in enumerate(ch):
        for m in c:put(b,pad(m,bar+2.2),i*bar)
    if ex:ex(b,bar)
    b=verb(b,3.6,.45,3800)[:int((len(ch)*bar+3)*sr)];return loop(b,3)
def mwar():
    def e(b,B):
        for i in range(8):put(b,taiko(.6 if i%2 else .9),i*B/2+.05,.8)
        for t,m,d in((0,50,3),(B-1.6,53,1.6),(B,52,B-1),(2*B,50,2.6),(2*B+2.6,48,2.4),(3*B,45,B-1)):put(b,cello(m,d+.5),t,.9)
    return song([(38,45,50),(38,46,50,53),(36,43,48),(33,45,49)],6.5,e)
def mhall():
    def e(b,B):
        for i,n in enumerate(((62,65),(62,67),(58,65),(57,64))):
            for m in n:put(b,oo(m,B+1.5),i*B,.8)
        for i,m in enumerate((74,69,77,74,72,70,69,65,74,70,69,64,65,69,73,76)):put(b,pno(m,.55),i*B/4+rng.uniform(0,.05),.8,rng.uniform(-.3,.3))
    return song([(38,50,53),(43,50,58),(34,46,53),(33,45,52)],8,e)
def malt():
    def e(b,B):
        for i in range(16):put(b,taiko(.35 if i%4 else .8),i*B/4,.7)
        for i in range(64):put(b,cello((38,38,41,38,38,45,43,41)[i%8],.32,.45)*1.,i*B/16,.55,(-1)**i*.2)
        for i,m in enumerate((62,63,65,64)):put(b,oo(m,B+1),i*B,.7)
    return song([(26,38,45),(27,39,46),(29,41,48),(33,40,49)],6,e)
def mend():
    def e(b,B):
        for i,n in enumerate(((62,69,74),(65,69,72),(67,70,74),(64,69,73),(62,69,77),(70,74,77),(67,72,76),(69,74,78))):
            for m in n:put(b,oo(m,B+1.4),i*B,.75)
        for t,m,d in ((0,62,2),(2,65,1),(3,69,B-3),(B,67,2),(B+2,65,1),(B+3,64,B-3),(2*B,62,2),(2*B+2,67,1),(2*B+3,70,B-3),(3*B,69,B-.4),(4*B,74,3),(4*B+3,72,B-3),(5*B,70,3),(5*B+3,69,B-3),(6*B,72,2),(6*B+2,76,B-2),(7*B,74,B)):put(b,cello(m-12,d+.5),t,.9)
        for i in range(16):put(b,taiko(.9 if i%2==0 else .4),i*B/2,.8)
    return song([(38,45,50,57),(41,48,53,57),(43,50,55,58),(33,45,52,57),(38,50,57),(34,46,53,58),(36,48,52,55),(38,45,54,57)],5,e)
L={'war':.5,'truck':.5,'hall':.35,'mwar':.6,'mhall':.6,'malt':.6,'mend':.6,'steps':.6,'step':.6,'creep':.7}
if __name__=='__main__':
    al='war truck boom rift gate thun quake rocks whip creep crumb crack ice shat fire suck wind breeze fairy heal beat dread step steps birds hall mwar mhall malt mend'.split()
    for n in sys.argv[1:] or al:
        y=globals()[n]();y=np.tanh(y/np.percentile(abs(y),99.8)*1.1);y=y/abs(y).max()*.9*(L.get(n,1) if n in('war','truck','hall') else 1);P.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k' if n[0]=='m' else '96k',OUT+n+'.mp3'],input=y.astype('f4').tobytes(),check=True);print(n,round(len(y)/sr,1),'с, громкость',round(20*np.log10(np.sqrt((y**2).mean())),1),flush=True)
