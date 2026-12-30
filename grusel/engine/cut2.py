"""Schnittliste je Folge: (id, Quelle, Startzeit). EP=2 python3 src/cut2.py -> ep/N/cuts.json + Renderliste"""
import json,os,math
E=os.environ['EP']; L={l['id']:l for l in json.load(open(f'ep/{E}/vo/timing.json'))['lines']}; S=lambda k:L[k]['start']; w=lambda k,i:L[k]['words'][i][0]; En=lambda k:L[k]['end']
P={'2':lambda:([(x,x,S(x)-.10) for x in 'abcdefghijkl']+[('m','m',S('m')-.45),('n','n',S('n')-.12),('o','o',En('o')+.12)],En('o')+.12+4.3,1.5),
'3':lambda:([(x,x,S(x)-.10) for x in 'abcde']+[('f','f',S('f')-.10),('g','g',S('g')-.15)]+[('g2','g2',w('g',4)-.08),('h','h',S('h')-.10),('i1','i1',S('i')-.10),('i2','i2',w('i',5)-.08),('i3','i3',w('i',8)-.08),('j','j',S('j')-.10),('k','k',S('k')-.10),('k2','k2',w('k',8)-.10),('l','l',S('l')-.10),('m','m',S('m')-.10),('n','n',S('n')-.35)],En('n')+2.6,1.4),
'4':lambda:([('a','a',0),('b','b',S('b')-.1),('c','c',S('c')-.1),('d','d',S('d')-.15),('e','e',S('e')-.1),('f','f',S('f')-.1),('g','g',S('g')-.35),('h','h',S('h')-.1),('i','i',S('i')-.3),('j','j',S('j')-.1),('l','l',S('l')-.5),('m','m',S('m')-.12),('n','n',S('n')-.6)],En('n')+2.8,1.5)}
if __name__=='__main__':
    R,end,card=P[E](); R=[(a,b,max(0,c)) for a,b,c in R]; R[0]=(R[0][0],R[0][1],0); q=lambda x:round(x*24)/24; out=[]
    for i,(a,b,c) in enumerate(R):
        e=R[i+1][2] if i+1<len(R) else end; out.append(dict(id=a,src=b,a=q(c),b=q(e),i=0,o=q(e)-q(c),z=1,cx=.5,cy=.5))
    json.dump(dict(cuts=out,card=card,total=q(end)+card),open(f'ep/{E}/cuts.json','w'),indent=0); print(' '.join(f"{o['src']}:{o['b']-o['a']:.2f}" for o in out),'Gesamt',q(end)+card)
