#!/bin/sh
# Joins the scenes recorded by film.mjs into assets/title.webm and assets/title.jpg: sh tools/film.sh <folder with one folder per scene>
# Each scene fades into the next, and the last one into the start of the first, so the film loops without a jump.
set -e
D=$1; OUT=$(dirname "$0")/../assets; FADE=0.75; LEN=4; REST=3.25   # REST = LEN - FADE
set -- island castle ship pagoda storm
IN=""; F="[0:v]split[a0][a1];[a0]trim=start=$FADE,setpts=PTS-STARTPTS,settb=1/24[x0];[a1]trim=end=$FADE,setpts=PTS-STARTPTS,settb=1/24[tail];"
N=0; AT=0; PREV=x0
for S in "$@"; do
  IN="$IN -framerate 24 -i $D/$S/f%04d.png"
  if [ $N -gt 0 ]; then
    AT=$(awk "BEGIN{print $REST*$N-$FADE}")
    F="$F[$N:v]settb=1/24[s$N];[$PREV][s$N]xfade=transition=fade:duration=$FADE:offset=$AT[x$N];"; PREV=x$N
  fi
  N=$((N + 1))
done
F="$F[$PREV][tail]xfade=transition=fade:duration=$FADE:offset=$(awk "BEGIN{print $REST*$N-$FADE}"),format=yuv420p[v]"
for PASS in 1 2; do
  ffmpeg -y -loglevel error $IN -filter_complex "$F" -map "[v]" -c:v libvpx-vp9 -b:v 1300k -maxrate 2600k -g 120 -row-mt 1 -cpu-used 2 -pass $PASS -passlogfile "$D/pass" -an "$OUT/title.webm"
done
ffmpeg -y -loglevel error -i "$OUT/title.webm" -frames:v 1 -q:v 4 "$OUT/title.jpg"
ls -l "$OUT"
