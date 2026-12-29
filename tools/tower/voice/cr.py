# Криспин: насмешливый, в нос, бойкий. python3 cr.py -> три варианта; дальше C и V дополнять
import re,subprocess as P,numpy as np,scipy.io.wavfile as W,scipy.signal as S,scipy.ndimage as I
sr=48000;rng=np.random.default_rng(5);TAIL=1.0
def rd(f): r,x=W.read(f);return x/32768.
def flt(x,lo=None,hi=None):
    if lo:x=S.sosfilt(S.butter(2,lo,'hp',fs=sr,output='sos'),x)
    if hi:x=S.sosfilt(S.butter(2,hi,'lp',fs=sr,output='sos'),x)
    return x
def bell(x,f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/sr;al=np.sin(w)/2/q;b=[1+al*A,-2*np.cos(w),1-al*A];a=[1+al/A,-2*np.cos(w),1-al/A];return S.lfilter(np.array(b)/a[0],np.array(a)/a[0],x)
def ir(sec):
    n=int(sec*sr*1.3);t=np.arange(n)/sr;h=flt(rng.normal(size=n)*np.exp(-6.9*t/sec),250,5000);h[:int(.014*sr)]=0;return h/np.sqrt((h**2).sum())
L,R=ir(1.4),ir(1.4)
def clean(f,q0,q1):
    x=flt(rd(f),80);n,h=2048,512;_,t,Z=S.stft(x,sr,nperseg=n,noverlap=n-h);q=(t>q0)&(t<q1);N=np.sqrt((abs(Z[:,q])**2).mean(1))[:,None];g=np.clip(1-(1.8*N/(abs(Z)+1e-9))**1.5,.05,1);g=I.uniform_filter(g,(3,3));_,y=S.istft(Z*g,sr,nperseg=n,noverlap=n-h);return y
# файл, тишина для профиля шума, куски речи (от, до, пауза после)
C=[('cr1','cr/raw1.wav',(2.72,3.15),[(.50,.86,.20),(1.39,2.70,.30),(3.19,5.40,0)]),('cr2','cr/raw2.wav',(4.1,4.55),[(.47,1.84,.28),(2.34,3.36,.10),(3.45,4.10,.26),(4.59,6.02,0)]),('cr3','cr/raw3.wav',(4.04,4.34),[(.05,1.85,.14),(1.92,4.06,0)]),('cr4','cr/raw4.wav',(5.95,6.45),[(.03,1.92,.24),(2.35,3.04,.2),(3.56,4.52,.42),(5.11,5.90,0)]),('cr5','cr/raw5.wav',(2.48,2.84),[(.15,2.30,.22),(2.85,5.36,0)]),
('cr6','cr/raw12.wav',(2.9,3.2),[(.17,2.80,.26),(3.17,4.50,0)]),('cr7','cr/raw13.wav',(1.38,1.74),[(.06,1.36,.34),(1.76,2.76,0)]),('cr8','cr/raw6.wav',(2.05,2.42),[(.14,1.98,.28),(2.46,4.30,0)]),('cr9','cr/raw7.wav',(4.0,4.6),[(.34,2.18,.26),(2.62,3.80,0)]),('cr10','cr/raw8.wav',(3.7,4.05),[(.17,.73,.2),(.92,1.74,.1),(1.96,3.64,0)]),('cr11','cr/raw9.wav',(3.65,4.1),[(.46,1.60,.26),(2.12,3.54,.6),(4.13,5.02,0)]),('cr12','cr/raw10.wav',(3.1,3.4),[(.2,1.70,.28),(2.24,3.05,.3),(3.52,4.80,0)]),('cr13','cr/raw11.wav',(4.1,4.38),[(.16,.64,.26),(1.06,1.84,.26),(2.28,4.02,0)])]
# st высота, fm сдвиг тембра (полутоны), tp темп, nz носовой призвук, br придыхание
V={'1 ехидный':dict(st=2.2,fm=1.0,tp=1.07,nz=1,br=.10),'2 в нос':dict(st=4.2,fm=2.1,tp=1.1,nz=1.7,br=.06),'3 бархатный':dict(st=-.6,fm=.6,tp=1.0,nz=.45,br=.32)}
def make(src,q,seg,v):
    x=clean(src,*q);o=[]
    for a,b,p in seg:
        y=x[int(a*sr):int(b*sr)].copy();k=int(.02*sr);y[:k]*=np.linspace(0,1,k);k=int(.07*sr);y[-k:]*=np.linspace(1,0,k);o+=[y,np.zeros(int(p*sr))]
    y=np.concatenate(o);W.write('c.wav',sr,(np.clip(y/abs(y).max()*.8,-1,1)*32767).astype(np.int16))
    P.run(['ffmpeg','-v','error','-y','-i','c.wav','-af','acompressor=threshold=-24dB:ratio=3.2:attack=5:release=110:makeup=2.6,rubberband=pitch=%f:formant=shifted:pitchq=quality,rubberband=pitch=%f:formant=preserved:pitchq=quality:tempo=%f,deesser=i=0.35'%(2**(v['fm']/12),2**((v['st']-v['fm'])/12),v['tp']),'q.wav'],check=True);w=rd('q.wav');w=w if w.ndim==1 else w.mean(1)
    z=v['nz'];w=bell(w,230,-2.5*z,.9);w=bell(w,560,-4*z,1.2);w=bell(w,1050,5*z,2.2);w=bell(w,2500,3.5*z,1.6);w=bell(w,5200,1.5)
    e=S.sosfiltfilt(S.butter(2,24,'lp',fs=sr,output='sos'),abs(w)).clip(0);w=w+v['br']*flt(rng.normal(size=len(w)),2200,9000)*e*.9
    d=len(w)/sr;N=len(w)+int(TAIL*sr);w=np.pad(w,(0,N-len(w)));o=np.stack([w+.115*S.fftconvolve(w,h)[:N] for h in(L,R)],1);o=np.tanh(o/abs(o).max()*1.35)*.8;return d,o
def loud(o,to=-16.):
    W.write('o.wav',sr,(o*32767).astype(np.int16));g=float(re.findall(r'I:\s+(-[\d.]+) LUFS',P.run(['ffmpeg','-hide_banner','-i','o.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]);y=np.tanh(o*10**((to-g)/20)/.92)*.92;k=int(.5*sr);y[-k:]*=np.linspace(1,0,k)[:,None]**1.5;return y
def f0(y):
    r=[]
    for s in range(0,len(y)-4096,1440):
        w=y[s:s+4096]*np.hanning(4096)
        if (w**2).mean()<2e-3*(abs(y).max()**2):continue
        c=S.fftconvolve(w,w[::-1])[4095:];z=c[sr//380:sr//70];i=z.argmax()
        if z[i]>.45*c[0]:r.append(sr/(i+sr//380))
    return round(float(np.median(r))) if r else 0
if __name__=='__main__':
    print('ваш',f0(rd('cr/raw1.wav')))
    for n,v in V.items():
        al=[]
        for name,src,q,seg in C:d,o=make(src,q,seg,v);al.append(loud(o));print(n,name,round(d,2),'пик',round(abs(al[-1]).max(),2),end='  ')
        y=np.concatenate(al);print('высота',f0(y.mean(1)));W.write('t.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','t.wav','-c:a','aac','-b:a','160k',f'Криспин {n}.m4a'],check=True)
