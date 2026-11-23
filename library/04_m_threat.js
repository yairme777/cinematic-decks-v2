/* ===== LIB.threat: "machine speed" (problem) =====
   Source: soc-platform-deck.html, S_THREAT ("Why now · AI and the adversary", from an adversary slide).
   One continuous 3D shot, one protagonist: an AI agent (an orange core in a ring of particles); the camera plays witness.
   Wake: an extreme close-up of the core, pulsing like a clock; a slow pull-back shows it over a field of code running to the
   horizon. Discover: a scan wave races across the field and flaws spike up everywhere; the core locks onto one and dives.
   Exploit: a stopwatch draws itself on the floor round the flaw; the hand stops short of 15 minutes and the flaw ignites.
   Evade: the launch; the camera chases it through two shields, each punched open. Spread: it strikes one component, the
   camera cranes up on a cone of hundreds that depend on it, and every one is hit at once. Execute: agents run through the
   cone and out; the slowest move, a long pull-back, shows the whole run, and the headline lands. Every fact lands in a hold,
   on a callout attached to its object.
   Proves: attacks now move at machine speed, from discovery to exfiltration. Tempo: fast moments (scan, chase, bloom) carry
   feeling, calm holds carry the facts; the clock eases to rest into each hold.
   Holds: 3 (the weaponised flaw at 8.7, the supply-chain bloom at 15.1, the whole run with the headline at L 22.1).
   Entry: 1.0 s (the scene opens on black: its own core fades in over the previous frame).
   opts: kicker, headline (string or [line, line]), agent (the core's chip), shields ([two names], near first),
         disclosed, clock (the stopwatch labels), callouts ([five { name, facts: [two lines] }]: discovery, exploitation,
         evasion, supply chain, execution)
   Exports: probe(u, pts), probeK(k, pts), pathPts(), anchors() (world points and their screen positions, for overlays).
   Usage: LIB.threat({ headline: ['Flaws become attacks', 'at machine speed.'] })
   The figures are the source slide's (say so in the notes). */
