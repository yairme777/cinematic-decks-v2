"""Wrap a film module in a bare page for clean renders and checks: window.seek(T) paints frame T. No deck chrome.

Usage: film_page.py FILM.js OUT.html [--fn buildFilm] [--font assets/manrope-latin.woff2] [--logo FILE]
                    [--image NAME=FILE ...] [--meta meta.json]

Open it with ?theme=ID to draw the film in another brand theme (engine/00_brand.js) without rebuilding it.

The page provides what the engine expects from a host (SW, SH, R, spring, setWorld, setHud, w2s), sizes the canvas to the
window at 16:9, loops the film when opened without ?t=, and sets window.__ready once the display font has loaded
(text measured with a fallback font lands in the wrong place). The renderers wait for __ready.

--image NAME=FILE (repeatable) embeds an image for scenes to draw (a PNG, JPEG, WebP or SVG file, such as a UI screenshot
in a window card) as window.__LG[NAME], as build_deck.py does; --meta reads the project's meta.json "images" map
({"NAME": "FILE"}, paths relative to its folder), and an --image replaces the entry of its NAME. Build the page with
the deck's images, or stills and checks of a scene that draws one show it without the image. __ready then also waits
until every embedded image has decoded. NAME is lower-case letters, digits, '_' and '-', starting with a letter;
'logo' is --logo's. Each file's first bytes are read, the logo's too: one that is not a PNG, JPEG, WebP or SVG image
stops the build, whatever its name (a browser would draw nothing for it, without an error).
"""
import base64
import json
import os
import re
import sys

args = sys.argv[1:]
opts = {'--logo': None, '--fn': 'buildFilm', '--font': os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'manrope-latin.woff2'),
        '--meta': None}
images = []                                       # --image NAME=FILE, repeatable
while '--image' in args:
    i = args.index('--image')
    if i + 1 >= len(args):
        sys.exit('--image: expected NAME=FILE')
    images.append(args[i + 1]); del args[i:i + 2]
for k in list(opts):
    if k in args:
        i = args.index(k)
        if i + 1 >= len(args):
            sys.exit('%s: expected a value' % k)
        opts[k] = args[i + 1]; del args[i:i + 2]
if len(args) != 2:
    sys.exit(__doc__)
FILM, OUT = args

# Images as window.__LG[NAME] (an Image each: 'logo' from --logo FILE, the others from meta.json "images" and --image
# NAME=FILE) plus window.__LGP (resolves once every one has decoded; the page holds window.__ready until then). Merges with
# a page that already defines __LG. Inlined in each script: python3 -I does not put scripts/ on sys.path.
LOGO_MIME = {'.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp'}
KIND_MIME = {'png': 'image/png', 'jpeg': 'image/jpeg', 'webp': 'image/webp', 'svg': 'image/svg+xml'}
NOT_IMAGE = '%s: not a PNG, JPEG, WebP or SVG image (read from its first bytes, not its name): %s'


def image_kind(path):
    """'png', 'jpeg', 'webp' or 'svg' from the file's first bytes (an SVG is text whose first element is <svg>), else None.
    A browser decodes the content whatever the name says, and a file that is not an image draws nothing without an error."""
    with open(path, 'rb') as f:
        head = f.read(65536)
    if head.startswith(b'\x89PNG\r\n\x1a\n'):
        return 'png'
    if head.startswith(b'\xff\xd8\xff'):
        return 'jpeg'
    if head[:4] == b'RIFF' and head[8:12] == b'WEBP':
        return 'webp'
    for bom, enc in ((b'\xef\xbb\xbf', 'utf-8'), (b'\xff\xfe', 'utf-16-le'), (b'\xfe\xff', 'utf-16-be'), (b'', 'utf-8')):
        if head.startswith(bom):
            text = head[len(bom):].decode(enc, 'ignore')
            break
    i, prolog = 0, re.compile(r'\s*(<\?.*?\?>|<!--.*?-->|<!DOCTYPE[^\[>]*(\[.*?\])?\s*>)', re.S | re.I)
    while True:                                       # skip <?xml ...?>, comments and a DOCTYPE: the first element must be <svg>
        m = prolog.match(text, i)
        if not m:
            break
        i = m.end()
    return 'svg' if re.compile(r'\s*<(?:[A-Za-z_][\w.-]*:)?svg[\s/>]').match(text, i) else None


