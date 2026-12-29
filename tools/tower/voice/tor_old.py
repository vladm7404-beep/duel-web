# Торгрим: человек крупнее, лёгкая хрипотца, тот же зал, что у Азраэля, но ближе и суше
import re, subprocess as P, numpy as np, scipy.io.wavfile as W, scipy.signal as S
sr=48000;rng=np.random.default_rng(11);OUT='/home/claude/bashnya/voice/';TAIL=1.1
def rd(f): r,x=W.read(f);return x/32768.
def flt(x,lo=None,hi=None):
    if lo:x=S.sosfilt(S.butter(2,lo,'hp',fs=sr,output='sos'),x)
    if hi:x=S.sosfilt(S.butter(2,hi,'lp',fs=sr,output='sos'),x)
    return x
def bell(x,f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/sr;al=np.sin(w)/2/q;b=[1+al*A,-2*np.cos(w),1-al*A];a=[1+al/A,-2*np.cos(w),1-al/A];return S.lfilter(np.array(b)/a[0],np.array(a)/a[0],x)
def ir(sec):
    n=int(sec*sr*1.3);t=np.arange(n)/sr;h=flt(rng.normal(size=n)*np.exp(-6.9*t/sec),200,4200);h[:int(.016*sr)]=0;return h/np.sqrt((h**2).sum())
L,R=ir(1.5),ir(1.5)
# шум комнаты: профиль из тишины 25.8-27.6 с, спектральное вычитание
x=flt(rd('r11.wav'),75);n,h=2048,512;f,t,Z=S.stft(x,sr,nperseg=n,noverlap=n-h);q=(t>25.8)&(t<27.6);N=np.sqrt((abs(Z[:,q])**2).mean(1))[:,None]
g=np.clip(1-(2.0*N/(abs(Z)+1e-9))**1.5,.04,1);import scipy.ndimage as I;g=I.uniform_filter(g,(3,3));_,x=S.istft(Z*g,sr,nperseg=n,noverlap=n-h);print('шум убран на',round(20*np.log10(rd('r11.wav')[int(26*sr):int(27.4*sr)].std()/x[int(26*sr):int(27.4*sr)].std()),1),'дБ')
C=[('tg1',[(1.08,1.72),(2.42,3.45)]),('tg2',[(4.62,7.98),(8.5,10.45)]),('tg3',[(10.47,12.35),(12.82,14.2)]),('tg4',[(15.42,17.7)]),('tg5',[(18.36,20.8),(21.36,23.4),(23.95,25.6)]),('tg6',[(27.88,29.5),(29.88,31.05),(31.5,33.62)])]
res=[]
for name,ps in C:
    seg=[]
    for a,b in ps:
        y=x[int(a*sr):int(b*sr)].copy();k=int(.03*sr);y[:k]*=np.linspace(0,1,k);k=int(.09*sr);y[-k:]*=np.linspace(1,0,k);seg+=[y,np.zeros(int(.06*sr))]
    y=np.concatenate(seg[:-1]);W.write('c.wav',sr,(np.clip(y/abs(x).max()*.8,-1,1)*32767).astype(np.int16))
    af='acompressor=threshold=-24dB:ratio=3:attack=6:release=130:makeup=2.5,rubberband=pitch=%f:formant=shifted:pitchq=quality,rubberband=pitch=%f:formant=preserved:pitchq=quality'%(2**(-2.4/12),2**(3.6/12))
    P.run(['ffmpeg','-v','error','-y','-i','c.wav','-af',af,'q.wav'],check=True);v=rd('q.wav');M=len(v)+int(TAIL*sr);v=np.pad(v,(0,M-len(v)))
    e=S.sosfiltfilt(S.butter(2,18,'lp',fs=sr,output='sos'),abs(v)).clip(0)+.01
    gr=flt(np.tanh(v/e*1.1+.3)*e-np.tanh(.3)*e,900,5200)               # хрипотца только сверху
    v=v+.3*gr;v=bell(bell(bell(v,140,2.5),320,-2.5),2700,4,.8)
    o=np.stack([v+.13*S.fftconvolve(v,h)[:M] for h in(L,R)],1);res.append((name,(M-int(TAIL*sr))/sr,o))
top=max(abs(o).max() for *_,o in res);W.write('o.wav',sr,(np.concatenate([np.tanh(o/top*1.4)*.8 for *_,o in res])*32767).astype(np.int16))
G=10**((-16-float(re.findall(r'I:\s+(-[\d.]+) LUFS',P.run(['ffmpeg','-hide_banner','-i','o.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]))/20)
al=[]
for name,d,o in res:
    y=np.tanh(np.tanh(o/top*1.4)*.8*G/.9)*.9;k=int(.6*sr);y[-k:]*=np.linspace(1,0,k)[:,None]**1.5;W.write('o.wav',sr,(y*32767).astype(np.int16));al.append(y)
    P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',OUT+name+'.mp3'],check=True);print(name,round(d,2),'пик',round(abs(y).max(),2))
W.write('tall.wav',sr,(np.concatenate(al)*32767).astype(np.int16))
def f0(y):
    r=[]
    for s in range(0,len(y)-4096,1920):
        w=y[s:s+4096]*np.hanning(4096)
        if (w**2).mean()<3e-4*abs(y).max()**2*4:continue
        c=S.fftconvolve(w,w[::-1])[4095:];z=c[sr//300:sr//55];i=z.argmax()
        if z[i]>.45*c[0]:r.append(sr/(i+sr//300))
    return round(float(np.median(r)))
print('высота: ваш',f0(x),'Торгрим',f0(np.concatenate(al).mean(1)),'Азраэль',f0(rd('deep8.wav').mean(1)))
