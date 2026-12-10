#!/usr/bin/env bash
# Generuje ikony PWA i ekrany startowe iOS z plików SVG/HTML w tym folderze.
# Wymaga: macOS (sips) i Google Chrome. Uruchom z katalogu client/: ./scripts/pwa-assets/generate.sh
set -euo pipefail
cd "$(dirname "$0")"
OUT=../../public
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

shot() { # plik/url, szerokość, wysokość, wyjście
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size="$2,$3" --virtual-time-budget=3000 --screenshot="$4" "$1" 2>/dev/null
}

# ikony: render 1024 px, potem skalowanie
shot "file://$PWD/icon.svg" 1024 1024 "$TMP/icon.png"
shot "file://$PWD/icon-maskable.svg" 1024 1024 "$TMP/maskable.png"
sips -s format png -z 180 180 "$TMP/icon.png" --out "$OUT/apple-touch-icon.png" >/dev/null
sips -s format png -z 192 192 "$TMP/icon.png" --out "$OUT/pwa-192x192.png" >/dev/null
sips -s format png -z 512 512 "$TMP/icon.png" --out "$OUT/pwa-512x512.png" >/dev/null
sips -s format png -z 512 512 "$TMP/maskable.png" --out "$OUT/maskable-512x512.png" >/dev/null

# ekrany startowe iOS (pionowo): szerokość×wysokość w px urządzenia
mkdir -p "$OUT/splash"
for size in 1320x2868 1206x2622 1260x2736 1290x2796 1179x2556 1284x2778 1170x2532 1125x2436 1242x2688 828x1792 750x1334 \
            2064x2752 1668x2420 1640x2360 1488x2266 1620x2160; do
  w=${size%x*}; h=${size#*x}
  shot "file://$PWD/splash.html" "$w" "$h" "$OUT/splash/light-$size.png"
  shot "file://$PWD/splash.html#dark" "$w" "$h" "$OUT/splash/dark-$size.png"
done
echo "Gotowe: $(ls "$OUT"/splash | wc -l | tr -d ' ') ekranów startowych + 4 ikony"
