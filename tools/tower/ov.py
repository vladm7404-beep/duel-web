import sys,json;sys.path.insert(0,'/tmp');from s import *
from PIL import Image,ImageDraw,ImageFont
NAME={'start':'Вход','maze':'Лабиринт','up':'Лестница вверх','down':'Спуск вниз','bend':'Поворот с лестницей','spire':'Подъём по кругу','plunge':'Глубокий зал','gallery':'Мосты над пустотой','roll':'Каменные валы','volley':'Стрелы','rest2':'Передышка','rest3':'Перед боссом','rest':'Передышка','arena':'Босс','keyhall':'Зал с ключами','lake':'Озеро','pit':'Яма','prison':'Тюрьма','terraces':'Террасы','chasm':'Обрыв','run':'Коридор ловушек','crush':'Сходящиеся стены','court':'Разрушенный двор','hive':'Улей','well':'Колодец','stacks':'Хранилище книг','towers':'Мост двух башен','rivers':'Лавовые реки','amphi':'Амфитеатр','bog':'Топь','dial':'Циферблат','cross':'Перекрёсток','steps':'Гора ступеней','turn':'Угол с лестницей','gate':'Дверь к Гравену'}
S=2
def cb(p,f):
    r=p.evaluate("""()=>{const B=probe,T=B.T,C=B.chunks;B.begin(0);for(let i=0;i<5;i++)B.step(1/60);B.scene.fog=null;B.scene.background=new T.Color('#000');C.forEach(q=>q.g.visible=true);
     B.scene.traverse(o=>{if(o.isSprite)o.visible=false});B.scene.add(new T.HemisphereLight('#ffffff','#8a8078',2.6));const d=new T.DirectionalLight('#fff2dd',2.4);d.position.set(-3,8,5);B.scene.add(d);
     const cam=new T.OrthographicCamera(-1,1,1,-1,1,1500),D=new T.Vector3(1,1.02,1).normalize();let c=new T.Vector3();cam.position.copy(D).multiplyScalar(600);cam.lookAt(0,0,0);cam.updateMatrixWorld();
     let a=[1e9,-1e9,1e9,-1e9];for(const q of C)for(const k of q.cells){const v=new T.Vector3(k.x,k.y+2,k.z).applyMatrix4(cam.matrixWorldInverse);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}
     cam.left=a[0]-8;cam.right=a[1]+8;cam.bottom=a[2]-8;cam.top=a[3]+9;cam.updateProjectionMatrix();const w=cam.right-cam.left,h=cam.top-cam.bottom,W=2400,H=Math.round(2400*h/w);B.gl.setPixelRatio(1);B.gl.setSize(W,H,false);B.gl.setScissorTest(false);B.gl.setViewport(0,0,W,H);B.gl.render(B.scene,cam);
     const U=(W,H)=>[W,H];const P=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]};
     // путь по клеткам
     const hh=c=>c.ramp?(c.lo+c.hi)/2:c.y,path=[];let cur=C[0].entry[4];let bad='';
     const all=[];for(const[n,q]of C.entries()){const goals=new Set(q.exit.length?q.exit:(q.portal||[q.cells[0]]));const prev=new Map([[cur,null]]),Q=[cur];let g=null;while(Q.length){const k=Q.shift();if(goals.has(k)){g=k;break}for(const[x,z]of[[0,-1],[1,0],[-1,0],[0,1]]){const o=B.at(k.x+x*2,k.z+z*2);if(!o||!o.walk||prev.has(o)||'POCT'.includes(o.c)||hh(o)-hh(k)>.8||hh(o)-hh(k)<-1.2)continue;prev.set(o,k);Q.push(o)}}if(!g){bad+=q.id+' ';continue}const r=[];for(let k=g;k;k=prev.get(k))r.unshift(k);all.push(...r.map(k=>P(k.x,hh(k)+.6,k.z)));cur=g}
     return {img:B.gl.domElement.toDataURL('image/png'),W,H,path:all,bad,rooms:C.map(q=>({id:q.id,p:P((q.x0+q.x1)/2,q.y+4,(q.z0+q.z1)/2),lo:Math.min(...q.cells.map(k=>k.y)),hi:Math.max(...q.cells.map(k=>k.y)),en:q.entry?.[0]?.y,ex:q.exit?.[0]?.y}))}}""")
    import base64,io
    m=Image.open(io.BytesIO(base64.b64decode(r['img'].split(',')[1]))).convert('RGB');d=ImageDraw.Draw(m);F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
    P=[tuple(x) for x in r['path']];d.line(P,fill=(20,20,20),width=13,joint='curve');d.line(P,fill=(200,255,60),width=7,joint='curve')
    k=0
    for i,q in enumerate(r['rooms']):
        if q['id'] in('turn','up','down','bend'):continue
        k+=1;t=f"{k}. {NAME[q['id']]}";x,y=q['p'];b=d.textbbox((0,0),t,font=F);w=b[2];x=min(max(x-w/2,12),m.width-w-12);d.rounded_rectangle((x-12,y-8,x+w+12,y+42),12,fill=(12,12,16),outline=(200,255,60),width=2);d.text((x,y),t,font=F,fill='white')
    m.save(f'/tmp/map{f}.png');m.convert('RGB').save(f'/tmp/map{f}.jpg',quality=88);print(f,m.size,'нет пути:',r['bad'],[round(q['ex'] or 0,1) for q in r['rooms']])
run(cb,[int(x) for x in sys.argv[1:]])
