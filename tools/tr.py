# Transcribe a 16 kHz mono wav with word timestamps -> words.json (next to this script's cwd)
import sys, json, wave
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
wf = wave.open(sys.argv[1]); a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5)
words = []
for s in segs:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)})
json.dump(words, open("words.json", "w"))
print(" ".join(f"{w['w']}@{w['s']}" for w in words))
