"""Build a presenter deck: the deck harness's shell and engine, its own slides removed, one item per film scene.

Usage:
  build_deck.py [--harness <harness.html>] --film build/film.js --meta meta.json --out Deck.html
                [--fn buildFilm]
  (--harness defaults to the copy bundled with the skill: ../harness/deck-harness.html) [--font assets/manrope-latin.woff2]
  [--logo FILE]  (optional: your own mark, a PNG, SVG, JPEG or WebP file, embedded as window.__LG.logo for LIB.welcome
               and any scene that draws it; the deck reports ready once it has decoded. No logo by default)

Every item is a window on one continuous film timeline (read from the film itself, in Node): it starts at its scene's
start and pauses at each of its holds. meta.json:

  {
    "title": "<the HTML page title>",
    "deckTitle": "<the deck's own title>",
    "build": "<a build id, e.g. story-v1.2>",
    "footer": "<footer prefix: each item's footer is '<footer> · <sec>'>",
    "device": "<a short label for the beats' device field>",
    "theme": "<optional: the brand theme the film must have been built in (cat_film.py --theme); checked>",
    "scenes": {
      "<scene id>": {
        "sec": "<section in the rail>", "title": "<the item's caption>",
        "beats": [["<beat name>", ["<on-screen strings>"]], ...],    // one per hold
        "note": "<one-line summary>",
        "notes": ["<one presenter paragraph per hold>", ...]          // one per hold
      }, ...
    }
  }

The build asserts the contract: one meta entry per scene, as many beats and notes as holds, and each item's last hold
equal to the next item's start (so the frames at every seam are identical and the deck's crossfade is invisible).
It patches only the built copy, never the harness: the film's seam kind ('dot'), the film's brand theme for the chrome
(CSS tokens and the engine's frozen PAL, read from the film), no capitals and no heavy weights in the chrome, the display font embedded and
awaited before the deck reports ready.
"""
import argparse
import base64
import html
import json
import os
import re
import subprocess
import sys

ap = argparse.ArgumentParser()
ap.add_argument('--harness', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'harness', 'deck-harness.html'))
ap.add_argument('--film', required=True)
ap.add_argument('--meta', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--fn', default='buildFilm')
ap.add_argument('--logo', default=None, help='embed your own mark (PNG, SVG, JPEG or WebP) as window.__LG.logo; none by default')
ap.add_argument('--font', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'manrope-latin.woff2'))
a = ap.parse_args()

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

if not os.path.isfile(a.harness):
    sys.exit('harness not found: %s (the bundled harness is harness/deck-harness.html)' % a.harness)
src = open(a.harness, encoding='utf-8').read()
film = open(a.film, encoding='utf-8').read()
META = json.load(open(a.meta, encoding='utf-8'))


def sub(text, old, new, what):
    n = text.count(old)
    if n != 1:
        sys.exit('harness patch "%s": expected the anchor once, found it %d times. Has the harness changed? Anchor: %r' % (what, n, old[:90]))
    return text.replace(old, new)


# the film's own timeline: scene ids, start times and holds (evaluated in Node, so film top levels must be DOM-free)
probe = ("const src=require('fs').readFileSync(process.argv[1],'utf8');"
         "const F=new Function('SW','SH','R','spring','setWorld','setHud','document',src+';return " + a.fn + "();')(1600,900,{},()=>1,()=>{},()=>{},{});"
         "console.log(JSON.stringify({tl:F.TIMELINE,theme:F.THEME||null}));")
r = subprocess.run(['node', '-e', probe, a.film], capture_output=True, text=True)
if r.returncode:
    sys.exit('the film failed to evaluate in Node (a DOM call at a top level? a duplicate identifier?):\n' + r.stderr[-2000:])
PROBE = json.loads(r.stdout)
TL, THEME = PROBE['tl'], PROBE['theme']
if THEME is None:
    sys.exit('the film carries no theme: rebuild it with the current engine (scripts/cat_film.py)')
if META.get('theme') and META['theme'] != THEME['id']:
    # an id the engine does not have: say so and list the ones it has (read as cat_film.py reads them for --theme)
    BRAND = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', '00_brand.js')
    IDS = re.findall(r"\n  '?([a-z0-9-]+)'?: \{ name:", open(BRAND, encoding='utf-8').read()) if os.path.isfile(BRAND) else []
    if IDS and META['theme'] not in IDS:
        sys.exit('meta.json asks for an unknown theme %r; themes: %s (engine/00_brand.js). Set "theme" in meta.json to one of '
                 'them: the film was built in %r (rebuild it with cat_film.py --theme ID for another)' % (META['theme'], ', '.join(IDS), THEME['id']))
    sys.exit('meta.json asks for theme %r but the film was built in %r: rebuild it with cat_film.py --theme %s'
             % (META['theme'], THEME['id'], META['theme']))

