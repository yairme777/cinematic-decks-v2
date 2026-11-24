/* =============================================================================
   Cinematic deck engine: core (palette, easing, type, marks, 3D projection).
   A film is a set of scenes; every painter is a pure function of time (seekable, deterministic), drawn on a 1600 x 900
   canvas through the global context `c`. Scenes play back to back and each one starts on the frame the previous one
   ended on. The director's rules this engine is built for (see references/director-rules.md):
     - the presenter talks, so the screen carries one headline per scene (7 words or fewer) and labels on objects;
     - fast motion carries feeling, never facts: every fact lands in a still hold of 3 s or more;
     - one or two things move at a time; crowds are texture;
     - colour never carries meaning alone: the attack glows and pulses; a break is a gap, a dash or a cross;
     - a wind-up before every snap; exits run faster than entrances; every camera move has a reason;
     - time and the protagonist move left to right; burdens fall from above.
   Globals the host page provides: SW, SH (1600, 900), R (R.ctx), spring(t, f, z), setWorld(cam), setHud().
   ========================================================================== */
// The palette (default theme): dark green on black. A near-black floor with a green whisper (never pure black), graphite neutrals,
// near-white text, and four accents with one meaning each. The keys keep historical role names:
//   orange = the attack (a threat red; always with a glow and a pulse); red = a break (a warning amber; always with a
//   cross, a dash or a gap); amber = people doing it by hand (a soft steel blue); green = what works (pale green).
//   teal is the brand green #00CC66, the solution/AI colour: in a problem part it is only ever light (haze, rims), never a meaning.
// Text is never darker than `grey` (L* 80): on the dark floor, mid greys read as dim. Lines and rims are lifted to match.
// The values come from the active brand theme (00_brand.js); under 'emerald' they are the default values above.
const COL = Object.assign({}, THEME_COL);
const DISP = '"Manrope", "Inter Display", "Inter var", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
const SANS = '"Inter var", Inter, "SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
// code: identifiers in fixed cells (the board's split-flap table) keep a true code face
const CODE = '"JetBrains Mono", "IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';
// labels: small labels are set in the sans (the name stays MONO for the role)
const MONO = '"Inter var", Inter, "SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
const TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lp = (a, b, u) => a + (b - a) * u;
const pr = (T, a, b) => cl((T - a) / (b - a));
const eo2 = u => 1 - (1 - u) * (1 - u), ei2 = u => u * u;
const eo3 = u => 1 - (1 - u) ** 3, ei3 = u => u * u * u, eio3 = u => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const eio2 = u => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const xo = u => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)), xi = u => (u <= 0 ? 0 : Math.pow(2, 10 * (u - 1)));
const xio = u => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2);
const ieio3 = v => (v < 0.5 ? Math.cbrt(v / 4) : 1 - Math.cbrt((1 - v) * 2) / 2);
const hs = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const sp = (t, f = 1, z = 0.8) => spring(t, f, z);                                  // the harness's closed-form spring
// a wind-up: a small move against the direction of travel, then the travel (anticipation)
const wind = (u, k = 0.12) => (u < 0.25 ? -k * Math.sin(Math.PI * u / 0.25) : eio3((u - 0.25) / 0.75));
const hex = h => (h[0] === '#' ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : h.slice(h.indexOf('(') + 1, h.indexOf(')')).split(',').slice(0, 3).map(Number));
function mix(a, b, u) { u = cl(u); if (u <= 0) return a; if (u >= 1) return b; const A = hex(a), B = hex(b); return `rgb(${Math.round(lp(A[0], B[0], u))},${Math.round(lp(A[1], B[1], u))},${Math.round(lp(A[2], B[2], u))})`; }
const rgba = (h, a) => { const A = hex(h); return `rgba(${A[0]},${A[1]},${A[2]},${cl(a)})`; };
let c = null, GA = 1;                                       // GA: the alpha of the layer being drawn
const ga = a => { c.globalAlpha = cl(a) * GA; };
function withAlpha(a, fn) { const g0 = GA; GA = g0 * cl(a); if (GA > 0.003) fn(); GA = g0; }
// draw fn in a transformed frame: scale s about (ox, oy), then translate (dx, dy)
function xf(o, fn) {
  c.save();
  if (o.dx || o.dy) c.translate(o.dx || 0, o.dy || 0);
  if (o.s && o.s !== 1) { const ox = o.ox === undefined ? 800 : o.ox, oy = o.oy === undefined ? 450 : o.oy; c.translate(ox, oy); c.scale(o.s, o.s); c.translate(-ox, -oy); }
  if (o.r) { const ox = o.ox === undefined ? 800 : o.ox, oy = o.oy === undefined ? 450 : o.oy; c.translate(ox, oy); c.rotate(o.r); c.translate(-ox, -oy); }
  if (o.a !== undefined) withAlpha(o.a, fn); else fn();
  c.restore();
}

