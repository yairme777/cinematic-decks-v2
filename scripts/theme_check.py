"""Check every brand theme (engine/00_brand.js) against the house colour rules; exits 1 if any theme fails.

Usage: theme_check.py [THEME_ID ...]     (default: all themes)

Rules (the visual language's, measured):
  - the floor is near-black and never pure black (L* 3..12);
  - text colours (fg, soft, grey, cool, chrome ink) have L* >= 72; lines and rims (brand, secondary, roles) L* >= 38;
  - every colour family the theme defines (the brand's main, and the secondary and third families where it has them)
    is far from every meaning colour (attack, break, manual, works): CIEDE2000 >= 20 with normal vision, and >= 7 under
    full deuteranopia and protanopia (Machado 2009). The CVD floor is the default theme's own (its green against the
    attack red is 7.1 for deuteranopes: shape carries it). Only the brand family may sit near 'works' (pale green is
    what works in the default theme, and it always carries a check); a secondary or third family may not;
  - the meanings stay apart from each other the same way (the attack and the break may be close under CVD: that pair
    is carried by shape, a glow and pulse against a dash or cross, and is reported, not failed);
  - chrome: ink on the page >= 7:1, the chrome accent on the page >= 3:1 (WCAG).
"""
import json
import math
import os
import subprocess
import sys

K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BRAND = os.path.join(K, 'engine', '00_brand.js')
js = ("const src=require('fs').readFileSync(process.argv[1],'utf8');"
      "const ids=Object.keys(new Function(src+';return THEMES;')());const out={};"
      "for(const id of ids){globalThis.__THEME_ID=id;const r=new Function(src+';return {T:THEME,C:THEME_COL,H:THEME_CHROME};')();out[id]=r;}"
      "console.log(JSON.stringify(out));")
r = subprocess.run(['node', '-e', js, BRAND], capture_output=True, text=True)
if r.returncode:
    sys.exit(r.stderr)
ALL = json.loads(r.stdout)
want = sys.argv[1:] or list(ALL)
unknown = [w for w in want if w not in ALL]
if unknown:
    sys.exit('unknown themes: %s (have: %s)' % (unknown, ', '.join(ALL)))


def rgb(h): return [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
def lin(v): return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
def unlin(v): v = min(max(v, 0), 1); return v * 12.92 if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
MCH = {'deut': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
       'prot': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]}


def sim(h, kind):
    if kind == 'normal':
        return rgb(h)
    L = [lin(v) for v in rgb(h)]
    return [unlin(sum(MCH[kind][i][j] * L[j] for j in range(3))) for i in range(3)]


def lab(c):
    R, G, B = (lin(v) for v in c)
    X, Y, Z = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, 0.2126 * R + 0.7152 * G + 0.0722 * B, (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return 116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))


def de00(c1, c2):
    L1, a1, b1 = lab(c1); L2, a2, b2 = lab(c2)
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2); Cm = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G); C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1 = math.degrees(math.atan2(b1, a1p)) % 360; h2 = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2 - h1 if abs(h2 - h1) <= 180 else h2 - h1 - 360 if h2 > h1 else h2 - h1 + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lm, Cmp = (L1 + L2) / 2, (C1p + C2p) / 2
    hm = h1 + h2 if C1p * C2p == 0 else ((h1 + h2) / 2 if abs(h1 - h2) <= 180 else (h1 + h2 + 360) / 2 if h1 + h2 < 360 else (h1 + h2 - 360) / 2)
    T = 1 - 0.17 * math.cos(math.radians(hm - 30)) + 0.24 * math.cos(math.radians(2 * hm)) + 0.32 * math.cos(math.radians(3 * hm + 6)) - 0.20 * math.cos(math.radians(4 * hm - 63))
    SL = 1 + 0.015 * (Lm - 50) ** 2 / math.sqrt(20 + (Lm - 50) ** 2); SC = 1 + 0.045 * Cmp; SH = 1 + 0.015 * Cmp * T
    RT = -2 * math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-((hm - 275) / 25) ** 2)))
    return math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))


def Lstar(h): return lab(rgb(h))[0]
def lum(h): R, G, B = (lin(v) for v in rgb(h)); return 0.2126 * R + 0.7152 * G + 0.0722 * B
def ratio(a, b): x, y = sorted([lum(a), lum(b)]); return (y + 0.05) / (x + 0.05)


fails = 0
for tid in want:
    T, C, H = ALL[tid]['T'], ALL[tid]['C'], ALL[tid]['H']
    bad, notes = [], []
    if C['bg'].upper() == '#000000' or not 3 <= Lstar(C['bg']) <= 12:
        bad.append('floor %s L*=%.1f (want 3..12, never pure black)' % (C['bg'], Lstar(C['bg'])))
    for k in ['fg', 'soft', 'grey', 'cool']:
        if Lstar(C[k]) < 72: bad.append('text %s %s L*=%.1f < 72' % (k, C[k], Lstar(C[k])))
    for k in ['brand', 'brandLine', 'sec', 'secLine', 'ter', 'terLine', 'orange', 'red', 'amber', 'green']:
        if Lstar(C[k]) < 38: bad.append('line %s %s L*=%.1f < 38' % (k, C[k], Lstar(C[k])))
    roles = {'attack': C['orange'], 'break': C['red'], 'manual': C['amber'], 'works': C['green']}
    fams = {'brand': C['brand']}                     # a theme without its own sec or ter resolves them to the brand
    if T.get('sec'): fams['sec'] = C['sec']
    if T.get('ter'): fams['ter'] = C['ter']
    for fn, fc in fams.items():
        for rn, rc in roles.items():
            if rn == 'works' and fn == 'brand': continue     # what works may sit in the brand family, never in another
            for kind, th in [('normal', 20), ('deut', 7), ('prot', 7)]:
                d = de00(sim(fc, kind), sim(rc, kind))
                if d < th: bad.append('%s %s vs %s %s: dE00 %.1f < %d (%s)' % (fn, fc, rn, rc, d, th, kind))
    rn = list(roles)
    for i in range(len(rn)):
        for j in range(i + 1, len(rn)):
            for kind, th in [('normal', 20), ('deut', 7), ('prot', 7)]:
                d = de00(sim(roles[rn[i]], kind), sim(roles[rn[j]], kind))
                if d < th:
                    msg = '%s vs %s: dE00 %.1f < %d (%s)' % (rn[i], rn[j], d, th, kind)
                    (notes if {rn[i], rn[j]} == {'attack', 'break'} and kind != 'normal' else bad).append(msg)
    page, ink, acc = H['root']['--bg'], H['root']['--ink'], H['root']['--acc']
    if ratio(ink, page) < 7: bad.append('chrome ink %s on %s %.1f:1 < 7' % (ink, page, ratio(ink, page)))
    if ratio(acc, page) < 3: bad.append('chrome accent %s on %s %.1f:1 < 3' % (acc, page, ratio(acc, page)))
    fails += bool(bad)
    print('%-15s %s  floor %s  brand %s  sec %s  accent %s' % (tid, 'FAIL' if bad else 'ok  ', C['bg'], C['brand'], C['sec'], acc))
    for m in bad: print('    x', m)
    for m in notes: print('    ~', m, '(carried by shape)')
print('%d of %d themes pass' % (len(want) - fails, len(want)))
sys.exit(1 if fails else 0)
