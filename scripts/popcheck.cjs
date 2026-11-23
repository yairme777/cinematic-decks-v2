// Pops: for every scene boundary, the frame just before vs the frame at it (must be 0 px: the incoming scene must start on
// the outgoing scene's last frame); for every hold, the frame 1/15 s before vs the hold (motion still running into a
// pause). Counts canvas pixels whose RGB difference exceeds the threshold.
//   node popcheck.cjs FILM.html [--threshold 24] [--json OUT.json]
// Output: TSV rows "seam|hold  <scene id>  <time>  <px>", flagged POP (a seam above 0) or MOVING (a hold above 3000),
// then a summary. Look at flagged pairs with pairshot.cjs before accepting them (sub-pixel drift of many particles can be
// invisible). Keep each version's output: compare against the previous build, not against zero, for old scenes.
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 1);
(async () => {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i > 0 ? a[i + 1] : d; };
  const thr = +opt('--threshold', 24);
  const { browser, page } = await F.open(a[0]);
  const res = await page.evaluate(thr => {
    const cv = document.querySelector('canvas'), cx = cv.getContext('2d');
    const grab = t => { window.seek(t); return cx.getImageData(0, 0, cv.width, cv.height).data; };
    const diff = (A, B) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > thr) n++; return n; };
    const TL = window.FILM.TIMELINE, END = window.FILM.END, out = [];
    TL.forEach((s, k) => {
      if (k > 0) out.push(['seam', s.id, s.t0, diff(grab(s.t0 - 0.0005), grab(s.t0))]);
      s.marks.forEach(m => out.push(['hold', s.id, m, diff(grab(m - 1 / 15), grab(Math.min(m, END - 1e-4)))]));
    });
    return out;
  }, thr);
  let pops = 0, moving = 0;
  for (const r of res) { const flag = r[0] === 'seam' && r[3] > 0 ? 'POP' : r[0] === 'hold' && r[3] > 3000 ? 'MOVING' : ''; if (flag === 'POP') pops++; if (flag === 'MOVING') moving++; console.log([...r, flag].join('\t')); }
  console.log(`# ${res.filter(r => r[0] === 'seam').length} seams (${pops} not 0), ${res.filter(r => r[0] === 'hold').length} holds (${moving} over 3000 px)`);
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(res));
  await browser.close();
})();
