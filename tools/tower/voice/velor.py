# Велор заново (02.01): подача Саши почти как есть, без дрожи и скрипа. 1: его голос, чуть глубже. 2: ниже и больше
import sys;sys.path.insert(0,'hall')
src=open('hall/seg.py').read().split("\nif __name__=='__main__'")[0].replace("open('cr.py').read()","open('cr.py').read().replace('ir(1.4),ir(1.4)','ir(2.4),ir(2.4)').replace('w+.115*','w+.1*').replace('TAIL=1.0','TAIL=1.7')")
exec(src)
def body(w): return bell(bell(bell(w,125,3.2,.8),300,-1.6,1.),3200,1.6,.9)
VV={'1':dict(st=-.9,fm=-.7,tp=1.03,nz=-.12,br=.05),'2':dict(st=-2.2,fm=-1.9,tp=1.0,nz=-.25,br=.08)}
Q=(24.7,25.3)
VC=[('pv19',[(.06,.9,.22),(1.18,2.9,.34),(3.2,4.45,.3),(5.0,6.68,.42),(7.2,11.25,0)]),('pv20',[(12.0,13.9,.45),(14.86,16.17,.4),(16.7,17.98,.2),(18.22,19.66,0)]),('pv21',[(20.33,21.42,.24),(21.64,24.57,0)])]
if __name__=='__main__':
    for n,v in VV.items():
        al=[]
        for name,seg in VC:
            d,o=make('hall/v.wav',Q,seg,v);o=np.stack([body(o[:,i]) for i in(0,1)],1);o=o/abs(o).max()*.85;y=loud(o,-15.);al.append(y);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',f'hall/{name}_{n}.mp3'],check=True);print(n,name,round(d,2),round(len(y)/sr,2))
        y=np.concatenate(al);W.write('t.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','t.wav','-c:a','aac','-b:a','160k',f'/tmp/Велор {n}.m4a'],check=True);print('высота',f0(y.mean(1)))
