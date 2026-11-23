// The reviewer's contrast pass: at each hold, hook every fillText, strokeText and stroke, blend its colour (with
// globalAlpha and its own alpha) over the floor colour, and report text darker than L* 72 (grey on dark) and lines darker
// than L* 38 (dim). Grouped by scene and colour.
//   node contrast.cjs FILM.html OUT.txt [--bg 15,20,16]
// Report: "== <scene> @<hold>  text N (grey n)  lines M (dim m, glows g)", then each grey text and the 8 commonest dim line
// styles. Glows (strokes ≥ 3 px wide at ≤ 0.45 alpha: a halo under a bright core) are counted apart, not as dim. Dim lines
// are a decision, not an error: a line that carries the hold's message must be bright; back halves of rings, ghosted
// structure and fog are depth cues and may stay faint.
// Grey text is the real finding. Known false positives: dark ink on a light chip or paper (blended over the floor, not
// the chip); faint wide glow strokes under a bright core; text still fading in 0.02 s before the hold. Not counted:
// gradient or pattern styles, and anything drawn on an offscreen canvas first.
const F = require('./_film.cjs'), fs = require('fs'); F.usage(__filename, 2);
(async () => {
  const a = process.argv.slice(2), bi = a.indexOf('--bg'), BGV = bi > 0 ? a.splice(bi, 2)[1].split(',').map(Number) : [15, 20, 16];
  const [file, out] = a;
  const { browser: b, page: p } = await F.open(file, { init: BG => {
    const P = CanvasRenderingContext2D.prototype, ft = P.fillText, st = P.stroke;
    window.__REC = null;
    const parse = s => { if (typeof s !== 'string') return null; let m = s.match(/^#([0-9a-f]{3})$/i); if (m) s = '#' + m[1].split('').map(h => h + h).join('');
      m = s.match(/^#([0-9a-f]{6})$/i); if (m) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 1];
      m = s.match(/^rgba?\(([^)]+)\)$/); if (m) { const v = m[1].split(',').map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; } return null; };
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const Lstar = rgb => { const Y = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]); return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; };
    const eff = (style, ga) => { const c = parse(style); if (!c) return null; const a = c[3] * ga; return [0, 1, 2].map(k => BG[k] * (1 - a) + c[k] * a).concat([a]); };
    P.fillText = function (s, x, y, mw) {
      if (window.__REC && this.canvas.__main && String(s).trim()) { const e = eff(this.fillStyle, this.globalAlpha); if (e && e[3] > 0.25) window.__REC.text.push({ s: String(s).slice(0, 40), col: String(this.fillStyle), ga: +this.globalAlpha.toFixed(2), L: +Lstar(e).toFixed(1), font: this.font }); }
      return ft.call(this, s, x, y, mw);
    };
    const stt = P.strokeText;
    P.strokeText = function (s, x, y, mw) {
      if (window.__REC && this.canvas.__main && String(s).trim()) { const e = eff(this.strokeStyle, this.globalAlpha); if (e && e[3] > 0.25) window.__REC.text.push({ s: String(s).slice(0, 40), col: String(this.strokeStyle), ga: +this.globalAlpha.toFixed(2), L: +Lstar(e).toFixed(1), font: this.font }); }
      return stt.call(this, s, x, y, mw);
    };
    P.stroke = function (...a) {
      if (window.__REC && this.canvas.__main) { const e = eff(this.strokeStyle, this.globalAlpha); if (e && e[3] > 0.12) window.__REC.line.push({ col: String(this.strokeStyle), ga: +this.globalAlpha.toFixed(2), a: +e[3].toFixed(2), L: +Lstar(e).toFixed(1), lw: +this.lineWidth.toFixed(1) }); }
      return st.apply(this, a);
    };
  }, initArg: BGV });
  const TL = await p.evaluate(() => { document.querySelector('canvas').__main = true; return window.FILM.TIMELINE; });
  const lines = [];
  for (const s of TL) for (const m of s.marks) {
    const r = await p.evaluate(T => { window.__REC = { text: [], line: [] }; window.seek(T - 0.02); const r = window.__REC; window.__REC = null; return r; }, m);
    // a faint wide stroke is a glow's halo under a brighter core (glowLine), not a dim line: counted apart
    const glow = l => l.lw >= 3 && l.a <= 0.45, dimT = r.text.filter(t => t.L < 72), dimL = r.line.filter(l => l.L < 38 && l.lw >= 0.9 && !glow(l)), nG = r.line.filter(glow).length;
    const byCol = {}; dimL.forEach(l => { const k = l.col + ' a' + l.ga + ' w' + l.lw; byCol[k] = Math.max(byCol[k] || 0, 0) + 1; });
    lines.push(`== ${s.id} @${m}  text ${r.text.length} (grey ${dimT.length})  lines ${r.line.length} (dim ${dimL.length}, glows ${nG})`);
    const seen = new Set();
    for (const t of dimT) { const k = t.s + t.col; if (seen.has(k)) continue; seen.add(k); lines.push(`   text L${t.L}  ${t.col} a${t.ga}  ${t.font.replace(/,.*$/, '')}  "${t.s}"`); }
    Object.entries(byCol).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([k, n]) => lines.push(`   line ×${n}  ${k}`));
  }
  fs.writeFileSync(out, lines.join('\n')); await b.close(); console.log('wrote', out, lines.length);
})();
