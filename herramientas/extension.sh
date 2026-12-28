#!/bin/sh
# Empaqueta la extensión de Chrome en el archivo que se descarga desde Conexiones. Hay que pasarlo cada vez que se toque la carpeta extension/.
set -e
cd "$(dirname "$0")/.."
rm -f extension/roadasturias-tele.zip
tmp=$(mktemp -d)
mkdir "$tmp/RoadAsturias en la tele"
cp extension/*.js extension/manifest.json extension/*.png extension/baloo-2.woff2 extension/LICENCIA-baloo-2.txt "$tmp/RoadAsturias en la tele/"
find "$tmp" -exec touch -d 2026-01-01T00:00:00Z {} +
(cd "$tmp" && zip -qrX extension.zip "RoadAsturias en la tele")
mv "$tmp/extension.zip" extension/roadasturias-tele.zip
rm -r "$tmp"
