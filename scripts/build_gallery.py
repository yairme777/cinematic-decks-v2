"""Build the animation library's gallery: one self-contained HTML page with a live preview card per module, a theme
switcher (every brand theme in engine/00_brand.js) and a copy-ready snippet per module.

Usage: build_gallery.py [--out library/gallery.html] [--lib library] [--engine engine] [--logo FILE]

--logo FILE embeds your own mark (a PNG, SVG, JPEG or WebP file) as window.__LG.logo, which LIB.welcome draws in its
preview. As in build_deck.py, the build reads the file's first bytes and stops on one that is not a PNG, JPEG, WebP or
SVG image, whatever its name (a browser would draw nothing for it, without an error).

Each card shows the module's last hold; hover (or tap) plays it from the start, looped. The theme menu redraws every
card in that theme. Category buttons filter the grid. Open the page in a browser: nothing else is needed.
"""
import argparse
import base64
import glob
import html
import json
import os
import re
import subprocess
import sys

K = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ap = argparse.ArgumentParser()
ap.add_argument('--out', default=os.path.join(K, 'library', 'gallery.html'))
ap.add_argument('--lib', default=os.path.join(K, 'library'))
ap.add_argument('--engine', default=os.path.join(K, 'engine'))
ap.add_argument('--logo', default=None)
a = ap.parse_args()

# --logo FILE: the user's own mark as window.__LG.logo (an Image) plus window.__LGP (resolves once it has decoded).
# Merges with a page that already defines __LG. Inlined in each script: python3 -I does not put scripts/ on sys.path.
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


def logo_script(path):
    if not LOGO_MIME.get(os.path.splitext(path)[1].lower()) or not os.path.isfile(path):
        sys.exit('--logo: expected a PNG, SVG, JPEG or WebP file: %s' % path)
    kind = image_kind(path)
    if not kind:
        sys.exit(NOT_IMAGE % ('--logo', path))
    # the MIME type from the content, as build_deck.py does (an SVG named .png still draws)
    d = json.dumps({'logo': 'data:%s;base64,%s' % (KIND_MIME[kind], base64.b64encode(open(path, 'rb').read()).decode())})
    return ('<script>(function(){var d=' + d + ';var L=window.__LG=window.__LG||{},ps=[window.__LGP];for(var k in d){var im=new Image();'
            'im.src=d[k];L[k]=im;ps.push(im.decode?im.decode().catch(function(){}):Promise.resolve());}window.__LGP=Promise.all(ps);})();</script>')

r = subprocess.run(['node', os.path.join(K, 'scripts', 'lib_info.cjs'), a.lib, a.engine], capture_output=True, text=True)
if r.returncode:
    sys.exit('the library failed to load:\n' + r.stderr[-1500:])
CAT = json.loads(r.stdout)
broken = {k: v['error'] for k, v in CAT['modules'].items() if v.get('error')}
if broken:
    print('warning: left out of the gallery (they fail to build): %s' % broken)
mods = {k: v for k, v in CAT['modules'].items() if not v.get('error')}

files = sorted(glob.glob(os.path.join(a.engine, '*.js')) + glob.glob(os.path.join(a.lib, '*.js')), key=os.path.basename)
lib_src = 'function buildLib() {\n\'use strict\';\n' + '\n'.join(open(f, encoding='utf-8').read() for f in files) + \
          '\nreturn { LIB, LIB_INFO, makeFilm, THEME };\n}\n'
font = os.path.join(K, 'assets', 'manrope-latin.woff2')
FONT = ("@font-face{font-family:'Manrope';font-weight:200 800;src:url(data:font/woff2;base64,"
        + base64.b64encode(open(font, 'rb').read()).decode() + ") format('woff2')}") if os.path.exists(font) else ''
ORDER = ['opener', 'problem', 'switch', 'platform', 'proof', 'closer']
# the cards run in a typical story order: open, why now, the customer's world, the analyst's pain, the data, the cost, the
# part switch, the platform, the proof, the close. Modules not listed follow, by category.
STORY = ['welcome', 'open', 'threat', 'path', 'estate', 'islands', 'wall', 'machine', 'board', 'aliases', 'prism', 'spectrum', 'plan', 'mirror', 'fog', 'haze', 'layers', 'cap', 'ripple', 'plugs', 'tree', 'calendar', 'orbits', 'threads', 'tangle', 'onboard', 'dossier', 'gather', 'act', 'tower', 'soc', 'river', 'hive', 'garden', 'factory', 'membrane', 'results', 'number', 'wip']
cats = sorted({m.get('category', 'other') for m in mods.values()}, key=lambda c: ORDER.index(c) if c in ORDER else 99)

