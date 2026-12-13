#!/usr/bin/env bash
# Episode 03 – renders frames, synthesizes audio and encodes the 9:16 video.
set -euo pipefail
cd "$(dirname "$0")/.."
WORK=${WORK:-./frames_ep03}
[ -d node_modules/three ] || npm install
PAGE=ep03/index.html node render.mjs "$WORK" 30 0 64 1 en
python3 ep03/audio.py "$WORK/audio.wav"
mkdir -p ../output
ffmpeg -y -framerate 30 -i "$WORK/en/f%05d.jpg" -i "$WORK/audio.wav" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart \
  ../output/titanic_radio_operator_en.mp4
