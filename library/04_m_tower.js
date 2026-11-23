/* ===== LIB.tower: "the tower" (platform / solution) =====
   Source: this module (example/tower calls it): the platform's data pipeline as a tower; 46 s, 4 holds. One continuous shot.
   Message:   every source comes in, becomes one data model, feeds dozens of engines, and ends as action.
   Open:      macro on an endpoint in the agent district; its event pulses (the protagonist, the morning's 09:14 event).
   Collect:   pull back and crane up (context): a round plaza at the foot of a glass tower. Agent streams run along the
              ground, agentless arcs fall from clouds above, an on-premises collector gathers local feeds into one stream; all
              of it flows into the base. HOLD 1: "Every source. Three ways in."
   Parse:     push in (look closer) to the intake window: the protagonist's raw record. What matters stays; the rest is cut
              away (wind-up, snap) and falls as dust.
   Model:     field names change one by one to the data model's names; the record drops into its dataset stratum.
   Query:     a query types and a beam pierces every stratum at once. HOLD 2: "One data model. One language."
   Rise:      the protagonist rises in the core; the camera cranes up with it (structure), orbiting a little; floor after
              floor of engines lights, faster each time (accelerating series); the engines that see it fire into it.
   Reveal:    the slowest move: pull back and down to the whole lit tower, low three-quarter angle. HOLD 3: "Dozens of
              engines. One data set." Each floor named on a callout.
   Crown:     crane to the top: the issues raised on the way gather with the protagonist into one case; the crown's
              services light; the analyst approves.
   Act:       actions fall outside the tower back to where the data came from (agent, API, collector), each landing with a
              check. Pull back to the whole loop. HOLD 4: "From data to action."
   Teal is the platform and its AI; the protagonist keeps the attack's red; mint is done. Engine availability depends on the
   licence and add-ons: the speaker notes say so. Dataset names and the record's values are illustrative.
   Holds: 4 (H1 sources, H2 data model, H3 engines, L action). Entry: its own 0.8 s cross-dissolve from prev.
   opts: kicker, headlines [4] (a headline may be an array of lines), ways [3 x { name, facts: [...] }] (the Agent,
         Collector and Agentless callouts), datasets [5], floors [up to 7 x { name, eng: [[engine, icon], ...], hit:
         [indices the protagonist lights] }], crown [6 x [service, icon]] (the crown names them in two lines of three),
         query (the one-line query typed before HOLD 2: about 45 characters, it types at 46 characters a second),
         record ([{ n: raw field, v: value, x: its data-model name } for a row that stays, { n, v, cut: 1 } for a row parsing
         drops], top to bottom; the default has 7 rows, 4 kept and 3 cut: keep 4 kept rows, the renaming is timed for them)
   The default query and field names ('events | filter model.source.ip = ...', model.source.ip and the other model.* names)
   are an illustrative placeholder, not any product's syntax. Replace them through opts.query and opts.record with the
   presented product's documented query language and data-model fields, or keep them and say in the notes that they are
   illustrative.
   Exports: T (timing: H1, H2, H3, L, RISE0, RISE1, CROWN0, ACT0), ENGINE_COUNT.
   Cut it into deck items without changing a frame: const S = LIB.tower(); splitScene(S, [S.T.H2, S.T.H3], ['intake', 'engines', 'actions'])
   Usage: LIB.tower({ headlines: ['Every source. Three ways in.', ...] }) */
