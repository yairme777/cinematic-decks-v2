// The same film frames in every brand theme, for comparing themes by eye (pair it with scripts/theme_check.py).
//   node theme_sheet.cjs FILM.html OUTDIR "t,t" [theme,theme,...]   (FILM.html from film_page.py; default: all themes)
// Writes OUTDIR/<theme>_t<time>.png; tile them: python3 -I tile.py sheet.jpg 4 560 OUTDIR/*.png
const F = require('./_film.cjs'); F.usage(__filename, 3);
(async () => {
  const [file, dir, spec, only] = process.argv.slice(2), out = F.outDir(dir);
  let ids = only ? only.split(',') : null;
  if (!ids) { const o = await F.open(file); ids = await o.page.evaluate(() => window.FILM.THEME.all); await o.browser.close(); }
  const names = [];
  for (const id of ids) {                                     // a fresh browser per theme (long sessions crash locally)
    const { browser, page, errs } = await F.open(file, { query: `?t=0&theme=${id}` });
    for (const t of spec.split(',').map(Number)) {
      await page.evaluate(tt => window.seek(tt), t);
      const n = `${id}_t${t.toFixed(2).padStart(6, '0')}.png`; await page.screenshot({ path: `${out}/${n}` }); names.push(n);
    }
    if (errs.length) console.log(id, 'errors:', errs.slice(0, 5));
    await browser.close();
  }
  console.log('wrote', names.length, 'frames:', names.join(' '));
})();
