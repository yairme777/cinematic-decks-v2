#!/usr/bin/env python3
"""Finer palette in CIE Lab: surfaces (dark, tinted), accents (bright, saturated), text (light, neutral).
  python3 -I palfine.py <video|images...> [--fps 0.5]"""
import json, subprocess, sys
import numpy as np
from PIL import Image
if len(sys.argv) < 2:
    sys.exit(__doc__)
args = sys.argv[1:]; fps = 0.5
if '--fps' in args: i = args.index('--fps'); fps = float(args[i+1]); del args[i:i+2]
def frames():
    if len(args) == 1 and args[0].lower().endswith(('.mov', '.mp4')):
        pr = json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',args[0]],capture_output=True,text=True,check=True).stdout)['streams'][0]
        w = 640; h = int(round(pr['height']*w/pr['width']/2)*2)
        raw = subprocess.run(['ffmpeg','-v','error','-i',args[0],'-vf',f'fps={fps},scale={w}:{h}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
        return np.frombuffer(raw,np.uint8).reshape(-1,h,w,3)
    return np.stack([np.asarray(Image.open(p).convert('RGB').resize((640,360),Image.BOX)) for p in args])
F = frames(); px = F.reshape(-1,3).astype(np.float32)
c = px/255; c = np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
X = c@[0.4124,0.3576,0.1805]; Y = c@[0.2126,0.7152,0.0722]; Z = c@[0.0193,0.1192,0.9505]
f = lambda t: np.where(t>0.008856,np.cbrt(t),7.787*t+16/116)
L = 116*f(Y)-16; A = 500*(f(X/0.9505)-f(Y)); B = 200*(f(Y)-f(Z/1.089)); C = np.hypot(A,B); hue = (np.degrees(np.arctan2(B,A))+360)%360
hx = lambda v: '#%02X%02X%02X'%tuple(int(round(x)) for x in v)
print(f'frames {len(F)}  L* quantiles 10/50/75/90/99:', [round(float(np.percentile(L,q)),1) for q in (10,50,75,90,99)])
print('darkest-half median', hx(np.median(px[L<=np.median(L)],0)), ' mean hue/chroma of dark half:',
      round(float(np.median(hue[(L<=np.median(L))&(C>2)])),0), round(float(np.median(C[L<=np.median(L)])),1))
# surfaces: L 9..30
def bands(mask, name, k=8):
    sel = px[mask]; 
    if len(sel) < 50: print(name,'none'); return
    Ls, hs = L[mask], hue[mask]
    print(f'{name}: {100*mask.mean():.2f}% of pixels')
    for lo,hi in [(9,14),(14,20),(20,30),(30,45),(45,60),(60,75),(75,90),(90,101)]:
        m = (Ls>=lo)&(Ls<hi)
        if m.sum() > 0.0003*len(px): print(f'   L {lo:>2}-{hi:<3} {hx(np.median(sel[m],0))} share {100*m.sum()/len(px):.2f}%  hue {np.median(hs[m]):.0f}')
bands((L>=9)&(L<45)&(C<25), 'surfaces/greys (low chroma)')
bands((L>=45)&(C<12), 'text/neutral light')
# accents by hue sector
acc = (C>=22)&(L>=25)
print(f'accents: {100*acc.mean():.2f}% of pixels')
for lo,hi,nm in [(0,20,'pink-red'),(20,45,'red'),(45,75,'orange-amber'),(75,105,'yellow'),(105,150,'green'),(150,200,'mint-teal'),(200,240,'cyan-teal'),(240,275,'blue'),(275,310,'indigo-violet'),(310,360,'magenta-pink')]:
    m = acc&(hue>=lo)&(hue<hi)
    if m.sum() > 0.00005*len(px):
        sel = px[m]; Ls = L[m]; top = sel[Ls>=np.percentile(Ls,70)]
        print(f'   {nm:<14} share {100*m.mean():.3f}%  median {hx(np.median(sel,0))}  bright {hx(np.median(top,0))}  chroma {np.median(C[m]):.0f}')
