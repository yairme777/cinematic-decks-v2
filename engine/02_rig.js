/* ---------- the rig: orbit cameras, camera schedules, rest clocks, 3D paths, labels on planes, callouts ----------
   Gathered from the scenes that needed them, so a new scene starts with them. Conventions: world x right, y DOWN (the floor
   is y = 0, things above it have negative y), z forward (away from a camera with yaw 0). Units are arbitrary (about a metre).
   A camera is an orbit key {t: target, d: distance, p: pitch (positive looks down), y: yaw, f: focal length in px}. */
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lp3 = (a, b, e) => [lp(a[0], b[0], e), lp(a[1], b[1], e), lp(a[2], b[2], e)];
const bez3 = (p0, p1, p2, p3, t) => { const s = 1 - t; return [0, 1, 2].map(i => s * s * s * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t * t * t * p3[i]); };
// projected and not too close to the lens. One argument only: it is passed straight to every()/filter(), which would
// hand it the element's index as a second argument (a `near` parameter there silently rejected every point past index 0)
const ok3 = p => !!p && p[2] > 0.4;
const okNear = (p, near) => !!p && p[2] > near;
// alpha falling with depth: things fade into the distance instead of ending at a hard edge
const fogAt = (near, far) => Z => cl((far - Z) / (far - near));

// the camera for an orbit key: it sits d back from the target along its view direction
function orbitCam(k) {
  const f = [Math.sin(k.y) * Math.cos(k.p), Math.sin(k.p), Math.cos(k.y) * Math.cos(k.p)];
  return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.p, k.f || 1150);
}
const mixK = (A, B, e) => ({ t: lp3(A.t, B.t, e), d: lp(A.d, B.d, e), p: lp(A.p, B.p, e), y: lp(A.y, B.y, e), f: lp(A.f || 1150, B.f || 1150, e) });
const dK = (k, d) => Object.assign({}, k, { d });             // the same key, at another distance (a drift)
// a camera schedule: [[t, key, ease], ...]. Between two entries the camera mixes with the later entry's ease (default eio3);
// before the first and after the last it holds. A hold with a slow drift is two entries with the same key at two distances.
// Write the reason for every move next to its entry: "pull back: context", "push in: look closer".
function camPath(seq, u) {
  if (u <= seq[0][0]) return seq[0][1];
  for (let i = 1; i < seq.length; i++) if (u < seq[i][0]) return mixK(seq[i - 1][1], seq[i][1], (seq[i][2] || eio3)(pr(u, seq[i - 1][0], seq[i][0])));
  return seq[seq.length - 1][1];
}

// an idle clock that eases to a stop at each hold (so a held frame is at rest) and picks up after it. Drive every idle
// motion (spins, drifts, particles, breathing, pulses) from it, never from raw time
function restClock(u, holds, w = 0.8) {
  let d = 0;
  for (const H of holds) { if (u >= H + w) d += w; else if (u >= H) { const y = u - H; d += w / 2 + y - y * y / (2 * w); } else if (u >= H - w) { const x = u - H + w; d += x * x / (2 * w); } }
  return u - d;
}
// a rest clock that is exactly still for `still` seconds either side of each hold (it eases in on restClock, so the stop
// is invisible). Use it for crowds (hundreds of particles): restClock alone leaves sub-pixel drift in the last frames,
// and a thousand bright points drifting a quarter pixel add up to thousands of changed pixels at the hold
function stillClock(u, holds, w = 0.9, still = 0.15) {
  const g = x => { let s = x; for (const H of holds) s -= cl(x - (H - still), 0, 2 * still); return s; };
  return restClock(g(u), holds.map(g), w);
}
// the inverse: the scene time at which the rest clock reads w (for events defined in flow time, e.g. "when the packet arrives")
function restInv(w, holds, rw = 0.8) { let a = w, b = w + rw * holds.length + 1; for (let i = 0; i < 48; i++) { const m = (a + b) / 2; if (restClock(m, holds, rw) < w) a = m; else b = m; } return (a + b) / 2; }
// a time warp into a final hold: over the last `w` seconds the world's clock slows to rest (its speed falls linearly to zero
// at L), so everything (not only idle motion) arrives still. The world reaches time L - w / 2 at the hold
const settle = (u, L, w = 1.6) => { if (u <= L - w) return u; const x = pr(u, L - w, L); return L - w + w * (x - x * x / 2); };

// a 3D polyline: projected point by point, broken where a point is behind the lens or absurdly far off screen
function path3(cm, pts, col, lw, a, glow) {
  let run = [];
  const flush = () => { if (run.length > 1) { if (glow) glowLine(run, col, lw, a, glow); else { ga(a); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); run.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } } run = []; };
  for (const w of pts) { const p = cm.P(w); if (ok3(p) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000) run.push(p); else flush(); }
  flush();
}

