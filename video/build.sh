#!/usr/bin/env bash
# Renders frames (EN + DE), synthesizes audio and encodes the final 9:16 videos.
set -euo pipefail
cd "$(dirname "$0")"
WORK=${WORK:-./frames}
[ -d node_modules/three ] || npm install
node render.mjs "$WORK" 30 0 64 1 en,de
python3 audio.py "$WORK/audio.wav"
mkdir -p ../output
for L in en de; do
  ffmpeg -y -framerate 30 -i "$WORK/$L/f%05d.jpg" -i "$WORK/audio.wav" \
    -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart \
    "../output/escaping_east_berlin_$L.mp4"
done
