"""Erzeugt Stimmen und Zeitplan. Aufruf: python3 tools/stimme.py folgen/01_tattoo
Liegt eigene/<id>.wav im Folgenordner (aus ElevenLabs, geschnitten mit tools/schnitt.py), wird diese Aufnahme benutzt."""
import asyncio, json, os, subprocess, sys, re
CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    import certifi
    certifi.where = lambda: CA
import edge_tts
import numpy as np
SR = 48000
d = sys.argv[1]; b = os.path.join(d, "build"); os.makedirs(b, exist_ok=True)
story = json.load(open(f"{d}/story.json"))

def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

async def tts(z):
    s = story["stimmen"][z["wer"]]; out = f"{b}/{z['id']}.mp3"; words = []
    c = edge_tts.Communicate(z["text"], s["voice"], rate=s["rate"], pitch=s["pitch"], boundary="WordBoundary")
    with open(out, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": words.append([ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7])
    return out, words

async def main():
    todo = [z for z in story["zeilen"] if not z.get("aus") and not os.path.exists(f"{d}/eigene/{z['id']}.wav")]
    fertig = dict(zip([z["id"] for z in todo], await asyncio.gather(*map(tts, todo))))
    wz = json.load(open(f"{d}/eigene/worte.json")) if os.path.exists(f"{d}/eigene/worte.json") else {}
    t, plan, spur = 0.15, [], []
    for z in story["zeilen"]:
        toks = z["text"].split()
        path, words = fertig.get(z["id"], (f"{d}/eigene/{z['id']}.wav", wz.get(z["id"], [])))
        a = pcm(path if not z.get("aus") else f"{d}/eigene/{z['aus']}.wav")
        if z.get("aus"): words = [[u, v] for u, v in wz[z["aus"]]]; i = int((words[z["ab"]][0]-.05)*SR); words = [[u-i/SR, v-i/SR] for u, v in words[z["ab"]:]]; a = a[i:]; a[:480] *= np.linspace(0, 1, 480)
        if len(words) == len(toks) and "pause" in story:  # lange Pausen im Satz kuerzen, dann leicht schneller
            for i in range(len(words)-1, 0, -1):
                weg = words[i][0]-words[i-1][1]-story["pause"]
                if weg > .02:
                    c = int((words[i-1][1]+story["pause"]*.55)*SR); n = int(weg*SR); f = 480; mitte = a[c-f:c]*np.linspace(1, 0, f)+a[c+n-f:c+n]*np.linspace(0, 1, f)
                    a = np.concatenate([a[:c-f], mitte, a[c+n:]]); words[i:] = [[u-n/SR, v-n/SR] for u, v in words[i:]]
            k = story["tempo"]; a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={k}", "-f", "f32le", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).copy(); words = [[u/k, v/k] for u, v in words]
        laut = np.where(np.abs(a) > 0.012)[0]; i0 = max(0, laut[0]-SR//50); i1 = min(len(a), laut[-1]+SR//12)
        a = a[i0:i1]; a *= 10**(-20/20) / np.sqrt(np.mean(a[np.abs(a) > .02]**2))
        if len(words) == len(toks): words = [[max(0, x-i0/SR), y-i0/SR] for x, y in words]
        else:  # ohne Wortzeiten: nach Wortlaenge verteilen
            g = np.cumsum([0]+[len(w)+2+(4 if re.search(r"[.,:?!]$", w) else 0) for w in toks]); g = g/g[-1]*len(a)/SR
            words = [[float(g[i]), float(g[i+1])] for i in range(len(toks))]
        # Lautstaerke je Bild fuer die Mundbewegung
        n = int(len(a)/SR*30)+1
        env = [float(min(1, np.sqrt(np.mean(a[int(k*SR/30):int((k+1)*SR/30)+1]**2))*5)) if int(k*SR/30) < len(a) else 0. for k in range(n)]
        plan.append(dict(id=z["id"], wer=z["wer"], start=t, ende=t+len(a)/SR, worte=[[w, t+x, t+y] for w, (x, y) in zip(toks, words)], env=[round(e, 3) for e in env]))
        spur.append((t, a, z["wer"])); t += len(a)/SR + z["danach"]
    json.dump(dict(dauer=t, zeilen=plan), open(f"{b}/plan.json", "w"), ensure_ascii=False)
    for w in story["stimmen"]:
        x = np.zeros(int(t*SR)+SR, np.float32)
        for s, a, wer in spur:
            if wer == w: i = int(s*SR); x[i:i+len(a)] += a
        np.save(f"{b}/spur_{w}.npy", x)
    for p in plan: print(f"{p['start']:6.2f} {p['ende']:6.2f} {p['id']}")
    print("Dauer", round(t, 2))
asyncio.run(main())
