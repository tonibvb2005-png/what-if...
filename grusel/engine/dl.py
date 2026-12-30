import json,os,sys,urllib.request,concurrent.futures as cf
W='/tmp/claude-0/s/614535449490/scratchpad/w/assets'
UA={'User-Agent':'generic-client'}
def g(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
def save(u,p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(g(u))
def model(n,res='1k'):
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}'))['blend'][res]['blend']
    d=f'{W}/m/{n}'; save(f['url'],f'{d}/{n}.blend')
    for k,v in f.get('include',{}).items(): save(v['url'],f'{d}/{k}')
    return n
def tex(n,res='2k'):
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}')); got=[]
    for k in('Diffuse','nor_gl','Rough','Displacement'):
        if k in f and res in f[k] and 'jpg' in f[k][res]: save(f[k][res]['jpg']['url'],f'{W}/t/{n}/{k}.jpg'); got.append(k)
    return n,got
def hdri(n): 
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}'))['hdri']['1k']['hdr']; save(f['url'],f'{W}/h/{n}.hdr'); return n
if __name__=='__main__':
    kind={'m':model,'t':tex,'h':hdri}
    with cf.ThreadPoolExecutor(8) as ex:
        fs={ex.submit(kind[a[0]],a[2:]):a for a in sys.argv[1:]}
        for f in cf.as_completed(fs):
            try: print('ok',f.result())
            except Exception as e: print('ERR',fs[f],repr(e)[:150])
