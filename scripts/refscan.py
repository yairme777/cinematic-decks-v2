#!/usr/bin/env python3
"""Token-frugal scan of a reference screen recording.

  python3 -I refscan.py <video> <outdir> [fps=2] [cut=0.10]

Writes, without me looking at a single raw frame:
  report.json    duration, size, the motion curve, the shots (cut points), the palette (neutrals and accents, with share)
  palette.png    a swatch strip of the palette, labelled with hex and share (one small image)
  sheet_NN.png   contact sheets: three frames per shot (in, peak motion, out), 4 x 4 tiles, timestamped
  shots/         full-resolution stills of each shot's peak frame, for a closer look only where needed
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

if len(sys.argv) < 3:
    sys.exit(__doc__)
src, out = sys.argv[1], sys.argv[2]
FPS = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
CUT = float(sys.argv[4]) if len(sys.argv) > 4 else 0.10
os.makedirs(os.path.join(out, 'shots'), exist_ok=True)

pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                'stream=width,height,r_frame_rate:format=duration', '-of', 'json', src],
                               capture_output=True, text=True, check=True).stdout)
W, H = pr['streams'][0]['width'], pr['streams'][0]['height']
DUR = float(pr['format']['duration'])
n, d = pr['streams'][0]['r_frame_rate'].split('/'); SRC_FPS = float(n) / float(d)

# small frames through a pipe: 480 px wide, FPS per second
SW = 480; SH = int(round(H * SW / W / 2) * 2)
proc = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps={FPS},scale={SW}:{SH}:flags=area',
                       '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True)
F = np.frombuffer(proc.stdout, np.uint8).reshape(-1, SH, SW, 3)
T = np.arange(len(F)) / FPS
print(f'{src}: {W}x{H} {SRC_FPS:.2f}fps {DUR:.1f}s -> {len(F)} frames at {FPS}fps', file=sys.stderr)

# motion: mean absolute difference to the previous frame (0..1)
g = F.astype(np.float32).mean(axis=3) / 255.0
mot = np.concatenate([[0.0], np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))])
# the share of pixels that changed noticeably: tells a cut (most pixels) from motion (some pixels)
chg = np.concatenate([[0.0], (np.abs(np.diff(g, axis=0)) > 0.08).mean(axis=(1, 2))])

# shots: a cut is a frame where most of the picture changed at once
cuts = [0] + [i for i in range(1, len(F)) if chg[i] > CUT * 3 and mot[i] > CUT * 0.5] + [len(F)]
shots = []
for a, b in zip(cuts[:-1], cuts[1:]):
    if b - a < 1: continue
    seg = mot[a + 1:b] if b - a > 1 else np.array([0.0])
    pk = a + 1 + int(np.argmax(seg)) if b - a > 1 else a
    shots.append({'in': round(T[a], 2), 'out': round(T[b - 1], 2), 'peak': round(T[min(pk, b - 1)], 2),
                  'motion': round(float(seg.mean()), 4), 'ia': a, 'ib': b - 1, 'ip': min(pk, b - 1)})

# palette: neutrals by lightness, accents by k-means on saturated pixels (computed, never looked at)
px = F[::2, ::4, ::4].reshape(-1, 3).astype(np.float32)
mx, mn = px.max(1), px.min(1); sat = (mx - mn) / np.maximum(mx, 1); lum = mx / 255.0
neu = px[(sat < 0.15)]; acc = px[(sat >= 0.25) & (lum > 0.18)]
def hexc(c): return '#%02X%02X%02X' % tuple(int(round(v)) for v in c)
neutrals = []
for lo, hi in [(0, 0.06), (0.06, 0.12), (0.12, 0.2), (0.2, 0.35), (0.35, 0.6), (0.6, 0.85), (0.85, 1.01)]:
    m = (neu.max(1) / 255.0 >= lo) & (neu.max(1) / 255.0 < hi)
    if m.sum(): neutrals.append({'hex': hexc(np.median(neu[m], axis=0)), 'share': round(float(m.sum()) / len(px), 4)})
def kmeans(X, k, it=30, seed=1):
    rng = np.random.default_rng(seed); C = X[rng.choice(len(X), k, replace=False)]
    for _ in range(it):
        lab = np.argmin(((X[:, None, :] - C[None]) ** 2).sum(2), 1)
        C = np.array([X[lab == j].mean(0) if (lab == j).any() else C[j] for j in range(k)])
    return C, lab
accents = []
if len(acc) > 50:
    X = acc[np.random.default_rng(0).choice(len(acc), min(len(acc), 60000), replace=False)]
    C, lab = kmeans(X, min(10, len(X) // 10))
    for j in np.argsort(-np.bincount(lab, minlength=len(C))):
        share = float((lab == j).sum()) / len(X) * len(acc) / len(px)
        if share > 0.0005: accents.append({'hex': hexc(C[j]), 'share': round(share, 4)})
bg = hexc(np.median(px[lum <= np.quantile(lum, 0.5)], axis=0))

# palette strip
font = ImageFont.load_default()
sw = Image.new('RGB', (1200, 150), (0, 0, 0)); dr = ImageDraw.Draw(sw)
for row, (name, cols) in enumerate([('neutrals', neutrals), ('accents', accents)]):
    for i, cc in enumerate(cols[:10]):
        x, y = 10 + i * 118, 8 + row * 72
        dr.rectangle([x, y, x + 110, y + 44], fill=cc['hex'], outline=(90, 90, 90))
        dr.text((x, y + 48), f"{cc['hex']} {cc['share']*100:.1f}%", fill=(220, 220, 220), font=font)
sw.save(os.path.join(out, 'palette.png'))

# contact sheets: in / peak / out per shot (dropping near-duplicates), 4 x 4 tiles at 400 px, timestamped
tiles = []
for s in shots:
    picks = [s['ia'], s['ip'], s['ib']]
    if s['ib'] - s['ia'] < 3: picks = [s['ip']]
    last = None
    for i in picks:
        if last is not None and np.abs(g[i] - g[last]).mean() < 0.01: continue
        tiles.append(i); last = i
TW = 400; TH = int(SH * TW / SW)
for k in range(0, len(tiles), 16):
    page = tiles[k:k + 16]; im = Image.new('RGB', (4 * TW + 5 * 6, 4 * (TH + 18) + 6), (40, 40, 40)); dr = ImageDraw.Draw(im)
    for j, i in enumerate(page):
        x, y = 6 + (j % 4) * (TW + 6), 6 + (j // 4) * (TH + 18)
        im.paste(Image.fromarray(F[i]).resize((TW, TH), Image.LANCZOS), (x, y))
        dr.text((x + 2, y + TH + 3), f't={T[i]:.1f}s', fill=(230, 230, 230), font=font)
    im.save(os.path.join(out, f'sheet_{k // 16:02d}.png'))

# a full-resolution still at each shot's peak (written, not viewed unless needed)
for n_, s in enumerate(shots):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{s['peak']:.2f}", '-i', src, '-frames:v', '1',
                    os.path.join(out, 'shots', f"shot{n_:03d}_{s['peak']:.1f}.png")], check=True)

for s in shots: [s.pop(k) for k in ('ia', 'ib', 'ip')]
rep = {'src': os.path.basename(src), 'size': [W, H], 'fps': round(SRC_FPS, 2), 'duration': round(DUR, 2),
       'background': bg, 'neutrals': neutrals, 'accents': accents, 'shots': shots, 'sheets': (len(tiles) + 15) // 16,
       'motion_per_sec': [round(float(mot[i:i + max(1, int(FPS))].mean()), 4) for i in range(0, len(mot), max(1, int(FPS)))]}   # at fps < 1, one value per sample
json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('size', 'fps', 'duration', 'background', 'sheets')}), file=sys.stderr)
print(f"shots: {len(shots)}  accents: {[a['hex'] for a in accents]}", file=sys.stderr)
