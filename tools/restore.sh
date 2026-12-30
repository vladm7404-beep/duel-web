#!/bin/bash
# Разложить передачу из DuelCam (ветка handoff) по местам на новой машине.
# Запуск: bash tools/restore.sh /путь/к/duelcam     Уже существующие файлы не перезаписывает.
set -e
DC=$(cd "${1:?укажите папку репозитория DuelCam}" && pwd); WEB=$(cd "$(dirname "$0")/.." && pwd)
pip install -q playwright==1.63.0 numpy scipy pillow opencv-python-headless matplotlib
git -C "$DC" fetch -q origin handoff
T=$(mktemp -d); git -C "$DC" archive FETCH_HEAD handoff | tar x -C "$T"
mkdir -p /root/work /home/claude
# новее передачи: пролог от 29.12 (сцены, звуки, голоса, аристократ и волк), кладём первыми
mkdir -p /home/claude/bashnya/{snd,voice/pr} /root/work/{np,snd}
cp --update=none "$WEB"/tools/tower/{altar,lite,fx,hands,dome,city,gate,play,models,foes,hunter,goblins,kitty,beast,levels,mocap,clips,heroes}.js "$WEB"/tower/{kit,goba,gobs,gobw,gobt,hobs,hobc,gshd,gswd,aris,wol2,altr,bcol,barc,bowl,trk,rui1,rui2,rui3,rui4,wcar,scar,rubl,garc,gdor,gtow,dtre,gras,pine,pinl,thrn,roc,ravn,voin,naem,nae2,cele,star,elfw,elfk,elft,elfd,gnom,orkk,luch,cat2h,wluk,wpos,welf,arc2,pil2,plat,car3,pole,rail,wal1,wal2,wal3,cat1_f,cat2_f,elfm_f,gnom_f,nelf_f,orkk_f,voin_f,wol1_f,valk,mamo,loshad,wag1,wag2}* /home/claude/bashnya/
cp -r --update=none "$WEB"/tower/s /home/claude/bashnya/; mkdir -p /home/claude/bashnya/tx /root/work/hall; cp --update=none "$WEB"/tower/tx/{h[wf]*,asf,zem,zemn}.jpg /home/claude/bashnya/tx/; cp --update=none "$WEB"/tools/tower/hall/*.py /root/work/hall/; cp -r --update=none "$WEB"/tools/tower/hall/src /root/work/hall/
cp --update=none "$WEB"/tower/snd/* /home/claude/bashnya/snd/; cp --update=none "$WEB"/tower/voice/pr/* /home/claude/bashnya/voice/pr/
cp -r --update=none "$WEB"/tools/tower/np/* /root/work/np/; cp --update=none "$WEB"/tools/tower/snd/* /root/work/snd/
cp -r --update=none "$T/handoff/root/work/." /root/work/
cp -r --update=none "$T/handoff/home/claude/." /home/claude/
[ -e /home/claude/duel-web ] || ln -s "$WEB" /home/claude/duel-web
# записи: flac -> wav
find /root/work -name '*.flac' -print0 | xargs -0 -P8 -I{} sh -c 'o="${1%.flac}.wav"; [ -e "$o" ] || ffmpeg -v error -nostdin -i "$1" "$o"' _ {}
# этих папок в передаче нет, их скрипты лежат в tools/tower
S="$WEB/tools/tower"; mkdir -p /root/work/{glb,anim,hand,pist}
cp --update=none "$S"/{hum,pack,respeck}.py /root/work/glb/
cp --update=none "$S"/{clips,make,make2,make3,make4,make5,make6,add}.py /root/work/anim/
cp --update=none "$S/rig.py" /root/work/hand/; [ -e /root/work/hand/io.py ] || cp "$S/hand_io.py" /root/work/hand/io.py
cp --update=none "$S/pist_pk.py" /root/work/pist/
[ -e /tmp/s.py ] || cp /home/claude/bashnya_src/s.py /tmp/s.py
rm -rf "$T"
echo "flac: $(find /root/work -name '*.flac' | wc -l), wav: $(find /root/work -name '*.wav' | wc -l)"
