#!/bin/bash
# Build a library module's demo (library/demos/<id>) in a theme and run the gate on it: timeline, pops at seams and
# holds, text audit, contrast, stills at every hold. Outputs go to q/lib/<id>-<theme>/ (a fresh folder every run).
#   lib_check.sh ID [THEME=emerald] [LIBDIR]
# LIBDIR: a private library folder (a copy of 04_lib.js plus the modules under work) instead of library/, so an unfinished
# module never breaks anyone else's build; the demo is still library/demos/<id> unless LIBDIR/demos/<id> exists.
set -uo pipefail
[ $# -ge 1 ] || { sed -n '2,4p' "$0"; exit 1; }
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ID="$1"; TH="${2:-emerald}"; LD="${3:-$K/library}"; D="$K/library/demos/$ID"; [ -d "$LD/demos/$ID" ] && D="$LD/demos/$ID"; O="$K/q/lib/$ID-$TH"
[ -f "$D/src/99_main.js" ] || { echo "no demo: $D/src/99_main.js"; exit 1; }
rm -rf "$O"; mkdir -p "$O"
python3 -I "$K/scripts/cat_film.py" "$O/film.js" "$K/engine" "$LD" "$D/src" --theme "$TH" >/dev/null || exit 1
python3 -I "$K/scripts/film_page.py" "$O/film.js" "$O/film.html" >/dev/null || exit 1
node "$K/scripts/probe.cjs" "$O/film.js" | tee "$O/timeline.txt" || exit 1
HOLDS=$(node -e "const s=require('fs').readFileSync('$O/film.js','utf8');const F=new Function('SW','SH','R','spring','setWorld','setHud','document',s+';return buildFilm();')(1600,900,{},()=>1,()=>{},()=>{},{});console.log(F.TIMELINE.flatMap(t=>t.marks).join(','))")
BG=$(node -e "const s=require('fs').readFileSync('$O/film.js','utf8');const F=new Function('SW','SH','R','spring','setWorld','setHud','document',s+';return buildFilm();')(1600,900,{},()=>1,()=>{},()=>{},{});const h=F.THEME.col.bg;console.log([1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(','))")
node "$K/scripts/popcheck.cjs" "$O/film.html" > "$O/pops.tsv" 2>&1; tail -3 "$O/pops.tsv"
node "$K/scripts/textaudit.cjs" "$O/film.html" "$O/text.json" 0.2 2>&1 | tail -4
node "$K/scripts/contrast.cjs" "$O/film.html" "$O/contrast.txt" --bg "$BG" 2>&1 | tail -2; grep "^==" "$O/contrast.txt"
node "$K/scripts/stills.cjs" "$O/film.html" "$O/holds" "$HOLDS" | grep -v "^wrote" 
echo "outputs: $O"