// a label lying on a plane of the world (a device's top face, the floor, a tilted layer), guarded: it fades out when its
// projected size leaves 9..70 px per unit of `size` or the plane turns edge-on (obliqueness < 0.3). Without the guard a
// plane near the lens shears a label into a giant wedge across the frame
function planeLabel(cm, o, ux, vy, s, size, fn) {
  const O = cm.P(o), U = cm.P(add3(o, ux.map(v => v * s))), V = cm.P(add3(o, vy.map(v => v * s))); if (!ok3(O) || !ok3(U) || !ok3(V)) return;
  const lu = Math.hypot(U[0] - O[0], U[1] - O[1]), lv = Math.hypot(V[0] - O[0], V[1] - O[1]), sn = Math.abs((U[0] - O[0]) * (V[1] - O[1]) - (U[1] - O[1]) * (V[0] - O[0])) / (lu * lv || 1);
  const px = size * Math.min(lu, lv), a = cl((px - 9) / 3) * cl((70 - px) / 20) * cl((sn - 0.3) / 0.2);
  if (a > 0.01) withAlpha(a, () => { c.save(); planeXf(O, U, V); fn(); c.restore(); });
}
const onFloor = (cm, x, z, s, fn, size = 16) => planeLabel(cm, [x, 0, z], [1, 0, 0], [0, 0, -1], s, size, fn);

// where the deck's chrome sits on a 1600 x 900 frame: the caption plate (bottom left), the chapter strip (top left) and the
// right rail. Labels fade before they slide under them
const CHROME = { captionX1: 480, captionY0: 812, railX0: 1530 };

// a label attached to its object: an anchor that pings, a leader line, an accent bar and a soft scrim, then the words rise
// out of their slot. P: a world point or [[x, y]] on screen. offs: keyed label offsets [[t, ox, oy], ...] (eased between
// keys; flip sides only while the anchor is off screen). It fades near the frame edges and before reaching the caption.
function callout(cm, P, offs, name, fact, t0, u, a, acc = COL.teal) {
  if (u < t0) return; const p = Array.isArray(P[0]) ? P[0] : cm.P(P); if (!ok3(p)) return;
  let ox = offs[0][1], oy = offs[0][2];
  for (let i = 1; i < offs.length; i++) if (u > offs[i - 1][0]) { const e = eio2(pr(u, offs[i - 1][0], offs[i][0])); ox = lp(offs[i - 1][1], offs[i][1], e); oy = lp(offs[i - 1][2], offs[i][2], e); }
  a *= cl((Math.min(p[0], SW - p[0], p[1], SH - p[1]) - 50) / 60);
  if (a <= 0.003) return;
  { const x0 = ox >= 0 ? p[0] + ox - 12 : p[0] + ox - 330; if (x0 < CHROME.captionX1) a *= cl((CHROME.captionY0 - (p[1] + oy + 48)) / 30); }
  if (a <= 0.003) return;
  const k = eo3(pr(u, t0, t0 + 0.35)), right = ox >= 0, lx = p[0] + ox, ly = p[1] + oy, bx = right ? lx - 12 : lx + 12, facts = [].concat(fact);
  dot(p[0], p[1], 3.4, '#FFFFFF', a * k, 2.6); ringAt(p[0], p[1], 6 + 14 * (1 - k), '#FFFFFF', a * k * 0.8, 1.2);
  ga(a * 0.85); c.strokeStyle = NEU('#D0D6D2'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lp(p[0], bx, k), lp(p[1], ly - 5, k)); c.stroke();
  if (k >= 1) { ga(a); c.strokeStyle = acc; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx, ly - 19); c.lineTo(bx, ly + 9 + 19 * facts.length); c.stroke(); }
  const bw = Math.max(tw(name, { size: 18, weight: 600, fam: DISP }), ...facts.map(f => tw(f, { size: 14, weight: 500, fam: SANS }))), sx = right ? lx - 8 : lx - bw - 8;
  // the scrim follows the words (a blank plate before the text rises looks like a glitch)
  c.save(); c.shadowColor = rgba(NEU('#0F1410'), 0.9); c.shadowBlur = 26; ga(a * eo2(pr(u, t0 + 0.15, t0 + 0.55)) * 0.62); c.fillStyle = rgba(NEU('#0F1410'), 1); rrect(sx, ly - 22, bw + 16, 34 + 19 * facts.length, 10); c.fill(); c.restore();
  c.save(); c.shadowColor = rgba(NEU('#050705'), 0.95); c.shadowBlur = 12;
  withAlpha(a, () => {
    mtext(name, lx, ly, { size: 18, weight: 600, fam: DISP, color: '#FFFFFF', t0: t0 + 0.2, align: right ? 'left' : 'right', st: 0.04 }, u);
    facts.forEach((f, j) => mtext(f, lx, ly + 23 + 19 * j, { size: 14, weight: 500, fam: SANS, color: COL.soft, t0: t0 + 0.3 + 0.08 * j, align: right ? 'left' : 'right', st: 0.025 }, u));
  });
  c.restore();
}

// motion blur for a fast camera move (a whip): draw the frame n times at sub-frame times, added together at 1/n each
function motionBlur(u, span, n, frame) {
  c.save(); c.globalCompositeOperation = 'lighter';
  const g0 = GA; GA = g0 / n;
  for (let i = 0; i < n; i++) frame(u - span * i / n);
  GA = g0; c.restore();
}
