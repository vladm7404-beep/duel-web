# Четыре фигуры из толпы заново, с лицами: 45 тысяч граней, полные картинки, пальцы. Затем hands.py со списком ниже
import build,hum,glob,os,shutil
from build import *
for n in('cat2','cat1','nelf','wol1'):
    o=n+'h';build.C[o]=build.C[n];
    import types
    f=build.rig;src=open('/root/work/np/build.py').read()
    f(n,o,True,45000);shutil.copy(O+o+'.js','/root/work/np/nohands/')
