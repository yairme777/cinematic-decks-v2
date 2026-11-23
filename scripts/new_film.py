"""Scaffold a film project from the animation library: src/99_main.js and a meta.json whose beats and notes already
match every module's holds, so build_deck.py's contract passes on the first build.

Usage: new_film.py --out PROJECT_DIR --pick welcome,estate,act,hive [--theme ember] [--title "Deck title"]
                   [--parts "The problem,The answer"] [--presenter "Name|Role"]

  --pick   library modules in story order (see library/gallery.html or references/library.md). 'act' (the gallery part
           switch) may appear once per part change; every other device once. The scene after an act enters it with a
           push (modules with their own entry, LIB_INFO entry: 'own', keep theirs).
  --parts  the part names the act switches show (default: The problem, The answer, The proof, ...); one more than acts.
  --presenter  the welcome's presenter line, name and role split by '|' (used when 'welcome' is picked; the deck
           title becomes its headline)
  --theme  a brand theme (engine/00_brand.js); default emerald. Recorded in meta.json and checked by build_deck.py.
  --strict fail (instead of warn) when the sequence is too boxy or too uniform.
Variety (library/forms.json, measured by scripts/lib_forms.py): warns when 3+ boxy modules (boxy >= 0.55) run in a row
or when the film uses fewer than 2 looks (3 for 6+ scenes), and names the organic twins to swap in.
Customer work lives outside the skill folder: PROJECT_DIR should be e.g. ~/decks/<customer>/<film>.
Never overwrites an existing src/99_main.js or meta.json.
"""
import argparse
import json
import os
import subprocess
import sys

K = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--pick', required=True)
ap.add_argument('--theme', default='emerald')
ap.add_argument('--title', default='New film')
ap.add_argument('--parts', default='')
ap.add_argument('--presenter', default='')
ap.add_argument('--strict', action='store_true')
a = ap.parse_args()

r = subprocess.run(['node', os.path.join(K, 'scripts', 'lib_info.cjs')], capture_output=True, text=True)
if r.returncode:
    sys.exit('the library failed to load:\n' + r.stderr[-1500:])
CAT = json.loads(r.stdout)
MOD, THEMES = CAT['modules'], CAT['themes']
if a.theme not in THEMES:
    sys.exit('unknown theme %r; themes: %s' % (a.theme, ', '.join(THEMES)))
pick = [p.strip() for p in a.pick.split(',') if p.strip()]
bad = [p for p in pick if p not in MOD]
if bad:
    sys.exit('not in the library: %s; modules: %s' % (bad, ', '.join(sorted(MOD))))
broken = [p for p in pick if MOD[p].get('error')]
if broken:
    sys.exit('these modules fail to build: %s' % {p: MOD[p]['error'] for p in broken})
dups = sorted({p for p in pick if p != 'act' and pick.count(p) > 1})
if dups:
    sys.exit('one device per film: %s picked more than once' % dups)
if os.path.normpath(os.path.abspath(a.out)).startswith(K + os.sep):
    print('warning: the project is inside the skill folder; customer work belongs outside it')

# variety: boxy runs and looks (warn, or fail with --strict)
FORMS_F = os.path.join(K, 'library', 'forms.json')
FORMS = json.load(open(FORMS_F)) if os.path.exists(FORMS_F) else {}
TWIN = {}
for mid, info in MOD.items():
    if info.get('twin'): TWIN.setdefault(info['twin'], []).append(mid)
boxy = [FORMS.get(p, {}).get('boxy', 0) >= 0.55 for p in pick]
warn, run = [], []
for i, p in enumerate(pick + ['']):
    if i < len(pick) and boxy[i]: run.append(p); continue
    if len(run) >= 3:
        sugg = ['%s -> %s' % (b, '/'.join(TWIN[b])) for b in run if b in TWIN]
        warn.append('%d boxy scenes in a row (%s)%s' % (len(run), ', '.join(run), '; organic twins: ' + ', '.join(sugg) if sugg else '; alternate with organic modules (form: organic in the gallery)'))
    run = []