libModule('tower', {
  entry: 'own', name: 'The tower', category: 'platform', proves: 'Every source in, one data model, dozens of engines, ending as action',
  best: 'A data platform explained end to end: ingestion, normalisation, analytics engines, automation (SIEM, SOC platform, data lake)',
  opts: { kicker: 'small line over each headline', headlines: '4 headlines, one per hold', ways: '3 ingestion callouts { name, facts }',
          datasets: '5 dataset names (the strata)', floors: 'up to 7 engine floors { name, eng: [[name, icon]], hit }',
          crown: '6 automation services [name, icon]',
          query: 'the query typed at hold 2 (illustrative default: use the product\'s documented syntax)',
          record: '[{ n, v, x } kept | { n, v, cut: 1 } dropped] the record\'s rows (default 4 kept, 3 cut; illustrative model.* names)' },
}, (opts) => {
  const o = Object.assign({ id: 'tower', kicker: 'The platform · Under the hood',
    headlines: ['Every source. Three ways in.', 'One data model. One language.', ['Dozens of engines.', 'One data set.'], 'From data to action.'],
    ways: [{ name: 'Agent', facts: ['Endpoints and servers', 'Cloud workloads'] }, { name: 'Collector', facts: ['Syslog, NetFlow, Windows events, databases'] },
           { name: 'Agentless', facts: ['Cloud, SaaS, identity and email APIs'] }] }, opts);
  // ---------- timing ----------
  const OPEN = 2.4, H1 = 8.6, PUSH0 = 9.0, CUT = 11.0, MODEL0 = 12.6, MT = k => MODEL0 + 0.62 * k, DROP = 15.4, QRY0 = 16.1,
        H2 = 19.0, RISE0 = 19.4, RISE1 = 28.0, REV0 = 28.3, H3 = 33.0, CROWN0 = 33.4, GATHER = 34.6, APPR = 37.2,
        ACT0 = 38.2, DOWN = 1.5, TTL4 = 41.6, L = 46.0;
  const HOLDS = [H1, H2, H3, L];
  const flow = u => restClock(u, HOLDS, 1.0);
  const TEAL = COL.teal, MINT = COL.green, ATK = COL.orange, LIT = BRH('#CFFEDA');

  // ---------- geometry: the tower's axis is x = z = 0, the floor is y = 0 (up is -y), the front faces the camera (-z) ----------
  const at = (R, phi, y) => [R * Math.sin(phi), y, -R * Math.cos(phi)];
  const RC = 1.0, YTOP = -19.4;                                // the glass core
  const NS = 5, SY = k => -0.32 - 0.48 * k, RS = 2.6;          // dataset strata, bottom up
  const DATASETS = o.datasets || ['edr_data', 'cloud_audit_logs', 'identity_raw', 'network_raw', 'email_raw'];
  const FY = i => -4.4 - 1.95 * i, RF = 3.8;                   // the engine floors
  const FLOORS = (o.floors || [
    { name: 'Detection rules', eng: [['IOC rules', 'alert'], ['Behaviour rules', 'rule'], ['Correlation rules', 'query']], hit: [1, 2] },
    { name: 'Analytics', eng: [['Behavioural analytics', 'brain'], ['Identity threat detection', 'identity'], ['Root-cause analysis', 'branch']], hit: [0, 1, 2] },
    { name: 'Endpoint', eng: [['Prevention', 'shield'], ['Host inventory', 'edr'], ['Vulnerability assessment', 'vuln'], ['File integrity monitoring', 'file']], hit: [2] },
    { name: 'Cloud', eng: [['Cloud detection and response', 'cloud'], ['Runtime security', 'cube'], ['Cloud posture', 'exposure'], ['Data security posture', 'datalake']], hit: [0] },
    { name: 'Exposure', eng: [['Exposure management', 'gauge'], ['Attack surface management', 'radar'], ['Attack paths', 'route']], hit: [1] },
    { name: 'Email', eng: [['Email security', 'email'], ['Phishing analysis', 'brain']], hit: [0] },
    { name: 'Threat intelligence', eng: [['Threat intel management', 'intel'], ['Curated intelligence', 'agent']], hit: [0] },
  ]).slice(0, 7);
  const ENGINE_COUNT = FLOORS.reduce((n, F) => n + F.eng.length, 0);
  const YC = -18.7, RCR = 4.1;                                 // the crown
  const CROWN = o.crown || [['Cases and issues', 'case'], ['Playbooks', 'soar'], ['AI agents', 'agent'], ['Forensics', 'forensic'], ['Collaboration', 'chat'], ['Analyst approval', 'person']];

  // the plaza: three ways in
  const PHA = -0.95, PHB = 0.95, RD = 7.4;
  const AGENTS = [['Windows', 'edr', -0.24, 0.0], ['macOS', 'edr', -0.05, 0.9], ['Linux servers', 'server', 0.16, 0.2], ['Cloud workloads', 'cube', 0.02, -0.9], ['Endpoints', 'edr', -0.18, -1.1]]
    .map(([n, k, dp, dr]) => ({ n, k, p: at(RD + dr, PHA + dp, -0.02) }));
  const HERO_EP = AGENTS[0];
  const BROKER = at(RD - 0.6, PHB, -0.02);
  const ONPREM = [['Firewalls', 'firewall', -0.32], ['Windows events', 'siem', -0.12], ['NetFlow', 'ndr', 0.08], ['DNS', 'ndr', 0.26], ['Databases', 'datalake', 0.42]]
    .map(([n, k, dp]) => ({ n, k, p: at(RD + 2.6, PHB + dp, -0.02) }));
  const CLOUDS = [['Cloud APIs', 'cloud', -1.85], ['Identity', 'identity', -2.35], ['Email', 'email', 2.35], ['SaaS', 'plug', 1.85], ['Code', 'code', -2.75]]
    .map(([n, k, ph], i) => ({ n, k, p: at(9.6, ph, -6.6 - 0.5 * (i % 2)) }));
  const INTAKE = at(RS + 0.05, 0, -1.4);                       // the base's intake window (front)

  // ---------- the camera ----------
  const K = {
    macro: { t: add3(HERO_EP.p, [0.35, -0.42, 0]), d: 3.1, p: 0.2, y: -0.62, f: 1150 },
    plaza: { t: [0, -2.6, 0.2], d: 21.5, p: 0.36, y: -0.06, f: 1150 },
    intake: { t: [0, -1.55, -3.55], d: 6.2, p: 0.05, y: 0.0, f: 1150 },
    strata: { t: [0.6, -1.6, -2.0], d: 10.2, p: 0.1, y: 0.12, f: 1150 },
    tower: { t: [0, -9.8, 0], d: 34, p: -0.02, y: -0.24, f: 1150 },
    crown: { t: [0, -18.6, 0], d: 14.5, p: 0.5, y: -0.32, f: 1150 },
    fin: { t: [0.2, -9.4, 0], d: 38, p: 0.12, y: 0.16, f: 1150 },
  };
  const heroY = u => lp(SY(0), YC + 0.9, ei2(pr(u, RISE0, RISE1)) * 0.82 + 0.18 * eo2(pr(u, RISE0, RISE1)));
  const riseK = u => ({ t: [0, heroY(u) + 0.6, 0], d: 11.5, p: 0.06, y: lp(0.18, -0.42, eio2(pr(u, RISE0, RISE1))), f: 1150 });
  function camK(u) {
    if (u < OPEN) return dK(K.macro, lp(3.1, 2.86, eio2(pr(u, 0.3, OPEN))));                       // the wind-up: a small push in
    if (u < H1 + 0.4) return mixK(dK(K.macro, 2.86), K.plaza, eio3(pr(u, OPEN, H1 - 0.15)));        // pull back: what feeds it
    if (u < CUT + 0.6) return mixK(K.plaza, K.intake, eio3(pr(u, PUSH0, CUT + 0.4)));              // push in: look closer
    if (u < RISE0) return mixK(K.intake, K.strata, eio2(pr(u, DROP - 0.3, QRY0 + 1.2)));           // back a little: every stratum
    if (u < REV0) return mixK(K.strata, riseK(u), eio2(pr(u, RISE0, RISE0 + 1.6)));               // crane up with it (structure)
    if (u < CROWN0) return mixK(riseK(RISE1), K.tower, eio3(pr(u, REV0, H3 - 0.15)));             // the reveal (context)
    if (u < ACT0) return mixK(K.tower, K.crown, eio3(pr(u, CROWN0, GATHER + 1.2)));               // to the crown
    return mixK(K.crown, K.fin, eio3(pr(u, ACT0 - 0.2, L - 0.15)));                                // the whole loop
  }

  // ---------- helpers ----------
  const fog = fogAt(8, 70);
  function ring3(cm, R, y, col, lw, a, glow, a0 = 0, a1 = TAU) {
    const P = []; for (let i = 0; i <= 64; i++) { const t = lp(a0, a1, i / 64); P.push([R * Math.sin(t), y, -R * Math.cos(t)]); }
    path3(cm, P, col, lw, a, glow);
  }
  // the side of a ring nearer the camera: the half whose points are nearer than the axis
  function frontArc(cm, R, y) { const c0 = cm.P([0, y, 0]); if (!c0) return [0, TAU]; let best = 0, bz = 1e9; for (let i = 0; i < 32; i++) { const t = i / 32 * TAU, p = cm.P([R * Math.sin(t), y, -R * Math.cos(t)]); if (p && p[2] < bz) { bz = p[2]; best = t; } } return [best - Math.PI / 2, best + Math.PI / 2]; }
  const sz = (cm, p, k, lo, hi) => cl(k * cm.f / p[2], lo, hi);
  // a stream along 3D points: a faint path plus records moving along it on the rest clock
  function stream(cm, pts, col, a, n, speed, seed, w) {
    path3(cm, pts, col, 1.3, a * 0.7, 2.6);                     // the ways in are the message of hold 1: bright, not a hint
    for (let i = 0; i < n; i++) { const f = ((w * speed + i / n + hs(seed, i) * 0.07) % 1 + 1) % 1, q = pts[Math.min(pts.length - 1, Math.floor(f * (pts.length - 1)))], p = cm.P(q); if (!ok3(p)) continue;
      dot(p[0], p[1], cl(0.06 * cm.f / p[2], 1.2, 3.2), i % 5 === 0 ? '#FFFFFF' : col, a * fog(p[2]) * Math.sin(Math.PI * f), i % 5 === 0 ? 2.4 : 0); }
  }
  const curve = (A, B, lift, n = 24) => { const C1 = [lp(A[0], B[0], 0.3), Math.min(A[1], B[1]) - lift, lp(A[2], B[2], 0.3)], C2 = [lp(A[0], B[0], 0.75), Math.min(A[1], B[1]) - lift * 0.6, lp(A[2], B[2], 0.75)]; return Array.from({ length: n + 1 }, (_, i) => bez3(A, C1, C2, B, i / n)); };
  const PATHS = {
    agent: AGENTS.map(E => curve(E.p, add3(INTAKE, [-0.4, 1.2, 0]), 0.3)),
    on: ONPREM.map(S => curve(S.p, BROKER, 0.2, 12)),
    broker: curve(BROKER, add3(INTAKE, [0.5, 1.2, 0]), 0.3),
    clouds: CLOUDS.map(C => curve(C.p, at(RS, Math.sign(C.p[0]) * 0.6, -2.0), -1.8, 28)),
  };

  // ---------- the pieces ----------
  function plaza(cm, u, a) {
    // the floor: dotted rings round the tower, and a soft pool of light at its foot
    c.fillStyle = NEU('#9DA69F');
    for (const r of [4.6, 6.2, 9.2, 11.4]) { const n = Math.round(TAU * r / 0.5); for (let j = 0; j < n; j++) { const t = j / n * TAU + flow(u) * 0.01 * (r > 7 ? 1 : -1), p = cm.P([r * Math.sin(t), 0, -r * Math.cos(t)]); if (!ok3(p)) continue; const fa = a * 0.32 * fog(p[2]); if (fa < 0.02) continue; ga(fa); c.beginPath(); c.arc(p[0], p[1], cl(0.035 * cm.f / p[2], 0.6, 1.8), 0, TAU); c.fill(); } }
    const g0 = cm.P([0, 0, 0]), g1 = cm.P([RS * 2.2, 0, 0]); if (ok3(g0) && ok3(g1)) { const rr = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]), g = c.createRadialGradient(g0[0], g0[1], 0, g0[0], g0[1], rr); g.addColorStop(0, rgba(TEAL, 0.16 * a)); g.addColorStop(1, rgba(TEAL, 0)); ga(1); c.fillStyle = g; c.beginPath(); c.ellipse(g0[0], g0[1], rr, rr * Math.max(0.12, Math.sin(cm.pitch + 0.05)), 0, 0, TAU); c.fill(); }
  }
  function tile(cm, w, key, hue, a, k = 0.6, label, side = 1, hi = 44) {
    const p = cm.P(w); if (!ok3(p)) return null; const s = sz(cm, p, k, 9, hi), fa = a * fog(p[2]); if (fa <= 0.01) return p;
    iconTile(key, p[0], p[1], s, hue, fa);
    if (label && s >= 15) line(label, p[0] + side * (s * 0.5 + 8), p[1] + 5, { size: Math.round(cl(s * 0.42, 12, 16)), weight: 600, fam: SANS, color: COL.fg, align: side > 0 ? 'left' : 'right', alpha: fa * pr(s, 15, 20) });
    return p;
  }
  function sources(cm, u, a) {
    a *= 1 - 0.95 * pr(u, PUSH0, PUSH0 + 1.0) * (1 - pr(u, REV0 + 0.5, REV0 + 2.5));
    const w = flow(u), on = k => a * pr(u, 0.6 + 0.5 * k, 1.4 + 0.5 * k);
    // agent: the endpoints, their streams along the ground
    const aa = on(1);
    PATHS.agent.forEach((P, i) => stream(cm, P, '#FFB3BC', aa * (i === 0 ? 1 : 0.8), 6, 0.22 + 0.03 * i, i, w));
    AGENTS.forEach((E, i) => tile(cm, add3(E.p, [0, -0.35, 0]), E.k, i === 0 ? COL.fg : COL.fg, (i === 0 ? a : aa), 0.78, null, 1, i === 0 ? 150 : 44));
    heroEvent(cm, u, a);
    // on premises: feeds into the collector, then one stream to the base
    const ba = on(2);
    PATHS.on.forEach((P, i) => stream(cm, P, '#E9D59C', ba * 0.8, 3, 0.3, 10 + i, w));
    stream(cm, PATHS.broker, '#F2DFA8', ba, 9, 0.24, 20, w);
    ONPREM.forEach(S => tile(cm, add3(S.p, [0, -0.3, 0]), S.k, COL.fg, ba * 0.85, 0.62));
    brokerBox(cm, ba);
    // agentless: clouds above; arcs fall to the base
    const ca = on(3);
    PATHS.clouds.forEach((P, i) => stream(cm, P, BRH('#B1EABF'), ca * 0.85, 7, 0.2 + 0.02 * i, 30 + i, w));
    CLOUDS.forEach(C => { const p = tile(cm, C.p, C.k, COL.fg, ca, 0.9); if (p) { const s = sz(cm, p, 0.9, 9, 44); ga(ca * 0.25 * fog(p[2])); c.strokeStyle = BRH('#B1EABF'); c.lineWidth = 1; c.beginPath(); c.arc(p[0], p[1], s * 0.95, 0, TAU); c.stroke(); } });
  }
  function heroEvent(cm, u, a) {
    const ea = a * pr(u, 0.5, 0.9) * (1 - pr(u, OPEN + 1.4, OPEN + 2.0)); if (ea <= 0.01) return;
    const p = cm.P(add3(HERO_EP.p, [0, -0.35, 0])); if (!ok3(p)) return; const s = sz(cm, p, 0.78, 9, 150);
    tchip(decode('Event · EDR agent · WS-0142 · 09:14:08', u, 0.7, 0.6, 4), p[0] + s * 0.5 + 18, p[1] + 6, { size: cl(s * 0.12, 13, 18), key: 'alert', hue: ATK, color: COL.fg, alpha: ea, ls: 0.3 });
  }
  function brokerBox(cm, a) {
    // the collector: a small glass appliance on the plaza
    const B = BROKER, hw = 0.8, hh = 1.05, hd = 0.55, V = (x, y, z) => cm.P([B[0] + x, B[1] + y, B[2] + z]);
    const front = [V(-hw, 0, -hd), V(hw, 0, -hd), V(hw, -hh, -hd), V(-hw, -hh, -hd)], top = [V(-hw, -hh, -hd), V(hw, -hh, -hd), V(hw, -hh, hd), V(-hw, -hh, hd)];
    if (!front.every(ok3)) return;
    glassPoly(top, { alpha: a, top: NEU('#313832'), bot: NEU('#252C26'), stroke: rgba('#E9D59C', 0.7) });
    glassPoly(front, { alpha: a, stroke: rgba('#E9D59C', 0.8), tint: '#E9D59C', tintA: 0.12 });
    const m = [(front[0][0] + front[2][0]) / 2, (front[0][1] + front[2][1]) / 2]; icon('server', m[0], m[1], cl(0.45 * cm.f / front[0][2], 8, 30), '#F7E9C4', { alpha: a });
  }
  function strata(cm, u, a, pass) {
    // the data lake: discs stacked at the foot of the tower; each a dataset
    for (let k = 0; k < NS; k++) {
      const y0 = SY(k) + 0.2, y1 = SY(k) - 0.2, ka = a * pr(u, 1.2 + 0.15 * k, 2.0 + 0.15 * k);
      if (ka <= 0.01) continue;
      const rim = y => Array.from({ length: 48 }, (_, i) => cm.P([RS * Math.sin(i / 48 * TAU), y, -RS * Math.cos(i / 48 * TAU)]));
      const R0 = rim(y0), R1 = rim(y1); if (!R0.every(ok3) || !R1.every(ok3)) continue;
      if (pass === 0) { const H = hull(R0.concat(R1)); ga(ka * 0.22); c.fillStyle = BRH('#1D3C26'); poly(H); c.fill(); ga(ka * 0.5); c.strokeStyle = BRH('#6BAC7D'); c.lineWidth = 1; poly(R1); c.stroke(); }
      else { const [a0, a1] = frontArc(cm, RS, y0); ring3(cm, RS, y0, BRH('#9BDFAC'), 1.2, ka * 0.75, 0, a0, a1); ring3(cm, RS, y1, BRH('#80C592'), 1, ka * 0.45, 0, a0, a1);
        // its name, on its own face at the front
        planeLabel(cm, [-RS * 0.92, y0 - 0.02, -RS - 0.02], [1, 0, 0], [0, 1, 0], 0.0105, 13, () => line(DATASETS[k], 0, -10, { size: 13, weight: 500, fam: CODE, color: NEU('#E3F7E7'), alpha: ka * (1 - 0.6 * pr(u, RISE0 + 1, RISE0 + 2.5)) * (1 - 0.85 * pr(u, PUSH0 + 0.4, PUSH0 + 1.0) * (1 - pr(u, DROP, DROP + 0.5))) })); }
    }
  }
  function core(cm, u, a) {
    // the glass core, base to top, with data rising inside it
    const top = Array.from({ length: 40 }, (_, i) => cm.P([RC * Math.sin(i / 40 * TAU), YTOP, -RC * Math.cos(i / 40 * TAU)])), bot = Array.from({ length: 40 }, (_, i) => cm.P([RC * Math.sin(i / 40 * TAU), -2.6, -RC * Math.cos(i / 40 * TAU)]));
    const ca = a * pr(u, 1.0, 2.4); if (ca <= 0.01) return;
    if (top.every(ok3) && bot.every(ok3)) { const H = hull(top.concat(bot)); ga(ca * 0.14); c.fillStyle = COL.teal; poly(H); c.fill(); }
    path3(cm, [[-RC, -2.6, 0], [-RC, YTOP, 0]], BRH('#9BDFAC'), 1, ca * 0.4); path3(cm, [[RC, -2.6, 0], [RC, YTOP, 0]], BRH('#9BDFAC'), 1, ca * 0.4);
    const w = flow(u), lit = pr(u, RISE0 - 0.6, RISE0 + 0.4);
    for (let i = 0; i < 70; i++) { const f = ((w * (0.05 + 0.03 * hs(i, 2)) + hs(i, 1)) % 1), y = lp(-2.6, YTOP, f), th = hs(i, 3) * TAU, r = RC * 0.7 * Math.sqrt(hs(i, 4)), p = cm.P([r * Math.sin(th), y, -r * Math.cos(th)]); if (!ok3(p)) continue;
      dot(p[0], p[1], cl(0.05 * cm.f / p[2], 0.9, 2.6), NEU('#E6F4E9'), ca * lit * 0.8 * fog(p[2]) * Math.sin(Math.PI * f)); }
  }
  // while the camera is down at the data, the tower above is a ghost (its rings would cross the headline)
  const ghost = u => 1 - 0.7 * pr(u, PUSH0, PUSH0 + 1.0) * (1 - pr(u, H2 + 0.2, RISE0 + 1.0));
  function floorLit(i, u) { const t = floorT(i); return pr(u, t - 0.5, t + 0.15); }
  const floorT = i => { const y = FY(i); let lo = RISE0, hi = RISE1; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (heroY(m) > y) lo = m; else hi = m; } return (lo + hi) / 2; };
  function floors(cm, u, a, pass) {
    FLOORS.forEach((F, i) => {
      const y = FY(i), li = floorLit(i, u), fa = a * pr(u, 1.6, 2.6) * ghost(u), w = flow(u);
      if (pass === 0) { ring3(cm, RF, y, BRH('#6BAC7D'), 1, fa * (0.25 + 0.4 * li)); return; }
      const [a0, a1] = frontArc(cm, RF, y);
      ring3(cm, RF, y, li > 0 ? mix(BRH('#6BAC7D'), BRH('#A6FDBE'), li) : BRH('#6BAC7D'), 1.4 + li, fa * (0.4 + 0.6 * li), li > 0.3 ? 3.4 : 0, a0, a1);
      // the engines on this floor: tiles round the ring, turning slowly (the rest clock stops them at holds)
      F.eng.forEach(([n, k], j) => {
        const th = j / F.eng.length * TAU + 0.45 + w * 0.06 * (i % 2 ? 1 : -1), W = [RF * Math.sin(th), y, -RF * Math.cos(th)], p = cm.P(W); if (!ok3(p)) return;
        const c0 = cm.P([0, y, 0]), near = c0 ? cl((c0[2] - p[2]) / RF * 0.5 + 0.5) : 1, s = sz(cm, p, 0.62, 8, 34);
        const ta = fa * (0.35 + 0.65 * near) * (0.45 + 0.55 * li);
        iconTile(k, p[0], p[1], s, li > 0.2 ? TEAL : COL.grey, ta);
        if (s >= 24) line(n, p[0] + s * 0.5 + 10, p[1] + 5, { size: Math.round(cl(s * 0.42, 13, 17)), weight: 600, fam: SANS, color: COL.fg, alpha: ta * pr(near, 0.55, 0.8) * pr(s, 24, 30) * li * (1 - pr(u, REV0, REV0 + 0.6)) });
        // a hit: when the protagonist passes, the engines that see it fire into it
        if (F.hit.includes(j)) { const tH = floorT(i) + 0.05 * j, hb = pr(u, tH, tH + 0.35), fade = 1 - pr(u, tH + 0.45, tH + 1.1); if (hb > 0 && fade > 0) { const q = cm.P([0, heroY(tH + 0.35), 0]); if (q) glowLine([[p[0], p[1]], [lp(p[0], q[0], eo3(hb)), lp(p[1], q[1], eo3(hb))]], LIT, 1.8, fa * fade, 3.4); } }
      });
    });
  }
  function floorNames(cm, u, a) {
    // each floor's callout: its family and its engines (left and right, alternating, so they never stack)
    FLOORS.forEach((F, i) => {
      const left = i % 2 === 0, P = [left ? -RF : RF, FY(i), 0], t0 = Math.max(floorT(i) + 0.2, REV0 + 0.4 + 0.18 * i);
      const names = F.eng.map(e => e[0]), facts = names.length > 2 ? [names.slice(0, 2).join(' · '), names.slice(2).join(' · ')] : [names.join(' · ')];
      callout(cm, P, [[0, left ? -64 : 64, -6]], F.name, facts, t0, u, a * (1 - pr(u, CROWN0, CROWN0 + 0.5)), TEAL);
    });
  }
  function districtNames(cm, u, a) {
    const k = 1 - pr(u, PUSH0, PUSH0 + 0.5);
    callout(cm, add3(AGENTS[1].p, [0, -0.6, 0]), [[0, -40, -100]], o.ways[0].name, o.ways[0].facts, 6.7, u, a * k, TEAL);
    callout(cm, add3(BROKER, [0, -0.8, 0]), [[0, 40, -64]], o.ways[1].name, o.ways[1].facts, 7.1, u, a * k, TEAL);
    callout(cm, CLOUDS[3].p, [[0, 36, -40]], o.ways[2].name, o.ways[2].facts, 7.5, u, a * k, TEAL);
  }
  // the crown's services, named at the last hold (they lit one by one on the way up, in motion)
  const crownName = (cm, u, a) => callout(cm, at(RCR, -Math.PI / 2, YC), [[0, -70, 70]], 'Automation and response',
    [CROWN.slice(0, 3).map(c => c[0]).join(' · '), CROWN.slice(3).map(c => c[0]).join(' · ')], TTL4 + 0.8, u, a, TEAL);
  // ---------- the record: parsed, then modelled ----------
  // the defaults (rows and query) are an illustrative placeholder, not any product's syntax: opts.record and opts.query replace them
  const ROWS = (o.record || [
    { n: 'src_ip', x: 'model.source.ip', v: '10.2.4.17' },
    { n: 'agent_build', v: '1.4.2', cut: 1 },
    { n: 'user_name', x: 'model.source.user', v: 'CORP\\auser' },
    { n: 'raw_header', v: 'a7f3…09c1', cut: 1 },
    { n: 'proc', x: 'model.source.process', v: 'powershell.exe' },
    { n: 'pad_0', v: '0x0000', cut: 1 },
    { n: 'evt_time', x: 'model.event.time', v: '09:14:08.211' },
  ]).map(R => ({ n: String(R.n), v: String(R.v === undefined ? '' : R.v), x: R.cut ? null : String(R.x || R.n), cut: R.cut ? 1 : 0 }));
  const QUERY = String(o.query || 'events | filter model.source.ip = "10.2.4.17"');
  const CARD = { o: [-1.95, -2.95, -3.75], s: 0.0098, w: 400 };
  function record(cm, u, a) {
    const ca = a * pr(u, PUSH0 + 0.5, PUSH0 + 1.1) * (1 - pr(u, DROP, DROP + 0.45)); if (ca <= 0.01) return;
    planeLabel(cm, CARD.o, [1, 0, 0], [0, 1, 0], CARD.s, 16, () => {
      // row heights: a cut row closes up as it goes
      const hts = ROWS.map((R, i) => 30 * (R.cut ? 1 - eio2(pr(u, CUT + 0.15 + 0.05 * i, CUT + 0.75 + 0.05 * i)) : 1));
      const h = 62 + hts.reduce((x, y) => x + y, 0) + 16, sq = Math.sin(Math.PI * pr(u, CUT - 0.3, CUT)) * 6;   // the wind-up: a squeeze before the cut
      glass(sq, sq * 0.5, CARD.w - 2 * sq, h - sq, 14, { alpha: ca, tint: TEAL, tintA: 0.1, stroke: rgba(BRH('#9BDFAC'), 0.7), shadow: 18 });
      iconTile('edr', 26, 30, 24, ATK, ca);
      line('Event · EDR agent · WS-0142', 48, 36, { size: 15, weight: 600, fam: SANS, color: COL.fg, alpha: ca });
      c.save(); c.beginPath(); c.rect(8, 50, CARD.w - 16, h - 56); c.clip();
      let y = 82;
      ROWS.forEach((R, i) => {
        if (R.cut) {
          const g = pr(u, CUT + 0.05 * i, CUT + 0.6 + 0.05 * i), ra = ca * (1 - eo2(g));
          if (ra > 0.01) { line(R.n, 22, y, { size: 13, weight: 500, fam: CODE, color: NEU('#C9CDCA'), alpha: ra }); line(R.v, CARD.w - 22, y, { size: 13, weight: 500, fam: CODE, color: NEU('#C9CDCA'), align: 'right', alpha: ra });
            const st = eo3(pr(u, CUT - 0.05, CUT + 0.2)); if (st > 0) { ga(ra); c.strokeStyle = NEU('#E0E3E1'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(20, y - 4); c.lineTo(20 + (CARD.w - 40) * st, y - 4); c.stroke(); } }
        } else {
          const k = ROWS.filter(r => !r.cut).indexOf(R), mt = MT(k), name = u < mt ? R.n : decode(R.x, u, mt, 0.4, 7 + k), done = pr(u, mt + 0.4, mt + 0.6);
          line(name, 22, y, { size: 13, weight: 600, fam: CODE, color: mix(COL.fg, BRH('#B6F4C5'), done), alpha: ca });
          line(R.v, CARD.w - 22, y, { size: 13, weight: 500, fam: CODE, color: COL.soft, align: 'right', alpha: ca });
        }
        y += hts[i];
      });
      c.restore();
      // what was dropped falls away as dust below the card
      ROWS.forEach((R, i) => { if (!R.cut) return; const t0 = CUT + 0.1 + 0.05 * i; for (let j = 0; j < 14; j++) { const f = pr(u, t0 + 0.02 * j, t0 + 1.1 + 0.02 * j); if (f <= 0 || f >= 1) continue;
        dot(40 + (CARD.w - 80) * hs(i, j), h - 10 + 140 * f * f + 14 * hs(j, i), 1.6, NEU('#C9CDCA'), ca * (1 - f)); } });
    });
  }
  function queryBeam(cm, u, a) {
    const qa = a * pr(u, QRY0, QRY0 + 0.3) * (1 - pr(u, RISE0 + 0.4, RISE0 + 1.2)); if (qa <= 0.01) return;
    const q = QUERY, typed = typeOn(q, u, QRY0, 46);
    planeLabel(cm, [-3.0, SY(NS - 1) - 0.62, -RS - 0.6], [1, 0, 0], [0, 1, 0], 0.0102, 14, () => {
      const w = tw(q, { size: 14, weight: 500, fam: CODE }) + 64;
      glass(0, -26, w, 40, 10, { alpha: qa, tint: TEAL, tintA: 0.12, stroke: rgba(BRH('#9BDFAC'), 0.7) });
      iconTile('query', 20, -6, 22, COL.fg, qa); line(typed, 42, 0, { size: 14, weight: 500, fam: CODE, color: NEU('#E3F7E7'), alpha: qa }); });
    // the beam: one query through every dataset at once
    const b = pr(u, QRY0 + 1.35, QRY0 + 1.75), fade = 1 - pr(u, H2 - 0.2, H2 + 0.2) * 0.6;
    if (b > 0) { const A = cm.P([0.9, SY(NS - 1) - 0.5, -RS + 0.4]), B = cm.P([0.9, lp(SY(NS - 1) - 0.5, SY(0) + 0.3, eo3(b)), -RS + 0.4]); if (ok3(A) && ok3(B)) glowLine([A, B], LIT, 2, qa * fade, 4);
      for (let k = 0; k < NS; k++) { const tk = pr(b, (NS - 1 - k) / NS, (NS - k) / NS); if (tk <= 0) continue; const p = cm.P([0.9, SY(k), -RS + 0.4]); if (ok3(p)) { dot(p[0], p[1], 4, '#FFFFFF', qa * fade, 3.2); ringAt(p[0], p[1], 6 + 10 * eo3(tk), LIT, qa * (1 - tk) * 0.8, 1.2); } } }
  }
  // ---------- the protagonist ----------
  const heroT = u => flow(u);
  function heroAt(u) {
    if (u < PUSH0 + 0.4) { const g = eio3(pr(u, OPEN + 0.6, PUSH0 + 0.4)), P = PATHS.agent[0]; return P[Math.min(P.length - 1, Math.floor(g * (P.length - 1)))]; }
    if (u < DROP) return add3(INTAKE, [-0.15, 0.6, -0.3]);
    if (u < RISE0) return lp3(add3(INTAKE, [-0.15, 0.6, -0.3]), [0.35, SY(0), -RS - 0.05], eio3(pr(u, DROP, DROP + 0.8)));
    return lp3([0.35, heroY(u), -RS - 0.05], [0, heroY(u), 0], eio2(pr(u, RISE0, RISE0 + 0.7)));
  }
  function hero(cm, u, a) {
    if (u >= GATHER + 0.6) return; const p = cm.P(heroAt(u)); if (!ok3(p)) return;
    a *= 1 - pr(u, PUSH0 + 0.5, PUSH0 + 0.9) + pr(u, DROP, DROP + 0.3);               // while the record card is up, the card is the protagonist
    attackDot(p[0], p[1], sz(cm, p, 0.14, 3.2, 8), a, heroT(u), 1.2);
    // the issues it has raised so far orbit it
    const nI = FLOORS.reduce((n, F, i) => n + F.hit.filter((j, jj) => u > floorT(i) + 0.05 * j + 0.35).length, 0);
    for (let k = 0; k < nI; k++) { const t = k / Math.max(nI, 1) * TAU + flow(u) * 1.6, r = sz(cm, p, 0.32, 10, 22); dot(p[0] + r * Math.cos(t), p[1] + r * 0.5 * Math.sin(t), 2.4, '#FFB3BC', a * 0.95); }
    if (nI > 0 && u < RISE1 + 0.6) line(nI + (nI === 1 ? ' issue' : ' issues'), p[0] + sz(cm, p, 0.32, 10, 22) + 10, p[1] + 4, { size: 13, weight: 600, fam: SANS, color: '#FFD1D7', alpha: a * pr(u, RISE0 + 0.5, RISE0 + 1) * (1 - pr(u, RISE1, RISE1 + 0.6)) });
  }
  // ---------- the crown: one case, the services, the approval, the actions ----------
  function crown(cm, u, a) {
    const ca = a * pr(u, 1.8, 3.0) * ghost(u); if (ca <= 0.01) return;
    const on = pr(u, CROWN0 + 0.2, GATHER), [a0, a1] = frontArc(cm, RCR, YC);
    ring3(cm, RCR, YC, BRH('#6BAC7D'), 1, ca * 0.35); ring3(cm, RCR, YC, mix(BRH('#6BAC7D'), BRH('#A6FDBE'), on), 1.6, ca * (0.5 + 0.5 * on), on > 0.3 ? 3.4 : 0, a0, a1);
    CROWN.forEach(([n, k], j) => { const th = j / CROWN.length * TAU + 0.3, W = [RCR * Math.sin(th), YC, -RCR * Math.cos(th)], p = cm.P(W); if (!ok3(p)) return;
      const lit = pr(u, GATHER + 0.25 * j, GATHER + 0.25 * j + 0.3), s = sz(cm, p, 0.66, 9, 36), c0 = cm.P([0, YC, 0]), near = c0 ? cl((c0[2] - p[2]) / RCR * 0.5 + 0.5) : 1;
      iconTile(k, p[0], p[1], s, lit > 0.5 ? TEAL : COL.grey, ca * (0.4 + 0.6 * near));
      if (s >= 16 && lit > 0) line(n, p[0], p[1] + s * 0.5 + 18, { size: 13, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: ca * lit * near * (1 - pr(u, ACT0 + 0.6, ACT0 + 1.4)) }); });
    // the case: the issues raised on the floors gather with the protagonist into one case card at the centre
    const cg = pr(u, GATHER, GATHER + 0.7), cp = cm.P([0, YC - 0.9, 0]); if (!ok3(cp)) return;
    if (cg > 0) { const s = cm.f / cp[2], w = 3.4 * s, h = 1.25 * s;
      glass(cp[0] - w / 2, cp[1] - h / 2, w, h, 10, { alpha: ca * eo3(cg) * pr(w, 150, 170), tint: ATK, tintA: 0.14, stroke: rgba('#FF9AA6', 0.8), shadow: 16 });
      if (w <= 150) tchip('Case · 7 issues', cp[0], cp[1] + 5, { size: 13, align: 'center', hue: ATK, key: 'case', color: COL.fg, alpha: ca * eo3(cg) * pr(150 - w, 0, 20), ls: 0.3 });
      if (w > 150) { withAlpha(ca * eo3(cg) * pr(w, 150, 170), () => { iconTile('case', cp[0] - w / 2 + 0.3 * s, cp[1], 0.38 * s, ATK, 1); line('Case · 7 issues · one attack', cp[0] - w / 2 + 0.58 * s, cp[1] - 0.06 * s, { size: cl(0.2 * s, 12, 18), weight: 600, fam: SANS, color: COL.fg });
        line(u < APPR + 0.15 ? 'Containment proposed' : 'Approved by the analyst', cp[0] - w / 2 + 0.58 * s, cp[1] + 0.26 * s, { size: cl(0.15 * s, 11, 14), weight: 500, fam: SANS, color: u < APPR + 0.15 ? BRH('#CFFEDA') : BRH('#B4F5D6') }); }); }
      const hit = pr(u, APPR, APPR + 0.5); if (hit > 0 && hit < 1) ringAt(cp[0], cp[1], w * 0.5 + 40 * eo3(hit), '#FFFFFF', ca * (1 - hit), 1.6); }
    // the issues flying in from the floors below
    if (u > GATHER - 0.6 && cg < 1) FLOORS.forEach((F, i) => F.hit.forEach((j, n) => { const th = j / F.eng.length * TAU + 0.45, A = [RF * Math.sin(th), FY(i), -RF * Math.cos(th)], f = eio3(pr(u, GATHER - 0.6 + 0.06 * i, GATHER + 0.3 + 0.06 * i)), W = lp3(A, [0, YC - 0.9, 0], f), p = cm.P(W); if (ok3(p) && f > 0 && f < 1) dot(p[0], p[1], 3, '#FFB3BC', ca, 2.6); }));
  }
  const ACTIONS = [
    { n: 'Endpoint isolated', key: 'edr', to: () => add3(HERO_EP.p, [0, -0.35, 0]), via: 'Agent' },
    { n: 'Session revoked', key: 'identity', to: () => CLOUDS[1].p, via: 'API' },
    { n: 'IP blocked', key: 'firewall', to: () => add3(ONPREM[0].p, [0, -0.3, 0]), via: 'Collector' },
  ];
  function actions(cm, u, a) {
    ACTIONS.forEach((A, i) => {
      const t0 = ACT0 + 0.35 + 0.55 * i, f = pr(u, t0, t0 + DOWN); if (f <= 0) return;
      const S = [RCR * Math.sin(-1.2 + 1.2 * i), YC, -RCR * Math.cos(-1.2 + 1.2 * i)], E = A.to(), out = add3(lp3(S, E, 0.5), [Math.sign(E[0] || 1) * 2.2, 0, -2.2]);
      const pts = Array.from({ length: 33 }, (_, k) => bez3(S, add3(S, [0, 1.5, -1.5]), out, E, k / 32)), n = Math.max(2, Math.floor(eio3(f) * 32));
      path3(cm, pts.slice(0, n + 1), MINT, 2, a * (1 - 0.5 * pr(u, L - 3, L - 1)), 3.4);
      const e = cm.P(pts[n]); if (ok3(e) && f < 1) dot(e[0], e[1], 4, '#FFFFFF', a, 3);
      if (f >= 1) { const p = cm.P(E); if (!ok3(p)) return; const land = pr(u, t0 + DOWN, t0 + DOWN + 0.4); ringAt(p[0], p[1], 14 + 24 * eo3(land), MINT, a * (1 - land), 1.6);
        tchip(A.n, p[0], p[1] - 26, { size: 13, align: 'center', hue: MINT, key: 'check', color: COL.fg, alpha: a * pr(u, t0 + DOWN, t0 + DOWN + 0.3), ls: 0.3 }); }
    });
  }
  // ---------- the frame ----------
  function world(u, cm, a) {
    plaza(cm, u, a);
    strata(cm, u, a, 0);
    floors(cm, u, a, 0);
    core(cm, u, a);
    sources(cm, u, a);
    strata(cm, u, a, 1);
    floors(cm, u, a, 1);
    crown(cm, u, a);
    record(cm, u, a);
    queryBeam(cm, u, a);
    hero(cm, u, a);
    actions(cm, u, a);
    districtNames(cm, u, a);
    floorNames(cm, u, a);
    crownName(cm, u, a);
  }
  const raw = {
    id: o.id, L, marks: HOLDS, T: { H1, H2, H3, L, RISE0, RISE1, CROWN0, ACT0 }, ENGINE_COUNT,
    draw(u, prev) {
      // a chapter break: a cross-dissolve from the previous item's last frame (u = 0 draws exactly that frame: the seam is 0)
      const x = eio2(pr(u, 0, 0.8));
      if (x < 1) withAlpha(1 - x, prev);
      const cm = orbitCam(camK(Math.min(u, L)));
      world(u, cm, x);
      const KICK = o.kicker, HL = o.headlines;
      title(KICK, HL[0], u, 5.0, PUSH0 + 0.2);
      title(KICK, HL[1], u, QRY0 + 0.4, RISE0 + 0.4);
      title(KICK, HL[2], u, REV0 + 1.2, CROWN0 + 0.2);
      title(KICK, HL[3], u, TTL4);
    },
  };
  return libScene(raw, o, null);
});
