// Text audit: hooks fillText on the bare film page, samples the film every STEP seconds and at every hold, and reports
// text overlapping text, text under the deck's chrome, text cut by the frame edge, and text too small to read.
//   node textaudit.cjs FILM.html OUT.json [step=0.2] [--hud HUD.json]
// The chrome per item is the deck's caption plate (bottom left), chapter strip (top left) and beat dots (bottom right,
// wider with more holds). Without --hud it uses those rects computed from each scene's hold count; with --hud it uses the
// exact rects that hudrects.cjs dumped from the built deck. Fix rows marked HOLD first: that is what the audience sees at
// rest; overlaps that only happen in motion are often fine. Known false positives: stacked copies of a label crossfading,
// text clipped or covered by an opaque shape, text sliding in from off frame ('cut').
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 2);
(async () => {
  const a = process.argv.slice(2), hi = a.indexOf('--hud'), hudFile = hi > 0 ? a.splice(hi, 2)[1] : null;
  const [file, out, step = '0.2'] = a;
  const hud = hudFile ? Object.fromEntries(JSON.parse(fs.readFileSync(hudFile, 'utf8')).out) : null;
  const { browser: b, page: p } = await F.open(file, { init: () => {
    const P = CanvasRenderingContext2D.prototype, f0 = P.fillText;
    window.__TL = null;
    P.fillText = function (s, x, y, mw) {
      if (window.__TL && this.canvas && this.canvas.__main && s && String(s).trim()) {
        const m = this.measureText(s), al = this.textAlign, bl = this.textBaseline;
        let x0 = x, w = m.width; if (al === 'center') x0 = x - w / 2; else if (al === 'right' || al === 'end') x0 = x - w;
        const asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent;
        const M = this.getTransform(), k = this.canvas.width / 1600;
        const pt = (u, v) => [(M.a * u + M.c * v + M.e) / k, (M.b * u + M.d * v + M.f) / k];
        const poly = [pt(x0, y - asc), pt(x0 + w, y - asc), pt(x0 + w, y + des), pt(x0, y + des)];
        const fm = /([\d.]+)px/.exec(this.font), px = (fm ? parseFloat(fm[1]) : 10) * Math.hypot(M.c, M.d) / k;
        window.__TL.push({ s: String(s), poly, a: this.globalAlpha, px, fill: String(this.fillStyle) });
      }
      return f0.call(this, s, x, y, mw);
    };
  } });
  // a HUD file keyed by stale item ids (renamed since hudrects.cjs ran) silently falls back to the estimated rects: say so
  if (hud) { const ids = await p.evaluate(() => window.FILM.TIMELINE.map(s => s.id)), miss = ids.filter(i => !hud[i]);
    if (miss.length) console.warn('warning: ' + hudFile + ' has no rects for ' + miss.join(', ') + ' (estimated rects used; re-run hudrects.cjs on the current deck)'); }
  const res = await p.evaluate(([step, hud]) => {
    const cv = document.querySelector('canvas'); cv.__main = true;
    const TL = window.FILM.TIMELINE, END = window.FILM.END;
    // the deck chrome over each item: from the built deck (hudrects.cjs) or from the item's hold count
    const HUDOF = s => (hud && hud[s.id]) || [[22, 14, 330, 44], [22, 824, 560, 886], [1578 - (17 * s.marks.length + 20), 856, 1578, 886]];
    const depth = (P, Q) => { let best = Infinity; for (const poly of [P, Q]) for (let i = 0; i < 4; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % 4]; let nx = y2 - y1, ny = x1 - x2; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const pj = pl => pl.map(([x, y]) => x * nx + y * ny), a = pj(P), b = pj(Q), o = Math.min(Math.max(...a), Math.max(...b)) - Math.max(Math.min(...a), Math.min(...b)); if (o <= 0) return 0; best = Math.min(best, o); } return best; };
    const bb = q => [Math.min(...q.map(v => v[0])), Math.min(...q.map(v => v[1])), Math.max(...q.map(v => v[0])), Math.max(...q.map(v => v[1]))];
    const ts = []; for (let t = 0; t < END; t += step) ts.push(+t.toFixed(3)); TL.forEach(s => s.marks.forEach(m => ts.push(Math.min(m, END - 1e-3))));
    const marks = new Set(TL.flatMap(s => s.marks.map(m => +Math.min(m, END - 1e-3).toFixed(3))));
    const issues = [];
    for (const t of ts.sort((a, b) => a - b)) {
      window.__TL = []; window.seek(t); const L = window.__TL; window.__TL = null;
      const sc = TL[TL.findIndex((s, i) => t < s.t0 + s.L) < 0 ? TL.length - 1 : TL.findIndex((s, i) => t < s.t0 + s.L)], id = sc.id, hold = marks.has(+t.toFixed(3)), HUD = HUDOF(sc);
      const V = L.filter(r => r.a > 0.35).map(r => Object.assign(r, { bb: bb(r.poly) }));
      for (const r of V) {
        const [x0, y0, x1, y1] = r.bb; if (x1 < 0 || x0 > 1600 || y1 < 0 || y0 > 900) continue;
        if (x0 < -0.5 || x1 > 1600.5 || y0 < -0.5 || y1 > 900.5) issues.push({ t, id, hold, k: 'cut', s: r.s.slice(0, 40) });
        for (const H of HUD) if (x1 > H[0] + 2 && x0 < H[2] - 2 && y1 > H[1] + 2 && y0 < H[3] - 2) issues.push({ t, id, hold, k: 'hud', s: r.s.slice(0, 40) });
        if (r.px < 10.5 && r.s.length > 2) issues.push({ t, id, hold, k: 'small', s: r.s.slice(0, 40), px: +r.px.toFixed(1) });
      }
      for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
        const A = V[i], B = V[j];
        if (A.bb[2] < B.bb[0] || B.bb[2] < A.bb[0] || A.bb[3] < B.bb[1] || B.bb[3] < A.bb[1]) continue;
        if (A.s === B.s && Math.abs(A.bb[0] - B.bb[0]) < 3 && Math.abs(A.bb[1] - B.bb[1]) < 3) continue;   // the same label drawn twice in place (a hand-over)
        const d = depth(A.poly, B.poly); if (d > 2) issues.push({ t, id, hold, k: 'overlap', s: A.s.slice(0, 30) + ' ⟂ ' + B.s.slice(0, 30), d: +d.toFixed(1) });
      }
    }
    return issues;
  }, [+step, hud]);
  fs.writeFileSync(out, JSON.stringify(res));
  // summary: group by kind + strings, with the time span and whether it hits a hold
  const g = new Map(); for (const r of res) { const key = r.k + '|' + r.id + '|' + r.s; const e = g.get(key) || { k: r.k, id: r.id, s: r.s, n: 0, t0: r.t, t1: r.t, hold: false, px: r.px }; e.n++; e.t0 = Math.min(e.t0, r.t); e.t1 = Math.max(e.t1, r.t); e.hold = e.hold || r.hold; g.set(key, e); }
  const rows = [...g.values()].sort((a, b) => (b.hold - a.hold) || (b.n - a.n));
  console.log('issues', res.length, 'groups', rows.length);
  for (const r of rows) console.log([r.hold ? 'HOLD' : '    ', r.k.padEnd(7), r.id.padEnd(9), (r.t0.toFixed(1) + '-' + r.t1.toFixed(1)).padEnd(12), 'n=' + r.n, r.px ? r.px + 'px' : '', r.s].join(' '));
  await b.close();
})();
