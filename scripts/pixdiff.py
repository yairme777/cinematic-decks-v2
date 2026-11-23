"""Compare two folders of same-named PNG frames; report the frames that differ and by how many pixels.

Usage: pixdiff.py DIR_A DIR_B [--tol 0]
A pixel differs when any channel differs by more than --tol. Exits 1 when any frame differs.
"""
import os
import sys

import numpy as np
from PIL import Image

args = sys.argv[1:]
tol = 0
if '--tol' in args:
    i = args.index('--tol'); tol = int(args[i + 1]); del args[i:i + 2]
if len(args) != 2:
    sys.exit(__doc__)
A, B = args
names = sorted(n for n in os.listdir(A) if n.endswith('.png'))
missing = [n for n in names if not os.path.exists(os.path.join(B, n))]
bad = []
for n in names:
    if n in missing:
        continue
    a = np.asarray(Image.open(os.path.join(A, n)).convert('RGB'), dtype=np.int16)
    b = np.asarray(Image.open(os.path.join(B, n)).convert('RGB'), dtype=np.int16)
    if a.shape != b.shape:
        bad.append((n, 'shape')); continue
    d = int((np.abs(a - b).max(axis=2) > tol).sum())
    if d:
        bad.append((n, d))
print('compared %d frames, %d differ, %d missing' % (len(names) - len(missing), len(bad), len(missing)))
for n, d in bad[:40]:
    print('  %s: %s px' % (n, d))
sys.exit(1 if bad or missing else 0)
