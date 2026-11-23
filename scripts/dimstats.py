#!/usr/bin/env python3
"""Why does one picture look dim and another not? Numbers, not opinions.

  python3 -I dimstats.py <video | image...> [--fps 1] [--json out.json]

Per frame, in perceptual lightness (CIE L*, 0 black .. 100 white):
  meanL     average lightness of the whole frame
  black%    pixels with L* < 8 (reads as pure black)
  lit%      pixels with L* > 35 (surfaces you notice)
  bright%   pixels with L* > 70 (text, highlights, light fills)
  color%    pixels with real colour (chroma > 25 and L* > 30)
  chroma    mean chroma of those coloured pixels (how saturated the colour is)
  fill%     lit pixels that sit inside solid areas rather than on thin lines (an 5x5 erosion survives)
A frame of hairlines and small text on black scores high black%, low lit% and low fill%.
"""
import json, subprocess, sys
if len(sys.argv) < 2:
    sys.exit(__doc__)
import numpy as np
from PIL import Image

args = sys.argv[1:]; fps = 1.0; jout = None
if '--fps' in args: i = args.index('--fps'); fps = float(args[i + 1]); del args[i:i + 2]
if '--json' in args: i = args.index('--json'); jout = args[i + 1]; del args[i:i + 2]

def frames():
    if len(args) == 1 and args[0].lower().endswith(('.mp4', '.mov', '.m4v', '.webm', '.mkv')):
        pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                                        '-of', 'json', args[0]], capture_output=True, text=True, check=True).stdout)['streams'][0]
        w = 640; h = int(round(pr['height'] * w / pr['width'] / 2) * 2)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', args[0], '-vf', f'fps={fps},scale={w}:{h}:flags=area', '-f', 'rawvideo',
                              '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
        for k, f in enumerate(a): yield f't={k / fps:.0f}s', f
    else:
        for p in args:
            im = Image.open(p).convert('RGB'); im = im.resize((640, int(640 * im.height / im.width)), Image.BOX)
            yield p.rsplit('/', 1)[-1], np.asarray(im)

def lab(rgb):
    c = rgb.astype(np.float32) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    X = c @ np.array([0.4124, 0.3576, 0.1805]); Y = c @ np.array([0.2126, 0.7152, 0.0722]); Z = c @ np.array([0.0193, 0.1192, 0.9505])
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    fx, fy, fz = f(X / 0.9505), f(Y), f(Z / 1.089)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)

def erode(m, r=2):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1): out &= np.roll(np.roll(m, dy, 0), dx, 1)
    return out

rows = []
for name, f in frames():
    L, A, B = lab(f); C = np.hypot(A, B); lit = L > 35; col = (C > 25) & (L > 30)
    rows.append({'frame': name, 'meanL': round(float(L.mean()), 1), 'black%': round(100 * float((L < 8).mean()), 1),
                 'lit%': round(100 * float(lit.mean()), 1), 'bright%': round(100 * float((L > 70).mean()), 1),
                 'color%': round(100 * float(col.mean()), 2), 'chroma': round(float(C[col].mean()) if col.any() else 0.0, 1),
                 'fill%': round(100 * float(erode(lit).sum()) / max(1, int(lit.sum())), 1)})
keys = ['meanL', 'black%', 'lit%', 'bright%', 'color%', 'chroma', 'fill%']
med = {k: round(float(np.median([r[k] for r in rows])), 2) for k in keys}
p90 = {k: round(float(np.percentile([r[k] for r in rows], 90)), 2) for k in keys}
print(f"{len(rows)} frames   " + '   '.join(f'{k} {med[k]}' for k in keys) + '   (median)')
print('            ' + '   '.join(f'{k} {p90[k]}' for k in keys) + '   (90th percentile)')
if jout: json.dump({'median': med, 'p90': p90, 'frames': rows}, open(jout, 'w'), indent=1)
