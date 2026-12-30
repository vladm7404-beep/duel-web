cd /tmp/tw
xargs -P3 -L1 sh -c '[ -f v11/$2.ok ] || { timeout 1500 python3 film11.py $0 $1 $2 $3 720x1280 && [ -s v11/$2.mp4 ] && touch v11/$2.ok; }' < jobs11.txt > film11.log 2>&1
