/* ===== 06_building: the four-storey headquarters, a shared kit (the four-storey building recipe) =====
   The company's headquarters as four storeys stacked straight up (floor 4, dispatch, at the top; floor 1, the server room, at
   the ground), two lifts at the front corners, a roof, and an x-ray cross-section, drawn with the isometric kit that runs
   LIB.factory (an orthographic renderer with a depth-sorted solids flush, flat-shaded graphite equipment). The attack goes
   down through it: one shared draw function, BLDG.draw(view, state), so every scene that shows the building draws it the
   same way (pitfall 1), and a frame is a pure function of the view and the state (no state between frames; stations are
   built once and reused through the kit's static cache, which never changes a solid after it is built).
   The kit below is library/04_m_factory.js's KIT closure sliced by a script (asserted cuts and patches): the gate, bot,
   chip, placement and extra-furniture builders and the terrace floor pass are left out; solids carry the storey they were
   built on (MCS.fl) and a highlight tag (MCS.hot), and mcFlush takes a filter, so the building draws one storey at a time.
   Units: kit units (a storey is 760 high), x along the building, y from the back wall (-362) to the front (520), z up.
   A view is { yaw, pitch, tx, ty, tz, s } in degrees (the kit's sort needs a yaw strictly between 0 and 90 and a pitch above 0).
   Built for the incident-response reference deck (treatment.md, section 4.2); the API is listed at the end of this file. */
const BLDG = (() => {
  // a hex mix with a hex result (the kit's colour maths parses hex only), as in LIB.factory
  const fxMix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => Math.round(lp(A[i], B[i], cl(u))).toString(16).padStart(2, '0')).join('').toUpperCase(); };
/* ---- the isometric kit (sliced from library/04_m_factory.js; see the header) ---- */
/* ---- shim: the few engine names the kit uses, copied from the kit's own engine (never mapped to the film engine's
   same-named functions, which behave differently). Everything here is pure; nothing touches the host's transform. ---- */
const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
const clamp = (x, lo = 0, hi = 1) => (x < lo ? lo : x > hi ? hi : x);
const lerp = (a, c, u) => a + (c - a) * u;
const prog = (t, t0, dur) => clamp((t - t0) / dur);
const E = {
  in2: x => x * x, in3: x => x * x * x, out2: x => 1 - (1 - x) * (1 - x), out3: x => 1 - (1 - x) ** 3, out4: x => 1 - (1 - x) ** 4,
  io2: x => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2), io3: x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
};
function h32(x) { x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return x >>> 0; }
const hash = (s, n) => h32(h32(s | 0) ^ Math.imul(n | 0, 0x9E3779B1)) / 4294967296;
const hash2 = (s, a, b) => h32(h32(h32(s | 0) ^ Math.imul(a | 0, 0x85EBCA6B)) ^ Math.imul(b | 0, 0xC2B2AE35)) / 4294967296;
function vn1(s, x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(s, i), hash(s, i + 1), u) * 2 - 1; }
function vn2(s, x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(s, i, j), hash2(s, i + 1, j), ux), lerp(hash2(s, i, j + 1), hash2(s, i + 1, j + 1), ux), uy) * 2 - 1;
}
const _rgb = new Map();
function rgb(hex) {
  let v = _rgb.get(hex); if (v) return v;
  const h = hex.replace('#', ''); const f = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  v = [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]; _rgb.set(hex, v); return v;
}
const A = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
function mix(h1, h2, u) { const a = rgb(h1), b = rgb(h2); return '#' + [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], u)).toString(16).padStart(2, '0')).join(''); }
function hull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// the film's context, read through a getter defined here (outside every kit function, so the kit's own local `c` never shadows it); R.cam.z is 1: the zoom lives in MCV.s
const R = { get ctx() { return c; }, cam: { z: 1 }, q: 1 };
const w2s = (x, y) => [x, y];

/* ---------- 1 · colours and materials ---------- */
const MCC = { ground: COL.bg, panel: NEU('#121613'), rule: NEU('#2A302B'), text: NEU('#EBEEEC'), text2: NEU('#AAAFAA'), graphite: NEU('#828883'), data: COL.sec, ok: COL.green, hold: COL.red, deny: COL.orange, paper: '#EDE7D9', paperInk: NEU('#141915'), panel2: NEU('#1A201B'), rule2: NEU('#434943'), paper2: '#F4F0E4' };
const mcLit = c => [mix(c, '#FFFFFF', 0.2), mix(c, '#000000', 0.52)];
const MC_MAT = {                                   // [light end, dark end]: a face takes a mix of the two by its tone (top 0.98, left 0.73, right 0.33)
  slate: [NEU('#878D87'), NEU('#2D322D')], steel: [NEU('#A6ACA7'), NEU('#424843')], steel2: [NEU('#808580'), NEU('#353A35')], iron: [NEU('#5C625D'), NEU('#222722')], floor: [NEU('#343A35'), NEU('#151A16')],
  black: [NEU('#292F2A'), NEU('#0B0D0B')], wall: [NEU('#4A504B'), NEU('#1D221D')], white: [NEU('#D7DCD7'), NEU('#727872')], glass: [fxMix(NEU('#A7ADA8'), COL.sec, 0.50), fxMix(NEU('#0C0F0D'), COL.sec, 0.33)], card: [NEU('#EBEEEC'), NEU('#898F8A')],
  data: mcLit(MCC.data), ok: mcLit(MCC.ok), hold: mcLit(MCC.hold), deny: mcLit(MCC.deny), graphite: mcLit(MCC.graphite),
};
MC_MAT.blue = MC_MAT.data; MC_MAT.amber = MC_MAT.hold; MC_MAT.green = MC_MAT.ok; MC_MAT.crim = MC_MAT.deny;
const MC_P = {
  ground: MCC.ground, edge: rgba(NEU('#070907'), 0.62), shadow: rgba(NEU('#040504'), 0.40), dash: rgba(NEU('#AAAFAA'), 0.55), ink: MCC.text,
  floorTop: NEU('#1E231E'), floorSide: NEU('#121613'), seam: NEU('#0F120F'), seam2: NEU('#2E342F'), zone: fxMix(NEU('#1D231E'), COL.teal, 0.1),
  lampOff: { green: fxMix(NEU('#262B27'), COL.green, 0.2), crim: fxMix(NEU('#262B27'), COL.orange, 0.22), amber: fxMix(NEU('#262B27'), COL.red, 0.22), blue: fxMix(NEU('#0D100D'), COL.sec, 0.31), data: fxMix(NEU('#0D100D'), COL.sec, 0.31), ok: fxMix(NEU('#262B27'), COL.green, 0.2), hold: fxMix(NEU('#262B27'), COL.red, 0.22), deny: fxMix(NEU('#262B27'), COL.orange, 0.22) },
};
const mcPal = () => MC_P;
const MC_TONE = new Map();
// A face colour: mix between the material's dark end and its light end by tone v (0..1), cached.
function mcTone(mat, v) {
  const q = Math.round(clamp(v) * 48), key = (typeof mat === 'string' ? mat : mat.join()) + q;
  let c = MC_TONE.get(key); if (c) return c;
  const m = typeof mat === 'string' ? MC_MAT[mat] : mat; c = mix(m[1], m[0], q / 48); MC_TONE.set(key, c); return c;
}
const MC_LIGHT = (() => { const l = Math.hypot(-0.30, 0.42, 0.86); return [-0.30 / l, 0.42 / l, 0.86 / l]; })();
// the one safe rectangle for plates: clear of the chapter strip, the title and footer, the beat dots and the mini-map (stage px)
const MC_SAFE = { x0: 24, y0: 58, x1: SW - 24, y1: 812, excl: [[SW - 214, 0, SW, 128]] };

