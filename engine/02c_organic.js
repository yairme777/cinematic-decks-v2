/* =============================================================================
   Organic forms and light (the vocabulary beyond glass boxes): smooth noise, splines, lit ribbons and tubes, lit orbs,
   particle swarms that gather into shapes and morph, terrain as ridge lines, force-laid networks, light cones.
   Every function is a pure function of its inputs (noise is hashed, layouts are computed once at build time), so frames
   stay seekable and holds stay still. Pair them with a look (02d_look.js) for the finish: bloom, haze, grain.
   ========================================================================== */
// ---------- smooth noise: hashed lattice, quintic fade; outputs -1..1 ----------
const _fade = t => t * t * t * (t * (t * 6 - 15) + 10);
function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = _fade(x - xi), v = _fade(y - yi);
  return lp(lp(hs(xi, yi), hs(xi + 1, yi), u), lp(hs(xi, yi + 1), hs(xi + 1, yi + 1), u), v) * 2 - 1;
}
function noise3(x, y, z) {
  const zi = Math.floor(z), w = _fade(z - zi), n = k => noise2(x + k * 31.7, y - k * 17.3);
  return lp(n(zi), n(zi + 1), w);
}
// fractal sum (octaves of noise2): terrain, nebulae, drift
function fbm2(x, y, oct = 4) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * noise2(x * f + i * 7.1, y * f - i * 3.3); n += a; a *= 0.5; f *= 2.03; } return s / n; }
// curl of a noise field: a divergence-free drift (particles swirl like smoke instead of jittering)
function curl2(x, y, t, e = 0.01) {
  const n = (a, b) => noise3(a, b, t);
  return [(n(x, y + e) - n(x, y - e)) / (2 * e), -(n(x + e, y) - n(x - e, y)) / (2 * e)];
}

// ---------- splines ----------
// Catmull-Rom through points (2D or 3D), seg samples per span: smooth curves through a few control points
function catmull(pts, seg = 10) {
  if (pts.length < 3) return pts.slice();
  const out = [], D = pts[0].length;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t, q = [];
      for (let d = 0; d < D; d++) q.push(0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3));
      out.push(q);
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
// the first f (0..1) of a polyline by length, the end point interpolated (draw-on without stepping)
function polyPart(pts, f) {
  if (f >= 1) return pts; if (f <= 0 || pts.length < 2) return pts.slice(0, 1);
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let want = L * f; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { if (want <= seg[i - 1]) { const k = seg[i - 1] ? want / seg[i - 1] : 0; out.push(pts[i - 1].map((v, d) => lp(v, pts[i][d], k))); return out; } want -= seg[i - 1]; out.push(pts[i]); }
  return out;
}
// a point at fraction f along a polyline (by length), interpolated
function polyAt(pts, f) { const p = polyPart(pts, cl(f)); return p[p.length - 1]; }

// ---------- lit ribbons and tubes (screen space) ----------
// pts: screen points; w: width in px or w(t) for t 0..1 along the path. o.tube: shaded like a tube lit from o.light
// (a darker edge, the body, a bright core offset toward the light); o.glow: a soft halo underneath; o.fade: the far end
// fades out (a trail). Gradients follow the path's chord.
function ribbonPath(pts, w, col, a = 1, o = {}) {
  if (a <= 0.003 || pts.length < 2) return;
  const n = pts.length, W = typeof w === 'function' ? w : () => w, L = [], Rr = [];
  for (let k = 0; k < n; k++) {
    const p = pts[Math.max(0, k - 1)], q = pts[Math.min(n - 1, k + 1)], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, hw = W(k / (n - 1)) / 2;
    L.push([pts[k][0] - dy / m * hw, pts[k][1] + dx / m * hw]); Rr.push([pts[k][0] + dy / m * hw, pts[k][1] - dx / m * hw]);
  }
  const shape = () => { c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let k = 1; k < n; k++) c.lineTo(L[k][0], L[k][1]); for (let k = n - 1; k >= 0; k--) c.lineTo(Rr[k][0], Rr[k][1]); c.closePath(); };
  const along = (c0, c1) => { const g = c.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const tail = o.fade ? 0 : 1;
  if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; ga(a * 0.5); c.strokeStyle = along(rgba(col, 0.35), rgba(col, 0.35 * tail)); c.lineWidth = W(0.5) + o.glow * 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); }
  if (o.tube) {
    ga(a); c.fillStyle = along(mix(col, COL.bg, 0.55), rgba(mix(col, COL.bg, 0.55), tail)); shape(); c.fill();
    // the body, narrower, then the core toward the light
    const core = (k0, wk, cc, aa) => { const C = pts.map((p, k) => { const s = k0 * W(k / (n - 1)) / 2, P0 = L[k], P1 = Rr[k]; return [lp(P0[0], P1[0], 0.5 + s / (W(k / (n - 1)) || 1)), lp(P0[1], P1[1], 0.5 + s / (W(k / (n - 1)) || 1))]; });
      ga(aa); c.strokeStyle = along(cc, rgba(cc, tail)); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(0.8, W(0.5) * wk); c.beginPath(); C.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    core(0, 0.62, col, a * 0.95);
    core(-(o.light || 0.32), 0.2, mix(col, '#FFFFFF', 0.6), a * 0.9);
  } else { ga(a); c.fillStyle = along(rgba(col, 1), rgba(col, tail)); shape(); c.fill(); }
}

