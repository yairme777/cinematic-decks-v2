/* ===== The part switch: "the gallery" (the standard divider between a film's big parts; every part change uses it) =====
   The film's parts are screens on a curved wall in a dark hall, left to right in story order, on a turntable of dotted
   rings. At the end of a part:
     Pull back: a small push in (the wind-up), then the camera draws back out of the frame we were watching. Its edges turn into
                a lit rim: it was a screen all along, and the hall opens round it (calm: context, where we are in the story).
     Turn:      a wind-up against the move, then the gallery turns, fast, to the next screen (feeling: moving on). The part's last
                object leads the move across the gap; the camera breathes out a little mid-turn so the hall reads.
     Arrive:    the old screen dims and takes its nameplate; the new one powers on, a teal edge sweeping left to right (teal is the
                solution's colour; in a problem part it is only ever light), and the part's title rises on its face. HOLD.
     Enter:     the next part's first scene pushes into that screen until it fills the frame (enterPart below).
   To use it: ACT_NAMES.push(...names) once; makeAct(n - 1, { face, carry, tag }) for the switch into part n; the next scene
   calls enterPart() for its first ENT seconds. Screens for parts not yet named stay dark and unlabelled (more to come).
   Needs 02_rig.js (orbitCam, restClock). See references/section-switch.md. */
