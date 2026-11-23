#!/usr/bin/env python3
"""Colour-blindness check: each frame beside its simulation (Machado et al. 2009, full severity, linear RGB).

  python3 -I cvd.py SRC_DIR OUT_DIR deut|prot FILE [FILE ...]

Writes OUT_DIR/<kind>_<file>: the original and the simulated frame side by side. Look for meanings that only colour
carried (the attack red against the break amber; mint against red): each must survive by shape, motion or label.
"""
import sys, os
if len(sys.argv) < 5:
    sys.exit(__doc__)
import numpy as np
from PIL import Image
# Machado et al. 2009, severity 1.0, applied in linear RGB
M = {'deut': np.array([[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]]),
     'prot': np.array([[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]])}
def lin(a): a=a/255.0; return np.where(a<=0.04045,a/12.92,((a+0.055)/1.055)**2.4)
def srgb(a): a=np.clip(a,0,1); return np.where(a<=0.0031308,a*12.92,1.055*a**(1/2.4)-0.055)*255
src, out, kind = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
for f in sys.argv[4:]:
    im = np.asarray(Image.open(os.path.join(src, f)).convert('RGB')).astype(np.float64)
    sim = srgb(lin(im) @ M[kind].T).astype(np.uint8)
    both = np.concatenate([im.astype(np.uint8), sim], axis=1)
    Image.fromarray(both).resize((both.shape[1]//2, both.shape[0]//2), Image.LANCZOS).save(os.path.join(out, f))
