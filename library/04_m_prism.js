/* ===== LIB.prism: "the burst" (problem) =====
   Source: soc-platform-deck.html, S_PRISM ("04 · One attack, many investigations"; the streams idea from a data-security
   dashboard).
   An alert falls into a core: the attack, held in a ring that charges like a gauge. The core bursts into seven streams
   (ribbons in grades of the attack's red, particles flowing down them, each tagged with the tool that saw it), and each
   stream lands on its own case card: its own tool, severity, case number, owner and clock. The camera starts close and
   level on the core, then pulls back and up to see all seven cards. The clocks tick at different rates (parallel effort);
   only one card is lit at a time, so the eye isn't asked to track seven.
   Proves: one attack becomes many separate investigations. Tempo: a fall, a burst, a slow pull back, then a hold.
   Holds: 1 (the seven cards, at L). Entry: 0.9 s.
   opts: tools [[iconKey, name]] (7, one per card and stream), sev (7 severities), who (7 owner initials),
         rates (7 clock speeds), caseBase (first case number), status (the cards' state line), core (the core's label),
         kicker, headline
   Exports: world(u, a, opt), camAt(u), CAM_B, DESK (the cards' floor positions), floor(cm, a).
   Usage: LIB.prism({ tools: [['edr', 'EDR'], ...], headline: 'One attack. Seven investigations.' }) */
