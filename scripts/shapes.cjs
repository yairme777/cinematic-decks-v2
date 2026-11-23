// Shape census: what a film draws at each hold, by kind, from the canvas calls themselves (not from pixels).
//   node shapes.cjs FILM.html [--json OUT.json] [--at "t,t"]   (default: every hold of every scene)
// Every fill and stroke is classified from its path, in screen space, and weighted by how much of the frame it covers
// (fills: area; strokes: length x line width; both x alpha):
//   box    rects and rounded rects (panels, cards, chips, tiles), and closed four-sided faces (isometric solids)
//   line   straight polylines (rails, leaders, grids, hairlines)
//   curve  arcs, ellipses, Bezier curves, and polylines that turn smoothly (ribbons, terrain, orbits, splines)
//   point  arcs under 3.5 px (particles, dots)
// label: rects under 34 px tall (chips, plates, tags: type furniture, reported apart, not in 'boxy').
// Weights are the square root of each mark's ink area, so a thousand particles outweigh a few panels, as they read.
// Left out: fills covering more than 60% of the frame (backdrops), fills with a radial gradient (light pools, halos:
// atmosphere, not form), text (counted apart as 'type' by area of its em box), and drawImage (cached layers: their
// shapes are counted when the cache is drawn, which may be at another frame: such scenes report 'cached').
// Per hold: the shares of box / line / curve / point and 'boxy' = box + 0.5 line (straight structure). The film summary
// flags holds where boxy >= 0.55 and runs of 3+ such holds. Pair it with variety.py (whether holds look alike).
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 1);
(async () => {
  const a = process.argv.slice(2), ji = a.indexOf('--json'), out = ji > 0 ? a.splice(ji, 2)[1] : null, ai = a.indexOf('--at'), at = ai > 0 ? a.splice(ai, 2)[1].split(',').map(Number) : null;
  const [file] = a;
  const { browser, page } = await F.open(file, { init: () => {
    const P = CanvasRenderingContext2D.prototype, W = 1600, H = 900;
    window.__SH = null;
    const st = ctx => (ctx.__p || (ctx.__p = { segs: [], cur: null, box: 0, curve: 0, pts: 0, area: 0 }));
    const T = (ctx, x, y) => { const m = ctx.getTransform(), q = ctx.canvas.width / W; return [(m.a * x + m.c * y + m.e) / q, (m.b * x + m.d * y + m.f) / q]; };
    const scaleOf = ctx => { const m = ctx.getTransform(), q = ctx.canvas.width / W; return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) / q; };
    const wrap = (name, fn) => { const o = P[name]; P[name] = function (...args) { if (window.__SH) fn(this, ...args); return o.apply(this, args); }; };
    wrap('beginPath', ctx => { ctx.__p = { segs: [], cur: null, rects: [], arcs: [], curves: 0 }; });
    wrap('moveTo', (ctx, x, y) => { const p = st(ctx); p.cur = [T(ctx, x, y)]; (p.segs || (p.segs = [])).push(p.cur); });
    wrap('lineTo', (ctx, x, y) => { const p = st(ctx); if (!p.cur) { p.cur = []; (p.segs || (p.segs = [])).push(p.cur); } p.cur.push(T(ctx, x, y)); });
    wrap('closePath', ctx => { const p = st(ctx); if (p.cur) p.cur.closed = true; });
    const rectish = (ctx, x, y, w, h) => { const p = st(ctx); const s = scaleOf(ctx); (p.rects || (p.rects = [])).push(Math.abs(w * h) * s * s); (p.rperim || (p.rperim = [])).push(2 * (Math.abs(w) + Math.abs(h)) * s); (p.rmin || (p.rmin = [])).push(Math.min(Math.abs(w), Math.abs(h)) * s); };
    wrap('rect', rectish); wrap('roundRect', rectish);
    wrap('arc', (ctx, x, y, r, a0, a1) => { const p = st(ctx); const s = scaleOf(ctx); (p.arcs || (p.arcs = [])).push([r * s, Math.min(Math.abs(a1 - a0), 2 * Math.PI)]); });
    wrap('ellipse', (ctx, x, y, rx, ry, rot, a0, a1) => { const p = st(ctx); const s = scaleOf(ctx); (p.arcs || (p.arcs = [])).push([Math.sqrt(rx * ry) * s, Math.min(Math.abs(a1 - a0), 2 * Math.PI)]); });
    wrap('quadraticCurveTo', (ctx, cx, cy, x, y) => { const p = st(ctx); p.curves = (p.curves || 0) + 1; if (p.cur) p.cur.push(T(ctx, x, y)); });
    wrap('bezierCurveTo', (ctx, a1, b1, a2, b2, x, y) => { const p = st(ctx); p.curves = (p.curves || 0) + 1; if (p.cur) p.cur.push(T(ctx, x, y)); });
    const cg = P.createRadialGradient; P.createRadialGradient = function (...args) { const g = cg.apply(this, args); g.__radial = true; return g; };
    // weight = the square root of the ink area (a mark's linear size): many small marks count the way they read
    const add = (k, w) => { if (w > 0 && isFinite(w)) window.__SH[k] = (window.__SH[k] || 0) + Math.sqrt(w); };
    const polyArea = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
    const plen = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
    const smooth = pts => {                                   // turns gently and often: a sampled curve, not a straight run
      if (pts.length < 6) return false; let turns = 0, sharp = 0;
      for (let i = 2; i < pts.length; i++) { const a1 = Math.atan2(pts[i - 1][1] - pts[i - 2][1], pts[i - 1][0] - pts[i - 2][0]), a2 = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
        let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d; if (d > 0.004) turns++; if (d > 0.9) sharp++; }
      return turns > pts.length * 0.4 && sharp < pts.length * 0.15;
    };
    const classify = (ctx, isFill) => {
      const p = ctx.__p; if (!p) return; const ga = ctx.globalAlpha; if (ga <= 0.01) return;
      const style = isFill ? ctx.fillStyle : ctx.strokeStyle; if (isFill && style && style.__radial) return;
      const lw = isFill ? 0 : ctx.lineWidth * scaleOf(ctx);
      (p.rects || []).forEach((A, i) => { if (isFill && A > W * H * 0.6) return; add(p.rmin[i] < 34 ? 'label' : 'box', (isFill ? A : p.rperim[i] * lw) * ga); });
      (p.arcs || []).forEach(([r, sw]) => { const k = r < 3.5 ? 'point' : 'curve'; add(k, (isFill ? 0.5 * r * r * sw : r * sw * lw) * ga); });
      (p.segs || []).forEach(pts => { if (pts.length < 2) return;
        const area = isFill ? polyArea(pts) : 0; if (isFill && area > W * H * 0.6) return;
        const w = isFill ? area : plen(pts) * lw;
        const closedQuad = (pts.closed || (pts.length >= 4 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1)) && (pts.length === 4 || (pts.length === 5 && Math.hypot(pts[0][0] - pts[4][0], pts[0][1] - pts[4][1]) < 1));
        add(p.curves ? 'curve' : closedQuad ? 'box' : smooth(pts) ? 'curve' : 'line', w * ga); });
    };
    wrap('fill', ctx => classify(ctx, true)); wrap('stroke', ctx => classify(ctx, false));
    wrap('fillRect', (ctx, x, y, w, h) => { const s = scaleOf(ctx), A = Math.abs(w * h) * s * s; if (A > W * H * 0.6 || (ctx.fillStyle && ctx.fillStyle.__radial)) return; add(Math.min(Math.abs(w), Math.abs(h)) * s < 3 ? 'line' : 'box', A * ctx.globalAlpha); });
    wrap('strokeRect', (ctx, x, y, w, h) => { const s = scaleOf(ctx); add('box', 2 * (Math.abs(w) + Math.abs(h)) * s * ctx.lineWidth * s * ctx.globalAlpha); });
    wrap('fillText', (ctx, s) => { const m = /([0-9.]+)px/.exec(ctx.font); const px = m ? +m[1] * scaleOf(ctx) : 12; add('type', String(s).length * px * px * 0.5 * ctx.globalAlpha); });
    wrap('drawImage', ctx => { if (ctx.canvas && ctx.canvas.__main) add('image', 1); });
  } });
  await page.evaluate(() => { const cv = document.querySelector('canvas'); if (cv) cv.__main = true; });
  const TL = await page.evaluate(() => window.FILM.TIMELINE);
  const times = at || TL.flatMap(s => s.marks.map(m => [s.id, m])).map(x => x);
  const rows = [];
  for (const t of times) {
    const [id, T] = Array.isArray(t) ? t : [TL.find(s => t >= s.t0 && t <= s.t0 + s.L + 1e-6)?.id || '?', t];
    const r = await page.evaluate(TT => { window.__SH = {}; window.seek(TT); const s = window.__SH; window.__SH = null; return s; }, T);
    const form = (r.box || 0) + (r.line || 0) + (r.curve || 0) + (r.point || 0) || 1;
    const sh = k => +((r[k] || 0) / form).toFixed(3), boxy = +(sh('box') + 0.5 * sh('line')).toFixed(3);
    rows.push({ id, t: T, box: sh('box'), line: sh('line'), curve: sh('curve'), point: sh('point'), boxy, cached: (r.image || 0) > 0 && form < 50 });
  }
  let run = 0, best = 0; for (const r of rows) { run = r.boxy >= 0.55 ? run + 1 : 0; best = Math.max(best, run); }
  console.log('scene     time      box   line  curve  point   boxy');
  for (const r of rows) console.log(`${r.id.padEnd(9)} ${String(r.t).padStart(7)}  ${r.box.toFixed(2).padStart(5)}  ${r.line.toFixed(2).padStart(5)}  ${r.curve.toFixed(2).padStart(5)}  ${r.point.toFixed(2).padStart(5)}  ${r.boxy.toFixed(2).padStart(5)}${r.boxy >= 0.55 ? '  BOXY' : ''}${r.cached ? '  (cached layer: shapes not visible here)' : ''}`);
  const mean = rows.reduce((s, r) => s + r.boxy, 0) / (rows.length || 1), share = rows.filter(r => r.boxy >= 0.55).length / (rows.length || 1);
  console.log(`\nmean boxy ${mean.toFixed(2)} · boxy holds ${(share * 100).toFixed(0)}% · longest boxy run ${best}`);
  const flags = []; if (share > 0.5) flags.push('more than half the holds are boxy'); if (best >= 3) flags.push(`a run of ${best} boxy holds`);
  flags.forEach(f => console.log('FLAG:', f));
  if (out) fs.writeFileSync(out, JSON.stringify({ rows, flags }, null, 1));
  await browser.close(); process.exit(flags.length ? 1 : 0);
})();
