#!/usr/bin/env python3
"""Motion-adaptive contact sheets: one frame per settled state, one per second of transition.

  python3 -I refsample.py <video> <report.json> <outdir> [tile=400] [cols=4]

Reads motion_per_sec from refscan's report.json. A settled run (motion < LOW for >= 2 s) gives its last
moment; every moving second gives its midpoint. Frames are grabbed accurately with ffmpeg -ss and tiled with
timestamps, 16 per sheet. Prints the timestamp list so a closer look can target exact moments.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

if len(sys.argv) < 4:
    sys.exit(__doc__)
src, rep, out = sys.argv[1], sys.argv[2], sys.argv[3]
TW = int(sys.argv[4]) if len(sys.argv) > 4 else 400
COLS = int(sys.argv[5]) if len(sys.argv) > 5 else 4
LOW = 0.005
os.makedirs(out, exist_ok=True)
r = json.load(open(rep)); m = r['motion_per_sec']; W, H = r['size']; TH = int(round(H * TW / W))

ts = [0.5]; run = 0
for i, v in enumerate(m):
    if v < LOW:
        run += 1
        if (i + 1 == len(m) or m[i + 1] >= LOW) and run >= 2: ts.append(i + 0.6)
    else:
        if run >= 6:  # a long gentle stretch: sample its middle too
            ts.append(i - run / 2)
        run = 0; ts.append(i + 0.5)
ts = sorted(set(round(t, 2) for t in ts if t < r['duration'] - 0.1))

def grab(t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf',
                          f'scale={TW}:{TH}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(TH, TW, 3)

frames = [(t, grab(t)) for t in ts]
# drop near-duplicates of the previous kept frame
kept = []
for t, f in frames:
    if kept and np.abs(f.astype(np.int16) - kept[-1][1].astype(np.int16)).mean() < 1.2: continue
    kept.append((t, f))
font = ImageFont.load_default(); per = COLS * 4
for k in range(0, len(kept), per):
    page = kept[k:k + per]; rows = (len(page) + COLS - 1) // COLS
    im = Image.new('RGB', (COLS * TW + (COLS + 1) * 6, rows * (TH + 18) + 6), (60, 60, 60)); dr = ImageDraw.Draw(im)
    for j, (t, f) in enumerate(page):
        x, y = 6 + (j % COLS) * (TW + 6), 6 + (j // COLS) * (TH + 18)
        im.paste(Image.fromarray(f), (x, y)); dr.text((x + 2, y + TH + 3), f't={t:.1f}s', fill=(235, 235, 235), font=font)
    im.save(os.path.join(out, f'adapt_{k // per:02d}.png'))
print(f'{len(ts)} picked, {len(kept)} kept, {(len(kept) + per - 1) // per} sheets')
print(' '.join(f'{t:.1f}' for t, _ in kept))
