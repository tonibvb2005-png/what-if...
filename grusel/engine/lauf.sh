#!/bin/bash
# lauf.sh spur : Folgen 2,3,4 nacheinander; 3 und 4 warten auf Freigabe (log/frei3, log/frei4)
cd /tmp/claude-0/s/614535449490/scratchpad/w
for E in 2 3 4; do while [ $E != 2 ] && [ ! -f log/frei$E ]; do sleep 5; done
 for s in $(EP=$E python3 src/cut2.py | tr ' ' '\n' | grep :); do k=${s%%:*}; d=${s##*:}; mkdir lock/${E}_$k 2>/dev/null || continue
 EP=$E nice -n 5 python3 src/ep$E.py $k full $(python3 -c "print($d+.05)") 2 6 2>&1 | grep --line-buffered -E "DONE|Error:"; done; echo EP$E SPUR FERTIG; done
