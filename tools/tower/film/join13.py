import subprocess,os,sys
D='/tmp/tw/';J=[l.split() for l in open(D+'jobs13.txt')];C=[(int(a),int(b),D+f'v11/{n}.mp4',0) for a,b,n,k in J]
v8=[(1149,109),(1258,109),(1367,109),(1476,109),(1585,109),(1694,109),(1803,109),(1912,109)]
for a,n in v8:
    s=max(a,1200);e=min(a+n,1978)
    if s<e:C.append((s,e,D+f'v8/{a:05d}.mp4',s-a))
CUT=(13712,13929);N=[]
for a,b,f,o in C: # вырезаем кадры повторной вереницы
    if b<=CUT[0]:N.append((a,b,f,o));continue
    if a>=CUT[1]:N.append((a-217,b-217,f,o));continue
    if a<CUT[0]:N.append((a,CUT[0],f,o))
    if b>CUT[1]:N.append((CUT[0],b-217,f,o+CUT[1]-a))
C=N;C.sort();p=0;S=[]
for a,b,f,o in C:
    assert a==p,(a,p);assert os.path.getsize(f)>0 and ('v8' in f or os.path.exists(f.replace('.mp4','.ok'))),f;p=b
    S.append(['-ss',f'{o/30:.4f}'] if o else [] );S[-1]+=['-i',f]
print('кадров',p,p/30,'кусков',len(C))
flt=''.join(f"[{i}:v]fps=30,trim=end_frame={b-a},setpts=PTS-STARTPTS,setsar=1[v{i}];" for i,(a,b,f,o) in enumerate(C))+''.join(f'[v{i}]' for i in range(len(C)))+f'concat=n={len(C)}:v=1[v]'
au=['-f','s16le','-ar','44100','-ac','2','-i',D+'mix.pcm']
cmd=['ffmpeg','-v','error','-stats','-y']+[x for s in S for x in s]+au+['-filter_complex',flt,'-map','[v]','-map',f'{len(C)}:a','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',sys.argv[1]]
subprocess.run(cmd,check=True)
