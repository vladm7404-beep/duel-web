from pack import *
HZ=-9
LIM=None;SMO=None
EX=None
FOOT=None
LE=None # другая левая рука: (локоть, выбор плеча, выбор предплечья)
import os
BIG=None if R_>1 else {'c':2048,'m':1024,'n':2048}
def gutter(s,name):
    # вокруг кусков развёртки разливаем их же цвет, чтобы издали швы не сыпались точками
    import cv2
    from scipy.ndimage import distance_transform_edt as edt
    for k in'cmn':
        f=f'/home/claude/bashnya/{name}_{k}.jpg';a=np.asarray(Image.open(f).convert('RGB'));S=a.shape[0];M=np.zeros((S,S),np.uint8);U=s.U-np.floor(s.U.min(0))
        for t in np.round(U[s.I]*S*16-8).astype(np.int32):cv2.fillConvexPoly(M,t,1,cv2.LINE_8,4)
        M=cv2.erode(M,np.ones((2,2),np.uint8));ix=edt(M==0,return_distances=False,return_indices=True);print(name,k,'занято',round(M.mean(),2));Image.fromarray(a[ix[0],ix[1]]).save(f,quality=90,subsampling=0)
def human(d,name,note,A,E,H,hips,knee,head,hx,armsel,foresel,feet,legr,glow,sk,tail=None):
    """Человек: плечо A, локоть E, кисть H, бедро hips, колено knee (правая сторона с минусом по x)."""
    s=Mod('/root/work/'+d);s.big=BIG;P=s.P;x,y,z=P.T;ax=np.abs(x);m=lambda v,g:[g*v[0],v[1],v[2]]
    B=[['hips',-1,[0,.05,-.02]],['chest',0,[0,.16,-.02]],['head',1,[0,head,0]]]
    for S,g in(('R',-1),('L',1)):i=len(B);B+=[['sh'+S,1,m(A,g)],['arm'+S,i,m(A,g)],['fore'+S,i+1,m(LE[0] if LE and g>0 else E,g)]]
    for S,g in(('R',-1),('L',1)):i=len(B);B+=[['leg'+S,0,m(hips,g)],['shin'+S,i,m(knee,g)]]
    if FOOT:
        for S,g in(('R',-1),('L',1)):B.append(['foot'+S,[b[0] for b in B].index('shin'+S),m(FOOT,g)])
    if tail:t0=len(B);B+=[['tail1',tail[3] if len(tail)>3 else 0,tail[1]],['tail2',t0,tail[2]]]
    nm=[b[0] for b in B];ix={k:i for i,k in enumerate(nm)};n=len(B)
    L=np.where(y>.12,1,0);L[(y>head)&(ax<hx)&(z>HZ)]=2;L[EX(ax,y,z) if EX else np.zeros(len(P),bool)]=2;solid=np.zeros(len(P),bool)
    for S,g in(('R',-1),('L',1)):
        sd=g*x>0;L[sd&(LE[1] if LE and g>0 else armsel)(ax,y,z)]=ix['arm'+S];L[sd&(LE[2] if LE and g>0 else foresel)(ax,y,z)]=ix['fore'+S]
        ds=np.minimum(seg(P,m(hips,g),m(knee,g)),seg(P,m(knee,g),m(feet,g)));q=sd&(ds<legr)&(y<-.12)&(L==0)|sd&(y<sk)&(L==0);solid|=q;L[q&(y>=knee[1])]=ix['leg'+S];L[q&(y<knee[1])]=ix['shin'+S]
    if FOOT:
        for S in'RL':L[(L==ix['shin'+S])&(y<FOOT[1]+.03)]=ix['foot'+S]
    L=s.islands(L,n,LIM or (100 if BIG else 25),12);print({k:int((L==i).sum()) for k,i in ix.items()})
    ok={('arm'+S,'fore'+S) for S in'RL'}|{('arm'+S,'chest') for S in'RL'};up={'armR','armL','foreR','foreL'};bad=np.zeros((n,n),bool)
    for a in range(n):
        for c in range(n):bad[a,c]=a!=c and (nm[a] in up or nm[c] in up) and (nm[a],nm[c]) not in ok and (nm[c],nm[a]) not in ok
    s.cut(L,bad);W=np.eye(n)[L];c=(L==0)&(y<-.05);k=np.clip((-.05-y)/.5,0,1)*.8;t=np.clip(x/.3+.5,0,1);W[c]=0;W[c,0]=(1-k)[c];W[c,ix['legR']]=(k*(1-t))[c];W[c,ix['legL']]=(k*t)[c]
    if tail:
        q=tail[0](x,y,z)&~np.isin(L,[ix[k] for k in('foreR','foreL','armR','armL')]);t=np.clip((tail[1][1]-y)/(tail[1][1]-tail[2][1]),0,1)*.999;W[q]=0;W[q,t0]=1-(t[q]>.8);W[q,t0+1]=t[q]>.8
    W=s.smooth(W,SMO or (24 if BIG else 6));s.save(name,B,W,note,glow)
    if BIG:gutter(s,name)
    c=np.asarray(Image.open(s.d+'/c_full.png').resize((1024,1024) if BIG else (512,512),Image.BOX)).astype(float);g=glow(c[...,0],c[...,1],c[...,2])[...,None];print('свет',g.mean());Image.fromarray(np.where(g,c,c*.3).astype('u1')).save(f'/home/claude/bashnya/{name}_e.jpg',quality=85)
