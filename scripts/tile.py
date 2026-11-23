#!/usr/bin/env python3
"""Tile images into one labelled sheet (key-frame sheets, storyboards, before/after).

  python3 -I tile.py OUT.png COLS TILE_WIDTH IMG [IMG ...]

TILE_WIDTH is the width of each tile in px; every tile is labelled with its file name. A JPG output keeps big sheets small.
"""
import sys, os
if len(sys.argv) < 5:
    sys.exit(__doc__)
from PIL import Image, ImageDraw, ImageFont
out, cols, W = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = sys.argv[4:]
first = Image.open(ims[0]); H = int(first.height * W / first.width); rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * W + (cols + 1) * 4, rows * (H + 14) + 4), (70, 70, 70)); d = ImageDraw.Draw(sh); f = ImageFont.load_default()
for i, p in enumerate(ims):
    x, y = 4 + (i % cols) * (W + 4), 4 + (i // cols) * (H + 14)
    sh.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (x, y)); d.text((x + 2, y + H + 1), os.path.basename(p), fill=(235, 235, 235), font=f)
sh.save(out); print(out, sh.size)
