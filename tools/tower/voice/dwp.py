# Старый дворф в прологе: коренастый, грубоватый, тёплый. База из velp.py
s=open('velp.py').read();exec(s[:s.index("VV={")])
def grit(w):
    e=S.sosfiltfilt(S.butter(2,20,'lp',fs=sr,output='sos'),abs(w)).clip(0)+.01
    g=flt(np.tanh(w/e*1.2+.35)*e-np.tanh(.35)*e,700,4200);n=len(w);t=np.arange(n)/sr
    w=np.interp(t+.00022*np.sin(2*np.pi*4.6*t)+.0003*nz(n,2.5),t,w+.42*g)
    return bell(bell(bell(w,170,3.),420,2.,1.2),2200,2.5)
v=dict(st=-1.2,fm=-2.0,tp=1.0,nz=.1,br=.10,sh='',age=grit);f='pr/dw.wav';al=[]
for name,seg in [('pd32',[(.58,2.02,0)]),('pd33',[(2.52,3.12,.22),(3.56,4.24,.12),(4.37,5.45,0)])]:
    d,o=make(f,(3.2,3.55),seg,v);y=loud(o,-15.);al.append(y);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',f'pr/{name}.mp3'],check=True);print(name,round(d,2),'пик',round(abs(y).max(),2))
y=np.concatenate(al);print('ваш',f0(rd(f)),'дворф',f0(y.mean(1)));W.write('t.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','t.wav','-c:a','aac','-b:a','160k','Старый дворф.m4a'],check=True)
