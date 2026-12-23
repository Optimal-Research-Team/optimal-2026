#!/bin/zsh
# Makes the films light enough for a phone: the shader lays its own grain over them, so the grain in the film (most of its weight) is smoothed away first.
# MASTERS=<folder with drop-t.mp4, drop-w.mp4, start-t.mp4 ...> tools/films.sh [names]
F=${FFMPEG:-$HOME/.local/bin/ffmpeg}; O=${0:a:h}/../public/m
one(){ local g=48 q=${Q:-30}; [[ $1 == rise-* ]] && g=8      # he can be dragged to and fro, so his film needs places to land
  $F -v error -y -i $MASTERS/$1.mp4 -an -vf "hqdn3d=2:1.5:5:4" -c:v libx264 -preset slower -crf $q -profile:v high -pix_fmt yuv420p -g $g -threads 3 -movflags +faststart $O/$1.new.mp4 && mv $O/$1.new.mp4 $O/$1.mp4 && echo $1 $(( $(stat -f %z $MASTERS/$1.mp4) / 1000 )) KB, now $(( $(stat -f %z $O/$1.mp4) / 1000 )) KB }
all=(drop-t drop-w start-t start-w rise-t rise-w run-t run-w dusk-t dusk-w afloat-t afloat-w geese); (( $# )) && all=($@)
for n in $all; do one $n & (( ++k % 4 )) || wait; done; wait