/* ---------- 2 · easing and keyframe tracks ---------- */
const mcE = x => E.io3(clamp(x));              // cubic ease-in-out: the whole floor moves on this, never on a rough overshoot
const mcEo = x => E.out3(clamp(x));            // ease-out: starts with speed (a beat that must show movement at once)
// A small settle after a move: a damped wobble that is exactly zero before the move ends and after the window, so a hold is still.
function mcSettle(t, t1, amp = 0.045, win = 0.5, f = 3.2) { const d = t - t1; return d <= 0 || d >= win ? 0 : amp * Math.sin(d * f * TAU) * (1 - d / win) ** 2; }
// A piecewise value: v0, then moves [t0, t1, value, ease?]. Between moves it holds exactly, so every hold is still.
function mcTrack(v0, moves) {
  return t => {
    let v = v0;
    for (let i = 0; i < moves.length; i++) {
      const [a, b, to, ez] = moves[i];
      if (t >= b) { v = to; continue; }
      if (t <= a) return v;
      return lerp(v, to, (ez || mcE)((t - a) / (b - a)));
    }
    return v;
  };
}
const MC_ISO = Math.atan(1 / Math.SQRT2);
const MCV = { yaw: 0.6, pitch: 0.55, tx: 0, ty: 0, tz: 0, s: 1, cY: 1, sY: 0, cP: 1, sP: 0 };
function mcSetView(v) { Object.assign(MCV, v); MCV.cY = Math.cos(MCV.yaw); MCV.sY = Math.sin(MCV.yaw); MCV.cP = Math.cos(MCV.pitch); MCV.sP = Math.sin(MCV.pitch); }
function mcP(x, y, z) {
  const dx = x - MCV.tx, dy = y - MCV.ty, dz = z - MCV.tz, xr = dx * MCV.cY - dy * MCV.sY, yr = dx * MCV.sY + dy * MCV.cY;
  return [SW / 2 + MCV.s * xr, SH / 2 + MCV.s * (yr * MCV.sP - dz * MCV.cP), yr * MCV.cP + dz * MCV.sP];
}
// stage px (after the engine zoom) of a world point: where a callout leader lands
function mcStage(x, y, z) { const p = mcP(x, y, z); return w2s(p[0], p[1]); }
// the stage rect (after the zoom z) of a set of world points seen from a view: portals, keep-outs
function mcRectOf(pts, view, zoom) {
  const keep = Object.assign({}, MCV); mcSetView(view); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) { const q = mcP(p[0], p[1], p[2]), sx = (q[0] - SW / 2) * zoom + SW / 2, sy = (q[1] - SH / 2) * zoom + SH / 2; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
  mcSetView(keep); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
const mcBoxPts = b => { const o = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) o.push([x, y, z]); return o; };
// A lane is a polyline of right-angle turns with small radii, sampled once: { p: [[x, y]...], cum, L, at(d) }
function mcPath(pts, r = 40) {
  const out = [pts[0].slice()];
  for (let i = 1; i < pts.length - 1; i++) {
    const A_ = pts[i - 1], P = pts[i], B_ = pts[i + 1], la = Math.hypot(A_[0] - P[0], A_[1] - P[1]), lb = Math.hypot(B_[0] - P[0], B_[1] - P[1]), rr = Math.min(r, la / 2, lb / 2);
    const a = [P[0] + (A_[0] - P[0]) * rr / la, P[1] + (A_[1] - P[1]) * rr / la], b = [P[0] + (B_[0] - P[0]) * rr / lb, P[1] + (B_[1] - P[1]) * rr / lb];
    for (let k = 0; k <= 6; k++) { const u = k / 6, v = 1 - u; out.push([v * v * a[0] + 2 * u * v * P[0] + u * u * b[0], v * v * a[1] + 2 * u * v * P[1] + u * u * b[1]]); }
  }
  out.push(pts[pts.length - 1].slice());
  const cum = [0]; for (let k = 1; k < out.length; k++) cum.push(cum[k - 1] + Math.hypot(out[k][0] - out[k - 1][0], out[k][1] - out[k - 1][1]));
  const L = cum[cum.length - 1];
  const at = d => {                              // position and unit tangent at distance d along the lane
    d = clamp(d, 0, L); let k = 1; while (k < out.length - 1 && cum[k] < d) k++;
    const seg = (cum[k] - cum[k - 1]) || 1, f = (d - cum[k - 1]) / seg, a = out[k - 1], b = out[k], tx = (b[0] - a[0]) / seg, ty = (b[1] - a[1]) / seg;
    return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), tx, ty, a: Math.atan2(ty, tx) };
  };
  return { p: out, cum, L, at };
}
/* ---------- 5 · solids: convex polyhedra with outward-wound faces, plus rigid transforms ---------- */
const MCS = { list: [], off: [0, 0, 0], tint: null, fl: 0, hot: 0 };          // fl, hot: the storey and the highlight the builders are working on (BLDG)
function mcBegin() { MCS.list.length = 0; MCS.off = [0, 0, 0]; MCS.fl = 0; MCS.hot = 0; }
// a solid: verts [[x,y,z]...], faces [[i,...]...] counter-clockwise seen from outside, mat (name or [light, dark]),
// o {smooth, col (emissive), a (alpha), flat (a decal: no edge), wire (outline only, o.col), paint (fn drawn on the face plane after it), z (sort priority)}
function mcMk(verts, faces, mat, o = {}) {
  const off = MCS.off, v = off[0] || off[1] || off[2] ? verts.map(p => [p[0] + off[0], p[1] + off[1], p[2] + off[2]]) : verts;
  let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (const p of v) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2]; }
  if (o.pO && (off[0] || off[1] || off[2])) o = Object.assign({}, o, { pO: [o.pO[0] + off[0], o.pO[1] + off[1], o.pO[2] + off[2]] });
  const s = { v, f: faces, mat, o, lo: [x0, y0, z0], hi: [x1, y1, z1], fl: MCS.fl, hot: MCS.hot }; MCS.list.push(s); return s;
}
const MC_BOXF = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
function mcBoxV(x0, y0, z0, x1, y1, z1) { return [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]; }
function mcBox(x0, y0, z0, x1, y1, z1, mat, o) { return mcMk(mcBoxV(x0, y0, z0, x1, y1, z1), MC_BOXF, mat, o); }
function mcBoxC(cx, cy, cz, hx, hy, hz, mat, o) { return mcBox(cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz, mat, o); }
// vertical prism of a convex polygon (counter-clockwise seen from +z)
function mcPrism(poly, z0, z1, mat, o) {
  const n = poly.length, v = [], f = [];
  for (const p of poly) v.push([p[0], p[1], z0]); for (const p of poly) v.push([p[0], p[1], z1]);
  f.push(Array.from({ length: n }, (_, i) => n + i)); f.push(Array.from({ length: n }, (_, i) => n - 1 - i));
  for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
  return mcMk(v, f, mat, o);
}
// an open band: only the side faces over an open polyline (counter-clockwise, outward): a visor, a trim ring. Never closed, so nothing hidden is ever painted.
function mcBand(poly, z0, z1, mat, o) {
  const n = poly.length, v = [], f = [];
  for (const p of poly) v.push([p[0], p[1], z0]); for (const p of poly) v.push([p[0], p[1], z1]);
  for (let i = 0; i + 1 < n; i++) f.push([i, i + 1, n + i + 1, n + i]);
  return mcMk(v, f, mat, o);
}
// prism of a polygon lying in the plane perpendicular to an axis ('x': polygon in (y,z); 'y': in (z,x); 'z': in (x,y)), from a0 to a1 along the axis
function mcPrismA(axis, poly, a0, a1, mat, o) {
  if (axis === 'z') return mcPrism(poly, a0, a1, mat, o);
  const n = poly.length, v = [], f = [], at = (p, a) => (axis === 'x' ? [a, p[0], p[1]] : [p[1], a, p[0]]);
  for (const p of poly) v.push(at(p, a0)); for (const p of poly) v.push(at(p, a1));
  f.push(Array.from({ length: n }, (_, i) => n + i)); f.push(Array.from({ length: n }, (_, i) => n - 1 - i));
  for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
  return mcMk(v, f, mat, o);
}
const mcNgon = (cx, cy, r, n = 16, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + i / n * TAU) * r, cy + Math.sin(a0 + i / n * TAU) * r]);
// a rounded rectangle as a counter-clockwise polygon (hx, hy half sizes along x and y, corner radius r)
function mcRRPoly(cx, cy, hx, hy, r, k = 3) {
  const p = [], C = [[hx - r, hy - r, 0], [-(hx - r), hy - r, 90], [-(hx - r), -(hy - r), 180], [hx - r, -(hy - r), 270]];
  for (const [ox, oy, a0] of C) for (let i = 0; i <= k; i++) { const a = (a0 + 90 * i / k) * DEG; p.push([cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r]); }
  return p;
}
// loft along an axis through rings [[t, r], ...] (t along the axis, r the radius): cylinders, cones, capsules, domes, knobs. dir: 'x' | 'y' | 'z' or a unit vector [ux,uy,uz]
function mcBasis(u) {
  if (u === 'z') return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; if (u === 'x') return [[0, 1, 0], [0, 0, 1], [1, 0, 0]]; if (u === 'y') return [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
  const a = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; let vx = a[1] * u[2] - a[2] * u[1], vy = a[2] * u[0] - a[0] * u[2], vz = a[0] * u[1] - a[1] * u[0]; const l = Math.hypot(vx, vy, vz); vx /= l; vy /= l; vz /= l;
  return [[vx, vy, vz], [u[1] * vz - u[2] * vy, u[2] * vx - u[0] * vz, u[0] * vy - u[1] * vx], u];
}
function mcLoft(dir, c, rings, mat, o = {}) {
  const N = o.n || 14, [bv, bw, bu] = mcBasis(dir), v = [], f = [];
  rings.forEach(([t, r]) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, ca = Math.cos(a) * r, sa = Math.sin(a) * r; v.push([c[0] + bu[0] * t + bv[0] * ca + bw[0] * sa, c[1] + bu[1] * t + bv[1] * ca + bw[1] * sa, c[2] + bu[2] * t + bv[2] * ca + bw[2] * sa]); } });
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < N; i++) f.push([k * N + i, k * N + (i + 1) % N, (k + 1) * N + (i + 1) % N, (k + 1) * N + i]);
  if (!o.nocap && rings[0][1] > 0.5) f.push(Array.from({ length: N }, (_, i) => N - 1 - i));
  if (!o.nocap && rings[rings.length - 1][1] > 0.5) { const b = (rings.length - 1) * N; f.push(Array.from({ length: N }, (_, i) => b + i)); }
  return mcMk(v, f, mat, Object.assign({ smooth: true }, o));
}
// a flat annulus on the plane z (ring light, bay ring on a desk): faces are quads between an outer and an inner ring, from a0 to a1 (radians)
function mcAnnulus(cx, cy, z, r0, r1, a0, a1, mat, o = {}) {
  const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / TAU * (o.n || 36))), v = [], f = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); v.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, z]); }
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); v.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, z]); }
  for (let i = 0; i < n; i++) f.push([i, i + 1, n + 1 + i + 1, n + 1 + i]);
  return mcMk(v, f, mat, Object.assign({ flat: true }, o));
}
// a flat decal polygon on a plane (axis: 'z' = on a floor/top at height a, 'x' = on an x-facing face at x = a, 'y' = on a y-facing face), points in plane coordinates
// ('z': [x, y]; 'x': [y, z]; 'y': [z, x]); dir +1/-1 is the facing
function mcDecal(axis, a, pts, mat, o = {}) {
  const dir = o.dir || 1, e = (o.lift === undefined ? 0.35 : o.lift) * dir, v = pts.map(p => (axis === 'z' ? [p[0], p[1], a + e] : axis === 'x' ? [a + e, p[0], p[1]] : [p[1], a + e, p[0]]));
  const poly = dir > 0 ? v : v.slice().reverse();
  return mcMk(poly, [poly.map((_, i) => i)], mat, Object.assign({ flat: true }, o));
}
// a rectangle decal on a face, wound so it faces +axis (dir -1 flips it): axis 'y': centre (cx = x, cz = z); 'x': centre (cx = y, cz = z); 'z': centre (cx = x, cz = y); w across, h up (or along y on z)
function mcPlate(axis, a, cx, cz, w, h, mat, o) {
  const pts = axis === 'y' ? [[cz - h / 2, cx - w / 2], [cz + h / 2, cx - w / 2], [cz + h / 2, cx + w / 2], [cz - h / 2, cx + w / 2]] : [[cx - w / 2, cz - h / 2], [cx + w / 2, cz - h / 2], [cx + w / 2, cz + h / 2], [cx - w / 2, cz + h / 2]];
  return mcDecal(axis, a, pts, mat, o);
}
// a screen: a quad with a painter drawn on its plane after the face. origin O, unit vectors u (the viewer's right) and v (up), size w x h in world units; the painter draws in 0..w, 0..h
function mcScreen(O, u, v, w, h, mat, paint, o = {}) {
  const lift = o.lift === undefined ? 0.6 : o.lift, nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0], P0 = [O[0] + nx * lift, O[1] + ny * lift, O[2] + nz * lift];
  const pt = (a, b) => [P0[0] + u[0] * a + v[0] * b, P0[1] + u[1] * a + v[1] * b, P0[2] + u[2] * a + v[2] * b];
  return mcMk([pt(0, 0), pt(w, 0), pt(w, h), pt(0, h)], [[0, 1, 2, 3]], mat, Object.assign({ flat: true, paint, pO: P0, pU: u, pV: v }, o));
}
// rigid transforms applied to the vertices of the solids a builder made since index `from` (so a lever, a knob or a door can be posed after being built)
function mcRot(from, axis, ang, pc) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let k = from; k < MCS.list.length; k++) {
    const s = MCS.list[k]; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    s.v = s.v.map(p => {
      let x = p[0] - pc[0], y = p[1] - pc[1], z = p[2] - pc[2];
      if (axis === 'x') { const yy = y * ca - z * sa; z = y * sa + z * ca; y = yy; } else if (axis === 'y') { const xx = x * ca + z * sa; z = -x * sa + z * ca; x = xx; } else { const xx = x * ca - y * sa; y = x * sa + y * ca; x = xx; }
      x += pc[0]; y += pc[1]; z += pc[2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; return [x, y, z];
    });
    s.lo = [x0, y0, z0]; s.hi = [x1, y1, z1];
    if (s.o.pO) {                                                   // a screen carries its plane frame: turn it with the solid
      const rv = (p, rel) => { let x = p[0] - (rel ? 0 : pc[0]), y = p[1] - (rel ? 0 : pc[1]), z = p[2] - (rel ? 0 : pc[2]);
        if (axis === 'x') { const yy = y * ca - z * sa; z = y * sa + z * ca; y = yy; } else if (axis === 'y') { const xx = x * ca + z * sa; z = -x * sa + z * ca; x = xx; } else { const xx = x * ca - y * sa; y = x * sa + y * ca; x = xx; }
        return rel ? [x, y, z] : [x + pc[0], y + pc[1], z + pc[2]]; };
      s.o = Object.assign({}, s.o, { pO: rv(s.o.pO, false), pU: rv(s.o.pU, true), pV: rv(s.o.pV, true) });
    }
  }
}
function mcMove(from, dx, dy, dz) {
  for (let k = from; k < MCS.list.length; k++) { const s = MCS.list[k]; s.v = s.v.map(p => [p[0] + dx, p[1] + dy, p[2] + dz]); s.lo = [s.lo[0] + dx, s.lo[1] + dy, s.lo[2] + dz]; s.hi = [s.hi[0] + dx, s.hi[1] + dy, s.hi[2] + dz]; if (s.o.pO) s.o = Object.assign({}, s.o, { pO: [s.o.pO[0] + dx, s.o.pO[1] + dy, s.o.pO[2] + dz] }); }
}
// grow the solids made since index `from` up from the plane z = zb (a squash in z about the floor): parts extrude up out of the floor
function mcSquash(from, zb, e) {
  if (e >= 0.999) return;
  if (e <= 0.015) { MCS.list.length = from; return; }
  for (let k = from; k < MCS.list.length; k++) { const s = MCS.list[k]; s.v = s.v.map(p => [p[0], p[1], zb + (p[2] - zb) * e]); s.lo = [s.lo[0], s.lo[1], zb + (s.lo[2] - zb) * e]; s.hi = [s.hi[0], s.hi[1], zb + (s.hi[2] - zb) * e]; if (s.o.paint) s.o = Object.assign({}, s.o, { paint: null }); }
}
// scale the solids made since index `from` about a pivot (a station drawn smaller)
function mcScale(from, pc, f) {
  if (f === 1) return;
  for (let k = from; k < MCS.list.length; k++) {
    const s = MCS.list[k]; s.v = s.v.map(p => [pc[0] + (p[0] - pc[0]) * f, pc[1] + (p[1] - pc[1]) * f, pc[2] + (p[2] - pc[2]) * f]); s.lo = s.lo.map((v, i) => pc[i] + (v - pc[i]) * f); s.hi = s.hi.map((v, i) => pc[i] + (v - pc[i]) * f);
    if (s.o.pO) s.o = Object.assign({}, s.o, { pO: s.o.pO.map((v, i) => pc[i] + (v - pc[i]) * f), pU: s.o.pU.map(v => v * f), pV: s.o.pV.map(v => v * f) });
  }
}
const mcExt = (u, h) => h * mcEo(u);

