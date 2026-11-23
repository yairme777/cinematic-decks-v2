"""Wrap a film module in a bare page for clean renders and checks: window.seek(T) paints frame T. No deck chrome.

Usage: film_page.py FILM.js OUT.html [--fn buildFilm] [--font assets/manrope-latin.woff2] [--logo FILE]

Open it with ?theme=ID to draw the film in another brand theme (engine/00_brand.js) without rebuilding it.

The page provides what the engine expects from a host (SW, SH, R, spring, setWorld, setHud, w2s), sizes the canvas to the
window at 16:9, loops the film when opened without ?t=, and sets window.__ready once the display font has loaded
(text measured with a fallback font lands in the wrong place). The renderers wait for __ready.
"""
import base64
import json
import os
import sys

args = sys.argv[1:]
opts = {'--logo': None, '--fn': 'buildFilm', '--font': os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'manrope-latin.woff2')}
for k in list(opts):
    if k in args:
        i = args.index(k); opts[k] = args[i + 1]; del args[i:i + 2]
if len(args) != 2:
    sys.exit(__doc__)
FILM, OUT = args

# --logo FILE: the user's own mark as window.__LG.logo (an Image) plus window.__LGP (resolves once it has decoded).
# Merges with a page that already defines __LG. Inlined in each script: python3 -I does not put scripts/ on sys.path.
LOGO_MIME = {'.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp'}


def logo_script(path):
    mime = LOGO_MIME.get(os.path.splitext(path)[1].lower())
    if not mime or not os.path.isfile(path):
        sys.exit('--logo: expected a PNG, SVG, JPEG or WebP file: %s' % path)
    d = json.dumps({'logo': 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())})
    return ('<script>(function(){var d=' + d + ';var L=window.__LG=window.__LG||{},ps=[window.__LGP];for(var k in d){var im=new Image();'
            'im.src=d[k];L[k]=im;ps.push(im.decode?im.decode().catch(function(){}):Promise.resolve());}window.__LGP=Promise.all(ps);})();</script>')
film = open(FILM, encoding='utf-8').read()
ff = opts['--font']
FONT = ("@font-face{font-family:'Manrope';font-weight:200 800;font-style:normal;src:url(data:font/woff2;base64,"
        + base64.b64encode(open(ff, 'rb').read()).decode() + ") format('woff2')}") if os.path.exists(ff) else ''
LOGO_JS = logo_script(opts['--logo']) if opts['--logo'] else ''
page = """<!doctype html><html><head><meta charset="utf-8"><title>film</title>""" + LOGO_JS + """
<style>""" + FONT + """html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style></head>
<body><canvas id="cv"></canvas><script>
'use strict';
const SW = 1600, SH = 900;
const R = { ctx: null, q: 1, cam: { x: 800, y: 450, z: 1 } };
function spring(t, f, z) { const TAU = Math.PI * 2; if (t <= 0) return 0; if (t >= 12) return 1; const w = TAU * f;
  if (z < 1) { const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
  if (z === 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const r = Math.sqrt(z * z - 1), s1 = -w * (z - r), s2 = -w * (z + r); return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2); }
function camMat(cam) { const z = cam.z; if (!cam.r) return [z, 0, 0, z, SW / 2 - z * cam.x, SH / 2 - z * cam.y];
  const co = Math.cos(cam.r) * z, si = Math.sin(cam.r) * z; return [co, si, -si, co, SW / 2 - (co * cam.x - si * cam.y), SH / 2 - (si * cam.x + co * cam.y)]; }
function setWorld(cam) { const c = R.ctx, q = R.q; R.cam = cam; const m = camMat(cam); c.setTransform(q * m[0], q * m[1], q * m[2], q * m[3], q * m[4], q * m[5]); }
function setHud() { R.ctx.setTransform(R.q, 0, 0, R.q, 0, 0); }
const w2s = (x, y, cam = R.cam) => { const m = camMat(cam); return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
""" + film + """
const cv = document.getElementById('cv');
cv.width = window.innerWidth * (window.devicePixelRatio || 1); cv.height = Math.round(cv.width * SH / SW);
{ const th = new URLSearchParams(location.search).get('theme'); if (th) globalThis.__THEME_ID = th; }
const F = """ + opts['--fn'] + """();
document.body.style.background = F.THEME ? F.THEME.col.bg : '#000';
window.seek = T => { R.ctx = cv.getContext('2d'); R.q = cv.width / SW; F.drawFilm(T); return T; };
window.FILM = F;
let t0 = null; const qs = new URLSearchParams(location.search);
if (!qs.has('t')) { const loop = now => { if (t0 === null) t0 = now; window.seek(((now - t0) / 1000) % (F.END || 60)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
const fontsIn = document.fonts ? Promise.all(['600 40px Manrope', '500 40px Manrope', '300 40px Manrope'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
Promise.all([fontsIn, window.__LGP]).then(() => { if (qs.has('t')) window.seek(+qs.get('t')); window.__ready = true; });
</script></body></html>"""
open(OUT, 'w', encoding='utf-8').write(page)
print('wrote', OUT, len(page), 'bytes; end', 'see FILM.END')
