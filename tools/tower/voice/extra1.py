# Новая фраза Криспина (02.01 12:05): место и слова надо узнать у Саши
import sys;sys.path.insert(0,'hall')
exec(open('hall/make.py').read().split("\nif __name__=='__main__'")[0])
o=[(.22,.9),(1.17,2.88),(3.3,5.42),(5.93,7.61),(7.93,9.1),(9.18,10.78),(11.38,13.29),(13.69,14.5),(14.58,15.98)]
one(64,'hall/w.wav',(10.95,11.3),[(a,b,min(.42,max(.02,(o[i+1][0]-b) if i+1<len(o) else 0)) if i+1<len(o) else 0) for i,(a,b) in enumerate(o)])