/* ---------- 6 · the scene: depth sort, flat shading, screens ---------- */
// Order by axis-aligned boxes: when two solids are separated by a plane on some axis, the one on the far side of that plane (from the camera) is drawn first.
// Yaw stays in (0, 90) degrees and pitch above 0, so the camera is always on the +x, +y, +z side and the lower side of any axis is the far side.
function mcOrder(A_, B_) {
  let r = 0; const e = 0.45;
  for (let a = 0; a < 3; a++) {
    let d = 0; if (A_.hi[a] <= B_.lo[a] + e) d = -1; else if (B_.hi[a] <= A_.lo[a] + e) d = 1;
    if (d) { if (r && r !== d) return 0; r = d; }
  }
  return r;
}
function mcFlush(keep, lod) {                                              // keep(solid): draw only the solids it accepts (BLDG: one storey at a time)
  const c = R.ctx, Z = R.cam.z, L = [], LODPX = lod || (MCV.s < 0.4 ? 8 : 4);   // lod: skip parts under this many px (BLDG raises it for darkened storeys)
  const toCam = [MCV.sY * MCV.cP, MCV.cY * MCV.cP, MCV.sP];
  for (const s of MCS.list) { if (keep && !keep(s)) continue;
    const n = s.v.length, sx = new Float64Array(n), sy = new Float64Array(n); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, dep = 0;
    for (let i = 0; i < n; i++) { const p = mcP(s.v[i][0], s.v[i][1], s.v[i][2]); sx[i] = p[0]; sy[i] = p[1]; dep += p[2]; if (p[0] < bx0) bx0 = p[0]; if (p[0] > bx1) bx1 = p[0]; if (p[1] < by0) by0 = p[1]; if (p[1] > by1) by1 = p[1]; }
    const X0 = (bx0 - SW / 2) * Z + SW / 2, X1 = (bx1 - SW / 2) * Z + SW / 2, Y0 = (by0 - SH / 2) * Z + SH / 2, Y1 = (by1 - SH / 2) * Z + SH / 2;
    if (X1 < -60 || X0 > SW + 60 || Y1 < -60 || Y0 > SH + 60) continue;
    if (X1 - X0 < LODPX && Y1 - Y0 < LODPX) continue;                       // level of detail: a part smaller than a couple of pixels adds nothing to the picture and costs a sort slot
    s.sx = sx; s.sy = sy; s.bb = [bx0, by0, bx1, by1]; s.dep = dep / n; s.px = Math.max(X1 - X0, Y1 - Y0); L.push(s);
  }
  L.sort((a, b) => a.dep - b.dep);
  const m = L.length, before = Array.from({ length: m }, () => []);
  // which solids can overlap on the screen: a coarse grid of their boxes, so only solids sharing a cell are compared (not all pairs)
  const GC = 96, cells = new Map(), stamp = new Int32Array(m).fill(-1), cellsOf = s => { const o = []; for (let cx = Math.floor(s.bb[0] / GC); cx <= Math.floor(s.bb[2] / GC); cx++) for (let cy = Math.floor(s.bb[1] / GC); cy <= Math.floor(s.bb[3] / GC); cy++) o.push(cx * 8192 + cy); return o; };
  const cl = L.map(cellsOf); cl.forEach((cs, i) => { for (const k of cs) { let l = cells.get(k); if (!l) { l = []; cells.set(k, l); } l.push(i); } });
  for (let i = 0; i < m; i++) {
    const a = L[i], cand = [];
    for (const k of cl[i]) for (const j of cells.get(k)) if (j > i && stamp[j] !== i) { stamp[j] = i; cand.push(j); }
    cand.sort((x, y) => x - y);
    for (const j of cand) {
      const b = L[j];
      if (a.bb[0] > b.bb[2] || b.bb[0] > a.bb[2] || a.bb[1] > b.bb[3] || b.bb[1] > a.bb[3]) continue;
      const r = mcOrder(a, b); if (r < 0) before[j].push(i); else if (r > 0) before[i].push(j);          // before[k]: solids that must be drawn before k
    }
  }
  const seen = new Uint8Array(m), out = [];
  const visit = i => { if (seen[i]) return; seen[i] = 1; for (const j of before[i]) visit(j); out.push(L[i]); };
  for (let i = 0; i < m; i++) visit(i);
  c.lineJoin = 'round'; c.lineWidth = 1.1 / Z;
  for (const s of out) {
    const o = s.o, alpha = o.a === undefined ? 1 : o.a; if (alpha <= 0.01) continue;
    const ga = c.globalAlpha; if (alpha < 1) c.globalAlpha = ga * alpha;
    let drew = false;
    for (const f of s.f) {
      const p0 = s.v[f[0]], p1 = s.v[f[1]], p2 = s.v[f[2]];
      const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      if (nx * toCam[0] + ny * toCam[1] + nz * toCam[2] <= 0.0005) continue;
      c.beginPath(); c.moveTo(s.sx[f[0]], s.sy[f[0]]); for (let k = 1; k < f.length; k++) c.lineTo(s.sx[f[k]], s.sy[f[k]]); c.closePath(); drew = true;
      if (o.wire) {                                                // a proposed thing: graphite outline over a whisper of fill, never shaded
        c.fillStyle = o.wf || rgba(NEU('#828883'), 0.10); c.fill(); c.strokeStyle = o.col || MCC.graphite; c.lineWidth = (o.lw || 2.2) / Z; if (o.dash) c.setLineDash([7 / Z, 5 / Z]); c.stroke(); c.setLineDash([]); c.lineWidth = 1.1 / Z; continue;
      }
      const v = clamp(0.5 + 0.56 * (nx * MC_LIGHT[0] + ny * MC_LIGHT[1] + nz * MC_LIGHT[2]));
      c.fillStyle = o.col || mcTone(s.mat, v); c.fill();
      if (!o.flat && s.px >= (MCV.s < 0.4 ? 26 : 12)) { if (o.smooth) { c.strokeStyle = c.fillStyle; c.lineWidth = 0.9 / Z; } else { c.strokeStyle = MC_P.edge; c.lineWidth = 1.1 / Z; } c.stroke(); }       // a part under 9 px is filled, not outlined (level of detail)
    }
    if (drew && o.paint && o.pO && s.px >= 26) {                                 // draw on the face plane: local units along u and v, the origin at the plane corner
      const P0 = mcP(o.pO[0], o.pO[1], o.pO[2]), PU = mcP(o.pO[0] + o.pU[0], o.pO[1] + o.pU[1], o.pO[2] + o.pU[2]), PV = mcP(o.pO[0] + o.pV[0], o.pO[1] + o.pV[1], o.pO[2] + o.pV[2]);
      c.save(); c.transform(PU[0] - P0[0], PU[1] - P0[1], PV[0] - P0[0], PV[1] - P0[1], P0[0], P0[1]); o.paint(c); c.restore();
    }
    c.globalAlpha = ga;
  }
}
// a flat contact shadow on the plane z = zb under a box: a decal that sorts just above the floor it falls on
function mcShadow(x0, y0, x1, y1, zb, zlo, zhi, o = {}) {
  const k = o.k === undefined ? 0.3 : o.k, sh = z => [0.39 * k * (z - zb), -0.61 * k * (z - zb)], a = sh(zlo), b = sh(zhi), pts = [];
  for (const [dx, dy] of [a, b]) pts.push([x0 + dx, y0 + dy], [x1 + dx, y0 + dy], [x1 + dx, y1 + dy], [x0 + dx, y1 + dy]);
  let hl = hull(pts); const area = hl.reduce((s, p, i) => { const q = hl[(i + 1) % hl.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0); if (area < 0) hl = hl.slice().reverse();
  const s = mcDecal('z', zb, hl, 'black', { col: MC_P.shadow }); s.lo[2] = zb + 0.02; s.hi[2] = zb + 0.05; return s;
}
/* ---------- 7 · helpers, the screens' painters and the equipment ----------
   Every builder emits solids for a station at (x, y0, zb): x along the lane, y0 the lane line, zb the floor. The back wall's face stands MC_WALLD behind the lane.
   A builder's `st` carries only numbers between 0 and 1 (and a few keys), so every mechanism is a pure function of t. */
const MC_WALLD = 330;
function mcBoxO(c, ex, ey, ez, hx, hy, hz, mat, o) {         // an oriented box: centre c, orthonormal axes with ex x ey = ez, half sizes
  const V = []; for (const sz of [-1, 1]) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push([c[0] + ex[0] * hx * sx + ey[0] * hy * sy + ez[0] * hz * sz, c[1] + ex[1] * hx * sx + ey[1] * hy * sy + ez[1] * hz * sz, c[2] + ex[2] * hx * sx + ey[2] * hy * sy + ez[2] * hz * sz]);
  return mcMk(V, MC_BOXF, mat, o);
}
const mcCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mcAdd3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mcLerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// a square-section limb or beam between two points (an arm, a light beam)
function mcLimb(a, b, r, mat, o) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, ex = [dx / L, dy / L, dz / L], ref = Math.abs(ex[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const e0 = mcCross(ref, ex), l = Math.hypot(e0[0], e0[1], e0[2]), ey = [e0[0] / l, e0[1] / l, e0[2] / l], ez = mcCross(ex, ey);
  return mcBoxO([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], ex, ey, ez, L / 2, r, r, mat, o);
}
// a flat quad on an arbitrary plane: centre c, axes ex x ey = n, rect [x0, y0, x1, y1] in the axes, lifted along n
function mcFlat(c, ex, ey, n, rect, off, mat, o) {
  const P = (a, b) => [c[0] + ex[0] * a + ey[0] * b + n[0] * off, c[1] + ex[1] * a + ey[1] * b + n[1] * off, c[2] + ex[2] * a + ey[2] * b + n[2] * off];
  return mcMk([P(rect[0], rect[1]), P(rect[2], rect[1]), P(rect[2], rect[3]), P(rect[0], rect[3])], [[0, 1, 2, 3]], mat, Object.assign({ flat: true }, o));
}
function mcLampZ(x, y, z, color, on, r = 11, h = 12) {         // a lamp standing up: glows when on, a dull body when off
  mcLoft('z', [x, y, z], [[0, r + 3], [3, r + 3]], 'iron', { n: 12 });
  mcLoft('z', [x, y, z + 3], [[0, r], [h, r], [h + 3, r * 0.7]], color, { n: 12, col: on ? MC_MAT[color][0] : MC_P.lampOff[color] });
}
function mcLampY(x, y, z, color, on, r = 11, h = 12) {         // a lamp on a wall facing +y
  mcLoft('y', [x, y, z], [[0, r + 3], [3, r + 3]], 'iron', { n: 12 });
  mcLoft('y', [x, y + 3, z], [[0, r], [h, r], [h + 3, r * 0.7]], color, { n: 12, col: on ? MC_MAT[color][0] : MC_P.lampOff[color] });
}
const mcBeam = (a, b, r, col, al) => mcLimb(a, b, r, 'data', { col, a: al });
// a wall facing +y (back wall) or +x (side wall): a slab with a base trim and a cap
function mcWall(x0, y0, x1, y1, h, o = {}) {
  mcBox(x0, y0, 0, x1, y1, h, o.mat || 'wall');
  mcBox(x0 - 2, y0 - 2, h, x1 + 2, y1 + 2, h + 8, 'slate');
  const front = o.face === 'x'; if (front) mcBox(x1, y0, 0, x1 + 3, y1, 26, 'iron'); else mcBox(x0, y1, 0, x1, y1 + 3, 26, 'iron');
}

/* painters for screens (no text: abstract rows, bars, dots and arcs, in PAL) */
let MC_MAPPATH = null;
function mcMapPath() {
  if (MC_MAPPATH) return MC_MAPPATH; const p = new Path2D(), W = 34, H = 16;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = vn2(3, i * 0.21, j * 0.33) * 0.8 + vn2(9, i * 0.6, j * 0.7) * 0.3 - 0.16 - 0.9 * Math.abs((j - 7.5) / 8) ** 3 + 0.08 * Math.sin(i * 0.4);
    if (v > 0.06) p.rect(i + 0.14, j + 0.14, 0.72, 0.72);
  }
  MC_MAPPATH = p; return p;
}
function mcPnBg(c, w, h, col = NEU('#101411')) { c.fillStyle = col; c.fillRect(0, 0, w, h); }
function mcPnBars(w, h, seed) {                                  // an alert queue: rows of a dot and a bar
  return c => {
    mcPnBg(c, w, h); const n = Math.max(4, Math.floor(h / 13)), cols = [MCC.data, MCC.data, MCC.hold, MCC.deny, MCC.graphite];
    for (let i = 0; i < n; i++) {
      const y = 6 + i * (h - 10) / n, k = Math.floor(hash(seed, i) * 5), L = (0.25 + 0.65 * hash(seed + 7, i)) * (w - 30);
      c.fillStyle = cols[k]; c.fillRect(7, y + 1, 5, 5); c.globalAlpha = 0.85; c.fillRect(17, y + 1.5, L, 4); c.globalAlpha = 0.28; c.fillRect(17 + L + 4, y + 1.5, Math.max(6, (w - 30) - L - 8) * hash(seed + 3, i), 4); c.globalAlpha = 1;
    }
  };
}
function mcPnMap(w, h) {
  return c => { mcPnBg(c, w, h, NEU('#0F120F')); c.save(); c.translate(6, 6); c.scale((w - 12) / 34, (h - 12) / 16); c.fillStyle = MCC.data; c.globalAlpha = 0.5; c.fill(mcMapPath()); c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const px = 3 + hash(21, i) * 28, py = 2 + hash(22, i) * 12; c.fillStyle = i === 1 ? MCC.deny : MCC.hold; c.fillRect(px, py, 1.1, 1.1); } c.restore(); };
}
function mcPnChart(w, h, seed) {
  return c => {
    mcPnBg(c, w, h); c.strokeStyle = MCC.rule2; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(6, h * i / 4); c.lineTo(w - 6, h * i / 4); c.stroke(); }
    c.beginPath(); for (let i = 0; i <= 20; i++) { const x = 6 + (w - 12) * i / 20, y = h - 8 - (h - 16) * (0.25 + 0.55 * (vn1(seed, i * 0.5) * 0.5 + 0.5)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = MCC.data; c.lineWidth = 2; c.stroke(); c.lineTo(w - 6, h - 6); c.lineTo(6, h - 6); c.closePath(); c.globalAlpha = 0.16; c.fillStyle = MCC.data; c.fill(); c.globalAlpha = 1;
  };
}
function mcPnDials(w, h, seed) {
  return c => {
    mcPnBg(c, w, h); const n = 3, r = Math.min(h * 0.34, (w / n) * 0.4);
    for (let i = 0; i < n; i++) { const cx = w * (i + 0.5) / n, cy = h * 0.55, v = 0.3 + 0.6 * hash(seed, i); c.lineWidth = 4; c.strokeStyle = MCC.rule2; c.beginPath(); c.arc(cx, cy, r, PI * 0.8, PI * 2.2); c.stroke(); c.strokeStyle = i === 2 ? MCC.hold : MCC.ok; c.beginPath(); c.arc(cx, cy, r, PI * 0.8, PI * (0.8 + 1.4 * v)); c.stroke(); }
  };
}
// the approval request on the analyst's monitor: three readout bars (tool, arguments, risk) and a button that turns green once approved
function mcPnApprove(w, h, appr) {
  return c => {
    mcPnBg(c, w, h); c.fillStyle = MCC.rule2; c.fillRect(0, h - 9, w, 9); c.fillStyle = MCC.data; c.fillRect(6, h - 7, 22, 5);
    [[MCC.data, 0.62], [MCC.text2, 0.8], [MCC.hold, 0.38]].forEach(([col, f], i) => { const y = h - 28 - i * 17; c.fillStyle = MCC.rule; c.fillRect(8, y, w - 16, 12); c.fillStyle = col; c.fillRect(8, y, (w - 16) * f, 12); });
    c.fillStyle = appr > 0.5 ? MCC.ok : MCC.hold; c.fillRect(w * 0.55, 6, w * 0.4, 20); c.globalAlpha = 0.6; c.fillStyle = NEU('#0C0E0C'); c.fillRect(w * 0.55 + 6, 14, w * 0.4 - 12, 4); c.globalAlpha = 1;
  };
}
function mcPnDesktop(w, h, iso) {                               // an endpoint's desktop: a taskbar and windows; the network mark turns amber when isolated
  return c => {
    mcPnBg(c, w, h, NEU('#1C211C')); c.fillStyle = fxMix(NEU('#050605'), COL.sec, 0.24); c.fillRect(8, 8, w * 0.52, h * 0.5); c.fillStyle = fxMix(NEU('#040504'), COL.sec, 0.38); c.fillRect(8, 8, w * 0.52, 8); c.fillStyle = fxMix(NEU('#070807'), COL.sec, 0.21); c.fillRect(w * 0.6, 14, w * 0.34, h * 0.36);
    c.fillStyle = fxMix(NEU('#030404'), COL.sec, 0.10); c.fillRect(0, h - 11, w, 11); c.fillStyle = iso > 0.5 ? MCC.hold : MCC.data; c.fillRect(w - 24, h - 8, 14, 5); c.fillStyle = MCC.text2; c.globalAlpha = 0.5; c.fillRect(6, h - 8, 24, 5); c.globalAlpha = 1;
  };
}
// the evidence locker's ledger: rows of segments; the newest row appears (redacted: black blocks over the fields) as p goes 0..1
function mcPnLedger(w, h, p) {
  return c => {
    mcPnBg(c, w, h, NEU('#101310')); c.fillStyle = MCC.rule2; c.fillRect(0, 0, w, 11); c.fillStyle = MCC.data; c.fillRect(6, 3, 26, 5);
    const n = 8, rh = (h - 18) / n;
    for (let i = 0; i < n; i++) {
      const y = 15 + i * rh, last = i === n - 1; if (last && p <= 0.01) continue;
      const g = last ? clamp(p * 1.2) : 1;
      c.globalAlpha = last ? 1 : 0.5; c.fillStyle = last ? MCC.data : MCC.graphite;
      [[6, 0.14], [0.2, 0.2], [0.44, 0.34], [0.8, 0.12]].forEach(([a, f], k) => { const x0 = k === 0 ? 6 : w * a, ww = k === 0 ? w * 0.12 : w * f; c.fillRect(x0, y + 2, Math.max(0, ww * g), rh - 6); });
      if (last) { c.globalAlpha = 1; c.fillStyle = NEU('#060807'); [[0.2, 0.17], [0.44, 0.28]].forEach(([a, f]) => c.fillRect(w * a + 2, y + 1, w * f * g, rh - 4)); c.strokeStyle = MCC.data; c.lineWidth = 1.5; c.strokeRect(2, y - 1, w - 4, rh - 1); }
      c.globalAlpha = 1;
    }
  };
}
// a monitor on a stand, facing +y. x centre, yf the front plane, zb the desk top; w x h the panel. Returns the screen's four world corners (for portals) and its centre
function mcMonitor(x, yf, zb, w, h, paint, o = {}) {
  mcBox(x - 10, yf - 24, zb, x + 10, yf - 8, zb + 28, 'iron'); mcBox(x - 34, yf - 36, zb, x + 34, yf - 8, zb + 5, 'iron');
  mcBox(x - w / 2, yf - 9, zb + 26, x + w / 2, yf, zb + 26 + h, 'black');
  const sw = w - 12, sh = h - 12, O = [x + sw / 2, yf, zb + 32];
  mcScreen(O, [-1, 0, 0], [0, 0, 1], sw, sh, 'black', paint, { col: NEU('#101411') });
  const corners = [[x + sw / 2, yf, zb + 32], [x - sw / 2, yf, zb + 32], [x - sw / 2, yf, zb + 32 + sh], [x + sw / 2, yf, zb + 32 + sh]];
  return { corners, c: [x, yf + 1, zb + 32 + sh / 2] };
}

/* a person seated at a desk, facing -y (toward the back wall): chair, legs, torso, head with a headset and two arms. hand: where the right hand is; rest: where the left rests. No hard hat. */
function mcAnalyst(x, ya, zb, hand, rest, o = {}) {
  const a = o.a === undefined ? 1 : o.a, sk = 'white', cl = o.cloth || 'steel2';
  mcLoft('z', [x, ya, zb], [[0, 34], [6, 34]], 'iron', { n: 14, a }); mcLoft('z', [x, ya, zb + 6], [[0, 5], [40, 5]], 'iron', { n: 8, a });
  mcBox(x - 30, ya - 30, zb + 44, x + 30, ya + 30, zb + 52, 'iron', { a }); mcBox(x - 30, ya + 26, zb + 52, x + 30, ya + 34, zb + 132, 'iron', { a });
  for (const sx of [-1, 1]) { const x0 = x + sx * 16; mcBox(x0 - 10, ya - 54, zb + 52, x0 + 10, ya + 8, zb + 70, 'slate', { a }); mcBox(x0 - 9, ya - 58, zb + 8, x0 + 9, ya - 40, zb + 56, 'slate', { a }); mcBox(x0 - 10, ya - 70, zb, x0 + 10, ya - 38, zb + 8, 'iron', { a }); }
  mcBox(x - 28, ya - 8, zb + 66, x + 28, ya + 22, zb + 142, cl, { a });
  mcPlate('y', ya + 22, x + 8, zb + 108, 8, 26, 'data', { lift: 0.5 });
  mcLoft('z', [x, ya + 6, zb + 144], [[0, 0], [4, 12], [12, 19], [24, 21], [34, 17], [41, 9], [44, 0]], sk, { n: 12, a });
  for (const sx of [-1, 1]) mcLoft('x', [x + (sx > 0 ? 18 : -25), ya + 6, zb + 168], [[0, 11], [7, 11]], 'data', { n: 10, a });
  mcBox(x - 21, ya + 2, zb + 186, x + 21, ya + 10, zb + 190, 'data', { a });
  const S1 = [x + 29, ya + 4, zb + 128], S2 = [x - 29, ya + 4, zb + 128];
  const E1 = mcAdd3(mcLerp3(S1, hand, 0.5), [10, 6, -16]), E2 = mcAdd3(mcLerp3(S2, rest, 0.5), [-10, 6, -16]);
  mcLimb(S1, E1, 8, cl, { a }); mcLimb(E1, hand, 7, cl, { a }); mcBoxC(hand[0], hand[1], hand[2], 8, 9, 5, sk, { a });
  mcLimb(S2, E2, 8, cl, { a }); mcLimb(E2, rest, 7, cl, { a }); mcBoxC(rest[0], rest[1], rest[2], 8, 9, 5, sk, { a });
  return { head: [x, ya + 6, zb + 200] };
}
/* 6 · run: the endpoint, a workstation (ws-0142) on its desk against the back wall. st: iso (0..1: the desktop goes offline) */
function mcEndpoint(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, dz = zb + 72, fy = wy + 160;
  mcBox(x - 84, wy + 60, dz, x + 84, wy + 150, dz + 6, 'slate'); for (const sx of [-1, 1]) for (const sy of [wy + 62, wy + 140]) mcBox(x + sx * 78 - 4, sy, zb, x + sx * 78 + 4, sy + 8, dz, 'steel2');
  const mon = mcMonitor(x, wy + 98, dz + 6, 124, 84, mcPnDesktop(112, 72, st.iso || 0));
  mcBox(x - 40, wy + 112, dz + 6, x + 30, wy + 140, dz + 9, 'black'); mcBox(x + 40, wy + 118, dz + 6, x + 56, wy + 130, dz + 11, 'black');
  mcBox(x + 96, wy + 66, zb, x + 132, wy + 140, zb + 100, 'steel2'); mcPlate('y', wy + 140, x + 114, zb + 78, 22, 4, 'data', { col: (st.iso || 0) > 0.5 ? MC_MAT.hold[0] : MC_MAT.data[0], lift: 0.5 });
  return { screen: mon.corners, screenC: mon.c, desk: [x, wy + 104, dz + 6], centre: [x, wy + 105], box: [x - 90, wy + 56, zb, x + 136, wy + 152, dz + 120] };
}
/* 7 · audit: the evidence locker, a recorder rack against the back wall: a ledger panel on its left, evidence drawers on its right, an intake slot at the foot.
   st: row (0..1 the newest row printed, redacted), lit (the lamp over the intake) */
function mcLocker(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, Y = wy + 150;
  mcBox(x - 172, wy, zb, x + 172, Y, zb + 292, 'steel2'); mcBox(x - 176, wy, zb + 292, x + 176, Y + 3, zb + 302, 'slate');
  mcBox(x - 150, Y, zb + 108, x - 12, Y + 8, zb + 270, 'black');
  const sw = 124, sh = 148, scr = mcScreen([x - 18, Y + 8, zb + 114], [-1, 0, 0], [0, 0, 1], sw, sh, 'black', mcPnLedger(sw, sh, st.row || 0), { col: NEU('#101310') });
  for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) {
    const dx0 = x + 14 + q * 78, dz0 = zb + 36 + r * 74;
    mcBox(dx0, Y, dz0, dx0 + 68, Y + 8, dz0 + 62, 'steel'); mcBox(dx0 + 18, Y + 8, dz0 + 26, dx0 + 50, Y + 12, dz0 + 34, 'iron'); mcLampY(dx0 + 58, Y + 8, dz0 + 52, 'ok', true, 4, 3);
  }
  mcPlate('y', Y, x, zb + 20, 150, 26, 'black'); mcLampY(x + 88, Y, zb + 18, 'data', (st.lit || 0) > 0.5, 7, 6);
  return { ledger: [x - 80, Y + 9, zb + 190], row: [x - 80, Y + 9, zb + 124 + 14], intake: [x, Y + 1, zb + 20], screen: [[x - 18, Y + 8, zb + 114], [x - 18 - sw, Y + 8, zb + 114], [x - 18 - sw, Y + 8, zb + 114 + sh], [x - 18, Y + 8, zb + 114 + sh]], front: Y, box: [x - 176, wy, zb, x + 176, Y + 8, zb + 302] };
}

/* the video wall: a grid of panels mounted on a +y wall at y = wy, abstract alert-queue bars, a world-map dot grid, a line chart, dials. No text. */
function mcVideoWall(x, wy, z0, cols, rows, pw, ph, gap) {
  const kinds = [mcPnBars, mcPnMap, mcPnChart, mcPnDials, mcPnBars, mcPnMap, mcPnDials, mcPnChart, mcPnBars];
  mcBox(x - 8, wy, z0 - 8, x + cols * (pw + gap) - gap + 8, wy + 6, z0 + rows * (ph + gap) - gap + 8, 'iron');
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const px = x + q * (pw + gap), pz = z0 + r * (ph + gap), k = r * cols + q;
    mcBox(px, wy + 6, pz, px + pw, wy + 12, pz + ph, 'black');
    mcScreen([px + pw - 5, wy + 12, pz + 5], [-1, 0, 0], [0, 0, 1], pw - 10, ph - 10, 'black', kinds[k % kinds.length](pw - 10, ph - 10, 5 + k), { col: NEU('#0F120F') });
  }
}
// a server rack facing +y: a cabinet with a door of lamps
function mcServerRack(x, y, zb, w, d, h, seed) {
  mcBox(x - w / 2, y - d / 2, zb, x + w / 2, y + d / 2, zb + h, 'steel2'); const fy = y + d / 2;
  mcBox(x - w / 2 + 6, fy, zb + 8, x + w / 2 - 6, fy + 4, zb + h - 8, 'black');
  const n = Math.floor((h - 30) / 17);
  for (let i = 0; i < n; i++) { const zc = zb + 18 + i * 17, k = hash(seed, i), col = k < 0.1 ? 'hold' : k < 0.55 ? 'data' : 'ok';
    mcPlate('y', fy + 4, x - w * 0.12, zc, w * 0.55, 6, 'iron', { lift: 0.4 }); mcPlate('y', fy + 4, x + w * 0.3, zc, 6, 6, col, { col: MC_MAT[col][0], lift: 0.5 }); mcPlate('y', fy + 4, x + w * 0.38 - 2, zc, 6, 6, 'ok', { col: hash(seed + 5, i) < 0.5 ? MC_MAT.ok[0] : MC_P.lampOff.ok, lift: 0.5 }); }
}

