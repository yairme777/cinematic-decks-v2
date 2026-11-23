"""Concatenate a film's sources into one builder function.

Usage: cat_film.py OUT.js DIR [DIR ...] [--fn buildFilm] [--theme ID] [--lib]

--theme ID  bakes a brand theme into the film (engine/00_brand.js lists them; default 'emerald'). A page can still
            override it at run time by setting globalThis.__THEME_ID before calling the builder.
--lib       adds the animation library (library/*.js, after the engine and before the project's own files). It is
            added automatically when a project file uses LIB. (a library module).

Every *.js file of every DIR is ordered by file name across all directories (the skill's engine owns 00..04, a project
owns 05..98 and 99_main.js, so engine helpers are defined before any scene uses them) and wrapped
in `function <fn>() { 'use strict'; ... }`. The last file must `return makeFilm([...scenes])`.
Two files with the same name is an error (a project file would silently shadow an engine file).
"""
import glob
import os
import sys

args = sys.argv[1:]
fn = 'buildFilm'
theme = None
if '--fn' in args:
    i = args.index('--fn'); fn = args[i + 1]; del args[i:i + 2]
if '--theme' in args:
    i = args.index('--theme'); theme = args[i + 1]; del args[i:i + 2]
if '--lib' in args:
    args.remove('--lib'); args.insert(2, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'library')))
if len(args) < 2:
    sys.exit(__doc__)
out, dirs = args[0], args[1:]
LIBDIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'library'))
if not any(os.path.exists(os.path.join(d, '04_lib.js')) for d in dirs) and any('LIB.' in open(f, encoding='utf-8').read() for d in dirs for f in glob.glob(os.path.join(d, '*.js'))):
    dirs.insert(1, LIBDIR)
files = [f for d in dirs for f in glob.glob(os.path.join(d, '*.js'))]
names = [os.path.basename(f) for f in files]
dup = sorted({n for n in names if names.count(n) > 1})
if dup:
    sys.exit('duplicate file names across source dirs: %s' % dup)
files.sort(key=os.path.basename)
if theme is not None:
    import re
    if not re.fullmatch(r'[a-z0-9-]+', theme):
        sys.exit('theme ids are lower-case words joined by hyphens: %r' % theme)
    brand = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', '00_brand.js'), encoding='utf-8').read()
    if not re.search(r"\n  '?%s'?: \{" % re.escape(theme), brand):
        sys.exit('unknown theme %r; themes: %s (engine/00_brand.js)' % (theme, ', '.join(re.findall(r"\n  '?([a-z0-9-]+)'?: \{ name:", brand))))
parts = ([] if theme is None else ["const BUILD_THEME = '%s';" % theme]) + ['/* ---- %s ---- */\n' % os.path.basename(f) + open(f, encoding='utf-8').read() for f in files]
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'w', encoding='utf-8').write('function %s() {\n\'use strict\';\n%s\n}\n' % (fn, '\n'.join(parts)))
print('wrote', out, sum(len(p) for p in parts), 'chars from', len(parts), 'files:', ' '.join(os.path.basename(f) for f in files))
