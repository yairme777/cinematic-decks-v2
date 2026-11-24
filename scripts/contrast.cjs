// The reviewer's contrast pass: at each hold, hook every fillText, strokeText and stroke, blend its colour (with
// globalAlpha and its own alpha) over the floor colour, and report text darker than L* 72 (grey on dark) and lines darker
// than L* 38 (dim). Grouped by scene and colour.
//   node contrast.cjs FILM.html OUT.txt [--bg 15,20,16]
// Report: "== <scene> @<hold>  text N (grey n, covered c, hidden h)  lines M (dim m, glows g)" (covered and hidden only
// when not 0), then each grey text, one line each for the covered and the hidden words, and the 8 commonest dim line
// styles. Glows (strokes ≥ 3 px wide at ≤ 0.45 alpha: a halo under a bright core) are counted apart, not as dim. Dim lines
// are a decision, not an error: a line that carries the hold's message must be bright; back halves of rings, ghosted
// structure and fog are depth cues and may stay faint.
// N counts every word drawn above 0.25 alpha; grey, covered and hidden are parts of it, and only grey is a finding:
//   grey: visible words under L* 72. A word that is grey before a cover dims it further stays grey ("cover k" on its line).
//   covered: words that a full-frame cover drawn later in the frame dims below L* 72, though they read L* 72 or more
//     without it, at a part switch's hold (LIB.act or makeAct: its old screen is dimmed to 0.45). At any other hold such
//     a word is reported as grey, with "cover k" on its line: find the cover.
//     Covers are known under a look with a finish, where the engine's text queue replays each word at its cover factor
//     and sets ctx.__cover to it (engine/03_film.js); without a finish a word is measured as drawn, before any cover.
//   hidden: words under L* 72 that draw no pixel: wholly outside their clip (a screen's glass, mtext's slot) or off the
//     canvas.
// Grey text is the real finding. Known false positives: dark ink on a light chip or paper (blended over the floor, not
// the chip); faint wide glow strokes under a bright core; text still fading in 0.02 s before the hold. Not counted:
// gradient or pattern styles, and anything drawn on an offscreen canvas first.
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 2);
(async () => {
  const a = process.argv.slice(2), bi = a.indexOf('--bg'), BGV = bi > 0 ? a.splice(bi, 2)[1].split(',').map(Number) : [15, 20, 16];
  const [file, out] = a;
  const { browser: b, page: p } = await F.open(file, { init: BG => {
    const P = CanvasRenderingContext2D.prototype, ft = P.fillText, stt = P.strokeText, st = P.stroke;
    window.__REC = null;
    const parse = s => { if (typeof s !== 'string') return null; let m = s.match(/^#([0-9a-f]{3})$/i); if (m) s = '#' + m[1].split('').map(h => h + h).join('');
      m = s.match(/^#([0-9a-f]{6})$/i); if (m) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 1];
      m = s.match(/^rgba?\(([^)]+)\)$/); if (m) { const v = m[1].split(',').map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; } return null; };
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const Lstar = rgb => { const Y = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]); return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; };
    const eff = (style, ga) => { const c = parse(style); if (!c) return null; const a = c[3] * ga; return [0, 1, 2].map(k => BG[k] * (1 - a) + c[k] * a).concat([a]); };
    // the canvas pixels a word can touch: its ink box joined with its advance and font box (wider by its letter spacing and
    // stroke) through the transform, padded for antialiasing and shadow, cut to the canvas; null when none of it is on it
    const box = (cx, s, x, y, lw) => {
      const m = cx.measureText(s), M = cx.getTransform(), ls = Math.max(Math.abs(parseFloat(cx.__ls) || 0), Math.abs(parseFloat(cx.letterSpacing) || 0)) * s.length + lw;
      const al = cx.textAlign, a0 = al === 'right' || al === 'end' ? -m.width : al === 'center' ? -m.width / 2 : 0;
      const l = x - Math.max(m.actualBoundingBoxLeft, -a0) - ls, r = x + Math.max(m.actualBoundingBoxRight, a0 + m.width) + ls;
      const t = y - Math.max(m.actualBoundingBoxAscent, m.fontBoundingBoxAscent || 0) - lw, d = y + Math.max(m.actualBoundingBoxDescent, m.fontBoundingBoxDescent || 0) + lw;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [u, v] of [[l, t], [r, t], [l, d], [r, d]]) { const X = M.a * u + M.c * v + M.e, Y = M.b * u + M.d * v + M.f; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const pad = 2 + 2 * (cx.shadowBlur || 0) + Math.max(Math.abs(cx.shadowOffsetX || 0), Math.abs(cx.shadowOffsetY || 0));
      x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(cx.canvas.width, Math.ceil(x1 + pad)); y1 = Math.min(cx.canvas.height, Math.ceil(y1 + pad));
      return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
    };
    // draw the word and say whether it changed any pixel (read back before and after); a canvas that can't be read: yes
    const shows = (cx, s, x, y, lw, draw) => {
      const B = box(cx, s, x, y, lw); if (!B) { draw(); return false; }
      let A = null; try { A = new Uint32Array(cx.getImageData(B[0], B[1], B[2], B[3]).data.buffer); } catch (e) { A = null; }
      draw(); if (!A) return true;
      const Z = new Uint32Array(cx.getImageData(B[0], B[1], B[2], B[3]).data.buffer);
      for (let i = 0; i < A.length; i++) if (A[i] !== Z[i]) return true;
      return false;
    };
    // one word: recorded above 0.25 alpha; under L* 72 it is grey text, unless it draws nothing (hidden) or a cover drawn
    // over it later in the frame is what dims it (covered: ctx.__cover, the cover factor the text queue replays it at)
    const rec = (cx, s, x, y, style, lw, draw) => {
      const R = window.__REC; if (!R || !cx.canvas.__main || !String(s).trim()) return draw();
      const ga = cx.globalAlpha, e = eff(style, ga); if (!e || e[3] <= 0.25) return draw();
      const t = { s: String(s).slice(0, 40), col: String(style), ga: +ga.toFixed(2), L: +Lstar(e).toFixed(1), font: cx.font };
      R.text.push(t); if (t.L >= 72) return draw();
      let out; const vis = shows(cx, String(s), x, y, lw, () => { out = draw(); });
      const k = typeof cx.__cover === 'number' ? cx.__cover : 1;
      if (k > 0 && k < 0.999) { t.k = +k.toFixed(2); t.L0 = +Lstar(eff(style, Math.min(1, ga / k))).toFixed(1); }
      t.kind = !vis ? 'hidden' : t.k && t.L0 >= 72 ? 'covered' : 'grey';
      return out;
    };
    P.fillText = function (s, x, y, mw) { return rec(this, s, x, y, this.fillStyle, 0, () => ft.call(this, s, x, y, mw)); };
    P.strokeText = function (s, x, y, mw) { return rec(this, s, x, y, this.strokeStyle, this.lineWidth, () => stt.call(this, s, x, y, mw)); };
    P.stroke = function (...a) {
      if (window.__REC && this.canvas.__main) { const e = eff(this.strokeStyle, this.globalAlpha); if (e && e[3] > 0.12) window.__REC.line.push({ col: String(this.strokeStyle), ga: +this.globalAlpha.toFixed(2), a: +e[3].toFixed(2), L: +Lstar(e).toFixed(1), lw: +this.lineWidth.toFixed(1) }); }
      return st.apply(this, a);
    };
  }, initArg: BGV });
  const TL = await p.evaluate(() => { document.querySelector('canvas').__main = true; return window.FILM.TIMELINE; });
  // part switches (LIB.act, or the engine's makeAct with its camK/carryEnd/rest): the only holds where a cover is meant
  // to ghost words (the old screen); anywhere else a word a cover dims below L* 72 reads grey and is reported as grey
  const ACT = await p.evaluate(() => (window.FILM.SCENES || []).map(s => !!(s && (s.libId === 'act' ||
    (typeof s.camK === 'function' && 'carryEnd' in s && 'rest' in s)))));
  const lines = [];
  // the distinct words of a list, the first eight quoted
  const words = l => { const u = [...new Set(l.map(t => t.s))]; return u.slice(0, 8).map(w => `"${w}"`).join(', ') + (u.length > 8 ? `, … (${u.length} distinct)` : ''); };
  const span = (l, f) => { const v = l.map(f), lo = Math.min(...v), hi = Math.max(...v); return lo === hi ? `${lo}` : `${lo}–${hi}`; };
  for (const [i, s] of TL.entries()) for (const m of s.marks) {
    const r = await p.evaluate(T => { window.__REC = { text: [], line: [] }; window.seek(T - 0.02); const r = window.__REC; window.__REC = null; return r; }, m);
    if (!ACT[i]) for (const t of r.text) if (t.kind === 'covered') t.kind = 'grey';   // kept 'cover k' on its grey line
    // a faint wide stroke is a glow's halo under a brighter core (glowLine), not a dim line: counted apart
    const glow = l => l.lw >= 3 && l.a <= 0.45, dimL = r.line.filter(l => l.L < 38 && l.lw >= 0.9 && !glow(l)), nG = r.line.filter(glow).length;
    const dimT = r.text.filter(t => t.kind === 'grey'), cov = r.text.filter(t => t.kind === 'covered'), hid = r.text.filter(t => t.kind === 'hidden');
    const byCol = {}; dimL.forEach(l => { const k = l.col + ' a' + l.ga + ' w' + l.lw; byCol[k] = Math.max(byCol[k] || 0, 0) + 1; });
    const apart = (cov.length ? `, covered ${cov.length}` : '') + (hid.length ? `, hidden ${hid.length}` : '');
    lines.push(`== ${s.id} @${m}  text ${r.text.length} (grey ${dimT.length}${apart})  lines ${r.line.length} (dim ${dimL.length}, glows ${nG})`);
    const seen = new Set();
    for (const t of dimT) { const k = t.s + t.col; if (seen.has(k)) continue; seen.add(k); lines.push(`   text L${t.L}  ${t.col} a${t.ga}  ${t.font.replace(/,.*$/, '')}  "${t.s}"` + (t.k ? `  cover ${t.k}` : '')); }
    if (cov.length) lines.push(`   covered ×${cov.length}  ghosted by a cover (factor ${span(cov, t => t.k)}): L${span(cov, t => t.L)} as drawn, L${span(cov, t => t.L0)} without it  ${words(cov)}`);
    if (hid.length) lines.push(`   hidden ×${hid.length}  no pixel drawn (outside its clip or the canvas)  ${words(hid)}`);
    Object.entries(byCol).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([k, n]) => lines.push(`   line ×${n}  ${k}`));
  }
  fs.writeFileSync(out, lines.join('\n')); await b.close(); console.log('wrote', out, lines.length);
})();
