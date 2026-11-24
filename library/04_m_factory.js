/* ===== LIB.factory and LIB.wip: "Securing AI as a software factory" (platform) and its closing "work in progress" (closer) =====
   Source: example/reference-decks/soc-platform-deck.html, Part 3 (the embedded factory film: an investigation-factory
   kit, its terrace extras and 52_factory.js), cut there into 17 deck items fplan … fend, fwip. One continuous shot, 101.8 s.
   Message:   one AI agent moves through a building of three floors, and every floor is a layer of control: the cognitive floor
              (its mind), the integration floor (its ecosystem) and the runtime floor (its actions). Each floor has its
              control gates; every verdict runs along a lane into one SOC room.
   World:     an orthographic isometric renderer (a depth-sorted solids flush, flat-shaded graphite equipment on the dark floor):
              three raised floors stacked as terraces (graded layer hues on their rims: a muted violet for cognitive, azure for
              integration, sand for runtime), the SOC room on the ground beside them in the platform colour, lit ramps, lanes in
              the data colour (COL.sec), outcome bays with floor rings, a white bot hovering over its glow ring.
   Opening:   the factory boots up: seen from straight above, the floors' edges light and the lanes trace themselves as light
              along the agent's whole route; the camera cranes down while the slabs rise (integration, cognitive, runtime, then
              the SOC walls), the equipment drops in station by station, faster and faster, the bays fade in as ghosts, and the
              bot scans into existence at the dock. HOLD fplan: the four floors named.
   Journey:   the bot is equipped on the integration floor (dock, supply-chain scan, registry, tool-call turnstile), takes the
              right ramp up to the cognitive floor (model gateway, prompt arch, response arch, the red-team room), the left ramp
              down to the runtime floor (action breaker, credential vault, approval desk, egress firewall), and every verdict
              lands in the SOC room. Gates open for it or not: Refused (attack colour, a cross), Parked (break amber, a pause),
              allowed (works colour, a check). One control plate per station: a 24 px name with its market term under it.
   Holds:     17, one per deck item: fplan fthrt fdock fscan freg ftool fgate fprmt fresp fteam fact fvault fappr fegrs fsoc
              fend fwip. In the still window of a hold ([H - 3.0, H + 0.3]) nothing moves: the frame is composed once on a CPU
              canvas and copied 1:1 (failure-log V19; the cost: no idle motion at the holds, V20).
   WIP:       after fend the camera pulls back while lanes run on into the dark, three new floors draft themselves as thin lit
              outlines with a scan line, unplaced equipment hovers, and one "In progress" plate appears (hold fwip).
              LIB.wip is that segment on its own (7.0 s, one hold, entry: a 1.0 s cross-dissolve from prev).
   Entry:     LIB.factory: a 1.6 s cross-dissolve from prev (libScene ENTRY) over the opening's top-down view. The reference's
              hand-off (a push into the act-3 part switch's screen with a carried bot glyph) is removed.
   Theme:     the kit's navy palette is mapped onto the theme: ground COL.bg, slate and steel materials NEU graphite at the same
              luminance, lanes and data parts COL.sec (petrol under ember), the SOC and its plates COL.teal, deny COL.orange,
              parked COL.red, allowed COL.green; the three floor hues are fixed graded layer hues.
   opts (factory): headlines [16] (fplan … fend), kickers [16], floors { cog, int, run, soc: [name, sub] }, threats [3 x [3]]
         (cognitive, integration, runtime), plates { <hold id>: [plate, ...] } (replace a hold's plates; their layout is then
         searched at draw time), wip (default true: end with the fwip segment; false ends at fend, 94.8 s), and the wip opts.
   opts (wip and factory): wipHeadline, wipKicker, wipPlate.
   Exports (factory): IDS (the deck item ids), CUTS (the cut times), HT (every hold's time), LABELS (the words at each hold).
   Cut it into deck items without changing a frame:
       const S = LIB.factory(); const ITEMS = splitScene(S, S.CUTS, S.IDS);      // 17 items fplan … fwip (16 with wip: false)
   Usage: LIB.factory({ headlines: [...], threats: [[...], [...], [...]] }), LIB.wip({ wipHeadline: 'More floors are on the way.' }) */
