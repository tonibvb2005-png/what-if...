#!/bin/bash
# einrichten.sh ZIEL : baut den kompletten Arbeitsordner fuer eine neue Sitzung auf (Pakete, Figuren, Requisiten, Pfade).
# ZIEL absolut angeben, z. B. "$SCRATCHPAD/w". Mehrfach ausfuehrbar: Vorhandenes wird uebersprungen.
set -u; Z=${1:?Zielordner angeben}; E=$(cd "$(dirname "$0")" && pwd); F=$(cd "$E/../folgen" && pwd); ALT=/tmp/claude-0/s/614535449490/scratchpad/w
mkdir -p "$Z"/{src,out,log,lock,fr,test,alt,vo_el,sfx/cc0,mh/dl,mh/packs,assets,blend}; cd "$Z" || exit 1
python3 -c "import bpy,cv2,scipy,OpenEXR,faster_whisper" 2>/dev/null || pip install -q bpy==5.3.1 opencv-python-headless scipy OpenEXR faster-whisper pillow edge-tts 2>&1 | grep -v WARN | tail -3
cp -n "$E"/*.py "$E"/*.json src/; cp -n "$E"/{lauf,wart,enc2}.sh .; chmod +x ./*.sh
cp -rn "$E"/arbeit/{blend,fonts,ui} .; cp -n "$E"/arbeit/sfx/* sfx/; cp -rn "$E"/sfx_cc0/. sfx/cc0/; cp -n "$E"/arbeit/zeitung.png assets/
sed -i "s#$ALT#$Z#g" src/*.py ./*.sh ui/*.py
for d in "$F"/*/; do n=$((10#$(basename "$d" | cut -c1-2))); mkdir -p ep/$n/vo; cp -n "$d"daten/{script,cuts}.json ep/$n/ 2>/dev/null; cp -n "$d"daten/timing.json ep/$n/vo/ 2>/dev/null; cp -n "$d"stimme.mp3 vo_el/$n.mp3 2>/dev/null; done
# Figurenpakete (CC0)
B=https://files.makehumancommunity.org; cd mh/dl
hol(){ [ -s "$1" ] || curl -sfL --retry 3 -m 600 -o "$1.teil" "$2" && { [ -s "$1.teil" ] && mv "$1.teil" "$1"; true; } || echo "FEHLT $1"; }
hol mpfb.zip "https://extensions.blender.org/download/sha256:c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad/add-on-mpfb-v2.0.18.zip" &
hol sys.zip $B/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip & hol faceunits01.zip $B/functional/faceunits01.zip &
for p in hats01 hats02 suits01 shirts01 hair01 skins01 equipment01; do hol $p.zip $B/asset_packs/$p/${p}_cc0.zip & done; wait
for z in *.zip; do p=../packs/${z%.zip}; [ -d "$p" ] || { mkdir -p "$p"; unzip -qo "$z" -d "$p" || echo "KAPUTT $z"; }; done; cd "$Z"
X=/root/.config/blender/5.3/extensions/user_default; mkdir -p $X; [ -d $X/mpfb ] || cp -r mh/packs/mpfb $X/mpfb
# Requisiten und Texturen (Poly Haven, CC0)
python3 src/dl.py $(cat "$E/arbeit/requisiten.txt") > log/dl.log 2>&1; grep ERR log/dl.log
# Texturpfade in den Figuren auf den neuen Ordner umstellen
python3 - "$ALT" "$Z" <<'P'
import bpy,sys,glob,os
A,Z=sys.argv[1:3]
for f in sorted(glob.glob(Z+'/blend/*.blend')):
    bpy.ops.wm.open_mainfile(filepath=f); fehlt=set(); n=0
    for i in bpy.data.images:
        p=i.filepath
        if not p or i.packed_file: continue
        q=p if not p.startswith('//') else os.path.normpath(os.path.join(A,'blend',p[2:]))
        q=q.replace(A,Z)
        if q!=p: i.filepath=q; n+=1
        if not os.path.exists(q): fehlt.add(q)
    bpy.context.preferences.filepaths.save_version=0; bpy.ops.wm.save_as_mainfile(filepath=f,relative_remap=False); print(os.path.basename(f),'Pfade',n,'fehlend',sorted(fehlt)[:3],flush=True)
P
echo "BEREIT $Z"
