import ssl,asyncio,sys,json,edge_tts,edge_tts.communicate as c
c._SSL_CTX=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
async def main(voice,rate,pitch,text,out):
    w=[]
    with open(out+'.mp3','wb') as f:
        async for ch in edge_tts.Communicate(text,voice,rate=rate,pitch=pitch,boundary='WordBoundary',proxy=__import__('os').environ.get('HTTPS_PROXY')).stream():
            if ch['type']=='audio': f.write(ch['data'])
            elif ch['type']=='WordBoundary': w.append([ch['offset']/1e7,ch['duration']/1e7,ch['text']])
    json.dump(w,open(out+'.json','w'),ensure_ascii=False)
if __name__=='__main__': asyncio.run(main(*sys.argv[1:]))
