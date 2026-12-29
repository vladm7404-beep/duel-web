# Выбран вариант 1: реплики в игру
exec(open('cr.py').read().split("if __name__")[0]);OUT='/home/claude/bashnya/voice/';v=V['1 ехидный']
for name,src,q,seg in C:
    d,o=make(src,q,seg,v);y=loud(o,-15.);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',OUT+name+'.mp3'],check=True);print(name,round(d,2))
