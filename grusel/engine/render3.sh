#!/bin/bash
cd /tmp/claude-0/s/614535449490/scratchpad/w
xargs -a queue3.txt -P2 -d '\n' -n1 bash -c 'set -- $0; python3 src/shots.py $1 full $2 2 6 > log/$1.v2.log 2>&1; echo "V2 $1 rc=$? $(ls fr/$1 | wc -l)" >> log/_done'
echo ENDEV2 >> log/_done