libModule('threat', {
  name: 'Machine speed', category: 'problem', proves: 'AI-driven attacks run from discovery to exfiltration at machine speed',
  best: 'Why now, AI and the adversary, zero-days, supply-chain risk, the case for automated response',
  opts: { kicker: 'small line over the headline', headline: 'one or two lines, 7 words or fewer', agent: 'the AI core chip',
          shields: '[two defence names] the chase punches through', disclosed: 'stopwatch start label', clock: 'stopwatch stop label',
          callouts: '[five { name, facts: [2 lines] }] discovery, exploitation, evasion, supply chain, execution' },
}, (opts) => {
  const o = Object.assign({ id: 'threat', kicker: 'AI and the adversary', headline: ['Flaws become attacks', 'at machine speed.'],
    agent: 'Frontier AI', shields: ['Endpoint protection', 'OS protection'], disclosed: 'Disclosed', clock: '15 min',
    callouts: [
      { name: 'Zero-day discovery at scale', facts: ['A 27-year-old flaw', 'in “secure” OpenBSD'] },
      { name: 'Immediate exploitation', facts: ['New flaws weaponised', 'in under 15 minutes'] },
      { name: 'Defence-in-depth evasion', facts: ['Chained flaws past endpoint', 'and OS protections'] },
      { name: 'Systemic supply-chain exposure', facts: ['Hundreds of open-source', 'components hit at once'] },
      { name: 'End-to-end attack execution', facts: ['AI agents ran access to', 'exfiltration on their own'] }] }, opts);
  const CO = o.callouts;
  const L = 22.1, TTL = 18.6, H1 = 8.7, H2 = 15.1;
  const ATK = COL.orange, LIT = NEU('#D0D5D1'), RIM = NEU('#9AA49C');
  const F = [-6, 0, 6], FH = 1.3, FT = [-6, -1.3, 6], C0 = [-9.5, -4.4, 11.5], GY = -2.4, GZ = 6, RC = 1.35, T = [8, GY, GZ];
  const GATES = [{ x: 1.2, r: 2.2, name: o.shields[0] }, { x: 3.8, r: 1.6, name: o.shields[1] }];
  const SCAN = 3.45, LOCK = 4.35, DIVE0 = 4.7, DIVE1 = 5.75, CLK0 = 6.0, CLK1 = 7.05, ARM = 7.2, WIND = 8.95, GO = 9.25, HIT = 11.2, BLOOM = 13.35, RUN = 15.35;
  const fog = Z => cl((74 - Z) / 46);
  // the idle clock (the agent's spin and beat): it eases to a stop at each hold and picks up again after, so a held frame is at rest
  const amb = u => restClock(u, [H1, H2], 0.8);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const lp3 = (a, b, e) => [lp(a[0], b[0], e), lp(a[1], b[1], e), lp(a[2], b[2], e)];
  const bez3 = (p0, p1, p2, p3, t) => { const s = 1 - t; return [0, 1, 2].map(i => s * s * s * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t * t * t * p3[i]); };
  const ok = p => p && p[2] > 0.4;
  // draw a world polyline, broken wherever a point is behind the lens
  function path3(cm, pts, col, lw, a, glow) {
    let run = [];
    const flush = () => { if (run.length > 1) (glow ? glowLine(run, col, lw, a, glow) : (ga(a), c.strokeStyle = col, c.lineWidth = lw, c.beginPath(), run.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))), c.stroke())); run = []; };
    for (const w of pts) { const p = cm.P(w); if (ok(p) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000) run.push(p); else flush(); }
    flush();
  }

  /* ---------- the world ---------- */
  // the field of code: rows of tokens on the floor, with indents and blank lines, out to the horizon
  const ROWS = [];
  for (let r = 0; r < 104; r++) {
    const z = -7 + r * 0.56; if (hs(r, 9) < 0.09) continue;
    const toks = []; let x = -36 + Math.floor(hs(r, 2) * 4) * 0.75;
    while (x < 27) { const w = 0.25 + 1.15 * hs(r, x * 3.1); toks.push([x, x + w]); x += w + 0.33 + (hs(r + 3, x) < 0.05 ? 2.6 : 0); }
    ROWS.push({ z, toks: toks.map((t, j) => t.concat([hs(r * 3 + j, 4.4)])) });
  }
  // the flaws the scan will find: hundreds, on the code, never under the shields or the components
  const SC = [C0[0], 0, C0[2]], spT = (x, z) => SCAN + 0.06 + Math.hypot(x - SC[0], z - SC[2]) / 40;
  const SPK = [];
  for (let i = 0; SPK.length < 320 && i < 2000; i++) {
    const R = ROWS[Math.floor(hs(i, 1) * ROWS.length)], t = R.toks[Math.floor(hs(i, 2) * R.toks.length)], x = (t[0] + t[1]) / 2;
    if (x > 5 || Math.hypot(x - F[0], R.z - F[2]) < 2.2) continue;
    SPK.push({ x, z: R.z, h: 0.2 + 0.32 * hs(i, 3), t: spT(x, R.z) });
  }
  // the launch: up out of the flaw, level, then straight through both shields into the first component
  const LP = []; for (let i = 0; i <= 40; i++) LP.push(bez3(FT, [F[0] + 0.4, -FH - 1.8, F[2]], [-3.6, GY, GZ], [-1.6, GY, GZ], i / 40)); LP.push(T);
  const LC = [0]; for (let i = 1; i < LP.length; i++) LC.push(LC[i - 1] + Math.hypot(LP[i][0] - LP[i - 1][0], LP[i][1] - LP[i - 1][1], LP[i][2] - LP[i - 1][2]));
  const LEN = LC[LC.length - 1];
  const onPath = s => { s = cl(s, 0, LEN); let i = 1; while (i < LC.length - 1 && LC[i] < s) i++; return lp3(LP[i - 1], LP[i], (s - LC[i - 1]) / (LC[i] - LC[i - 1] || 1)); };
  const sAt = u => { const x = pr(u, GO, HIT); return LEN * (0.25 * x + 0.75 * x * x); };          // it accelerates all the way in
  const tAtS = s => GO + (HIT - GO) * (-0.25 + Math.sqrt(0.0625 + 3 * s / LEN)) / 1.5;
  GATES.forEach(g => { g.t = tAtS(LC[LC.length - 2] + (g.x - LP[LP.length - 2][0])); });
  // the components: a cone of dependants opening out from the first one, tier by tier
  const TIERS = [1, 10, 22, 36, 52, 70], NODES = [{ p: T, k: 0, par: [], h: 0 }];
  for (let k = 1; k < TIERS.length; k++) {
    const n = TIERS[k], rz = 0.9 + 1.2 * k, ry = Math.min(0.7 + 0.45 * k, 1.95), x0 = T[0] + 2.7 * k, prev = NODES.filter(q => q.k === k - 1);
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt((i + 0.5) / n), th = i * 2.39996 + k * 0.7, p = [x0 + 0.7 * (hs(k, i) - 0.5), GY + ry * r * Math.sin(th), GZ + rz * r * Math.cos(th)];
      const near = prev.map(q => [Math.hypot(q.p[1] - p[1], q.p[2] - p[2]), NODES.indexOf(q)]).sort((a, b) => a[0] - b[0]);
      const par = [near[0][1]].concat(near.length > 1 && hs(k + 5, i) < 0.45 ? [near[1][1]] : []);
      NODES.push({ p, k, par, h: hs(k + 9, i) });
    }
  }
  NODES.forEach(n => { n.t = n.k === 0 ? HIT : BLOOM + 0.075 * n.k + 0.05 * n.h; });
  const KIDS = NODES.map(() => []); NODES.forEach((n, i) => n.par.forEach(j => KIDS[j].push(i)));
  // the agents that finish the job: through the cone (access, movement, collection), then out (exfiltration)
  const AGENTS = [];
  NODES.forEach((n, i) => { if (n.k !== 3 || AGENTS.length >= 8 || n.h < 0.35) return; const a = KIDS[i][0]; if (a === undefined || !KIDS[a].length) return; const b = KIDS[a][0];
    const P = NODES[b].p, j = AGENTS.length, E = [P[0] + 6 + 3 * hs(j, 1), -9.5 - 2.5 * hs(j, 2), P[2] - 2 + 4 * hs(j, 3)];
    const arc = []; for (let s = 0; s <= 24; s++) arc.push(bez3(P, [P[0] + 0.8, P[1] - 3.6, P[2]], [E[0] - 2.4, E[1] + 1.2, E[2]], E, s / 24));
    AGENTS.push({ hops: [n.p, NODES[a].p, P], arc, t: RUN + 0.36 * j }); });

  /* ---------- the camera: an orbit about a target (target, distance, pitch, yaw, focal length) ---------- */
  function orbit(k) { const f = [Math.sin(k.y) * Math.cos(k.p), Math.sin(k.p), Math.cos(k.y) * Math.cos(k.p)]; return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.p, k.f); }
  const mixK = (A, B, e) => ({ t: lp3(A.t, B.t, e), d: lp(A.d, B.d, e), p: lp(A.p, B.p, e), y: lp(A.y, B.y, e), f: lp(A.f, B.f, e) });
  const K = {
    close: { t: C0, d: 2.1, p: 0.18, y: 0.55, f: 1150 },
    wide: { t: [-7.5, -1.4, 15], d: 21, p: 0.4, y: 0.28, f: 1150 },
    flaw: { t: [-5.6, -0.9, 6.0], d: 7.2, p: 0.5, y: 0.2, f: 1150 },
    lat: { t: [8, -1.6, 6.2], d: 22, p: 0.32, y: 0.75, f: 1150 },
    fin: { t: [5.5, -1.6, 6], d: 25, p: 0.34, y: 0.85, f: 1150 },
  };
  const chase = u => ({ t: add(onPath(sAt(u)), [1.0, 0, 0]), d: 4.0, p: 0.1, y: 1.47, f: 1050 });
  const dK = (k, d) => Object.assign({}, k, { d });
  function camK(u) {
    if (u < 0.9) return dK(K.close, lp(2.1, 2.25, eo2(pr(u, 0, 0.9))));
    if (u < 3.4) return mixK(dK(K.close, 2.25), K.wide, eio3(pr(u, 0.9, 3.4)));                      // the reveal: slow
    if (u < 4.65) return dK(K.wide, lp(21, 20.3, eio2(pr(u, 3.4, 4.65))));
    if (u < 6.4) return mixK(dK(K.wide, 20.3), K.flaw, eio3(pr(u, 4.65, 6.4)));                       // look closer: after the dive
    const flaw = dK(K.flaw, lp(7.2, 6.8, eio3(pr(u, 6.4, H1))));
    if (u < WIND) return flaw;
    if (u < GO + 0.55) return mixK(flaw, chase(u), eio2(pr(u, WIND, GO + 0.55)));                     // swing in behind it
    if (u < HIT) return chase(u);
    if (u < HIT + 1.9) return mixK(chase(HIT), K.lat, eio3(pr(u, HIT, HIT + 1.9)));                             // the context: pull back, crane up
    const lat = dK(K.lat, lp(22, 21.5, eio3(pr(u, HIT + 1.9, H2))));
    if (u < H2) return lat;
    if (u < H2 + 4.2) return mixK(lat, K.fin, eio3(pr(u, H2, H2 + 4.2)));                                     // the whole run, in one view
    return dK(K.fin, lp(25, 24.5, eio2(pr(u, H2 + 4.2, L))));
  }

  /* ---------- the pieces ---------- */
  // syntax colours, as code reads in an editor: identifiers, keywords, types, strings
  const SYN = [['#8EA6C2', 0, 0.58], ['#6FA8F5', 0.58, 0.74], ['#B39AF2', 0.74, 0.86], ['#5FD0B8', 0.86, 1.01]];
  function field(cm, a) {
    c.lineCap = 'butt'; c.lineWidth = 1.25;
    for (const R of ROWS) {
      const pm = cm.P([cm.pos[0] + 6, 0, R.z]); if (!ok(pm)) continue;
      const fa = a * fog(pm[2]) * cl((50 - R.z) / 14) * 0.55; if (fa <= 0.01) continue;
      const Q = R.toks.map(t => [cm.P([t[0], 0, R.z]), cm.P([t[1], 0, R.z]), t[2]]);
      for (const [col, h0, h1] of SYN) {
        ga(fa); c.strokeStyle = col; c.beginPath();
        for (const [p, q, h] of Q) { if (h < h0 || h >= h1 || !ok(p) || !ok(q)) continue; c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
        c.stroke();
      }
    }
  }
  function spike(cm, x, z, h, a, col, cs) {
    const b = cm.P([x, 0, z]), t = cm.P([x, -h, z]); if (!ok(b) || !ok(t)) return;
    const fa = a * fog(b[2]); if (fa < 0.01) return;
    ga(fa * 0.85); c.strokeStyle = col; c.lineWidth = 1.3; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(t[0], t[1]); c.stroke();
    cross(t[0], t[1], Math.max(1.6, cs * cm.f / t[2]), fa, 1.6);
  }
  function scan(cm, u) {
    // the wind-up: a beam gathers under the agent; the snap: a wave runs out across the field
    const bm = Math.sin(Math.PI * pr(u, SCAN - 0.45, SCAN + 0.35));
    if (bm > 0) { const p = cm.P(C0), q = cm.P(SC); if (ok(p) && ok(q)) { glowLine([p, q], '#FFD4D9', 1.6, bm * 0.8, 5); dot(q[0], q[1], 5, '#FFFFFF', bm, 4); } }
    const w = 44 * eo2(pr(u, SCAN, SCAN + 1.1)), wa = 1 - pr(u, SCAN + 0.45, SCAN + 1.1);
    if (w > 0.05 && wa > 0) for (const [rr, al] of [[w, 1], [w * 0.82, 0.35]]) {
      const pts = []; for (let j = 0; j <= 120; j++) { const t = j / 120 * TAU; pts.push([SC[0] + rr * Math.cos(t), 0, SC[2] + rr * Math.sin(t)]); }
      path3(cm, pts, '#DDF6FF', 1.6, wa * al, 4);
    }
  }
  function flaw(cm, u, a) {
    const h = FH * eo3(pr(u, spT(F[0], F[2]), spT(F[0], F[2]) + 0.45)); if (h <= 0.01) return;
    const armed = pr(u, ARM, ARM + 0.2), b = cm.P(F), t = cm.P([F[0], -h, F[2]]); if (!ok(b) || !ok(t)) return;
    glowLine([b, t], mix(COL.red, ATK, armed), 2.4, a, 3);
    if (armed < 1) cross(t[0], t[1], 0.09 * cm.f / t[2], a * (1 - armed), 2.2);
    // the lock: corner brackets that close in on it
    const lk = pr(u, LOCK, LOCK + 0.3), lo = 1 - pr(u, DIVE1, DIVE1 + 0.3);
    if (lk > 0 && lo > 0) { const s = lp(46, 16, eo3(lk)) * (cm.f / t[2]) / 60 + 6; ga(a * lk * lo); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.6; c.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(t[0] + sx * s, t[1] + sy * s * 0.6); c.lineTo(t[0] + sx * s, t[1] + sy * (s - 7)); c.moveTo(t[0] + sx * s, t[1] + sy * s); c.lineTo(t[0] + sx * (s - 7), t[1] + sy * s); }
      c.stroke(); }
    // the snap: weaponised
    const fl = pr(u, ARM, ARM + 0.7);
    if (fl > 0 && fl < 1) { ringAt(t[0], t[1], 10 + 60 * eo3(fl), ATK, a * (1 - fl), 2); const g = c.createRadialGradient(t[0], t[1], 0, t[0], t[1], 90); g.addColorStop(0, rgba(ATK, 0.5 * (1 - fl))); g.addColorStop(1, rgba(ATK, 0)); ga(a); c.fillStyle = g; c.beginPath(); c.arc(t[0], t[1], 90, 0, TAU); c.fill(); }
  }
  function planeLabel(cm, o, ux, vy, s, size, fn) {
    const O = cm.P(o), U = cm.P(add(o, ux.map(v => v * s))), V = cm.P(add(o, vy.map(v => v * s))); if (!ok(O) || !ok(U) || !ok(V)) return;
    const lu = Math.hypot(U[0] - O[0], U[1] - O[1]), lv = Math.hypot(V[0] - O[0], V[1] - O[1]), sn = Math.abs((U[0] - O[0]) * (V[1] - O[1]) - (U[1] - O[1]) * (V[0] - O[0])) / (lu * lv || 1);
    const px = size * Math.min(lu, lv), a = cl((px - 9) / 3) * cl((70 - px) / 20) * cl((sn - 0.3) / 0.2);
    if (a > 0.01) withAlpha(a, () => { c.save(); planeXf(O, U, V); fn(); c.restore(); });
  }
  const onFloor = (cm, x, z, s, fn) => planeLabel(cm, [x, 0, z], [1, 0, 0], [0, 0, -1], s, 16, fn);
  function clock(cm, u, a) {
    const ca = eo3(pr(u, CLK0 - 0.4, CLK0)) * a; if (ca <= 0.003) return;
    const P = (th, r = RC) => [F[0] + r * Math.sin(th), 0, F[2] + r * Math.cos(th)];
    const face = []; for (let j = 0; j <= 96; j++) face.push(P(j / 96 * TAU * ca));
    path3(cm, face, LIT, 1.5, ca * 0.9, 2.6);
    ga(ca * 0.8); c.strokeStyle = RIM; c.lineWidth = 1; c.beginPath();
    for (let j = 0; j < 60; j++) { const th = j / 60 * TAU, l = j % 15 === 0 ? 0.24 : j % 5 === 0 ? 0.14 : 0.07, p = cm.P(P(th, RC + 0.06)), q = cm.P(P(th, RC + 0.06 + l)); if (ok(p) && ok(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
    c.stroke();
    // the hand: from disclosure, round to just short of fifteen minutes
    const f = (14 / 60) * eio3(pr(u, CLK0 + 0.1, CLK1)), th1 = f * TAU;
    if (f > 0.001) {
      const sec = [F]; for (let j = 0; j <= 30; j++) sec.push(P(th1 * j / 30, RC - 0.04));
      const q = sec.map(w => cm.P(w)); if (q.every(ok)) { ga(ca * 0.26); c.fillStyle = ATK; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); }
      path3(cm, [F, P(th1, RC - 0.04)], ATK, 2.2, ca, 3);
      const hp = cm.P(P(th1, RC)); if (ok(hp)) dot(hp[0], hp[1], 4, '#FFFFFF', ca, 3);
    }
    const s = 0.0115;
    onFloor(cm, F[0] - 0.22, F[2] + RC + 0.12, s, () => line(o.disclosed, 0, 0, { size: 16, weight: 600, fam: SANS, color: COL.soft, align: 'right', alpha: ca }));
    onFloor(cm, F[0] + RC + 0.42, F[2] + 0.06, s, () => line(o.clock, 0, 0, { size: 16, weight: 600, fam: SANS, color: '#FFFFFF', alpha: ca }));
  }
  function gate(cm, g, u, a) {
    const ga_ = a * eo3(pr(u, WIND, WIND + 0.75)); if (ga_ <= 0.003) return;
    const P = (th, r) => [g.x, GY + r * Math.sin(th), GZ + r * Math.cos(th)];
    const hit = pr(u, g.t - 0.02, g.t + 0.2), hr = (0.95 * g.r / 2.2) * eo3(hit), fl = u >= g.t ? 1 - pr(u, g.t, g.t + 0.6) : 0;
    const rim = []; for (let j = 0; j <= 96; j++) rim.push(P(j / 96 * TAU, g.r));
    const rp = rim.map(w => cm.P(w)), all = rp.every(p => ok(p) && Math.abs(p[0]) < 5000);
    // the shield: a faint membrane, punched open where the chain went through
    if (all) {
      const cz = cm.P([g.x, GY, GZ]), fogA = fog(rp[0][2]) * (ok(cz) ? cl((cz[2] - 1.2) / 2.5) : 0);
      ga(ga_ * 0.1 * fogA); c.fillStyle = '#7FD8F0'; c.beginPath(); rp.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      if (hr > 0.01) { const hp = []; for (let j = 0; j <= 64; j++) hp.push(cm.P(P(-j / 64 * TAU, hr * (1 + 0.05 * Math.sin(j * 0.98 * 5))))); if (hp.every(ok)) { hp.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); } }
      c.fill('evenodd');
      ga(ga_ * 0.5 * fogA); c.strokeStyle = '#9FDDEE'; c.lineWidth = 1; c.beginPath();
      for (let j = 0; j < 72; j++) { const th = j / 72 * TAU, p = cm.P(P(th, g.r - 0.06)), q = cm.P(P(th, g.r - (j % 6 ? 0.16 : 0.3))); if (ok(p) && ok(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
      c.stroke();
    }
    path3(cm, rim, mix('#BFEAF5', COL.red, fl), 2, ga_, 3 + 3 * fl);
    // the break: the hole's torn edge, in the break colour, and cracks running out from it
    if (hr > 0.01) {
      const edge = []; for (let j = 0; j <= 64; j++) edge.push(P(j / 64 * TAU, hr * (1 + 0.05 * Math.sin(j / 64 * TAU * 5))));
      const cz1 = cm.P([g.x, GY, GZ]);
      path3(cm, edge, COL.red, 2, ga_ * (ok(cz1) ? cl((cz1[2] - 1.2) / 2) : 0), 2.6);
      const cz2 = cm.P([g.x, GY, GZ]);
      if (ok(cz2) && cz2[2] > 2.5) for (let j = 0; j < 9; j++) { const th = j / 9 * TAU + hs(j, g.x), l = (0.18 + 0.3 * hs(j, 2)) * eo3(hit); path3(cm, [P(th, hr), P(th + 0.08, hr + l * 0.6), P(th - 0.04, hr + l)], COL.red, 1.3, ga_ * 0.9); }
    }
    // its name, on the shield's own plane, above the rim
    planeLabel(cm, [g.x, GY - g.r - 0.16, GZ], [0, 0, -1], [0, 1, 0], 0.0125, 17, () => line(g.name, 0, 0, { size: 17, weight: 600, fam: SANS, color: '#FFFFFF', align: 'center', alpha: ga_ }));
  }
  // the AI agent: an orange core in a ring of particles that gathers as we pull back; it beats like a clock
  function core(cm, st, u, a, form) {
    const p = cm.P(st.p); if (!ok(p)) return;
    const k = cm.f / p[2], R = st.sz * k, beat = Math.pow(Math.max(0, Math.sin(u * 4.4)), 6);
    const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 1.7); g.addColorStop(0, rgba(ATK, 0.34)); g.addColorStop(0.45, rgba(ATK, 0.1)); g.addColorStop(1, rgba(ATK, 0));
    ga(a); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], R * 1.7, 0, TAU); c.fill();
    particleRing(p[0], p[1], R, 140, u, form, a, { cols: ['#FFFFFF', '#FFC9CF', ATK, '#FF8F7E'], gap: 0.05, spread: 0.24, spin: 0.22 });
    const da = a * form;
    if (R > 14) {
      ticks(p[0], p[1], R * 0.62, 72, Math.max(2, R * 0.03), da * 0.75, '#FFB8C0', u * 0.15);
      c.lineCap = 'round';
      for (const [rr, n, sp, lw] of [[0.5, 3, 0.9, 2.2], [0.4, 2, -1.4, 1.6]]) for (let j = 0; j < n; j++) {
        const t0 = u * sp + j * TAU / n; ga(da * 0.95); c.strokeStyle = j ? '#FFD0D6' : ATK; c.lineWidth = Math.max(1.2, lw * R / 160);
        c.beginPath(); c.arc(p[0], p[1], R * rr, t0, t0 + TAU / n * 0.62); c.stroke();
      }
      c.lineCap = 'butt';
    }
    const r0 = Math.max(3, R * 0.11 * (1 + 0.1 * beat));
    dot(p[0], p[1], r0 * 1.6, ATK, a * (0.55 + 0.45 * beat), 3.6);
    const cg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r0);
    cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.45, '#FFC2C9'); cg.addColorStop(1, rgba(ATK, 0.9));
    ga(a); c.fillStyle = cg; c.beginPath(); c.arc(p[0], p[1], r0, 0, TAU); c.fill();
    const ph = (u * 1.1) % 1; ringAt(p[0], p[1], r0 * (1.5 + 2.2 * ph), ATK, a * (1 - ph) * 0.7, 1.4);
    return [p[0], p[1], R];
  }
  function coreAt(u) {
    const bob = v => [C0[0], C0[1] + 0.12 * Math.sin(v * 1.7), C0[2]], wu = Math.sin(Math.PI * pr(u, SCAN - 0.4, SCAN)) * 0.14;
    if (u < DIVE0) return { p: bob(u), sz: 0.9 * (1 - wu) };
    if (u < DIVE1) { const e = eio3(pr(u, DIVE0, DIVE1)); return { p: bez3(bob(DIVE0), [C0[0] + 0.4, C0[1] - 1.2, C0[2] - 0.5], [F[0] - 0.6, -FH - 3.2, F[2] + 1.2], FT, e), sz: lp(0.9, 0.3, e) }; }
    if (u < WIND) return { p: FT, sz: 0.3 };
    if (u < GO) return { p: add(FT, [0, 0.22 * Math.sin(Math.PI * pr(u, WIND, GO)), 0]), sz: 0.3 };
    if (u < HIT) return { p: onPath(sAt(u)), sz: 0.26 };
    return null;
  }
  function launch(cm, u, a) {
    if (u < GO) return;
    const s = sAt(Math.min(u, HIT)), pts = []; for (let i = 0; i <= 60; i++) pts.push(onPath(s * i / 60));
    path3(cm, pts, ATK, 2.4, a, 3.4);
    if (u >= HIT) return;
    // the chain: three links behind the head, the flaws it strings together
    let prev = null;
    for (let j = 1; j <= 3; j++) {
      const p = cm.P(onPath(s - 0.42 * j)); if (!ok(p)) { prev = null; continue; }
      const r = Math.min(26, 0.15 * cm.f / p[2]);
      ringAt(p[0], p[1], r, '#FFB3BC', a, 2.2);
      if (prev) { ga(a); c.strokeStyle = '#FFB3BC'; c.lineWidth = 2; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(p[0], p[1]); c.stroke(); }
      prev = p;
    }
  }
  function hexAt(x, y, r) { c.beginPath(); for (let j = 0; j < 6; j++) { const t = j / 6 * TAU + Math.PI / 6; j ? c.lineTo(x + r * Math.cos(t), y + r * Math.sin(t)) : c.moveTo(x + r * Math.cos(t), y + r * Math.sin(t)); } c.closePath(); }
  function cone(cm, u, a) {
    const la = a * eo3(pr(u, GO + 0.15, GO + 1.25)); if (la <= 0.003) return;
    const wind = pr(u, BLOOM - 0.45, BLOOM), flick = u < BLOOM ? 0.55 + 0.45 * Math.sin(u * 47) * wind : 1;
    const P = NODES.map(n => cm.P(n.p));
    // the dependencies: faint threads; lit from the root outwards in one burst
    ga(la * 0.32); c.strokeStyle = NEU('#97A199'); c.lineWidth = 1; c.beginPath();
    NODES.forEach((n, i) => n.par.forEach(j => { if (ok(P[i]) && ok(P[j]) && u < NODES[j].t) { c.moveTo(P[j][0], P[j][1]); c.lineTo(P[i][0], P[i][1]); } })); c.stroke();
    NODES.forEach((n, i) => n.par.forEach(j => {
      if (!ok(P[i]) || !ok(P[j]) || u < NODES[j].t) return; const e = eo2(pr(u, NODES[j].t, n.t));
      glowLine([P[j], [lp(P[j][0], P[i][0], e), lp(P[j][1], P[i][1], e)]], ATK, 1.3, la * 0.75 * fog(P[i][2]), 2.6);
    }));
    // the components, far to near
    const order = NODES.map((n, i) => i).filter(i => ok(P[i])).sort((i, j) => P[j][2] - P[i][2]);
    for (const i of order) {
      const n = NODES[i], p = P[i], r = Math.min(i === 0 ? 34 : 22, Math.max(2.4, 0.15 * cm.f / p[2]) * (i === 0 ? 1.5 : 1)), on = u >= n.t, fa = la * fog(p[2]) * (on ? 1 : flick);
      if (on) { const f = pr(u, n.t, n.t + 0.5); dot(p[0], p[1], r * 0.9, ATK, fa * (0.5 + 0.5 * (1 - f)), 3); if (f < 1) ringAt(p[0], p[1], r + 18 * eo3(f), '#FFFFFF', fa * (1 - f) * 0.8, 1.2); }
      hexAt(p[0], p[1], r); ga(fa); c.fillStyle = on ? mix(ATK, '#2A0E16', 0.25) : NEU('#18201A'); c.fill(); c.strokeStyle = on ? '#FFC2C9' : NEU('#C2CAC4'); c.lineWidth = 1.1; c.stroke();
    }
    // the root takes the hit first
    const hf = pr(u, HIT, HIT + 0.6); if (hf > 0 && hf < 1 && ok(P[0])) { ringAt(P[0][0], P[0][1], 14 + 70 * eo3(hf), ATK, la * (1 - hf), 2.4); }
    const bf = pr(u, BLOOM, BLOOM + 0.9); if (bf > 0 && bf < 1 && ok(P[0])) { const g = c.createRadialGradient(P[0][0], P[0][1], 0, P[0][0], P[0][1], 520 * eo3(bf)); g.addColorStop(0, rgba(ATK, 0)); g.addColorStop(0.85, rgba(ATK, 0.16 * (1 - bf))); g.addColorStop(1, rgba(ATK, 0)); ga(la); c.fillStyle = g; c.beginPath(); c.arc(P[0][0], P[0][1], 520 * eo3(bf), 0, TAU); c.fill(); }
  }
  function agents(cm, u, a) {
    for (const A of AGENTS) {
      if (u < A.t) continue;
      const hop = pr(u, A.t, A.t + 0.6) * 2, up = eio2(pr(u, A.t + 0.6, A.t + 1.7));
      const trail = [A.hops[0]]; for (let k = 0; k < 2; k++) { if (hop > k) trail.push(lp3(A.hops[k], A.hops[k + 1], cl(hop - k))); }
      path3(cm, trail, ATK, 1.8, a, 3);
      if (up > 0) {
        const n = Math.max(1, Math.round(up * 24));
        for (let j = 0; j < n; j++) path3(cm, [A.arc[j], A.arc[j + 1]], '#FF9AA6', 1.5, a * 0.85 * (1 - 0.8 * j / 24), 3);
        for (let j = 0; j < 4; j++) { const f = (u * 0.5 + j / 4 + hs(A.t, j)) % 1; if (f > up) continue; const p = cm.P(A.arc[Math.floor(f * 24)]); if (ok(p)) dot(p[0], p[1], 2.2, '#FFFFFF', a * Math.sin(Math.PI * f / Math.max(up, 0.01)), 2.4); }
      }
      const head = up > 0 ? A.arc[Math.min(24, Math.round(up * 24))] : trail[trail.length - 1], p = cm.P(head);
      if (ok(p) && up < 1) attackDot(p[0], p[1], 4.5, a * fog(p[2]), u + A.t, 0.7);
    }
  }
  // a label attached to its object: an anchor that pings, a leader line, then the words rise out of their slot
  function callout(cm, P, offs, name, fact, t0, u, a) {
    if (u < t0) return; const p = cm.P(P); if (!ok(p)) return;
    let ox = offs[0][1], oy = offs[0][2];
    for (let i = 1; i < offs.length; i++) if (u > offs[i - 1][0]) { const e = eio2(pr(u, offs[i - 1][0], offs[i][0])); ox = lp(offs[i - 1][1], offs[i][1], e); oy = lp(offs[i - 1][2], offs[i][2], e); }
    a *= cl((Math.min(p[0], SW - p[0], p[1], SH - p[1]) - 70) / 60);
    if (a <= 0.003) return;
    { const x0 = ox >= 0 ? p[0] + ox - 12 : p[0] + ox - 330; if (x0 < 480) a *= cl((812 - (p[1] + oy + 48)) / 30); }
    if (a <= 0.003) return;
    const k = eo3(pr(u, t0, t0 + 0.35)), right = ox >= 0, lx = p[0] + ox, ly = p[1] + oy, bx = right ? lx - 12 : lx + 12, facts = [].concat(fact);
    dot(p[0], p[1], 3.4, '#FFFFFF', a * k, 2.6); ringAt(p[0], p[1], 6 + 14 * (1 - k), '#FFFFFF', a * k * 0.8, 1.2);
    ga(a * 0.85); c.strokeStyle = LIT; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lp(p[0], bx, k), lp(p[1], ly - 5, k)); c.stroke();
    if (k >= 1) { ga(a); c.strokeStyle = ATK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx, ly - 19); c.lineTo(bx, ly + 9 + 19 * facts.length); c.stroke(); }
    const bw = Math.max(tw(name, { size: 18, weight: 600, fam: DISP }), ...facts.map(f => tw(f, { size: 14, weight: 500, fam: SANS }))), sx = right ? lx - 8 : lx - bw - 8;
    c.save(); c.shadowColor = rgba(NEU('#0B110D'), 0.9); c.shadowBlur = 26; ga(a * eo2(pr(u, t0 + 0.15, t0 + 0.55)) * 0.62); c.fillStyle = rgba(NEU('#0B110D'), 1); rrect(sx, ly - 22, bw + 16, 34 + 19 * facts.length, 10); c.fill(); c.restore();
    c.save(); c.shadowColor = rgba(NEU('#030604'), 0.95); c.shadowBlur = 12;
    withAlpha(a, () => {
      mtext(name, lx, ly, { size: 18, weight: 600, fam: DISP, color: '#FFFFFF', t0: t0 + 0.2, align: right ? 'left' : 'right', st: 0.04 }, u);
      facts.forEach((f, j) => mtext(f, lx, ly + 23 + 19 * j, { size: 14, weight: 500, fam: SANS, color: COL.soft, t0: t0 + 0.3 + 0.08 * j, align: right ? 'left' : 'right', st: 0.025 }, u));
    });
    c.restore();
  }

  function haze(cm, a) {
    const hy = cm.P([cm.pos[0] + 400 * Math.sin(cm.yaw), 0, cm.pos[2] + 400 * Math.cos(cm.yaw)]); if (!hy) return;
    const y = hy[1], g = c.createLinearGradient(0, y - 70, 0, y + 150);
    g.addColorStop(0, rgba(NEU('#121A14'), 0)); g.addColorStop(0.32, rgba(NEU('#121A14'), 0.92)); g.addColorStop(1, rgba(NEU('#121A14'), 0));
    ga(a); c.fillStyle = g; c.fillRect(-10, y - 70, SW + 20, 220);
  }
  function world(u, cm, a) {
    const wa = a * eo3(pr(u, 0.9, 2.6));
    field(cm, wa); haze(cm, wa);
    for (const s of SPK) { const h = s.h * eo3(pr(u, s.t, s.t + 0.3)); if (h > 0.01) spike(cm, s.x, s.z, h, wa, COL.red, 0.05); }
    scan(cm, u);
    clock(cm, u, a);
    flaw(cm, u, a);
    // the shields and the cone: the far one first
    gate(cm, GATES[1], u, a); gate(cm, GATES[0], u, a);
    const cp = cm.P(T), gp = cm.P([GATES[0].x, GY, GZ]);
    if (cp && gp && cp[2] > gp[2]) { cone(cm, u, a); launch(cm, u, a); } else { launch(cm, u, a); cone(cm, u, a); }
    agents(cm, u, a);
    // the protagonist
    const st = coreAt(u);
    if (st) {
      const ca = a * eo3(pr(u, 0.2, 0.9)), r = core(cm, st, amb(u), ca, eo3(pr(u, 0.2, 2.6)));
      const la = pr(u, 1.5, 2.0) * (1 - pr(u, DIVE0 - 0.25, DIVE0));
      if (r && la > 0) tchip(o.agent, r[0], r[1] + Math.min(r[2], 140) + 34, { size: 14, color: COL.fg, hue: ATK, key: 'agent', ls: 0.5, align: 'center', alpha: ca * la });
    }
    // what each step was, on its object
    callout(cm, FT, [[H2, -60, -70], [H2 + 1.2, 60, -50]], CO[0].name, CO[0].facts, LOCK + 0.1, u, a);
    callout(cm, [F[0] + RC * Math.sin(0.62 * Math.PI), 0, F[2] + RC * Math.cos(0.62 * Math.PI)], [[H2, 90, 40], [H2 + 4.2, 130, 20]], CO[1].name, CO[1].facts, ARM + 0.3, u, a);
    callout(cm, [GATES[0].x, GY - GATES[0].r, GZ], [[0, -50, -82]], CO[2].name, CO[2].facts, HIT + 0.9, u, a);
    callout(cm, NODES[NODES.length - 30].p, [[0, -30, -92]], CO[3].name, CO[3].facts, BLOOM + 0.3, u, a);
    if (AGENTS.length) callout(cm, AGENTS[0].arc[10], [[0, 70, 30]], CO[4].name, CO[4].facts, RUN + 1.5, u, a);
  }
  const raw = {
    id: o.id, L, marks: [H1, H2, L],
    probe(u, pts) { const cm = orbit(camK(u)); return pts.map(q => cm.P(q)); },
    probeK(k, pts) { const cm = orbit(k); return pts.map(q => cm.P(q)); },
    pathPts: () => [0.1, 0.25, 0.4, 0.55].map(f => onPath(LEN * f)),
    anchors: () => ({ F: FT, clock: [F[0] + RC * Math.sin(0.4 * Math.PI), 0, F[2] + RC * Math.cos(0.4 * Math.PI)], g1: [GATES[0].x, GY - GATES[0].r, GZ], g2: [GATES[1].x, GY - GATES[1].r, GZ], T, n30: NODES[NODES.length - 30].p, arc10: AGENTS[0] && AGENTS[0].arc[10], arcEnd: AGENTS[0] && AGENTS[0].arc[24],
      ext: (() => { const xs = NODES.map(n => n.p); return [xs.reduce((m, p) => p[0] > m[0] ? p : m), xs.reduce((m, p) => p[1] < m[1] ? p : m), xs.reduce((m, p) => p[2] > m[2] ? p : m), xs.reduce((m, p) => p[2] < m[2] ? p : m)]; })() }),
    draw(u0) {
      // into the last hold the clock slows to a stop, so the agents come to rest rather than freeze mid-run (the source's
      // drift past L belonged to its bespoke hand-over; here the frame stays put through any extraHold)
      u0 = Math.min(u0, L);
      const U1 = L - 1.6, x = pr(u0, U1, L), u = u0 <= U1 ? u0 : U1 + (L - U1) * (x - x * x / 2);
      const cm = orbit(camK(u0));
      world(u, cm, 1);
      title(o.kicker, o.headline, u0, TTL, L);
    },
  };
  return libScene(raw, o, 1.0);
});
