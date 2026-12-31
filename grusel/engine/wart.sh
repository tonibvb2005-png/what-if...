#!/bin/bash
# wart.sh EP : wartet, bis alle Bilder der Folge da sind
cd /tmp/claude-0/s/614535449490/scratchpad/w
while :; do python3 - $1 <<'P' && break
import sys,json,os,re,math,glob
E=sys.argv[1]; F={m[0]:int(m[1]) for m in re.findall(r"@shot\('(\w+)',(\d+)\)",open(f'src/ep{E}.py').read())}
if E=='2': F.update({k:8 for k in 'bein'})
miss=[]
for c in json.load(open(f'ep/{E}/cuts.json'))['cuts']:
    n=int(math.ceil(round(c['b']-c['a'],2)*F[c['src']]+.05*F[c['src']]))-0; h=len(glob.glob(f"fr/{E}_{c['src']}/????.exr"))
    if h<n: miss.append((c['src'],h,n))
print(miss); sys.exit(bool(miss))
P
sleep 20; done; echo KOMPLETT $1