// the knowledge: a reference archive terminal, a card-catalogue cabinet beside a desk with a terminal
function mcArchiveTerminal(x0, y0, W, D) {
  mcBox(x0 + 20, y0 + 30, 0, x0 + 170, y0 + 120, 160, 'steel2'); const fy = y0 + 120;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const cx = x0 + 45 + c * 50, cz = 22 + r * 36; mcPlate('y', fy, cx, cz, 42, 28, 'steel', { lift: 0.4 }); mcPlate('y', fy, cx, cz + 4, 16, 4, 'iron', { lift: 0.7 }); }
  const dx = x0 + 230;
  mcBox(dx, y0 + 50, 72, dx + 230, y0 + 140, 78, 'slate'); for (const sx of [dx + 6, dx + 216]) for (const sy of [y0 + 54, y0 + 128]) mcBox(sx, sy, 0, sx + 8, sy + 8, 72, 'steel2');
  const mon = mcMonitor(dx + 115, y0 + 96, 78, 150, 94, mcPnMap(138, 82));
  mcBox(dx + 60, y0 + 108, 78, dx + 150, y0 + 136, 81, 'black');
  return { screen: mon.corners, screenC: mon.c, top: [x0 + 95, fy, 100], box: [x0, y0, 0, x0 + W, y0 + D, 190] };
}
// the memory: case archive cabinets in a row, one drawer open
function mcCabinets(x0, y0, n) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 104, fy = y0 + 76; mcBox(x, y0, 0, x + 94, fy, 190, 'steel2'); mcBox(x - 2, y0, 190, x + 96, fy + 2, 197, 'slate');
    for (let r = 0; r < 3; r++) { const open = i === 1 && r === 1; mcPlate('y', fy, x + 47, 36 + r * 56, 80, 46, 'steel', { lift: 0.4 }); mcPlate('y', fy, x + 47, 54 + r * 56, 26, 5, 'iron', { lift: 0.7 }); if (open) { mcBox(x + 6, fy, 84, x + 88, fy + 50, 124, 'steel'); mcBox(x + 8, fy + 4, 124, x + 86, fy + 46, 128, 'card'); for (let k = 0; k < 4; k++) mcBox(x + 14 + k * 17, fy + 8, 128, x + 26 + k * 17, fy + 44, 150, ['data', 'hold', 'steel2', 'ok'][k]); } }
  }
  return { top: [x0 + n * 52, y0 + 76, 120], box: [x0, y0, 0, x0 + n * 104, y0 + 130, 197] };
}
// the loop: the operations desk, a round console with a ring light and three monitors on its far side. st.ring (0..1: the light turns once round, then stays whole)
function mcOpsDesk(cx, cy, st) {
  mcLoft('z', [cx, cy, 0], [[0, 62], [8, 62]], 'iron', { n: 20 }); mcLoft('z', [cx, cy, 8], [[0, 40], [58, 40]], 'steel2', { n: 14 });
  mcLoft('z', [cx, cy, 66], [[0, 196], [6, 196], [10, 188], [10, 0]], 'slate', { n: 26 });
  const k = clamp(st.ring === undefined ? 1 : st.ring); mcAnnulus(cx, cy, 77, 148, 164, -PI / 2, -PI / 2 + TAU, 'iron', { n: 36 });
  if (k > 0.01) mcAnnulus(cx, cy, 77.6, 148, 164, -PI / 2, -PI / 2 + TAU * k, 'data', { n: 36, col: MCC.data });
  const mons = [mcPnBars(88, 56, 3), mcPnChart(88, 56, 4), mcPnDials(88, 56, 6)], res = [];
  mons.forEach((p, i) => { const mx = cx + (i - 1) * 112, my = cy - 128 + Math.abs(i - 1) * 14; res.push(mcMonitor(mx, my, 76, 100, 66, p)); });
  return { top: [cx, cy, 77], pad: [cx, cy, 77], screens: res.map(r => r.corners), screenC: res[1].c, box: [cx - 196, cy - 196, 0, cx + 196, cy + 196, 140] };
}
// Static equipment is built once and reused: a frame is still a pure function of t (the solids are never changed after they are built), only the build cost is saved.
const MC_CACHE = new Map();
function mcCache(key, fn) {
  key = THEME_ID + ':' + key; const e = MC_CACHE.get(key); if (e) { for (const s of e.list) MCS.list.push(s); return e.r; }
  const f = MCS.list.length, r = fn(); MC_CACHE.set(key, { list: MCS.list.slice(f), r }); return r;
}
// a vault door set in the wall: a round steel door with a wheel and a lamp (a locked set, a locked list). st: open (0 shut .. 1 ajar), lamp (1 lit)
function mcVault(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, Y = wy + 50, op = mcE(st.open || 0);
  mcBox(x - 120, wy, zb, x + 120, Y, zb + 300, 'steel2'); mcBox(x - 128, wy, zb + 300, x + 128, Y + 3, zb + 310, 'slate');
  mcLoft('y', [x, Y, zb + 150], [[0, 100], [6, 100]], 'black', { n: 28 });
  const f = MCS.list.length; mcLoft('y', [x, Y + 6, zb + 150], [[0, 92], [18, 92], [22, 84]], 'steel', { n: 28 }); mcLoft('y', [x, Y + 24, zb + 150], [[0, 26], [10, 26]], 'iron', { n: 14 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; mcBox(x + Math.cos(a) * 20 - 4, Y + 30, zb + 150 + Math.sin(a) * 20 - 4, x + Math.cos(a) * 50 + 4, Y + 38, zb + 150 + Math.sin(a) * 50 + 4, 'white'); }
  mcRot(f, 'z', op * 70 * DEG, [x - 100, Y, zb + 150]);
  mcLampY(x + 80, Y + 6, zb + 262, st.lamp ? 'ok' : 'deny', true, 9, 9); mcLampY(x - 80, Y + 6, zb + 262, 'hold', !!(st.lamp && st.lamp > 1), 9, 9);
  return { top: [x, Y + 24, zb + 150], lamp: [x + 80, Y + 10, zb + 262], box: [x - 128, wy, zb, x + 128, Y + 40, zb + 310] };
}
/* ---- extras: the parts of the kit rewritten for the building (terraces): the ground pass with raised platforms, lanes and decals that carry a height,
   sloped ramps, and the draw order back to front. The solids pass (mcFlush) is the kit's own. ---- */
const MCF = { lanes: [], decals: [], cur: { z: 0, fl: 0 } };           // queued for the ground pass of this frame; cur = the floor the builders are working on
function mcFloorBegin() { MCF.lanes.length = 0; MCF.decals.length = 0; MCF.cur = { z: 0, fl: 0 }; }
const mcFloorCtx = (fl, z) => { MCF.cur = { z, fl }; };
function mcLane(path, o = {}) { MCF.lanes.push({ litOnly: !!o.litOnly, la: o.la === undefined ? 1 : o.la, path, s0: o.s0 || 0, s1: o.s1, d0: o.d0 || 0, d1: o.d1 === undefined ? 0 : o.d1, col: o.col || MCC.data, a: o.a === undefined ? 0.32 : o.a, w: o.w || 15, ch: o.ch === undefined ? 1 : o.ch, z: (o.z === undefined ? MCF.cur.z : o.z) + 0.4, fl: o.fl === undefined ? MCF.cur.fl : o.fl }); }
function mcGlow(x, y, rx, ry, col, a, z, fl) { MCF.decals.push({ k: 'glow', x, y, rx, ry, col, a, z: (z === undefined ? MCF.cur.z : z) + 0.6, fl: fl === undefined ? MCF.cur.fl : fl }); }
function mcRingArc(x, y, r0, r1, a0, a1, col, a, z, fl) { if (Math.abs(a1 - a0) > 0.01) MCF.decals.push({ k: 'arc', x, y, r0, r1, a0, a1, col, a, z: (z === undefined ? MCF.cur.z : z) + 0.7, fl: fl === undefined ? MCF.cur.fl : fl }); }
function mcFloorRect(x0, y0, x1, y1, col, a, z, fl) { MCF.decals.push({ k: 'rect', x0, y0, x1, y1, col, a, z: (z === undefined ? MCF.cur.z : z) + 0.7, fl: fl === undefined ? MCF.cur.fl : fl }); }
// the outline polygon (stage-space points) of the part of a lane between d0 and d1, at height z
function mcRibbon(path, d0, d1, w, z = 0.4) {
  const L = [], R_ = [], P = path.p, cum = path.cum;
  const add = (x, y, tx, ty) => { const nx = -ty * w / 2, ny = tx * w / 2; L.push(mcP(x + nx, y + ny, z)); R_.push(mcP(x - nx, y - ny, z)); };
  const s0 = path.at(d0); add(s0.x, s0.y, s0.tx, s0.ty);
  for (let k = 1; k < P.length - 1; k++) { if (cum[k] <= d0 || cum[k] >= d1) continue; const a = P[k - 1], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; add(P[k][0], P[k][1], (b[0] - a[0]) / l, (b[1] - a[1]) / l); }
  const s1 = path.at(d1); add(s1.x, s1.y, s1.tx, s1.ty);
  return L.concat(R_.reverse());
}
function mcPoly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
/* ---- the building ---- */
const DEGR = PI / 180;
const H = 760, NF = 4, SLAB = 34, ROOFT = 44, WALLT = 32, HOVER = 70, HW = 470;   // HW: the walls' height (a cutaway: the camera sees into every storey)
const WALLM = [NEU('#3B413C'), NEU('#171B18')];          // the walls' material: darker than the equipment, so the stations read first
const FX0 = -650, FX1 = 1820, FY0 = -362, FY1 = 520, XL = -330, XR = 1500, YL = 720, WY = FY0 + WALLT;   // footprint, lifts, the back wall's face
const ZF = f => f * H, ROOFZ = NF * H, TOP = ROOFZ + ROOFT, SHTOP = ZF(3) + 420;   // SHTOP: the lift shafts' top (above the top landing, under the roof)
const STOREY = [['Floor 1', 'Server room'], ['Floor 2', 'Finance'], ['Floor 3', 'IT'], ['Floor 4', 'Dispatch']];
const DESK_UP = 50;                                       // the dot over the laptop's desk: this far above its hover height
// the x-ray's view: low (pitch 20) and turned 22 degrees, so each storey's slab (its footprint projects 1744 x sin 20 = 596 tall)
// fits inside the storey spacing (760 x cos 20 = 714): the storeys stack as four bands, each storey's route is one run along its
// floor and each lift one vertical drop (at the isometric pitch the slabs overlapped 2.3 times their spacing)
const XR_V = { yaw: 22, pitch: 20, fx: 2000, fy: 680, cx: 1022, cy: 486 };   // its roof clears the headline's box, its right labels the rail
const ROOF = MAP.ROOF;                                    // the roof's top = the HQ card's fill at the end of the map's dive (the portal)
const ATK = COL.orange, LANE = COL.sec;

/* painters for the stations' screens (abstract, no text, as the kit's) */
function pnHot(w, h) {                                    // a compromised screen: the attack's red, rows of alerts and a warning mark
  return x => { x.fillStyle = fxMix(NEU('#0C0E0C'), ATK, 0.28); x.fillRect(0, 0, w, h);
    x.fillStyle = ATK; for (let i = 0; i < 4; i++) { x.globalAlpha = 0.85; x.fillRect(w * 0.42, 8 + i * (h - 16) / 4, w * (0.3 + 0.12 * hash(7, i)), (h - 16) / 4 - 5); }
    x.globalAlpha = 1; x.beginPath(); x.moveTo(w * 0.2, h * 0.24); x.lineTo(w * 0.34, h * 0.72); x.lineTo(w * 0.06, h * 0.72); x.closePath(); x.fill(); x.fillStyle = NEU('#0C0E0C'); x.fillRect(w * 0.19, h * 0.4, w * 0.02, h * 0.17); };
}
function pnLedgerWall(w, h) { return mcPnLedger(w, h, 1); }
// a workstation on a desk against the back wall (as the kit's endpoint), with the screen's painter given; at x, on the storey floor
function desk(x, paint) {
  const dz = 72;
  mcBox(x - 84, WY + 60, dz, x + 84, WY + 150, dz + 6, 'slate'); for (const sx of [-1, 1]) for (const sy of [WY + 62, WY + 140]) mcBox(x + sx * 78 - 4, sy, 0, x + sx * 78 + 4, sy + 8, dz, 'steel2');
  const mon = mcMonitor(x, WY + 98, dz + 6, 124, 84, paint);
  mcBox(x - 40, WY + 112, dz + 6, x + 30, WY + 140, dz + 9, 'black'); mcBox(x + 40, WY + 118, dz + 6, x + 56, WY + 130, dz + 11, 'black');
  return { top: [x, WY + 98, dz + 130], box: [x - 90, WY + 56, 0, x + 90, WY + 152, dz + 120] };
}
function rack(x, y, seed, h = 300) { mcServerRack(x, y, 0, 150, 116, h, seed); return { top: [x, y + 58, h], box: [x - 75, y - 58, 0, x + 75, y + 58, h] }; }
// the night dispatcher's laptop on its desk: a thin base and a lid tilted back 16 degrees, its screen facing the dispatcher (+y)
const LAP = { hw: 52, by0: WY + 92, by1: WY + 146, bz: 82, lh: 70, t: 16 * DEGR };
function laptopDesk(x, paint) {
  const dz = 72, { hw, by0, by1, bz, lh, t } = LAP, sn = Math.sin(t), cs = Math.cos(t);
  mcBox(x - 84, WY + 60, dz, x + 84, WY + 150, dz + 6, 'slate'); for (const sx of [-1, 1]) for (const sy of [WY + 62, WY + 140]) mcBox(x + sx * 78 - 4, sy, 0, x + sx * 78 + 4, sy + 8, dz, 'steel2');
  mcBox(x - hw, by0, bz - 4, x + hw, by1, bz, 'steel');                                   // the base
  mcPlate('z', bz, x, (by0 + by1) / 2 + 6, hw * 1.6, 26, 'black', { lift: 0.4 });         // its keyboard
  const ey = [0, -sn, cs], ez = [0, -cs, -sn], hz = [x, by0, bz];                         // up the lid; its back; the hinge
  mcBoxO(mcAdd3(mcAdd3(hz, ey, lh / 2), ez, 1.5), [1, 0, 0], ey, ez, hw, lh / 2, 1.5, 'iron');   // the lid
  const sw = hw * 2 - 14, sh = lh - 14, O = mcAdd3(mcAdd3([x + sw / 2, by0, bz], ey, 7), [0, cs, sn], 0.4);
  mcScreen(O, [-1, 0, 0], ey, sw, sh, 'black', paint, { col: NEU('#101411') });
  return { top: mcAdd3(hz, ey, lh), box: [x - 90, WY + 56, 0, x + 90, WY + 152, bz + lh] };
}
// an empty office chair at a desk (facing -y, toward the wall): the night shift is two analysts and one dispatcher
function chair(x, y) { mcLoft('z', [x, y, 0], [[0, 30], [5, 30]], 'iron', { n: 12 }); mcLoft('z', [x, y, 5], [[0, 5], [38, 5]], 'iron', { n: 8 }); mcBox(x - 28, y - 28, 43, x + 28, y + 28, 51, 'iron'); mcBox(x - 28, y + 24, 51, x + 28, y + 32, 124, 'iron'); }
// a light server rack (the rest of a row: a cabinet, its door, six lamp strips; far fewer solids than the kit's rack)
function rackLite(x, y, seed, h = 300) {
  mcBox(x - 70, y - 58, 0, x + 70, y + 58, h, 'steel2'); const fy = y + 58; mcBox(x - 64, fy, 8, x + 64, fy + 4, h - 8, 'black');
  for (let i = 0; i < 6; i++) { const zc = 32 + i * (h - 64) / 5, k = hash(seed, i), col = k < 0.15 ? 'hold' : k < 0.6 ? 'data' : 'ok';
    mcPlate('y', fy + 4, x - 14, zc, 92, 7, 'iron', { lift: 0.4 }); mcPlate('y', fy + 4, x + 46, zc, 9, 7, col, { col: MC_MAT[col][0], lift: 0.5 }); }
}
// what else stands on each storey (texture: never a station, never lit by the attack), built once with the storey's walls. Kept
// to the back wall and the floor's left end, clear of the lane (y = 0) the attack travels and of the lifts at the front corners
const EXTRA = [
  // floor 1 · server room: a full row of racks along the back wall, a cooling unit at the far end
  () => { [[160, 31], [320, 32], [800, 33], [1360, 34], [1520, 35]].forEach(([x, k]) => rackLite(x, WY + 70, k));
          mcBox(1640, WY + 14, 0, 1790, WY + 150, 250, 'steel'); for (let i = 0; i < 4; i++) mcPlate('y', WY + 150, 1715, 52 + i * 46, 120, 30, 'iron', { lift: 0.4 }); },
  // floor 2 · finance: two more desks with chairs, a chair at the finance terminal, a printer at the left, night windows
  () => { desk(1340, mcPnBars(112, 72, 7)); desk(1560, mcPnChart(112, 72, 9)); for (const x of [1120, 1340, 1560]) chair(x, WY + 214); windows([[760, 1700]]);
          mcBox(-520, WY + 40, 0, -380, WY + 140, 96, 'steel'); mcBox(-512, WY + 52, 96, -388, WY + 128, 108, 'iron'); },
  // floor 3 · IT: two more identity servers beside the server, a technician's desk at the left, chairs
  () => { rackLite(1275, WY + 70, 41, 330); rackLite(1430, WY + 70, 42, 330); desk(-420, mcPnChart(112, 72, 11)); chair(-420, WY + 214); chair(560, WY + 214); },
  // floor 4 · dispatch: empty chairs at the dispatch desks (night), filing cabinets right of the route board, night windows,
  // and the round dispatch console at the front left (the attack goes right from the laptop: it never passes it)
  () => { chair(-230, WY + 214); chair(0, WY + 214); mcCabinets(1400, WY + 20, 3); windows([[-560, 420]]); mcOpsDesk(-280, 270, { ring: 0 }); },   // the console's ring light off: only the attack is lit at night
];
// a row of night windows on the back wall's face (between x0 and x1, above the desks): dark glass panes with a faint brand
// reflection along their top, in a dark steel frame. Each layer stands 1.2 units off the one under it (the kit's sort tells
// decals apart only beyond 0.45, so closer layers could sort under the frame)
function windows(runs) {
  for (const [x0, x1] of runs) { const n = Math.max(1, Math.round((x1 - x0) / 240)), w = (x1 - x0) / n, z0 = 238, z1 = 432;
    mcPlate('y', WY, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 16, z1 - z0 + 16, 'black', { col: NEU('#272D28'), lift: 0.4 });
    for (let i = 0; i < n; i++) { const cx = x0 + w * (i + 0.5);
      mcPlate('y', WY, cx, (z0 + z1) / 2, w - 14, z1 - z0, 'black', { col: fxMix(NEU('#0B0E0C'), COL.sec, 0.12), lift: 1.6 });
      mcPlate('y', WY, cx, z1 - 18, w - 14, 10, 'black', { col: fxMix(NEU('#141A16'), COL.sec, 0.30), lift: 2.8 }); } }
}
// the stations, storey by storey, in the order the attack passes them; build(hot) emits the solids at the storey's floor (z = 0
// local; the storey's height is added through the kit's offset), hot (0 or 1) gives a compromised station its red screen
const ST = [
  // floor 1 · server room (the attack runs right to left, to the backup vault at the far left)
  { id: 'rackA', f: 0, x: 1120, build: () => { rack(1040, WY + 70, 11); return rack(1200, WY + 70, 12); } },
  { id: 'rackB', f: 0, x: 560, build: () => { rack(480, WY + 70, 13); return rack(640, WY + 70, 14); } },
  { id: 'vault', f: 0, x: -250, hotable: true, gp: [-250, WY + 51, 262], build: hot => { const r = mcVault(-250, 0, 0, { open: 0, lamp: hot ? 0 : 1 }); if (hot) mcPlate('y', WY + 51, -250, 262, 40, 12, 'deny', { col: ATK, lift: 0.8 }); return { top: r.top, box: r.box }; } },
  // floor 2 · finance (left to right): the ledger wall, archive cabinets, the finance database terminal
  { id: 'ledger', f: 1, x: 0, hotable: true, gp: [0, WY + 16, 200], build: hot => { mcBox(-150, WY, 70, 150, WY + 14, 330, 'iron'); mcScreen([138, WY + 14, 82], [-1, 0, 0], [0, 0, 1], 276, 236, 'black', hot ? pnHot(276, 236) : pnLedgerWall(276, 236), { col: NEU('#101310') });
      return { top: [0, WY + 16, 330], box: [-150, WY, 0, 150, WY + 16, 330] }; } },
  { id: 'cabinets', f: 1, x: 556, hotable: true, gp: [556, WY + 98, 205], build: hot => { const r = mcCabinets(400, WY + 20, 3); if (hot) mcPlate('y', WY + 97, 556, 205, 280, 8, 'deny', { col: ATK, lift: 0.8 }); return r; } },
  { id: 'finance', f: 1, x: 1120, hotable: true, gp: [1120, WY + 99, 146], build: hot => { mcBox(1120 - 300, WY + 20, 0, 1120 - 170, WY + 120, 160, 'steel2'); return desk(1120, hot ? pnHot(112, 72) : mcPnChart(112, 72, 5)); } },
  // floor 3 · IT (right to left): the identity server, the admin console (the key is taken here), the key cabinet
  { id: 'server', f: 2, x: 1120, build: () => rack(1120, WY + 70, 21, 330) },
  { id: 'console', f: 2, x: 560, hotable: true, gp: [560, WY + 99, 146], build: hot => desk(560, hot ? pnHot(112, 72) : mcPnDesktop(112, 72, 0)) },
  { id: 'keys', f: 2, x: 0, build: () => { const r = mcLocker(0, 0, 0, { row: 1, lit: 1 }); return { top: r.ledger, box: r.box }; } },
  // floor 4 · dispatch (left to right): a dispatch desk, the night dispatcher's laptop (the attack lands here), the route board
  { id: 'desk4', f: 3, x: 0, build: () => { desk(-230, mcPnMap(112, 72)); return desk(0, mcPnBars(112, 72, 4)); } },
  { id: 'laptop', f: 3, x: 560, hotable: true, gp: [560, WY + 83, 116], build: hot => laptopDesk(560, hot ? pnHot(90, 56) : mcPnDesktop(90, 56, 0)) },
  { id: 'board', f: 3, x: 1120, build: () => { mcVideoWall(915, WY, 110, 3, 2, 130, 84, 10); return { top: [1120, WY + 12, 290], box: [905, WY, 100, 1335, WY + 12, 296] }; } },
];
const STN = {}; ST.forEach(s => { STN[s.id] = s; });
const HOT_OF = { 3: 'laptop', 2: 'console', 1: 'finance', 0: 'vault' };     // where something happened on each storey (the x-ray lights these)
// the lanes (the route through each storey, in the direction the attack travels) and the dot's waypoints
const LANES = [
  mcPath([[XR, YL], [XR, 0], [-140, 0]], 60),
  mcPath([[XL, YL], [XL, 0], [XR, 0], [XR, YL]], 60),
  mcPath([[XR, YL], [XR, 0], [XL, 0], [XL, YL]], 60),
  mcPath([[-200, 0], [XR, 0], [XR, YL]], 60),
];
const Zd = f => ZF(f) + HOVER;
const WAY = [
  ['roof', [585, 79, TOP]], ['desk', [630, WY + 128, Zd(3) + DESK_UP]], ['aside', [730, WY + 128, Zd(3)]], ['laptop', [730, 0, Zd(3)]], ['r4', [XR, 0, Zd(3)]], ['liftR4', [XR, YL, Zd(3)]],
  ['liftR3', [XR, YL, Zd(2)]], ['r3', [XR, 0, Zd(2)]], ['server', [1230, 0, Zd(2)]], ['console', [670, 0, Zd(2)]], ['keys', [110, 0, Zd(2)]], ['l3', [XL, 0, Zd(2)]], ['liftL3', [XL, YL, Zd(2)]],
  ['liftL2', [XL, YL, Zd(1)]], ['l2', [XL, 0, Zd(1)]], ['ledger', [-110, 0, Zd(1)]], ['cabinets', [446, 0, Zd(1)]], ['finance', [1010, 0, Zd(1)]], ['r2', [XR, 0, Zd(1)]], ['liftR2', [XR, YL, Zd(1)]],
  ['liftR1', [XR, YL, Zd(0)]], ['r1', [XR, 0, Zd(0)]], ['rackA', [1230, 0, Zd(0)]], ['rackB', [670, 0, Zd(0)]], ['vault', [-140, 0, Zd(0)]],
];
const WI = {}; WAY.forEach(([n], i) => { WI[n] = i; });
const way = n => WAY[WI[n]][1].slice();
// the point at length fraction e (0..1) along the waypoints from a to b (names), straight segments, lifts included
function along(a, b, e) {
  const i0 = WI[a], i1 = WI[b], pts = (i0 <= i1 ? WAY.slice(i0, i1 + 1) : WAY.slice(i1, i0 + 1).reverse()).map(w => w[1]);
  let L_ = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(d); L_ += d; }
  let want = L_ * cl(e); for (let i = 1; i < pts.length; i++) { if (want <= seg[i - 1] || i === pts.length - 1) { const k = seg[i - 1] ? Math.min(1, want / seg[i - 1]) : 0; return pts[i - 1].map((v, d) => lerp(v, pts[i][d], k)); } want -= seg[i - 1]; }
  return pts[pts.length - 1].slice();
}
// at a lift's landing (the dot is riding, or about to)
const atLift = p => Math.abs(p[1] - YL) < 1 && (Math.abs(p[0] - XL) < 1 || Math.abs(p[0] - XR) < 1);
// the storey a point belongs to: at its hover height, or up to DESK_UP above it off the lifts (over the laptop); null while it rides
const storeyOf = p => { const r = Math.round((p[2] - HOVER) / H); if (r < 0 || r >= NF) return null; const dz = p[2] - Zd(r);
  return Math.abs(dz) < H * 0.004 ? r : dz > 0 && dz <= DESK_UP + 1 && !atLift(p) ? r : null; };