page = """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Cinematic deck · animation library</title>""" + (logo_script(a.logo) if a.logo else '') + """
<style>""" + FONT + """
:root{--bg:#0F1410;--card:#161B17;--line:#343A35;--ink:#F1F5FB;--ink2:#C8CBC9;--acc:#40A557}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 14px/1.45 "Inter var",Inter,-apple-system,"Helvetica Neue",Arial,sans-serif}
header{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:18px 28px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
h1{font:500 22px Manrope,sans-serif;margin:0 18px 0 0}
select,button{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 12px;font:inherit;cursor:pointer}
button.on{border-color:var(--acc);color:var(--acc)}
#themeUse{color:var(--ink2)}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(520px,1fr));gap:22px;padding:24px 28px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.card canvas{display:block;width:100%;aspect-ratio:16/9;background:#000;cursor:pointer}
.meta{padding:14px 16px 16px}.meta h2{font:500 18px Manrope,sans-serif;margin:0 0 2px}
.chip{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:1px 9px;margin-right:6px;color:var(--ink2);font-size:12px}
.proves{margin:8px 0 4px}.best{color:var(--ink2);margin:0 0 8px}
details{color:var(--ink2)}summary{cursor:pointer;color:var(--ink)}dl{margin:6px 0 0;display:grid;grid-template-columns:max-content 1fr;gap:3px 12px}dt{color:var(--ink)}dd{margin:0}
pre{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:10px 0 0;white-space:pre-wrap;color:var(--ink);font:12px "SF Mono",Menlo,monospace;position:relative}
pre button{position:absolute;right:6px;top:6px;padding:2px 8px;font-size:12px}
</style></head><body>
<header><h1>Animation library</h1>
<label>Theme <select id="theme"></select></label><span id="themeUse"></span>
<span id="cats"></span></header>
<main id="grid"></main>
<script>
'use strict';
const SW = 1600, SH = 900;
const R = { ctx: null, q: 1, cam: { x: 800, y: 450, z: 1 } };
function spring(t, f, z) { const TAU = Math.PI * 2; if (t <= 0) return 0; if (t >= 12) return 1; const w = TAU * f;
  if (z < 1) { const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
  if (z === 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const r = Math.sqrt(z * z - 1), s1 = -w * (z - r), s2 = -w * (z + r); return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2); }
function camMat(cam) { const z = cam.z; return [z, 0, 0, z, SW / 2 - z * cam.x, SH / 2 - z * cam.y]; }
function setWorld(cam) { const c = R.ctx, q = R.q; R.cam = cam; const m = camMat(cam); c.setTransform(q * m[0], q * m[1], q * m[2], q * m[3], q * m[4], q * m[5]); }
function setHud() { R.ctx.setTransform(R.q, 0, 0, R.q, 0, 0); }
const w2s = (x, y, cam = R.cam) => { const m = camMat(cam); return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
""" + lib_src + """
const STORY = """ + json.dumps(STORY) + """;
const MODS = """ + json.dumps(mods, ensure_ascii=False) + """, THEMES = """ + json.dumps(CAT['themes'], ensure_ascii=False) + """, CATS = """ + json.dumps(cats) + """;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const cards = {}; let theme = new URLSearchParams(location.search).get('theme') || 'emerald', cat = 'all', playing = null; if (!THEMES[theme]) theme = 'emerald';
function snippet(id) { const m = MODS[id], o = m.demo ? JSON.stringify(m.demo) : '';
  return 'LIB.' + id + '(' + o + ')'; }
function build() {
  const grid = document.getElementById('grid'); grid.innerHTML = '';
  const rank = id => { const i = STORY.indexOf(id); return i >= 0 ? i : 100 + CATS.indexOf(MODS[id].category); };
  for (const [id, m] of Object.entries(MODS).sort((x, y) => rank(x[0]) - rank(y[0]))) {
    const el = document.createElement('section'); el.className = 'card'; el.dataset.cat = m.category || 'other';
    const opts = Object.entries(m.opts || {}).map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('');
    el.innerHTML = '<canvas width="1600" height="900"></canvas><div class="meta"><h2>' + esc(m.name || id) + '</h2>' +
      '<span class="chip">' + esc(m.category || 'other') + '</span><span class="chip">' + m.L + ' s</span><span class="chip">' + m.holds + (m.holds === 1 ? ' hold' : ' holds') + '</span><span class="chip">LIB.' + esc(id) + '</span>' +
      '<p class="proves">' + esc(m.proves || '') + '</p><p class="best">Best for: ' + esc(m.best || '') + '</p>' +
      (opts ? '<details><summary>Options</summary><dl>' + opts + '</dl></details>' : '') +
      '<pre>' + esc(snippet(id)) + '<button>Copy</button></pre></div>';
    el.querySelector('pre button').onclick = e => { navigator.clipboard && navigator.clipboard.writeText(snippet(id)); e.target.textContent = 'Copied'; setTimeout(() => e.target.textContent = 'Copy', 1200); };
    const cv = el.querySelector('canvas');
    cv.onmouseenter = () => play(id); cv.onmouseleave = () => stop(id); cv.onclick = () => (playing && playing.id === id ? stop(id) : play(id));
    grid.appendChild(el); cards[id] = { el, cv, film: null };
  }
}
function filmsFor(th) {
  globalThis.__THEME_ID = th; const L = buildLib();
  for (const id of Object.keys(MODS)) { const m = MODS[id]; cards[id].film = L.makeFilm([L.LIB[id](m.demo || {})]); }
  const F0 = cards[Object.keys(MODS)[0]].film; if (F0) { const C = F0.THEME.chrome.root; for (const k of ['--bg', '--acc']) document.documentElement.style.setProperty(k, C[k]);
    document.documentElement.style.setProperty('--card', F0.THEME.chrome.css['--c-board2']); document.documentElement.style.setProperty('--line', F0.THEME.chrome.css['--c-char2']); }
  document.getElementById('themeUse').textContent = THEMES[th].use;
}
function paint(id, T) { const k = cards[id]; R.ctx = k.cv.getContext('2d'); R.q = k.cv.width / SW; k.film.drawFilm(T); }
function still(id) { const k = cards[id]; paint(id, k.film.END); }
function play(id) { stop(); const t0 = performance.now(); playing = { id, raf: 0 };
  const loop = now => { if (!playing || playing.id !== id) return; paint(id, ((now - t0) / 1000) % (cards[id].film.END + 1.5)); playing.raf = requestAnimationFrame(loop); };
  playing.raf = requestAnimationFrame(loop); }
function stop(id) { if (!playing || (id && playing.id !== id)) return; cancelAnimationFrame(playing.raf); const p = playing.id; playing = null; still(p); }
function setTheme(th) { theme = th; stop(); filmsFor(th); for (const id of Object.keys(MODS)) still(id); }
function setCat(cname) { cat = cname; for (const b of document.querySelectorAll('#cats button')) b.classList.toggle('on', b.dataset.c === cname);
  for (const id of Object.keys(MODS)) cards[id].el.style.display = cname === 'all' || cards[id].el.dataset.cat === cname ? '' : 'none'; }
const sel = document.getElementById('theme');
for (const [k, v] of Object.entries(THEMES)) { const o = document.createElement('option'); o.value = k; o.textContent = v.name; sel.appendChild(o); }
sel.value = theme; sel.onchange = () => setTheme(sel.value);
document.getElementById('cats').innerHTML = ['all', ...CATS].map(cn => '<button data-c="' + cn + '">' + cn + '</button>').join(' ');
for (const b of document.querySelectorAll('#cats button')) b.onclick = () => setCat(b.dataset.c);
build(); setCat('all');
const fontsIn = document.fonts ? Promise.all(['600 40px Manrope', '500 40px Manrope', '300 40px Manrope'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
Promise.all([fontsIn, window.__LGP]).then(() => { setTheme(theme); window.__ready = true; });
window.seek = T => T;
</script></body></html>"""
open(a.out, 'w', encoding='utf-8').write(page)
print('wrote', a.out, len(page), 'bytes;', len(mods), 'modules,', len(CAT['themes']), 'themes')