// ---------- lit orbs: a sphere with a key light, a rim and a halo ----------
// o.light: the key light's direction on screen (default from the upper left); o.halo: halo radius in r; o.rim: rim light
function orb(x, y, r, col, a = 1, o = {}) {
  if (a <= 0.003 || r <= 0.3) return;
  const lx = (o.light || [-0.45, -0.55])[0], ly = (o.light || [-0.45, -0.55])[1];
  if (o.halo !== 0) { const hr = r * (o.halo || 2.6), g = c.createRadialGradient(x, y, r * 0.6, x, y, hr); g.addColorStop(0, rgba(col, 0.28)); g.addColorStop(1, rgba(col, 0));
    c.save(); c.globalCompositeOperation = 'lighter'; ga(a); c.fillStyle = g; c.beginPath(); c.arc(x, y, hr, 0, TAU); c.fill(); c.restore(); }
  const g = c.createRadialGradient(x + lx * r * 0.55, y + ly * r * 0.55, r * 0.05, x, y, r);
  g.addColorStop(0, mix(col, '#FFFFFF', 0.72)); g.addColorStop(0.35, col); g.addColorStop(1, mix(col, COL.bg, 0.72));
  ga(a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  if (o.rim !== false) { ga(a * 0.7); c.strokeStyle = rgba(mix(col, '#FFFFFF', 0.4), 0.8); c.lineWidth = Math.max(0.8, r * 0.07); c.beginPath(); c.arc(x, y, r * 0.96, Math.atan2(-ly, -lx) - 1.1, Math.atan2(-ly, -lx) + 1.1); c.stroke(); }
}

// ---------- shapes as point sets (for swarms and clouds) ----------
// kind: 'ring' | 'disc' | 'spiral' | 'line' | 'cloud' | 'grid' | 'arc' | 'wave'; centred on o.x, o.y with radius o.r
// (or width o.w, height o.h); deterministic for a seed. 'sphere' returns 3D points (o.r) for a camera.
function shapePts(kind, n, o = {}) {
  const x = o.x === undefined ? 800 : o.x, y = o.y === undefined ? 450 : o.y, r = o.r || 200, s = o.seed || 1, out = [];
  for (let i = 0; i < n; i++) {
    const a = hs(i, s), b = hs(i + 77, s * 3.1), t = i / Math.max(1, n - 1);
    if (kind === 'ring') { const f = t * TAU + b * 0.02; out.push([x + r * Math.cos(f) * (1 + (a - 0.5) * 0.06), y + r * Math.sin(f) * (o.flat || 1) * (1 + (a - 0.5) * 0.06)]); }
    else if (kind === 'disc') { const f = i * 2.39996, rr = r * Math.sqrt((i + 0.5) / n); out.push([x + rr * Math.cos(f), y + rr * Math.sin(f) * (o.flat || 1)]); }
    else if (kind === 'spiral') { const f = t * TAU * (o.turns || 3), rr = r * Math.sqrt(t); out.push([x + rr * Math.cos(f) + (a - 0.5) * 6, y + rr * Math.sin(f) * (o.flat || 1) + (b - 0.5) * 6]); }
    else if (kind === 'line') { out.push([x - (o.w || r * 2) / 2 + t * (o.w || r * 2) + (a - 0.5) * 4, y + (b - 0.5) * (o.h || 8)]); }
    else if (kind === 'grid') { const cols = o.cols || Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), cx = i % cols, cy = Math.floor(i / cols), W = o.w || r * 2, H = o.h || r * 2;
      out.push([x - W / 2 + (cols > 1 ? cx / (cols - 1) : 0.5) * W, y - H / 2 + (rows > 1 ? cy / (rows - 1) : 0.5) * H]); }
    else if (kind === 'arc') { const f = lp(o.a0 || -Math.PI, o.a1 || 0, t); out.push([x + r * Math.cos(f) + (a - 0.5) * 8, y + r * Math.sin(f) + (b - 0.5) * 8]); }
    else if (kind === 'wave') { const W = o.w || r * 2; out.push([x - W / 2 + t * W, y + Math.sin(t * TAU * (o.k || 2)) * (o.h || 60) + (a - 0.5) * 10]); }
    else if (kind === 'sphere') { const zz = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - zz * zz), f = i * 2.39996; out.push([r * rr * Math.cos(f), r * zz, r * rr * Math.sin(f)]); }
    else { const g1 = Math.sqrt(-2 * Math.log(a + 1e-6)) * Math.cos(TAU * b), g2 = Math.sqrt(-2 * Math.log(a + 1e-6)) * Math.sin(TAU * b); out.push([x + g1 * r * 0.45, y + g2 * r * 0.45 * (o.flat || 1)]); }
  }
  return out;
}
// ---------- swarms: n particles travelling from shape A to shape B ----------
// Each particle leaves after its own delay (stagger), arcs on a curl-noise swirl that peaks mid-flight (swirl px), and
// lands exactly on its target (k = 1). T drives a small idle drift (put it on restClock so holds are still).
// Returns [x, y, e] per particle (e: its own progress, 0..1).
function swarm(A, B, k, T = 0, o = {}) {
  const n = o.n || Math.max(A.length, B.length), st = o.stagger === undefined ? 0.35 : o.stagger, sw = o.swirl === undefined ? 80 : o.swirl, dr = o.drift === undefined ? 2.5 : o.drift, out = [];
  for (let i = 0; i < n; i++) {
    const a = A[i % A.length], b = B[i % B.length], d = hs(i, o.seed || 5) * st, e = (o.ease || eio3)(cl((k - d) / (1 - st)));
    const bend = Math.sin(Math.PI * e), cu = sw ? curl2(a[0] * 0.004 + i * 0.013, a[1] * 0.004, (o.seed || 5) + e * 0.8) : [0, 0];
    const idle = dr ? [noise2(i * 0.37, T * 0.35) * dr, noise2(i * 0.53 + 9, T * 0.35) * dr] : [0, 0];
    out.push([lp(a[0], b[0], e) + cu[0] * sw * bend + idle[0], lp(a[1], b[1], e) + cu[1] * sw * bend + idle[1], e]);
  }
  return out;
}
// draw particles as soft points, additive (crowds read as light, not as dots on paper)
function drawSwarm(P, col, r = 1.6, a = 1, o = {}) {
  if (a <= 0.003) return;
  c.save(); c.globalCompositeOperation = o.blend || 'lighter';
  const cols = o.cols;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], rr = r * (0.6 + 0.8 * hs(i, 11)), aa = a * (0.45 + 0.55 * hs(i, 12)) * (o.alphaAt ? o.alphaAt(p, i) : 1); if (aa <= 0.003) continue;
    ga(aa); c.fillStyle = cols ? cols[i % cols.length] : col; c.beginPath(); c.arc(p[0], p[1], rr, 0, TAU); c.fill();
    if (o.glow && i % 3 === 0) { ga(aa * 0.18); c.beginPath(); c.arc(p[0], p[1], rr * o.glow, 0, TAU); c.fill(); }
  }
  c.restore();
}

