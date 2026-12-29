# Аристократ в прологе: молодой, свысока. Эха меньше, чем у Криспина
exec(open('cr.py').read().split("if __name__")[0].replace('w+.115*','w+.07*').replace('ir(1.4),ir(1.4)','ir(1.0),ir(1.0)'))
AV={'1 молодой':dict(st=3.4,fm=1.9,tp=1.0,nz=.25,br=.04),'2 холодный':dict(st=1.0,fm=2.4,tp=.96,nz=-.35,br=.16)}
AC=[('pa29','pr/aris.wav',(2.8,3.1),[(.28,.92,.26),(1.15,2.42,0)]),('pa30','pr/aris.wav',(2.8,3.1),[(3.2,4.36,.3),(4.62,6.02,0)])]
print('ваш',f0(rd('pr/aris.wav')))
for i,(n,v) in enumerate(AV.items()):
    al=[]
    for name,src,q,seg in AC:
        d,o=make(src,q,seg,v);y=loud(o,-15.);al.append(y);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',f'pr/{name}_{i+1}.mp3'],check=True);print(n,name,round(d,2),'пик',round(abs(y).max(),2))
    y=np.concatenate(al);print('высота',f0(y.mean(1)));W.write('t.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','t.wav','-c:a','aac','-b:a','160k',f'Аристократ {n}.m4a'],check=True)
