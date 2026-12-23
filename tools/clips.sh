#!/bin/zsh
# Encodes the living scenes for the web. CLIPS = folder with <name>-t.mp4 (768x1344) and <name>-w.mp4 (1366x768).
F=${FFMPEG:-$HOME/.local/bin/ffmpeg}; O=${0:a:h}/../public/m
enc(){ $F -v error -y -i $CLIPS/$1.mp4 -an ${4:+-vf} ${4} -c:v libx264 -preset slow -crf ${2:-26} -profile:v high -pix_fmt yuv420p -g ${3:-48} -movflags +faststart $O/$1.mp4 }
first(){ $F -v error -y -i $O/$1.mp4 -frames:v 1 /tmp/opt-first.png && python3 -c "from PIL import Image; Image.open('/tmp/opt-first.png').save('$O/$1.webp',quality=80)" }
for n in ${@:-float dusk afloat start stones}; do for s in t w; do [ -f $CLIPS/$n-$s.mp4 ] && enc $n-$s 26 && first $n-$s; done; done