// the dot's light pool: the storey whose floor is under the dot, and its strength: full at its hover height up to desk height,
// fading out 300 units higher (it fades in as the dot sinks through the roof), and over the 200 units from a lift's landing
// (it fades out as the dot boards a car and in as it steps off)
function poolOf(p) { const f = Math.floor((p[2] - HOVER + 1) / H); if (f < 0 || f >= NF) return null; const dz = p[2] - Zd(f);
  const a = cl(1 - (dz - DESK_UP) / 300) * cl((YL - p[1]) / 200); return a > 0.003 ? { f, a } : null; }
// the red route, laptop to vault, in the order of events (a 3D polyline from the laptop's lane point), and where each storey's part of it lies
const ROUTE = WAY.slice(WAY.findIndex(w => w[0] === 'laptop')).map(w => w[1]);
const ROUTE_CUM = (() => { const o = [0]; for (let i = 1; i < ROUTE.length; i++) o.push(o[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1], ROUTE[i][2] - ROUTE[i - 1][2])); return o; })();

/* ---------- the views ---------- */
// fit points into a box fx x fy centred at (cx, cy) (as LIB.factory's fitView; degrees in, degrees out)
function fitView(yaw, pitch, pts, fx, fy, cx = 800, cy = 450, smax = 1.2, tz = 300) {
  const keep = Object.assign({}, MCV); let tx = 600, ty = 0, s = 1; const vw = () => ({ yaw: yaw * DEGR, pitch: pitch * DEGR, tx, ty, tz, s: 1, cY: 1, sY: 0, cP: 1, sP: 0 });
  for (let i = 0; i < 6; i++) { const r = mcRectOf(pts, vw(), 1), ox = r.x + r.w / 2 - 800, oy = r.y + r.h / 2 - 450, sp = Math.sin(pitch * DEGR), cY = Math.cos(yaw * DEGR), sY = Math.sin(yaw * DEGR), yr = oy / sp;
    tx += ox * cY + yr * sY; ty += -ox * sY + yr * cY; s = Math.min(fx / r.w, fy / r.h, smax); }
  { const dx = (800 - cx) / s, dy = (450 - cy) / s, sp = Math.sin(pitch * DEGR), cY = Math.cos(yaw * DEGR), sY = Math.sin(yaw * DEGR), yr = dy / sp; tx += dx * cY + yr * sY; ty += -dx * sY + yr * cY; }
  mcSetView(keep); return { yaw, pitch, tx, ty, tz, s };
}
const boxPts = b => mcBoxPts(b);
const ALLPTS = [].concat(boxPts([FX0, FY0, -SLAB, FX1, FY1, TOP]), boxPts([XL - 192, YL - 192, -SLAB, XL + 192, YL + 192, SHTOP + 34]), boxPts([XR - 192, YL - 192, -SLAB, XR + 192, YL + 192, SHTOP + 34]));
const storeyPts = f => [].concat(...ST.filter(s => s.f === f).map(s => boxPts(boxOf(s.id, f))), boxPts([-420, FY0, ZF(f), 1420, WY, ZF(f) + HW]), boxPts([-420, 0, ZF(f), XR, 260, ZF(f) + 40]));
// the world points of some stations (their boxes), for fitting a view of your own: BLDG.fitView(yaw, pitch, BLDG.pts('laptop', 'board'), 1080, 560, 860, 540)
const pts = (...ids) => [].concat(...ids.map(id => boxPts(boxOf(id, STN[id].f))));
const YAW = [38, 44, 36, 40], PITCH = 32;                 // a storey's yaw, alternating sides of 40 degrees from storey to storey
const FITBOX = { cx: 860, cy: 548, fx: 1180, fy: 600 };   // the storeys are framed clear of the headline (top left) and the chrome
const BOXES = {};
function boxOf(id, f) { if (!BOXES[id]) { const keep = MCS.list.length, off = MCS.off; MCS.off = [0, 0, ZF(f)]; const r = STN[id].build(0); MCS.list.length = keep; MCS.off = off; BOXES[id] = r; } const b = BOXES[id].box; return [b[0], b[1], b[2] + ZF(f), b[3], b[4], b[5] + ZF(f)]; }
const VIEWS = {};
const view = {
  // straight down over the roof's centre, close enough that the roof covers the whole frame (the portal from the map)
  top: () => ({ yaw: 40, pitch: 89, tx: 585, ty: 79, tz: TOP, s: 2.3 }),
  // storey f framed under the headline, at its own yaw
  storey: f => VIEWS['s' + f] || (VIEWS['s' + f] = fitView(YAW[f], PITCH, storeyPts(f), FITBOX.fx, FITBOX.fy, FITBOX.cx, FITBOX.cy, 1.2, ZF(f) + 150)),
  // the x-ray cross-section, composed like LIB.tower's reveal: the whole building at full height right of the headline column, a
  // band per storey (XR_V: low and turned, so the slabs never overlap), room for storey callouts on both sides
  xray: () => VIEWS.xr || (VIEWS.xr = fitView(XR_V.yaw, XR_V.pitch, ALLPTS, XR_V.fx, XR_V.fy, XR_V.cx, XR_V.cy, 2, 1500)),
};
// a following crane: the storey framing at the height of a point (the dot), its yaw blended between the storeys it is between
function follow(p, o = {}) {
  const f = cl((p[2] - HOVER) / H, 0, 3), i = Math.min(2, Math.floor(f)), e = eio2(f - i), A = view.storey(i), B = view.storey(i + 1);
  return { yaw: lp(A.yaw, B.yaw, e), pitch: PITCH, tx: lp(A.tx, B.tx, e), ty: lp(A.ty, B.ty, e), tz: p[2] - HOVER + 150 + (o.dz || 0), s: o.s || A.s };
}
// the storeys' alphas with storey f in view: the ones above it gone (the cutaway), the ones below kept dark under it, for depth
const cutaway = (f, below = 0.38) => [0, 1, 2, 3].map(i => (i < f ? below : i === f ? 1 : 0));
// the same while the dot rides between storeys: fr is its storey as a number (2.5 = halfway from floor 4 down to floor 3); the storey it
// leaves fades out as it goes, the one it reaches comes up from dark and is in when it arrives
const cutawayAt = (fr, below = 0.38) => [0, 1, 2, 3].map(i => (i >= fr ? cl(1 - (i - fr)) : lp(below, 1, cl(1 - (fr - i)))));
// the storey (as a number) of a point: (z - hover) / storey height, clamped to 0..3
const storeyAt = p => cl((p[2] - HOVER) / H, 0, 3);
// blend two views (the zoom in log space)
const mixView = (A, B, e) => ({ yaw: lp(A.yaw, B.yaw, e), pitch: lp(A.pitch, B.pitch, e), tx: lp(A.tx, B.tx, e), ty: lp(A.ty, B.ty, e), tz: lp(A.tz, B.tz, e), s: Math.exp(lp(Math.log(A.s), Math.log(B.s), e)) });
const setView = v => mcSetView({ yaw: v.yaw * DEGR, pitch: v.pitch * DEGR, tx: v.tx, ty: v.ty, tz: v.tz, s: v.s });
// a world point on screen through a view
function toScreen(v, p) { const keep = Object.assign({}, MCV); setView(v); const q = mcP(p[0], p[1], p[2]); mcSetView(keep); return [q[0], q[1]]; }

