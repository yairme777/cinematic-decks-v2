#!/usr/bin/env python3
"""Sameness check: do a film's holds look alike? Run it on hold stills (deckshots.cjs or lib_check.sh).

  python3 -I variety.py FRAME.png [FRAME.png ...] [--json OUT.json]
  python3 -I variety.py DIR [DIR ...]                 (every .png in each DIR, in name order)

For boxiness use scripts/shapes.cjs (it counts what the film draws: boxes, lines, curves, points); pixels cannot tell
a panel in perspective from a horizon line. This script compares pictures:
  same     similarity of two consecutive holds: where the edges are (16 x 9 layout), which way they run, and the colours
           of what is drawn (the dark floor ignored); cosine of a feature vector, 0..1. Above 0.90 two holds read as the
           same picture with different words.
  ink      the share of the frame with visible edges (very low: an empty frame; very high: a busy one).
Film summary: consecutive pairs that look alike, and the number of distinct 'families' (holds grouped at 0.90).
Flags (non-zero exit): consecutive holds too alike; fewer than 3 families in 8+ holds.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

args = sys.argv[1:]
out_json = None
if '--json' in args:
    i = args.index('--json'); out_json = args[i + 1]; del args[i:i + 2]
if not args:
    sys.exit(__doc__)
files = []
for a in args:
    files += sorted(os.path.join(a, f) for f in os.listdir(a) if f.endswith('.png')) if os.path.isdir(a) else [a]
if not files:
    sys.exit('no frames')

SAME = 0.90


def features(path):
    im = Image.open(path).convert('RGB').resize((800, 450), Image.BILINEAR)
    rgb = np.asarray(im, dtype=np.float32) / 255.0
    g = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    gx = np.zeros_like(g); gy = np.zeros_like(g)
    gx[1:-1, 1:-1] = (g[1:-1, 2:] - g[1:-1, :-2]) * 2 + (g[:-2, 2:] - g[:-2, :-2]) + (g[2:, 2:] - g[2:, :-2])
    gy[1:-1, 1:-1] = (g[2:, 1:-1] - g[:-2, 1:-1]) * 2 + (g[2:, :-2] - g[:-2, :-2]) + (g[2:, 2:] - g[:-2, 2:])
    mag = np.hypot(gx, gy)
    # thin edges to one pixel (non-maximum suppression across the gradient), so a glow's soft band is not a wall of edges
    q = ((np.degrees(np.arctan2(gy, gx)) + 180.0) % 180.0 + 22.5) // 45 % 4
    nb = {0: ((0, 1), (0, -1)), 1: ((1, 1), (-1, -1)), 2: ((1, 0), (-1, 0)), 3: ((1, -1), (-1, 1))}
    keep = np.zeros_like(mag, dtype=bool)
    for k, ((a1, b1), (a2, b2)) in nb.items():
        m1 = np.roll(np.roll(mag, a1, 0), b1, 1); m2 = np.roll(np.roll(mag, a2, 0), b2, 1)
        keep |= (q == k) & (mag >= m1) & (mag >= m2)
    edge = keep & (mag > 0.1)
    ang = (np.degrees(np.arctan2(gy, gx)) + 180.0) % 180.0
    hist = np.bincount((ang[edge] // 5).astype(int) % 36, weights=mag[edge], minlength=36)
    tot = hist.sum()
    ink = float(edge.mean())
    # colour: hue x saturation x value, coarse
    mx = rgb.max(axis=2); mn = rgb.min(axis=2); d = mx - mn
    hue = np.zeros_like(mx); m = d > 1e-4
    r, gg, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue[m & (mx == r)] = ((gg - b)[m & (mx == r)] / d[m & (mx == r)]) % 6
    hue[m & (mx == gg)] = ((b - r)[m & (mx == gg)] / d[m & (mx == gg)]) + 2
    hue[m & (mx == b)] = ((r - gg)[m & (mx == b)] / d[m & (mx == b)]) + 4
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-4), 0)
    hb = np.minimum((hue / 6 * 8).astype(int), 7); sb = np.minimum((sat * 3).astype(int), 2); vb = np.minimum((mx * 4).astype(int), 3)
    lit = mx > 0.14                                           # ignore the dark floor: colour of what is drawn, not of the ground
    col = np.bincount((hb * 12 + sb * 4 + vb)[lit].ravel(), minlength=96).astype(np.float32) + 1e-6
    # layout: where the edges are, 16 x 9
    lay = edge.reshape(9, 50, 16, 50).mean(axis=(1, 3)).ravel()
    un = lambda v: v / (np.linalg.norm(v) or 1)
    vec = np.concatenate([0.45 * un(hist), 0.2 * un(col), 0.55 * un(lay)])      # structure over colour
    return dict(ink=ink, vec=vec / (np.linalg.norm(vec) or 1))


F = [features(f) for f in files]
names = [os.path.relpath(f) for f in files]
sim = lambda a, b: float(np.dot(a['vec'], b['vec']))
rows, flags = [], []
for i, f in enumerate(F):
    s = sim(F[i - 1], f) if i else None
    rows.append(dict(frame=names[i], ink=round(f['ink'], 3), same_as_prev=None if s is None else round(s, 3)))
# families: greedy grouping at SAME
fam = []
for i, f in enumerate(F):
    for g in fam:
        if sim(F[g[0]], f) >= SAME: g.append(i); break
    else: fam.append([i])
alike = [(names[i - 1], names[i], round(sim(F[i - 1], F[i]), 3)) for i in range(1, len(F)) if sim(F[i - 1], F[i]) >= SAME]
if alike: flags.append('%d consecutive pairs look alike' % len(alike))
if len(F) >= 8 and len(fam) < 3: flags.append('only %d visual families in %d frames' % (len(fam), len(F)))
print('%-62s %6s %6s' % ('frame', 'ink', 'same'))
for r in rows:
    s_ = r['same_as_prev']
    print('%-62s %6.3f %6s%s' % (r['frame'][-62:], r['ink'], '' if s_ is None else '%.2f' % s_, '  ALIKE' if s_ is not None and s_ >= SAME else ''))
print('\nfamilies %d · alike pairs %d' % (len(fam), len(alike)))
for a, b, s in alike: print('  alike %.2f: %s ~ %s' % (s, a, b))
for fl in flags: print('FLAG:', fl)
if out_json:
    json.dump(dict(frames=rows, families=[[names[i] for i in g] for g in fam], flags=flags), open(out_json, 'w'), indent=1)
sys.exit(1 if flags else 0)
