#!/bin/bash
# enc2.sh EP name : Bild in 2 Teilen, dann Ton dazu
cd /tmp/claude-0/s/614535449490/scratchpad/w; export EP=$1
M=$(python3 -c "
import json;c=json.load(open('ep/$EP/cuts.json'));e=[x['a'] for x in c['cuts']];print(min(e,key=lambda q:abs(q-c['total']*.47)),c['total'])"); set -- $1 $2 $M
python3 src/post2.py vid out/e${1}_0.mp4 0 $3 & python3 src/post2.py vid out/e${1}_1.mp4 $3 $4 & wait
cd out; printf "file '%s'\n" e${1}_0.mp4 e${1}_1.mp4 > l$1.txt
ffmpeg -v error -y -f concat -i l$1.txt -i ton$1.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $2
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration:format=size -of compact $2; echo FERTIG
