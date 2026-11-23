// Frame cost per scene, measured with a raster read-back (without one, the browser defers drawing and the numbers lie).
//   node perf.cjs FILM.html [--width 1600]
// Samples every scene at its start, middle and each hold (12 frames at 60 fps each) and prints ms per frame. Headless
// Chromium rasterises in software: even a near-empty frame costs ~19 ms here with the read-back, and a reviewed 26-scene
// film ran 19-67 ms (the heaviest was a whip with 4-sample motion blur). Scenes over 50 ms are flagged SLOW: look for
// per-item gradients, per-frame filters or shadows over large areas, and thousands of separately filled shapes.
// Sampling by scene, not by fixed film times, keeps the numbers comparable when scenes are inserted.
const F = require('./_film.cjs'); F.usage(__filename, 1);
(async () => {
  const a = process.argv.slice(2), wi = a.indexOf('--width'), w = wi > 0 ? +a[wi + 1] : 1600;
  const { browser, page } = await F.open(a[0], { width: w });
  const rows = await page.evaluate(() => {
    const cv = document.querySelector('canvas'), cx = cv.getContext('2d');
    const cost = t => { window.seek(t); cx.getImageData(0, 0, 1, 1); const a = performance.now(); for (let i = 0; i < 12; i++) { window.seek(t + i / 60); cx.getImageData(0, 0, 1, 1); } return (performance.now() - a) / 12; };
    return window.FILM.TIMELINE.map(s => { const ts = [s.t0 + 0.3, s.t0 + s.L / 2, ...s.marks.map(m => m - 0.25)]; const ms = ts.map(cost); return [s.id, Math.max(...ms), ms.reduce((x, y) => x + y, 0) / ms.length]; });
  });
  for (const [id, mx, mean] of rows) console.log(id.padEnd(14), 'max', mx.toFixed(1).padStart(6), 'ms   mean', mean.toFixed(1).padStart(6), 'ms', mx > 50 ? '  SLOW' : '');
  await browser.close();
})();
