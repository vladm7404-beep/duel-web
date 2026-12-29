import numpy as np,json
def clusters(v,g):
    v=np.sort(v);k=np.where(np.diff(v)>g)[0];return [(a[0],a[-1],len(a)) for a in np.split(v,k+1) if len(a)>12]
def meas(d):
    P=np.fromfile(d+'/pos.bin','f4').reshape(-1,3);x,y,z=P.T;a=np.abs(x);o={}
    tip=P[a>a.max()-.01] if d not in('wol2',) else P[-x>(-x).max()-.01]
    rows=[]
    sg=-1 # правая сторона без хвоста
    X=sg*x;ty=None
    hand_y=np.median(y[X>X.max()-.02]);
    for h in np.arange(hand_y-.02,.66,.01):
        m=(np.abs(y-h)<.006)&(X>-.05);c=clusters(X[m],.012)
        if len(c)<2:rows.append((h,None));continue
        l=c[-1];rows.append((h,((l[0]+l[1])/2,l[0],l[1],c[-2][1])))
    ok=[r for r in rows if r[1] and r[1][1]-r[1][3]>.012]
    arm=max(r[0] for r in ok);L=np.array([(r[1][0],r[0]) for r in ok if r[0]>hand_y+.12]);
    if len(L)<4:L=np.array([(r[1][0],r[0]) for r in ok])
    k,b=np.polyfit(L[:,1],L[:,0],1) # x = k*y+b
    g=np.polyfit([r[0] for r in ok],[(r[1][1]+r[1][3])/2 for r in ok],1)
    dr=np.array([-k,-1.])if k<0 else np.array([-k,-1.]);dr/=np.linalg.norm(dr);th=np.median([(r[1][2]-r[1][1])*abs(dr[1]) for r in ok if r[0]>arm-.1])
    mz=np.median(z[(X>k*(arm-.1)+b-.05)&(np.abs(y-(arm-.1))<.02)])
    # ноги
    leg={}
    for h in(-.3,-.42,-.55,-.7,-.8,-.9):
        c=clusters(X[(np.abs(y-h)<.006)&(X>0)],.02);m=(np.abs(y-h)<.006)&(X>0)&(X<.33);leg[h]=(round(float((X[m].min()+X[m].max())/2),3),round(float(X[m].min()),3),round(float(X[m].max()),3),round(float((z[m].min()+z[m].max())/2),3))
    # шея: самое узкое место между подбородком и плечами
    nk={round(h,2):round(float(np.ptp(x[(np.abs(y-h)<.006)&(np.abs(z)<.12)&(a<.3)])),2) for h in np.arange(.5,.8,.03)}
    return dict(tip=[round(float(X.max()),3),round(float(hand_y),3)],arm=round(float(arm),3),line=[round(float(k),3),round(float(b),3)],gap=[round(float(q),3) for q in g],th=round(float(th),3),mz=round(float(mz),3),leg=leg,neck=nk)
if __name__=='__main__':
    R={}
    for d in 'elfm nelf dwar cat1 cat2 wol1 wol2 dskl cris velo morv zomb'.split():
        try:R[d]=meas(d);r=R[d];print(d,{k:r[k] for k in('tip','arm','line','gap','th','mz')},'\n   ноги',{k:v for k,v in r['leg'].items()},'\n   шея',r['neck'])
        except Exception as e:print(d,'ERR',e)
    json.dump(R,open('meas.json','w'),default=float)
