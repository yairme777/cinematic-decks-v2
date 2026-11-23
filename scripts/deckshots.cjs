// Screenshots of the built deck, chrome on: at every hold, or at given item:time pairs. Lists page errors.
//   node deckshots.cjs DECK.html OUTDIR holds            -> OUTDIR/s<item>_hold<k>.png for every hold of every item
//   node deckshots.cjs DECK.html OUTDIR "3:2.5,4:0"      -> OUTDIR/s<item>_t<time>.png
// Also prints the items with their style (film items are 'D') and the seam kind between consecutive items (film items
// should cross with 'dot', the invisible crossfade). Tile the holds into one sheet with tile.py for the key-frame sheet.
const F = require('./_film.cjs'); F.usage(__filename, 3);
(async () => {
  const [file, dir, spec] = process.argv.slice(2), outDir = F.outDir(dir);
  const { browser: b, page: p, errs } = await F.open(file, { query: '?nowarm' });
  const items = await p.evaluate(() => window.deck.items());
  console.log('items', JSON.stringify(items.map(i => i.id + ':' + i.style)));
  const kinds = await p.evaluate(n => { const k = []; if (typeof window.deck.seamKind === 'function') for (let i = 0; i + 1 < n; i++) { try { k.push(window.deck.seamKind(i, i + 1)); } catch (e) { k.push('?'); } } return k; }, items.length);
  if (kinds.length) console.log('seams', JSON.stringify(kinds));
  let shots = [];
  if (spec === 'holds') {
    const n = items.length;
    for (let si = 0; si < n; si++) { const m = await p.evaluate(si => window.deck.marks(si), si); m.forEach((t, k) => shots.push([si, t, `s${si}_hold${k}`])); }
  } else shots = spec.split(',').map(x => { const [si, t] = x.split(':'); return [+si, +t, `s${si}_t${t}`]; });
  for (const [si, t, name] of shots) {
    await p.evaluate(([si, t]) => window.deck.seek(si, t), [si, t]);
    await p.screenshot({ path: `${outDir}/${name}.png` });
  }
  console.log('shots', shots.length, 'errors:', errs.length ? errs.slice(0, 10) : 'none');
  await b.close();
})();
