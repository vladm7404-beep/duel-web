# 27: «В занавеску?!» из третьей записи, остальное из новой (h): там целиком до «Из занавески»
import sys;sys.path.insert(0,'hall')
exec(open('hall/make.py').read().split("\nif __name__=='__main__'")[0])
c,h=rd('hall/c.wav'),rd('hall/h.wav');a=c[int(30.05*sr):int(31.5*sr)];q=lambda x:np.sqrt(np.sort(x**2)[-len(x)//3:].mean())
print('высота',f0(c[int(30.2*sr):int(31.4*sr)]),f0(c[int(31.7*sr):int(35.8*sr)]),f0(h[int(1*sr):int(3*sr)]),f0(h[int(3.46*sr):int(5.96*sr)]),f0(h[int(6.3*sr):int(9.6*sr)]))
W.write('c.wav',sr,(a*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','c.wav','-af','rubberband=pitch=%f:formant=preserved:pitchq=quality:tempo=1.05'%(2**(4/12)),'q.wav'],check=True);a=rd('q.wav');a=a if a.ndim==1 else a.mean(1);print('стало',f0(a),len(a)/sr)
a=a*q(h[int(1*sr):int(3*sr)])/q(a);d0=len(a)/sr;x=np.concatenate([a,h]);W.write('hall/h27.wav',sr,(np.clip(x,-1,1)*32767).astype(np.int16))
T=lambda u,w,p:(d0+u,d0+w,p)
one(27,'hall/h27.wav',(d0+.15,d0+.75),[(.1,min(1.35,d0),.28),T(.94,3.08,.3),T(3.4,6.02,.42),T(6.24,7.62,.42),T(8.34,9.75,0)])
