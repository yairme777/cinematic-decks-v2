"""Make a scene file follow the brand theme: wrap its colour literals so they recolour with the theme
(engine/00_brand.js), unchanged under 'emerald'.

Usage: themeify.py FILE.js [FILE.js ...] [--dry]

  '#RRGGBB' / 'rgba(r,g,b,a)' neutrals (graphite, chroma <= 24)  -> NEU('#RRGGBB') / rgba(NEU('#RRGGBB'), a)
  greens (shades of the default green)                            -> BRH('#RRGGBB')
  #40A557 / #D6ECD8 / #00CC66                                    -> COL.brandLine / COL.brandHi / COL.teal
  white, pure black and other hues (vendor colours, skin, meaning colours) are left alone: map meaning colours to
  COL roles (orange = attack, red = break, amber = manual, green = works) by hand.
Prints each changed line. Re-render under 'emerald' afterwards and pixdiff against the old frames: it must be 0 px.
"""
import re
import sys

KEEP = {'#FFFFFF', '#FDFFFF', '#000000', '#2A2626', '#3B3432', '#3A3332'}
EXPL = {'#40A557': 'COL.brandLine', '#D6ECD8': 'COL.brandHi', '#00CC66': 'COL.teal'}


def cls(h):
    h = h.upper()
    if h in KEEP: return None
    if h in EXPL: return EXPL[h]
    r = [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    if max(r) - min(r) <= 24: return "NEU('%s')" % h
    if r[1] > r[0] + 20 and r[1] >= r[2]: return "BRH('%s')" % h        # green-led: a default-green shade
    return None


def rep_rgba(m):
    hx = '#%02X%02X%02X' % tuple(int(m.group(i)) for i in (1, 2, 3)); c = cls(hx)
    return m.group(0) if c is None else 'rgba(%s, %s)' % (c, m.group(4))


def rep_hex(m):
    c = cls(m.group(1)); return m.group(0) if c is None else c


args = [a for a in sys.argv[1:] if a != '--dry']
if not args:
    sys.exit(__doc__)
for f in args:
    lines = open(f, encoding='utf-8').read().split('\n'); n = 0
    for i, ln in enumerate(lines):
        if ln.lstrip().startswith('//'): continue
        new = re.sub(r"'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([0-9.]+)\)'", rep_rgba, ln)
        new = re.sub(r"(?<![A-Z]\()'(#[0-9A-Fa-f]{6})'", rep_hex, new)
        if new != ln:
            n += 1; lines[i] = new
    if '--dry' not in sys.argv:
        open(f, 'w', encoding='utf-8').write('\n'.join(lines))
    print('%s: %d lines themed' % (f, n))
