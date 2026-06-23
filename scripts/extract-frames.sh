#!/usr/bin/env bash
# Extrai quadros de um clipe em WebP otimizado.
# Uso: ./extract-frames.sh <video.mp4> <pasta_saida> [fps] [largura]
set -euo pipefail
VIDEO="$1"; OUT="$2"; FPS="${3:-12}"; W="${4:-1280}"
rm -rf "$OUT"; mkdir -p "$OUT"
ffmpeg -y -i "$VIDEO" -vf "fps=${FPS},scale=${W}:-2" -c:v libwebp -q:v 75 -f image2 "$OUT/%04d.webp" -hide_banner -loglevel error
echo "Quadros extraidos em $OUT (fps=$FPS, largura=$W): $(ls "$OUT" | wc -l) arquivos"