ACTS = []
# the collapsed rail prints the current item's id in a narrow column: longer ids overflow it
long_ids = [s['id'] for s in TL if len(s['id']) > 8]
if long_ids:
    sys.exit('item ids longer than 8 characters overflow the rail: %s (rename them in splitScene/the scene and meta.json)' % long_ids)
dups = sorted({s['id'] for s in TL if [t['id'] for t in TL].count(s['id']) > 1})
if dups:
    sys.exit('duplicate item ids: %s' % dups)
missing = [s['id'] for s in TL if s['id'] not in META['scenes']]
if missing:
    sys.exit('meta.json has no entry for scenes: %s' % missing)
for s in TL:
    m = META['scenes'][s['id']]
    if not (len(m['beats']) == len(s['marks']) == len(m['notes'])):
        sys.exit('scene %s: %d holds, but %d beats and %d notes in meta.json' % (s['id'], len(s['marks']), len(m['beats']), len(m['notes'])))
    ACTS.append(dict(id=s['id'], t0=s['t0'], marks=s['marks'], **m))
for x, y in zip(ACTS, ACTS[1:]):
    if abs(x['marks'][-1] - y['t0']) > 1e-6:
        sys.exit('item %s ends at %.3f but %s starts at %.3f: a scene\'s last hold must be its length' % (x['id'], x['marks'][-1], y['id'], y['t0']))

defs = [dict(id=x['id'], t0=x['t0'], marks=x['marks'], sec=x['sec'], title=x['title'], smear=False,
             footer=(META.get('footer', '') + ' · ' + x['sec']).strip(' ·'),
             beats=[dict(name=n, device=META.get('device', 'film'), labels=l) for n, l in x['beats']]) for x in ACTS]
module = (film + "\n{\nconst FILM = " + a.fn + "();\nconst DEFS = " + json.dumps(defs, ensure_ascii=False) + ";\n"
          "DEFS.forEach(d => SLIDES.push({\n"
          "  id: d.id, title: d.title, footer: d.footer, shots: [], beats: d.beats, marks: d.marks.map(m => +(m - d.t0).toFixed(3)),\n"
          "  cam: t => FILM.harnessCam(d.t0 + t), draw: (tq, t) => FILM.drawFilm(d.t0 + t), hud() {},\n"
          "  smear: false, noGrain: true, noVignette: true, breath: () => 0, film: d.t0,\n"
          "}));\n}\n\n")

# the harness: a first script (flow metadata) and the engine script; its own slides sit between two header comments
scripts = list(re.finditer(r'<script>(.*?)</script>', src, re.S))
if len(scripts) != 2:
    sys.exit('expected the harness to have exactly 2 inline scripts, found %d' % len(scripts))
lines = scripts[1].group(1).split('\n')
if not lines[3].startswith('window.__WALLS = {'):
    sys.exit('the engine script no longer starts with window.__WALLS on its 4th line')
lines[3] = 'window.__WALLS = {};'
try:
    start = next(i for i, l in enumerate(lines) if l.startswith('   H01 · Cold open')) - 1
    deck = next(i for i, l in enumerate(lines) if l.startswith('   Deck: stage fit, the presenter-paced beat engine')) - 1
except StopIteration:
    sys.exit('could not find the slide range markers (H01 · Cold open / Deck: stage fit) in the harness engine')
engine = '\n'.join(lines[:start] + module.split('\n') + lines[deck:])
# film items cross with a plain crossfade: the frames on both sides are identical, so it reads as a cut
engine = sub(engine, "  if (sa === 'C' && sb === 'C') return 'sweep';",
             "  if (sa === 'C' && sb === 'C') return 'sweep';\n  if (sa === 'D' && sb === 'D') return 'dot';           // the film: consecutive items share the held frame", 'seam kind')
engine = sub(engine, "  } else if (kind === 'glitch') {",
             "  } else if (kind === 'dot') {                                          // the film: crossfade\n"
             "    c.fillStyle = '#000'; c.fillRect(0, 0, SW, SH); seamBlit(O, 1, 1, 0, 0); seamBlit(I, 1, 1, 0, 0, e);\n"
             "  } else if (kind === 'glitch') {", 'seam paint')

flow = {'order': [x['id'] for x in ACTS], 'plan': {}, 'planEnd': 0,
        'meta': {x['id']: {'sec': x['sec'], 'kind': 'hero', 'style': 'D', 'title': x['title']} for x in ACTS}}
flow_js = ('window.__FLOW=' + json.dumps(flow, ensure_ascii=False) + ';window.__BOARDS={};window.__SHOTS={};window.__SHOTDIM={};'
           'window.__BUILD=' + json.dumps(META.get('build', 'film')) + ';window.__DECKTITLE=' + json.dumps(META.get('deckTitle', '')) + ';')
notes = '\n'.join('<section class="slide" data-id="%s" data-t="%s" data-note="%s">%s</section>' % (
    x['id'], html.escape(x['title']), html.escape(x['note']), ''.join('<p data-b="%d">%s</p>' % (k, html.escape(b)) for k, b in enumerate(x['notes'])))
    for x in ACTS)

