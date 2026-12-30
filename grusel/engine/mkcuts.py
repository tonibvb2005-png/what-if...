"""Schnittliste aus den Sprechzeiten: id, Quelle, Start, Ende, Quellbereich (s), Zoom, Mitte x/y"""
import json
L={l['id']:l for l in json.load(open('vo/timing.json'))['lines']}
S=lambda k:L[k]['start']; w=lambda k,i:L[k]['words'][i][0]
R=[('a','a',0,0,3.41,1),('b','b',S('b')-.07,.45,2.75,1),('c','c',S('c')-.09,.3,2.3,1),('d','d',S('d')-.09,0,3.0,1),('d2','d',w('d',2)-.10,3.6,5.6,1.45,.50,.52),
('e','e',S('e')-.12,0,None,1),('f','f',S('f')-.08,.05,2.4,1),('g','g',S('g')-.10,0,None,1),('h1','h1',S('h')-.12,0,None,1),('h2','h2',w('h',4)-.0+.22,.75,2.3,1),
('i','i',S('i')-.12,0,1.7,1),('i2','i',w('i',4)-.08,2.0,3.3,1.12,.5,.45),('j','j',S('j')-.06,.3,2.45,1),('k','k',S('k')-.06,3.05,4.35,1.12,.5,.42),('l','l',S('l')-.10,.1,3.45,1),
('n','n',S('n')-.12,0,2.7,1),('o','o',S('o')-.08,0,1.9,1),('o2','o',w('o',4)-.08,2.3,4.1,1.32,.36,.40),('p','p',S('p')-.08,0,1.7,1),('p2','p',w('p',3)-.08,3.9,5.6,1.30,.48,.46),
('q','q',S('q')-.14,0,3.6,1),('q2','q',w('q',10)-.06,4.3,5.7,1.18,.5,.42),('r1','r1',S('r')-.06,0,2.4,1),('r2','r2',w('r',4)-.07,.2,2.7,1),('s','s',S('s')-.10,.2,2.5,1),
('t','t',S('t')-.14,0,None,1),('v','v',S('v')-.24,0,None,1)]
END=S('v')-.24+5.0; out=[]
for i,r in enumerate(R):
    b=R[i+1][2] if i+1<len(R) else END; b=round(b*24)/24; a=round(r[2]*24)/24; o=r[4] if r[4] is not None else b-a
    out.append(dict(id=r[0],src=r[1],a=a,b=b,i=r[3],o=o,z=r[5],cx=r[6] if len(r)>6 else .5,cy=r[7] if len(r)>7 else .5)); print(r[0],round(a,2),round(b,2),'Laenge',round(b-a,2),'Tempo',round((o-r[3])/(b-a),2))
json.dump(out,open('src/cuts.json','w'),indent=0)