// ---------- terrain as ridge lines (far to near, each ridge hides the ones behind it) ----------
// cm: an orbit camera; o: { x0, x1, z0, z1, rows, cols, h(x, z) (height, up is negative y), col, lw, fill (the floor
// colour that occludes), fog (depth at which ridges fade), glowAt(x, z) 0..1 (lit parts, e.g. a path or a clue) }
function ridges(cm, o) {
  const rows = o.rows || 46, cols = o.cols || 90, h = o.h || ((x, z) => -1.2 * Math.max(0, fbm2(x * 0.18, z * 0.18) + 0.25)), col = o.col || COL.soft;
  for (let r = rows - 1; r >= 0; r--) {
    const z = lp(o.z0, o.z1, r / (rows - 1)), pts = [];
    for (let i = 0; i <= cols; i++) { const x = lp(o.x0, o.x1, i / cols), p = cm.P([x, h(x, z), z]); if (p) pts.push([p[0], p[1], p[2], x]); }
    if (pts.length < 2) continue;
    const fogA = o.fog ? cl(1 - pts[Math.floor(pts.length / 2)][2] / o.fog) : 1; if (fogA <= 0.01) continue;
    // occlude: fill below the ridge with the floor colour
    ga(1); c.fillStyle = o.fill || COL.bg; c.beginPath(); c.moveTo(pts[0][0], 960); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts[pts.length - 1][0], 960); c.closePath(); c.fill();
    ga((o.a === undefined ? 1 : o.a) * fogA * 0.85); c.strokeStyle = col; c.lineWidth = o.lw || 1.1; c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
    if (o.glowAt) {                                           // lit stretches: a brighter, glowing pass where glowAt > 0
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 1; k < pts.length; k++) { const g = o.glowAt(pts[k][3], z); if (g <= 0.02) continue; ga(g * fogA); c.strokeStyle = o.glowCol || COL.teal; c.lineWidth = (o.lw || 1.1) + 1.4 * g; c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k][0], pts[k][1]); c.stroke(); }
      c.restore();
    }
  }
}

