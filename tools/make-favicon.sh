#!/usr/bin/env bash
# Cut public/favicon.ico (16/32/48, like the live site's 48x48 .ico) and
# public/apple-touch-icon.png from our own logo. Usage: bash tools/make-favicon.sh
set -euo pipefail
cd "$(dirname "$0")/.."
src=src/assets/brand/logo-poster.png
mkdir -p public
# Pad the wide logo to a transparent square so nothing is cropped.
magick "$src" -trim +repage -background none -gravity center \
  -extent "%[fx:max(w,h)]x%[fx:max(w,h)]" -define icon:auto-resize=48,32,16 public/favicon.ico
magick "$src" -trim +repage -resize 160x160 -background '#111117' -gravity center \
  -extent 180x180 public/apple-touch-icon.png
echo "wrote public/favicon.ico public/apple-touch-icon.png"
