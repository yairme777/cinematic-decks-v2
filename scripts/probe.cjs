// Probe a film without a browser: print its timeline, or where world points land on screen through a camera key.
//
//   node probe.cjs FILM.js [--fn buildFilm]                       -> the timeline (scene ids, starts, lengths, holds)
//   node probe.cjs FILM.js --key '{"t":[0,-1,6],"d":12,"p":0.4,"y":0.1,"f":1150}' \
//                          --pts '{"hero":[0.6,0,6],"label":[2,-1,6]}' [--key ... ]
//                                                                 -> screen x, y and depth of each point, per key, with a
//                                                                    flag when a point is behind the lens, outside the safe
//                                                                    area, or under the deck's caption plate or rail
// Use it to frame camera keys numerically (and to solve awkward keys from anchor positions) before rendering stills.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
if (!args.length) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1); }
const film = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const fn = opt('--fn', 'buildFilm');
const src = fs.readFileSync(film, 'utf8');
const F = new Function('SW', 'SH', 'R', 'spring', 'setWorld', 'setHud', 'document', src + `;return ${fn}();`)(1600, 900, {}, () => 1, () => {}, () => {}, {});
const keys = []; args.forEach((a, i) => { if (a === '--key') keys.push(JSON.parse(args[i + 1])); });
if (!keys.length) {
  for (const s of F.TIMELINE) console.log(`${s.id.padEnd(14)} t0 ${String(s.t0).padStart(8)}  L ${String(s.L).padStart(7)}  holds ${s.marks.join(', ')}`);
  console.log('END', +F.END.toFixed(3));
  if (F.THEME) console.log('THEME', F.THEME.id);
  // one device per film: a library module used twice is a repeated device (references/director-rules.md)
  const lib = F.SCENES.map(s => s.libId).filter(x => x && x !== 'act'), dup = [...new Set(lib.filter((x, i) => lib.indexOf(x) !== i))];
  if (dup.length) console.log('WARNING: library device used more than once (one device per scene, never repeated):', dup.join(', '));
  process.exit(0);
}
if (!F.probe) { console.error('this film has no probe(): build it with the skill engine (03_film.js makeFilm)'); process.exit(1); }
const pts = JSON.parse(opt('--pts', '{}')), names = Object.keys(pts);
for (const k of keys) {
  console.log(JSON.stringify(k));
  const r = F.probe(k, names.map(n => pts[n]));
  names.forEach((n, i) => {
    const p = r[i];
    if (!p) { console.log('  ', n.padEnd(12), 'behind the lens'); return; }
    const flags = [];
    if (p[0] < 96 || p[0] > 1500 || p[1] < 90 || p[1] > 790) flags.push('outside safe area');
    if (p[0] < 560 && p[1] > 812) flags.push('under the caption plate');
    if (p[0] > 1530) flags.push('under the rail');
    if (p[2] < 0.4) flags.push('too close to the lens');
    console.log('  ', n.padEnd(12), p[0].toFixed(0).padStart(6), p[1].toFixed(0).padStart(6), ('z ' + p[2].toFixed(2)).padStart(9), flags.join('; '));
  });
}
