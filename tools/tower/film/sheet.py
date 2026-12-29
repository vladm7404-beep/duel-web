import sys,glob
from PIL import Image,ImageDraw
F=[f for f in sorted(glob.glob('/tmp/tw/f/*.jpg')) if int(sys.argv[1])<=int(f[-8:-6])<int(sys.argv[2])];c=int(sys.argv[4]) if len(sys.argv)>4 else 9
im=[Image.open(f) for f in F];w=208;h=int(w*im[0].height/im[0].width);W=Image.new('RGB',(w*c,h*-(-len(F)//c)))
for i,(f,q) in enumerate(zip(F,im)):W.paste(q.resize((w,h)),(i%c*w,i//c*h));ImageDraw.Draw(W).text((i%c*w+4,i//c*h+4),f[-8:-4],fill='yellow')
W.save(sys.argv[3])
