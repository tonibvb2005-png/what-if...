import json,subprocess,sys,concurrent.futures as cf
S=json.load(open('src/script.json'))
def one(r):
    k,t,_=r; subprocess.run(['python3','src/tts.py','de-DE-ConradNeural','+5%','-10Hz',t,f'vo/{k}'],check=True,timeout=40)
    # Stille am Ende/Anfang weg
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'vo/{k}.mp3','-ar','48000','-ac','1',f'vo/{k}.wav'],check=True)
with cf.ThreadPoolExecutor(5) as ex: list(ex.map(one,S))
import numpy as np
T=0.25;out=[]; SR=48000
for k,t,p in S:
    w=json.load(open(f'vo/{k}.json')); raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'vo/{k}.wav','-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.int16).astype(float)
    W=[[a,a+d,x] for a,d,x in w]; W=[[a,b,x] for a,b,x in W]; cut=0; segs=[]; prev=0
    en=lambda q: np.sqrt((raw[int(q*SR):int((q+.02)*SR)]**2).mean()+1)
    # lange Sprechpausen innerhalb der Zeile kuerzen (nur echte Stille)
    n=int(len(raw)/SR/.02); E=np.array([en(q*.02) for q in range(n)]); th=E.max()*.018; i=0; shift=[]
    first=next(q for q in range(n) if E[q]>th); last=max(q for q in range(n) if E[q]>th)
    i=first
    while i<last:
        if E[i]<=th:
            j=i
            while E[j]<=th: j+=1
            if (j-i)*.02>.26: a,b=(i*.02+.12),(j*.02-.10); segs.append((prev,a)); shift.append((a,b-a)); prev=b
            i=j
        else: i+=1
    segs.append((prev,min(len(raw)/SR,last*.02+.14))); f=int(.006*SR); buf=[]
    for a,b in segs: x=raw[int(a*SR):int(b*SR)].copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); buf.append(x)
    x=np.concatenate(buf); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-',f'vo/{k}.wav'],input=x.astype(np.int16).tobytes(),check=True)
    m=lambda q: q-sum(min(d,max(0,q-a)) for a,d in shift); s0=first*.02; e=m(last*.02+.02)
    out.append(dict(id=k,text=t,start=round(T,3),end=round(T+e-s0,3),off=s0,words=[[round(T+m(a)-s0,3),round(T+min(m(b),e)-s0,3),x] for a,b,x in W])); T+=e-s0+p
json.dump(dict(lines=out,total=T),open('vo/timing.json','w'),ensure_ascii=False,indent=0)
for o in out: print(o['id'],o['start'],o['end'],o['text'])
print(T)