looks = {MOD[p].get('look', 'glass') for p in pick if p != 'act'}
need = 3 if len(pick) >= 6 else 2
if len(pick) >= 3 and len(looks) < need:
    warn.append('only %d look(s) in %d scenes (%s): mix in %d more (e.g. spectrum/river: aurora, haze: terrain), or set look: on a module'
                % (len(looks), len(pick), ', '.join(sorted(looks)), need - len(looks)))
for w in warn: print('variety:', w)
if warn and a.strict: sys.exit('variety check failed (--strict)')
if not FORMS: print('note: library/forms.json missing: run scripts/lib_forms.py for the variety check')

n_act = pick.count('act')
parts = [p.strip() for p in a.parts.split(',') if p.strip()] or ['The problem', 'The answer', 'The proof', 'Part four', 'Part five'][:n_act + 1]
if len(parts) < n_act + 1:
    sys.exit('--parts names %d parts, but %d act switches need %d' % (len(parts), n_act, n_act + 1))

calls, scenes, part, after_act, used = [], {}, 0, False, set()
for p in pick:
    info = MOD[p]
    sid = info['sceneId'] if p != 'act' else 'act%d' % (part + 2)
    base, k = sid, 2
    while sid in used:
        sid = (base[:7] + str(k))[:8]; k += 1
    used.add(sid)
    o = {}
    if p == 'act':
        o = {'parts': parts, 'to': part + 1}
        part += 1
    else:
        if sid != info['sceneId']: o['id'] = sid
        if after_act and info.get('entry') != 'own': o['entry'] = 'push'
        if p == 'welcome':
            if a.title != 'New film': o['headline'] = a.title
            if a.presenter:
                nm, _, rl = a.presenter.partition('|'); o['presenter'] = nm.strip(); o['role'] = rl.strip()
    after_act = p == 'act'
    calls.append('  LIB.%s(%s),' % (p, json.dumps(o, ensure_ascii=False) if o else ''))
    holds = 1 if p == 'act' else info['holds']
    scenes[sid] = {
        'sec': parts[part], 'title': info['name'] if p != 'act' else 'Part %d: %s' % (part + 1, parts[part]),
        'beats': [['%s · hold %d' % (info['name'], i + 1), []] for i in range(holds)],
        'note': 'TODO: one line on what %s proves here (%s)' % (info['name'], info['proves']),
        'notes': ['TODO: what the presenter says at hold %d. Flag every illustrative number.' % (i + 1) for i in range(holds)],
    }

main = ('/* ---------- the film: library modules in story order (library/, references/library.md) ----------\n'
        '   Change each module\'s words through its opts (the header of library/04_m_<id>.js lists them). */\n'
        'return makeFilm([\n' + '\n'.join(calls) + '\n]);\n')
meta = {'title': a.title, 'deckTitle': a.title, 'build': 'v1', 'footer': a.title, 'device': 'film', 'theme': a.theme, 'scenes': scenes}

src = os.path.join(a.out, 'src'); os.makedirs(src, exist_ok=True)
for path, text in [(os.path.join(src, '99_main.js'), main), (os.path.join(a.out, 'meta.json'), json.dumps(meta, indent=1, ensure_ascii=False) + '\n')]:
    if os.path.exists(path):
        sys.exit('exists, not overwritten: %s' % path)
    open(path, 'w', encoding='utf-8').write(text)
P = os.path.abspath(a.out)
print('wrote %s/src/99_main.js and %s/meta.json (%d scenes, theme %s)' % (P, P, len(pick), a.theme))
print('build:\n  python3 -I %s/scripts/cat_film.py %s/build/film.js %s/engine %s/src --theme %s\n'
      '  python3 -I %s/scripts/build_deck.py --film %s/build/film.js --meta %s/meta.json --out %s/Deck-v1.html'
      % (K, P, K, P, a.theme, K, P, P, P))
