#!/bin/sh
# Crea build/karel-3d-itch.zip da caricare su itch.io (tipo HTML, index.html nella radice dello zip).
set -e
cd "$(dirname "$0")/.."
mkdir -p build
rm -f build/karel-3d-itch.zip
(cd dist && zip -qr ../build/karel-3d-itch.zip index.html vendor)
echo "Pronto: build/karel-3d-itch.zip"
