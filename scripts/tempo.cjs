// Tempo: how much the picture moves, frame by frame, measured in the page (no video needed).
//   node tempo.cjs FILM.html OUT.csv [--fps 15]
// Energy = mean absolute change between consecutive frames (greyscale, a 160 x 90 sample), scaled so the film's 99.5th
// percentile is 1. Prints per scene: mean energy, the share of near-still frames (< 0.03), and of fast frames (> 0.35).
// A scene with no still share and no fast share is "one speed". A crescendo must rise; a hold must be still.
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 2);
(async () => {
  const a = process.argv.slice(2), fi = a.indexOf('--fps'), fps = fi > 0 ? +a[fi + 1] : 15;
  const { browser, page } = await F.open(a[0]);
  const E = await page.evaluate(fps => {
    const cv = document.querySelector('canvas'), s = document.createElement('canvas'); s.width = 160; s.height = 90; const sx = s.getContext('2d', { willReadFrequently: true });
    const grab = t => { window.seek(t); sx.drawImage(cv, 0, 0, 160, 90); const d = sx.getImageData(0, 0, 160, 90).data, g = new Float32Array(160 * 90); for (let i = 0; i < g.length; i++) g[i] = 0.3 * d[4 * i] + 0.59 * d[4 * i + 1] + 0.11 * d[4 * i + 2]; return g; };
    const out = []; let prev = grab(0);
    for (let t = 1 / fps; t < window.FILM.END; t += 1 / fps) { const g = grab(t); let e = 0; for (let i = 0; i < g.length; i++) e += Math.abs(g[i] - prev[i]); out.push([+t.toFixed(3), e / g.length]); prev = g; }
    return { out, TL: window.FILM.TIMELINE };
  }, fps);
  const top = E.out.map(r => r[1]).sort((x, y) => x - y)[Math.floor(E.out.length * 0.995)] || 1;
  fs.writeFileSync(a[1], 't,energy\n' + E.out.map(([t, e]) => `${t},${(e / top).toFixed(4)}`).join('\n'));
  for (const s of E.TL) {
    const v = E.out.filter(([t]) => t >= s.t0 && t < s.t0 + s.L).map(([, e]) => e / top); if (!v.length) continue;
    const mean = v.reduce((x, y) => x + y, 0) / v.length, still = v.filter(e => e < 0.03).length / v.length, fast = v.filter(e => e > 0.35).length / v.length;
    console.log(s.id.padEnd(14), 'mean', mean.toFixed(2), '  still', (100 * still).toFixed(0).padStart(3) + '%', '  fast', (100 * fast).toFixed(0).padStart(3) + '%', still < 0.05 && fast < 0.02 ? '  ONE SPEED?' : '');
  }
  await browser.close();
})();
