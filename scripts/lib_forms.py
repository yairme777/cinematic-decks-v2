"""Measure every library module's form (boxy vs organic) from its demo, for the scaffolder's variety warning.

Usage: lib_forms.py [--only id,id] [--out library/forms.json]

For each module with a demo (library/demos/<id>), builds it in the default theme, runs scripts/shapes.cjs at its holds and
records the mean and max 'boxy' (box + half line, by ink size; 0.55 or more is boxy). new_film.py reads the file to warn
about runs of boxy scenes and to suggest organic twins. Rerun it after adding or restyling a module.
"""
import json
import os
import subprocess
import sys

K = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
args = sys.argv[1:]
out = os.path.join(K, 'library', 'forms.json'); only = None
if '--out' in args: i = args.index('--out'); out = args[i + 1]; del args[i:i + 2]
if '--only' in args: i = args.index('--only'); only = args[i + 1].split(','); del args[i:i + 2]
forms = json.load(open(out)) if os.path.exists(out) else {}
demos = sorted(d for d in os.listdir(os.path.join(K, 'library', 'demos')) if os.path.exists(os.path.join(K, 'library', 'demos', d, 'src', '99_main.js')))
for d in demos:
    if only and d not in only: continue
    tmp = os.path.join('/tmp', 'lib_forms', d); os.makedirs(tmp, exist_ok=True)
    r = subprocess.run(['python3', '-I', os.path.join(K, 'scripts', 'cat_film.py'), tmp + '/film.js', K + '/engine', os.path.join(K, 'library', 'demos', d, 'src')], capture_output=True, text=True)
    if r.returncode: print(d, 'build failed'); continue
    subprocess.run(['python3', '-I', os.path.join(K, 'scripts', 'film_page.py'), tmp + '/film.js', tmp + '/film.html'], capture_output=True)
    for attempt in range(3):
        r = subprocess.run(['node', os.path.join(K, 'scripts', 'shapes.cjs'), tmp + '/film.html', '--json', tmp + '/shapes.json'], capture_output=True, text=True)
        if os.path.exists(tmp + '/shapes.json') and 'error' not in r.stderr.lower(): break
    try: rows = json.load(open(tmp + '/shapes.json'))['rows']
    except Exception: print(d, 'no measurement'); continue
    rows = [x for x in rows if x['id'] == d or len(set(y['id'] for y in rows)) == 1] or rows
    b = [x['boxy'] for x in rows]
    forms[d] = {'boxy': round(sum(b) / len(b), 3), 'max': round(max(b), 3)}
    print('%-10s boxy %.2f (max %.2f)' % (d, forms[d]['boxy'], forms[d]['max']))
json.dump(dict(sorted(forms.items())), open(out, 'w'), indent=1)
print('wrote', out, len(forms), 'modules')
