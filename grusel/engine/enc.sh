#!/bin/bash
cd /tmp/claude-0/s/614535449490/scratchpad/w
read A B C D < <(python3 -c "
import json;c={x['id']:x for x in json.load(open('src/cuts.json'))};print(c['h1']['a'],c['h1']['b'],c['t']['a'],c['t']['b'])")
nice -n 5 python3 src/post.py vid out/s1.mp4 0 $A & nice -n 5 python3 src/post.py vid out/s3.mp4 $B $C & wait
while ! grep -q ENDEV2 log/_done; do sleep 3; done
python3 src/post.py vid out/s2.mp4 $A $B & python3 src/post.py vid out/s4.mp4 $C $D & python3 src/post.py vid out/s5.mp4 $D 53.2083333 & wait
cd out; printf "file '%s'\n" s1.mp4 s2.mp4 s3.mp4 s4.mp4 s5.mp4 > l2.txt
ffmpeg -v error -y -f concat -i l2.txt -i ton.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart hk_v2.mp4
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration -of compact hk_v2.mp4; echo FERTIGV2
