#!/bin/bash
# Publica la página: ./publicar.sh "qué cambió"
# Le pone versión nueva a los archivos para que nadie vea los viejos, guarda y sube a main.
set -euo pipefail
cd "$(dirname "$0")"
[ $# -eq 1 ] || { echo 'Uso: ./publicar.sh "qué cambió"'; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo "Primero cámbiate a la rama main"; exit 1; }
for f in contenido.js app.js motor/*.mjs; do node --check "$f"; done
v=$(date +%y%m%d%H%M%S)
sed -i.bak -E "s/\?v=[0-9]+\"/?v=$v\"/" index.html && rm index.html.bak
git add -A && git commit -qm "$1"
git pull -q --rebase && git push -q
echo "Subido (versión $v). En un minuto está en https://estudioaudio.com"
