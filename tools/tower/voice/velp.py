# Велор в прологе: старый, спокойный. Лёгкая старческая дрожь (tremolo+vibrato), эха немного
exec(open('cr.py').read().split("if __name__")[0].replace('w+.115*','w+.055*').replace('ir(1.4),ir(1.4)','ir(1.3),ir(1.3)').replace("deesser=i=0.35'%","deesser=i=0.35'+v['sh']+''%").replace("else w.mean(1)","else w.mean(1);w=v['age'](w) if 'age' in v else w",1).replace("'acompressor","('acompressor").replace("+v['sh']+''%(","+v['sh'])%("))
def nz(n,f):
    y=S.sosfiltfilt(S.butter(2,f,'lp',fs=sr,output='sos'),rng.normal(size=n));return y/y.std()
def age(w):
    # старость: неровная дрожь высоты и громкости, скрип на концах слов, слабее грудь
    n=len(w);t=np.arange(n)/sr;ph=2*np.pi*np.cumsum(5.1+.5*nz(n,.8))/sr;dep=np.clip(1+.45*nz(n,.9),.3,1.9)
    d=.00068*dep*np.sin(ph)+.00070*nz(n,2.2);w=np.interp(t+d,t,w)
    e=S.sosfiltfilt(S.butter(2,9,'lp',fs=sr,output='sos'),abs(w)).clip(0);e/=np.percentile(e,95)
    end=np.clip((.75-e)/.55,0,1)*(e>.03);cr=1-np.clip(.05*end,0,.06)*(1+nz(n,48)).clip(0,2.4)
    w=w*(1-.19*dep*(.5+.5*np.sin(ph+.6)))*S.sosfiltfilt(S.butter(1,400,'lp',fs=sr,output='sos'),cr)
    return bell(bell(w,150,-4.,.8),1700,2.8,1.)
VV={'3 старец':dict(st=-1.0,fm=-.3,tp=.88,nz=-.1,br=.15,sh='',age=age),'1 мудрый':dict(st=-2.2,fm=-1.0,tp=.98,nz=-.3,br=.2,sh=',tremolo=f=4.6:d=0.14,vibrato=f=4.4:d=0.05'),'2 сухой':dict(st=.8,fm=1.2,tp=.96,nz=.55,br=.3,sh=',tremolo=f=6.2:d=0.26,vibrato=f=5.8:d=0.09')}
q=(9.0,10.0);f='pr/vel.wav'
VC=[('pv19',f,q,[(.38,.98,.1),(1.10,2.30,.42),(2.78,3.72,.4),(4.32,5.60,.42),(6.18,8.75,0)]),('pv20',f,q,[(10.02,11.42,.45),(12.05,13.05,.22),(13.28,14.36,.2),(14.56,15.62,0)]),('pv21',f,q,[(16.66,17.56,.24),(17.78,19.95,0)])]
if __name__=='__main__':
    print('ваш',f0(rd(f)))
    for i,(n,v) in enumerate(list(VV.items())[:1]):
        al=[]
        for name,src,qq,seg in VC:
            d,o=make(src,qq,seg,v);y=loud(o,-15.);al.append(y);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',f'pr/{name}_{n[0]}.mp3'],check=True);print(n,name,round(d,2),'пик',round(abs(y).max(),2))
        y=np.concatenate(al);print('высота',f0(y.mean(1)));W.write('t.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','t.wav','-c:a','aac','-b:a','160k',f'Велор {n}.m4a'],check=True)