const ACT = { R: 20, W: 16, H: 9, Y: -5.1, DPHI: 50 * Math.PI / 180, F: 1150 };
ACT.FILL = ACT.F * ACT.W / 1600;                             // 11.5: the distance at which a screen fills the frame
const ACT_NAMES = [];                                       // the parts' names, in order: the film pushes them
const actPhi = k => (k - 0.5) * ACT.DPHI;
const actC = k => { const f = actPhi(k); return [ACT.R * Math.sin(f), ACT.Y, ACT.R * Math.cos(f)]; };
// a point on screen k, in its own frame (px of a 1600 x 900 frame); n lifts it off the glass towards the viewer
const actPt = (k, lx, ly, n = 0) => { const f = actPhi(k), s = ACT.W / 1600, C = actC(k); return [C[0] + Math.cos(f) * (lx - 800) * s - Math.sin(f) * n, C[1] + (ly - 450) * s, C[2] - Math.sin(f) * (lx - 800) * s - Math.cos(f) * n]; };
// the hall camera: looking at the wall at angle phi (the point of the arc there, at screen height), from distance d, pitch p
const hallK = (phi, d, p) => ({ t: [ACT.R * Math.sin(phi), ACT.Y, ACT.R * Math.cos(phi)], d, p, y: phi, f: ACT.F });
// draw fn on screen k's face, in its frame; clipped to the glass. Affine about the centre: exact when the screen is square on
function actFace(cm, k, fn, clip = true) {
  const O = cm.P(actPt(k, 800, 450)), U = cm.P(actPt(k, 801, 450)), V = cm.P(actPt(k, 800, 451)); if (!O || !U || !V) return;
  const Q = [[0, 0], [1600, 0], [1600, 900], [0, 900]].map(([x, y]) => cm.P(actPt(k, x, y)));
  c.save(); if (clip) { if (!poly(Q)) { c.restore(); return; } c.clip(); }
  planeXf(O, U, V); c.translate(-800, -450); fn(); c.restore();
}
// the hall: floor, rings, reflections and every screen. st(j) gives screen j's state: { lit, dim, rim (colour), rimA, sweep, face(), name }
function actHall(cm, st, T, o = {}) {
  const a = o.alpha === undefined ? 1 : o.alpha;
  // the hall itself: darker than a lit screen, so a screen reads as the light in the room
  ga(a); c.fillStyle = NEU('#0A0E0B'); c.fillRect(-10, -10, SW + 20, SH + 20);
  { const g = c.createRadialGradient(800, 330, 60, 800, 330, 900); g.addColorStop(0, rgba(NEU('#242E26'), 0.55)); g.addColorStop(1, rgba(NEU('#0A0E0B'), 0)); c.fillStyle = g; c.fillRect(-10, -10, SW + 20, SH + 20); }
  // the turntable: dotted rings on the floor round the gallery's centre, and a tick scale under the screens
  const fog = Z => cl((70 - Z) / 40);
  c.fillStyle = NEU('#9DA69F');
  for (const r of [4, 7.5, 11, 14.5, 17.5]) {
    const n = Math.round(TAU * r / 0.42), rot = T * 0.012 * (r % 2 ? 1 : -1);
    for (let j = 0; j < n; j++) { const t = rot + j / n * TAU, p = cm.P([r * Math.sin(t), 0, r * Math.cos(t)]); if (!p || p[2] < 1) continue; const fa = fog(p[2]); if (fa <= 0.02) continue; ga(a * 0.4 * fa); c.beginPath(); c.arc(p[0], p[1], Math.max(0.6, 1.3 * 14 / p[2]), 0, TAU); c.fill(); }
  }
  ga(a * 0.55); c.strokeStyle = NEU('#9DA69F'); c.lineWidth = 1; c.beginPath();
  for (let j = 0; j < 360; j++) { const t = j / 360 * TAU, l = j % 10 === 0 ? 0.7 : 0.3, p = cm.P([(ACT.R - 1.2) * Math.sin(t), 0, (ACT.R - 1.2) * Math.cos(t)]), q = cm.P([(ACT.R - 1.2 - l) * Math.sin(t), 0, (ACT.R - 1.2 - l) * Math.cos(t)]); if (p && q && p[2] > 1 && q[2] > 1) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
  c.stroke();
  // light pools on the floor in front of lit screens
  const N = Math.max(ACT_NAMES.length + 1, (o.upto || 0) + 2), list = [];
  for (let j = 0; j < N; j++) { const s = st(j); if (!(s.lit > 0.05)) continue; const f = actPhi(j), w = [(ACT.R - 4) * Math.sin(f), 0, (ACT.R - 4) * Math.cos(f)], p = cm.P(w), q = cm.P([w[0] + 5 * Math.cos(f), 0, w[2] - 5 * Math.sin(f)]);
    if (!p || !q || p[2] < 1) continue; const rr = Math.hypot(q[0] - p[0], q[1] - p[1]), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr), hue = s.rim && s.rim !== NEU('#B4BCB6') ? COL.brandLine : NEU('#A5B4A9'), k = s.lit * (1 - (s.dim || 0));
    g.addColorStop(0, rgba(hue, 0.16 * k)); g.addColorStop(1, rgba(hue, 0)); ga(a); c.fillStyle = g; c.beginPath(); c.ellipse(p[0], p[1], rr, rr * 0.28, Math.atan2(q[1] - p[1], q[0] - p[0]), 0, TAU); c.fill(); }
  // the speed smear: while the gallery turns fast, the screens' rims leave faint trails
  if (o.ghosts) for (const [gcm, ga_] of o.ghosts) for (let j = 0; j < N; j++) { const Q = [[0, 0], [1600, 0], [1600, 900], [0, 900]].map(([x, y]) => gcm.P(actPt(j, x, y))); if (Q.some(q => !q || q[2] < 0.5)) continue; ga(a * ga_); c.strokeStyle = NEU('#C4CCC5'); c.lineWidth = 1.2; poly(Q); c.stroke(); }
  // the screens, far to near
  for (let j = 0; j < N; j++) { const p = cm.P(actPt(j, 800, 450)); if (p) list.push([j, p[2]]); }
  list.sort((x, y) => y[1] - x[1]);
  for (const [j] of list) actScreen(cm, j, st(j), a, T);
}
function actScreen(cm, j, s, a, T) {
  const Q = [[0, 0], [1600, 0], [1600, 900], [0, 900]].map(([x, y]) => cm.P(actPt(j, x, y)));
  if (Q.some(q => !q || q[2] < 0.5)) return;
  const lit = s.lit || 0, rim = s.rim || NEU('#B4BCB6');
  // its reflection in the floor: the screen mirrored, a soft wash of its light that fades away from the wall
  { const M = [[0, 900], [1600, 900], [1600, 0], [0, 0]].map(([x, y]) => { const w = actPt(j, x, y); return cm.P([w[0], -w[1], w[2]]); });
    if (M.every(q => q) && poly(M)) { const y0 = Math.min(M[0][1], M[1][1]), y1 = Math.max(M[2][1], M[3][1]), g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, rgba(lit > 0.5 ? COL.brandLine : NEU('#9DA69F'), 0.03 + 0.07 * lit)); g.addColorStop(0.3, rgba(lit > 0.5 ? COL.brandLine : NEU('#9DA69F'), 0.012 * lit)); g.addColorStop(0.55, rgba(NEU('#0F1410'), 0)); ga(a); c.fillStyle = g; c.fill();
      // the mirrored rim, faint and fading into the floor
      const rg = c.createLinearGradient(0, y0, 0, y0 + (y1 - y0) * 0.45); rg.addColorStop(0, rgba(s.rim || NEU('#B4BCB6'), 0.3 * (s.rimA === undefined ? 1 : s.rimA))); rg.addColorStop(1, rgba(s.rim || NEU('#B4BCB6'), 0));
      ga(a); c.strokeStyle = rg; c.lineWidth = 1.2; c.beginPath(); c.moveTo(M[0][0], M[0][1]); c.lineTo(M[3][0], M[3][1]); c.moveTo(M[1][0], M[1][1]); c.lineTo(M[2][0], M[2][1]); c.moveTo(M[0][0], M[0][1]); c.lineTo(M[1][0], M[1][1]); c.stroke(); } }
  // the glass: dark until it is lit; lit, its face is the film's own floor (so at full frame it is the film)
  if (poly(Q)) { ga(a); c.fillStyle = NEU('#0D100E'); c.fill(); }
  if (lit > 0.003 || s.face) actFace(cm, j, () => {
    const sw = s.sweep === undefined ? 1 : s.sweep;
    c.save(); if (sw < 1) { c.beginPath(); c.rect(-10, -10, 1620 * sw + 10, 920); c.clip(); }
    if (lit > 0.003) backdrop(cl(lit) * GA * a);
    c.restore();
    if (s.face) withAlpha(a, s.face);
    if (s.dim) { ga(a * s.dim); c.fillStyle = NEU('#0A0E0B'); c.fillRect(-10, -10, 1620, 920); }
    // the power-on edge: a bright teal line that runs across the glass
    if (sw > 0 && sw < 1) { const x = 1600 * sw, g = c.createLinearGradient(x - 260, 0, x, 0); g.addColorStop(0, rgba(COL.teal, 0)); g.addColorStop(1, rgba(COL.teal, 0.28));
      ga(a); c.fillStyle = g; c.fillRect(x - 260, 0, 260, 900); ga(a); c.fillStyle = COL.brandHi; c.fillRect(x - 3, 0, 6, 900); }
  });
  // the rim: a bright line (and a glow when lit); a screen that fills the frame shows none
  const ra = a * (s.rimA === undefined ? 1 : s.rimA);
  if (ra > 0.003) { const pts = Q.concat([Q[0]]); glowLine(pts, rim, 1.6, ra * (0.7 + 0.3 * lit), lit > 0.5 ? 5 : 2.6); }
  // the nameplate: on the screen's own plane, above its inner edge
  if (s.name && s.nameA > 0.003) {
    const right = s.side === 'right', lx = right ? 1590 : 10;
    actFace(cm, j, () => {
      mtext(s.kick, lx, -150, { size: 40, weight: 500, fam: SANS, color: COL.soft, t0: s.nameT, align: right ? 'right' : 'left', st: 0.03, alpha: s.nameA }, T);
      mtext(s.name, lx, -62, { size: 70, weight: 500, fam: DISP, ls: -1, color: COL.fg, t0: s.nameT + 0.1, align: right ? 'right' : 'left', alpha: s.nameA }, T);
    }, false);
  }
}
// makeAct(k, o): the switch into part k (0-based). o.face(u): the last frame of part k - 1, in its own frame (without the carried
// object); o.carry: the object that leads the move (drawn at a screen point, radius, alpha, time); o.tag: its label on the new screen
function makeAct(k, o = {}) {
  const L = 5.4, PULL = [0, 2.6], PAN = [2.25, 3.7], POW = [3.05, 3.85], TT = 3.75, DH = 27, PH = 0.07;
  const P0 = actPhi(k - 1), P1 = actPhi(k);
  const rest = u => restClock(u, [L], 0.7);
  function camK(u) {
    const e = pr(u, PULL[0], PULL[1]), d = ACT.FILL + (DH - ACT.FILL) * wind(e, 0.02), p = PH * eio3(e);
    const g = pr(u, PAN[0], PAN[1]), phi = lp(P0, P1, wind(g, 0.06)), swell = 3 * Math.sin(Math.PI * eio2(g));
    return hallK(phi, d + swell, p);
  }
  // the carried object's flight: off the old screen, across the gap in front of the wall, onto the new one (it leads the camera)
  const FL = [2.4, 3.55], A0 = actPt(k - 1, 800, 450, 0.06), A3 = actPt(k, 800, 610, 0.06);
  const A1 = actPt(k - 1, 1100, 420, 5), A2 = actPt(k, 500, 560, 5);
  const bez = (t) => { const s = 1 - t; return [0, 1, 2].map(i => s * s * s * A0[i] + 3 * s * s * t * A1[i] + 3 * s * t * t * A2[i] + t * t * t * A3[i]); };
  const carryAt = u => bez(eio3(pr(u, FL[0], FL[1])));
  function state(u) {
    const pan = pr(u, PAN[0], PAN[1]), pw = pr(u, POW[0], POW[1]), ru = rest(u);
    return j => {
      const base = { lit: 0, rim: NEU('#8E9890'), rimA: 0.75 };
      if (j < k - 1 || (j === k - 1)) {
        const cur = j === k - 1;
        return { lit: cur ? 1 : 1, dim: cur ? 0.55 * eio2(pan) : 0.55, rim: NEU('#B4BCB6'), rimA: cur ? cl((camK(u).d - ACT.FILL - 0.02) / 1.2) : 0.8,
          face: cur && o.face ? () => o.face(u) : null, kick: 'Part ' + (j + 1), name: ACT_NAMES[j], nameA: 1, nameT: cur ? PAN[0] + 0.35 : -9, side: 'right' };
      }
      if (j === k) return { lit: 1, sweep: eio2(pw), rim: mix(NEU('#8E9890'), BRH('#7DD08A'), pw), rimA: 0.75 + 0.25 * pw,
        face: () => {
          mtext('Part ' + (k + 1), 800, 330, { size: 44, weight: 500, fam: SANS, color: COL.soft, t0: TT, align: 'center', st: 0.03 }, u);
          mtext(ACT_NAMES[k], 800, 470, { size: 136, weight: 500, fam: DISP, ls: -2.4, t0: TT + 0.1, align: 'center', st: 0.06 }, u);
          if (o.tag) line(decode(o.tag, u, FL[1] + 0.1, 0.5, 3), 800, 676, Object.assign(mono(28, COL.soft, 6), { align: 'center' }));
        } };
      return base;
    };
  }
  function draw(u) {
    const ku = Math.min(u, L), cm = orbitCam(camK(ku)), sp_ = Math.abs(camK(ku + 0.02).y - camK(ku - 0.02).y) / 0.04;
    const ghosts = sp_ > 0.25 ? [1, 2, 3, 4].map(i => [orbitCam(camK(ku - 0.018 * i)), 0.16 * cl((sp_ - 0.25) / 0.6) * (1 - i / 5)]) : null;
    actHall(cm, state(ku), rest(ku), { upto: k, ghosts });
    if (o.carry) {
      const w = u < FL[0] ? A0 : carryAt(ku), p = cm.P(w);
      if (p) {
        // a short comet trail while it flies
        if (u > FL[0] && u < FL[1] + 0.2) { const pts = []; for (let i = 0; i <= 12; i++) { const q = cm.P(carryAt(ku - 0.022 * i)); if (q) pts.push(q); } glowLine(pts, COL.orange, 2.2, 0.8 * (1 - pr(u, FL[1], FL[1] + 0.2)), 3); }
        o.carry(p[0], p[1], Math.max(4.6, 7 * ACT.FILL / (p[2] + 0.06)), 1, rest(ku));
      }
    }
  }
  return { id: 'act' + (k + 1), L, marks: [L], draw, camK, state, hold: () => camK(L), P1, carryEnd: A3, rest, k, tag: o.tag };
}

