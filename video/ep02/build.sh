#!/usr/bin/env bash
# Episode 02 – renders frames, synthesizes audio and encodes the 9:16 video.
set -euo pipefail
cd "$(dirname "$0")/.."
WORK=${WORK:-./frames_ep02}
[ -d node_modules/three ] || npm install
PAGE=ep02/index.html node render.mjs "$WORK" 30 0 64 1 en
python3 ep02/audio.py "$WORK/audio.wav"
mkdir -p ../output
ffmpeg -y -framerate 30 -i "$WORK/en/f%05d.jpg" -i "$WORK/audio.wav" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart \
  ../output/chernobyl_divers_en.mp4