out = src[:scripts[0].start()] + '<script>' + flow_js + '</script>\n<script>' + engine + '</script>' + src[scripts[1].end():]
out = re.sub(r'<title>.*?</title>', lambda m: '<title>' + html.escape(META.get('title', 'Deck')) + '</title>', out, count=1)
first = out.index('<section class="slide"')
last = out.rindex('</section>', 0, out.index('<div id="pages"')) + len('</section>')
out = out[:first] + notes + out[last:]

# the chrome in the film's brand theme (engine/00_brand.js): a near-black page, graphite surfaces, cool ink; the theme's
# chrome accent, and the attack red and pale green (what works) as the meaning accents
CH = THEME['chrome']
css = lambda d: ';'.join('%s:%s' % kv for kv in d.items())
CHROME = ('<style>[data-theme="dark"]{' + css(CH['css']) + '}:root,[data-theme="dark"]{' + css(CH['root']) + '}</style>')
# the engine's own HUD palette (chapter strip, caption plate, beat dots) is a frozen object: patch its values
P_ = CH['pal']
for a_, b_ in [("ground:'#0A0E13', panel:'#0F161E', rule:'#22303D', text:'#E8EEF4', text2:'#9FB0C0'",
                "ground:'%(ground)s', panel:'%(panel)s', rule:'%(rule)s', text:'%(text)s', text2:'%(text2)s'" % P_),
               ("data:'#46C8F0'", "data:'%(data)s'" % P_), ("ok:'#46D58E'", "ok:'%(ok)s'" % P_), ("deny:'#FF5A66'", "deny:'%(deny)s'" % P_),
               ("panel2:'#151F2B', rule2:'#35495C'", "panel2:'%(panel2)s', rule2:'%(rule2)s'" % P_)]:
    out = sub(out, a_, b_, 'HUD palette')
if os.path.exists(a.font):
    face = ("@font-face{font-family:'Manrope';font-weight:200 800;font-style:normal;src:url(data:font/woff2;base64,"
            + base64.b64encode(open(a.font, 'rb').read()).decode() + ") format('woff2')}")
    CHROME = CHROME.replace('<style>', '<style>' + face, 1)
else:
    print('warning: font not found, the deck will fall back to system fonts:', a.font)
# ready only once the display font is in (text measured with a fallback font lands in the wrong place)
out = sub(out, "  window.__ready = true;\n  requestAnimationFrame(frame);",
          "  requestAnimationFrame(frame);\n  Promise.all([window.__LGP, (document.fonts ? Promise.all(['600 40px Manrope', '300 40px Manrope', '500 20px Manrope'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve())]).then(() => { D.dirty = true; window.__ready = true; });",
          'ready hook')
# no capitals in the chrome; the footer in the label face; captions at a regular weight, not the 800 condensed display face
for a_, b_ in [("tw(sec.toUpperCase(), 'l', 16, 0.1)", "tw(sec, 'l', 16, 0.01)"),
               ("text(L.sec.toUpperCase(), M + 26, B + 20.5, { kind: 'l', size: L.stripSz, col: PAL.text2, track: 0.1,", "text(L.sec, M + 26, B + 20.5, { kind: 'l', size: L.stripSz, col: PAL.text2, track: 0.01,"),
               ("if (L.foot) text(L.foot, M + 15, SH - B - 14, { kind: 'm',", "if (L.foot) text(L.foot, M + 15, SH - B - 14, { kind: 'l',"),
               ("tw(foot, 'm', L.fs)", "tw(foot, 'l', L.fs)"),
               ("fitSize(foot || ' ', 'm', 900, 15)", "fitSize(foot || ' ', 'l', 900, 15)"),
               ("const fnt = (kind, size) => (kind === 'd' ? `800 ${size}px ${DISP}` : kind === 'l' ? `700 ${size}px ${LAB}` :",
                "const fnt = (kind, size) => (kind === 'd' ? `500 ${size}px \"Manrope\", ${DISP}` : kind === 'l' ? `500 ${size}px \"Inter var\", Inter, ${LAB}` :")]:
    out = sub(out, a_, b_, 'chrome type')
if a.logo:
    # right after the head's <meta charset> (it must stay within the first 1024 bytes), else right after <head>
    h = out.index('<head>') + len('<head>')
    m = re.compile(r'<meta\b[^>]*\bcharset\s*=[^>]*>', re.I).search(out, h, max(h, out.find('</head>', h)))
    h = m.end() if m else h
    out = out[:h] + '\n' + logo_script(a.logo) + out[h:]
k = out.index('</style>') + len('</style>')
out = out[:k] + CHROME + out[k:]
open(a.out, 'w', encoding='utf-8').write(out)
print('wrote', a.out, len(out), 'bytes; theme', THEME['id'] + ';', len(ACTS), 'items,', sum(len(x['marks']) for x in ACTS), 'beats; film', round(TL[-1]['marks'][-1], 1), 's')