/* ---------- type ---------- */
const WM = new Map();
if (typeof document !== 'undefined' && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => WM.clear());
// labels (MONO) are sentence case now: wide tracking is for capitals, so it is scaled down, and small sizes gain a pixel
function font(size, weight, fam, ls) {
  if (fam === MONO) { ls = (ls || 0) * 0.2; if (size <= 12) size += 1; }
  c.font = `${weight} ${size}px ${fam}`; c.letterSpacing = c.__ls = (ls || 0) + 'px';   // __ls: some Chrome builds apply letterSpacing but read it back as ''
}
function mw(s) { const k = c.font + '|' + c.letterSpacing + '|' + s; let v = WM.get(k); if (v === undefined) { v = c.measureText(s).width; if (WM.size < 20000) WM.set(k, v); } return v; }
// one line. o: size, weight, fam, color, align, ls, alpha, dx, dy, scale (about the line's centre)
function line(str, x, y, o) {
  const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0.003 || !str) return 0;
  font(o.size, o.weight || 400, o.fam || SANS, o.ls);
  const w = mw(str), al = o.align || 'left', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x, s = o.scale || 1;
  c.save(); ga(a); c.fillStyle = o.color || COL.fg; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (s !== 1) { const ax = x0 + w / 2, ay = y - o.size * 0.35; c.translate(ax, ay); c.scale(s, s); c.translate(-ax, -ay); }
  c.fillText(str, x0 + (o.dx || 0), y + (o.dy || 0));
  c.restore(); c.letterSpacing = '0px';
  return w;
}
const mono = (size, color = COL.grey, ls = 2.5, weight = 600) => ({ size, weight, fam: MONO, color, ls });
const tw = (str, o) => { font(o.size, o.weight || 400, o.fam || SANS, o.ls); const w = mw(str); c.letterSpacing = '0px'; return w; };
// The v2 text motion, kept: a line rises word by word out of an invisible slot, and leaves by carrying on upward.
// Exits run faster than entrances (0.38 s against 0.7 s). o: size, weight, fam, color, align, ls, t0, t1, st, alpha
// The slot is a clip. Under a look with a finish the film driver draws words after the finish and keeps every clip that
// was on them (03_film.js textQueue), so a word comes out of its line with or without a finish; any clip round text does.
function mtext(str, x, y, o, T) {
  const size = o.size || 32, t0 = o.t0 === undefined ? -99 : o.t0, st = o.st === undefined ? 0.055 : o.st;
  if (T < t0 || !str) return 0;
  if (o.t1 !== undefined && T > o.t1 + 0.38 + st * 0.5 * str.split(' ').length) return 0;
  font(size, o.weight || 600, o.fam || DISP, o.ls || 0);
  const words = str.split(' '), spw = mw(' '), ws = words.map(w => mw(w)), tot = ws.reduce((a, b) => a + b, 0) + spw * (words.length - 1);
  const x0 = o.align === 'center' ? x - tot / 2 : o.align === 'right' ? x - tot : x;
  c.save(); c.beginPath(); c.rect(x0 - 8, y - size * 1.08, tot + 16, size * 1.42); c.clip();
  c.fillStyle = o.color || COL.fg; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; ga(o.alpha === undefined ? 1 : o.alpha);
  let x1 = x0;
  for (let i = 0; i < words.length; i++) {
    const u = xo(pr(T, t0 + i * st, t0 + i * st + 0.7));
    let dy = (1 - u) * size * 1.2;
    if (o.t1 !== undefined) dy -= xi(pr(T, o.t1 + i * st * 0.5, o.t1 + i * st * 0.5 + 0.38)) * size * 1.5;
    if (u > 0) c.fillText(words[i], x1, y + dy);
    x1 += ws[i] + spw;
  }
  c.restore(); c.letterSpacing = '0px';
  return tot;
}
// every scene's title block: a mono kicker (the angle) and one headline of seven words or fewer
function title(kick, head, T, t0, t1, o = {}) {
  const x = o.x === undefined ? 96 : o.x, y = o.y === undefined ? 140 : o.y, al = o.align || 'left';
  mtext(kick, x, y - 54, { size: 14, weight: 500, fam: SANS, ls: 0.2, color: COL.grey, t0, t1, st: 0.02, align: al }, T);
  (Array.isArray(head) ? head : [head]).forEach((h, j) => mtext(h, x, y + j * 54, { size: o.size || 46, weight: 500, fam: DISP, ls: -0.8, t0: t0 + 0.1 + 0.12 * j, t1, align: al, color: o.color }, T));
}
// numbers in fixed digit cells, so a counting number never jitters
function num(str, x, y, o) {
  const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0.003) return 0;
  font(o.size, o.weight || 300, o.fam || DISP, 0);
  const dw = mw('0'), cw = ch => (ch >= '0' && ch <= '9' ? dw : mw(ch));
  let w = 0; for (const ch of str) w += cw(ch);
  let x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  c.save(); ga(a); c.fillStyle = o.color || COL.fg; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (const ch of str) { const k = cw(ch); c.fillText(ch, x0 + k / 2, y + (o.dy || 0)); x0 += k; }
  c.restore(); return w;
}
const typeOn = (s, T, t0, cps = 40) => { const n = Math.floor((T - t0) * cps); return n <= 0 ? '' : s.slice(0, n); };
const GLY = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/:-.@';
function decode(s, T, t0, d = 0.3, seed = 0) {             // telemetry arrives scrambled and locks left to right
  if (T < t0) return '';
  const lock = Math.floor(pr(T, t0, t0 + d) * s.length * 1.0001), fr = Math.floor(T * 30);
  let o = ''; for (let i = 0; i < s.length; i++) o += i < lock || s[i] === ' ' ? s[i] : GLY[Math.floor(hs(i + seed, fr) * GLY.length)];
  return o;
}
const fmtN = v => Math.round(v).toLocaleString('en-US');
const hms = s => { s = Math.max(0, Math.floor(s)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':'); };

