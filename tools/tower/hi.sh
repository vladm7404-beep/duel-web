cd /root/work
run(){ # скрипт, texture json, "папка:имя:треугольники"...
 s=$1;t=$2;shift 2; for q in "$@";do IFS=: read d n f <<<"$q";(cd $d;./dec $((f*7/2)) >/dev/null);python3 glb/respeck.py $d|tail -1;done
 RAT=3.5 TEX="$t" python3 $s 2>&1|grep -E "tri|Error|разрез"
 for q in "$@";do IFS=: read d n f <<<"$q";RAT=3.5 python3 -c "
import sys;sys.path.insert(0,'/root/work/glb');from hum import *
s=Mod('/root/work/$d');gutter(s,'$n')";done;}
S='{"c":1024,"m":512,"n":1024}';B='{"c":2048,"m":1024,"n":2048}'
run skel/pk.py "$S" skel:skel:9500;run spid/pk.py "$S" spid:spid:17000
run glb/pk2.py "$S" mage:mag:12000 jail:jail:17000;run glb/pk3.py "$B" brut:brut:13000 ghst:ghst:9000
run glb/pk4.py "$S" flow:flow:8000;run glb/pk5.py "$S" book:book:13000;run glb/pk6.py "$S" turr:turr:11000;run glb/pk7.py "$S" imp:imp:9000
run glb/pk8.py "$S" frst:frst:10000;run glb/pk9.py "$B" king:king:18000;run glb/pk10.py "$B" gol:gol:18000;run glb/pk11.py "$B" worm:eatr:18000
run glb/pk12.py "$S" lech:lech:8000;run glb/pk13.py "$S" clok:clok:12000;run glb/pk14.py "$B" colo:colo:20000;echo ГОТОВО
