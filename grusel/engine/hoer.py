import subprocess,numpy as np,sys,glob,os
for p in sorted(sys.argv[1:]):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','24000','-'],capture_output=True).stdout; x=np.frombuffer(r,np.float32)
    if len(x)<500: continue
    n=max(1,len(x)//16); e=np.array([np.sqrt((x[i*n:(i+1)*n]**2).mean()) for i in range(16)]); S=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; f=np.fft.rfftfreq(len(x),1/24000); c=(S*f).sum()/S.sum(); fl=np.exp(np.log(S+1e-12).mean())/S.mean()
    print(f"{os.path.basename(p)[:44]:44s} {len(x)/24000:5.2f}s max {np.abs(x).max():.2f} schwerp {c:5.0f}Hz rausch {fl:.3f} |"+''.join(' .:-=+*#%@'[int(9*v/(e.max()+1e-9))] for v in e)+'|')
