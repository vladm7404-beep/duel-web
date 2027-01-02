# Слова Криспина на ульту: три части, последняя звучит вместе с падением меча
import sys;sys.path.insert(0,'hall')
exec(open('hall/make.py').read().split("\nif __name__=='__main__'")[0])
v=dict(v,tp=1.02);TAIL=1.8;L,R=ir(2.2),ir(2.2);sg=[(.5,1.72,.25),(2.2,4.3,.3),(4.8,5.75,0)];d,w=make('hall/u.wav',(5.95,6.6),sg,v);y=loud(w,-13.5);W.write('o.wav',sr,(y*32767).astype(np.int16));P.run(['ffmpeg','-v','error','-y','-i','o.wav','-ar','44100','-c:a','libmp3lame','-b:a','96k',OUT+'ult.mp3'],check=True)
print('части с',0,round((1.22+.25)/1.02,2),round((1.22+.25+2.1+.3)/1.02,2),'всего',d)
