"""Schreckmoment pruefen: Pegel davor, Stille, Schlag, Versatz zum Bild."""
import sys,subprocess,numpy as np
p,t=sys.argv[1],[float(x) for x in sys.argv[2:]]; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.float32); db=lambda a,b:20*np.log10(np.sqrt((x[int(a*48000):int(b*48000)]**2).mean())+1e-6)
for q in t:
    w=x[int((q-.15)*48000):int((q+.4)*48000)]; i=np.argmax(np.abs(w)>.35)
    print(f"{p} {q:.2f}s  davor(1s) {db(q-1.3,q-.35):.1f}  Loch {db(q-.12,q-.02):.1f}  Schlag {db(q,q+.4):.1f}  Nachhall {db(q+.8,min(q+1.3,len(x)/48000)):.1f} dB  Einsatz {i/48-150:+.0f} ms")
