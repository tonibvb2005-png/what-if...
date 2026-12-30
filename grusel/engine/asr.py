import sys,json
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
import subprocess,numpy as np
au=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
s,_=m.transcribe(au,language='de',word_timestamps=True,beam_size=5,initial_prompt='Hinterkaifeck, Bauer Gruber, Dachboden, Mulde im Stroh, Dachziegel.')
W=[[round(w.start,2),round(w.end,2),w.word.strip()] for x in s for w in x.words]; json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False); print(W)
