#!/usr/bin/env bash
# Une los PNG de una carpeta en una sola hoja: hoja.sh <carpeta> <columnas>x<filas> <ancho>
set -euo pipefail
d=$1; l="$d/lista.txt"; : > "$l"
for f in "$d"/*.png; do [ "$(basename "$f")" = hoja.png ] || printf "file '%s'\nduration 1\n" "$(basename "$f")" >> "$l"; done
ffmpeg -v error -y -f concat -safe 0 -i "$l" -vf "fps=1,scale=$3:-1,tile=$2" -frames:v 1 "$d/hoja.png"; rm "$l"; echo "$d/hoja.png"
