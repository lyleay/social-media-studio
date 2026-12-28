#!/usr/bin/env bash
# Crea el GIF y la hoja de escenas para docs/ejemplos: ejemplo.sh <video.mp4> <nombre> <segundos,separados,por,coma (12)>
set -euo pipefail
v=$1; o=docs/ejemplos/$2; mkdir -p docs/ejemplos
ffmpeg -v error -y -i "$v" -vf "fps=8,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" "$o.gif"
sel=$(echo "$3" | tr ',' '\n' | awk '{printf "%seq(n,%d)", (NR>1?"+":""), $1*60}')
ffmpeg -v error -y -i "$v" -vf "select='$sel',scale=480:-1,tile=4x3:padding=8:color=white" -fps_mode passthrough -frames:v 1 "$o.png"
ls -la "$o.gif" "$o.png"
