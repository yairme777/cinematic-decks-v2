#!/bin/bash
# Render a film page at evenly spaced times in batches (the local Chrome crashes after ~45 screenshots per session).
#   frames.sh FILM.html OUTDIR STEP END
set -euo pipefail
[ $# -eq 4 ] || { sed -n '2,3p' "$0"; exit 1; }
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FILM="$1"; OUT="$2"; STEP="$3"; END="$4"
rm -rf "$OUT"; mkdir -p "$OUT"
for attempt in 1 2 3 4; do
  python3 -I -c "
import os, sys; s, e, out = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]; ts = []; t = 0.0
while t < e - 1e-9:
    if not os.path.exists(os.path.join(out, 't%s.png' % ('%.3f' % t).zfill(8))): ts.append('%.2f' % t)
    t += s
for i in range(0, len(ts), 15): print(','.join(ts[i:i + 15]))" "$STEP" "$END" "$OUT" > "$OUT/.todo"
  [ -s "$OUT/.todo" ] || break
  while read -r batch; do
    node "$K/scripts/stills.cjs" "$FILM" "$OUT" "$batch" 2>&1 | grep -E 'pageerror|console:' || true
  done < "$OUT/.todo"
done
rm -f "$OUT/.todo"
echo "frames: $(ls "$OUT" | wc -l | tr -d ' ') in $OUT"
