/* ===== 05_map: the estate map, a shared kit (the Atlas recipe, references/reference-decks.md) =====
   One node map of the company's sites on the floor (y = 0; seen from above with yaw 0, x runs right and z up the screen),
   flown by a camera that tilts and turns in flight and squares up face-on at every hold. Every scene that shows the map
   draws it with MAP.draw and a state object, so a seam between two map scenes is the same function with the same state
   (pitfall 1). Nothing here keeps state between frames: the layout is computed once when the film is built, and every
   painter is a pure function of the camera, the state and the clock it is given. Randomness is hashed (hs).
   Built for the incident-response reference deck (its treatment.md, section 4.1); the API is listed at the end of this file.
   Colours by meaning: the attack red (COL.orange) glows and pulses; a break (COL.red) is a cross or a gap; people (COL.amber)
   are avatars; what works (COL.green) carries a check; the brand (COL.teal) is light in Part 1 and the platform in Part 2. */
const MAP = (() => {
  // the three glyphs this map needs, in the house icon style (24-unit grid, one stroke weight, round caps); paths only, so
  // the top level stays DOM-free (iconPath builds the Path2D on first use). The screenshots use the same paths (shots/src/icons.js)
  Object.assign(ICON_D, {
    building: 'M4 21V4.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 .5.5V21 M14 9h5.5a.5.5 0 0 1 .5.5V21 M2.5 21h19 M7.5 8h3 M7.5 11.5h3 M7.5 15h3 M17 13h.01 M17 16.5h.01',
    snow: 'M12 2.8v18.4 M4 7.4l16 9.2 M4 16.6l16-9.2 M9.6 4.4L12 6.2l2.4-1.8 M9.6 19.6l2.4-1.8 2.4 1.8 M3.9 10.1l2.9.6.9-2.8 M20.1 13.9l-2.9-.6-.9 2.8 M3.9 13.9l2.9-.6.9 2.8 M20.1 10.1l-2.9.6-.9-2.8',
    anchor: 'M12 3.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z M12 7v13.8 M8.6 10.4h6.8 M4.6 13.2c0 4.3 3.3 7.6 7.4 7.6s7.4-3.3 7.4-7.6 M2.8 14.9l1.8-1.7 1.8 1.7 M17.4 14.9l1.8-1.7 1.8 1.7',
  });

  /* ---------- the camera ---------- */
  const F = 1700, FACE = Math.PI / 2 - 0.001, LS = 0.01;            // one focal length; face-on pitch; label px -> world units
  const K_OV = { t: [0, 0, 0], d: 17, p: FACE, y: 0, f: F };         // the overview: 16 x 9 units, 100 px per unit, HQ at (800, 450)
  const key = (x, z, d, ty = 0) => ({ t: [x, ty, z], d, p: FACE, y: 0, f: F });
  // a face-on key that frames a world box [x0, z0, x1, z1] inside a screen region [rx0, ry0, rx1, ry1] (default: under the headline)
  function frame(box, reg = [96, 236, 1504, 800], ty = 0) {
    const w = box[2] - box[0], h = box[3] - box[1], zm = Math.min((reg[2] - reg[0]) / w, (reg[3] - reg[1]) / h);
    const cx = (box[0] + box[2]) / 2, cz = (box[1] + box[3]) / 2, rx = (reg[0] + reg[2]) / 2, ry = (reg[1] + reg[3]) / 2;
    const d = F / zm - (ty ? 0 : 0);
    return key(cx - (rx - 800) / zm, cz + (ry - 450) / zm, d, ty);
  }
  // the Atlas ease: a quintic in-out with a small lead, so a move starts at once and never overshoots
  const ease = x => { x = cl(x); const q = x < 0.5 ? 16 * x ** 5 : 1 - (2 - 2 * x) ** 5 / 2; return 0.85 * q + 0.15 * eo2(x); };
  // van Wijk-Nuij zoom and pan (rho 1.25) between face-on views {x, z, w} (w: the visible world width at the target's depth)
  function zoomPan(A, B, rho = 1.25) {
    const r2 = rho * rho, dx = B.x - A.x, dz = B.z - A.z, D = Math.hypot(dx, dz);
    if (D < 1e-6) { const S = Math.log(B.w / A.w) / rho; return e => ({ x: A.x, z: A.z, w: A.w * Math.exp(rho * e * S) }); }
    const b = (w, k) => (B.w * B.w - A.w * A.w + k * r2 * r2 * D * D) / (2 * w * r2 * D), r = v => Math.log(Math.sqrt(v * v + 1) - v);
    const r0 = r(b(A.w, 1)), S = (r(b(B.w, -1)) - r0) / rho;
    return e => { const s = e * S, u = A.w / (r2 * D) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return { x: A.x + u * dx, z: A.z + u * dz, w: A.w * Math.cosh(r0) / Math.cosh(rho * s + r0) }; };
  }
  // a flight between two face-on keys at progress e (0..1, already eased): zoom and pan on one curve, the map tilting back by
  // up to T degrees and turning by up to Y degrees in flight (both exactly 0 at the ends, largest mid-flight), never rolling
  function fly(A, B, e, o = {}) {
    if (e <= 0) return A; if (e >= 1) return B;                    // the ends exactly (a seam lands on them)
    const T = (o.T === undefined ? 30 : o.T) * Math.PI / 180, Y = (o.Y === undefined ? 10 : o.Y) * Math.PI / 180;
    const zp = zoomPan({ x: A.t[0], z: A.t[2], w: 1600 * A.d / F }, { x: B.t[0], z: B.t[2], w: 1600 * B.d / F }, o.rho || 1.25)(e);
    const s = Math.sin(Math.PI * cl(e));
    return { t: [zp.x, lp(A.t[1], B.t[1], e), zp.z], d: F * zp.w / 1600, p: FACE - Math.min(55 * Math.PI / 180, T * Math.pow(s, 1.4)), y: Y * s * s, f: F };
  }
  // the key at scene time u for a flight from A (before t0) to B (after t1), on the Atlas ease
  const flight = (u, t0, t1, A, B, o) => (u <= t0 ? A : u >= t1 ? B : fly(A, B, ease(pr(u, t0, t1)), o));
  const cam = k => orbitCam(k);

  /* ---------- the layout (card centres and sizes in world units; screen positions at K_OV: 800 + 100 x, 450 - 100 z) ---------- */
  const N = {
    hq:      { name: 'Headquarters', icon: 'building', x: 0, z: 0, w: 2.4, h: 1.5 },          // its four floor bars need no 'four floors'
    sec:     { name: 'Security operations', detail: '2 on the night shift', icon: 'shield', x: 3.7, z: 2.05, w: 2.1, h: 1.15 },
    portal:  { name: 'Booking portal', icon: 'intel', x: 6.15, z: 2.05, w: 1.6, h: 1.0 },       // 0.6 units right of sec: its ring road reads as a road, not a stub
    cloud:   { name: 'Cloud tenant', icon: 'cloud', x: 5.4, z: 0.2, w: 1.6, h: 1.0 },
    north:   { name: 'Warehouse north', icon: 'cube', x: 4.2, z: -1.9, w: 1.8, h: 1.0 },
    cold:    { name: 'Cold store', icon: 'snow', x: 1.6, z: -2.7, w: 1.6, h: 1.0 },
    fleet:   { name: 'Fleet yard', icon: 'route', x: -1.6, z: -2.7, w: 1.6, h: 1.0 },
    port:    { name: 'Port terminal', icon: 'anchor', x: -4.2, z: -1.9, w: 1.7, h: 1.0 },
    south:   { name: 'Warehouse south', icon: 'cube', x: -5.1, z: 0, w: 1.8, h: 1.0 },
    support: { name: 'Customer service', icon: 'support', x: -3.7, z: 1.6, w: 1.8, h: 1.0 },
    office:  { name: 'Office apps', icon: 'email', x: 1.0, z: 1.75, w: 1.6, h: 1.0 },
  };
  const IDS = Object.keys(N), SITES = IDS.filter(id => id !== 'hq');
  const RING = ['office', 'sec', 'portal', 'cloud', 'north', 'cold', 'fleet', 'port', 'south', 'support'];
  const SPOKES = SITES.filter(id => id !== 'portal');                // the portal hangs off the ring road
  const ATTACKED = ['north', 'cold', 'cloud'];                        // where the stolen key signs in (02:36, 02:39, 02:41)
  IDS.forEach((id, i) => { N[id].id = id; N[id].i = i; });
  // a point on a card in its own label pixels (origin at its top-left corner, 100 px per world unit, y down the screen)
  const W3 = (id, lx = 0, ly = 0, y = 0) => { const n = N[id]; return [n.x - n.w / 2 + lx * LS, y, n.z + n.h / 2 - ly * LS]; };
  const C3 = id => [N[id].x, 0, N[id].z];
  // HQ's floor bars (floor 1 at the bottom, floor 4 at the top) on the right of the card, in label px; the thread leaves floor 4's right end
  const BAR = f => ({ x0: 160, x1: 226, y0: 50 + (3 - f) * 22, y1: 66 + (3 - f) * 22 });   // f = 0..3 (floor 1..4)
  const F4 = () => W3('hq', BAR(3).x1, (BAR(3).y0 + BAR(3).y1) / 2);
  const MARK = () => W3('hq', BAR(3).x0 + 12, (BAR(3).y0 + BAR(3).y1) / 2);           // the laptop marker on floor 4
  const DOT = [N.hq.x, 0, N.hq.z];                                                     // the protagonist's place: HQ's centre (800, 450 at K_OV)

  /* ---------- geometry, computed once ---------- */
  // a rounded rectangle on a horizontal plane (height y, world y is down), 6 segments per corner, clockwise on screen
  function rrect3(cx, cz, w, h, r, y = 0, k = 6) {
    const out = [], hx = w / 2, hz = h / 2; r = Math.max(0, Math.min(r, hx, hz));
    const C = [[hx - r, hz - r, 0], [hx - r, -(hz - r), -Math.PI / 2], [-(hx - r), -(hz - r), -Math.PI], [-(hx - r), hz - r, Math.PI / 2]];
    for (const [ox, oz, a0] of C) for (let i = 0; i <= k; i++) { const a = a0 + Math.PI / 2 - i / k * Math.PI / 2; out.push([cx + ox + r * Math.cos(a), y, cz + oz + r * Math.sin(a)]); }
    return out;
  }
  const inCard = (id, x, z, m) => { const n = N[id]; return Math.abs(x - n.x) < n.w / 2 + m && Math.abs(z - n.z) < n.h / 2 + m; };
  // a soft curve on the floor between two card centres, bowed by bend x the chord, clipped where it runs under either card
  function road(a, b, bend, n = 40) {
    const A = N[a], B = N[b], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, dx = B.x - A.x, dz = B.z - A.z;
    const out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t, cx = mx - dz * bend, cz = mz + dx * bend;
      const x = s * s * A.x + 2 * s * t * cx + t * t * B.x, z = s * s * A.z + 2 * s * t * cz + t * t * B.z;
      if (!inCard(a, x, z, 0.04) && !inCard(b, x, z, 0.04)) out.push([x, 0, z]); }
    return out;
  }
  // the ring road bows away from HQ; the spokes bow a little to one side or the other (hashed), so the estate looks grown, not drawn
  const RINGR = RING.map((a, i) => { const b = RING[(i + 1) % RING.length], A = N[a], B = N[b], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, dx = B.x - A.x, dz = B.z - A.z;
    const out = (-dz * mx + dx * mz) > 0 ? 1 : -1;                     // the side of the chord HQ is not on
    return { a, b, pts: road(a, b, 0.08 * out) }; });
  const SPOKER = {}; SPOKES.forEach((id, i) => { SPOKER[id] = road('hq', id, (hs(i, 7) < 0.5 ? -1 : 1) * 0.07); });
  // the beacon thread: from HQ's floor-4 bar up and to the right, off the map (the call-out to the attacker), as a spline
  const THREAD = (() => { const p0 = F4(); return catmull([[p0[0], 0, p0[2]], [2.1, 0, 1.2], [2.4, 0, 2.6], [3.0, 0, 4.2], [3.85, 0, 6.0], [4.55, 0, 7.8], [5.3, 0, 10.2], [6.4, 0, 13.5]], 10); })();
  const threadAtZ = z => { let L_ = 0, at = 0, bd = 1e9; THREAD.forEach((p, i) => { if (i) L_ += Math.hypot(p[0] - THREAD[i - 1][0], p[2] - THREAD[i - 1][2]); const d = Math.abs(p[2] - z); if (d < bd) { bd = d; at = L_; } });
    let T_ = 0; for (let i = 1; i < THREAD.length; i++) T_ += Math.hypot(THREAD[i][0] - THREAD[i - 1][0], THREAD[i][2] - THREAD[i - 1][2]); return at / T_; };   // a length fraction
  const CUTF = threadAtZ(6.85);                                       // the cut lands beside the host window card (07_cards.js)
  // motes: small brand-light points drifting along the roads (texture: the estate is alive at night)
  const ROADS = RINGR.map(r => r.pts).concat(SPOKES.map(id => SPOKER[id])).filter(p => p.length > 1);
  const MOTES = Array.from({ length: 160 }, (_, i) => ({ r: Math.floor(hs(i, 3) * ROADS.length), ph: hs(i, 5), sp: (0.025 + 0.035 * hs(i, 9)) * (hs(i, 11) < 0.5 ? 1 : -1), z: hs(i, 13) }));

  /* ---------- drawing helpers ---------- */
  const SAFE = [8, 8, SW - 8, SH - 8];
  // how far a screen box is inside the safe area and clear of the deck chrome (px); words fade out over the last 24 px
  function clearance(bb) {
    let m = Math.min(bb[0] - SAFE[0], bb[1] - SAFE[1], SAFE[2] - bb[2], SAFE[3] - bb[3]);
    if (bb[0] < CHROME.captionX1 + 60) m = Math.min(m, CHROME.captionY0 - 6 - bb[3]);   // the caption plate (bottom left)
    m = Math.min(m, CHROME.railX0 - 8 - bb[2]);                                         // the rail
    return m;
  }
  const bbox = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; };
  const hitBox = (a, b) => b && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  // how far a card steps back under the headline box and the keep-clear boxes: to 0.3, smoothly, as a fifth of it gets covered
  const coverOf = (bb, st) => { const ar = Math.max(1, (bb[2] - bb[0]) * (bb[3] - bb[1])); let k = 0;
    for (const b of [st.head].concat(st.keep || [])) if (b) { const ov = Math.max(0, Math.min(bb[2], b[2]) - Math.max(bb[0], b[0])) * Math.max(0, Math.min(bb[3], b[3]) - Math.max(bb[1], b[1])); k = Math.max(k, cl(ov / (0.2 * ar))); }
    return k; };
  // a ribbon on the floor whose width is a world width (narrowing with depth), never under minPx
  function floorRibbon(cm, pts, ww, minPx, col, a, o = {}) {
    if (a <= 0.003 || pts.length < 2) return;
    const P = [], Wd = [];
    for (const w of pts) { const p = cm.P(w); if (!ok3(p)) { if (P.length > 1) break; P.length = 0; Wd.length = 0; continue; } P.push(p); Wd.push(Math.max(minPx, ww * cm.f / p[2])); }
    if (P.length < 2) return;
    ribbonPath(P, t => Wd[Math.min(Wd.length - 1, Math.round(t * (Wd.length - 1)))], col, a, o);
  }
  const project = (cm, pts) => { const P = pts.map(w => cm.P(w)); return P.every(ok3) ? P : null; };
  // the first f (0..1) of a 3D polyline by length (the engine's polyPart measures x and y only: floor points are [x, 0, z])
  function part3(pts, f) {
    if (f >= 1) return pts; if (f <= 0 || pts.length < 2) return pts.slice(0, 1);
    let L_ = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(d); L_ += d; }
    let want = L_ * f; const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) { if (want <= seg[i - 1]) { const k = seg[i - 1] ? want / seg[i - 1] : 0; out.push(pts[i - 1].map((v, d) => lp(v, pts[i][d], k))); return out; } want -= seg[i - 1]; out.push(pts[i]); }
    return out;
  }
  const at3 = (pts, f) => { const q = part3(pts, cl(f)); return q[q.length - 1]; };
  // the part of a 3D polyline between length fractions f0 and f1
  const seg3 = (pts, f0, f1) => { f0 = cl(f0); f1 = cl(f1); if (f1 <= f0) return []; const a = part3(pts, f0), b = part3(pts, f1); return [a[a.length - 1]].concat(b.slice(a.length - 1)); };
  // how big one label px is on screen near a world point (1 at K_OV)
  const kAt = (cm, w) => { const p = cm.P(w), q = cm.P([w[0] + LS, w[1], w[2]]); return ok3(p) && ok3(q) ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0; };
  // words on a card's plane (label px from its top-left corner); a line too small to read (under 12 px on screen) is left out
  function onCard(cm, id, fn, y = 0) { const n = N[id]; planeLabel(cm, [n.x - n.w / 2, y, n.z + n.h / 2], [1, 0, 0], [0, 0, -1], LS, 15, fn); }
  const fitSize = (str, size, maxW, fam = SANS, weight = 500) => { const w = tw(str, { size, weight, fam }); return w > maxW ? size * maxW / w : size; };

  // one site card: a solid rounded card on the floor; words when lit, a silhouette (bars where the lines would be) when not
  // the attack's red, quietened once a site is contained (calm 0..1): a muted red with no glow; the shapes stay (they record what
  // was hit). Every red mark of a card goes through it: the rim, the floor bars, the key glyph, the icon tile
  const MUTED = () => mix(COL.orange, COL.panel, 0.55);
  const calmRed = k => (k > 0 ? mix(COL.orange, MUTED(), k) : COL.orange);
  // how far a site card's words sit lowered toward its middle (label px): a card with no detail line centres its icon and name
  // (15 px down); as a detail line fades in, they rise to make room for it
  function dropOf(n, st) {
    if (n.id === 'hq' || n.id === 'sec') return 0;
    const has = st.detail[n.id] !== undefined ? (st.detailA[n.id] === undefined ? 1 : st.detailA[n.id]) : (n.detail ? 1 : 0);
    return 15 * (1 - cl(has));
  }
  function card(cm, n, st, a) {
    const inA = st.cardIn[n.id], lit = st.lit[n.id], red = n.id === 'hq' ? st.hqRed : (st.siteRed[n.id] || 0), por = n.id === 'hq' ? st.portal : 0, calm = cl(st.calm[n.id] || 0);
    if (inA <= 0.003) return;
    const sc = lp(0.92, 1, eo3(inA)), w = n.w * sc, h = n.h * sc, rad = 0.14 * (1 - por);
    const P = project(cm, rrect3(n.x, n.z, w, h, rad)); if (!P) return;
    // a card the camera is diving into (wider than about 800 px) is the subject: it never fades under the chrome
    const bb = bbox(P), cov = coverOf(bb, st), cf = lp(chromeFade(bb), 1, cl((bb[2] - bb[0] - 500) / 300)), fa = a * inA * cf * (st.focusA ? st.focusA(n.id) : 1) * (1 - 0.7 * cov);
    if (fa <= 0.003) return;
    // the fill: flat graphite (a big card dived into takes a flat fill: gradient glass on large polygons is slow), turning to the
    // roof's colour as the camera dives into HQ (the portal)
    poly(P); ga(fa * lp(0.92, 1, por)); c.fillStyle = por > 0 ? mix(COL.panel, ROOF, por) : COL.panel; c.fill();
    const rimA = (0.55 + 0.35 * lit) * (1 - por), rimC = red > 0 ? mix(COL.brandLine, calmRed(calm), red) : COL.brandLine;
    if (rimA > 0.003) { if (red > 0.02 && calm < 0.997) { ga(fa * rimA * 0.35 * red * (1 - calm)); c.strokeStyle = COL.orange; c.lineWidth = 7; c.lineJoin = 'round'; poly(P); c.stroke(); }
      ga(fa * rimA); c.strokeStyle = rimC; c.lineWidth = 1.6 + 0.8 * red; c.lineJoin = 'round'; poly(P); c.stroke(); c.lineJoin = 'miter'; }
    // words: fully on 14 px inside the safe area, gone at 4 px; gone under a keep-clear box and on a ghosted card (no grey words at rest)
    const fk = st.focusK ? st.focusK(n.id) : 1, k = kAt(cm, C3(n.id)) * sc;
    const wa = a * inA * cf * (1 - por) * cl((clearance(bb) - 4) / 10) * cl(1 - 5 * cov) * lp(1 - st.ghost, 1, fk);
    if (n.id === 'hq') hqInner(cm, n, st, fa * (1 - por), k, wa);
    if (n.id === 'sec') secInner(cm, n, st, fa * (1 - por), lit, k, wa);
    // words, or the silhouette's bars; a lit card too small to read shows neither
    const lines = linesOf(n, st), dy = dropOf(n, st);
    if (lit > 0.003 && wa > 0.003) withAlpha(wa * lit, () => onCard(cm, n.id, () => {
      if (k * 24 >= 12) iconTile(n.icon, n.id === 'hq' ? 28 : 24, n.id === 'hq' ? 28 : 22 + dy, n.id === 'hq' ? 28 : 24, red > 0.5 && n.id !== 'hq' ? calmRed(calm) : COL.fg, 1);
      for (const L_ of lines) if (k * L_.size >= 12) line(L_.s, L_.x, L_.y, { size: L_.size, weight: 500, fam: L_.fam || SANS, color: L_.col || COL.fg, alpha: cl((k * L_.size - 12) / 2) * (L_.a === undefined ? 1 : L_.a) });
    }));
    const sil = fa * (1 - por) * Math.max(1 - lit, 1 - cl((clearance(bb) - 4) / 10));
    if (sil > 0.003 && k > 0.2) for (const L_ of lines) {           // a rounded bar where each line would be: 0.34 x its size tall, 94 % of its width
      const wl = tw(L_.s, { size: L_.size, weight: 500, fam: L_.fam || SANS }) * 0.94, hb = L_.size * 0.34, y0 = L_.y - L_.size * 0.36 - hb / 2;
      const Q = project(cm, [W3(n.id, L_.x, y0), W3(n.id, L_.x + wl, y0), W3(n.id, L_.x + wl, y0 + hb), W3(n.id, L_.x, y0 + hb)]);
      if (Q && Math.abs(Q[2][1] - Q[0][1]) >= 2) { ga(sil * 0.5); c.fillStyle = NEU('#3A433C'); poly(Q); c.fill(); }
    }
    // the stolen key, landed on a site (a red glyph with a glow), and the ripple of its arrival
    const kg = st.keys[n.id] || 0;
    if (kg > 0.003) { const p = cm.P(W3(n.id, n.w * 100 - 24, 24 + dy)); if (ok3(p)) { const s = 20 * k * lp(1.7, 1, eo3(kg));
      if (calm < 0.997) dot(p[0], p[1], s * 0.42, COL.orange, fa * kg * 0.5 * (1 - calm), 2.6);
      icon('pam', p[0], p[1], s, mix(calmRed(calm), '#FFFFFF', lp(0.25, 0.1, calm)), { alpha: fa * kg * lp(1, 0.75, calm), glow: 0.6 * (1 - calm) }); } }
    const rp = st.ripple[n.id] || 0;
    if (rp > 0.003 && rp < 1) { const R_ = project(cm, rrect3(n.x, n.z, w + 1.6 * eo3(rp), h + 1.6 * eo3(rp), 0.3)); if (R_) { ga(a * (1 - rp) * 0.9); c.strokeStyle = COL.orange; c.lineWidth = 2.2; poly(R_); c.stroke(); } }
  }
  // the deck chrome: a card fades out as it slides under the caption plate or the rail, instead of running behind them
  function chromeFade(bb) { let f = 1; if (bb[0] < CHROME.captionX1 + 40) f = Math.min(f, cl((CHROME.captionY0 + 20 - bb[3]) / 40)); return f * cl((CHROME.railX0 + 30 - bb[2]) / 40); }
  function linesOf(n, st) {
    const d = st.detail[n.id] !== undefined ? st.detail[n.id] : n.detail, hot = st.detail[n.id] !== undefined && (st.siteRed[n.id] || 0) > 0.3;
    const dc = hot ? mix(mix(COL.orange, '#FFFFFF', 0.6), COL.soft, cl(st.calm[n.id] || 0)) : COL.soft;
    if (n.id === 'hq') return [{ s: n.name, x: 50, y: 37, size: 20, fam: DISP }, d ? { s: d, x: 14, y: 134, size: 15, col: COL.soft } : null].filter(Boolean);
    const dy = dropOf(n, st), out = [{ s: n.name, x: 12, y: 56 + dy, size: fitSize(n.name, 17, n.w * 100 - 24) }];
    // the counter takes the detail line's place: the detail fades out over the first half of countA, the counter fades in over
    // the second (one after the other: they share a place on the card)
    const cA = n.id === 'sec' && st.count !== null && st.count !== undefined ? cl(st.countA === undefined ? 1 : st.countA) : 0;
    if (cA >= 0.5) return out;
    if (d) out.push({ s: d, x: 12, y: 80 + dy, size: 15, col: dc, a: (st.detail[n.id] !== undefined && st.detailA[n.id] !== undefined ? st.detailA[n.id] : 1) * (1 - 2 * cA) });
    return out;
  }
  // HQ: four floor bars on the right (floor 4 at the top), red as the attack takes each floor; the laptop marker on floor 4
  function hqInner(cm, n, st, a, k, wa) {
    if (a <= 0.003) return;
    const calm = cl(st.calm.hq || 0);
    for (let f = 0; f < 4; f++) {
      const b = BAR(f), rd = st.floors[f] || 0, Q = project(cm, [W3('hq', b.x0, b.y0), W3('hq', b.x1, b.y0), W3('hq', b.x1, b.y1), W3('hq', b.x0, b.y1)]); if (!Q) continue;
      poly(Q); ga(a); c.fillStyle = rd > 0 ? mix(NEU('#262E28'), mix(COL.orange, NEU('#161B17'), lp(0.45, 0.7, calm)), rd) : NEU('#262E28'); c.fill();
      ga(a * (0.6 + 0.4 * rd)); c.strokeStyle = rd > 0 ? mix(COL.brandLine, calmRed(calm), rd) : rgba(COL.brandLine, 0.7); c.lineWidth = 1.2; poly(Q); c.stroke();
      if (k * 15 >= 12) withAlpha(wa, () => onCard(cm, 'hq', () => line(String(f + 1), b.x0 - 10, (b.y0 + b.y1) / 2 + 5.4, { size: 15, weight: 500, fam: SANS, color: COL.soft, align: 'right' })));
    }
    const mk = st.marker || 0, ct = st.contained || 0;
    // once the laptop is contained, a disc of the card's own fill under its marker and inside its ring (the ring's final radius),
    // and the marker loses its glow (contained: no glow, as a calmed site): the pale-green ring then sits on dark, not on floor
    // 4's red bar (pale green on that red read as khaki)
    if (ct > 0.003 && mk > 0.003) { const p = cm.P(MARK()); if (ok3(p)) dot(p[0], p[1], Math.max(11, 14 * k), COL.panel, a * mk * eo2(ct), 0); }
    if (mk > 0.003) { const p = cm.P(MARK()); if (ok3(p)) { const s = Math.max(10, 15 * k); dot(p[0], p[1], s * 0.62, mix(COL.orange, NEU('#161B17'), 0.25), a * mk, 2.2 * (1 - ct)); icon('edr', p[0], p[1], s * 0.78, '#FFFFFF', { alpha: a * mk }); } }
    // the laptop's contained ring: tight round the marker, so it stays clear of floor 4's number (21 label px to the left) and
    // HQ's name (21 above); its check sits just right of floor 4's bar, in the 14 label px between the bar's end and the card's
    // rim: off the red (pale green over the red bar read as khaki), clear of the name (up and to the right it touched it)
    if (ct > 0.003) { const p = cm.P(MARK()); if (ok3(p)) { const r = Math.max(11, 14 * k) * lp(1.5, 1, eo3(ct)); ga(a * ct); c.strokeStyle = COL.green; c.lineWidth = 2.6; c.beginPath(); c.arc(p[0], p[1], r, -Math.PI / 2, -Math.PI / 2 + TAU * eo3(ct)); c.stroke();
      const q = cm.P(W3('hq', (BAR(3).x1 + n.w * 100) / 2, (BAR(3).y0 + BAR(3).y1) / 2)); if (ct > 0.7 && ok3(q)) checkBadge(q[0], q[1], Math.max(5.5, 5.6 * k), a * pr(ct, 0.7, 1)); } }
  }
  // the security-operations card: the two analysts on the night shift (people: steel blue avatars) and, in Part 2, the alert counter
  function secInner(cm, n, st, a, lit, k, wa) {
    if (a <= 0.003) return;
    const av = st.avatars * lit; if (av > 0.003 && k > 0.3) for (let i = 0; i < 2; i++) { const p = cm.P(W3('sec', 170 + 22 * i, 24)); if (ok3(p)) avatar(p[0], p[1], 10.5 * k, null, COL.amber, { alpha: a * av, glyph: true }); }
    const cA = cl(2 * (st.countA === undefined ? 1 : st.countA) - 1);       // after the detail line has gone (see linesOf)
    if (st.count !== null && st.count !== undefined && lit > 0.003 && cA > 0.003) withAlpha(wa * lit * cA, () => onCard(cm, 'sec', () => {
      const s = String(Math.round(st.count)); if (k * 36 < 12) return;
      const w = num(s, 12, 101, { size: 38, weight: 300, color: COL.fg }); line(st.countLabel || 'alerts since 02:14', 12 + w + 10, 99, { size: 14, weight: 500, fam: SANS, color: COL.soft, alpha: cl((k * 14 - 12) / 2) });
    }));
  }
  function checkBadge(x, y, r, a) { if (a <= 0.003) return; dot(x, y, r, COL.green, a); ga(a); c.strokeStyle = NEU('#0E130F'); c.lineWidth = Math.max(1.4, r * 0.28); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * 0.45, y + r * 0.02); c.lineTo(x - r * 0.1, y + r * 0.38); c.lineTo(x + r * 0.5, y - r * 0.36); c.stroke(); c.lineCap = 'butt'; c.lineJoin = 'miter'; }

  /* ---------- the state: what is lit, red, cut or fenced (a plain object; every field optional) ---------- */
  const ALL = v => Object.fromEntries(IDS.map(id => [id, v]));
  function state(o = {}) {
    const s = { a: 1, cardIn: ALL(1), lit: ALL(1), spokes: Object.fromEntries(SPOKES.map(id => [id, 1])), ring: 1, avatars: 1, motes: 1, roads: 1,
      hqRed: 0, floors: [0, 0, 0, 0], portal: 0, red: {}, siteRed: {}, keys: {}, ripple: {}, detail: {}, detailA: {}, glowT: 0,
      thread: 0, threadA: 1, cut: 0, marker: 0, contained: 0, sparks: 0, sparkWin: null, sparkSpeed: 1, count: null, countA: 1, countLabel: null,
      cuts: {}, fences: {}, calm: {}, pulses: [], focus: null, ghost: 0, head: null, keep: null };
    for (const k in o) { const v = o[k]; s[k] = v && typeof v === 'object' && !Array.isArray(v) && s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) ? Object.assign({}, s[k], v) : v; }
    return s;
  }
  // the estate booting up, t seconds after the boot starts (the estate scene's tempo: HQ at 0.6, spokes from 1.0, the ring road
  // from 1.8, words from 3.8, HQ outward, the analysts at 4.2; fully booted from about 4.6)
  function boot(t, o = {}) {
    const order = IDS.slice().sort((p, q) => Math.hypot(N[p].x, N[p].z) - Math.hypot(N[q].x, N[q].z));
    const spokes = {}, cardIn = { hq: eo3(pr(t, 0.6, 1.3)) }, lit = {};
    SPOKES.forEach((id, i) => { spokes[id] = eio2(pr(t, 1.0 + 0.06 * i, 2.0 + 0.06 * i)); cardIn[id] = pr(t, 1.55 + 0.06 * i, 2.25 + 0.06 * i); });
    cardIn.portal = pr(t, 2.2, 2.9);
    order.forEach((id, i) => { lit[id] = eo2(pr(t, 3.8 + 0.04 * i, 4.2 + 0.04 * i)); });
    return state(Object.assign({ cardIn, spokes, lit, ring: eio2(pr(t, 1.8, 2.8)), avatars: eo2(pr(t, 4.2, 4.6)), motes: pr(t, 2.4, 3.4) }, o));
  }

  /* ---------- the map ---------- */
  // MAP.draw(cm, st, T): the whole map through the camera cm (orbitCam of a key) in state st (MAP.state / MAP.boot), with T the
  // scene's idle clock (motes, pulses, the beacon: put it on stillClock or restClock so holds are still)
  function draw(cm, st, T = 0) {
    st = st || state(); const a = st.a === undefined ? 1 : st.a; if (a <= 0.003) return;
    c.save(); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.setLineDash([]);
    // focus: an array of ids (in focus) or { id: k } (k 0..1: how far a card is lifted out of the ghost), the rest at 22 %
    const focusK = st.focus && st.ghost > 0 ? (Array.isArray(st.focus) ? id => (st.focus.indexOf(id) >= 0 ? 1 : 0) : id => cl(st.focus[id] || 0)) : null;
    const focusA = focusK ? id => lp(lp(1, 0.22, st.ghost), 1, focusK(id)) : null; st.focusA = focusA; st.focusK = focusK;
    // the roads: the ring road (a trunk: 10 px at least, a brand-deep glow under it) and the spokes (8 px at least)
    const ra = a * st.roads;
    if (ra > 0.003) {
      RINGR.forEach((r, i) => { const f = cl(st.ring * RING.length - i); if (f <= 0) return; const pts = part3(r.pts, f), ga_ = ra * (focusA ? Math.min(focusA(r.a), focusA(r.b)) : 1);
        floorRibbon(cm, pts, 0.26, 18, COL.brandDeep, ga_ * 0.22); floorRibbon(cm, pts, 0.11, 10, COL.line, ga_); });
      SPOKES.forEach(id => { const f = st.spokes[id] || 0; if (f <= 0) return; floorRibbon(cm, part3(SPOKER[id], f), 0.085, 8, mix(COL.rule, COL.line, 0.55), ra * (focusA ? focusA(id) : 1)); });
    }
    // motes on the roads (still at holds: T rests there)
    if (st.motes > 0.003) MOTES.forEach((m, i) => {
      const pts = ROADS[m.r], f = ((m.ph + T * m.sp) % 1 + 1) % 1, w = at3(pts, f), p = cm.P(w); if (!ok3(p)) return;
      const ma = a * st.motes * 0.5 * Math.sin(Math.PI * f) * (hitBox([p[0], p[1], p[0], p[1]], st.head) ? 0.3 : 1); if (ma <= 0.01) return;
      dot(p[0], p[1], cl(1.5 * cm.f / p[2] / 100, 0.9, 2.4), COL.brandHi, ma);
    });
    // the alert stream (Part 2): neutral sparks running from HQ into security operations along their road. sparkWin [T0, T1]
    // (idle clock): only trips that leave HQ inside it are drawn, so the stream starts at HQ and its last sparks run into the
    // card and vanish there; sparkSpeed scales their speed
    if (st.sparks > 0.003) { const pts = SPOKER.sec, win = st.sparkWin; for (let i = 0; i < 26; i++) {
      const sp = (0.28 + 0.1 * hs(i, 23)) * (st.sparkSpeed || 1), ph = hs(i, 21) + T * sp, f = ((ph % 1) + 1) % 1;
      if (win) { const t0 = (Math.floor(ph) - hs(i, 21)) / sp; if (t0 < win[0] || t0 > win[1]) continue; }
      const p = cm.P(at3(pts, f)); if (!ok3(p)) continue;
      dot(p[0], p[1], cl(2.2 * cm.f / p[2] / 100, 1.2, 3.4), COL.fg, a * st.sparks * Math.sin(Math.PI * f) * 0.85, i % 4 === 0 ? 2.6 : 0); } }
    // brand pulses (Part 2: the platform's actions travelling over the estate)
    for (const q of st.pulses) pulse(cm, q, a);
    // the stolen key's red spokes from HQ (riding the spoke roads), a travelling glow along each, cut by an amber cross
    for (const id of ATTACKED) { const f = st.red[id] || 0; if (f <= 0.002) continue; const cutK = st.cuts[id] || 0, pts = part3(SPOKER[id], f), ra2 = a * (1 - 0.85 * pr(cutK, 0.35, 1));
      floorRibbon(cm, pts, 0.07, 6, COL.orange, ra2, { glow: 8 });
      if (cutK < 0.35 && f >= 1) { const g = ((T * 0.45 + hs(N[id].i, 31)) % 1), seg = seg3(SPOKER[id], g, Math.min(1, g + 0.12)); floorRibbon(cm, seg, 0.09, 7, mix(COL.orange, '#FFFFFF', 0.45), ra2 * 0.8 * Math.sin(Math.PI * g)); }
      if (cutK > 0.003) { const p = cm.P(at3(SPOKER[id], 0.55)); if (ok3(p)) { const s = cl(9 * cm.f / p[2] / 100, 6, 13); dot(p[0], p[1], s * 1.3, COL.bg, a * pr(cutK, 0, 0.3)); cross(p[0], p[1], s * lp(1.4, 1, eo3(pr(cutK, 0, 0.3))), a * pr(cutK, 0, 0.2), 2.4); } } }
    // the beacon thread: the laptop's call-out leaving the estate, a pulse running out along it; cut, it stops and fades beyond the cut
    if (st.thread > 0.002 && st.threadA > 0.003) {
      const f = st.thread, cutK = st.cut, ta = a * st.threadA, before = part3(THREAD, Math.min(f, cutK > 0 ? CUTF : 1));
      floorRibbon(cm, before, 0.05, 3.5, COL.orange, ta * (1 - 0.35 * cutK), { glow: 7 });
      if (f > CUTF && (1 - cutK) > 0.003) floorRibbon(cm, seg3(THREAD, CUTF, f), 0.05, 3.5, COL.orange, ta * (1 - cutK), { glow: 7 });
      if (cutK < 1) { const g = ((st.glowT || T) / 1.2) % 1, gp = cm.P(at3(THREAD, Math.min(f, g))); if (ok3(gp) && g < f) dot(gp[0], gp[1], 3.2, mix(COL.orange, '#FFFFFF', 0.5), ta * (1 - cutK) * Math.sin(Math.PI * g), 3); }
      if (cutK > 0.003) { const p = cm.P(at3(THREAD, CUTF)); if (ok3(p)) { const s = cl(10 * cm.f / p[2] / 100, 7, 14); dot(p[0], p[1], s * 1.35, COL.bg, a * pr(cutK, 0, 0.25)); cross(p[0], p[1], s * lp(1.5, 1, eo3(pr(cutK, 0, 0.3))), a * pr(cutK, 0, 0.2), 2.6); } }
    }
    // the cards, far to near (in the overview all are equally near; in flight, far cards first)
    const order = IDS.map(id => { const p = cm.P(C3(id)); return [id, p ? p[2] : -1]; }).filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]);
    for (const [id] of order) card(cm, N[id], st, a);
    // fences: what works closes round each site the response checked, with a check
    for (const id in st.fences) { const f = st.fences[id]; if (f <= 0.003) continue; const n = N[id], pts = rrect3(n.x, n.z, n.w + 0.34, n.h + 0.34, 0.24);
      // two arcs from the bottom centre up both sides, meeting at the top centre (the outline runs clockwise from the top edge)
      const mid = (p, q) => [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2], B = mid(pts[13], pts[14]), T_ = mid(pts[27], pts[0]);
      const right = [B].concat(pts.slice(0, 14).reverse(), [T_]), left = [B].concat(pts.slice(14), [T_]);
      for (const L_ of [right, left]) { const P = project(cm, part3(L_, eo3(f))); if (P && P.length > 1) glowLine(P, COL.green, 2.4, a * pr(f, 0, 0.15), 3); }
      if (f > 0.8) { const p = cm.P([n.x + n.w / 2 + 0.17, 0, n.z + n.h / 2 + 0.17]); if (ok3(p)) checkBadge(p[0], p[1], cl(11 * cm.f / p[2] / 100, 8, 15), a * pr(f, 0.8, 1)); } }
    c.restore(); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.globalAlpha = 1; st.focusA = null; st.focusK = null;
  }
  // a brand pulse: { from: [x, z] | id, to: [x, z] | id, p: 0..1 (the head's progress), bend, tail (0..1 of the path), w }
  function pulse(cm, q, a) {
    const A = typeof q.from === 'string' ? [N[q.from].x, N[q.from].z] : q.from, B = typeof q.to === 'string' ? [N[q.to].x, N[q.to].z] : q.to;
    const p = cl(q.p); if (p <= 0 || p >= 1.4) return;
    const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, dx = B[0] - A[0], dz = B[1] - A[1], bd = q.bend === undefined ? 0.12 : q.bend, pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, s = 1 - t, cx = mx - dz * bd, cz = mz + dx * bd; pts.push([s * s * A[0] + 2 * s * t * cx + t * t * B[0], 0, s * s * A[1] + 2 * s * t * cz + t * t * B[1]]); }
    const head = Math.min(1, p), tail = Math.max(0, head - (q.tail || 0.35)), seg = seg3(pts, tail, head);
    floorRibbon(cm, seg, q.w || 0.06, 4, COL.teal, a * (q.a === undefined ? 1 : q.a) * (1 - pr(q.p, 1, 1.4)), { glow: 8, fade: true });
    if (q.p < 1) { const hp = cm.P(at3(pts, head)); if (ok3(hp)) dot(hp[0], hp[1], cl(5 * cm.f / hp[2] / 100, 3, 7), mix(COL.teal, '#FFFFFF', 0.6), a, 3); }
  }

  /* ---------- the protagonist, anchors, the portal ---------- */
  const ROOF = NEU('#2B312C');                                      // the HQ card's fill at the end of a dive = the building's roof (06_building.js)
  // where and how big the attack dot is drawn on the map: HQ's centre, 7 px at the overview, growing with the square root of the zoom
  function dotAt(cm) { const p = cm.P(DOT); if (!ok3(p)) return null; return { x: p[0], y: p[1], r: 7 * Math.sqrt(Math.max(0.05, kAt(cm, DOT))) }; }
  // the key that dives into a card until it fills the frame (d = f * w / 1600: its width fills the 1600 px frame; HQ's 1.5 depth then
  // covers 1000 px of the 900 px frame)
  const portalKey = (id = 'hq') => key(N[id].x, N[id].z, F * N[id].w / 1600);
  // the dot's radius at the end of the dive (the building picks it up at this size): 7 x sqrt(the portal's zoom / the overview's)
  const PORTAL_R = 7 * Math.sqrt((F * LS) / (F * N.hq.w / 1600));
  // screen points for labels and callouts: a card's centre, its corner, or any point in its label px
  const at = (cm, id, lx, ly) => { const p = cm.P(lx === undefined ? C3(id) : W3(id, lx, ly)); return ok3(p) ? [p[0], p[1]] : null; };

  /* ---------- the API ----------
     Camera:  MAP.F (1700, the one focal length) · MAP.FACE (face-on pitch) · MAP.K_OV (the overview: 16 x 9 units, HQ at 800, 450)
              MAP.key(x, z, d, ty = 0) a face-on key · MAP.frame([x0, z0, x1, z1], region = [96, 236, 1504, 800]) the face-on key
              framing a world box inside a screen region · MAP.ease(x) the Atlas ease · MAP.fly(A, B, e, { T, Y, rho }) a flight
              at eased progress e (tilt T and yaw Y in degrees, 0 at both ends, the ends exact) · MAP.flight(u, t0, t1, A, B, o)
              the same on scene time · MAP.cam(key) = orbitCam(key) · MAP.portalKey('hq') the dive's end (the card fills the frame)
     World:   MAP.N (the cards: { id, name, detail, icon, x, z, w, h }), MAP.IDS, MAP.SITES, MAP.RING, MAP.SPOKES, MAP.ATTACKED
              ['north', 'cold', 'cloud'] · MAP.C3(id) a card's centre [x, 0, z] · MAP.W3(id, lx, ly) a point in a card's label px
              (from its top-left corner, 100 px per unit) · MAP.F4() floor 4's bar end (the thread starts here) · MAP.MARK() the
              laptop marker · MAP.DOT the dot's place (HQ's centre) · MAP.THREAD, MAP.CUTF (where the cut lands, a length fraction)
     State:   MAP.state(o) every field optional (objects merge, arrays replace): a, cardIn {id}, lit {id}, spokes {id}, ring, roads,
              avatars, motes, hqRed, floors [floor 1..4], portal (0..1: corners square off, words fade, the fill turns to MAP.ROOF),
              red {north, cold, cloud} (the key's spokes, grown from HQ), siteRed {id}, ripple {id}, keys {id}, detail {id: text},
              detailA {id}, thread, threadA, glowT (the beacon's clock), cut, marker, contained, sparks, count, countLabel,
              cuts {id}, fences {id}, calm {id} (contained: the site's red quietens, no glow), pulses [{ from: id | [x, z], to: id |
              [x, z], p (head 0..1, then a 0.4 tail out), bend, tail, w, a }], focus [ids] or { id: k } + ghost (the rest to 22 %),
              head (the headline box), keep [boxes] (keep-clear: cards under them step back to 0.3 and lose their words), countA
              (the counter fading in over the detail line), sparkWin [T0, T1] and sparkSpeed (the stream's trips).
              MAP.boot(t, o) the estate booting up, t seconds in.
     Draw:    MAP.draw(cm, state, T) (T: the idle clock for motes, sparks and spoke glows; give it a stillClock)
              MAP.dotAt(cm) -> { x, y, r } the attack dot's screen place and radius (draw it with attackDot) · MAP.PORTAL_R its radius
              at the end of the dive · MAP.ROOF the roof colour · MAP.at(cm, id, lx, ly) a card point on screen (callout anchors)
              MAP.checkBadge(x, y, r, a) a what-works check · MAP.pulse(cm, q, a) one pulse on its own · MAP.clearance(bb) how far a
              screen box is inside the safe area and clear of the deck chrome (px) */
  return { F, FACE, K_OV, LS, key, frame, ease, zoomPan, fly, flight, cam, N, IDS, SITES, RING, SPOKES, ATTACKED, W3, C3, DOT, F4, MARK, THREAD, CUTF,
    SPOKER, RINGR, ROOF, PORTAL_R, state, boot, draw, pulse, dotAt, portalKey, at, rrect3, project, kAt, checkBadge, onCard, clearance };
})();
