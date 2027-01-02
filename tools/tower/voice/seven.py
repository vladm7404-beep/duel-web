import sys;sys.path.insert(0,'hall')
exec(open('hall/make.py').read().split("\nif __name__=='__main__'")[0])
s=[z for z in segs('hall/a2.wav')[0] if 55<z[0]<60]+[(67.80,68.91)];one(7,'hall/a2.wav',(13.2,14.8),[(max(0,x-.05),y+.09,.2 if i<3 else 0) for i,(x,y) in enumerate(s)])