libModule('prism', {
  name: 'The burst', category: 'problem', proves: 'One attack, many investigations: every tool opens its own case',
  best: 'Tool sprawl in the SOC, alert fatigue, duplicated triage, swivel-chair investigations',
  opts: { tools: '[[iconKey, name]] seven tools, one per case card', sev: 'seven severities', who: 'seven owner initials',
          rates: 'seven clock speeds (parallel effort)', caseBase: 'first case number', status: 'the cards\' state line',
          core: 'the core\'s label', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'prism',
    tools: [['edr', 'EDR'], ['siem', 'SIEM'], ['ndr', 'NDR'], ['identity', 'Identity'], ['email', 'Email'], ['cloud', 'Cloud'], ['firewall', 'Firewall']],
    sev: ['Critical', 'High', 'Medium', 'Low', 'Info', 'Medium', 'High'], who: ['AK', 'MS', 'RJ', 'LT', 'NB', 'SH', 'DP'],
    rates: [1.0, 1.35, 0.8, 1.6, 0.6, 1.15, 0.9], caseBase: 4810, status: 'In progress', core: 'One attack',
    kicker: 'One attack, many investigations', headline: 'One attack. Seven investigations.' }, opts);
  const CORE = [0, -3.6, 0], CR = 0.75;
  const pick = (arr, i, d) => (arr && arr[i] !== undefined ? arr[i] : d);
  const TOOL = Array.from({ length: 7 }, (_, i) => pick(o.tools, i, ['edr', 'Tool ' + (i + 1)]));
  const SEV = Array.from({ length: 7 }, (_, i) => pick(o.sev, i, 'Medium'));
  const WHO = Array.from({ length: 7 }, (_, i) => pick(o.who, i, '··')), RATE = Array.from({ length: 7 }, (_, i) => pick(o.rates, i, 1));
  // the burst splits the attack into grades of its own red (the engine's WARM under emerald; graded from the theme's attack colour otherwise)
  const SPEC = String(COL.orange).toUpperCase() === '#F24A5E' ? WARM
    : [0.38, 0.27, 0.14, 0, -0.1, -0.2, -0.3].map(k => (k >= 0 ? mix(COL.orange, '#FFFFFF', k) : mix(COL.orange, '#000000', -k)));
  const DESK = Array.from({ length: 7 }, (_, i) => { const p = (-72 + 24 * i) * Math.PI / 180; return { x: 7.1 * Math.sin(p), z: -5.6 * Math.cos(p) + 1.6, p, yaw: -0.45 * p }; });
  const HAND = 0.9, FALL0 = 0.9, HIT = 1.55, SPLIT = 1.95, PULL0 = 2.2, PULL1 = 4.8, L = 8.8;
  const CAM_A = { pos: [0, -3.6, -7.5], pitch: 0, f: 1100 }, CAM_B = { pos: [0, -7.9, -13.0], pitch: 0.47, f: 1150 };
  function camAt(u) { const e = eio3(pr(u, PULL0, PULL1)); return cam3(CAM_A.pos.map((v, i) => lp(v, CAM_B.pos[i], e)), 0, lp(CAM_A.pitch, CAM_B.pitch, e), lp(CAM_A.f, CAM_B.f, e)); }
  function floor(cm, a) {                                    // a faint floor grid, for depth
    if (a <= 0.003) return;
    ga(a * 0.8); c.strokeStyle = NEU('#46524A'); c.lineWidth = 1;
    for (let x = -12; x <= 12; x += 1.5) { const p = cm.P([x, 0, -9]), q = cm.P([x, 0, 9]); if (p && q) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
    for (let z = -9; z <= 9; z += 1.5) { const p = cm.P([-12, 0, z]), q = cm.P([12, 0, z]); if (p && q) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
  }
  // a card's plane: local px (210 x 130, 1 px = 0.01 world) on an upright card turned a little towards the middle
  const cardP = (i, lx, ly) => { const D = DESK[i], cu = Math.cos(D.yaw), su = Math.sin(D.yaw), dx = (lx - 105) * 0.01; return [D.x + cu * dx, -0.95 + (ly - 65) * 0.01, D.z + su * dx]; };
  // the case card: a tinted card, its tool, severity, case number, owner and running clock
  function card(cm, i, u, a, lit) {
    const D = DESK[i], hue = SPEC[i], land = SPLIT + 0.35 + 0.05 * i, on = pr(u, land, land + 0.25);
    { const f = cm.P([D.x, 0, D.z]); if (f) { const r = Math.abs((cm.P([D.x + 1.5, 0, D.z]) || f)[0] - f[0]), g = c.createRadialGradient(f[0], f[1], 0, f[0], f[1], r);
      g.addColorStop(0, rgba(hue, 0.22 * (0.3 + 0.7 * on) * (0.6 + 0.4 * lit))); g.addColorStop(1, rgba(hue, 0)); ga(a); c.fillStyle = g; c.beginPath(); c.ellipse(f[0], f[1], r, r * 0.3, 0, 0, TAU); c.fill(); } }
    const o0 = cm.P(cardP(i, 0, 0)), ou = cm.P(cardP(i, 1, 0)), ov = cm.P(cardP(i, 0, 1)); if (!o0 || !ou || !ov) return;
    const ca = a * pr(u, SPLIT + 0.1 + 0.05 * i, SPLIT + 0.45 + 0.05 * i); if (ca <= 0.003) return;
    c.save(); planeXf(o0, ou, ov);
    glass(0, 0, 210, 130, 12, { alpha: ca, shadow: 16, tint: hue, tintA: 0.08 + 0.2 * lit * on, top: mix(NEU('#1D231E'), NEU('#2A322C'), lit), bot: NEU('#0C110D'), stroke: rgba(hue, 0.4 + 0.5 * lit * on) });
    withAlpha(ca, () => {
      ga(1); c.fillStyle = rgba(hue, 0.95); rrect(0, 16, 3, 98, 1.5); c.fill();
      iconTile(TOOL[i][0], 24, 24, 22, COL.fg, 1); line(TOOL[i][1], 42, 29, { size: 13, weight: 600, fam: SANS, color: COL.fg });
      tchip(SEV[i], 198, 29, { size: 11, icon: false, hue, align: 'right', pad: 5, ls: 0.2 });
      withAlpha(on, () => {
        line('Case ' + (o.caseBase + i * 7), 14, 66, { size: 19, weight: 600, fam: DISP, color: COL.fg, ls: -0.2 });
        avatar(25, 100, 11, WHO[i], hue, { halo: 0.3 * lit });
        const t = Math.max(0, u - land) * RATE[i] * 60;
        icon('clock', 49, 100, 13, mix(hue, '#FFFFFF', 0.4), { alpha: 1 });
        num(hms(t + 60 * (3 + 5 * hs(i, 4))), 60, 105, { size: 15, weight: 500, fam: SANS, color: mix(COL.soft, '#FFFFFF', lit) });
        line(o.status, 198, 104, { size: 11, weight: 500, fam: SANS, color: COL.soft, align: 'right' });
      });
    });
    c.restore();
  }
  // the core: the attack, held in a ring that charges like a gauge, dotted rings and a few particles round it (billboarded)
  function core(cm, u, a) {
    const p = cm.P(CORE), q = cm.P([CORE[0] + CR, CORE[1], CORE[2]]); if (!p || !q || a <= 0.003) return;
    const r = Math.abs(q[0] - p[0]), charge = pr(u, HIT, SPLIT), burst = pr(u, SPLIT, SPLIT + 0.35), hot = Math.max(charge, 1 - pr(u, SPLIT + 0.4, SPLIT + 2.0) * 0.6);
    const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 2.2); g.addColorStop(0, rgba(COL.orange, 0.30 * hot)); g.addColorStop(0.5, rgba(COL.orange, 0.08 * hot)); g.addColorStop(1, rgba(COL.orange, 0));
    ga(a); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r * 2.2, 0, TAU); c.fill();
    withAlpha(a, () => {
      dotRings(p[0], p[1], r * 1.25, r * 1.6, 2, 0.4, { gap: Math.max(6, r * 0.09), rot: u * 0.1 });
      ringAt(p[0], p[1], r, COL.soft, 0.5, 1.2);
      gauge(p[0], p[1], r * 0.82, charge, 1, { lw: Math.max(3, r * 0.06), c0: mix(COL.orange, '#000000', 0.63), c1: COL.orange, head: mix(COL.orange, '#FFFFFF', 0.75), track: rgba(COL.orange, 0.14) });
      particleRing(p[0], p[1], r * 1.05, 60, u, 1, 0.8, { cols: [COL.fg, COL.orange, COL.soft, SPEC[0]], gap: 0.12, spread: 0.3 });
      if (burst > 0 && burst < 1) ringAt(p[0], p[1], r * (1 + 1.4 * eo3(burst)), COL.orange, (1 - burst) * 0.9, 2);
      if (u >= HIT) attackDot(p[0], p[1], Math.max(5, r * 0.11), 1, u, 1.0);
      line(o.core, p[0] + r * 1.75, p[1] + 6, { size: Math.round(cl(r * 0.2, 15, 22)), weight: 600, fam: DISP, color: COL.fg, alpha: pr(u, HIT, HIT + 0.3) });
    });
  }
  // a stream from the core to card i (particles interpolate between path points, so none hops when the rest clock lands on one):
  // a ribbon in the card's grade of red, wide at the core and narrow at the card, particles
  // flowing down it, tagged half way with the tool that saw it
  const streamPt = (i, t) => { const D = DESK[i], tg = [D.x, -1.68, D.z], c1 = [CORE[0] + D.x * 0.35, CORE[1] + 0.5, CORE[2] + (D.z - CORE[2]) * 0.1], c2 = [tg[0], tg[1] - 1.4, tg[2]];
    const s = 1 - t; return [0, 1, 2].map(k => s * s * s * CORE[k] + 3 * s * s * t * c1[k] + 3 * s * t * t * c2[k] + t * t * t * tg[k]); };
  function streams(cm, u, a, lit) {
    for (let i = 0; i < 7; i++) {
      const t0 = SPLIT + 0.04 * i, f = eo3(pr(u, t0, t0 + 0.45)); if (f <= 0) continue;
      const N = 30, pts = []; for (let k = 0; k <= N; k++) { const p = cm.P(streamPt(i, (k / N) * f)); if (p) pts.push(p); }
      if (pts.length < 3) continue;
      const hue = SPEC[i], hi = lit === i ? 1 : 0, L_ = [], R_ = [];
      for (let k = 0; k < pts.length; k++) {
        const a_ = pts[Math.max(0, k - 1)], b_ = pts[Math.min(pts.length - 1, k + 1)], dx = b_[0] - a_[0], dy = b_[1] - a_[1], n = Math.hypot(dx, dy) || 1;
        const w = lp(16, 3, k / (pts.length - 1)) * (0.6 + 0.4 * (9.8 / pts[k][2]));
        L_.push([pts[k][0] - dy / n * w / 2, pts[k][1] + dx / n * w / 2]); R_.push([pts[k][0] + dy / n * w / 2, pts[k][1] - dx / n * w / 2]);
      }
      const g = c.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
      g.addColorStop(0, rgba(hue, 0.55)); g.addColorStop(1, rgba(hue, 0.16 + 0.2 * hi));
      ga(a * (0.75 + 0.25 * hi)); c.fillStyle = g; c.beginPath(); L_.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let k = R_.length - 1; k >= 0; k--) c.lineTo(R_[k][0], R_[k][1]); c.closePath(); c.fill();
      glowLine(pts, mix(hue, '#FFFFFF', 0.35), hi ? 1.6 : 1.0, a * (0.6 + 0.4 * hi), 3);
      if (f >= 1) for (let m = 0; m < 3; m++) { const ff = (u * 0.5 * RATE[i] + m / 3 + i * 0.17) % 1, fj = ff * (pts.length - 1), j0 = Math.min(pts.length - 2, Math.floor(fj)), fr = fj - j0, p = [lp(pts[j0][0], pts[j0 + 1][0], fr), lp(pts[j0][1], pts[j0 + 1][1], fr)]; dot(p[0], p[1], 2.4, '#FFFFFF', a * 0.9, 2.4); }
      else { const e = pts[pts.length - 1]; dot(e[0], e[1], 4, mix(hue, '#FFFFFF', 0.5), a, 2.5); }
      if (f > 0.6) { const m = pts[Math.floor(pts.length * 0.5)]; tchip(TOOL[i][1], m[0], m[1] + 4, { size: 11, key: TOOL[i][0], hue, align: 'center', pad: 5, ls: 0.2, alpha: a * pr(f, 0.6, 1) * pr(u, SPLIT + 0.5, SPLIT + 0.9) }); }
    }
  }
  const rest = u => restClock(u, [L], 0.8);
  const litAt = u => (u < SPLIT + 1.2 ? -1 : Math.floor((u - SPLIT - 1.2) / 0.55) % 7);   // one card lit at a time
  function world(u, a = 1, opt = {}) {
    const cm = opt.cm || camAt(u), lit = litAt(u), da = a * (opt.deskA === undefined ? 1 : opt.deskA);
    floor(cm, a * pr(u, PULL0, PULL1));
    core(cm, u, a * (opt.prismA === undefined ? 1 : opt.prismA));
    streams(cm, u, da, lit);
    const order = DESK.map((D, i) => ({ i, z: D.z })).sort((p, q) => q.z - p.z);
    for (const od of order) card(cm, od.i, u, da, lit === od.i ? 1 : 0);
    // the attack: red, falling with gravity into the core
    if (u >= FALL0 && u < HIT + 0.05) {
      const t = pr(u, FALL0, HIT), y = lp(-5.71, CORE[1], t * t), p = cm.P([0, y, 0]);
      if (p) dot(p[0], p[1], 13 * (1 - 0.5 * pr(u, HIT - 0.1, HIT + 0.05)), COL.orange, a, 3);
    }
    return cm;
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      // the core arrives as the alert passes up through it; the clocks, particles and lit card slow to rest into the hold
      world(rest(u), 1, { prismA: pr(u, 0.55, 1.0) });
      if (u < HAND) {                                        // the alert rises into the top of the frame, where its fall begins
        const y = lp(700, 140, eio2(pr(u, 0.15, HAND))), a = pr(u, 0.05, 0.2);
        dot(800, y, 13 * a, COL.orange, a, 3);
      }
      title(o.kicker, o.headline, u, PULL1 - 0.4, undefined);
    },
    world, camAt, CAM_B, DESK, floor,
  };
  return libScene(raw, o, HAND);
});