// the next part's first scene enters through the switch: from the switch's hold the camera pushes into screen k until it fills
// the frame (distance ACT.FILL, square on), the part title leaves upward, the carried tag fades, and the new world comes up
// inside the screen. world(u) draws the new scene's world in frame pixels (as if full frame). Call it for u < ENT, then return.
// Returns the hall camera, so the caller can draw the carried object gliding from the title card to its place in the world:
// hcm.P(actPt(k, x, y, 0.06)) for a point (x, y) of the frame.
function enterPart(Sact, u, ENT, world) {
  const k = Sact.k, e = eio3(pr(u, 0, ENT)), H = Sact.hold(), hk = Object.assign({}, H, { d: lp(H.d, ACT.FILL, e), p: lp(H.p, 0, e) });
  const hcm = orbitCam(hk), st0 = Sact.state(Sact.L);
  actHall(hcm, j => {
    if (j !== k) return st0(j);
    return { lit: 1, rim: BRH('#7DD08A'), rimA: cl((hk.d - ACT.FILL - 0.02) / 1.5), face: () => {
      withAlpha(pr(u, 0.2, 0.95), () => world(u));
      mtext('Part ' + (k + 1), 800, 330, { size: 44, weight: 500, fam: SANS, color: COL.soft, t0: -9, t1: 0, align: 'center', st: 0.03 }, u);
      mtext(ACT_NAMES[k], 800, 470, { size: 136, weight: 500, fam: DISP, ls: -2.4, t0: -9, t1: 0.04, align: 'center', st: 0.06 }, u);
      if (Sact.tag) line(Sact.tag, 800, 676, Object.assign(mono(28, COL.soft, 6), { align: 'center', alpha: 1 - pr(u, 0.1, 0.45) }));
    } };
  }, Sact.rest(Sact.L) + u, { upto: k });
  return hcm;
}
