#!/bin/bash
cd /tmp/claude-0/s/614535449490/scratchpad/w
python3 -c "
import json
D={k:round(b-a,3) for k,a,b in json.load(open('src/cuts.json'))}
for k in 'c s v t b k e g h1 h2 f p o l n q a d i j r1 r2'.split(): print(k,D[k])" > queue.txt
xargs -a queue.txt -P2 -d '\n' -n1 bash -c 'set -- $0; python3 src/shots.py $1 full $2 2 6 > log/$1.log 2>&1; echo "FERTIG $1 rc=$? $(ls fr/$1 | wc -l)" >> log/_done'
