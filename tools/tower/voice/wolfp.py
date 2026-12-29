# Белый волк в прологе: крупный, тихий, на выдохе. База из velp.py
s=open('velp.py').read();exec(s[:s.index("VV={")])
def soft(w):
    n=len(w);t=np.arange(n)/sr;w=np.interp(t+.00035*nz(n,2.),t,w)          # чуть неровно, ещё слаб
    return bell(bell(bell(w,130,3.),900,-2.),3000,-1.5)
v=dict(st=-1.8,fm=-2.8,tp=.95,nz=0,br=.26,sh='',age=soft);f='pr/wolf.wav'
d,o=make(f,(2.2,2.34),[(.27,1.70,.0),(1.70,3.9,0)],v);y=loud(o,-17.);W.write('o.wav',sr,(y*32767).astype(np.int16))
P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k','pr/pw34.mp3'],check=True);P.run(['ffmpeg','-v','error','-y','-i','o.wav','-c:a','aac','-b:a','160k','Белый волк.m4a'],check=True)
print(round(d,2),'пик',round(abs(y).max(),2),'ваш',f0(rd(f)),'волк',f0(y.mean(1)))
