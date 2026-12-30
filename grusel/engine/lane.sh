#!/bin/bash
# lane.sh EP spur : arbeitet die Renderliste ab (Sperre per mkdir)
cd /tmp/claude-0/s/614535449490/scratchpad/w; mkdir -p lock
run(){ E=$1; for s in $(EP=$E python3 src/cut2.py | tr ' ' '\n' | grep :); do k=${s%%:*}; d=${s##*:}; mkdir lock/${E}_$k 2>/dev/null || continue
 EP=$E nice -n 5 python3 src/ep$E.py $k full $(python3 -c "print($d+.05)") 2 6 2>&1 | grep --line-buffered -E "DONE|Error:" ; done; echo EP$E SPUR FERTIG; }
[ $1 = 3 ] && run 2
run $1
