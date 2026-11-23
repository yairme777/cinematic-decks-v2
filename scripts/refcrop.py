#!/usr/bin/env python3
"""Full-resolution crops of exact moments, tiled with labels: a close look at only what matters.

  python3 -I refcrop.py <video> <out.png> <t:x0,y0,x1,y1[:label]>... [--cell 760x520] [--cols 2]

Boxes are fractions of the frame (0..1). Each crop is fitted into a cell without upscaling past 1.6x.
"""
import subprocess, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

if len(sys.argv) < 3:
    sys.exit(__doc__)
a = sys.argv[1:]; cw, ch, cols = 760, 520, 2
if '--cell' in a: i = a.index('--cell'); cw, ch = map(int, a[i + 1].split('x')); del a[i:i + 2]
if '--cols' in a: i = a.index('--cols'); cols = int(a[i + 1]); del a[i:i + 2]
src, out, specs = a[0], a[1], a[2:]
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                                '-of', 'json', src], capture_output=True, text=True, check=True).stdout)['streams'][0]
W, H = pr['width'], pr['height']
rows = (len(specs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cw + (cols + 1) * 6, rows * (ch + 18) + 6), (60, 60, 60)); dr = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
for j, s in enumerate(specs):
    parts = s.split(':'); t = float(parts[0]); x0, y0, x1, y1 = map(float, parts[1].split(','))
    label = parts[2] if len(parts) > 2 else ''
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-f', 'rawvideo',
                          '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    f = Image.fromarray(np.frombuffer(raw, np.uint8).reshape(H, W, 3))
    c = f.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    k = min(cw / c.width, ch / c.height, 1.6); c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS)
    x, y = 6 + (j % cols) * (cw + 6), 6 + (j // cols) * (ch + 18)
    sheet.paste(c, (x + (cw - c.width) // 2, y + (ch - c.height) // 2))
    dr.text((x + 2, y + ch + 3), f't={t:.1f}s {label}', fill=(235, 235, 235), font=font)
sheet.save(out)
print(out, sheet.size)
