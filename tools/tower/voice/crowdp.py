# Толпа пролога: каждой фразе свой человек. База из velp.py. python3 crowdp.py m
import sys
s=open('velp.py').read();exec(s[:s.index("VV={")])
f='pr/crm2.wav';q=(30.0,31.0)
def p(st,fm,tp=1.,br=.1,nz_=0,a=None): 
    d=dict(st=st,fm=fm,tp=tp,br=br,nz=nz_,sh='')
    if a:d['age']=a
    return d
# имя: (от, до, голос, где стоит -1..1)
M={'m01':(.90,2.0,p(2.4,1.6,1.04,.12),-.6),'m02':(2.46,5.8,p(-1.6,-1.2,.96,.16),.5),'m03':(6.6,7.5,p(1.2,-1.4,1.05,.05,.4),-.25),'m04':(8.5,10.6,p(-.6,.3,.95,.12,.2,age),.75),'m05':(11.75,13.35,p(3.6,2.4,1.05,.14),-.8),'m06':(14.87,17.55,p(.2,.9,1.,.18,.7),.2),'m07':(18.5,21.1,p(-2.4,-2.6,1.,.06),-.45),'m08':(22.75,26.0,p(2.8,.8,1.06,.08,.3),.65),'m09':(27.82,29.6,p(-1.2,-.2,.94,.16,.3,age),-.7),'m10':(31.2,32.8,p(1.,-.9,1.03,.05),0)}
out=[]
for n,(a,b,v,pan) in M.items():
    d,o=make(f,q,[(a,b,0)],v);y=loud(o,-19. if n!='m10' else -15.);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ac','1','-ar','44100','-c:a','libmp3lame','-b:a','64k',f'pr/{n}.mp3'],check=True)
    m=y.mean(1);out.append((m,pan,d));print(n,round(d,2),'высота',f0(m),end='; ')
# гул зала: те же люди, размножены, глухо и далеко
D=14;B=np.zeros((int(D*sr),2));r=np.random.default_rng(3)
for i in range(90):
    m=out[r.integers(0,9)][0];k=2**(r.uniform(-3,3)/12);m=np.interp(np.arange(0,len(m)-1,k),np.arange(len(m)),m)[::(-1 if i%3==0 else 1)];pp=r.uniform(-1,1);at=r.integers(0,len(B));g=r.uniform(.3,1)
    for c,gg in((0,1-pp),(1,1+pp)):ix=(at+np.arange(len(m)))%len(B);np.add.at(B[:,c],ix,m*g*gg/2)
B=np.stack([flt(B[:,c],180,1500) for c in(0,1)],1);IR=ir(2.2);B=np.stack([np.real(np.fft.ifft(np.fft.fft(B[:,c])*np.fft.fft(np.pad(np.roll(IR,c*400),(0,max(0,len(B)-len(IR))))[:len(B)])))+.35*B[:,c] for c in(0,1)],1);B*=.07/B.std()
W.write('o.wav',sr,(np.clip(B,-1,1)*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k','pr/murm_m.mp3'],check=True)
T=int((sum(d for *_,d in out)+len(out)*.75+2)*sr);mix=np.zeros((T+sr,2));at=int(1.2*sr)
for m,pan,d in out:
    m=m[:len(mix)-at];mix[at:at+len(m),0]+=m*np.sqrt((1-pan*.8)/2)*1.3;mix[at:at+len(m),1]+=m*np.sqrt((1+pan*.8)/2)*1.3;at+=int((d+.75)*sr)
mix+=B[np.arange(len(mix))%len(B)]*.45;k=int(1.0*sr);mix[:k]*=np.linspace(0,1,k)[:,None];mix[-k:]*=np.linspace(1,0,k)[:,None];mix/=max(1,abs(mix).max()/.95)
W.write('t.wav',sr,(mix*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','t.wav','-c:a','aac','-b:a','160k','Толпа, мужские.m4a'],check=True);print('\nобщий',round(len(mix)/sr,1),'пик',round(abs(mix).max(),2))
