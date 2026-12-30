#!/bin/bash
cd /tmp/claude-0/s/614535449490/scratchpad/w
while kill -0 5772 2>/dev/null; do sleep 5; done
python3 -c "
import json
D={k:round(b-a,3) for k,a,b in json.load(open('src/cuts.json'))}
for k in 'c b k e g h1 h2 f p o l n q a d i j r1 r2'.split(): print(k,D[k])" > queue2.txt
xargs -a queue2.txt -P2 -d '\n' -n1 bash -c 'set -- $0; python3 src/shots.py $1 full $2 2 6 > log/$1.2.log 2>&1; echo "NACH $1 rc=$? $(ls fr/$1 | wc -l)" >> log/_done'
echo ENDE >> log/_done
