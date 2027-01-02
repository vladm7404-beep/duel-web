# Вещи из галереи -> набор для этажа: python3 pack.py набор …   Описание наборов в kits.json:
# набор: {src, size (цвет), glow, items: {имя: {at:[x0,x1,z0,z1] или ax:"xy", by:"c"|"t", tri}}}
import sys,json,os,subprocess,base64,shutil,numpy as np
from PIL import Image
from clus import load
from bake import bake
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
Image.MAX_IMAGE_PIXELS=None
W='/root/work/cc0/';O='/home/claude/bashnya/'
def weld(P):return np.unique((P*20000).round().astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True)[1].reshape(-1)
def normals(P,I):
    w=weld(P);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((w.max()+1,3))
    for k in range(3):
        for a in range(3):N[:,a]+=np.bincount(w[I[:,k]],f[:,a],len(N))
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);return N[w].astype('<f4')
def sub(P,U,N,J):
    u,i=np.unique(J.reshape(-1),return_inverse=True);return P[u],U[u],N[u],i.reshape(-1,3).astype('<u4')
def run(k,s):
    P,U,I=load(s['src']);N=normals(P,I);it=s['items'];new=None;SRC=Image.open(W+s['src']+'/c.img').convert('RGB') if s.get('bake') else 0;LO,HI=P.min(0),P.max(0);box=None;C=P[I].mean(1)
    if any(v.get('by','t')=='c' for v in it.values()):
        w=weld(P);J=w[I];n=w.max()+1;K,l=cc(coo_matrix((np.ones(len(J)*2,bool),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(n,n)),directed=False);t=l[J[:,0]];c=np.maximum(np.bincount(t,minlength=K),1);m=np.stack([(np.bincount(t,C[:,a],K)/c)[t] for a in range(3)],1)
    out=[];T='/tmp/pk';shutil.rmtree(T,1);os.makedirs(T)
    for name,v in it.items():
        if 'at' in v:
            a,b=[0,2] if v.get('ax','xz')=='xz' else [0,1];Q=m if v.get('by','t')=='c' else C;x0,x1,y0,y1=v['at'];sel=(Q[:,a]>x0)&(Q[:,a]<x1)&(Q[:,b]>y0)&(Q[:,b]<y1)
            if 'ymin' in v:sel&=C[:,1]>v['ymin']
        elif 'expr' in v:x,y,z=C.T;sel=eval(v['expr'])
        else:sel=np.ones(len(I),bool)
        p,u,n,i=sub(P,U,N,I[sel])
        if 'leaf' in v or 'noleaf' in v:
            q=C[sel];d=np.zeros(len(q),bool)
            for sg in(-1,1):
                a=np.array([sg*.375,-.012]);b=np.array([sg*.085,-.47]);ab=b-a;tt=((q[:,[0,2]]-a)@ab)/(ab@ab);ds=np.abs((q[:,0]-a[0])*ab[1]-(q[:,2]-a[1])*ab[0])/np.linalg.norm(ab);h=(ds<.05)&(tt>.0)&(tt<1.04)&(q[:,1]>-.905)&(q[:,1]<.4)
                if v.get('leaf')==sg:d=h
                elif 'noleaf' in v:d|=h
            p,u,n,i=sub(P,U,N,I[sel][~d if 'noleaf' in v else d])
        if s.get('bake'):
            G_=int(np.ceil(np.sqrt(len(it))));cs=s['size']//G_;e=len(out);p,n,u,i,A,Q=bake(p,u,n,i,SRC,v['tri'],cs,s.get('dense',0));u=(u+[e%G_,e//G_])/G_
            if new is None:new=np.zeros((s['size'],)*2+(3,),'u1'),np.zeros((s['size'],)*2+(3,),'u1')+np.array([128,128,255],'u1')
            for a_,b_ in zip(new,(A,Q)):a_[e//G_*cs:e//G_*cs+cs,e%G_*cs:e%G_*cs+cs]=b_
            n=n.astype(float)
        elif len(i)>v['tri']*1.05:
            for x,f in((p,'pos'),(u,'uv'),(n,'nrm'),(i,'idx')):x.astype('<u4' if f=='idx' else '<f4').tofile(f'{T}/{f}.bin')
            subprocess.run(['/root/work/glb/dec',str(v['tri'])],cwd=T,capture_output=True);r=lambda f,t,k:np.fromfile(f'{T}/{f}_o.bin',t).reshape(-1,k);p,n,u,i=r('pos','<f4',3),r('nrm','<f4',3),r('uv','<f4',2),r('idx','<u4',3)
        g=np.radians(v.get('turn',0));R=np.array([[np.cos(g),0,np.sin(g)],[0,1,0],[-np.sin(g),0,np.cos(g)]]);p=p@R.T;n=n@R.T
        lo,hi=p.min(0),p.max(0);h=HI[1]-LO[1] if s.get('rel') else hi[1]-lo[1];S=(hi-lo)/h;off=(((lo+hi)/2-(LO+HI)/2)/h*[1,0,1]+[0,(lo[1]-LO[1])/h,0]).round(4).tolist() if s.get('rel') else 0;assert len(p)<65536,(name,len(p))
        q=np.round((p-lo)/(hi-lo)*65535).astype('<u2');nn=np.round(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)*127).astype('i1');uu=np.round(np.clip(u%1 if u.max()>1.001 else u,0,1)*65535).astype('<u2')
        d=base64.b64encode(q.tobytes()+uu.tobytes()+i.astype('<u2').tobytes()+nn.tobytes()).decode();out.append(f'  {name}: [{len(p)}, {len(i)}, {[round(float(x),4) for x in S]}, "{d}"{", "+str(off) if off else ""}]');print(k,name,'граней',int(sel.sum()),'->',len(i),'размер',S.round(2))
    open(O+f'k_{k}.js','w').write(f"// {s['src']}: из общей галереи Meshy, CC0. Имя: [вершин, граней, размеры при высоте 1, данные].\nexport const SET = {{\n"+',\n'.join(out)+'\n};\n')
    z=s.get('size',1024);c=Image.fromarray(new[0]) if new else Image.open(W+s['src']+'/c.img').convert('RGB').resize((z,)*2,Image.LANCZOS)
    if 'glow' in s:
        a=np.asarray(c).astype(float);R_,G,B=a.transpose(2,0,1);g=s['glow'];mx=a.max(2);sat=(mx-a.min(2))/np.maximum(mx,1)
        m_={'red':np.clip((R_-np.maximum(G*.9,B)-38)/70,0,1)*np.clip((R_-70)/70,0,1),'cyan':np.clip((B-R_-40)/60,0,1)*np.clip((mx-110)/60,0,1),'neon':np.clip((sat-.35)/.3,0,1)*np.clip((mx-90)/80,0,1),'warm':np.clip((R_-B-90)/60,0,1)*np.clip((mx-170)/50,0,1)}[g];Image.fromarray((a*m_[...,None]).astype('u1')).resize((z//2,)*2,Image.LANCZOS).save(O+f'k_{k}_e.jpg',quality=84);print('светится',round(float((m_>.3).mean()),3))
    if s.get('metal'):
        a=np.asarray(c).astype(float);R_,G,B=a.transpose(2,0,1);mx=a.max(2);sat=(mx-a.min(2))/np.maximum(mx,1);yel=np.clip((R_-B)/np.maximum(mx,1)*1.0,0,1)*(G>B)*(R_>=G)
        au=np.clip((yel-.42)/.16,0,1)*np.clip((mx-38)/40,0,1);blue=np.clip((B-R_-4)/14,0,1)*np.clip((120-mx)/50,0,1);from scipy.ndimage import gaussian_filter as gf;au=gf(au,.8);blue=gf(blue,.8)
        ro=.78*(1-au)*(1-blue)+au*.34+blue*.22;print('золото',round(float(au.mean()),3),'стекло',round(float(blue.mean()),3));Image.fromarray(np.stack([np.full_like(au,255),ro*255,au*255],2).clip(0,255).astype('u1')).resize((z//2,)*2,Image.LANCZOS).save(O+f'k_{k}_m.jpg',quality=88)
    c.save(O+f'k_{k}_c.jpg',quality=86);n=Image.fromarray(new[1]) if new else Image.open(W+s['src']+'/n.img').convert('RGB') if os.path.exists(W+s['src']+'/n.img') else Image.new('RGB',(64,64),(128,128,255));n.resize((z if s.get('nfull') else z//2,)*2,Image.LANCZOS).save(O+f'k_{k}_n.jpg',quality=84)
    for f in 'cnem':
        if os.path.exists(O+f'k_{k}_{f}.jpg'):
            x=Image.open(O+f'k_{k}_{f}.jpg');x.resize((x.width//2,)*2,Image.LANCZOS).save(O+f's/k_{k}_{f}.jpg',quality=84)
    print(k,sum(os.path.getsize(O+f) for f in os.listdir(O) if f.startswith(f'k_{k}.') or f.startswith(f'k_{k}_'))//1024,'КБ')
K=json.load(open(W+'kits.json'))
for k in sys.argv[1:] or K:run(k,K[k])
