# Microsoft Edge neural TTS with word timestamps. Usage: tts_edge.py TEXT VOICE RATE OUT.mp3
import sys, certifi
import os
if os.path.exists("/root/.ccr/ca-bundle.crt"):  # cloud sandbox proxy CA
    certifi.where=lambda: "/root/.ccr/ca-bundle.crt"
import asyncio, edge_tts
async def main(text,voice,rate,out):
    c=edge_tts.Communicate(text,voice,rate=rate,boundary="WordBoundary")
    words=[]
    with open(out,"wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": words.append((ch["offset"]/1e7,(ch["offset"]+ch["duration"])/1e7,ch["text"]))
    import json; json.dump(words,open(out+".words.json","w"),ensure_ascii=False)
asyncio.run(main(sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4]))
