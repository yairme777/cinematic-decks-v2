#!/bin/bash
# The automated gate for a film build: pops (seams and holds), text audit and contrast in parallel, then frame cost alone.
#   check_all.sh FILM.html OUTDIR [BASELINE_DIR] [--hud HUD.json]
# Writes OUTDIR/pop.tsv, text.json + text.log, contrast.txt, perf.txt and prints the headlines. With BASELINE_DIR (the
# OUTDIR of the previous version) it also prints every pop row that changed, so old scenes are compared with themselves.
# Then: deckshots.cjs on the built deck (every hold, chrome on, no errors) and the reviewer checklist.
set -uo pipefail
[ $# -ge 2 ] || { sed -n '2,6p' "$0"; exit 1; }
K="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FILM="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; OUT="$2"; mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd)"; shift 2
BASE=""; HUD=()
while [ $# -gt 0 ]; do case "$1" in --hud) HUD=(--hud "$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"); shift 2;; *) BASE="$(cd "$1" && pwd)"; shift;; esac; done
node "$K/popcheck.cjs" "$FILM" > "$OUT/pop.tsv" 2>&1 &
node "$K/textaudit.cjs" "$FILM" "$OUT/text.json" 0.2 ${HUD[@]+"${HUD[@]}"} > "$OUT/text.log" 2>&1 &
node "$K/contrast.cjs" "$FILM" "$OUT/contrast.txt" > /dev/null 2>&1 &
wait
# frame cost runs alone: browsers running side by side slow each other down and inflate it
node "$K/perf.cjs" "$FILM" > "$OUT/perf.txt" 2>&1
echo "== pops";      grep -E 'POP|MOVING|^#|NOT READY' "$OUT/pop.tsv"
echo "== text";      head -1 "$OUT/text.log"; grep '^HOLD' "$OUT/text.log" | head -20
echo "== contrast"   # grey text anywhere; and holds where most lines are dim (decide per line: message = raise it, depth cue = keep)
awk '/^== /{ g = 0; d = 0; n = 0; if (match($0, /grey [0-9]+/)) g = substr($0, RSTART + 5, RLENGTH - 5) + 0;
  if (match($0, /lines [0-9]+/)) n = substr($0, RSTART + 6, RLENGTH - 6) + 0; if (match($0, /dim [0-9]+/)) d = substr($0, RSTART + 4, RLENGTH - 4) + 0;
  if (g > 0 || (n >= 20 && d * 2 > n)) print }' "$OUT/contrast.txt" | head -30
echo "== perf";      grep -E "SLOW|NOT READY" "$OUT/perf.txt" || echo "no scene over 50 ms (headless)"
# compare values only (kind, scene, time, px): a baseline written by an older popcheck may lack the flag column
if [ -n "$BASE" ] && [ -f "$BASE/pop.tsv" ]; then echo "== pop rows changed since $BASE"; diff <(grep -v '^#' "$BASE/pop.tsv" | cut -f1-4) <(grep -v '^#' "$OUT/pop.tsv" | cut -f1-4) || true; fi
