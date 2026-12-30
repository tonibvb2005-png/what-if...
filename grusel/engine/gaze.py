import sys,re
src=open('src/shots.py').read().rstrip(); assert src.endswith('main()'); src=src[:-6]
import json
D={k:b-a for k,a,b in json.load(open('src/cuts.json'))}
name=sys.argv[1]; sys.argv=['x',name]
sys.path.insert(0,'src'); exec(compile(src,'src/shots.py','exec'))
import lib
seen=[]; o=lib.Char.eyes
def e(s,t): s.gaze=0; o(s,t); seen.append(round(s.gaze))
lib.Char.eyes=e
f,fps=SH[name]; fn=f(D[name]); 
for i in range(9): fn(i/8*D[name])
print('GAZE',name,seen)