/* ---------- drawing ---------- */
// one storey's slab: its top (a faint dot grid on it: points, not tiles), front and right faces; glass in the x-ray
function slab(f, z, a, xr, isRoof) {
  const c_ = R.ctx, q = (x, y, zz) => mcP(x, y, zz), th = isRoof ? ROOFT : SLAB, top = isRoof ? ROOF : MC_P.floorTop;
  const T4 = [q(FX0, FY0, z), q(FX1, FY0, z), q(FX1, FY1, z), q(FX0, FY1, z)];
  const fr = [q(FX0, FY1, z), q(FX1, FY1, z), q(FX1, FY1, z - th), q(FX0, FY1, z - th)], rt = [q(FX1, FY0, z), q(FX1, FY1, z), q(FX1, FY1, z - th), q(FX1, FY0, z - th)];
  const solid = 1 - xr, ga0 = c_.globalAlpha;
  c_.globalAlpha = ga0 * a * lp(1, 0.55, xr); mcPoly(c_, rt); c_.fillStyle = mix(MC_P.floorSide, '#000000', 0.2); c_.fill();
  c_.globalAlpha = ga0 * a * lp(1, 0.6, xr); mcPoly(c_, fr); c_.fillStyle = mcTone('wall', 0.5); c_.fill();
  c_.globalAlpha = ga0 * a * lp(1, 0.45, xr); mcPoly(c_, T4); c_.fillStyle = xr > 0 ? mix(top, NEU('#161B17'), xr) : top; c_.fill();
  if (xr > 0.003) { c_.globalAlpha = ga0 * a * 0.11 * xr; c_.fillStyle = COL.brandDeep; c_.fill(); }   // the x-ray's glass: a faint lit fill
  if (!isRoof && solid > 0.01 && MCV.s > 0.18) {                                  // the dot grid
    c_.globalAlpha = ga0 * a * solid * 0.55; c_.fillStyle = NEU('#3E4740'); const st_ = 140, rr_ = Math.max(0.8, 2.6 * MCV.s); c_.beginPath();
    for (let x = FX0 + 70; x < FX1; x += st_) for (let y = FY0 + 70; y < FY1; y += st_) { const p = q(x, y, z + 0.5); if (p[0] < -10 || p[0] > SW + 10 || p[1] < -10 || p[1] > SH + 10) continue; c_.moveTo(p[0] + rr_, p[1]); c_.arc(p[0], p[1], rr_, 0, TAU); }
    c_.fill();
  }
  // the lit edges: the front and right top edges in the brand line with a soft glow under them (light, in a problem part, as the
  // reference factory's coloured floor edges); the whole outline in the x-ray
  const edge = () => { c_.beginPath(); c_.moveTo(T4[3][0], T4[3][1]); c_.lineTo(T4[2][0], T4[2][1]); c_.lineTo(T4[1][0], T4[1][1]); if (xr > 0.01) { c_.lineTo(T4[0][0], T4[0][1]); c_.closePath(); } };
  c_.strokeStyle = COL.brandLine; c_.lineJoin = 'round';
  if (!isRoof && solid > 0.01) { c_.globalAlpha = ga0 * a * solid * 0.22; c_.lineWidth = Math.max(4, 9 * MCV.s); edge(); c_.stroke(); }
  c_.globalAlpha = ga0 * a * (isRoof ? lp(0.55, 0.95, xr) : 0.95); c_.lineWidth = lp(isRoof ? 1.6 : 2, 1.4, xr); edge(); c_.stroke(); c_.lineJoin = 'miter';
  c_.globalAlpha = ga0;
}
// the lanes and floor decals queued for storey f (the kit's floor queue), drawn on its slab
function floorQueue(f) {
  const c_ = R.ctx;
  for (const ln of MCF.lanes) { if (ln.fl !== f) continue; const L_ = ln.s1 === undefined ? ln.path.L : ln.s1, S0 = ln.s0;
    c_.globalAlpha = 0.85 * ln.ch; mcPoly(c_, mcRibbon(ln.path, S0, L_, ln.w * 1.9, ln.z)); c_.fillStyle = NEU('#0D100D'); c_.fill();
    c_.globalAlpha = ln.a; mcPoly(c_, mcRibbon(ln.path, S0, L_, ln.w * 0.5, ln.z)); c_.fillStyle = ln.col; c_.fill(); c_.globalAlpha = 1; }
  for (const d of MCF.decals) { if (d.fl !== f) continue; const q = (x, y, z) => mcP(x, y, z);
    if (d.k === 'glow') { for (const [sc, k] of [[1, 0.13], [0.72, 0.17], [0.44, 0.22]]) { const pts = []; for (let i = 0; i < 28; i++) pts.push(q(d.x + Math.cos(i / 28 * TAU) * d.rx * sc, d.y + Math.sin(i / 28 * TAU) * d.ry * sc, d.z)); c_.globalAlpha = d.a * k / 0.17; mcPoly(c_, pts); c_.fillStyle = d.col; c_.fill(); } }
    else if (d.k === 'arc') { const n = Math.max(6, Math.ceil(Math.abs(d.a1 - d.a0) / TAU * 64)), o = [], inn = []; for (let i = 0; i <= n; i++) { const t = lerp(d.a0, d.a1, i / n); o.push(q(d.x + Math.cos(t) * d.r1, d.y + Math.sin(t) * d.r1, d.z)); inn.push(q(d.x + Math.cos(t) * d.r0, d.y + Math.sin(t) * d.r0, d.z)); } c_.globalAlpha = d.a; mcPoly(c_, o.concat(inn.reverse())); c_.fillStyle = d.col; c_.fill(); }
    else if (d.k === 'rect') { c_.globalAlpha = d.a; mcPoly(c_, [q(d.x0, d.y0, d.z), q(d.x1, d.y0, d.z), q(d.x1, d.y1, d.z), q(d.x0, d.y1, d.z)]); c_.fillStyle = d.col; c_.fill(); }
    c_.globalAlpha = 1; }
}
// a storey's static solids: walls, the far end wall, a corner column, and its stations (cached by the kit: built once)
function buildStorey(f, hot) {
  const Z = ZF(f), Hw = HW, off = MCS.off; MCS.off = [0, 0, Z]; MCS.fl = f; MCS.hot = 0;
  mcCache('bd:walls:' + f, () => { mcBox(FX0, FY0, 0, FX1, WY, Hw, WALLM); mcBox(FX0, WY, 0, FX1, WY + 3, 26, 'iron'); mcBox(FX0, FY0, 0, FX0 + WALLT, FY1, Hw, WALLM); mcBox(FX1 - 46, FY1 - 46, 0, FX1, FY1, Hw, 'steel2'); mcBox(FX0, FY1 - 46, 0, FX0 + 46, FY1, Hw, 'steel2'); EXTRA[f](); return null; });
  for (const s of ST) { if (s.f !== f) continue; const h = s.hotable && (hot[s.id] || 0) >= 0.5 ? 1 : 0; MCS.hot = h; mcCache('bd:' + s.id + ':' + h, () => s.build(h)); }
  MCS.hot = 0; MCS.off = off;
}
// the dispatcher at the laptop (texture: dim, lit by the screen; never brighter than the dot)
function dispatcher(a) {
  if (a <= 0.01) return; const off = MCS.off; MCS.off = [0, 0, ZF(3)]; MCS.fl = 3; MCS.hot = 0;
  const f0 = MCS.list.length; mcAnalyst(554, WY + 214, 0, [580, WY + 132, 86], [520, WY + 134, 86], { a }); MCS.off = off;
  for (let i = f0; i < MCS.list.length; i++) MCS.list[i].o = Object.assign({}, MCS.list[i].o, { a: (MCS.list[i].o.a === undefined ? 1 : MCS.list[i].o.a) * a });
}
// the lifts: a shaft (four corner posts and a frame on top) and a car (a platform with a lit sill on the side it opens to)
function shaft(x, y, z0, z1) { const h = 170, w = 11; for (const sx of [-1, 1]) for (const sy of [-1, 1]) mcBox(x + sx * h - w, y + sy * h - w, z0, x + sx * h + w, y + sy * h + w, z1, 'iron'); mcBox(x - h - w, y - h - w, z1, x + h + w, y + h + w, z1 + 24, 'iron'); }
function car(x, y, z) {
  mcBox(x - 148, y - 148, z - 30, x + 148, y + 148, z, 'steel'); mcBox(x - 148, y - 148, z, x + 148, y - 132, z + 4, 'data', { col: LANE });
  mcBox(x - 148, y + 130, z, x + 148, y + 148, z + 74, 'steel2'); for (const sx of [-1, 1]) mcBox(x + sx * 148 - (sx > 0 ? 18 : 0), y - 110, z, x + sx * 148 + (sx < 0 ? 18 : 0), y + 130, z + 74, 'steel2');
}
// the red route, as one ribbon: the part between length fractions e0 and e1, only the points that kp keeps (a storey, or the lifts)
function routeRibbon(e0, e1, kp, a) {
  if (a <= 0.003 || e1 <= e0) return; const Lt = ROUTE_CUM[ROUTE_CUM.length - 1], d0 = e0 * Lt, d1 = e1 * Lt; let run = [];
  const flush = () => { if (run.length > 1) { const P = run.map(p => mcP(p[0], p[1], p[2] - HOVER + 2)); ribbonPath(P, Math.max(5, 34 * MCV.s), ATK, a, { glow: Math.max(6, 22 * MCV.s) }); } run = []; };
  for (let i = 1; i < ROUTE.length; i++) {
    const A_ = ROUTE[i - 1], B_ = ROUTE[i], s0 = ROUTE_CUM[i - 1], s1 = ROUTE_CUM[i]; if (s1 <= d0 || s0 >= d1) { flush(); continue; }
    if (!kp(A_, B_)) { flush(); continue; }
    const pa = s0 < d0 ? A_.map((v, k) => lerp(v, B_[k], (d0 - s0) / (s1 - s0))) : A_, pb = s1 > d1 ? A_.map((v, k) => lerp(v, B_[k], (d1 - s0) / (s1 - s0))) : B_;
    if (!run.length) run.push(pa); run.push(pb);
  }
  flush();
}
const onStorey = f => (A_, B_) => Math.abs(A_[2] - Zd(f)) < 1 && Math.abs(B_[2] - Zd(f)) < 1;
const inLift = (A_, B_) => Math.abs(A_[2] - B_[2]) > 1;

