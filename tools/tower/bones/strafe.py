# бег боком и спиной вперёд (набор Mixamo с луком) → bashnya/strafe.js
src=open('/root/work/mix/take.py').read();exec(src[:src.index("take('rGut'")])
for k,f in {'runL':'bow/standing run left','runR':'bow/standing run right','runB':'bow/standing run back','runF':'bow/standing run forward'}.items():
    take(k,f);c=out[k];n=c['n'];W,B,_=load('/root/work/mix/'+f+'.fbx');S=.95/B['Hips'][1,3]
    d=(W['Hips'][n-1][:3,3]-W['Hips'][0][:3,3])*S
    # скорость: насколько стопа уходит назад, пока стоит на полу
    sp=[]
    for s in('LeftFoot','RightFoot'):
        P=W[s][:n,:3,3]*S-W['Hips'][:n,:3,3]*S*np.array([1,0,1]);low=P[:,1]<P[:,1].min()+.035
        v=np.diff(P[:,[0,2]],axis=0)*30;sp+=[x for x,a,b in zip(v,low,low[1:]) if a and b]
    sp=-np.mean(sp,0);c['speed']=round(float(np.hypot(*sp)),3);print(k,n,c['sec'],'снос',d.round(2),'скорость',sp.round(2),c['speed'])
    LF=W['LeftFoot'][:n,1,3]*S;print('  левая стопа ниже всего на',(int(LF.argmin())/n).__round__(2),'правая',round(int((W['RightFoot'][:n,1,3]).argmin())/n,2))
    for a in 'xz':
        v=np.array(c[a]);c[a]=(v-np.linspace(0,v[-1],n)).round(3).tolist()
json.dump(out,open('/tmp/strafe.json','w'))