// ---------- networks: a force-directed layout computed once (deterministic) ----------
// n nodes, edges [[i, j], ...]; returns n points in -1..1 (spread evenly, linked nodes close). Call at build time.
function forceLayout(n, edges, seed = 3, iters = 260) {
  const P = Array.from({ length: n }, (_, i) => [hs(i, seed) * 2 - 1, hs(i, seed + 9) * 2 - 1]), k = Math.sqrt(4 / n);
  for (let it = 0; it < iters; it++) {
    const D = P.map(() => [0, 0]), temp = 0.1 * (1 - it / iters);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) || 1e-3, f = k * k / d; D[i][0] += dx / d * f; D[i][1] += dy / d * f; D[j][0] -= dx / d * f; D[j][1] -= dy / d * f; }
    for (const [i, j] of edges) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) || 1e-3, f = d * d / k; D[i][0] -= dx / d * f; D[i][1] -= dy / d * f; D[j][0] += dx / d * f; D[j][1] += dy / d * f; }
    for (let i = 0; i < n; i++) { const d = Math.hypot(D[i][0], D[i][1]) || 1; P[i][0] += D[i][0] / d * Math.min(d, temp); P[i][1] += D[i][1] / d * Math.min(d, temp); P[i][0] -= P[i][0] * 0.01; P[i][1] -= P[i][1] * 0.01; }
  }
  const m = Math.max(...P.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1])))) || 1;
  return P.map(p => [p[0] / m, p[1] / m]);
}
// a soft curved edge between two screen points (a quadratic bowed by bend, sign = side)
function curvePts(p, q, bend = 0.2, n = 24) {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], cx = mx - dy * bend, cy = my + dx * bend, out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * p[0] + 2 * s * t * cx + t * t * q[0], s * s * p[1] + 2 * s * t * cy + t * t * q[1]]); }
  return out;
}

// ---------- light ----------
// a cone of light (a beam, god rays): from (x, y) toward angle ang, half-spread spr (rad), length len; additive
function lightCone(x, y, ang, spr, len, col, a = 1) {
  if (a <= 0.003) return;
  const g = c.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, rgba(col, 0.5)); g.addColorStop(0.4, rgba(col, 0.16)); g.addColorStop(1, rgba(col, 0));
  c.save(); c.globalCompositeOperation = 'lighter'; ga(a); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, len, ang - spr, ang + spr); c.closePath(); c.fill(); c.restore();
}
// a pool of light (a lamp on a surface, a glow behind a subject); additive
function lightPool(x, y, r, col, a = 1, flat = 1) {
  if (a <= 0.003) return;
  c.save(); c.translate(x, y); c.scale(1, flat); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(col, 0.42)); g.addColorStop(0.5, rgba(col, 0.12)); g.addColorStop(1, rgba(col, 0));
  c.globalCompositeOperation = 'lighter'; ga(a); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
}
