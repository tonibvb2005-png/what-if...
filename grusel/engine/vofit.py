"""ElevenLabs-Stimme (ein Stueck) in Zeilen zerlegen, Pausen straffen, Wortzeiten uebertragen.
   python3 src/vofit.py stimme.mp3 asr.json [tempo]"""
import sys,json,subprocess,difflib,re,numpy as np
import os; EP='ep/'+os.environ['EP']; SR=48000; S=json.load(open(EP+'/script.json')); W=json.load(open(sys.argv[2])); tp=float(sys.argv[3]) if len(sys.argv)>3 else 1.0
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); raw/=np.abs(raw).max()
H=.01; n=int(len(raw)/SR/H); E=np.sqrt(np.array([(raw[int(i*H*SR):int((i+1)*H*SR)]**2).mean() for i in range(n)])+1e-12); th=10**(-40/20)
sil=E<th; norm=lambda x: re.sub(r'\W','',x.lower())
toks=[(k,i,t) for k,(id_,tx,p) in enumerate(S) for i,t in enumerate(tx.split())]
sm=difflib.SequenceMatcher(None,[norm(t[2]) for t in toks],[norm(w[2]) for w in W],autojunk=False); T=[None]*len(toks)
for a,b,c in sm.get_matching_blocks():
    for j in range(c): T[a+j]=[W[b+j][0],W[b+j][1]]
miss=[i for i in range(len(toks)) if T[i] is None]
i=0
while i<len(toks):  # Luecken gleichmaessig fuellen
    if T[i] is None:
        j=i
        while j<len(toks) and T[j] is None: j+=1
        a=T[i-1][1] if i else 0; b=T[j][0] if j<len(toks) else len(raw)/SR; L=[len(toks[q][2]) for q in range(i,j)]; tot=sum(L); x=a
        for q,l in zip(range(i,j),L): T[q]=[x,x+(b-a)*l/tot]; x+=(b-a)*l/tot
        i=j
    else: i+=1
print('nicht erkannt:',[toks[q][2] for q in miss])
def gap(a,b):  # laengste Stille zwischen zwei Zeiten
    lo,hi=max(0,int(a/H)),min(n,int(b/H)); best=(0,(lo+hi)//2,(lo+hi)//2); i=lo
    while i<hi:
        if sil[i]:
            j=i
            while j<n and sil[j]: j+=1
            i0=i
            while i0>0 and sil[i0-1]: i0-=1
            if j-i0>best[0]: best=(j-i0,i0,j)
            i=j
        else: i+=1
    return best[1]*H,best[2]*H
first=lambda k:[q for q,t in enumerate(toks) if t[0]==k][0]; last=lambda k:[q for q,t in enumerate(toks) if t[0]==k][-1]
bnd=[]
for k in range(len(S)-1): x=(T[last(k)][1]+T[first(k+1)][0])/2; bnd.append(gap(min(T[last(k)][1]-.25,x-.3),max(T[first(k+1)][0]+.25,x+.3)))
ST=[next(i for i in range(n) if not sil[i])*H]+[b[1] for b in bnd]; EN=[b[0] for b in bnd]+[max(i for i in range(n) if not sil[i])*H+H]
Tn=.25; out=[]
for k,(id_,tx,p) in enumerate(S):
    a,b=ST[k],EN[k]; seg=[]; cut=[]; prev=max(0,a-.05); i=int(a/H)
    while i<int(b/H):
        if sil[i]:
            j=i
            while j<n and sil[j]: j+=1
            if (j-i)*H>.24 and j*H<b-.05: seg.append((prev,i*H+.13)); cut.append((i*H+.13,(j-i)*H-.21)); prev=j*H-.08
            i=j
        else: i+=1
    seg.append((prev,b+.12)); f=int(.008*SR); buf=[]
    for u,v in seg: x=raw[int(u*SR):int(v*SR)].copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); buf.append(x)
    x=np.concatenate(buf); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-']+(['-af',f'atempo={tp}'] if tp!=1 else [])+[f'{EP}/vo/{id_}.wav'],input=x.astype(np.float32).tobytes(),check=True)
    a0=max(0,a-.05); m=lambda q:(max(a0,q)-a0-sum(min(d,max(0,q-c)) for c,d in cut))/tp; off=m(a); e=m(b)
    ws=[[round(Tn+max(0,m(T[q][0])-off),3),round(Tn+min(m(T[q][1]),e)-off,3),toks[q][2]] for q in range(first(k),last(k)+1)]
    out.append(dict(id=id_,text=tx,start=round(Tn,3),end=round(Tn+e-off,3),off=off,words=ws)); print(id_,round(a,2),round(b,2),'->',round(Tn,2),round(Tn+e-off,2),tx); Tn+=e-off+p
json.dump(dict(lines=out,total=Tn),open(EP+'/vo/timing.json','w'),ensure_ascii=False,indent=0); print('Gesamt',round(Tn,2))
