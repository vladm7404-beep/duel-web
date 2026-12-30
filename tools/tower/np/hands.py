# Запястье, пальцы и большой палец для героев. Из bashnya_src/nohands -> bashnya
import importlib.util,numpy as np,json
sp=importlib.util.spec_from_file_location('hio','/root/work/hand/io.py');h=importlib.util.module_from_spec(sp);sp.loader.exec_module(h)
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components
HD={'elfm':[.53,-.1,.06],'dwar':[.6,-.29,.1],'cris':[.555,-.07,.06],'velo':[.516,-.12,.05],'morv':[.496,-.05,.05]}
WR={'elfm':.225,'dwar':.215,'cris':.225,'velo':.23,'morv':.2};KN={'elfm':.305,'dwar':.34,'cris':.3,'velo':.31,'morv':.275}
HD.update({'aris':[.325,-.17,.04],'wol2':{'R':[.57,-.1,.16],'L':[.385,-.2,.09]}});WR.update({'aris':.235,'wol2':.215});KN.update({'aris':.315,'wol2':.3})
HD.update({'voin':[.42,-.13,.1],'naem':[.39,-.15,.13],'cele':[.46,-.11,.05],'luch':[.466,-.145,.13]});WR.update({'voin':.25,'naem':.25,'cele':.245,'luch':.25});KN.update({'voin':.33,'naem':.33,'cele':.315,'luch':.33})
HD['star']=[.52,-.08,.14];WR['star']=.23;KN['star']=.31
HD['nae2']=[.336,-.137,.09];WR['nae2']=.245;KN['nae2']=.32
HD.update({'orkk':[.49,-.2,.12],'gnom':[.64,-.2,.12],'elfw':[.53,-.09,.09],'cat2':[.51,-.1,.18]});WR.update({'orkk':.24,'gnom':.22,'elfw':.225,'cat2':.225});KN.update({'orkk':.325,'gnom':.345,'elfw':.305,'cat2':.3})
HD['valk']=[.553,-.07,.115];WR['valk']=.23;KN['valk']=.295
HD.update({'goba':[.6,-.08,.1],'gobs':[.6,-.27,.1],'gobw':[.64,-.24,.1],'gobt':[.64,-.2,.08],'hobs':[.53,-.1,.08],'hobc':[.56,-.17,.06]});WR.update({'goba':.27,'gobs':.23,'gobw':.25,'gobt':.265,'hobs':.262,'hobc':.28});KN.update({'goba':.345,'gobs':.33,'gobw':.345,'gobt':.35,'hobs':.345,'hobc':.36})
HD['mamo']=[.545,-.02,.195];WR['mamo']=.235;KN['mamo']=.315
import sys
if sys.argv[1:]:HD={k:HD[k] for k in sys.argv[1:]}
info={}
for n in HD:
    m=h.load(n,'/root/work/np/nohands/');P=m['P'].astype(float);nm=[b[0] for b in m['B']];info[n]={}
    _,w=np.unique(np.round(P*4000).astype(int),axis=0,return_inverse=True);w=w.ravel();nw=w.max()+1;I=w[m['i']];E=np.unique(np.sort(np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]],1),axis=0)
    PW=np.zeros((nw,3));PW[w]=P
    for S,sd in(('R',-1),('L',1)):
        fi=nm.index('fore'+S);F=np.array(m['B'][fi][2]);d=np.array(HD[n][S] if isinstance(HD[n],dict) else HD[n])*[sd,1,1]-F;d/=np.linalg.norm(d);fw=((m['j']==fi)*m['w'].astype(int)).sum(1)/255
        a=np.cross(d,[0,0,1.]);a/=np.linalg.norm(a);b=np.cross(d,a);nn=-a if (-a)@[-sd,0,0]>0 else a;b=b if b[2]>0 else -b # nn ладонью к бедру, b к большому пальцу
        if n=='mamo':nn=np.array([0,0,1.])-d*d[2];nn/=np.linalg.norm(nn);b=np.cross(d,nn);b=b if b[1]>0 else -b # ладони раскрыты к зрителю
        s=(PW-F)@d;arm=np.zeros(nw,bool);arm[w]=fw>.5;hand=arm&(s>WR[n]-.05)
        kn=KN[n];end=s[hand].max()
        # большой палец: отдельная ветка выше развилки
        best=None
        for s0 in np.arange(WR[n]+.03,kn+.03,.004):
            ok=hand&(s>s0);e=E[ok[E].all(1)];_,cc=connected_components(coo_matrix((np.ones(len(e)),e.T),(nw,nw)),directed=False);ids,cnt=np.unique(cc[ok],return_counts=True)
            if len(ids)<2:continue
            main=ids[np.argmax(cnt)];c=[(k,q) for k,q in zip(ids,cnt) if k!=main and q>25 and s[ok&(cc==k)].max()<end-.02 and ((PW[ok&(cc==k)]-F)@nn).mean()>((PW[ok&(cc==main)]-F)@nn).mean()]
            if c:best=(s0,ok&(cc==max(c,key=lambda x:x[1])[0]));break
        if best is None:print(n,S,'НЕТ большого пальца, кость без веса')
        s0,th=best or (kn,np.zeros(nw,bool));q=(PW-F);tb,tt=(PW[th&(s<s0+.012)].mean(0),PW[th&(s>s[th].max()-.012)].mean(0)) if best else (F+d*kn+b*.03,F+d*(kn+.05)+b*.05);td=(tt-tb)/np.linalg.norm(tt-tb);tl=np.linalg.norm(tt-tb);tr=tb-td*.035;tm=tb+td*tl*.32
        # вес большого пальца стекает вниз по сетке
        T=th.astype(float);A=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(nw,nw)).tocsr();A=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
        near=np.clip(1-np.linalg.norm(q-(tb-F)-((q-(tb-F))@td).clip(-.04,0)[:,None]*td,axis=1)/.034,0,1);T=np.where(th,1,np.where(s<s0+.006,near*np.clip(((PW-tr)@td)/.035,0,1),0))
        for _ in range(4):T=np.where(th&(s>s0+.012),1,.5*T+.5*(A@T))
        ln=end-kn;j2,j3=kn+ln*.42,kn+ln*.72;st=lambda x,c,r:np.clip((x-c)/(2*r)+.5,0,1)
        ha=st(s,WR[n],.016);f1=st(s,kn,.014);f2=st(s,j2,.008);f3=st(s,j3,.007);t2=st((PW-tm)@td,0,.008)
        # толщина ладони и точка хвата
        pal=hand&(s>kn-.035)&(s<kn+.005)&~th;pn=np.percentile((q@nn)[pal],[8,92]);c0=np.median((q@b)[pal]);face=pn[1]
        ps=lambda s_,n_,b_:(F+d*s_+nn*n_+b*b_)
        B0=len(m['B']);mid=(pn[0]+pn[1])/2;fm=np.median((q@nn)[hand&(s>j3)&~th])
        for name,par,pos in(('hand',fi,ps(WR[n],mid,c0)),('fa',B0,ps(kn,mid,c0)),('fb',B0+1,ps(j2,np.median((q@nn)[hand&~th&(abs(s-j2)<.008)]),c0)),('fc',B0+2,ps(j3,fm,c0)),('ta',B0,tr),('tb',B0+4,tm)):m['B'].append([name+S,par,np.round(pos,4).tolist()])
        W=np.stack([1-ha,ha*(1-T)*(1-f1),ha*(1-T)*f1*(1-f2),(1-T)*f1*f2*(1-f3),(1-T)*f1*f2*f3,ha*T*(1-t2),ha*T*t2],1);W/=W.sum(1,keepdims=True);ids=np.array([fi,*range(B0,B0+6)])
        sel=hand[w];Wv=W[w][sel];o=np.argsort(-Wv,1)[:,:4];wv=np.take_along_axis(Wv,o,1);wv/=wv.sum(1,keepdims=True);w8=np.round(wv*255).astype(int);w8[:,0]+=255-w8.sum(1);m['j'][sel]=np.where(w8>0,ids[o],0);m['w'][sel]=w8
        info[n][S]={'d':d.round(4).tolist(),'n':nn.round(4).tolist(),'b':b.round(4).tolist(),'face':round(float(face-mid),4),'kn':round(float(kn-WR[n]),4),'td':td.round(4).tolist()}
        print(n,S,'развилка %.3f'%s0,'палец',th.sum(),'длина пальца %.3f'%tl,'пальцы %.3f'%ln,'толщина ладони',pn.round(3),'центр b %.3f'%c0)
    h.save(n,m)
p='/home/claude/bashnya/hands.js';import re
t=open(p).read();old=json.loads(re.search(r'HAND = (.*);',t)[1]);old.update(info);open(p,'w').write(t[:t.index('export')]+'export const HAND = %s;\n'%json.dumps(old))