(() => {
  const DEF_THREATS = [['Prompt injection', 'Memory poisoning', 'Goal hijacking'], ['Rogue MCP servers', 'Supply chain attacks', 'Token abuse'], ['Credential theft', 'Shell abuse', 'Destructive actions']];
  const DEF_WIPPLATE = 'In progress';
  const DEF = {
    headlines: ['One agent. Three floors of control.', 'Every floor is an attack surface.', 'Every component arrives through one dock.', 'Malicious components never get fitted.', 'Every agent registered and right-sized.', 'Every tool call inspected first.',
      'Only approved models, within budget.', 'Hidden instructions refused at the prompt.', 'Answers checked before anyone sees them.', 'Tested before it ever launches.', 'Every action checked before it runs.', 'Credentials stay locked away.',
      'Destructive commands wait for a person.', 'Data leaves only where it should.', 'Every verdict lands in one SOC.', 'Every floor guarded. One platform.'],
    kickers: ['Three floors, one SOC', 'Three floors, one SOC', 'Integration floor', 'Integration floor', 'Integration floor', 'Integration floor', 'Cognitive floor', 'Cognitive floor', 'Cognitive floor', 'Cognitive floor',
      'Runtime floor', 'Runtime floor', 'Runtime floor', 'Runtime floor', 'The SOC', 'Three floors, one SOC'],
    wipHeadline: 'More floors are on the way.', wipKicker: 'Work in progress', wipPlate: DEF_WIPPLATE, threats: DEF_THREATS,
  };
  const DEF_FLOORS = { cog: ['Cognitive floor', 'the agent’s mind'], int: ['Integration floor', 'the agent’s ecosystem'], run: ['Runtime floor', 'the agent’s actions'], soc: ['SOC room', 'one place for every verdict'] };
  // a hex mix with a hex result (the kit's colour maths parses hex only)
  const fxMix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => Math.round(lp(A[i], B[i], cl(u))).toString(16).padStart(2, '0')).join('').toUpperCase(); };
  // the whole factory: the kit (renderer, builders, bot), the terrace extras and the scene; one instance per LIB call
  function buildFactory(o) {
    const FW = Object.assign({}, DEF_FLOORS, o.floors || {}), FLOORHUE = { cog: '#A08BF5', int: '#3F8CF5', run: '#E2AE84' };
const KIT = (() => {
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
const MCS = { list: [], off: [0, 0, 0], tint: null };
function mcBegin() { MCS.list.length = 0; MCS.off = [0, 0, 0]; }
// a solid: verts [[x,y,z]...], faces [[i,...]...] counter-clockwise seen from outside, mat (name or [light, dark]),
// o {smooth, col (emissive), a (alpha), flat (a decal: no edge), wire (outline only, o.col), paint (fn drawn on the face plane after it), z (sort priority)}
function mcMk(verts, faces, mat, o = {}) {
  const off = MCS.off, v = off[0] || off[1] || off[2] ? verts.map(p => [p[0] + off[0], p[1] + off[1], p[2] + off[2]]) : verts;
  let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (const p of v) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2]; }
  if (o.pO && (off[0] || off[1] || off[2])) o = Object.assign({}, o, { pO: [o.pO[0] + off[0], o.pO[1] + off[1], o.pO[2] + off[2]] });
  const s = { v, f: faces, mat, o, lo: [x0, y0, z0], hi: [x1, y1, z1] }; MCS.list.push(s); return s;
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
function mcFlush() {
  const c = R.ctx, Z = R.cam.z, L = [];
  const toCam = [MCV.sY * MCV.cP, MCV.cY * MCV.cP, MCV.sP];
  for (const s of MCS.list) {
    const n = s.v.length, sx = new Float64Array(n), sy = new Float64Array(n); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, dep = 0;
    for (let i = 0; i < n; i++) { const p = mcP(s.v[i][0], s.v[i][1], s.v[i][2]); sx[i] = p[0]; sy[i] = p[1]; dep += p[2]; if (p[0] < bx0) bx0 = p[0]; if (p[0] > bx1) bx1 = p[0]; if (p[1] < by0) by0 = p[1]; if (p[1] > by1) by1 = p[1]; }
    const X0 = (bx0 - SW / 2) * Z + SW / 2, X1 = (bx1 - SW / 2) * Z + SW / 2, Y0 = (by0 - SH / 2) * Z + SH / 2, Y1 = (by1 - SH / 2) * Z + SH / 2;
    if (X1 < -60 || X0 > SW + 60 || Y1 < -60 || Y0 > SH + 60) continue;
    if (X1 - X0 < (MCV.s < 0.4 ? 8 : 4) && Y1 - Y0 < (MCV.s < 0.4 ? 8 : 4)) continue;                       // level of detail: a part smaller than a couple of pixels adds nothing to the picture and costs a sort slot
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

/* 1 · kill switch: a wall-mounted master breaker panel with a guarded red toggle (the emergency stop), reading off.
   st: guard (0 closed .. 1 flipped up), tog (0 armed .. 1 thrown to off), lamp (1: the green lamp lit) */
function mcBreaker(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, Y = wy + 40, tog = mcE(st.tog || 0), gd = mcE(st.guard || 0);
  mcBox(x - 120, wy, zb + 40, x + 120, Y, zb + 300, 'steel2');
  mcBox(x - 112, Y, zb + 48, x + 112, Y + 5, zb + 292, 'steel');
  mcPlate('y', Y + 5, x, zb + 170, 196, 226, 'black');
  mcLampY(x - 64, Y + 5, zb + 268, 'deny', false, 10, 9); mcLampY(x, Y + 5, zb + 268, 'hold', false, 10, 9); mcLampY(x + 64, Y + 5, zb + 268, 'ok', st.lamp > 0.5, 10, 9);
  for (let i = 0; i < 4; i++) { const bx = x - 69 + i * 46, up = i % 2 === 0; mcBox(bx - 14, Y + 5, zb + 216, bx + 14, Y + 15, zb + 242, 'iron'); mcBox(bx - 5, Y + 15, zb + (up ? 230 : 216), bx + 5, Y + 24, zb + (up ? 242 : 228), 'white'); }
  mcPlate('y', Y + 5.4, x, zb + 140, 106, 118, 'deny'); mcPlate('y', Y + 5.8, x, zb + 140, 92, 104, 'black');
  const a = lerp(60, -60, tog) * DEG, u = [0, Math.cos(a), Math.sin(a)];
  mcLoft('y', [x, Y + 5, zb + 140], [[0, 17], [8, 17]], 'iron', { n: 14 });
  mcLoft(u, [x, Y + 8, zb + 140], [[0, 9], [38, 7], [41, 12], [58, 12], [64, 6]], 'deny', { n: 10 });
  const f = MCS.list.length, hz = zb + 186;
  mcBox(x - 50, Y + 30, zb + 80, x + 50, Y + 34, hz, 'glass', { a: 0.42 }); mcBox(x - 50, Y + 5, zb + 80, x - 46, Y + 34, hz, 'glass', { a: 0.5 }); mcBox(x + 46, Y + 5, zb + 80, x + 50, Y + 34, hz, 'glass', { a: 0.5 });
  mcBox(x - 52, Y + 30, hz - 6, x + 52, Y + 35, hz, 'deny');
  mcRot(f, 'x', gd * 100 * DEG, [x, Y + 5, hz]);
  return { tog: [x, Y + 8 + u[1] * 64, zb + 140 + u[2] * 64], lamp: [x + 64, Y + 20, zb + 268], panel: [x, Y + 6, zb + 170], top: [x, Y + 6, zb + 300], box: [x - 120, wy, zb, x + 120, Y + 40, zb + 300] };
}

/* 2 · denylist: a firewall barrier, a thick wall segment with crimson scan lines, and a crimson blast shutter on a header across the lane.
   st: drop (0 up .. 1 down), scan (a pulse 0..1.4 sweeping the wall; 1.4 = rest), arm (the header lamps) */
function mcFirewall(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, fy = wy + 170, hz0 = zb + 240, hz1 = zb + 288, drop = st.drop || 0, sc = st.scan === undefined ? 1.4 : st.scan;
  mcBox(x - 150, wy, zb, x + 150, fy, zb + 300, 'slate'); mcBox(x - 153, wy, zb + 300, x + 153, fy + 3, zb + 310, 'steel2');
  mcPlate('y', fy, x, zb + 20, 300, 26, 'deny'); mcPlate('x', x + 150, wy + 85, zb + 20, 170, 26, 'deny');
  const dim = mix(MCC.ground, MCC.deny, 0.22);
  for (let i = 0; i < 5; i++) {
    const zc = zb + 78 + i * 50, nz = (i + 0.5) / 5, br = clamp(Math.max(0.0, 1 - Math.abs(nz - sc) * 4.2)), col = mix(dim, mix(MCC.deny, '#FFFFFF', 0.1), br);
    mcPlate('y', fy, x, zc, 262, 6, 'deny', { col, lift: 0.5 }); mcPlate('x', x + 150, wy + 85, zc, 150, 6, 'deny', { col, lift: 0.5 });
  }
  mcBox(x - 24, fy, hz0, x + 24, y0 + 190, hz1, 'steel2'); mcBox(x - 24, y0 + 158, zb, x + 24, y0 + 190, hz1, 'steel2');
  const hc = 14 + 214 * drop, nS = Math.ceil(hc / 15), dark = mix(MC_MAT.deny[0], '#000000', 0.2), darkM = [dark, mix(MC_MAT.deny[1], '#000000', 0.2)];
  for (let i = 0; i < nS; i++) { const z1 = hz0 - i * 15, z0 = Math.max(hz0 - hc, z1 - 15); mcBox(x - 5, fy + 4, z0, x + 5, y0 + 158, z1, i % 2 ? darkM : 'deny'); }
  mcBox(x - 10, fy + 2, hz0 - hc - 8, x + 10, y0 + 160, hz0 - hc + 2, 'deny');
  [-80, 10, 100].forEach(dy => mcLampZ(x, y0 + dy, hz1, 'deny', (st.arm || 0) > 0.4, 10, 10));
  return { scan: [x, fy, zb + 170], shutter: [x, y0 - 10, hz0 - hc], header: [x, y0, hz1 + 22], box: [x - 153, wy, zb, x + 153, y0 + 190, zb + 310] };
}

/* 3 · allowlist: a badge-reader turnstile. Two pedestals and two glass flaps; the reader scans the slip, the lamp shows red, then the flaps slide into the pedestals.
   st: open (0 closed .. 1 open), scan (0..1 the beam), lamp ('off' | 'deny' | 'ok'), target (the slip's world point) */
function mcTurnstile(x, y0, zb, st) {
  const open = mcE(st.open || 0), L = 109 * (1 - open);
  mcBox(x - 82, y0 - 192, zb, x + 82, y0 - 127, zb + 100, 'steel2'); mcBox(x - 86, y0 - 195, zb + 100, x + 86, y0 - 124, zb + 110, 'slate');
  mcBox(x - 82, y0 + 127, zb, x + 82, y0 + 192, zb + 100, 'steel2'); mcBox(x - 86, y0 + 124, zb + 100, x + 86, y0 + 195, zb + 110, 'slate');
  const ry = y0 - 127, scanning = (st.scan || 0) > 0.02;
  mcBox(x - 66, ry, zb + 58, x - 18, ry + 14, zb + 100, 'black');
  mcPlate('y', ry + 14, x - 42, zb + 82, 34, 8, 'data', { col: scanning ? MCC.data : fxMix(NEU('#030303'), COL.sec, 0.26), lift: 0.5 });
  mcPlate('y', ry + 14, x - 42, zb + 66, 34, 5, 'white', { lift: 0.5 });
  mcLampZ(x - 68, y0 - 160, zb + 110, st.lamp === 'ok' ? 'ok' : 'deny', st.lamp !== 'off', 12, 15);
  if (L > 2) {
    mcBox(x - 5, y0 - 127, zb + 22, x + 5, y0 - 127 + L, zb + 96, 'glass', { a: 0.55 }); mcBox(x - 5, y0 - 127, zb + 96, x + 5, y0 - 127 + L, zb + 101, 'data', { col: MC_MAT.data[0] });
    mcBox(x - 5, y0 + 127 - L, zb + 22, x + 5, y0 + 127, zb + 96, 'glass', { a: 0.55 }); mcBox(x - 5, y0 + 127 - L, zb + 96, x + 5, y0 + 127, zb + 101, 'data', { col: MC_MAT.data[0] });
  }
  if (scanning && st.target) mcBeam([x - 42, ry + 16, zb + 82], st.target, 2.2, MC_MAT.data[0], clamp(st.scan * 1.5));
  return { reader: [x - 42, ry + 15, zb + 82], lamp: [x - 68, y0 - 160, zb + 136], flap: [x, y0 - 70, zb + 96], box: [x - 86, y0 - 195, zb, x + 86, y0 + 195, zb + 140] };
}

/* 4 · policy tier: a classification scanner arch with three lit positions (allow, require_approval, deny) on its header; an indicator slides across and stops on one.
   st: lamps [0..1 x3] (how lit each position is), ind (-1 allow .. 0 require_approval .. +1 deny), indOn (draw the indicator), scan (0..1: the light curtain) */
function mcArch(x, y0, zb, st) {
  mcBox(x - 36, y0 - 202, zb, x + 36, y0 - 162, zb + 258, 'steel2'); mcBox(x - 36, y0 + 162, zb, x + 36, y0 + 202, zb + 258, 'steel2');
  mcBox(x - 50, y0 - 214, zb + 258, x + 50, y0 + 214, zb + 350, 'steel');
  mcPlate('x', x + 50, y0, zb + 304, 352, 72, 'black');
  const keys = ['ok', 'hold', 'deny'], lit = st.lamps || [0, 0, 0], lamps = [];
  keys.forEach((k, i) => { const yc = y0 + (i - 1) * 112; mcPlate('x', x + 50.6, yc, zb + 304, 98, 46, k, { col: mix(MC_P.lampOff[k], MC_MAT[k][0], clamp(lit[i])), lift: 0.5 }); lamps.push([x + 52, yc, zb + 304]); });
  if (st.indOn) { const yi = y0 + 112 * st.ind, c = MCC.text; mcBox(x + 50, yi - 53, zb + 331, x + 55, yi + 53, zb + 337, 'white', { col: c }); mcBox(x + 50, yi - 53, zb + 271, x + 55, yi + 53, zb + 277, 'white', { col: c });
    mcBox(x + 50, yi - 53, zb + 277, x + 55, yi - 47, zb + 331, 'white', { col: c }); mcBox(x + 50, yi + 47, zb + 277, x + 55, yi + 53, zb + 331, 'white', { col: c }); }
  if ((st.scan || 0) > 0.02) mcPlate('x', x, y0, zb + 132, 326, 250, 'data', { a: 0.16 * st.scan, col: MCC.data });
  return { lamps, head: [x + 52, y0, zb + 350], box: [x - 50, y0 - 214, zb, x + 50, y0 + 214, zb + 350] };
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
/* 5 · approval: the analyst's desk against the back wall with a monitor, a keyboard and the big approve key, and the analyst seated at it. The bot waits in the bay on the lane.
   st: reach (0..1 the hand goes to the key), press (0..1 the key goes down), look (the approval on the monitor: 0 pending .. 1 approved) */
function mcApprovalDesk(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, ya = wy + 170, dz = zb + 72;
  mcBox(x - 124, wy + 8, dz, x + 124, wy + 128, dz + 6, 'slate'); mcBox(x - 124, wy + 8, zb, x - 116, wy + 128, dz, 'steel2'); mcBox(x + 116, wy + 8, zb, x + 124, wy + 128, dz, 'steel2'); mcBox(x - 116, wy + 8, zb + 20, x + 116, wy + 14, dz, 'steel2');
  const mon = mcMonitor(x, wy + 50, dz + 6, 150, 96, mcPnApprove(138, 84, st.look || 0));
  mcBox(x - 56, wy + 78, dz + 6, x + 22, wy + 108, dz + 10, 'black');
  const press = mcE(st.press || 0), reach = mcE(st.reach || 0);
  mcBox(x + 62, wy + 74, dz + 6, x + 106, wy + 118, dz + 18, 'iron');
  const capZ = dz + 18 - 10 * press, capMat = press > 0.5 ? 'ok' : 'hold';
  mcBox(x + 67, wy + 79, capZ, x + 101, wy + 113, capZ + 14, capMat, { col: MC_MAT[capMat][0] });
  const keyTop = [x + 84, wy + 96, capZ + 14], rest = [x + 34, wy + 126, dz + 14], hand = mcLerp3(rest, [keyTop[0], keyTop[1], keyTop[2] + 10], reach);
  const an = mcAnalyst(x - 6, ya, zb, hand, [x - 40, wy + 112, dz + 14]);
  return { key: [x + 84, wy + 96, dz + 30], screen: mon.corners, screenC: mon.c, head: an.head, desk: [x, wy + 70, dz + 6], box: [x - 124, wy, zb, x + 124, ya + 40, zb + 210] };
}

/* a bay on the lane: an amber ring and four corner marks that turn green once the analyst has decided. k 0..1 */
function mcBay(x, y, k, a = 1) {
  const col = mix(MCC.hold, MCC.ok, clamp(k)); mcRingArc(x, y, 102, 116, 0, TAU, col, 0.92 * a);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { mcFloorRect(x + sx * 150, y + sy * 150, x + sx * 150 - sx * 46, y + sy * 150 + sy * 5, col, 0.8 * a); mcFloorRect(x + sx * 150, y + sy * 150, x + sx * 150 - sx * 5, y + sy * 150 - sy * 46, col, 0.8 * a); }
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
// the containment ring: two arcs close round the endpoint from the front, p 0..1; four posts light when it is shut
function mcContainment(cx, cy, r, p) {
  const k = mcE(p); mcRingArc(cx, cy, r - 7, r + 7, PI / 2, PI / 2 + PI * k, MCC.ok, 0.95); mcRingArc(cx, cy, r - 7, r + 7, PI / 2, PI / 2 - PI * k, MCC.ok, 0.95);
  if (k > 0.97) for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; mcLampZ(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0, 'ok', true, 8, 18); }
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

/* ---------- 8 · the bot and its slip ----------
   One friendly, competent agent. In units of u = the head width, the same silhouette as the 2D glyph: a rounded head 1.0 x 0.72 with a visor band 0.22 high glowing
   PAL.data, an antenna stalk 0.18 with a status light (ok idle, hold waiting, deny refused), a 0.7 x 0.5 body under a 0.06 neck with a shield on its chest, two short arms held forward
   carrying the slip, no legs and no wheels: it hovers 0.25 above a flat glow. The slip is the proposal: a graphite wireframe while it is only proposed, a solid lit card with an ok edge
   once it is approved and has run, a deny edge when refused. It never opens a gate itself.
   o: yaw (heading, 0 faces +x), u, power (0..1: 0 rests on its pad, dark; 1 hovering, lit), state 'idle' | 'wait' | 'refused', slip null | 'wire' | 'solid' | 'refused', bob (extra z while it moves), a (alpha) */
const MC_BOTU = 96;
function mcBot(x, y, z0, o = {}) {
  const u = o.u || MC_BOTU, yaw = o.yaw || 0, pw = clamp(o.power === undefined ? 1 : o.power), a = o.a === undefined ? 1 : o.a, state = o.state || 'idle', slip = o.slip === undefined ? 'wire' : o.slip;
  const hov = 0.25 * u * mcEo(clamp((pw - 0.12) / 0.7)) + (o.bob || 0), vis = clamp((pw - 0.3) / 0.45), lightOn = pw > 0.8;
  const f0 = MCS.list.length, off0 = MCS.off.slice(); MCS.off = [x, y, z0];
  const bodyB = hov, bodyT = hov + 0.5 * u, neckT = bodyT + 0.06 * u, headT = neckT + 0.72 * u, zc = neckT + 0.36 * u;
  const lightCol = { idle: MCC.ok, wait: MCC.hold, refused: MCC.deny }[state] || MCC.ok, lightKey = { idle: 'ok', wait: 'hold', refused: 'deny' }[state] || 'ok';
  // body, neck, head
  mcPrism(mcRRPoly(0, 0, 0.275 * u, 0.35 * u, 0.12 * u, 2), bodyB, bodyT, 'steel', { smooth: true, a });
  mcLoft('z', [0, 0, bodyT], [[0, 0.12 * u], [0.06 * u, 0.12 * u]], 'iron', { n: 10, a });
  mcPrism(mcRRPoly(0, 0, 0.4 * u, 0.5 * u, 0.2 * u, 3), neckT, headT, 'white', { smooth: true, a });
  // the visor: an open band across the front of the head (never closed, so nothing hidden is painted), opening as it powers on
  const hx = 0.4 * u + 0.012 * u, hy = 0.5 * u + 0.012 * u, r = 0.2 * u, vp = [], C3 = [hx - r, -(hy - r)], C0 = [hx - r, hy - r];
  for (let i = 0; i <= 3; i++) { const an = (300 + 60 * i / 3) * DEG; vp.push([C3[0] + Math.cos(an) * r, C3[1] + Math.sin(an) * r]); }
  for (let i = 0; i <= 3; i++) { const an = (60 * i / 3) * DEG; vp.push([C0[0] + Math.cos(an) * r, C0[1] + Math.sin(an) * r]); }
  const vh = 0.22 * u * (0.2 + 0.8 * vis);
  mcBand(vp, zc - vh / 2, zc + vh / 2, 'data', { col: mix(fxMix(NEU('#040404'), COL.sec, 0.23), MCC.data, vis), a });
  for (const sy of [-1, 1]) mcLoft('y', [0, sy > 0 ? 0.5 * u : -0.5 * u - 0.07 * u, zc], [[0, 0.1 * u], [0.07 * u, 0.1 * u]], 'steel', { n: 10, a });
  // the antenna and its status light
  mcLoft('z', [0, 0, headT], [[0, 0.025 * u], [0.18 * u, 0.025 * u]], 'iron', { n: 8, a });
  mcLoft('z', [0, 0, headT + 0.17 * u], [[0, 0.05 * u], [0.04 * u, 0.07 * u], [0.1 * u, 0.06 * u], [0.13 * u, 0]], lightKey, { n: 10, a, col: lightOn ? mix(lightCol, '#FFFFFF', 0.18) : NEU('#353B35') });
  // the shield emblem on the chest
  const ec = hov + 0.27 * u, w2 = 0.1 * u, h2 = 0.12 * u;
  mcDecal('x', 0.275 * u, [[-w2, ec + h2], [-w2, ec - h2 * 0.1], [0, ec - h2], [w2, ec - h2 * 0.1], [w2, ec + h2]], 'data', { col: lightOn ? MCC.data : fxMix(NEU('#040404'), COL.sec, 0.23), lift: 0.7, a });
  // arms held forward, hands at the lower corners of the slip
  const Cn = [0.52 * u, 0, hov + 0.4 * u], ex = [0, 1, 0], ey = [-0.866, 0, 0.5], nn = [0.5, 0, 0.866], hw = 0.36 * u, hh = 0.26 * u;
  const hand = sy => [Cn[0] - ey[0] * hh, sy * (hw - 0.02 * u), Cn[2] - ey[2] * hh];
  for (const sy of [-1, 1]) {
    const S_ = [0.04 * u, sy * 0.38 * u, bodyT - 0.12 * u], H_ = hand(sy), d = [H_[0] - S_[0], H_[1] - S_[1], H_[2] - S_[2]], L = Math.hypot(d[0], d[1], d[2]), dn = [d[0] / L, d[1] / L, d[2] / L];
    mcLoft('z', S_, [[-0.09 * u, 0], [-0.05 * u, 0.1 * u], [0.05 * u, 0.1 * u], [0.09 * u, 0]], 'steel', { n: 8, a });
    mcLoft(dn, S_, [[0, 0.075 * u], [L, 0.065 * u]], 'steel2', { n: 8, a });
    mcLoft('z', H_, [[-0.06 * u, 0], [-0.03 * u, 0.065 * u], [0.04 * u, 0.065 * u], [0.065 * u, 0]], 'white', { n: 8, a });
  }
  // the slip
  if (slip) {
    const edge = slip === 'refused' ? MCC.deny : MCC.ok;
    if (slip === 'wire') mcFlat(Cn, ex, ey, nn, [-hw, -hh, hw, hh], 0, 'graphite', { wire: true, col: mix(MCC.graphite, '#FFFFFF', 0.25), wf: rgba(NEU('#AAB0AA'), 0.16), lw: 3.4, a });
    else {
      mcBoxO(Cn, ex, ey, nn, hw, hh, 0.012 * u, slip === 'refused' ? 'iron' : 'card', { a });
      const t = 0.015 * u, lf = 0.0135 * u + 0.4, fr = [[-hw, hh - 0.034 * u, hw, hh], [-hw, -hh, hw, -hh + 0.034 * u], [-hw, -hh, -hw + 0.034 * u, hh], [hw - 0.034 * u, -hh, hw, hh]];
      for (const rc of fr) mcFlat(Cn, ex, ey, nn, rc, lf, 'ok', { col: edge, a });
      [[-0.2, 0.09, 0.2], [-0.2, 0.02, 0.12], [-0.2, -0.05, 0.16]].forEach(([bx, by, bw]) => mcFlat(Cn, ex, ey, nn, [bx * u, by * u, (bx + bw) * u, (by + 0.032) * u], lf, 'iron', { col: slip === 'refused' ? MCC.graphite : NEU('#333934'), a }));
      mcFlat(Cn, ex, ey, nn, [0.1 * u, -0.1 * u, 0.2 * u, -0.04 * u], lf, 'data', { col: slip === 'refused' ? MCC.deny : MCC.data, a });
    }
  }
  if (o.mods) for (let i = 0; i < o.mods; i++) { const sy = i % 2 ? 1 : -1, k = Math.floor(i / 2), yy = sy * (0.35 * u + 0.075 * u), zz = hov + 0.07 * u + k * 0.15 * u;
    mcBox(-0.09 * u, yy - 0.06 * u, zz, 0.09 * u, yy + 0.06 * u, zz + 0.12 * u, 'steel2', { a }); mcBox(-0.09 * u, yy - 0.06 * u, zz + 0.12 * u, 0.09 * u, yy + 0.06 * u, zz + 0.145 * u, 'data', { a, col: mix(MCC.data, '#FFFFFF', 0.25) }); }
  // the glow under it (on the floor, or a flat disc when it stands on a desk)
  const gl = 0.6 * u * (0.5 + 0.5 * pw);
  if (o.fl === undefined && z0 > 1) mcDecal('z', 0, mcNgon(0, 0, gl * 0.8, 20), 'data', { col: MCC.data, a: 0.22 * a * pw, lift: 0.5 }); else mcGlow(x, y, gl, gl, MCC.data, 0.8 * a * pw, z0, o.fl);
  MCS.off = off0; mcRot(f0, 'z', yaw, [x, y, z0]);
  const ca = Math.cos(yaw), sa = Math.sin(yaw), W = (lx, ly, lz) => [x + lx * ca - ly * sa, y + lx * sa + ly * ca, z0 + lz];
  return { head: W(0, 0, headT), visor: W(0.4 * u, 0, zc), slip: W(Cn[0], Cn[1], Cn[2]), light: W(0, 0, headT + 0.2 * u), chest: W(0.28 * u, 0, hov + 0.27 * u), base: [x, y, z0], top: headT + 0.25 * u,
    box: [x - 0.75 * u, y - 0.75 * u, z0, x + 0.75 * u, y + 0.75 * u, z0 + headT + 0.3 * u] };
}
// a token riding a lane: a small card in a signal colour (the three side outcomes, a read running through)
function mcChip(x, y, z, key, o = {}) {
  const a = o.a === undefined ? 1 : o.a, col = MC_MAT[key][0];
  if (o.wire) mcFlat([x, y, z + 4], [1, 0, 0], [0, 1, 0], [0, 0, 1], [-26, -17, 26, 17], 0, 'graphite', { wire: true, col: MCC.graphite, a });
  else { mcBox(x - 26, y - 17, z, x + 26, y + 17, z + 6, key, { col, a }); mcPlate('z', z + 6, x - 4, y, 34, 5, 'white', { col: NEU('#0C0E0C'), lift: 0.5, a }); mcPlate('z', z + 6, x + 12, y + 7, 12, 5, 'white', { col: NEU('#0C0E0C'), lift: 0.5, a }); }
}
const mcRectsHit = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
const mcSegRect = (p, q, r) => {                // does the segment p-q cross the rect r (Liang-Barsky)
  let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [pp, qq] of [[-dx, p[0] - r[0]], [dx, r[2] - p[0]], [-dy, p[1] - r[1]], [dy, r[3] - p[1]]]) { if (pp === 0) { if (qq < 0) return false; } else { const t = qq / pp; if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
  return true;
};
// place groups one by one: boxes inside the safe rectangle, apart from each other and from the keep-outs, near their anchor, with leaders that cross no other box
function mcPlace(gs, keeps, safe = MC_SAFE) {
  const placed = [];
  gs.filter(g => g.fixed).forEach(g => { g.off = g.fixed.slice(); placed.push({ box: [g.fixed[0], g.fixed[1], g.fixed[0] + g.w, g.fixed[1] + g.h], anchor: null, near: null }); });
  gs.filter(g => !g.fixed).forEach(g => {
    const A_ = g.anchor, W = g.w, H = g.h; let best = null, bc = 1e18;
    for (let by = safe.y0; by <= safe.y1 - H; by += 18) for (let bx = safe.x0; bx <= safe.x1 - W; bx += 18) {
      const box = [bx, by, bx + W, by + H]; let bad = false, cost = 0;
      for (const e of safe.excl) if (mcRectsHit(box, e, 6)) { bad = true; break; }
      if (bad) continue;
      for (const p of placed) if (mcRectsHit(box, p.box, 12)) { bad = true; break; }
      if (bad) continue;
      const nx = clamp(A_[0], box[0], box[2]), ny = clamp(A_[1], box[1], box[3]), d = Math.hypot(nx - A_[0], ny - A_[1]);
      cost += Math.abs(d - (g.pref || 110)) * 1.0 + (d < 36 ? 400 : 0);
      for (const k of keeps) if (mcRectsHit(box, k, 4)) cost += 6000 + Math.min(k[2] - k[0], box[2] - box[0]) * 4;
      for (const p of placed) { if (mcSegRect(A_, [nx, ny], p.box)) cost += 3000; if (p.anchor && mcSegRect(p.anchor, p.near, box)) cost += 3000; }
      for (const o of gs) if (o !== g && !o.fixed && o.anchor && mcRectsHit(box, [o.anchor[0] - 14, o.anchor[1] - 14, o.anchor[0] + 14, o.anchor[1] + 14], 0)) cost += 2500;
      if (g.side) { if (g.side === 'l' && box[2] > A_[0]) cost += 900; if (g.side === 'r' && box[0] < A_[0]) cost += 900; if (g.side === 't' && box[3] > A_[1]) cost += 900; if (g.side === 'b' && box[1] < A_[1]) cost += 900; }
      if (cost < bc) { bc = cost; best = { box, near: [nx, ny] }; }
    }
    if (!best) best = { box: [safe.x0, safe.y0, safe.x0 + W, safe.y0 + H], near: [safe.x0, safe.y0] };
    g.off = [best.box[0] - A_[0], best.box[1] - A_[1]]; g.cost = bc; placed.push({ box: best.box, anchor: A_, near: best.near });
  });
}
/* ---------- 7b · the policy register: a cabinet of entry tabs (41 of them), each lit amber: every write needs a person ----------
   st: lit (0..1, how many of the 41 tabs are lit) */
function mcRegister(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, Y = wy + 56, cols = 11, rows = 4, n = 41, k = Math.round(clamp(st.lit || 0) * n);
  mcBox(x - 122, wy, zb + 20, x + 122, Y, zb + 272, 'steel2'); mcBox(x - 126, wy, zb + 272, x + 126, Y + 3, zb + 280, 'slate');
  mcPlate('y', Y, x, zb + 146, 232, 232, 'black');
  for (let i = 0; i < rows * cols; i++) {
    const r = Math.floor(i / cols), c = i % cols, cx = x - 90 + c * 18, cz = zb + 238 - r * 44, on = i < k, real = i < n;
    mcPlate('y', Y, cx, cz, 13, 26, real ? 'hold' : 'iron', { col: !real ? NEU('#1F251F') : on ? MC_MAT.hold[0] : MC_P.lampOff.hold, lift: 0.6 });
  }
  mcPlate('y', Y, x, zb + 38, 200, 8, 'iron', { lift: 0.5 });
  return { face: [x, Y + 1, zb + 146], box: [x - 126, wy, zb + 20, x + 126, Y + 3, zb + 280] };
}

/* ---------- 9 · the floor furniture of the whole SOC (the nine stations of the SOC floor) ----------
   Each builder takes the footprint's top-left corner in world px (grid x 100) and draws in place; none has a mechanism except where it says so. */

// the model: a sealed room (glass walls, a door on the east side) around one model cabinet with a single socket. st.lit (0..1): the socket and its cable glow
function mcModelRoom(x0, y0, W, D, st) {
  const x1 = x0 + W, y1 = y0 + D, ym = (y0 + y1) / 2, cx = x0 + W * 0.5, lit = clamp(st.lit || 0);
  mcBox(x0, y0, 0, x1, y1, 8, 'steel2');
  const wall = (ax, ay, bx, by) => { mcBox(ax, ay, 8, bx, by, 112, 'slate'); mcBox(ax, ay, 112, bx, by, 196, 'glass', { a: 0.3 }); mcBox(ax - 2, ay - 2, 196, bx + 2, by + 2, 204, 'steel'); };
  wall(x0, y0, x0 + 12, y1); wall(x0, y0, x1, y0 + 12); wall(x0, y1 - 12, x1, y1); wall(x1 - 12, y0, x1, ym - 64); wall(x1 - 12, ym + 64, x1, y1);
  mcBox(x1 - 12, ym - 64, 150, x1, ym + 64, 204, 'slate');
  mcBox(cx - 70, ym - 70, 8, cx + 70, ym + 70, 190, 'black'); mcBox(cx - 74, ym - 74, 190, cx + 74, ym + 74, 198, 'steel2');
  const fx = cx + 70, col = mix(fxMix(NEU('#040404'), COL.sec, 0.23), MCC.data, lit);
  [150, 128, 106].forEach((z, i) => mcPlate('x', fx, ym - 24 + i * 6, z + 30, 90 - i * 22, 5, 'data', { col: mix(fxMix(NEU('#040404'), COL.sec, 0.23), MCC.data, 0.35 + 0.4 * lit), lift: 0.5 }));
  mcLoft('x', [fx, ym, 78], [[0, 24], [6, 24]], 'iron', { n: 16 }); mcLoft('x', [fx + 6, ym, 78], [[0, 14], [3, 14]], 'black', { n: 14 }); mcLoft('x', [fx + 3, ym, 78], [[0, 19], [5, 19]], 'data', { n: 16, col, nocap: true });
  mcLoft('z', [cx, ym, 198], [[0, 12], [10, 12], [14, 7]], 'data', { n: 10, col: mix(fxMix(NEU('#040404'), COL.sec, 0.23), MCC.data, lit) });
  for (const [a, b_, c_, d_] of [[fx + 6, ym - 5, fx + 40, ym + 5], [fx + 40, ym - 5, x1 + 18, ym + 5]]) mcBox(a, b_, 70, c_, d_, 80, 'iron', { col: mix(NEU('#242A25'), MCC.data, lit * 0.8) });
  return { core: [fx + 6, ym, 78], box: [x0, y0, 0, x1, y1, 206], door: [x1 + 18, ym, 6] };
}
// the skills: a procedures library shelf, three rows of books
function mcShelf(x0, y0, W) {
  const x1 = x0 + W, mats = ['data', 'steel', 'slate', 'ok', 'hold', 'white', 'steel2'];
  mcBox(x0, y0, 0, x1, y0 + 10, 206, 'iron'); for (const u of [x0, x1 - 10]) mcBox(u, y0, 0, u + 10, y0 + 64, 206, 'steel2');
  for (const z of [8, 74, 140, 198]) mcBox(x0, y0, z, x1, y0 + 64, z + 8, 'steel');
  for (let s = 0; s < 3; s++) { let x = x0 + 22, i = 0; const z0 = 16 + s * 66;
    while (x < x1 - 40) { const w = 16 + hash(5 + s, i) * 14, h = 40 + hash(9 + s, i) * 18, m = mats[Math.floor(hash(13 + s, i) * mats.length)]; mcBox(x, y0 + 12, z0, x + w, y0 + 56, z0 + h, m); x += w + 3; i++; } }
  return { top: [(x0 + x1) / 2, y0 + 64, 160], box: [x0, y0, 0, x1, y0 + 64, 250] };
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
// the tools: a tool locker, doors open on a pegboard of tools (hammer, wrench, spanner, bits)
function mcToolLocker(x0, y0, W) {
  const x1 = x0 + W, fy = y0 + 60; mcBox(x0, y0, 0, x1, fy, 210, 'steel2'); mcBox(x0 + 8, fy, 12, x1 - 8, fy + 6, 198, 'black');
  const f = MCS.list.length; mcBox(x0, fy, 12, x0 + 8, fy + 96, 198, 'steel'); mcRot(f, 'z', -100 * DEG, [x0, fy, 0]);
  const f2 = MCS.list.length; mcBox(x1 - 8, fy, 12, x1, fy + 96, 198, 'steel'); mcRot(f2, 'z', 100 * DEG, [x1, fy, 0]);
  const cx = (x0 + x1) / 2, py = fy + 6;
  mcBox(cx - 120, py, 120, cx - 100, py + 8, 180, 'steel'); mcBox(cx - 150, py, 168, cx - 70, py + 8, 188, 'steel');                                  // a hammer
  mcBox(cx - 20, py, 80, cx - 4, py + 8, 190, 'data'); mcBox(cx - 30, py, 170, cx + 6, py + 8, 190, 'data');                                           // a wrench
  mcBox(cx + 40, py, 100, cx + 54, py + 8, 190, 'hold'); mcBox(cx + 32, py, 176, cx + 62, py + 8, 190, 'hold');                                        // a spanner
  for (let k = 0; k < 4; k++) mcBox(cx + 90 + k * 14, py, 130, cx + 98 + k * 14, py + 8, 190, 'white');
  mcBox(x0 + 10, py, 40, x1 - 10, py + 10, 52, 'steel');
  return { top: [cx, fy + 8, 150], box: [x0, y0, 0, x1, fy + 100, 210] };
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
// the operations: a scheduler rack row with a big clock on its middle cabinet and six job lamps on the left one
function mcSchedRack(x0, y0) {
  const fy = y0 + 110;
  for (let i = 0; i < 3; i++) { const x = x0 + i * 124, h = i === 1 ? 300 : 250; mcBox(x, y0, 0, x + 114, fy, h, 'steel2'); mcBox(x - 2, y0, h, x + 116, fy + 2, h + 7, 'slate'); mcBox(x + 8, fy, 10, x + 106, fy + 4, h - 12, 'black'); }
  for (let j = 0; j < 6; j++) mcLampY(x0 + 22 + j * 14, fy + 4, 214, ['data', 'ok', 'ok', 'hold', 'data', 'ok'][j], true, 4, 3);
  for (let r = 0; r < 8; r++) mcPlate('y', fy + 4, x0 + 57, 30 + r * 18, 80, 8, 'iron', { lift: 0.4 });
  const cx = x0 + 124 + 57, cz = 226, cr = 52;
  mcLoft('y', [cx, fy + 4, cz], [[0, cr + 6], [8, cr + 6]], 'steel', { n: 28 });
  mcScreen([cx + cr, fy + 12, cz - cr], [-1, 0, 0], [0, 0, 1], cr * 2, cr * 2, 'black', c => {
    c.fillStyle = NEU('#0F120F'); c.beginPath(); c.arc(cr, cr, cr, 0, TAU); c.fill(); c.strokeStyle = MCC.text2; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = i % 3 ? cr - 8 : cr - 13; c.moveTo(cr + Math.sin(a) * r0, cr + Math.cos(a) * r0); c.lineTo(cr + Math.sin(a) * (cr - 3), cr + Math.cos(a) * (cr - 3)); } c.stroke();
    c.lineCap = 'round'; c.strokeStyle = MCC.text; c.lineWidth = 4; c.beginPath(); c.moveTo(cr, cr); c.lineTo(cr + Math.sin(2.1) * 26, cr + Math.cos(2.1) * 26); c.stroke(); c.strokeStyle = MCC.data; c.lineWidth = 3; c.beginPath(); c.moveTo(cr, cr); c.lineTo(cr - Math.sin(0.6) * 38, cr + Math.cos(0.6) * 38); c.stroke(); }, { col: NEU('#0F120F') });
  return { clock: [cx, fy + 14, cz], top: [x0 + 186, fy + 4, 150], box: [x0, y0, 0, x0 + 360, fy + 10, 307] };
}
// Static equipment is built once and reused: a frame is still a pure function of t (the solids are never changed after they are built), only the build cost is saved.
const MC_CACHE = new Map();
function mcCache(key, fn) {
  key = THEME_ID + ':' + key; const e = MC_CACHE.get(key); if (e) { for (const s of e.list) MCS.list.push(s); return e.r; }
  const f = MCS.list.length, r = fn(); MC_CACHE.set(key, { list: MCS.list.slice(f), r }); return r;
}
function mcSelector(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, Y = wy + 40, pos = st.pos === undefined ? 0 : st.pos;
  mcBox(x - 100, wy, zb + 60, x + 100, Y, zb + 270, 'steel2'); mcBox(x - 92, Y, zb + 68, x + 92, Y + 5, zb + 262, 'steel'); mcPlate('y', Y + 5, x, zb + 165, 176, 186, 'black');
  const ang = (-pos * 55 + 0) * DEG; mcLoft('y', [x, Y + 5, zb + 150], [[0, 38], [10, 38], [12, 30], [34, 30]], 'iron', { n: 20 });
  const u = [Math.sin(ang), 0, Math.cos(ang)]; mcBox(x + u[0] * 14 - 6, Y + 40, zb + 150 + u[2] * 14 - 6, x + u[0] * 36 + 6, Y + 46, zb + 150 + u[2] * 36 + 6, 'white');
  [-1, 0, 1].forEach((p, i) => { const a = (-p * 55) * DEG, lx = x + Math.sin(a) * 70, lz = zb + 150 + Math.cos(a) * 70; mcLampY(lx, Y + 5, lz, ['hold', 'data', 'ok'][i], Math.abs(p - pos) < 0.5, 9, 8); });
  return { top: [x, Y + 6, zb + 165], panel: [x, Y + 6, zb + 165], knob: [x, Y + 40, zb + 150], box: [x - 100, wy, zb, x + 100, Y + 46, zb + 270] };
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
// a limits cabinet: three dials on a wall-mounted panel
function mcGauge(x, y0, zb, st) {
  const wy = y0 - MC_WALLD, Y = wy + 40; mcBox(x - 130, wy, zb + 60, x + 130, Y, zb + 260, 'steel2'); mcBox(x - 122, Y, zb + 68, x + 122, Y + 5, zb + 252, 'black');
  const scr = mcScreen([x + 116, Y + 5, zb + 74], [-1, 0, 0], [0, 0, 1], 232, 172, 'black', mcPnDials(232, 172, 9), { col: NEU('#0F120F') });
  return { top: [x, Y + 8, zb + 160], box: [x - 130, wy, zb, x + 130, Y + 10, zb + 260], screen: [[x + 116, Y + 6, zb + 74], [x - 116, Y + 6, zb + 74], [x - 116, Y + 6, zb + 246], [x + 116, Y + 6, zb + 246]] };
}
const MCB_GATE = {                                           // kind -> build(x, y0, st) -> { top, box, screen? }; the lane runs along y0, the wall stands MC_WALLD behind it
  breaker: (x, y0, st) => { const r = mcBreaker(x, y0, 0, Object.assign({ tog: 1, lamp: 1 }, st)); return { top: r.panel, box: r.box, tog: r.tog }; },
  firewall: (x, y0, st) => { const r = mcFirewall(x, y0, 0, Object.assign({ drop: 0, scan: 1.4 }, st)); return { top: r.scan, box: r.box }; },
  turnstile: (x, y0, st) => { const r = mcTurnstile(x, y0, 0, Object.assign({ open: 0, lamp: 'off' }, st)); return { top: r.reader, box: r.box }; },
  arch: (x, y0, st) => { const r = mcArch(x, y0, 0, Object.assign({ lamps: [0.5, 1, 0.5], ind: 0, indOn: true }, st)); return { top: r.head, box: r.box }; },
  desk: (x, y0, st) => { const r = mcApprovalDesk(x, y0, 0, Object.assign({ look: 0 }, st)); return { top: r.screenC, box: r.box, screen: r.screen }; },
  endpoint: (x, y0, st) => { const r = mcEndpoint(x, y0, 0, Object.assign({}, st)); return { top: r.screenC, box: r.box, screen: r.screen }; },
  locker: (x, y0, st) => { const r = mcLocker(x, y0, 0, Object.assign({ row: 1, lit: 1 }, st)); return { top: r.ledger, box: r.box, screen: r.screen }; },
  register: (x, y0, st) => { const r = mcRegister(x, y0, 0, Object.assign({ lit: 0 }, st)); return { top: r.face, box: r.box }; },
  selector: (x, y0, st) => mcSelector(x, y0, 0, st), vault: (x, y0, st) => mcVault(x, y0, 0, st), gauge: (x, y0, st) => mcGauge(x, y0, 0, st),
};
const MCB_GSTATE = {
  breaker: a => ({ guard: clamp(a * 2.2), tog: clamp(a * 2.2 - 0.9), lamp: a > 0.85 ? 1 : 0 }),
  firewall: a => ({ scan: a <= 0.001 ? 1.4 : a * 1.4, arm: a > 0.15 ? 1 : 0 }),
  turnstile: a => ({ scan: a > 0.05 && a < 0.5 ? clamp(a * 2.4) : 0, open: clamp(a * 2.2 - 1.1), lamp: a <= 0.02 ? 'off' : a < 0.6 ? 'deny' : 'ok' }),
  arch: a => ({ lamps: [0.5, 1, 0.5].map(x => x * (0.15 + 0.85 * a)), ind: lerp(-1, 0, mcE(a)), indOn: a > 0.15, scan: a > 0.1 && a < 0.6 ? 0.8 : 0 }),
  desk: a => ({ reach: clamp(a * 1.8), press: a > 0.75 ? clamp((a - 0.75) * 8) : 0, look: a > 0.85 ? 1 : 0 }),
  endpoint: a => ({ iso: a > 0.85 ? 1 : 0 }),
  locker: a => ({ row: clamp(a * 1.3), lit: a > 0.9 ? 1 : 0 }),
  register: a => ({ lit: a }),
  selector: a => ({ pos: -a }),
  vault: a => ({ open: a * 0.85, lamp: a > 0.5 ? 1 : 0 }),
};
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
// a straight sloped ribbon from a to b (3D points), width w, between fractions f0 and f1: the lit ramp between two floors
function mcRamp3(a, b, w, f0, f1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2, P = f => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  const p0 = P(f0), p1 = P(f1);
  return [mcP(p0[0] + nx, p0[1] + ny, p0[2]), mcP(p1[0] + nx, p1[1] + ny, p1[2]), mcP(p1[0] - nx, p1[1] - ny, p1[2]), mcP(p0[0] - nx, p0[1] - ny, p0[2])];
}
/* The ground pass. F: { ground: { x0, y0, x1, y1, th, tile }, plats: [{ fl, x0, y0, x1, y1, z, hue, rim }] (drawn in the order given: back to front),
   plan (0..1: the ink plan on paper), planShapes, planW, ramps: [{ a, b, w, side: 'L' | 'R', lit: [f0, f1], col }] }.
   Decals and lanes carry the floor index they belong to; each is drawn right after its floor's top. */
function mcFloorDraw(F) {
  const c = R.ctx, plan = F.plan || 0, s = MCV.s, q = (x, y, z) => mcP(x, y, z), Gd = F.ground;
  c.fillStyle = MC_P.ground; c.fillRect(0, 0, SW, SH);
  const paperTop = (col) => (plan > 0.001 ? mix(col, MCC.paper, plan) : col);
  const seamsFor = (X0, Y0, X1, Y1, z, tile, a) => {
    if (a <= 0.01 || tile * s < 5) return;
    c.lineWidth = 1; c.lineCap = 'butt'; const ga0 = c.globalAlpha;
    for (const major of [false, true]) {
      c.strokeStyle = major ? MC_P.seam2 : MC_P.seam; c.globalAlpha = ga0 * a; c.beginPath();
      for (let x = Math.ceil(X0 / tile) * tile; x < X1; x += tile) { if ((Math.round(x / tile) % 4 === 0) !== major) continue; const p = q(x, Y0, z), r = q(x, Y1, z); c.moveTo(p[0], p[1]); c.lineTo(r[0], r[1]); }
      for (let y = Math.ceil(Y0 / tile) * tile; y < Y1; y += tile) { if ((Math.round(y / tile) % 4 === 0) !== major) continue; const p = q(X0, y, z), r = q(X1, y, z); c.moveTo(p[0], p[1]); c.lineTo(r[0], r[1]); }
      c.stroke();
    }
    c.globalAlpha = ga0;
  };
  const lanesOf = fl => {
    if (F.noFx) return;
    for (const ln of MCF.lanes) {
      if (ln.fl !== fl) continue; const L = ln.s1 === undefined ? ln.path.L : ln.s1, S0 = ln.s0, ch = ln.ch * (1 - plan); if (L - S0 < 1) continue;
      if (!ln.litOnly) {
      if (ch > 0.01) { c.globalAlpha = 0.85 * ch; mcPoly(c, mcRibbon(ln.path, S0, L, ln.w * 1.9, ln.z)); c.fillStyle = NEU('#0D100D'); c.fill(); }
      c.globalAlpha = ln.a * (1 - plan * 0.85); mcPoly(c, mcRibbon(ln.path, S0, L, ln.w * 0.5, ln.z)); c.fillStyle = ln.col; c.fill(); }
      if (ln.d1 - ln.d0 > 1) {
        const e = Math.min(ln.d1, L), d0 = Math.max(ln.d0, S0); if (e - d0 < 1) { c.globalAlpha = 1; continue; }
        c.globalAlpha = 0.20 * ln.la * (1 - plan); mcPoly(c, mcRibbon(ln.path, d0, e, ln.w * 1.7, ln.z)); c.fillStyle = ln.col; c.fill();
        c.globalAlpha = 0.95 * ln.la * (1 - plan); mcPoly(c, mcRibbon(ln.path, d0, e, ln.w * 0.62, ln.z)); c.fillStyle = mix(ln.col, '#FFFFFF', 0.18); c.fill();
      }
      c.globalAlpha = 1;
    }
    for (const d of MCF.decals) {
      if (d.fl !== fl) continue;
      { const cx = d.k === 'rect' ? (d.x0 + d.x1) / 2 : d.x, cy = d.k === 'rect' ? (d.y0 + d.y1) / 2 : d.y, rr = (d.k === 'glow' ? Math.max(d.rx, d.ry) : d.k === 'arc' ? d.r1 : 60) * 1.15 * s + 30, pp = q(cx, cy, d.z); if (pp[0] < -rr || pp[0] > SW + rr || pp[1] < -rr || pp[1] > SH + rr) continue; }      // an off-screen decal is not drawn
      if (d.k === 'glow') {
        for (const [sc, a] of [[1, 0.13], [0.72, 0.17], [0.44, 0.22]]) { const pts = []; for (let i = 0; i < 28; i++) pts.push(q(d.x + Math.cos(i / 28 * TAU) * d.rx * sc, d.y + Math.sin(i / 28 * TAU) * d.ry * sc, d.z)); c.globalAlpha = d.a * a / 0.17; mcPoly(c, pts); c.fillStyle = d.col; c.fill(); }
        c.globalAlpha = 1;
      } else if (d.k === 'arc') {
        const n = Math.max(6, Math.ceil(Math.abs(d.a1 - d.a0) / TAU * 64)), o = [], inn = [];
        for (let i = 0; i <= n; i++) { const a = lerp(d.a0, d.a1, i / n); o.push(q(d.x + Math.cos(a) * d.r1, d.y + Math.sin(a) * d.r1, d.z)); inn.push(q(d.x + Math.cos(a) * d.r0, d.y + Math.sin(a) * d.r0, d.z)); }
        c.globalAlpha = d.a; mcPoly(c, o.concat(inn.reverse())); c.fillStyle = d.col; c.fill(); c.globalAlpha = 1;
      } else if (d.k === 'rect') { c.globalAlpha = d.a; mcPoly(c, [q(d.x0, d.y0, d.z), q(d.x1, d.y0, d.z), q(d.x1, d.y1, d.z), q(d.x0, d.y1, d.z)]); c.fillStyle = d.col; c.fill(); c.globalAlpha = 1; }
    }
  };
  const ramp = r => {
    if (F.noFx) return;
    const lit = r.lit || [0, 0], base = r.col || MCC.data, up = r.upto === undefined ? 1 : r.upto, la = r.la === undefined ? 1 : r.la; if (up < 0.002) return;
    c.globalAlpha = 0.9 * (1 - plan); mcPoly(c, mcRamp3(r.a, r.b, r.w * 1.9, 0, up)); c.fillStyle = NEU('#0D100D'); c.fill();
    c.globalAlpha = 0.34 * (1 - plan); mcPoly(c, mcRamp3(r.a, r.b, r.w * 0.5, 0, up)); c.fillStyle = base; c.fill();
    c.globalAlpha = 0.5 * (1 - plan); for (const sg of [-1, 1]) { const d = (r.w * 0.95) * sg; const dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * d, ny = dx / l * d; c.strokeStyle = base; c.lineWidth = 2; c.beginPath(); const p = mcP(r.a[0] + nx, r.a[1] + ny, r.a[2]), p2 = mcP(lerp(r.a[0], r.b[0], up) + nx, lerp(r.a[1], r.b[1], up) + ny, lerp(r.a[2], r.b[2], up)); c.moveTo(p[0], p[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
    if (lit[1] - lit[0] > 0.005) { c.globalAlpha = 0.22 * la * (1 - plan); mcPoly(c, mcRamp3(r.a, r.b, r.w * 1.7, lit[0], lit[1])); c.fillStyle = base; c.fill(); c.globalAlpha = 0.95 * la * (1 - plan); mcPoly(c, mcRamp3(r.a, r.b, r.w * 0.62, lit[0], lit[1])); c.fillStyle = mix(base, '#FFFFFF', 0.18); c.fill(); }
    c.globalAlpha = 1;
  };
  // 1. the ground slab
  { const th = Gd.th === undefined ? 26 : Gd.th, top = paperTop(MC_P.floorTop);
    mcPoly(c, [q(Gd.x1, Gd.y0, 0), q(Gd.x1, Gd.y1, 0), q(Gd.x1, Gd.y1, -th), q(Gd.x1, Gd.y0, -th)]); c.fillStyle = mix(MC_P.floorSide, '#000000', 0.2); c.fill();
    mcPoly(c, [q(Gd.x0, Gd.y1, 0), q(Gd.x1, Gd.y1, 0), q(Gd.x1, Gd.y1, -th), q(Gd.x0, Gd.y1, -th)]); c.fillStyle = MC_P.floorSide; c.fill();
    mcPoly(c, [q(Gd.x0, Gd.y0, 0), q(Gd.x1, Gd.y0, 0), q(Gd.x1, Gd.y1, 0), q(Gd.x0, Gd.y1, 0)]); c.fillStyle = top; c.fill();
    seamsFor(Gd.x0, Gd.y0, Gd.x1, Gd.y1, 0, Gd.tile || 120, plan < 0.98 ? 1 - plan : 0);
    for (const zn of (F.zones || [])) { c.globalAlpha = (zn.a === undefined ? 1 : zn.a) * (1 - plan); mcPoly(c, [q(zn.x0, zn.y0, 0.3), q(zn.x1, zn.y0, 0.3), q(zn.x1, zn.y1, 0.3), q(zn.x0, zn.y1, 0.3)]); c.fillStyle = zn.col || MC_P.zone; c.fill(); c.strokeStyle = zn.rim || MCC.data; c.lineWidth = 1.4; c.globalAlpha *= 0.55; c.stroke(); c.globalAlpha = 1; }
  }
  lanesOf(0);
  for (const r of (F.ramps || [])) if (r.side === 'L') ramp(r);
  // 2. the ink plan: strokes on the paper floor (the plan view the deck opens on)
  if (plan > 0.003 && F.planShapes) {
    c.save(); c.globalAlpha = clamp(plan * 1.4); c.strokeStyle = MCC.paperInk; c.lineWidth = F.planW || 3.2; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const sh of F.planShapes) {
      c.beginPath();
      if (sh.rect) mcPoly(c, [q(sh.rect[0], sh.rect[1], 0.5), q(sh.rect[2], sh.rect[1], 0.5), q(sh.rect[2], sh.rect[3], 0.5), q(sh.rect[0], sh.rect[3], 0.5)]);
      else sh.path.forEach((p, i) => { const r = q(p[0], p[1], 0.5); i ? c.lineTo(r[0], r[1]) : c.moveTo(r[0], r[1]); });
      if (sh.dash) c.setLineDash([10, 8]); else c.setLineDash([]); c.stroke();
    }
    c.restore();
  }
  // 3. the platforms, back to front: block (right face, front face, top), seams, rim, then that floor's lanes and decals
  for (const P of F.plats) {
    const zt = P.z; if (zt < 0.5 && plan > 0.98) { lanesOf(P.fl); continue; }
    const top = paperTop(mix(MC_P.floorTop, P.hue, 0.075));
    mcPoly(c, [q(P.x1, P.y0, zt), q(P.x1, P.y1, zt), q(P.x1, P.y1, 0), q(P.x1, P.y0, 0)]); c.fillStyle = mix(MC_P.floorSide, '#000000', 0.2); c.fill();
    mcPoly(c, [q(P.x0, P.y1, zt), q(P.x1, P.y1, zt), q(P.x1, P.y1, 0), q(P.x0, P.y1, 0)]); c.fillStyle = P.wall || mcTone('wall', 0.5); c.fill();
    if (zt > 12) { mcPoly(c, [q(P.x0, P.y1, zt), q(P.x1, P.y1, zt), q(P.x1, P.y1, zt - 9), q(P.x0, P.y1, zt - 9)]); c.fillStyle = mcTone('slate', 0.62); c.fill(); }
    mcPoly(c, [q(P.x0, P.y0, zt), q(P.x1, P.y0, zt), q(P.x1, P.y1, zt), q(P.x0, P.y1, zt)]); c.fillStyle = top; c.fill();
    seamsFor(P.x0, P.y0, P.x1, P.y1, zt, 60, plan < 0.98 ? 1 - plan : 0);
    if (!F.noFx) { c.strokeStyle = P.hue; c.lineWidth = 2.4; c.globalAlpha = 0.9 * (1 - plan); c.beginPath(); { const a = q(P.x0, P.y1, zt), b = q(P.x1, P.y1, zt), d = q(P.x1, P.y0, zt); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); } c.stroke(); c.globalAlpha = 1; }
    if (P.edge > 0.01 && !F.noFx) { c.strokeStyle = P.hue; c.lineWidth = 1.6; c.globalAlpha = 0.85 * P.edge; c.beginPath(); { const a = q(P.x0, P.y0, zt), b = q(P.x1, P.y0, zt), d = q(P.x1, P.y1, zt), e = q(P.x0, P.y1, zt); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); } c.stroke(); c.globalAlpha = 1; }
    lanesOf(P.fl);
  }
  for (const r of (F.ramps || [])) if (r.side !== 'L') ramp(r);
}

return { MCC, MC_MAT, MC_P, MCV, MCS, MCF, MC_SAFE, MC_WALLD, MC_BOTU, MCB_GATE, MCB_GSTATE, mcLit, mcE, mcEo, mcSettle, mcTrack, mcSetView, mcP, mcStage, mcRectOf, mcBoxPts, mcPath, mcBegin, mcMk, mcBox, mcBoxC, mcPrism, mcBand, mcNgon, mcRRPoly, mcLoft, mcAnnulus, mcDecal, mcPlate, mcScreen, mcRot, mcMove, mcSquash, mcScale, mcFlush, mcShadow, mcBoxO, mcLimb, mcFlat, mcLampZ, mcLampY, mcBeam, mcWall, mcMonitor, mcBreaker, mcFirewall, mcTurnstile, mcArch, mcAnalyst, mcApprovalDesk, mcBay, mcEndpoint, mcLocker, mcVideoWall, mcServerRack, mcBot, mcChip, mcRectsHit, mcSegRect, mcPlace, mcRegister, mcModelRoom, mcShelf, mcOpsDesk, mcSchedRack, mcCache, mcSelector, mcVault, mcGauge, mcFloorBegin, mcFloorCtx, mcLane, mcGlow, mcRingArc, mcFloorRect, mcFloorDraw, mcRibbon, mcPoly, mcRamp3, mcAdd3, mcLerp3, mcTone, hash, hash2, vn1, clamp, lerp, prog, mix, A, hull, E, PI, TAU, DEG, MC_LIGHT };
})();

const S_FACTORY = (() => {
  const K = KIT, { MCC, MCV, MCS, MCF, MC_WALLD, MCB_GATE, MCB_GSTATE, mcSetView, mcP, mcRectOf, mcBoxPts, mcPath, mcBegin, mcFlush, mcBox, mcBoxC, mcFloorBegin, mcFloorCtx, mcFloorDraw, mcLane, mcRingArc, mcFloorRect, mcCache,
    mcBot, mcChip, mcPlace, mcE, mcEo, mcTrack, mcLimb, mcWall, mcLoft, mcPlate, mcFlat, mcModelRoom, mcShelf, mcOpsDesk, mcVideoWall, mcLampZ, mcApprovalDesk, mcScale, mcMove, mcSquash, mcRegister, mcAnalyst, mcShadow } = KIT;
  const REC = () => (typeof window !== 'undefined' && window.__fit) || null;     // the QA's recorder (the top level stays DOM-free)
  const SK = () => (typeof window !== 'undefined' && window.__skip) || {};

  // ---------- timing (seconds into the part; the holds are the deck items' marks) ----------
  const ENT = 1.6;                                                    // the gallery entry: the boot-up world (seen from above) fills the part switch's screen 3
  const IDS = ['fplan', 'fthrt', 'fdock', 'fscan', 'freg', 'ftool', 'fgate', 'fprmt', 'fresp', 'fteam', 'fact', 'fvault', 'fappr', 'fegrs', 'fsoc', 'fend', 'fwip'];
  // Every beat: the exit of the last beat, a move (camera first, then the bot), the gate's wind-up and snap and the verdict pulse, then the world is STILL for 3.0 s before the hold and 0.3 s after it
  // (the still window [S, H + 0.3], S = H - 3.0: camera, bot, gates, props, bays and the idle clock all rest, so the frame there is one frame); the plates and the headline arrive inside the still window.
  const HT = [8.6, 14.0, 19.8, 25.4, 31.0, 36.6, 43.2, 48.8, 54.4, 60.0, 66.6, 72.2, 77.8, 83.4, 89.2, 94.8, 101.8];
  const STILL = 3.0, S_ = k => HT[k] - STILL;
  const HOLDS = HT.slice(), L = HOLDS[HOLDS.length - 1], N = IDS.length, H = {}; IDS.forEach((id, i) => { H[id] = HT[i]; });
  const REST_W = 0.6, REST_PRE = STILL, REST_POST = 0.3;               // the idle clock: still from 3.0 s before every hold to 0.3 s after it
  function restClock2(u) {
    let d = 0; for (const Hh of HOLDS) { const a0 = Hh - REST_PRE - REST_W, a1 = Hh - REST_PRE, b0 = Hh + REST_POST, b1 = b0 + REST_W, full = REST_W + REST_PRE + REST_POST;
      if (u >= b1) d += full; else if (u >= b0) { const y = u - b0; d += REST_W / 2 + REST_PRE + REST_POST + y - y * y / (2 * REST_W); } else if (u >= a1) d += REST_W / 2 + (u - a1); else if (u >= a0) { const x = u - a0; d += x * x / (2 * REST_W); } }
    return u - d;
  }
  const hold = k => HT[k];
  // a track with one target per hold, moving over [S - o0, S - o1] with the ease ez (so it is done before the still window opens)
  const evtTrack = (vals, v0, o0, o1, ez) => mcTrack(v0, vals.map((v, k) => [S_(k) - o0, S_(k) - o1, v, ez]));
  const snapE = e => (e < 0.6 ? 0.15 * (1 - Math.cos(Math.PI * e / 0.6)) / 2 : 0.15 + 0.85 * (1 - (1 - (e - 0.6) / 0.4) ** 3));      // wind-up: a slow creep to 15%, then the snap
  // the value of a quantity that has a target at every hold: it moves from the previous hold's target to this one's over [prev hold + 0.9, this hold - 1.1] (a track)
  const holdTrack = (vals, v0 = 0, win = [0.9, 1.1]) => { const mv = []; vals.forEach((v, k) => { const a = (k ? HT[k - 1] : 0) + win[0], b = HT[k] - win[1]; mv.push([Math.min(a, b - 0.2), b, v]); }); return mcTrack(v0, mv); };

  // ---------- colours: one meaning each, a shape cue on each; no green, no teal ----------
  const HUE = { cog: FLOORHUE.cog, int: FLOORHUE.int, run: FLOORHUE.run, soc: COL.teal }, RED = COL.orange, AMBER = COL.red, OKC = COL.green, LANE = COL.sec, INK = NEU('#141915');

  // ---------- the building ----------
  // x runs along the lanes, y across them (towards the camera), z up. Three platforms stacked as terraces, each floor wholly behind the one below it:
  // runtime (front, lowest), integration, cognitive (back, highest). A floor's back wall is the front face of the floor behind it; the lane runs 330 in front of that wall.
  const XL = 0, XR = 2400, DPL = 980;
  const FLR = {
    cog: { id: 'cog', fl: 3, z: 720, y0: 330, yb: 0, yf: DPL, hue: HUE.cog, name: FW.cog[0], sub: FW.cog[1] },
    int: { id: 'int', fl: 2, z: 390, y0: 1310, yb: DPL, yf: 2 * DPL, hue: HUE.int, name: FW.int[0], sub: FW.int[1] },
    run: { id: 'run', fl: 1, z: 60, y0: 2290, yb: 2 * DPL, yf: 3 * DPL, hue: HUE.run, name: FW.run[0], sub: FW.run[1] },
  };
  const SOCX0 = 2700, SOCX1 = 3900;                                   // the SOC room: the ground beside the runtime floor, same lane line, same back wall plane
  const GROUND = { x0: -1500, y0: -900, x1: 5400, y1: 3900, th: 26, tile: 120 };

  // the stations: where each piece of equipment stands (the gate's x on its floor's lane)
  const X = { shelf: 440, scan: 1150, reg: 1600, tool: 2050, sel: 2160, gauge: 1820, prm: 1500, rsp: 940, room: 60, act: 640, vault: 1100, appr: 1600, fw: 2100, ops: 3250, kill: 3720, vw: 2820 };

  // ---------- the bot's journey: one path, with a height at every vertex ----------
  const JV = [   // [x, y, z, name]
    [160, 1310, 390, 'start'], [860, 1310, 390, 'dock'], [1290, 1310, 390, 'scan'], [1490, 1310, 390, 'reg'], [1850, 1310, 390, 'tool'], [XR, 1310, 390], [2700, 1310, 390], [2700, 330, 720], [XR, 330, 720],
    [1915, 330, 720, 'gate'], [1640, 330, 720, 'prm'], [1080, 330, 720, 'rsp'], [640, 330, 720, 'team'], [680, 780, 720], [XL, 780, 720], [-300, 780, 720], [-300, 2290, 60], [XL, 2290, 60],
    [480, 2290, 60, 'act'], [990, 2290, 60, 'vault'], [1490, 2290, 60, 'appr'], [1770, 2290, 60, 'fw'], [XR, 2290, 60], [XR + 300, 2290, 0], [3050, 2290, 0, 'soc'], [3050, 2290, 0],
  ];
  const JPATH = mcPath(JV.map(v => [v[0], v[1]]), 60);
  const JD = (() => {                                                 // the distance along the path of every vertex (the nearest sample of the rounded path)
    const out = JV.map(() => 0); let last = 0;
    JV.forEach((v, i) => { let best = 1e18, bd = 0; for (let k = 0; k < JPATH.p.length; k++) { const q = JPATH.p[k], d = Math.hypot(q[0] - v[0], q[1] - v[1]); if (d < best - 1e-6 && JPATH.cum[k] >= last - 1e-6) { best = d; bd = JPATH.cum[k]; } } out[i] = bd; last = bd; });
    return out;
  })();
  const JNAME = {}; JV.forEach((v, i) => { if (v[3]) JNAME[v[3]] = JD[i]; });
  const zAt = d => { let i = 0; while (i < JV.length - 2 && JD[i + 1] < d) i++; const f = clamp01((d - JD[i]) / Math.max(1e-6, JD[i + 1] - JD[i])); return JV[i][2] + (JV[i + 1][2] - JV[i][2]) * mcE(f * 0 + f); };
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  // where the bot stands at each hold (a vertex name), and how far along the path it is
  const BOTAT = ['start', 'start', 'dock', 'scan', 'reg', 'tool', 'gate', 'prm', 'rsp', 'team', 'act', 'vault', 'appr', 'fw', 'soc', 'start', 'start'];

  // ---------- the gates: how each looks as the bot reaches it, a track per gate (0 not yet served .. 1 served) with one target per hold ----------
  const from = k => IDS.map((_, i) => (i >= k ? 1 : 0));
  const gT = k => evtTrack(from(k), 0, 0.75, 0.25, snapE);
  const GATEA = { scan: gT(3), reg: gT(4), tool: gT(5), sel: gT(6), prm: gT(7), rsp: gT(8), room: gT(9), act: gT(10), appr: gT(12), fw: gT(13), kill: gT(14) };
  const q24 = a => Math.round(clamp01(a) * 24) / 24;
  const gst = {
    archOk: a => ({ lamps: [clamp01(a * 1.3), 0.12, 0.12], ind: -1, indOn: a > 0.15, scan: a > 0.1 && a < 0.55 ? 0.8 : 0 }),
    archDeny: a => ({ lamps: [0.12, 0.12, clamp01(a * 1.3)], ind: 1, indOn: a > 0.15, scan: a > 0.1 && a < 0.55 ? 0.8 : 0 }),
    fw: a => ({ drop: clamp01(a * 1.25), scan: a <= 0.001 ? 1.4 : a * 1.4, arm: a > 0.15 ? 1 : 0 }),
  };
  const SOCF = { id: 'soc', fl: 0, z: 0, y0: 2290, hue: HUE.soc };
  const FL_OF = id => (id === 'soc' ? SOCF : FLR[id]);
  const withOff = (Z, fn) => { const o = MCS.off.slice(); MCS.off = [0, 0, Z]; try { return fn(); } finally { MCS.off = o; } };
  const up = (r, Z) => { if (!r) return r; const o = Object.assign({}, r); if (o.box) o.box = [o.box[0], o.box[1], o.box[2] + Z, o.box[3], o.box[4], o.box[5] + Z]; if (o.top) o.top = [o.top[0], o.top[1], o.top[2] + Z]; return o; };
  const Y0 = { cog: FLR.cog.y0, int: FLR.int.y0, run: FLR.run.y0, soc: SOCF.y0 };
  // the equipment: id -> { fl, a (its track), f(a) -> builds the solids at floor height 0 (the floor's height is added by the caller) and returns { top, box } }
  const STN = {
    shelf: { fl: 'int', f: () => { const r = mcShelf(X.shelf - 220, Y0.int - 174, 440); return { top: r.top, box: r.box }; } },
    scan: { fl: 'int', a: 'scan', f: a => MCB_GATE.arch(X.scan, Y0.int, gst.archOk(a)) },
    reg: { fl: 'int', a: 'reg', f: a => MCB_GATE.register(X.reg, Y0.int, MCB_GSTATE.register(a)) },
    tool: { fl: 'int', a: 'tool', f: a => MCB_GATE.turnstile(X.tool, Y0.int, MCB_GSTATE.turnstile(a)) },
    sel: { fl: 'cog', a: 'sel', f: a => MCB_GATE.selector(X.sel, Y0.cog, MCB_GSTATE.selector(a)) },
    gauge: { fl: 'cog', f: () => MCB_GATE.gauge(X.gauge, Y0.cog, {}) },
    prm: { fl: 'cog', a: 'prm', f: a => MCB_GATE.arch(X.prm, Y0.cog, gst.archDeny(a)) },
    rsp: { fl: 'cog', a: 'rsp', f: a => MCB_GATE.arch(X.rsp, Y0.cog, gst.archOk(a)) },
    room: { fl: 'cog', a: 'room', f: a => { const r = mcModelRoom(X.room, Y0.cog - 170, 460, 340, { lit: a }); return { top: r.core, box: r.box }; } },
    cogwall: { fl: 'cog', f: () => { mcWall(XL - 40, -40, XR + 40, 0, 330); return { box: [XL - 40, -40, 0, XR + 40, 0, 340] }; } },
    act: { fl: 'run', a: 'act', f: a => MCB_GATE.breaker(X.act, Y0.run, MCB_GSTATE.breaker(a)) },
    vault: { fl: 'run', f: () => MCB_GATE.vault(X.vault, Y0.run, { open: 0, lamp: 0 }) },
    appr: { fl: 'run', a: 'appr', f: a => MCB_GATE.desk(X.appr, Y0.run, MCB_GSTATE.desk(a)) },
    fw: { fl: 'run', a: 'fw', f: a => MCB_GATE.firewall(X.fw, Y0.run, gst.fw(a)) },
    socwall: { fl: 'soc', f: () => { mcWall(SOCX0 - 40, 1920, SOCX1 + 40, 1960, 340); mcWall(SOCX1, 1920, SOCX1 + 40, 2960, 340, { face: 'x' }); return { box: [SOCX0 - 40, 1920, 0, SOCX1 + 40, 1960, 350] }; } },
    vw: { fl: 'soc', f: () => { mcVideoWall(X.vw, 1960, 150, 5, 2, 132, 92, 10); return { top: [X.vw + 355, 1966, 240], box: [X.vw - 8, 1960, 142, X.vw + 718, 1972, 340] }; } },
    ops: { fl: 'soc', f: () => { const r = mcOpsDesk(X.ops, 2420, { ring: 1 }); return { top: [X.ops, 2420, 150], box: r.box }; } },
    an1: { fl: 'soc', f: () => { const f0 = MCS.list.length, d = mcApprovalDesk(0, 0, 0, { look: 0 }); mcScale(f0, [0, 0, 0], 0.55); mcMove(f0, 2900, 2141, 0); return { top: [2900, 2090, 60], box: [2830, 1960, 0, 2970, 2160, 130] }; } },
    an2: { fl: 'soc', f: () => { const f0 = MCS.list.length, d = mcApprovalDesk(0, 0, 0, { look: 1 }); mcScale(f0, [0, 0, 0], 0.55); mcMove(f0, 3560, 2141, 0); return { top: [3560, 2090, 60], box: [3490, 1960, 0, 3630, 2160, 130] }; } },
    kill: { fl: 'soc', a: 'kill', f: a => MCB_GATE.breaker(X.kill, Y0.soc, MCB_GSTATE.breaker(a)) },
  };
  // the floors' present heights (the opening raises them) and the equipment's growth
  const BOXMEMO = {};
  const boxOnScreen = b => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of mcBoxPts(b)) { const p = mcP(q[0], q[1], q[2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return x1 > -160 && x0 < SW + 160 && y1 > -160 && y0 < SH + 160; };
  function stations(t, G, AN) {
    for (const id in STN) {
      const s = STN[id], fl = FL_OF(s.fl), Zf = fl.z, zn = G.z(fl), ar = G.boot ? arrOf(id, t) : null;
      if (ar && !ar.vis) continue;                                       // not there yet (the opening)
      if (!ar && G.cull && BOXMEMO[id] && !boxOnScreen(BOXMEMO[id])) continue;                 // an off-screen station is neither built nor sorted
      let a = s.a ? q24(GATEA[s.a](t)) : 0; if (ar && s.a) a = Math.max(a, q24(bootFlash(id, t)));
      const key = 'st:' + id + ':' + a, mk = () => up(withOff(Zf, () => s.f(a)), Zf);
      if (!ar && zn === Zf) { AN[id] = mcCache(key, mk); if (AN[id] && AN[id].box && !BOXMEMO[id]) BOXMEMO[id] = AN[id].box; }
      else {
        const f0 = MCS.list.length; AN[id] = mk(); mcMove(f0, 0, 0, zn - Zf + (ar ? ar.dz : 0));
        if (ar && ar.wall) mcSquash(f0, zn, ar.ge);
        else if (ar && ar.alpha < 1) for (let i = f0; i < MCS.list.length; i++) { const q = MCS.list[i]; q.o = Object.assign({}, q.o, { a: (q.o.a === undefined ? 1 : q.o.a) * ar.alpha }); }
      }
    }
  }

  // ---------- lanes, bays, ramps, risers ----------
  const BAYS = [   // id, floor, gate x, tone, row (0 first), appears at hold k
    ['bRef', 'int', X.scan, 'deny', 0, 3], ['bPark', 'int', X.scan, 'hold', 1, 3], ['bShadow', 'int', X.reg, 'data', 0, 4], ['bTool', 'int', X.tool, 'deny', 0, 5], ['bPrm', 'cog', X.prm, 'deny', 0, 7],
    ['bCred', 'run', X.vault, 'deny', 0, 11], ['bPush', 'run', X.appr, 'hold', 0, 12], ['bEgr', 'run', X.fw, 'deny', 0, 13],
  ].map(([id, f, gx, tone, row, k]) => { const fl = FLR[f], bx = gx - 110, by = fl.y0 + 300 + row * 170; return { id, f, fl, bx, by, pa: [bx, fl.y0], tone, key: tone, k, on: holdTrack(from(k)), path: mcPath([[bx, fl.y0], [bx, by]], 24) }; });
  const BAY = {}; BAYS.forEach(b => { BAY[b.id] = b; });
  // only the current station's bays are at full colour; every other bay is a ghost (about 22%)
  const bayCur = (b, t) => { const H_ = HT[b.k]; return mcE(prog01(t, H_ - STILL - 1.2, 0.8)) * (1 - mcE(prog01(t, H_ + 0.35, 0.8))); };
  const VLANE = { cog: mcPath([[300, Y0.cog + 90], [XR + 20, Y0.cog + 90]], 30), int: mcPath([[300, Y0.int + 90], [XR + 20, Y0.int + 90]], 30), run: mcPath([[300, Y0.run + 90], [XR + 20, Y0.run + 90]], 30) };
  const VBUS = mcPath([[XR + 20, Y0.cog + 90], [XR + 20, Y0.run + 90], [X.ops - 230, Y0.run + 90]], 40);
  const VLIT = evtTrack(IDS.map((_, i) => (i >= 14 ? 1 : 0)), 0, 2.4, 0.3, mcE);
  const RAMPS = [   // [vertex index a, vertex index b, side]
    [5, 6, 'R'], [6, 7, 'R'], [7, 8, 'R'], [14, 15, 'L'], [15, 16, 'L'], [16, 17, 'L'], [22, 23, 'R'],
  ];
  const jv = i => [JV[i][0], JV[i][1], JV[i][2]];
  const LANESEG = [['int', 0, 5], ['cog', 8, 14], ['run', 17, 22], ['soc', 23, JV.length - 1]];     // [floor, first vertex, last vertex] of each straight lane

  // ---------- the bot: one distance along the path at every hold; it turns to face the camera at the holds ----------
  const BOTD = mcTrack(JNAME.start, BOTAT.map((n, k) => [(k ? HT[k - 1] : 0) + 0.6, S_(k) - 0.65, JNAME[n], mcE]));
  const HY = BOTAT.map((n, k) => (k < 2 ? 46 : 50) * Math.PI / 180);
  const angDiff = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  function yawAt(t, d) {
    const hd = JPATH.at(d).a; let k = 0, e = 0; for (let i = 0; i < N; i++) { const b = mcE(prog01(t, S_(i) - 1.3, 0.8)) * (1 - mcE(prog01(t, HT[i] + 0.35, 0.7))); if (b > e) { e = b; k = i; } }
    return hd + angDiff(hd, HY[k]) * e;
  }
  const SLIP = ['wire', 'wire', 'wire', 'solid', 'solid', 'solid', 'solid', 'solid', 'solid', 'solid', 'solid', 'solid', 'wire', 'solid', 'solid', 'solid', 'solid'];
  const MODS = [0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
  const slipAt = t => { let k = 0; for (let i = 0; i < N; i++) if (t >= S_(i) - 0.5) k = i; return k; };

  // ---------- the camera: a view at every hold; the move to the next starts right after the last hold and ends before the plates arrive ----------
  const DEGR = Math.PI / 180;
  const OVPTS = [[XL, 0, 1070], [XR + 30, 0, 1070], [XR + 30, 0, 700], [2700, 330, 760], [2700, 1310, 430], [-300, 780, 760], [-300, 2290, 100], [XL, 2940, 0], [XR, 2940, 0], [SOCX1 + 40, 1920, 360], [SOCX1 + 40, 2960, 0], [SOCX0, 2960, 0]];
  function fitView(yaw, pitch, pts, fx, fy, cx = 800, cy = 450, smax = 1.2, tz = 300) {       // the points in a box fx x fy centred at (cx, cy) on the stage
    const keep = Object.assign({}, MCV); let tx = 1800, ty = 1500, s = 1; const vw = () => ({ yaw: yaw * DEGR, pitch: pitch * DEGR, tx, ty, tz, s: 1, cY: 1, sY: 0, cP: 1, sP: 0 });
    for (let i = 0; i < 5; i++) { const r = mcRectOf(pts, vw(), 1), ox = r.x + r.w / 2 - 800, oy = r.y + r.h / 2 - 450, sp = Math.sin(pitch * DEGR), cY = Math.cos(yaw * DEGR), sY = Math.sin(yaw * DEGR), yr = oy / sp;
      tx += ox * cY + yr * sY; ty += -ox * sY + yr * cY; s = Math.min(fx / r.w, fy / r.h, smax); }
    // put the box's centre at (cx, cy): move the target against the screen offset (at the final zoom)
    { const dx = (800 - cx) / s, dy = (450 - cy) / s, sp = Math.sin(pitch * DEGR), cY = Math.cos(yaw * DEGR), sY = Math.sin(yaw * DEGR), yr = dy / sp; tx += dx * cY + yr * sY; ty += -dx * sY + yr * cY; }
    mcSetView(keep); return { yaw, pitch, tx, ty, tz, s };
  }
  const V = (yaw, pitch, tx, ty, tz, s) => ({ yaw, pitch, tx, ty, tz, s });
  // a hold's focus: the boxes (world) that must be in the frame; the view is fitted to them, clear of the headline (top left) and the chrome
  const FB = (f, x0, y0, x1, y1, dz0, dz1) => { const Z = FL_OF(f).z; return [x0, y0, Z + dz0, x1, y1, Z + dz1]; };
  const ptsOf = boxes => [].concat(...boxes.map(mcBoxPts));
  const FOCUS = [null, null,
    [FB('int', 230, 1150, 900, 1420, 0, 240)], [FB('int', 1000, 1100, 1400, 1530, 0, 350), FB('int', 940, 1500, 1140, 1900, 0, 40)], [FB('int', 1380, 980, 1820, 1760, 0, 330)], [FB('int', 1780, 1100, 2200, 1800, 0, 330)],
    [FB('cog', 1740, 0, 2260, 420, 0, 300)], [FB('cog', 1360, 0, 1760, 700, 0, 380)], [FB('cog', 900, 0, 1300, 420, 0, 380)], [FB('cog', 60, 90, 760, 700, 0, 260)],
    [FB('run', 400, 1960, 820, 2400, 0, 330)], [FB('run', 900, 1960, 1280, 2700, 0, 330)], [FB('run', 1400, 1960, 1780, 2700, 0, 260)], [FB('run', 1680, 1960, 2300, 2700, 0, 330)],
    [FB('soc', 2720, 1960, 3800, 2700, 0, 360)], null];
  const YP = [[40, 36], [43, 35], [39, 35], [41, 36], [38, 36], [42, 35], [40, 36], [41, 35], [39, 36], [42, 36], [40, 35], [38, 35], [41, 36], [39, 36], [38, 36], [37, 37], [37, 37]];
  const FITBOX = { cx: 900, cy: 520, fx: 1040, fy: 580 };
  // the overviews are a flatter, wider view of the whole building (yaw 20 to 25, pitch 24 to 26) so that it fills about 70% of the frame width; the close holds are searched (searchViews) and baked
  const OV = fitView(26, 26, OVPTS, 1500, 690, 800, 545, 2), OV2 = OV, OV3 = OV;

  // ---------- WIP: the closing item "fwip" (work in progress) ----------
  const W0 = HT[15], WLC = COL.sec;
  const WLANES = [   // [path, light head from, to (s after fend's hold)]
    [mcPath([[3960, 2290], [5700, 2290]], 40), 0.9, 2.7], [mcPath([[4380, 2290], [4380, -260], [-700, -260]], 110), 1.1, 3.4], [mcPath([[4380, 640], [5700, 640]], 40), 1.9, 3.2],
  ];
  const WSLABS = [   // thin lit wire boxes: footprint, height, draft window (s after fend's hold)
    { x0: 4560, y0: 1790, x1: 5320, y1: 2790, h: 300, a: 1.2, b: 2.7 }, { x0: 3000, y0: -740, x1: 4200, y1: -60, h: 380, a: 1.5, b: 3.0 }, { x0: 4560, y0: 380, x1: 5320, y1: 980, h: 220, a: 1.8, b: 3.2 },
  ];
  const WPTS = OVPTS.concat([].concat(...WSLABS.map(s => mcBoxPts([s.x0, s.y0, 0, s.x1, s.y1, s.h + 160]))));
  const OVW = fitView(32, 36, WPTS, 1420, 660, 780, 545, 2);
  const WSCAN = t => 2900 + 2500 * mcE(prog01(t, W0 + 1.6, 2.1)), WSCAN_A = t => mcE(prog01(t, W0 + 1.6, 0.3)) * (1 - mcE(prog01(t, W0 + 3.5, 0.4)));      // a slow scan plane sweeping across the new rooms
  const WPIECES = [   // equipment that hovers over its future spot, not yet placed
    { id: 'wipA', x: 4940, y: 2290, a: 2.3, f: () => MCB_GATE.arch(4940, 2290, gst.archOk(0)) }, { id: 'wipB', x: 3600, y: -260, a: 2.6, f: () => MCB_GATE.turnstile(3600, -260, MCB_GSTATE.turnstile(0)) },
    { id: 'wipC', x: 4960, y: 640, a: 2.9, f: () => MCB_GATE.desk(4960, 640, MCB_GSTATE.desk(0)) },
  ];
  function wipLanes(t) {
    if (t < W0 + 0.8) return;
    WLANES.forEach(([path, a, b]) => { const e = mcE(prog01(t, W0 + a, b - a)), hd = e * path.L;
      mcLane(path, { d0: 0, d1: hd, z: 0, fl: 0, col: LANE, a: 0.3 * Math.min(1, e * 6), ch: Math.min(1, e * 6), w: 12 });
      if (e < 1) for (const [t0_, t1_, la] of [[0, 90, 1], [90, 260, 0.5], [260, 520, 0.25], [520, 900, 0.1]]) mcLane(path, { litOnly: true, la, s0: 0, s1: path.L, d0: hd - t1_, d1: hd - t0_, z: 0, fl: 0, col: LANE, a: 0, w: 40 }); });
  }
  // a polyline of 3D points drawn from its start to the fraction f of its length, in short chunks, each as bright as the scan plane makes it
  function wipStroke(pts, f, a, sx, hot) {
    if (f <= 0.001 || a <= 0.003) return; let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    let left = f * tot, last = null; c.lineCap = 'butt'; c.strokeStyle = WLC;
    const run = (q0, q1, aa) => { ga(aa * 0.22); c.lineWidth = 7; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); ga(aa); c.lineWidth = 2.1; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); };
    if (sx < 0) {      // at rest: one continuous stroke (no joints, no beads)
      const q = [mcP(pts[0][0], pts[0][1], pts[0][2])]; for (let i = 0; i < seg.length && left > 0; i++) { const len = Math.min(seg[i], left), f1 = len / seg[i], A_ = pts[i], B_ = pts[i + 1]; q.push(mcP(lp(A_[0], B_[0], f1), lp(A_[1], B_[1], f1), lp(A_[2], B_[2], f1))); left -= len; }
      c.lineJoin = 'round'; for (const [w, aa] of [[7, a * 0.22], [2.1, a]]) { ga(aa); c.lineWidth = w; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.stroke(); } last = q[q.length - 1];
    } else {
      for (let i = 0; i < seg.length && left > 0; i++) { const A_ = pts[i], B_ = pts[i + 1], len = Math.min(seg[i], left), n = Math.max(1, Math.ceil(len / 90));
        for (let k = 0; k < n; k++) { const f0 = (k / n) * len / seg[i], f1 = ((k + 1) / n) * len / seg[i], p0 = [lp(A_[0], B_[0], f0), lp(A_[1], B_[1], f0), lp(A_[2], B_[2], f0)], p1 = [lp(A_[0], B_[0], f1), lp(A_[1], B_[1], f1), lp(A_[2], B_[2], f1)];
          const q0 = mcP(p0[0], p0[1], p0[2]), q1 = mcP(p1[0], p1[1], p1[2]), mx = (p0[0] + p1[0]) / 2, d = (mx - sx) / 170, boost = Math.exp(-d * d); run(q0, q1, Math.min(1, a + 0.6 * boost)); last = q1; }
        left -= len; }
    }
    if (hot > 0.01 && last) { ga(hot); c.fillStyle = fxMix(COL.sec, '#FFFFFF', 0.85); c.beginPath(); c.arc(last[0], last[1], 3.2, 0, TAU); c.fill(); const g = c.createRadialGradient(last[0], last[1], 0, last[0], last[1], 22); g.addColorStop(0, rgba(COL.sec, 0.6)); g.addColorStop(1, rgba(COL.sec, 0)); ga(hot); c.fillStyle = g; c.fillRect(last[0] - 22, last[1] - 22, 44, 44); }
    ga(1);
  }
  function wipWire(t) {
    if (t < W0 + 1.0) return; const sx = WSCAN_A(t) > 0.003 ? WSCAN(t) : -1;
    c.save(); c.lineJoin = 'round';
    for (const s of WSLABS) {
      const p = clamp01((t - W0 - s.a) / (s.b - s.a)); if (p <= 0.001) continue; const settle = mcE(prog01(t, W0 + s.b, 0.7)), a = 0.3 + 0.6 * (1 - settle), hot = p < 1 ? 0.95 : 0;
      const A_ = [s.x0, s.y0], B_ = [s.x1, s.y0], C_ = [s.x1, s.y1], D_ = [s.x0, s.y1], ring = z => [A_, B_, C_, D_, A_].map(q => [q[0], q[1], z]);
      const f1 = clamp01(p / 0.45), f2 = clamp01((p - 0.45) / 0.3), f3 = clamp01((p - 0.75) / 0.25);
      wipStroke(ring(0), f1, a, sx, f1 < 1 ? hot : 0);
      if (f2 > 0) for (const q of [A_, B_, C_, D_]) wipStroke([[q[0], q[1], 0], [q[0], q[1], s.h]], f2, a, sx, f3 <= 0 && f2 < 1 ? hot * 0.8 : 0);
      if (f3 > 0) wipStroke(ring(s.h), f3, a, sx, f3 < 1 ? hot : 0);
      if (sx > 0 && sx > s.x0 && sx < s.x1 && p >= 1) {      // the scan plane inside the room: a faint curtain with a lit edge
        const k = WSCAN_A(t), P0 = mcP(sx, s.y0, 0), P1 = mcP(sx, s.y1, 0), P2 = mcP(sx, s.y1, s.h), P3_ = mcP(sx, s.y0, s.h);
        ga(0.07 * k); c.fillStyle = WLC; c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P1[0], P1[1]); c.lineTo(P2[0], P2[1]); c.lineTo(P3_[0], P3_[1]); c.closePath(); c.fill();
        ga(0.55 * k); c.strokeStyle = fxMix(COL.sec, '#FFFFFF', 0.7); c.lineWidth = 1.6; c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P1[0], P1[1]); c.stroke(); ga(1); }
    }
    c.restore();
  }
  function wipPieces(t, AN, flow) {
    if (t < W0 + 2.2) return;
    WPIECES.forEach((w, i) => { const e = prog01(t, W0 + w.a, 0.9); if (e <= 0) return; const ee = mcE(e), hov = 150 + 12 * Math.sin(flow * 2 * Math.PI * 0.55 + i * 2), dz = (1 - ee) ** 2 * 260 + hov, al = 0.5 * clamp01(e * 3);
      mcRingArc(w.x, w.y, 92, 104, 0, 2 * Math.PI, LANE, 0.4 * ee, 0, 0); mcRingArc(w.x, w.y, 40, 46, 0, 2 * Math.PI, LANE, 0.25 * ee, 0, 0);
      const f0 = MCS.list.length, r = w.f(); mcMove(f0, 0, 0, dz); for (let k = f0; k < MCS.list.length; k++) { const q = MCS.list[k]; q.o = Object.assign({}, q.o, { a: (q.o.a === undefined ? 1 : q.o.a) * al }); }
      if (r && r.box) AN[w.id] = { box: [r.box[0], r.box[1], r.box[2] + dz, r.box[3], r.box[4], r.box[5] + dz] }; });
  }
  function drawRing(x, y, r, a) {       // the progress ring: a faint full circle, a bright arc over about 70% of it (platform cyan)
    ga(a * 0.35); c.strokeStyle = WLC; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    ga(a); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * 0.7); c.stroke(); c.lineCap = 'butt';
  }
  const VIEWS0 = IDS.map((id, k) => (k === 0 ? OV : k === 1 ? OV2 : k === 15 ? OV3 : k === 16 ? OVW : fitView(YP[k][0], YP[k][1], ptsOf(FOCUS[k]), FITBOX.fx, FITBOX.fy, FITBOX.cx, FITBOX.cy, 1.2)));
  const VBAKED = /*@@VIEWS@@*/[null,null,{"yaw":34,"pitch":33,"tx":571,"ty":817,"tz":300,"s":0.9},{"yaw":34,"pitch":34,"tx":833,"ty":957,"tz":300,"s":0.66},{"yaw":34,"pitch":34,"tx":1374,"ty":857,"tz":300,"s":0.72},{"yaw":44,"pitch":37,"tx":1674,"ty":1196,"tz":300,"s":0.78},{"yaw":34,"pitch":34,"tx":1681,"ty":-774,"tz":300,"s":0.84},{"yaw":34,"pitch":33,"tx":1211,"ty":-763,"tz":300,"s":0.72},{"yaw":34,"pitch":34,"tx":782,"ty":-738,"tz":300,"s":0.9},{"yaw":34,"pitch":34,"tx":171,"ty":-510,"tz":300,"s":0.78},{"yaw":34,"pitch":33,"tx":861,"ty":2076,"tz":300,"s":0.9},{"yaw":34,"pitch":33,"tx":894,"ty":2516,"tz":300,"s":0.78},{"yaw":43,"pitch":34,"tx":1302,"ty":2728,"tz":300,"s":0.78},{"yaw":34,"pitch":34,"tx":2308,"ty":2151,"tz":300,"s":0.66},{"yaw":34,"pitch":34,"tx":3777,"ty":2239,"tz":300,"s":0.5},null]/*@@ENDV@@*/;
  const VIEWS = VIEWS0.map((v, k) => (VBAKED[k] && FOCUS[k] ? VBAKED[k] : v));
  const START = V(0, 90, (XL - 340 + SOCX1 + 60) / 2, 1495, 0, 0.3);
  const T_PLAN = [1.55, 5.0];
  const camE = e => wind(e, 0.05);                                      // every camera move: a small wind-up against the direction of travel, then the move
  const VT = {}; ['yaw', 'pitch', 'tx', 'ty', 'tz', 's'].forEach(key => { VT[key] = mcTrack(START[key], VIEWS.map((v, k) => (k ? [HT[k - 1] + 0.35, S_(k) - 0.7, v[key], camE] : [T_PLAN[0], T_PLAN[1], v[key]]))); });
  // the two ramp beats are a chase: the camera follows the bot (a lagging target) between the two holds' views
  const CHASE = [6, 10];
  function viewAt(t) {
    const v = { yaw: VT.yaw(t) * DEGR, pitch: VT.pitch(t) * DEGR, tx: VT.tx(t), ty: VT.ty(t), tz: VT.tz(t), s: VT.s(t) };
    if (t > T_PLAN[0] && t < T_PLAN[0] + 1.2) v.s *= 1 - 0.05 * Math.sin(Math.PI * (t - T_PLAN[0]) / 1.2);      // the crane: a short wind-up, a slight rise, then the slow descent
    for (const k of CHASE) { const a = HT[k - 1] + 0.35, b = S_(k) - 0.7; if (t > a && t < b) { const e = (t - a) / (b - a), cw = Math.sin(Math.PI * e) ** 0.7 * 0.92, d = BOTD(t - 0.3), p = JPATH.at(d); v.tx = lp(v.tx, p.x, cw); v.ty = lp(v.ty, p.y, cw); v.tz = lp(v.tz, zAt(d) + 90, cw); } }
    return v;
  }

  // ---------- the opening: the factory boots up (every event is over by BOOTT; from there the world is the delivered one) ----------
  const BOOTT = 5.45, JLEN = Math.max(...JD);                          // (JPATH.L is NaN: the path has a repeated last vertex; the distances JD are the nearest finite samples)
  function prog01(t, t0, d) { return clamp01((t - t0) / d); }
  const backOut = (e, c1 = 0.8) => { e = clamp01(e); return 1 + (c1 + 1) * (e - 1) ** 3 + c1 * (e - 1) ** 2; };      // a small overshoot, then the settle
  const planAt = () => 0;                                              // (no paper ground, no ink: nothing flat-drawn)
  const traceHead = t => (t >= 2.9 ? JLEN + 1 : JLEN * mcE(prog01(t, 0.15, 2.75)));      // the light that draws the route: dock, integration, right ramp, cognitive, left ramp, runtime, SOC
  const edgeA = t => mcE(prog01(t, 0.25, 0.95)) * (1 - mcE(prog01(t, 3.7, 0.8)));        // the floors' thin lit edges
  const RISE = { int: 1.9, cog: 2.3, run: 2.7 };
  const ROUTE = ['shelf', 'scan', 'reg', 'tool', 'sel', 'gauge', 'prm', 'rsp', 'room', 'act', 'vault', 'appr', 'fw', 'vw', 'ops', 'an1', 'an2', 'kill'];
  const ARR = {}; { let t0 = 1.9, dt = 0.4; ROUTE.forEach(id => { ARR[id] = t0; t0 += dt; dt *= 0.84; }); }      // the first stations take about 0.4 s each, then they accelerate
  const WALLS = { cogwall: [2.5, 3.4], socwall: [3.1, 4.1] };
  // how a station is while it arrives: null when it is where the delivered world has it
  const arrOf = (id, t) => {
    if (WALLS[id]) { const [a, b] = WALLS[id]; if (t >= b) return null; return { vis: t > a, ge: mcE(prog01(t, a, b - a)), dz: 0, alpha: 1, wall: true }; }
    const a = ARR[id]; if (a === undefined || t >= a + 0.65) return null; if (t < a) return { vis: false };
    const e = prog01(t, a, 0.4), e2 = prog01(t, a + 0.4, 0.25);
    return { vis: true, dz: 300 * (1 - e) ** 3 + 8 * Math.sin(Math.PI * e2) * (1 - e2), alpha: clamp01(e * 4), wall: false };
  };
  const bootFlash = (id, t) => { const a = ARR[id]; if (a === undefined) return 0; return 0.75 * prog01(t, a + 0.35, 0.12) * (1 - prog01(t, a + 0.5, 0.35)); };      // a gate's frame lights as it lands
  const BAYGATE = { bRef: 'scan', bPark: 'scan', bShadow: 'reg', bTool: 'tool', bPrm: 'prm', bCred: 'vault', bPush: 'appr', bEgr: 'fw' };
  const bayFade = (b, t) => mcE(prog01(t, ARR[BAYGATE[b.id]] + 0.7, 0.5));                // the bays fade in as ghosts after their gate
  const growth = t => ({ z: fl => (fl.id === 'soc' ? 0 : fl.z * backOut(prog01(t, RISE[fl.id], 1.3))), ge: () => 1, boot: t < BOOTT });

  // ---------- one frame of the world (no text): the floor pass, then the solids ----------
  const flowAt = u => restClock2(u);
  const PT = (name, fn) => { const k = SK(); if (!k.time) return fn(); const t0 = performance.now(); fn(); c.getImageData(0, 0, 1, 1); k.time[name] = (k.time[name] || 0) + performance.now() - t0; };      // QA timer: ms per named part
  let CUR = null;                                                      // the last frame's anchors (for the plates' layout and the recorder)
  function worldFrame(t, o = {}) {
    c.save(); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.miterLimit = 10; c.setLineDash([]); c.lineWidth = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0;      // every frame starts from the same context state (no leak from the previous frame)
    try { return worldFrameIn(t, o); } finally { c.restore(); }
  }
  function worldFrameIn(t, o) {
    const v = o.view || viewAt(t); mcSetView(v);
    const AN = {}, G = growth(t), plan = 0, D = BOTD(t), flow = flowAt(t), TH = traceHead(t); G.cull = !o.nodraw && !REC();
    mcBegin(); mcFloorBegin();
    const floors = [FLR.cog, FLR.int, FLR.run], zn = fl => G.z(fl);
    // lanes: dim for the whole floor, lit behind the bot
    for (const [f, a, b] of LANESEG) { const fl = FL_OF(f), s0 = JD[a], s1 = JD[b], s1e = Math.min(s1, TH);
      mcLane(JPATH, { s0, s1: s1e, d0: s0, d1: Math.min(D, s1e), z: zn(fl), fl: fl.fl, col: LANE, a: 0.32, w: 15 });
      if (TH < JLEN) for (const [t0_, t1_, la] of [[0, 90, 1], [90, 260, 0.5], [260, 520, 0.25], [520, 900, 0.1]]) mcLane(JPATH, { litOnly: true, la, s0, s1, d0: TH - t1_, d1: TH - t0_, z: zn(fl), fl: fl.fl, col: LANE, a: 0, w: 40 }); }
    { const vl = mcE(VLIT(t)), fv = G.boot ? mcE(prog01(t, 3.4, 0.8)) : 1; for (const f of [FLR.cog, FLR.int, FLR.run]) mcLane(VLANE[f.id], { s1: undefined, d0: 0, d1: vl * VLANE[f.id].L, z: zn(f), fl: f.fl, col: LANE, a: 0.2 * fv, ch: fv, w: 12 }); mcLane(VBUS, { d0: 0, d1: vl * VBUS.L, z: 0, fl: 0, col: LANE, a: 0.2 * fv, ch: fv, w: 12 }); }
    wipLanes(t);
    PT('bays', () => { for (const b of BAYS) { const fl = b.fl, on = bayCur(b, t), bf = G.boot ? bayFade(b, t) : 1, a = (0.22 + 0.78 * on) * bf, col = MCC[b.key], bx = b.bx, by = b.by, Z = zn(fl);
      { const tv = S_(b.k) - 0.5, pp = prog01(t, tv, 0.5), tr = prog01(t, tv - 0.55, 0.5), lit = tr > 0 && tr < 1 ? 1 : 0;      // the verdict lands: a bright packet runs down the bay's lane, then a ring pulses out of the bay
        mcLane(b.path, { s0: 0, d0: Math.max(0, tr * b.path.L - 120), d1: lit ? tr * b.path.L : 0, z: Z, fl: fl.fl, col, a: (0.1 + 0.2 * on) * bf, ch: bf, w: 15 });
        if (on > 0.35 && pp > 0 && pp < 1 && (b.key === 'deny' || b.key === 'hold')) { mcRingArc(bx, by, 116 + 70 * pp, 126 + 70 * pp, 0, 2 * Math.PI, col, 0.85 * (1 - pp), Z, fl.fl); mcRingArc(bx, by, 116 + 30 * pp, 124 + 30 * pp, 0, 2 * Math.PI, col, 0.6 * (1 - pp), Z, fl.fl); } }
      mcRingArc(bx, by, 102, 116, 0, 2 * Math.PI, col, 0.92 * a, Z, fl.fl);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { mcFloorRect(bx + sx * 150, by + sy * 150, bx + sx * 150 - sx * 46, by + sy * 150 + sy * 5, col, 0.8 * a, Z, fl.fl); mcFloorRect(bx + sx * 150, by + sy * 150, bx + sx * 150 - sx * 5, by + sy * 150 - sy * 46, col, 0.8 * a, Z, fl.fl); }
      if (on > 0.35) { mcLampZ(bx + 130, by - 130, Z, b.key, on > 0.9, 9, 40); mcLampZ(bx - 130, by - 130, Z, b.key, on > 0.9, 9, 40); } } });
    if (G.boot) { const bec = mcE(prog01(t, ENT, 0.3)) * (1 - mcE(prog01(t, 4.75, 0.6)));      // the dock's beacon: where the carried glyph landed, until the bot scans in over it
      if (bec > 0.003) { const rz = zn(FLR.int), r = 56 + 7 * Math.sin(t * 2 * Math.PI * 1.1); mcRingArc(JV[0][0], JV[0][1], r - 6, r + 6, 0, 2 * Math.PI, LANE, 0.9 * bec, rz, FLR.int.fl); K.mcGlow(JV[0][0], JV[0][1], 80, 80, LANE, 0.5 * bec, rz, FLR.int.fl); } }
    PT('stations', () => { stations(t, G, AN); fixtures(t, G, AN); });
    PT('wip', () => wipPieces(t, AN, flow));
    // the bot
    PT('bot', () => { const zb = zAt(D) * (G.z(FLR.int) / FLR.int.z), p = JPATH.at(D), pw = mcEo(prog01(t, 4.75, 0.6)), scn = prog01(t, 4.75, 0.5), kk = slipAt(t), uu = botUnit(v.s);
      const fl = D < JD[5] + 1 ? FLR.int : D < JD[14] + 1 ? FLR.cog : D < JD[22] + 1 ? FLR.run : SOCF;
      const bf0 = MCS.list.length;
      if (pw > 0.01 && !SK().nobot) AN.bot = mcBot(p.x, p.y, zb, { yaw: yawAt(t, D), u: uu, power: pw, state: kk === 12 ? 'wait' : 'idle', slip: SLIP[kk], mods: MODS[kk], bob: 4.5 * Math.sin(flow * 2 * Math.PI * 1.7) , a: 1, fl: fl.fl });
      if (AN.bot && scn < 1) { const hs = zb + scn * (AN.bot.top + 30); for (let i = MCS.list.length - 1; i >= bf0; i--) if (MCS.list[i].lo[2] > hs) MCS.list.splice(i, 1); K.mcAnnulus(p.x, p.y, hs, 0.52 * uu, 0.6 * uu, 0, 2 * Math.PI, 'data', { col: LANE, a: 0.95 * (1 - scn * 0.5) }); } });
    CUR = { AN, t, v }; PT('props', () => { const pb = JPATH.at(D); props(t, G, AN, [pb.x, pb.y]); });
    const F = { noFx: !!SK().nofx, ground: GROUND, plan, zones: [{ x0: SOCX0, y0: 1960, x1: SOCX1, y1: 2940, col: fxMix(NEU('#161B17'), COL.teal, 0.09), rim: HUE.soc, a: G.boot ? mcE(prog01(t, 0.4, 0.8)) : 1 }],
      plats: [FLR.cog, FLR.int, FLR.run].map(fl => ({ fl: fl.fl, x0: XL, y0: fl.yb, x1: XR, y1: fl.yf, z: zn(fl), hue: fl.hue, edge: G.boot ? edgeA(t) : 0 })),
      ramps: RAMPS.map(([a, b, side]) => { const A_ = jv(a), B_ = jv(b), da = JD[a], db = JD[b], f1 = clamp01((D - da) / (db - da)), fu = clamp01((TH - da) / (db - da)); const sc = G.z(FLR.int) / FLR.int.z, head = TH < JLEN && fu > 0 && fu < 1; return { a: [A_[0], A_[1], A_[2] * sc], b: [B_[0], B_[1], B_[2] * sc], w: 62, side, lit: head ? [Math.max(0, fu - 0.3), fu] : [0, f1], upto: fu, col: LANE }; }) };
    if (!o.nodraw) { PT('floor', () => mcFloorDraw(F)); PT('wipw', () => wipWire(t)); PT('flush', () => mcFlush()); recordObjs(AN, t); }
    return AN;
  }
  // the QA's recorder: every registered object's projected hull (equipment, props, bays, the bot) at this frame
  function recordObjs(AN, t) {
    const R = REC(); if (!R) return; const bbox = poly => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; poly.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); return [x0, y0, x1, y1]; };
    for (const key in AN) { const a = AN[key]; if (a && a.box) { const poly = polyOfBox(a.box); R.objs.push({ name: key, rect: bbox(poly), hull: poly, box: a.box }); } }
    for (const b of BAYS) if (bayCur(b, t) > 0.5) { const Z = FL_OF(b.f).z, bx_ = [b.bx - 150, b.by - 150, Z, b.bx + 150, b.by + 150, Z + 52], poly = polyOfBox(bx_); R.objs.push({ name: 'bay:' + b.id, rect: bbox(poly), hull: poly, box: bx_ }); }
    if (AN.bot) { const bt = AN.bot, p0 = mcP(bt.base[0], bt.base[1], bt.base[2]), p1 = mcP(bt.base[0], bt.base[1], bt.base[2] + bt.top); R.bot = { h: p0[1] - p1[1], x: p0[0] }; }
  }
  const botUnit = s => 150;                                             // constant: the bot's world size never changes with the zoom (about 140 to 200 px at zooms 0.64 to 0.9)

  // ---------- words ----------
  const HEADS = o.headlines.slice(0, 16).concat([o.wipHeadline]), KICKS = o.kickers.slice(0, 16).concat([o.wipKicker]);
  const CAPS = HEADS.slice(); CAPS[16] = o.wipKicker;
  const LABELS = HEADS.map(hh => [hh]);
  const TITLE_LEAD = 4.0;
  const OVK = k => !o._wipOnly || k === 16;                           // LIB.wip: only the closing item's words

  // ---------- plates: a dark fill, a coloured left border, a leader ending in a ring dot; sizes from the measured text, positions from a layout search at each hold ----------
  const F_NAME = { size: 24, weight: 500, fam: DISP, ls: -0.3 }, F_TITLE = { size: 20, weight: 500, fam: DISP, ls: -0.2 }, F_FACT = { size: 16, weight: 500, fam: SANS }, F_MONO = { size: 16, weight: 500, fam: CODE };
  const runsOf = str => str.split('`').map((x, i) => ({ s: x, m: i % 2 === 1 })).filter(r => r.s !== '');
  const runsW = (str, o) => runsOf(str).reduce((w, r) => w + tw(r.s, r.m ? Object.assign({}, F_MONO, { size: o.size }) : o), 0);
  const TONE = { deny: RED, hold: AMBER, ok: OKC };
  const PAD = { l: 18, r: 14, t: 11, b: 12 };
  // a plate's size and its rows: { k, name, term, facts, sub, cap, tone, hue, text }
  function plateRows(p) {
    const small = p.k === 'tag' || p.k === 'chip', top = small ? 7 : PAD.t, bot = small ? 8 : PAD.b, rows = []; let w = 0, h = top;
    const add = (txt, o, gap = 0, mark = 0) => { h += gap; rows.push({ txt, o, y: h + o.size * 0.86, mark }); w = Math.max(w, runsW(txt, o) + mark); h += o.size * 1.22; };
    if (p.k === 'product') { add(p.name, F_NAME); add(p.term, F_FACT, 1); (p.facts || []).forEach((f, i) => add(f, F_FACT, i ? 2 : 7)); }
    else if (p.k === 'floor') { add(p.name, F_TITLE); add(p.sub, F_FACT, 1); }
    else if (p.k === 'verdict') { add(p.name, F_TITLE, 0, 30); if (p.cap) add(p.cap, F_FACT, 1); }
    else if (p.k === 'threat' || p.k === 'note') { add(p.name, F_TITLE); p.lines.forEach((f, i) => add(f, F_FACT, i ? 2 : 5)); }
    else if (p.k === 'chip') add(p.name, { size: 18, weight: 500, fam: DISP, ls: -0.2 });
    else if (p.k === 'tag') add(p.text, p.mono ? F_MONO : F_FACT, 0, p.tone || p.ring ? 24 : 0);
    return { w: Math.ceil(w + PAD.l + PAD.r), h: Math.ceil(h + bot), rows };
  }
  const SZ = new Map(); const sizeOf = p => { let s = SZ.get(p); if (!s) { s = plateRows(p); SZ.set(p, s); } return s; };
  function drawMark(kind, x, y, r, a) {          // a verdict mark in a ring: a cross (refused, denied), a pause (parked), a check (approved); shape and colour both carry it
    const col = TONE[kind === 'cross' ? 'deny' : kind === 'pause' ? 'hold' : 'ok'];
    ga(a); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.lineCap = 'round'; c.lineWidth = 2.4; c.beginPath();
    if (kind === 'cross') { c.moveTo(x - r * 0.45, y - r * 0.45); c.lineTo(x + r * 0.45, y + r * 0.45); c.moveTo(x + r * 0.45, y - r * 0.45); c.lineTo(x - r * 0.45, y + r * 0.45); }
    else if (kind === 'pause') { c.moveTo(x - r * 0.28, y - r * 0.42); c.lineTo(x - r * 0.28, y + r * 0.42); c.moveTo(x + r * 0.28, y - r * 0.42); c.lineTo(x + r * 0.28, y + r * 0.42); }
    else { c.moveTo(x - r * 0.45, y + r * 0.02); c.lineTo(x - r * 0.1, y + r * 0.38); c.lineTo(x + r * 0.48, y - r * 0.36); }
    c.stroke(); c.lineCap = 'butt';
  }
  function drawWarn(x, y, s, a) {                // the threat tag: a red tag with a warning triangle (shape: triangle with a bar and a dot)
    ga(a); c.fillStyle = INK; rrect(x - s * 0.8, y - s * 0.72, s * 1.6, s * 1.44, 6); c.fill(); c.strokeStyle = RED; c.lineWidth = 2; rrect(x - s * 0.8, y - s * 0.72, s * 1.6, s * 1.44, 6); c.stroke();
    c.beginPath(); c.moveTo(x, y - s * 0.46); c.lineTo(x + s * 0.5, y + s * 0.36); c.lineTo(x - s * 0.5, y + s * 0.36); c.closePath(); c.lineJoin = 'round'; c.stroke();
    c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - s * 0.12); c.lineTo(x, y + s * 0.12); c.stroke(); c.beginPath(); c.arc(x, y + s * 0.26, 1.3, 0, TAU); c.fillStyle = RED; c.fill(); c.lineCap = 'butt';
  }
  function plateDraw(p, x, y, a, hueOv) {
    if (a <= 0.003) return; const sz = sizeOf(p), w = sz.w, h = sz.h, hue = hueOv || p.hue || (p.tone ? TONE[p.tone] : COL.edge);
    ga(a * 0.96); c.fillStyle = INK; rrect(x, y, w, h, 9); c.fill(); ga(a * 0.55); c.strokeStyle = rgba(NEU('#B2B7B2'), 0.5); c.lineWidth = 1; rrect(x + 0.5, y + 0.5, w - 1, h - 1, 9); c.stroke();
    ga(a); c.fillStyle = p.tone ? TONE[p.tone] : hue; c.beginPath(); c.roundRect(x + 1, y + 9, 4, h - 18, 2); c.fill();
    for (const r of sz.rows) {
      let xx = x + PAD.l + (r.mark || 0); const ty = y + r.y;
      if (r.mark && p.k === 'verdict') drawMark(p.tone === 'deny' ? 'cross' : p.tone === 'hold' ? 'pause' : 'check', x + PAD.l + 10, ty - r.o.size * 0.34, 10, a);
      if (r.mark && p.k === 'tag' && p.ring) drawRing(x + PAD.l + 8, ty - r.o.size * 0.34, 8, a);
      if (r.mark && p.k === 'tag' && p.tone) drawMark(p.tone === 'deny' ? 'cross' : p.tone === 'hold' ? 'pause' : 'check', x + PAD.l + 8, ty - r.o.size * 0.34, 8, a);
      for (const ru of runsOf(r.txt)) { const o = ru.m ? Object.assign({}, F_MONO, { size: r.o.size }) : r.o; xx += line(ru.s, xx, ty, Object.assign({}, o, { color: r === sz.rows[0] && (p.k === 'product' || p.k === 'floor' || p.k === 'verdict' || p.k === 'threat' || p.k === 'note' || p.k === 'chip') ? '#FFFFFF' : (ru.m ? OKC : COL.soft), alpha: a })); }
    }
    ga(1);
  }
  // geometry for the layout search
  const polyOfBox = b => { const pts = mcBoxPts(b).map(q => mcP(q[0], q[1], q[2])); return hull(pts.map(q => [q[0], q[1]])); };
  function inPoly(pt, poly) { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins; }
  const rectGapPt = (px, py, r) => Math.hypot(Math.max(r[0] - px, 0, px - r[2]), Math.max(r[1] - py, 0, py - r[3]));
  function polyRectGap(poly, r) {                                      // the smallest distance between a polygon and a rect (0 when they overlap)
    for (const pt of [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]) if (inPoly(pt, poly)) return 0;
    let g = 1e9; const n = poly.length;
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(len / 14)); for (let k = 0; k <= m; k++) g = Math.min(g, rectGapPt(lp(a[0], b[0], k / m), lp(a[1], b[1], k / m), r)); }
    if (g > 0) { const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2; if (inPoly([cx, cy], poly)) return 0; }
    return g;
  }
  function segHitsPoly(p, q, poly) {                                   // does the segment p-q cross the polygon's outline or lie inside it
    if (inPoly(p, poly) || inPoly(q, poly)) return true; const n = poly.length;
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], d1 = (q[0] - p[0]) * (a[1] - p[1]) - (q[1] - p[1]) * (a[0] - p[0]), d2 = (q[0] - p[0]) * (b[1] - p[1]) - (q[1] - p[1]) * (b[0] - p[0]), d3 = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), d4 = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); if (d1 * d2 < 0 && d3 * d4 < 0) return true; }
    return false;
  }
  const attachPt = (p, r) => { const dx = Math.max(r[0] - p[0], 0, p[0] - r[2]), dy = Math.max(r[1] - p[1], 0, p[1] - r[3]);
    return dx >= dy ? [Math.abs(p[0] - r[0]) < Math.abs(p[0] - r[2]) ? r[0] : r[2], cl(p[1], r[1] + 14, r[3] - 14)] : [cl(p[0], r[0] + 12, r[2] - 12), p[1] < r[1] ? r[1] : r[3]]; };
  const CHROME = [[0, 0, 234, 88], [0, 788, 580, 900], [1506, 0, 1600, 900], [1206, 36, 1554, 199], [1400, 796, 1600, 900]];      // the deck's chrome zones inflated by 24 px

  // ---------- the words on screen at each hold: the headline, at most three plates (a control, a verdict, a floor), short object labels ----------
  const P3 = (f, x, y, dz = 0) => [x, y, FL_OF(f).z + dz];
  const bayAt = id => { const b = BAY[id]; return [b.bx, b.by, FL_OF(b.f).z + 30]; };
  const PRODUCT = (name, term, facts, hue, at, o = {}) => Object.assign({ k: 'product', name, term, facts, hue, at }, o);
  const VERDICT = (tone, name, cap, at, o = {}) => Object.assign({ k: 'verdict', tone, name, cap, at }, o);
  const TAGP = (text, at, o = {}) => Object.assign({ k: 'tag', text, at }, o);
  const NOTE = (name, lines, hue, at, o = {}) => Object.assign({ k: 'note', name, lines, hue, at }, o);
  const PL = {
    fplan: [{ k: 'floor', name: FW.cog[0], sub: FW.cog[1], hue: HUE.cog, at: P3('cog', 300, 860) }, { k: 'floor', name: FW.int[0], sub: FW.int[1], hue: HUE.int, at: P3('int', 300, 1840) },
      { k: 'floor', name: FW.run[0], sub: FW.run[1], hue: HUE.run, at: P3('run', 300, 2820) }, { k: 'floor', name: FW.soc[0], sub: FW.soc[1], hue: HUE.soc, at: P3('soc', 3300, 2800) }],
    fthrt: [{ k: 'threat', name: FW.cog[0], lines: o.threats[0], hue: HUE.cog, at: [P3('cog', 2250, 640, 40), P3('cog', 1500, 560, 40), P3('cog', 800, 700, 40)], warn: true },
      { k: 'threat', name: FW.int[0], lines: o.threats[1], hue: HUE.int, at: [P3('int', 1700, 1560, 40), P3('int', 2250, 1500, 40), P3('int', 900, 1750, 40)], warn: true },
      { k: 'threat', name: FW.run[0], lines: o.threats[2], hue: HUE.run, at: [P3('run', 1300, 2560, 40), P3('run', 2250, 2600, 40), P3('run', 700, 2600, 40)], warn: true }],
    fdock: [NOTE('From marketplaces and registries', ['MCP servers · plugins · skills', 'Extensions · packages · models'], HUE.int, P3('int', X.shelf, Y0.int - 142, 215))],
    fscan: [PRODUCT('Package scanner', 'Agentic supply chain security', ['Scan before install', 'Cooling-off for new releases', 'Malicious items removed everywhere'], HUE.int, [P3('int', X.scan, Y0.int - 190, 335), P3('int', X.scan + 52, Y0.int, 350), P3('int', X.scan, Y0.int + 190, 335)]),
      VERDICT('deny', 'Refused', '`reqeusts` looks like `requests`', bayAt('bRef')), VERDICT('hold', 'Parked', 'new release, cooling off', bayAt('bPark'))],
    freg: [PRODUCT('AI posture', 'AI exposure and governance', ['Owner · permissions · AI bill of materials', 'Excess permissions trimmed', 'Shadow agents found and inventoried'], HUE.int, [P3('int', X.reg - 20, FLR.int.yb + 104, 230), P3('int', X.reg + 70, FLR.int.yb + 56, 210), P3('int', X.reg - 70, FLR.int.yb + 56, 250), P3('int', X.reg, FLR.int.yb + 56, 230)]),
      TAGP('Shadow agent', [BAY.bShadow.bx, BAY.bShadow.by, FLR.int.z + 130])],
    ftool: [PRODUCT('Tool-call guard', 'Tool and MCP call inspection', ['Tool definitions, inputs and outputs', 'Same checks inside coding agents'], HUE.int, P3('int', X.tool - 42, Y0.int - 112, 82)),
      VERDICT('deny', 'Refused', 'poisoned tool output', bayAt('bTool'))],
    fgate: [PRODUCT('AI gateway', 'Model and tool access control', ['Approved models and tools', 'Scoped credentials · budgets · rate limits', 'Usage by team'], HUE.cog, P3('cog', X.sel, 46, 165)),
      TAGP('Approved', [P3('cog', X.sel - 90, Y0.cog - 126, 80), P3('cog', X.sel, Y0.cog - 126, 80), P3('cog', X.sel - 90, Y0.cog - 126, 118)], { tone: 'ok' }), TAGP('Not approved', [P3('cog', X.sel + 90, Y0.cog - 126, 80), P3('cog', X.sel + 90, Y0.cog - 126, 118)], { tone: 'deny' })],
    fprmt: [PRODUCT('AI guardrails', 'AI runtime security', ['Prompt injection and jailbreaks', 'Malicious links'], HUE.cog, P3('cog', X.prm + 52, Y0.cog, 350)), VERDICT('deny', 'Refused', 'hidden instruction in a page', bayAt('bPrm'))],
    fresp: [PRODUCT('AI guardrails', 'AI runtime security', ['Sensitive data masked', 'Off-topic and ungrounded answers stopped'], HUE.cog, P3('cog', X.rsp + 52, Y0.cog, 350)), TAGP('•••• •••• •••• 1111', [P3('cog', X.rsp - 150, Y0.cog + 150, 110), P3('cog', X.rsp - 200, Y0.cog + 150, 126), P3('cog', X.rsp - 100, Y0.cog + 150, 126), P3('cog', X.rsp - 150, Y0.cog + 150, 142)], { mono: true })],
    fteam: [PRODUCT('AI red team', 'AI red teaming and model security', ['Attack simulations before launch', 'Model files scanned'], HUE.cog, P3('cog', X.room + 230, Y0.cog, 215)),
      TAGP('Red-team probes', P3('cog', 380, 640, 100), { tone: 'deny' })],
    fact: [PRODUCT('Agent guard', 'Agent runtime governance', ['Shell · files · MCP tools · web', 'Decided on the device', 'AI guardrails inside coding agents'], HUE.run, P3('run', X.act, FLR.run.yb + 45, 285))],
    fvault: [PRODUCT('Agent guard and XDR', 'Endpoint runtime security', ['Credentials and cloud metadata protected'], HUE.run, P3('run', X.vault, FLR.run.yb + 50, 150)), VERDICT('deny', 'Denied', '`~/.ssh` and `169.254.169.254`', bayAt('bCred'))],
    fappr: [VERDICT('hold', 'Parked', '`git push --force` waits', bayAt('bPush')), VERDICT('ok', 'Approved by a person', 'then it runs', P3('run', X.appr + 84, FLR.run.yb + 96, 120))],
    fegrs: [PRODUCT('Egress firewall', 'Network enforcement and traffic control', ['Unknown destinations refused', 'Approved destinations pass'], HUE.run, P3('run', X.fw, Y0.run - 40, 300)), VERDICT('deny', 'Refused', 'upload to an unknown host', bayAt('bEgr'))],
    fsoc: [PRODUCT('SOC platform', 'AI-powered SOC, one data lake', [], HUE.soc, [X.vw + 355, 1966, 250]), PRODUCT('SOAR and AI agents', 'Agentic response', [], HUE.soc, [X.ops, 2420, 150]),
      PRODUCT('Threat intel', 'Research and response', [], HUE.soc, [3560, 2090, 60]), TAGP('kill switch', [X.kill, 1990, 200])],
    fend: [],
  };
  // fend: one product chip per station
  PL.fwip = [{ k: 'tag', text: o.wipPlate, ring: true, hue: LANE, at: [4200, -60, 380] }];
  PL.fend = [['AI gateway · guardrails', 'cog', P3('cog', X.sel, 46, 200)], ['Package scanner', 'int', P3('int', X.scan + 52, Y0.int, 350)], ['AI posture', 'int', P3('int', X.reg, FLR.int.yb + 56, 230)], ['Tool-call guard', 'int', P3('int', X.tool - 42, Y0.int - 112, 82)],
    ['Agent guard', 'run', P3('run', X.act, FLR.run.yb + 45, 285)], ['XDR', 'run', P3('run', X.vault, FLR.run.yb + 50, 150)], ['Egress firewall', 'run', P3('run', X.fw, Y0.run - 40, 300)],
    ['SOC platform', 'soc', [X.vw + 355, 1966, 250]], ['SOAR and AI agents', 'soc', [X.ops, 2420, 150]], ['Threat intel', 'soc', [3560, 2090, 60]]].map(([name, f, at]) => ({ k: 'chip', name, hue: HUE[f], at }));
  PL.fthrt.forEach(p => { p.k = 'threat'; });
  const RELAY = new Set(); for (const id in (o.plates || {})) if (PL[id]) { PL[id] = o.plates[id]; RELAY.add(id); }
  if (o.threats !== DEF_THREATS) RELAY.add('fthrt'); if (o.floors) { RELAY.add('fplan'); RELAY.add('fthrt'); } if (o.wipPlate !== DEF_WIPPLATE) RELAY.add('fwip');
  // the object labels' words, for the deck's label list and the checks
  const plTexts = p => [p.name, p.term, p.sub, p.cap, p.text].concat(p.facts || [], p.lines || []).filter(Boolean).map(x => x.replace(/`/g, ''));
  IDS.forEach((id, i) => { LABELS[i] = [HEADS[i]].concat(...(PL[id] || []).map(plTexts)); });
  const LAY = /*@@LAYOUT@@*/{"fplan":[[-274,-160,0],[-283,-183,0],[-222,-207,0],[-379,-48,0]],"fthrt":[[152,-136,0],[144,-148,1],[-324,-121,0]],"fdock":[[156,-117,0]],"fscan":[[-553,-1,2],[122,73,0],[72,119,0]],"freg":[[141,-173,1],[-318,6,0]],"ftool":[[74,-242,0],[-253,-196,0]],"fgate":[[60,212,0],[-84,156,2],[-139,152,0]],"fprmt":[[329,-205,0],[238,72,0]],"fresp":[[543,-170,0],[-169,177,0]],"fteam":[[339,-302,0],[-326,35,0]],"fact":[[-87,373,0]],"fvault":[[-150,292,0],[-330,-202,0]],"fappr":[[-229,-220,0],[-511,315,0]],"fegrs":[[228,-139,0],[120,80,0]],"fsoc":[[139,-117,0],[-325,144,0],[0,149,0],[102,-131,0]],"fend":[[-241,-182,0],[-378,-128,0],[151,-20,0],[151,-16,0],[-255,-112,0],[-199,61,0],[143,-73,0],[134,-91,0],[-352,37,0],[104,28,0]]}/*@@END@@*/;                            // baked by qa/layout.py: { hold id: [[dx, dy] of each plate's top-left from its anchor's screen point] }; pinned by hand beside their stations, keep them on a re-bake: fact, and fend's chips 3, 4 and 10
  const LAYC = {}; LAY.fwip = [[50, -110, 0]];
  const atsOf = p => (Array.isArray(p.at[0]) ? p.at : [p.at]);                    // a plate may offer several anchor points on its object; the layout picks one
  const anchorPx = at => { const q = mcP(at[0], at[1], at[2]); return [q[0], q[1]]; };
  const inBox3 = (at, b, m) => at[0] >= b[0] - m && at[0] <= b[3] + m && at[1] >= b[1] - m && at[1] <= b[4] + m && at[2] >= b[2] - m && at[2] <= b[5] + m;
  const headRect = k => { const w = tw(HEADS[k], { size: 46, weight: 500, fam: DISP, ls: -0.8 }); return [72, 62, 120 + w, 196]; };
  const rectsHit = (a, b, m) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  const segSeg = (p, q, a, b) => { const d1 = (q[0] - p[0]) * (a[1] - p[1]) - (q[1] - p[1]) * (a[0] - p[0]), d2 = (q[0] - p[0]) * (b[1] - p[1]) - (q[1] - p[1]) * (b[0] - p[0]), d3 = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), d4 = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); return d1 * d2 < 0 && d3 * d4 < 0; };
  const mkKeep = (key, box) => { const poly = polyOfBox(box); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; poly.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); return { key, poly, box, bb: [x0, y0, x1, y1] }; };
  // The layout of one hold: for every plate the anchor point and the place of its box, searched on a 14 px grid. Hard rules, in order: the box stays 31 px (then 24) clear of every object (hulls of the equipment, props, the current bays and
  // the bot), of the chrome zones, of the headline and of the other plates; its leader crosses no object other than the one it ends on (decided in 3D, not by the projection), no other plate, no other leader and not the headline.
  // Only when no place satisfies every rule are the rules relaxed (clearance 20, 8, 0; crossings priced), and the result says so (tier, strict).
  function computeLayout(k) {
    const id = IDS[k], plates = PL[id] || [], keepV = Object.assign({}, MCV);
    worldFrame(HT[k], { nodraw: true });
    const AN = CUR.AN, keeps = [];
    for (const key in AN) { const a = AN[key]; if (a && a.box) keeps.push(mkKeep(key, a.box)); }
    for (const b of BAYS) if (bayCur(b, HT[k]) > 0.5) { const Z = FL_OF(b.f).z; keeps.push(mkKeep('bay:' + b.id, [b.bx - 152, b.by - 152, Z, b.bx + 152, b.by + 152, Z + 52])); }
    const placed = [], head = headRect(k), res = [], order = plates.map((p, i) => i).sort((a, b) => sizeOf(plates[b]).w * sizeOf(plates[b]).h - sizeOf(plates[a]).w * sizeOf(plates[a]).h);
    const PASSES = [[31, true], [24, true], [31, false], [20, false], [8, false], [0, false]];
    for (const i of order) {
      const p = plates[i], sz = sizeOf(p), cands = atsOf(p).map(at => ({ at, A_: anchorPx(at), own: keeps.filter(q => inBox3(at, q.box, 10)).map(q => q.key) })); let best = null, bc = 1e18, tier = -1, strict = false;
      for (const [gap, str] of PASSES) {
        for (let ai = 0; ai < cands.length; ai++) {
          const { A_, own } = cands[ai];
          for (let by = 70; by <= 900 - sz.h - 20; by += 14) for (let bx = 24; bx <= 1600 - sz.w - 24; bx += 14) {
            const r = [bx, by, bx + sz.w, by + sz.h]; let bad = false;
            for (const z of CHROME) if (rectsHit(r, z, 0)) { bad = true; break; } if (bad) continue;
            if (rectsHit(r, head, 6)) continue;
            for (const q of placed) if (rectsHit(r, q.box, 24)) { bad = true; break; } if (bad) continue;
            for (const q of keeps) { if (!(r[0] - gap < q.bb[2] && r[2] + gap > q.bb[0] && r[1] - gap < q.bb[3] && r[3] + gap > q.bb[1])) continue; if (polyRectGap(q.poly, r) < gap) { bad = true; break; } } if (bad) continue;
            const near = attachPt(A_, r), d = Math.hypot(near[0] - A_[0], near[1] - A_[1]); if (d < 30) continue;
            let cost = Math.abs(d - (p.pref || 150)) + (by - 70) * 0.02 + ai * 6, cross = 0;
            const ck = []; for (const q of keeps) if (!own.includes(q.key) && !q.key.startsWith('bay:') && !q.key.endsWith('wall') && segHitsPoly(A_, near, q.poly)) { cross++; ck.push(q.key); }
            for (const q of placed) { if (segHitsRect(A_, near, q.box)) { cross++; ck.push('plate'); } if (segSeg(A_, near, q.a, q.near)) { cross++; ck.push('leader'); } }
            if (segHitsRect(A_, near, head)) { cross++; ck.push('headline'); }
            if (cross && str) continue;
            cost += cross * 4000;
            if (cost < bc) { bc = cost; best = { box: r, near, ai, A_, ck }; }
          }
        }
        if (best) { tier = gap; strict = str; break; }
      }
      if (!best) best = { box: [24, 70, 24 + sz.w, 70 + sz.h], near: [24, 70], ai: 0, A_: cands[0].A_ };
      placed.push({ box: best.box, a: best.A_, near: best.near }); res[i] = { off: [Math.round(best.box[0] - best.A_[0]), Math.round(best.box[1] - best.A_[1])], ai: best.ai, tier, strict, cost: Math.round(bc), ck: best.ck || [] };
    }
    mcSetView(keepV); return res;
  }
  const segHitsRect = (p, q, r) => { let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1]; for (const [pp, qq] of [[-dx, p[0] - r[0]], [dx, r[2] - p[0]], [-dy, p[1] - r[1]], [dy, r[3] - p[1]]]) { if (pp === 0) { if (qq < 0) return false; } else { const t = qq / pp; if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } } return true; };
  const layoutOf = k => { const id = IDS[k]; if (!RELAY.has(id) && LAY[id] && LAY[id].length === (PL[id] || []).length) return LAY[id].map(o => ({ off: [o[0], o[1]], ai: o[2] || 0 })); return (LAYC[id] = LAYC[id] || computeLayout(k)); };
  // the QA's handle: every hold's computed layout (to bake into LAY)
  // the camera of each close hold, searched: the whole focus (the gate, the bot, the bays in use) inside the frame, and nothing but floor or wall behind the headline (every equipment hull 20 px clear of its box); the largest zoom wins
  function searchViews() {
    const keep = Object.assign({}, MCV), out = []; const kv = v => ({ yaw: v.yaw * DEGR, pitch: v.pitch * DEGR, tx: v.tx, ty: v.ty, tz: v.tz, s: v.s }), rg = (a, b, st) => { const o = []; for (let x = a; x <= b + 1e-9; x += st) o.push(x); return o; };
    for (let k = 0; k < N; k++) {
      if (!FOCUS[k]) { out.push(VIEWS0[k]); continue; }
      worldFrame(HT[k], { nodraw: true, view: kv(VIEWS0[k]) });
      const boxes = []; for (const key in CUR.AN) { const a = CUR.AN[key]; if (a && a.box && !key.endsWith('wall')) boxes.push(Object.assign(a.box.slice(), { key })); }
      const pts = ptsOf(FOCUS[k]), hd = headRect(k), head = [hd[0] - 4, hd[1] + 8, hd[2] + 4, hd[3] - 6]; let best = null, bs = -1e18;
      for (const dy of [-8, -6, -4, -2, 0, 2, 4, 6, 8]) for (const dp of [-2, -1, 0, 1, 2]) for (const cx of rg(560, 1400, 56)) for (const cy of rg(440, 720, 40)) {
        const yaw = Math.max(34, Math.min(46, YP[k][0] + dy)), pitch = YP[k][1] + dp;
        for (const sz of (k === 14 ? [0.9, 0.8, 0.7, 0.6, 0.5] : [0.9, 0.84, 0.78, 0.72, 0.66, 0.64])) {
          const fsc = 1, v = fitView(yaw, pitch, pts, 1e9, 1e9, cx, cy, sz); mcSetView(kv(v));
          const r = mcRectOf(pts, kv(v), 1); let viol = 0; const vk = []; for (const b of boxes) if (polyRectGap(polyOfBox(b), head) < 1) { viol++; vk.push(b.key); }
          const inside = r.x >= 50 && r.y >= 190 && r.x + r.w <= 1490 && r.y + r.h <= 810 ? 0 : 1, sc = -viol * 10000 - inside * 100000 + v.s * 1000;
          if (sc > bs) { bs = sc; best = { yaw: v.yaw, pitch: v.pitch, tx: Math.round(v.tx), ty: Math.round(v.ty), tz: v.tz, s: Math.round(v.s * 1000) / 1000, viol, vk, inside: !inside }; }
        }
      }
      out.push(best);
    }
    mcSetView(keep); return out;
  }
  const computeAll = () => { const o = {}; IDS.forEach((id, k) => { o[id] = computeLayout(k); }); return o; };

  // ---------- the overlay: headline, then every hold's plates with their leaders (a plate fades in, never clips) ----------
  function leaderDraw(ax, ay, bx, by, kk, a) {
    if (a <= 0.003 || kk <= 0.003) return; const ex = lp(ax, bx, kk), ey = lp(ay, by, kk);
    ga(a * 0.9); c.strokeStyle = NEU('#D0D6D1'); c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ex, ey); c.stroke(); c.lineCap = 'butt';
    ga(a); c.fillStyle = INK; c.beginPath(); c.arc(ax, ay, 5.5, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ax, ay, 2, 0, TAU); c.fill(); ga(1);
  }
  function headlines(u) {
    // a soft navy scrim under the headline while one is up (sized to its words): the floor behind it is ghosted, never crossed by text
    { let sa = 0, sw = 0; IDS.forEach((id, i) => { if (!OVK(i)) return; const v = pr(u, HT[i] - TITLE_LEAD, HT[i] - TITLE_LEAD + 0.7) * (1 - pr(u, HT[i] + 0.1, HT[i] + 0.5)); if (v > sa) { sa = v; sw = tw(HEADS[i], { size: 46, weight: 500, fam: DISP, ls: -0.8 }); } });
      if (sa > 0.01) { c.save(); c.translate(96 + sw / 2, 136); c.scale(1, 0.3); const rr = sw / 2 + 170, g = c.createRadialGradient(0, 0, 40, 0, 0, rr); g.addColorStop(0, rgba(COL.bg, 0.86)); g.addColorStop(0.7, rgba(COL.bg, 0.5)); g.addColorStop(1, rgba(COL.bg, 0)); ga(sa); c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); } }
    IDS.forEach((id, i) => {
      if (!OVK(i)) return; const t0 = HT[i] - TITLE_LEAD, t1 = HT[i] + 0.1; title(KICKS[i], HEADS[i], u, t0, t1, { y: 158 });
      const R = REC(); if (R && u > t0 + 1.4 && u < t1) R.plates.push({ kind: 'title', name: HEADS[i], rect: [96, 88, 96 + tw(HEADS[i], { size: 46, weight: 500, fam: DISP, ls: -0.8 }), 168], px: 46, item: id });
    });
  }
  function platesOverlay(u) {
    const R = REC();
    for (let k = 0; k < N; k++) {
      const H_ = HT[k]; if (u < H_ - 3.6 || u > H_ + 0.7 || !OVK(k)) continue; const plates = PL[IDS[k]] || []; if (!plates.length) continue; const lay = layoutOf(k), items = [];
      plates.forEach((p, i) => {
        const t0 = S_(k) + 0.15 + Math.min(0.22, 2.0 / plates.length) * i, e = eo3(pr(u, t0 + 0.1, t0 + 0.6)), x = 1 - pr(u, H_ + 0.12, H_ + 0.5), a = e * x, kk = eo3(pr(u, t0, t0 + 0.45)) * x, at = atsOf(p)[lay[i].ai || 0], A_ = anchorPx(at), sz = sizeOf(p), o = lay[i].off;
        items.push({ p, a, kk, A_, at, sz, bx: A_[0] + o[0], by: A_[1] + o[1] + (1 - e) * 10, i });
      });
      for (const it of items) { if (it.a <= 0.003 && it.kk <= 0.003) continue; const r = [it.bx, it.by, it.bx + it.sz.w, it.by + it.sz.h], n = attachPt(it.A_, r); leaderDraw(it.A_[0], it.A_[1], n[0], n[1], it.kk, Math.max(it.a, it.kk * 0.9)); }
      for (const it of items) {
        if (it.p.warn) drawWarn(it.A_[0], it.A_[1], 15, it.a);
        plateDraw(it.p, it.bx, it.by, it.a);
        if (R && it.a > 0.9 && u >= H_ - 0.9) { const r = [it.bx, it.by, it.bx + it.sz.w, it.by + it.sz.h], n = attachPt(it.A_, r), small = it.p.k === 'tag' || it.p.k === 'chip';
          R.plates.push({ kind: small ? 'tchip' : 'callout', name: it.p.name || it.p.text, rect: r, px: Math.min(...it.sz.rows.map(q => q.o.size)), lines: it.sz.rows.length, maxc: Math.max(...it.sz.rows.map(q => q.txt.replace(/`/g, '').length)), item: IDS[k], pk: it.p.k });
          R.leaders.push({ name: it.p.name || it.p.text, a: [it.A_[0], it.A_[1]], b: n, at: it.at }); }
      }
    }
  }
  const overlay = u => { headlines(u); platesOverlay(u); };

  // ---------- props: the things the gates act on (cards, tokens, the inventory card, probes, the case) ----------
  const kmix = K.mix, PR = id => evtTrack(from(IDS.indexOf(id)), 0, 1.0, 0.5, mcE);
  const PRES = { fdock: PR('fdock'), fscan: PR('fscan'), freg: PR('freg'), ftool: PR('ftool'), fgate: PR('fgate'), fprmt: PR('fprmt'), fresp: PR('fresp'), fteam: PR('fteam'), fact: PR('fact'), fvault: PR('fvault'), fappr: PR('fappr'), fegrs: PR('fegrs'), fsoc: PR('fsoc') };
  // a standing card, facing the camera side (+y): a post, a light face, an accent bar and rows of marks. rows: [[x offset 0..1, width 0..1, tone]], tone: 'bar' | 'deny' | 'ok' | 'data'
  function standCard(cx, cy, Z, w, h, rows, o = {}) {
    const a = o.a === undefined ? 1 : o.a, z0 = Z + 34, fy = cy + 8, TC = { bar: NEU('#4E544F'), deny: RED, ok: OKC, data: MCC.data, hold: AMBER, dark: NEU('#1C221C') };
    mcBox(cx - 5, cy + 1, Z, cx + 5, cy + 7, z0, 'steel2', { a }); mcBox(cx - w / 2, cy, z0, cx + w / 2, fy, z0 + h, o.mat || 'card', { a });
    mcPlate('y', fy + 0.4, cx - w / 2 + (w - 16) / 2 + 8, z0 + h - 11, w - 16, 7, 'data', { col: TC[o.acc || 'data'], lift: 0.5, a });
    rows.forEach(([x0, wd, tone], i) => { const rx = cx - w / 2 + 8 + (w - 16) * (x0 + wd / 2), rz = z0 + h - 30 - i * 17; mcPlate('y', fy + 0.6, rx, rz, (w - 16) * wd, 8, 'iron', { col: TC[tone === 'strike' ? 'bar' : tone] || TC.bar, lift: 0.6, a });
      if (tone === 'strike') mcPlate('y', fy + 0.9, rx, rz, (w - 16) * wd * 1.12, 3, 'deny', { col: RED, lift: 0.9, a }); });
    if (o.cross) { const x0 = cx - w * 0.28, x1 = cx + w * 0.28, zb = z0 + h * 0.18, zt = z0 + h * 0.62; mcLimb([x0, fy + 1.4, zb], [x1, fy + 1.4, zt], 3.2, 'deny', { col: RED, a }); mcLimb([x0, fy + 1.4, zt], [x1, fy + 1.4, zb], 3.2, 'deny', { col: RED, a }); }
    return { top: [cx, fy, z0 + h], box: [cx - w / 2, cy, Z, cx + w / 2, fy + 2, z0 + h + 4] };
  }
  function lcard(x, y, z, key, o = {}) {                               // a lane card: a flat card with a coloured edge, bigger than the kit's chip
    const a = o.a === undefined ? 1 : o.a, col = K.MC_MAT[key][0];
    mcBox(x - 33, y - 22, z, x + 33, y + 22, z + 7, key, { col, a }); mcPlate('z', z + 7, x - 6, y, 40, 8, 'white', { col: NEU('#0C0E0C'), lift: 0.5, a }); mcPlate('z', z + 7, x + 18, y + 10, 16, 8, 'white', { col: NEU('#0C0E0C'), lift: 0.5, a });
  }
  const CARDS = (() => { const o = []; for (let i = 0; i < 6; i++) { const x0 = 270 + 80 * i, bay = i === 4 ? BAY.bRef : i === 5 ? BAY.bPark : null; o.push({ i, x0, key: i === 4 ? 'deny' : i === 5 ? 'hold' : 'data', bay, path: bay ? mcPath([[x0, Y0.int], [bay.bx, Y0.int], [bay.bx, bay.by]], 30) : null }); } return o; })();
  function props(t, G, AN, bp) {
    const Zi = FLR.int.z, Zc = FLR.cog.z, Zr = FLR.run.z, v = CUR.v, ex = id => 1 - mcE(prog01(t, HT[IDS.indexOf(id)] + 0.4, 1.0));
    // the components arriving through the dock, then sorted at the scanner
    { const p2 = mcE(PRES.fdock(t)), p3 = mcE(PRES.fscan(t)); if (p2 > 0.01 && p3 < 0.98) AN.cards = { box: [236, Y0.int - 40, Zi, 740, Y0.int + 40, Zi + 40] }; if (p2 > 0.01) for (const cd of CARDS) {
      let pos, z = Zi + 16 + 46 * p3, key = cd.key;
      if (cd.bay) { const q = cd.path.at(p3 * cd.path.L); pos = [q.x, q.y]; z = Zi + 16; key = p3 > 0.3 ? cd.key : 'data'; }
      else { if (p3 >= 0.98) continue; pos = [lp(cd.x0, bp[0] - 4 + (cd.i - 1.5) * 10, p3), lp(Y0.int, bp[1] + 8, p3)]; }
      lcard(pos[0], pos[1], z, key, { a: p2 * (cd.bay ? 0.35 + 0.65 * bayCur(cd.bay, t) : 1 - clamp01((p3 - 0.7) / 0.28)) }); } }
    // the inventory card above the register, two permissions struck; the shadow agent in its side bay
    { const pf = mcE(PRES.freg(t)), p = pf * ex('freg'); if (p > 0.01) AN.inv = standCard(X.reg - 20, FLR.int.yb + 100, Zi + 150, 200, 112, [[0, 0.8, 'bar'], [0, 0.6, 'bar'], [0, 0.7, 'strike'], [0, 0.5, 'strike']], { a: p, acc: 'data' });
      if (pf * ex('freg') > 0.01) { const p = pf * ex('freg');
      mcBot(BAY.bShadow.bx, BAY.bShadow.by, Zi, { yaw: 40 * DEGR, u: botUnit(v.s) * 0.9, power: 0.32, state: 'idle', slip: null, a: p, fl: FLR.int.fl }); AN.shadow = { box: [BAY.bShadow.bx - 60, BAY.bShadow.by - 60, Zi, BAY.bShadow.bx + 60, BAY.bShadow.by + 60, Zi + 170] }; } }
    // the poisoned tool output, refused
    { const p = mcE(PRES.ftool(t)); if (p > 0.01) lcard(BAY.bTool.bx, BAY.bTool.by, Zi + 16, 'deny', { a: p * (0.35 + 0.65 * bayCur(BAY.bTool, t)) }); }
    // the gateway's model endpoints: two approved, one crossed
    { const p = mcE(PRES.fgate(t)) * ex('fgate'); if (p > 0.01) [[-90, 'ok', false], [0, 'ok', false], [90, 'deny', true]].forEach(([dx, tone, cr], i) => { AN['ep' + i] = standCard(X.sel + dx, Y0.cog - 130, Zc, 74, 74, [[0, 0.8, 'bar'], [0, 0.5, 'bar']], { a: p, acc: tone, cross: cr }); }); }
    // the retrieved page with its hidden line, struck; the refused page in its bay
    { const pp = mcE(PRES.fprmt(t)), p = pp * ex('fprmt'); if (p > 0.01) AN.page = standCard(1590, 470, Zc, 150, 104, [[0, 0.9, 'bar'], [0, 0.8, 'bar'], [0, 0.6, 'deny'], [0, 0.85, 'bar']], { a: p, acc: 'deny' }); if (pp > 0.01) lcard(BAY.bPrm.bx, BAY.bPrm.by, Zc + 16, 'deny', { a: pp * (0.35 + 0.65 * bayCur(BAY.bPrm, t)) }); }
    // the answer, its card number masked
    { const p = mcE(PRES.fresp(t)) * ex('fresp'); if (p > 0.01) AN.ans = standCard(X.rsp - 150, Y0.cog + 150, Zc, 150, 96, [[0, 0.9, 'bar'], [0, 0.7, 'bar'], [0.1, 0.8, 'dark']], { a: p, acc: 'ok' }); }
    // the red-team probes bouncing off the glass room, the model file under a scan
    { const p = mcE(PRES.fteam(t)) * ex('fteam'); if (p > 0.01) { AN.probes = { box: [200, 540, Zc + 60, 570, 690, Zc + 160] }; for (const [px, py, pz] of [[250, 600, 70], [380, 640, 100], [510, 600, 70]]) { lcard(px, py, Zc + pz, 'deny', { a: p }); mcLimb([px, py - 30, Zc + pz + 6], [px - 10, py - 90, Zc + pz + 36], 2.6, 'deny', { col: RED, a: p * 0.8 }); }
      mcLimb([X.room + 230, Y0.cog, Zc + 215], [X.room + 230, Y0.cog, Zc + 150], 3, 'data', { col: MCC.data, a: p * 0.7 }); } }
    // the actions queued at the action gate
    { const p = mcE(PRES.fact(t)) * ex('fact'); if (p > 0.01) AN.queue = { box: [120, Y0.run - 34, Zr, 420, Y0.run + 34, Zr + 30] }; if (p > 0.01) for (let i = 0; i < 4; i++) lcard(160 + 62 * i, Y0.run, Zr + 16, i === 1 ? 'ok' : 'data', { a: p }); }
    // the denied reads, the parked command, the refused upload and the approved one
    { const p = mcE(PRES.fvault(t)) * (0.35 + 0.65 * bayCur(BAY.bCred, t)); if (p > 0.01) { lcard(BAY.bCred.bx - 40, BAY.bCred.by - 10, Zr + 16, 'deny', { a: p }); lcard(BAY.bCred.bx + 44, BAY.bCred.by + 16, Zr + 16, 'deny', { a: p }); } }
    { const p = mcE(PRES.fappr(t)); if (p > 0.01) lcard(BAY.bPush.bx, BAY.bPush.by, Zr + 16, 'hold', { a: p * (0.35 + 0.65 * bayCur(BAY.bPush, t)) }); }
    { const p = mcE(PRES.fegrs(t)); if (p > 0.01) { lcard(BAY.bEgr.bx, BAY.bEgr.by, Zr + 16, 'deny', { a: p * (0.35 + 0.65 * bayCur(BAY.bEgr, t)) }); lcard(X.fw + 190, Y0.run, Zr + 16, 'ok', { a: p * 0.5 }); AN.okTok = { box: [X.fw + 150, Y0.run - 30, Zr, X.fw + 230, Y0.run + 30, Zr + 24] }; } }
    // the case
    { const p = mcE(PRES.fsoc(t)); if (p > 0.01) AN.caseCard = standCard(X.ops, 2250, 130, 170, 108, [[0, 0.8, 'bar'], [0, 0.6, 'bar'], [0, 0.7, 'hold']], { a: p, acc: 'data' }); }
  }
  // static solids: the ramps' pylons and the verdict risers (cached once; they do not change)
  function fixtures(t, G, AN) {
    const sc = G.z(FLR.int) / FLR.int.z, fe = mcEo(prog01(t, 2.9, 1.0)), ok = fe >= 0.999 && Math.abs(sc - 1) < 1e-9;
    const mk = () => {
      const post = (x, y, zt) => { if (zt > 8) mcBox(x - 8, y - 8, 0, x + 8, y + 8, zt - 4, 'data', { col: kmix(MCC.data, NEU('#111512'), 0.5) }); };
      [[2700, 1310, 390], [2700, 1100, 460], [2700, 890, 530], [2700, 680, 600], [2700, 470, 670], [2700, 330, 720], [-300, 780, 720], [-300, 1180, 600], [-300, 1580, 480], [-300, 1980, 360], [-300, 2290, 60]].forEach(([x, y, z]) => post(x, y, z));
      for (const f of [FLR.cog, FLR.int, FLR.run]) mcBox(XR + 12, f.y0 + 82, 0, XR + 28, f.y0 + 98, f.z, 'data', { col: kmix(MCC.data, NEU('#111512'), 0.4) });
      return null;
    };
    if (ok) mcCache('fixtures', mk); else if (fe > 0.015) { const f0 = MCS.list.length; mk(); mcSquash(f0, 0, fe); }
  }
  // ---------- the still window of a hold: [H - 3.0, H + 0.3]: nothing in the world moves, so the world is rendered once into an offscreen canvas at the device's own transform and copied 1:1 (exact: no pop at the window's edges, byte-identical holds) ----------
  const stillOf = t => { for (let k = 0; k < N; k++) if (t >= S_(k) && t <= HT[k] + 0.3) return k; return -1; };
  const hasDom = () => typeof document !== 'undefined' && typeof document.createElement === 'function' && c && c.canvas && typeof c.getTransform === 'function';
  const canCache = () => hasDom() && !REC() && !SK().nocache && !(typeof window !== 'undefined' && window.__rec);
  const STILLC = [];                                                   // at most 4 offscreen frames (the last holds' worlds), keyed by theme, hold and device transform
  // The whole frame is composed on a CPU canvas (willReadFrequently) at the device's own transform and copied 1:1 to the main canvas: a live frame and a cached copy are rasterised by the same code,
  // so they agree to the pixel (a main-canvas live frame against a CPU copy differed by antialiasing), and a canvas-to-canvas copy of a CPU canvas is cheap.
  const BUF = { cv: null };
  const cpuCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  function composeOn(cv, m, fn) {
    const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0; x.filter = 'none'; x.lineWidth = 1; x.lineCap = 'butt'; x.lineJoin = 'miter'; x.miterLimit = 10; x.setLineDash([]); x.lineDashOffset = 0; x.letterSpacing = '0px'; x.textAlign = 'start'; x.textBaseline = 'alphabetic'; x.imageSmoothingEnabled = true; x.clearRect(0, 0, cv.width, cv.height); x.setTransform(m);      // a CPU canvas keeps its state between frames: reset it, or the last plate's alpha makes the next frame's backdrop translucent and the film's own backdrop shows through
    const kc = c, kg = GA; c = x; GA = 1; try { fn(); } finally { c = kc; GA = kg; }
  }
  const blit = cv => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = cl(GA); c.globalCompositeOperation = 'source-over'; c.drawImage(cv, 0, 0); c.restore(); };
  // the world goes through the CPU canvas (cached in a still window, live otherwise); the words are drawn on the film's own canvas
  // over it every frame (the same path at a hold and around it, so no pop; and the text audits see them)
  function frameBuffered(u, sk) {
    const m = c.getTransform(), cw = c.canvas.width, ch = c.canvas.height;
    if (sk >= 0 && canCache()) {
      const key = [THEME_ID, sk, m.a, m.b, m.c, m.d, m.e, m.f, cw, ch].join(); let e = STILLC.find(x => x.key === key);
      if (!e) {
        let cv = null; if (STILLC.length >= 4) { const o_ = STILLC.shift(); if (o_.cv.width === cw && o_.cv.height === ch) cv = o_.cv; } if (!cv) cv = cpuCanvas(cw, ch);
        composeOn(cv, m, () => { c.fillStyle = MCC.ground; c.fillRect(0, 0, SW, SH); worldFrame(HT[sk]); }); e = { key, cv }; STILLC.push(e);
      }
      blit(e.cv);
    } else {
      if (!BUF.cv || BUF.cv.width !== cw || BUF.cv.height !== ch) BUF.cv = cpuCanvas(cw, ch);
      composeOn(BUF.cv, m, () => { c.fillStyle = MCC.ground; c.fillRect(0, 0, SW, SH); PT('world', () => worldFrame(Math.min(u, L))); }); blit(BUF.cv);
    }
    if (!SK().nocall) overlay(Math.min(u, L));
  }
  const draw = u => {
    u = Math.max(u, 0); const ur = Math.min(u, L);
    { const R = REC(); if (R) { R.objs = []; R.plates = []; R.leaders = []; R.bot = null; } }
    const sk = stillOf(ur);
    if (hasDom()) frameBuffered(ur, sk);
    else { c.fillStyle = MCC.ground; c.fillRect(0, 0, SW, SH); worldFrame(ur); if (!SK().nocall) overlay(ur); }
  };
  return { L, HT, IDS, HOLDS, W0, LABELS, PL, computeAll, searchViews, worldFrame, viewAt, draw };
})();
    return S_FACTORY;
  }

  libModule('factory', {
    name: 'The factory', category: 'platform', proves: 'An AI agent secured at every layer: each floor of control has its gates, and every verdict lands in one SOC',
    best: 'Securing AI agents, or any process story told as a building: pipelines, playbooks, agent guardrails, supply chains (17 holds; cut it into items with splitScene)',
    opts: { headlines: '16 headlines (fplan … fend)', kickers: '16 kickers', floors: '{ cog, int, run, soc: [name, sub] }', threats: '3 floors x 3 threats',
            plates: '{ holdId: [plates] } to replace a hold\'s plates', wip: 'end with the work-in-progress segment (default true)',
            wipHeadline: 'the closing headline', wipKicker: 'the closing kicker', wipPlate: 'the closing plate' },
  }, (opts) => {
    const o = Object.assign({ id: 'factory', wip: true }, DEF, opts);
    const F = buildFactory(o), N = o.wip ? 17 : 16, L = o.wip ? F.L : F.HT[15], marks = F.HT.slice(0, N);
    const raw = { id: o.id, L, marks, IDS: F.IDS.slice(0, N), CUTS: marks.slice(0, -1), HT: F.HT.slice(0, N), LABELS: F.LABELS.slice(0, N),
      draw: u => F.draw(Math.min(u, L)) };
    return libScene(raw, o, 1.6);
  });

  libModule('wip', {
    name: 'Work in progress', category: 'closer', proves: 'The story goes on: the platform is still being built',
    best: 'The end of a deck that is part of a longer series, without implying the story is complete',
    opts: { wipHeadline: 'the headline', wipKicker: 'the kicker', wipPlate: 'the one plate (default "In progress")' },
  }, (opts) => {
    const o = Object.assign({ id: 'wip' }, DEF, opts, { _wipOnly: true });
    const F = buildFactory(o), L = F.HT[16] - F.W0;
    const raw = { id: o.id, L, marks: [L], draw: u => F.draw(F.W0 + Math.min(u, L)) };
    return libScene(raw, o, 1.0);
  });
})();
