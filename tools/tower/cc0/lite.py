# показать облегчённую модель: python3 lite.py папка out.jpg
import sys,shutil
d,o=sys.argv[1:3]
import re
s=open('view.py').read();s=s.replace("n=os.path.basename(f).split('Meshy_AI_')[-1].split('_2026')[0][:40];t,lo,hi=unpack(f,W+n)","n='dv';t=0;lo=hi=np.zeros(3)")
for a,b in(('pos_o.bin','pos.bin'),('uv_o.bin','uv.bin'),('idx_o.bin','idx.bin')):shutil.copy(f'{d}/{a}',f'dv/{b}')
for k in 'cnm':shutil.copy(f'{d}/{k}.img',f'dv/{k}.img')
sys.argv=['v',o,'dv'];exec(s)
