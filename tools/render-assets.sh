#!/bin/sh
# Renders the icon PNGs and the share image from their sources.
#   assets/icon.svg      -> assets/icon-32.png, icon-180.png, icon-512.png (rsvg-convert)
#   tools/share-card.html -> assets/share.png, 1200×630 (headless Chrome; needs the network for the fonts)
set -e
cd "$(dirname "$0")/.."
for s in 32 180 512; do rsvg-convert -w "$s" -h "$s" assets/icon.svg -o "assets/icon-$s.png"; done
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=4000 \
  --screenshot="$PWD/assets/share.png" "file://$PWD/tools/share-card.html" 2>/dev/null
echo "rendered: $(ls assets)"
