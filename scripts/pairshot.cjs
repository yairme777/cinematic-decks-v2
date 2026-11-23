// A visual diff of two film times: [frame a | frame b | mask, red where they differ], each half size.
//   node pairshot.cjs FILM.html OUTDIR "a:b,a:b"        e.g. "11.1995:11.2" (a seam) or "6.3333:6.4" (motion into a hold)
// Writes OUTDIR/pair_<a>_<b>.png (both times in the name, so pairs never collide).
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 3);
(async () => {
  const [file, dir, spec] = process.argv.slice(2), out = F.outDir(dir);
  const { browser, page } = await F.open(file);
  for (const pr of spec.split(',')) {
    const [ta, tb] = pr.split(':').map(Number);
    const url = await page.evaluate(([ta, tb]) => {
      const cv = document.querySelector('canvas'), cx = cv.getContext('2d'), W = cv.width, H = cv.height;
      const o = document.createElement('canvas'); o.width = W * 1.5; o.height = H / 2; const ox = o.getContext('2d');
      window.seek(ta); const A = cx.getImageData(0, 0, W, H); ox.drawImage(cv, 0, 0, W / 2, H / 2);
      window.seek(tb); const B = cx.getImageData(0, 0, W, H); ox.drawImage(cv, W / 2, 0, W / 2, H / 2);
      const D = new ImageData(W, H); for (let i = 0; i < A.data.length; i += 4) { const d = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]); D.data[i] = d > 24 ? 255 : B.data[i] * 0.3; D.data[i + 1] = B.data[i + 1] * 0.3; D.data[i + 2] = B.data[i + 2] * 0.3; D.data[i + 3] = 255; }
      const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').putImageData(D, 0, 0); ox.drawImage(t, W, 0, W / 2, H / 2);
      return o.toDataURL('image/png');
    }, [ta, tb]);
    const n = `pair_${ta.toFixed(4)}_${tb.toFixed(4)}.png`; fs.writeFileSync(`${out}/${n}`, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', n);
  }
  await browser.close();
})();
