#!/usr/bin/env bash
# Renderuje obraz podglądu linku (og:image) 1200×630 z og-image.html do public/og-image.png.
# Wymaga Chrome lub Edge (ścieżkę można podać w CHROME=...). Uruchom z katalogu client/:
#   ./scripts/pwa-assets/og-image.sh
set -euo pipefail
cd "$(dirname "$0")"
OUT=../../public/og-image.png

if [ -z "${CHROME:-}" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
           "/c/Program Files/Google/Chrome/Application/chrome.exe" \
           "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" \
           "$(command -v google-chrome chromium msedge 2>/dev/null | head -1)"; do
    [ -n "$c" ] && [ -x "$c" ] && CHROME=$c && break
  done
fi
: "${CHROME:?Nie znaleziono Chrome ani Edge; podaj CHROME=/ścieżka/do/przeglądarki}"

# Windows (Git Bash): przeglądarka potrzebuje ścieżek w formacie C:/...
if command -v cygpath > /dev/null; then src="file:///$(cygpath -m "$PWD/og-image.html")"; out=$(cygpath -m "$OUT")
else src="file://$PWD/og-image.html"; out=$OUT; fi

# virtual-time-budget: czas na pobranie fontów z Google Fonts przed zrzutem
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=5000 --screenshot="$out" "$src" 2> /dev/null
echo "Gotowe: $OUT"