/* BLDG.draw(view, st): the building through a view, in state st (every field optional):
     a: alpha (a cross-dissolve) · storeys: [floor 1 .. floor 4] alpha each (the cutaway: storeys above the one in view fade out)
     roof: 0..1 · xray: 0..1 (slabs turn to glass, walls and stations ghost to 22 %, the stations in hot stay lit)
     hot: { laptop, console, finance, vault, ledger, cabinets } 0..1 (a compromised station: a red screen from 0.5; above its rest
           of 0.55 a red flare on its screen; in the x-ray a red glow under it unless the dot's pool is there)
     route: [e0, e1] or e1 (the red route ribbon, laptop to vault, by length) · routeA: its alpha (default 1)
     shafts: 0..1, or { L, R } each · shaftZ: { L: [z0, z1], R: [z0, z1] } (a shaft's height; default the whole building)
     cars: { L, R } (the cars' floor heights, kit z; default L at floor 3, R at floor 4)
     dot: { p: [x, y, z], r (px), T (its pulse clock), period, a, key: 0..1 (the stolen key orbiting it, a second ring), flare: 0..1
           (a red burst: the key lifting), pool: 0..1 (its light pool's strength, default 1) } or null
     thread: 0..1 (the laptop's call-out shooting up out of the top of the frame) · dispatcher: 0..1 (default 1)
     lanes: 0..1 (default 1) · ground: 0..1 (default 1) */
