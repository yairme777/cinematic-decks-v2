// Dump the deck chrome rectangles of every item (stage px), for textaudit.cjs --hud.
//   node hudrects.cjs DECK.html [OUT.json]
// Rects per item: the chapter strip (top left), the caption plate (bottom left), the beat dots (bottom right, wider with
// more holds).
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 1);
(async () => {
  const [file, out] = process.argv.slice(2);
  const { browser, page } = await F.open(file, { query: '?nowarm' });
  const r = await page.evaluate(() => { const it = window.deck.items(), o = []; for (let i = 0; i < it.length; i++) o.push([it[i].id, window.deck.hudRects(i)]); return { out: o, stage: [1600, 900] }; });
  if (out) { fs.writeFileSync(out, JSON.stringify(r)); console.log('wrote', out, r.out.length, 'items'); } else console.log(JSON.stringify(r));
  await browser.close();
})();
