import json,subprocess,sys,concurrent.futures as cf
S=json.load(open('src/script.json'))
def one(r):
    k,t,_=r; subprocess.run(['python3','src/tts.py','de-DE-ConradNeural','-4%','-10Hz',t,f'vo/{k}'],check=True,timeout=40)
    # Stille am Ende/Anfang weg
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'vo/{k}.mp3','-ar','48000','-ac','1',f'vo/{k}.wav'],check=True)
with cf.ThreadPoolExecutor(5) as ex: list(ex.map(one,S))
T=0.5;out=[]
for k,t,p in S:
    w=json.load(open(f'vo/{k}.json')); s0=w[0][0]; e=w[-1][0]+w[-1][1]
    out.append(dict(id=k,text=t,start=round(T,3),end=round(T+e-s0,3),off=s0,words=[[round(T+a-s0,3),round(T+a-s0+d,3),x] for a,d,x in w])); T+=e-s0+p
json.dump(dict(lines=out,total=T),open('vo/timing.json','w'),ensure_ascii=False,indent=0)
for o in out: print(o['id'],o['start'],o['end'],o['text'])
print(T)
