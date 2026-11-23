// Stills of the bare film page (film_page.py output) at given film times, plus page errors.
//   node stills.cjs FILM.html OUTDIR "t,t,t" [width=1600]
// Writes OUTDIR/t<time with 3 decimals, zero padded>.png (t011.200.png) and prints the names it wrote: read them back,
// don't rebuild them. Use a fresh OUTDIR per run, or old stills get tiled with new ones.
const F = require('./_film.cjs'); F.usage(__filename, 3);
(async () => {
  const [file, dir, spec, w = '1600'] = process.argv.slice(2), out = F.outDir(dir);
  const { browser, page, errs } = await F.open(file, { width: +w });
  const names = [];
  for (const t of spec.split(',').map(Number)) {
    await page.evaluate(tt => window.seek(tt), t);
    const n = `t${t.toFixed(3).padStart(8, '0')}.png`; await page.screenshot({ path: `${out}/${n}` }); names.push(n);
  }
  console.log('wrote', names.join(' '), '\nerrors:', errs.length ? errs.slice(0, 10) : 'none');
  await browser.close();
})();
