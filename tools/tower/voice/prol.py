# Реплики Криспина для пролога, голос «1 ехидный». Готовое в pr/*.mp3, в игру вставить вместе со сценами
exec(open('cr.py').read().split("if __name__")[0]);v=V['1 ехидный']
C=[('pc44','pr/cris_a.wav',(3.2,3.65),[(.25,.93,.26),(1.28,3.16,0)]),('pc22','pr/cris_b.wav',(.1,.58),[(.63,1.90,.03),(1.90,3.93,0)]),('pc14','pr/cris_c.wav',(3.3,3.7),[(.27,1.25,.14),(1.42,3.24,0)])]
for name,src,q,seg in C:
    d,o=make(src,q,seg,v);y=loud(o,-15.);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k','pr/'+name+'.mp3'],check=True);print(name,round(d,2))
