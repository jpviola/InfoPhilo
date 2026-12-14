#!/usr/bin/env bash
# Construye el sitio con Jekyll (vía Docker, mismas gemas que GitHub Pages) y verifica lo esencial.
set -uo pipefail
cd "$(dirname "$0")/.."
RAIZ="$(pwd -W 2>/dev/null || pwd)"
MSYS_NO_PATHCONV=1 docker run --rm -v "$RAIZ:/srv/jekyll" -v infophilo-gems:/usr/local/bundle \
  jekyll/jekyll:4 sh -c "bundle install --quiet && bundle exec jekyll build --quiet" || { echo "FALLA: la construcción"; exit 1; }

falla=0
chk() { grep -q -- "$2" "$1" 2>/dev/null || { echo "FALLA: $1 no contiene: $2"; falla=1; }; }
chk _site/index.html "InfoPhilo"
chk _site/index.html "Cierran pronto"
chk _site/index.html "Bienvenidos a InfoPhilo"
chk _site/index.html 'property="og:image"'
chk _site/index.html "Revistas y dossiers"
[ -f _site/feed.xml ] || { echo "FALLA: falta feed.xml"; falla=1; }
nota=$(ls _site/20*/*/*/bienvenida/index.html 2>/dev/null | head -1)
[ -n "$nota" ] || { echo "FALLA: no se generó la nota de bienvenida"; falla=1; }
[ -n "$nota" ] && grep -q 'og:image" content="[^"]*portada.jpg' "$nota" || { echo "FALLA: la nota sin imagen no usa portada.jpg en og:image"; falla=1; }
[ $falla -eq 0 ] && echo "OK: sitio verificado"
exit $falla