def data_uri(path):
    return 'data:%s;base64,%s' % (KIND_MIME[image_kind(path)], base64.b64encode(open(path, 'rb').read()).decode())


def logo_uri(path):
    if not LOGO_MIME.get(os.path.splitext(path)[1].lower()) or not os.path.isfile(path):
        sys.exit('--logo: expected a PNG, SVG, JPEG or WebP file: %s' % path)
    if not image_kind(path):
        sys.exit(NOT_IMAGE % ('--logo', path))
    return data_uri(path)


def scene_images(cli, meta=None):
    """{NAME: data URI}: meta.json "images" (paths relative to its folder), then each --image NAME=FILE (it replaces that NAME)."""
    found, rep = {}, []
    if meta:
        def pairs(ps):                                    # json keeps the last of repeated names: note where that happened
            d = dict(ps)
            if len(d) < len(ps):
                rep.append((d, sorted({k for k, _ in ps if [q for q, _ in ps].count(k) > 1})))
            return d
        try:
            m = json.load(open(meta, encoding='utf-8'), object_pairs_hook=pairs)
        except (OSError, ValueError) as e:
            sys.exit('--meta: cannot read %s (%s)' % (meta, e))
        if not isinstance(m, dict):
            sys.exit('--meta: %s is not a JSON object' % meta)
        m = m.get('images')
        if m is not None and not (isinstance(m, dict) and all(isinstance(v, str) and v for v in m.values())):
            sys.exit('%s: "images" must be an object of "NAME": "FILE" pairs (paths relative to the meta.json folder)' % meta)
        for d, ks in rep:
            if d is m:
                sys.exit('%s: "images" lists %s more than once' % (meta, ', '.join(ks)))
        for k, v in (m or {}).items():
            found[k] = (os.path.join(os.path.dirname(os.path.abspath(meta)), v), '%s "images" entry %s' % (meta, json.dumps(k)))
    seen = set()
    for arg in cli:
        k, eq, v = arg.partition('=')
        if not eq or not v:
            sys.exit('--image: expected NAME=FILE, got %r' % arg)
        if k in seen:
            sys.exit('--image: the name %r is given twice' % k)
        seen.add(k)
        found[k] = (v, '--image ' + arg)
    for k, (v, where) in found.items():
        if not re.fullmatch(r'[a-z][a-z0-9_-]*', k):
            sys.exit("%s: a NAME is lower-case letters, digits, '_' and '-', starting with a letter" % where)
        if k == 'logo':
            sys.exit("%s: the name 'logo' belongs to the logo: embed it with --logo FILE" % where)
        if not os.path.isfile(v):
            sys.exit('%s: no such file: %s' % (where, v))
        if os.path.splitext(v)[1].lower() not in LOGO_MIME:
            sys.exit('%s: expected a PNG, JPEG, WebP or SVG file: %s' % (where, v))
        if not image_kind(v):
            sys.exit(NOT_IMAGE % (where, v))
    return {k: data_uri(v) for k, (v, _) in found.items()}


def lg_script(images):
    d = json.dumps(images)
    return ('<script>(function(){var d=' + d + ';var L=window.__LG=window.__LG||{},ps=[window.__LGP];for(var k in d){var im=new Image();'
            'im.src=d[k];L[k]=im;ps.push(im.decode?im.decode().catch(function(){}):Promise.resolve());}window.__LGP=Promise.all(ps);})();</script>')
LG = {'logo': logo_uri(opts['--logo'])} if opts['--logo'] else {}
IMAGES = scene_images(images, opts['--meta'])
LG.update(IMAGES)
film = open(FILM, encoding='utf-8').read()
ff = opts['--font']
FONT = ("@font-face{font-family:'Manrope';font-weight:200 800;font-style:normal;src:url(data:font/woff2;base64,"
        + base64.b64encode(open(ff, 'rb').read()).decode() + ") format('woff2')}") if os.path.exists(ff) else ''
LOGO_JS = lg_script(LG) if LG else ''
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
if IMAGES:
    print('images (window.__LG):', ', '.join('%s %d KB' % (k, (len(v) * 3 // 4 + 1023) // 1024) for k, v in IMAGES.items()))
