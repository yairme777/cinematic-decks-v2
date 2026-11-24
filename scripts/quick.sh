#!/bin/bash
# Rebuild a film from the skill's engine and a project's sources, then render stills (a fresh folder every run).
#   quick.sh PROJECT NAME "t,t,t" [--fn buildFilm]
# PROJECT holds src/*.js (05..98, 99_main.js) and, optionally, meta.json (its "theme" and "images" are used). Writes PROJECT/build/film.js, PROJECT/build/film.html and
# PROJECT/q/NAME/t*.png, then prints the files it wrote. Tile them: python3 -I tile.py sheet.png 4 480 PROJECT/q/NAME/t*.png
set -euo pipefail
[ $# -ge 3 ] || { sed -n '2,6p' "$0"; exit 1; }
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
P="$(cd "$1" && pwd)"; NAME="$2"; TIMES="$3"; shift 3
mkdir -p "$P/build"
TH=(); [ -f "$P/meta.json" ] && T="$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1])).get("theme") or "")' "$P/meta.json")" && [ -n "$T" ] && TH=(--theme "$T")
python3 -I "$K/scripts/cat_film.py" "$P/build/film.js" "$K/engine" "$P/src" ${TH[@]+"${TH[@]}"} "$@" >/dev/null
# the film page carries the images the deck will (meta.json "images"), so stills of a scene that draws one show it
MT=(); [ -f "$P/meta.json" ] && MT=(--meta "$P/meta.json")
python3 -I "$K/scripts/film_page.py" "$P/build/film.js" "$P/build/film.html" ${MT[@]+"${MT[@]}"} "$@" >/dev/null
rm -rf "$P/q/$NAME"; mkdir -p "$P/q/$NAME"
timeout 600 node "$K/scripts/stills.cjs" "$P/build/film.html" "$P/q/$NAME" "$TIMES"
