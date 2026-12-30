#!/bin/bash
# enc.sh ausgabe.mp4 : in 4 Teilen parallel kodieren (Grenzen an Schnitten)
cd /tmp/claude-0/s/614535449490/scratchpad/w
P=($(python3 -c "
import json;c=json.load(open('src/cuts.json'));T=c[-1]['b'];e=[x['a'] for x in c]+[T];print(0,*[min(e,key=lambda q:abs(q-T*i/4)) for i in (1,2,3)],T)"))
for i in 0 1 2 3; do python3 src/post.py vid out/z$i.mp4 ${P[$i]} ${P[$((i+1))]} & done; wait
cd out; printf "file '%s'\n" z0.mp4 z1.mp4 z2.mp4 z3.mp4 > lz.txt
ffmpeg -v error -y -f concat -i lz.txt -i ton.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $1
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration:format=size -of compact $1; echo FERTIG