function draw(v, st = {}) {
  const a = st.a === undefined ? 1 : st.a; if (a <= 0.003) return;
  c.save(); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.miterLimit = 10; c.setLineDash([]); c.lineWidth = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0;
  try { drawIn(v, st, a); } finally { c.restore(); }
}
function drawIn(v, st, a) {
  setView(v);
  const SA = st.storeys || [1, 1, 1, 1], xr = cl(st.xray || 0), hot = st.hot || {}, rt = st.route === undefined ? [0, 0] : (Array.isArray(st.route) ? st.route : [0, st.route]), ra = (st.routeA === undefined ? 1 : st.routeA) * a;
  const dot = st.dot && st.dot.a !== 0 ? st.dot : null, dotF = dot ? storeyOf(dot.p) : null;
  // the roof covering a straight-down view (the portal): nothing under it shows, so nothing under it is built or drawn
  const covered = (st.roof === undefined ? 1 : st.roof) >= 0.999 && xr < 0.002 && v.pitch > 80;
  if (covered) { c.globalAlpha = 1; slab(NF, TOP, a, 0, true); if (dot && dot.mark !== false) drawDot(dot, a); c.globalAlpha = 1; return; }
  mcBegin(); mcFloorBegin();
  for (let f = 0; f < NF; f++) if (SA[f] > 0.003) buildStorey(f, hot);
  dispatcher((st.dispatcher === undefined ? 1 : st.dispatcher) * (SA[3] > 0.003 ? 1 : 0));
  // the floor queue: lanes (brand light, a problem part), the compromised stations' red glow, the dot's pulse ring and light pool
  const la = st.lanes === undefined ? 1 : st.lanes;
  for (let f = 0; f < NF; f++) if (la > 0.003) mcLane(LANES[f], { z: ZF(f), fl: f, col: LANE, a: 0.55 * la * lp(1, 0.55, xr), w: 15, ch: la });
  // only the dot has a light pool (a station's glow beside it read as a red smear); in the x-ray the compromised stations away
  // from the dot get a soft glow, so the cross-section shows four lit stations
  const pool = dot ? poolOf(dot.p) : null, pA = pool ? pool.a * (dot.a === undefined ? 1 : dot.a) * (dot.pool === undefined ? 1 : dot.pool) : 0;
  if (xr > 0.003) for (const s of ST) { const h = hot[s.id] || 0; if (!s.hotable || h <= 0.003) continue; const near = dot && pool && pool.f === s.f && Math.abs(dot.p[0] - s.x) < 450 ? 1 : 0;
    if (near < 1) mcGlow(s.x, WY + 140, 240, 170, ATK, 0.36 * h * xr, ZF(s.f), s.f); }
  if (pA > 0.003) { const p = dot.p, Zf = ZF(pool.f), ph = ((dot.T || 0) % (dot.period || 1.2) + (dot.period || 1.2)) % (dot.period || 1.2) / (dot.period || 1.2);
    mcGlow(p[0], p[1], 150, 150, ATK, 0.42 * pA, Zf, pool.f);
    // its ring on the floor, pulsing with the dot; not in the x-ray (the dot's own ring pulses; a cached still window freezes the floor)
    if (xr < 0.997) mcRingArc(p[0], p[1], 60 + 110 * eo3(ph), 72 + 110 * eo3(ph), 0, TAU, ATK, 0.7 * (1 - ph) * pA * (1 - xr), Zf, pool.f); }
  // the ground
  const gA = (st.ground === undefined ? 1 : st.ground) * a;
  if (gA > 0.003) { const q = (x, y) => mcP(x, y, -SLAB); c.globalAlpha = gA; mcPoly(c, [q(-1500, -1100), q(2700, -1100), q(2700, 1700), q(-1500, 1700)]); c.fillStyle = NEU('#121713'); c.fill();
    c.globalAlpha = gA * 0.5; c.strokeStyle = NEU('#202722'); c.lineWidth = 1; c.beginPath(); for (let x = -1500; x <= 2700; x += 300) { const p0 = q(x, -1100), p1 = q(x, 1700); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); } for (let y = -1100; y <= 1700; y += 300) { const p0 = q(-1500, y), p1 = q(2700, y); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); } c.stroke(); c.globalAlpha = 1; }
  // storeys, bottom to top: the slab, its floor queue, the route on it, its solids (ghosted or fading through an offscreen layer, so
  // they never show through each other), its compromised stations at full strength, and the dot if it stands there
  for (let f = 0; f < NF; f++) {
    const sa = SA[f] * a; if (sa <= 0.003) continue;
    if (xr < 0.002 && sa < 0.999) {                                  // storeys fading or kept dark under the one in view: one layer for a run of equal ones (cheaper)
      let g = f; while (g + 1 < NF && Math.abs(SA[g + 1] * a - sa) < 1e-3) g++;
      layer(() => { for (let i = f; i <= g; i++) { c.globalAlpha = 1; slab(i, ZF(i), 1, 0, false); floorQueue(i); routeRibbon(rt[0], rt[1], onStorey(i), ra / Math.max(a, 1e-3)); c.globalAlpha = 1; mcFlush(s => s.fl === i, sa < 0.6 ? 10 : 0); flares(i, hot); } }, null, sa);
      if (dot && dot.mark !== false && dotF !== null && dotF >= f && dotF <= g) drawDot(dot, a);
      f = g; continue;
    }
    c.globalAlpha = 1; slab(f, ZF(f), sa, xr, false);
    if (sa >= 0.999) floorQueue(f); else layer(() => floorQueue(f), null, sa);
    routeRibbon(rt[0], rt[1], onStorey(f), ra * SA[f]);
    const ghost = sa * lp(1, 0.22, xr);
    c.globalAlpha = 1;
    if (ghost >= 0.999) mcFlush(s => s.fl === f && !s.hot); else if (ghost > 0.003) layer(() => { c.globalAlpha = 1; mcFlush(s => s.fl === f && !s.hot); }, null, ghost);
    if (sa >= 0.999) { mcFlush(s => s.fl === f && s.hot); flares(f, hot); } else layer(() => { c.globalAlpha = 1; mcFlush(s => s.fl === f && s.hot); flares(f, hot); }, null, sa);
    if (dot && dot.mark !== false && dotF === f) drawDot(dot, a);
  }
  // the roof
  const rf = (st.roof === undefined ? 1 : st.roof) * a;
  if (rf > 0.003) { c.globalAlpha = 1; slab(NF, TOP, rf, xr, true); }
  // the front layer: the shafts (in the cross-section and while a lift runs, never as bars across a close view), the cars, a riding
  // dot. shafts: one alpha for both, or { L, R } each; shaftZ: { L: [z0, z1], R: [z0, z1] } a shaft's height (default the building's)
  const cars = st.cars || { L: ZF(2), R: ZF(3) }, shO = st.shafts && typeof st.shafts === 'object' ? st.shafts : { L: st.shafts || 0, R: st.shafts || 0 }, shZ = st.shaftZ || {};
  const one = (side, x, al) => { mcBegin(); MCS.fl = 9; const z = shZ[side] || [-SLAB, SHTOP]; shaft(x, YL, z[0], z[1]); car(x, YL, cars[side]);
    const sg = al * a * lp(1, 0.45, xr); c.globalAlpha = 1; if (sg >= 0.999) mcFlush(); else layer(() => { c.globalAlpha = 1; mcFlush(); }, null, sg); };
  if (shO.L > 0.003 && Math.abs(shO.L - shO.R) < 1e-4 && !shZ.L && !shZ.R) {            // both alike (the cross-section): one layer
    mcBegin(); MCS.fl = 9; for (const x of [XL, XR]) shaft(x, YL, -SLAB, SHTOP); car(XL, YL, cars.L); car(XR, YL, cars.R);
    const sg = shO.L * a * lp(1, 0.45, xr); c.globalAlpha = 1; if (sg >= 0.999) mcFlush(); else layer(() => { c.globalAlpha = 1; mcFlush(); }, null, sg);
  } else { if (shO.L > 0.003) one('L', XL, shO.L); if (shO.R > 0.003) one('R', XR, shO.R); }
  routeRibbon(rt[0], rt[1], inLift, ra);
  if (dot && dot.mark !== false && dotF === null) drawDot(dot, a);
  // the call-out: a red thread from the laptop up out of the top of the frame
  const th = st.thread || 0;
  // (it leaves from the laptop's lid)
  if (th > 0.003) { const p0 = mcP(560, WY + 76, ZF(3) + 150), p1 = mcP(560, WY + 76, ZF(3) + 150 + 6000 * eo3(th)); glowLine([p0, p1], ATK, 2.6, a * cl(th * 3), 3.6); }
  if (st.numbers !== false) floorNumbers(st, a, xr, SA);
  c.globalAlpha = 1;
}
// the x-ray's floor numbers: a small plate just right of each slab's front right corner, in the frame's plane (no text on the slab)
function floorNumbers(st, a, xr, SA) {
  if (xr <= 0.01) return;
  for (let f = 0; f < NF; f++) { const q = mcP(FX1, FY1, ZF(f)), x0 = q[0] + 12, y0 = q[1] - 13, A_ = a * SA[f] * xr; if (A_ <= 0.003) continue;
    c.globalAlpha = A_ * 0.92; c.fillStyle = COL.panel; c.beginPath(); c.roundRect(x0, y0, 26, 26, 7); c.fill(); c.globalAlpha = A_ * 0.8; c.strokeStyle = COL.brandLine; c.lineWidth = 1.2; c.stroke();
    withAlpha(A_, () => line(String(f + 1), x0 + 13, y0 + 18.5, { size: 15, weight: 500, fam: SANS, color: COL.fg, align: 'center' })); }
}
// a station's flare as the attack takes it (hot above its rest of 0.55, up to 1): red light on its screen, gone at rest
function flares(f, hot) {
  for (const s of ST) { if (s.f !== f || !s.gp) continue; const h = hot[s.id] || 0, fl = cl((h - 0.55) / 0.45); if (fl <= 0.003) continue;
    const q = mcP(s.gp[0], s.gp[1], s.gp[2] + ZF(f)), r = Math.max(5, 16 * MCV.s); dot(q[0], q[1], r, ATK, 0.55 * fl, 3.2); }
}
// the attack in the building: the engine's attack dot (the same mark as on the map, so the portal hands over exactly), plus the key
// (a 22 px glyph orbiting it once taken; d.flare 0..1: a red burst as it lifts)
function drawDot(d, a) {
  const q = mcP(d.p[0], d.p[1], d.p[2]), da = (d.a === undefined ? 1 : d.a) * a, r = d.r || 8;
  attackDot(q[0], q[1], r, da, d.T || 0, d.period || 1.2);
  const fl = d.flare || 0;
  if (fl > 0.003 && fl < 0.997) { dot(q[0], q[1], r * 1.5, ATK, da * 0.75 * (1 - fl), 3.4); ringAt(q[0], q[1], r + 8 + 52 * eo3(fl), ATK, da * 0.95 * (1 - fl), 2.4); }
  const k = d.key || 0;
  if (k > 0.003) { ringAt(q[0], q[1], r + 7, ATK, da * k * 0.9, 1.6);
    const t = (d.T || 0) * 1.6, rr_ = r + 26 * lp(2.2, 1, eo3(k)), x = q[0] + rr_ * Math.cos(t), y = q[1] + rr_ * 0.55 * Math.sin(t);
    dot(x, y, 9, ATK, da * k * 0.5, 2.4); icon('pam', x, y, 22, mix(ATK, '#FFFFFF', 0.35), { alpha: da * k, glow: 0.5 }); }
}

/* the still cache (failure-log V19): BLDG.drawBuffered(view, st, key) composes the building on a CPU canvas and copies it 1:1; with a key
   (a hold's still window, while nothing in the building moves) it composes once and reuses the copy; without one it composes live
   through the same canvas, so a cached frame equals a live one to the pixel. The dot's mark (and its key) is drawn live on top (its
   pulse may still be easing into the hold); its light pool is in the composite (static in the x-ray, whose pool has no floor ring).
   The cost: no idle motion in the building during a cached window (V20). Keyed by theme, view key and the device transform.
   Descent uses it for the x-ray's still window only, switching from draw() at its start: measured, the switch frame differs from a
   live one by nothing visible (see 40_descent.js). */
const STILLC = []; let BUF = null;
function drawBuffered(v, st = {}, key) {
  const dom = typeof document !== 'undefined' && typeof document.createElement === 'function' && c && c.canvas && typeof c.getTransform === 'function';
  if (!dom) { draw(v, st); return; }
  const m = c.getTransform(), cw = c.canvas.width, ch = c.canvas.height, mk = () => { const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; return cv; };
  // the composite starts from a copy of the frame as it is (the stage the film driver drew), so the building's additive glows blend
  // onto the same pixels as they would live; text (the floor numbers) and the dot's mark are drawn live on top after the copy
  const world = Object.assign({}, st, { dot: st.dot ? Object.assign({}, st.dot, { mark: false }) : null, numbers: false }), compose = cv => { const x = cv.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.shadowBlur = 0; x.filter = 'none'; x.imageSmoothingEnabled = false; x.drawImage(c.canvas, 0, 0);
    x.globalCompositeOperation = 'source-over'; x.lineWidth = 1; x.lineCap = 'butt'; x.lineJoin = 'miter'; x.miterLimit = 10; x.setLineDash([]); x.imageSmoothingEnabled = true; x.setTransform(m);
    const kc = c, kg = GA; c = x; GA = 1; try { draw(v, world); } finally { c = kc; GA = kg; } };
  let cv;
  if (key) { const k = [THEME_ID, key, m.a, m.b, m.c, m.d, m.e, m.f, cw, ch].join(); let e = STILLC.find(o => o.k === k); if (!e) { e = { k, cv: mk() }; compose(e.cv); STILLC.push(e); if (STILLC.length > 4) STILLC.shift(); } cv = e.cv; }
  else { if (!BUF || BUF.width !== cw || BUF.height !== ch) BUF = mk(); compose(BUF); cv = BUF; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = cl(GA); c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0); c.restore();
  const a = st.a === undefined ? 1 : st.a; setView(v);
  c.save(); floorNumbers(st, a, cl(st.xray || 0), st.storeys || [1, 1, 1, 1]); c.restore();
  if (st.dot && st.dot.a !== 0) { c.save(); drawDot(st.dot, a); c.restore(); }
}

/* ---------- anchors and labels ---------- */
// a named point on screen through a view: a station ('laptop', 'console', 'finance', 'vault', ...: its top), a waypoint, or 'roof'
function at(v, name) {
  if (STN[name]) { const s = STN[name], f = s.f, b = boxOf(name, f), BX = BOXES[name].top; return toScreen(v, [BX[0], BX[1], BX[2] + ZF(f)]); }
  if (WI[name] !== undefined) return toScreen(v, way(name));
  if (name === 'roof') return toScreen(v, [585, 79, TOP]);
  return null;
}
// the building's silhouette on screen through a view (the convex hull of its corners, shafts included)
const hullOf = v => { const keep = Object.assign({}, MCV); setView(v); const P = ALLPTS.map(p => { const q = mcP(p[0], p[1], p[2]); return [q[0], q[1]]; }); mcSetView(keep); return hull(P); };
// callout places for the cross-section: one per storey on alternating sides (floor 4 right, floor 3 left, ...), level with the storey's
// compromised station, the label at least gap px clear of the building's silhouette. labels: [{ name, facts: [...] }] floor 4 first.
// Returns [{ f, P: [[x, y, z]], offs: [[0, ox, oy]] }] for the engine's callout(cm, P, offs, name, facts, t0, u, a, COL.orange)
function xrayLabels(v, labels, gap = 34) {
  const H_ = hullOf(v), out = [];
  const xAt = (y, side) => { let best = side > 0 ? -1e9 : 1e9; for (let i = 0; i < H_.length; i++) { const A_ = H_[i], B_ = H_[(i + 1) % H_.length]; if ((A_[1] - y) * (B_[1] - y) > 0 || A_[1] === B_[1]) continue; const x = lerp(A_[0], B_[0], (y - A_[1]) / (B_[1] - A_[1])); best = side > 0 ? Math.max(best, x) : Math.min(best, x); } return best; };
  labels.forEach((lb, i) => {
    const f = 3 - i, side = i % 2 === 0 ? 1 : -1, P = at(v, HOT_OF[f]), facts = [].concat(lb.facts || []);
    const bw = Math.max(tw(lb.name, { size: 18, weight: 600, fam: DISP }), ...facts.map(t => tw(t, { size: 14, weight: 500, fam: SANS })));
    const oy = 0, ly = P[1] + oy, edge = Math.max(...[-24, 0, 12 + 19 * facts.length].map(dy => side > 0 ? xAt(ly + dy, 1) : -xAt(ly + dy, -1))) * side;
    const ox = side > 0 ? edge + gap + 12 - P[0] : edge - gap - 12 - P[0];
    out.push({ f, P: [[P[0], P[1], 10]], offs: [[0, ox, oy]], side, w: bw });
  });
  return out;
}

/* ---------- the API ----------
   Views (degrees): BLDG.view.top() straight down over the roof, covering the frame (the portal) · BLDG.view.storey(f) storey f
   (0 = floor 1 .. 3 = floor 4) framed under the headline at its own yaw · BLDG.view.xray() the cross-section, the building at full
   height right of the headline column · BLDG.follow(p, { dz, s }) the following crane at a point's height · BLDG.mixView(A, B, e)
   BLDG.fitView(yaw, pitch, pts, fx, fy, cx, cy, smax, tz) with BLDG.pts(...stations) for a framing of your own · BLDG.FITBOX
   World: BLDG.H (760), BLDG.ZF(f), BLDG.TOP, BLDG.HOVER, BLDG.XL, BLDG.XR, BLDG.YL, BLDG.ROOF (= MAP.ROOF) · BLDG.ST (station ids)
   BLDG.HOT_OF (the compromised station of each storey) · BLDG.WAY (waypoint names) · BLDG.way(name) · BLDG.along(a, b, e)
   BLDG.storeyOf(p) (a storey, or null while riding) · BLDG.storeyAt(p) (as a number) · BLDG.cutaway(f) · BLDG.cutawayAt(fr)
   Draw: BLDG.draw(view, st) (st fields above draw()) · BLDG.drawBuffered(view, st, key) the still cache
   Labels: BLDG.at(view, name) a station's top, a waypoint or 'roof' on screen · BLDG.toScreen(view, p) · BLDG.hullOf(view)
   BLDG.xrayLabels(view, [{ name, facts }] floor 4 first) -> [{ f, P, offs, side, w }] for the engine's callout */
return { H, NF, HOVER, ROOF, TOP, XL, XR, YL, ZF, STOREY, ST: ST.map(s => s.id), HOT_OF, WAY: WAY.map(w => w[0]), way, along, storeyOf,
  view, follow, cutaway, cutawayAt, storeyAt, mixView, fitView, pts, FITBOX, toScreen, at, hullOf, xrayLabels, draw, drawBuffered, MC_ISO, kit: { mcP, mcSetView, MCV } };
})();