/* ---------- marks ---------- */
function rrect(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function plate(x, y, w, h, a = 0.85, r = 4, col = NEU('#0E130F')) { if (a <= 0.003) return; ga(a); c.fillStyle = col; rrect(x, y, w, h, r); c.fill(); }
function chip(str, x, y, o = {}) {                          // a small labelled tag on a black plate, anchored at its left baseline
  const st = Object.assign(mono(o.size || 11, o.color || COL.fg, o.ls === undefined ? 1.5 : o.ls), { alpha: o.alpha === undefined ? 1 : o.alpha });
  const w = tw(str, st), p = o.pad || 7, h = (o.size || 11) + 2 * p - 2, x0 = o.align === 'center' ? x - w / 2 - p : o.align === 'right' ? x - w - p * 2 : x;
  plate(x0, y - (o.size || 11) - p + 2, w + 2 * p, h, (o.plate === undefined ? 0.9 : o.plate) * st.alpha, 3, o.bg || NEU('#0E130F'));
  if (o.stroke) { ga(st.alpha * 0.9); c.strokeStyle = o.stroke; c.lineWidth = 1; rrect(x0, y - (o.size || 11) - p + 2, w + 2 * p, h, 3); c.stroke(); }
  line(str, x0 + p, y, st);
  return w + 2 * p;
}
function glowLine(pts, col, lw, a, glow = 3.4) {
  if (a <= 0.003 || pts.length < 2) return;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col;
  for (const [w, k] of [[lw * glow, 0.2], [lw, 1]]) { ga(a * k); c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
  c.lineCap = 'butt'; c.lineJoin = 'miter';
}
function dot(x, y, r, col, a = 1, glow = 0) {
  if (a <= 0.003 || r <= 0.05) return;
  if (glow) { const g = c.createRadialGradient(x, y, 0, x, y, r * glow); g.addColorStop(0, rgba(col, 0.45)); g.addColorStop(1, rgba(col, 0)); ga(a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * glow, 0, TAU); c.fill(); }
  ga(a); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function ringAt(x, y, r, col, a, lw = 1.4) { if (a <= 0.003 || r <= 0) return; ga(a); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
// the attack: bright orange, a glow, and a pulse (never colour alone)
function attackDot(x, y, r, a, T, period = 1.0) {
  dot(x, y, r, COL.orange, a, 3.2);
  const p = ((T % period) + period) % period / period; ringAt(x, y, r + 16 * eo3(p), COL.orange, a * (1 - p) * 0.8, 1.4);
}
// a break: darker red, and always a shape (a cross)
function cross(x, y, s, a, lw = 2) {
  if (a <= 0.003) return;
  ga(a); c.strokeStyle = COL.red; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.lineCap = 'butt';
}
function dashed(pts, col, lw, a, dash = [5, 5]) { if (a <= 0.003) return; ga(a); c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(dash); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); c.setLineDash([]); }
function vignette(a = 0.6) { const g = c.createRadialGradient(800, 450, 300, 800, 450, 980); g.addColorStop(0, rgba(NEU('#090F0B'), 0)); g.addColorStop(1, `rgba(0,0,0,${a})`); ga(1); c.fillStyle = g; c.fillRect(0, 0, SW, SH); }

/* ---------- a small 3D camera: x right, y down, z forward. yaw turns about y, pitch about x (positive looks down) ---------- */
function cam3(pos, yaw, pitch, f = 1100, cx = 800, cy = 450, roll = 0) {
  const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), spi = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const P = p => {
    const dx = p[0] - pos[0], dy = p[1] - pos[1], dz = p[2] - pos[2];
    const X = cy_ * dx - sy * dz, Z1 = sy * dx + cy_ * dz;
    const Y = cp * dy - spi * Z1, Z = spi * dy + cp * Z1;
    if (Z <= 0.05) return null;
    const x = f * X / Z, y = f * Y / Z;
    return [cx + cr * x - sr * y, cy + sr * x + cr * y, Z];
  };
  return { P, pos, yaw, pitch, f };
}
function poly(pts) { if (pts.some(p => !p)) return false; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); return true; }
// set an affine transform that maps a plane's local (u, v) to the screen near a point: from the projected origin and unit steps
// composed with the current transform, so a 3D scene can itself be moved, scaled or faded as a whole
function planeXf(o, ou, ov) { c.transform(ou[0] - o[0], ou[1] - o[1], ov[0] - o[0], ov[1] - o[1], o[0], o[1]); }
// the convex hull of projected points (a cylinder's silhouette is the hull of its two rims, from any angle)
function hull(P) {
  const pts = P.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// draw fn in a plane of the world, so a label lies on its object: origin (world), the plane's right and down axes (world unit
// vectors) and its scale (world units per px). Local (0, 0) is the origin. An affine fit at the origin: keep labels short
function onPlane(cm, o, ux, vy, s, fn) {
  const O = cm.P(o), U = cm.P([o[0] + ux[0] * s, o[1] + ux[1] * s, o[2] + ux[2] * s]), V = cm.P([o[0] + vy[0] * s, o[1] + vy[1] * s, o[2] + vy[2] * s]);
  if (!O || !U || !V) return; c.save(); planeXf(O, U, V); fn(); c.restore();
}
// an offscreen layer, composited with a filter (depth of field, rack focus): fn draws with the usual helpers into the layer
let OFF = null;
function layer(fn, filter, alpha = 1) {
  const main = c, cv = main.canvas;
  if (!OFF || OFF.width !== cv.width || OFF.height !== cv.height) { OFF = document.createElement('canvas'); OFF.width = cv.width; OFF.height = cv.height; }
  const o = OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, OFF.width, OFF.height);
  o.setTransform(main.getTransform()); c = o;
  try { fn(); } finally { c = main; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = cl(alpha) * GA; if (filter) c.filter = filter; c.drawImage(OFF, 0, 0); c.restore();
}
