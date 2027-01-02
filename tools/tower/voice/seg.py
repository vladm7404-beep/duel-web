exec(open('cr.py').read().split("if __name__")[0])
import sys
def segs(f,gap=.12):
    x=flt(rd(f),90,7000);h=480;e=np.array([np.sqrt((x[i:i+960]**2).mean()) for i in range(0,len(x)-960,h)]);e=20*np.log10(e+1e-6);nf=np.percentile(e,10);pk=np.percentile(e,95);th=nf+(pk-nf)*.36;v=e>th;v=I.binary_closing(v,np.ones(int(gap/.01)));L,n=I.label(v);o=[]
    for s in I.find_objects(L):
        a,b=s[0].start*.01,s[0].stop*.01+.01
        if b-a>.1:o.append((a,b))
    return o,nf,pk,th
if __name__=='__main__':
    for f in 'ab':
        o,nf,pk,th=segs(f'hall/{f}.wav');x=rd(f'hall/{f}.wav');print(f,'шум',round(nf),'речь',round(pk),'высота',f0(x),'клип',(abs(x)>.985).sum());pr=0
        print(' '.join(f'{a-(o[i-1][1] if i else 0):.2f}|{a:.2f}-{b:.2f}' for i,(a,b) in enumerate(o)))
