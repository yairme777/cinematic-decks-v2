/* ===== LIB.soc: "one fabric" (platform) =====
   Source: soc-platform-deck.html, S_SOC ("Part 2 · The modern SOC", from the platform slide). One continuous shot; the
   alert is the protagonist (orange, as in the problem scenes).
     Stitch:    seven sources whose data flows in from the left, each in its own shapes and tints (its own format). The
                camera tracks the alert along its lane. The lanes braid (the weave) and run through a gate: every record
                comes out the same shape and colour, on one fabric (one data model). The alert's user name, in EDR's
                format, decodes to the one name every source now shares. HOLD 1.
     Create:    the camera cranes up to the AI: a lens over the fabric. A wind-up, then it scans: alerts lift out of the
                fabric, through the lens, and gather into a few incidents. The alert and three others snap together into
                one: the attack. The count falls from thousands of alerts to a few dozen incidents.
     Rank:      two small incidents turn out to be the same attack and are pulled into it: one holistic incident. Every
                incident takes its place in a ranked column with a score gauge; the attack goes to the top. HOLD 2.
     Respond:   the attack comes forward and opens into its story, left to right (five steps). A trace runs back and locks
                on the root cause. The AI proposes five actions, one fence per step. The camera's slowest move pulls back:
                the analyst has been watching. They approve; the approval runs out from the middle of the chain and each
                fence closes as it arrives. HOLD 3.
   The brand colour is automation and the AI; the 'works' colour is what is done; the attack stays the attack colour.
   Counts and scores are illustrative (say so in the notes). The default words name the platform's capabilities in
   market terms (one data model, alerts grouped into incidents, risk ranking, AI-assisted response).
   Proves: all data in one model, alerts become a few ranked incidents, response proposed by AI and approved by people.
   Tempo: a slow lane track, a crane, quick lifts and a snap, a hop into rank, then the film's slowest pull back.
   Holds: 3 (H1 8.0 the fabric; H2 ~17.35 the ranked column; L ~30.15 every fence closed). Entry: 1.6 s (the source
   pushed in through the part-switch gallery; here a plain cross-dissolve: put LIB.act before it with entry 'push').
   opts: sources ([7 { n, sub?, key? }] top to bottom; the third is the alert's source, keep it Endpoint), hero ([2] the
         alert's chip before and after the gate), alerts (the count in, a string), alertsWord, incidents (the count out),
         incidentsWord, related ([2] the two incidents pulled into the attack), story ([5 { key, name, act, done? }] the
         attack's steps and the action on each; done defaults to the past tense of act's first word), rootCause, approve,
         approved, callouts ([4 [name, [two fact lines]]] gate, lens, ranked column, response), kicker, headline
   Exports: T (timing: RISE, GRP, RANK, H1, H2, GO2, UNF, TRACE, PROP, PULL, APPR, DONE, TTL, L), probe(u, pts), probeK(k, pts).
   Cut it into two deck items without changing a frame (the cut sits on the ranked-column hold):
       const S = LIB.soc(); splitScene(S, [S.T.H2], ['soc', 'socResp'])
   Usage: LIB.soc({ alerts: '8,200', incidents: 24, headline: ['Machine speed,', 'with people in charge.'] }) */
libModule('soc', {
  name: 'One fabric', category: 'platform', proves: 'All data in one model; alerts become a few ranked incidents; AI proposes, people approve',
  best: 'The modern SOC end to end: normalisation, AI incident grouping and ranking, AI-assisted response with a human approval (SOC platform, AI-assisted SOC)',
  opts: { sources: '[7 { n, sub?, key? }] the data sources, top to bottom (the third is the alert\'s)', hero: '[2] the alert chip before / after the gate',
          alerts: 'alerts in (string)', alertsWord: 'word under it', incidents: 'incidents out (number)', incidentsWord: 'word under it',
          related: '[2] incidents pulled into the attack', story: '[5 { key, name, act, done? }] the attack\'s steps and actions',
          rootCause: 'root-cause chip', approve: 'the approval chip', approved: 'the approved chip',
          callouts: '[4 [name, [2 lines]]] gate, lens, column, response', kicker: 'small line over the headline', headline: 'two short lines' },
}, (opts) => {
  const o = Object.assign({ id: 'soc',
    sources: [{ n: 'Hybrid posture', sub: 'Misconfigurations · vulnerabilities · compliance', key: 'exposure' }, { n: 'Network', key: 'ndr' },
      { n: 'Endpoint', key: 'edr' }, { n: 'Identity', key: 'identity' }, { n: 'Workloads', key: 'cloud' }, { n: 'Code', key: 'code' },
      { n: 'Third-party data', key: 'plug' }],
    hero: ['Alert · EDR · WS-0142\\auser', 'Alert · a.user · WS-0142'],
    alerts: '11,482', alertsWord: 'alerts', incidents: 38, incidentsWord: 'incidents', related: ['Phishing mail', 'Exposed storage'],
    story: [{ key: 'email', name: 'Phishing mail', act: 'Block sender' }, { key: 'edr', name: 'Endpoint · WS-0142', act: 'Isolate host' },
      { key: 'identity', name: 'Identity · a.user', act: 'Reset credentials' }, { key: 'vpn', name: 'VPN session', act: 'Kill session' },
      { key: 'cloud', name: 'Cloud token', act: 'Revoke token' }],
    rootCause: 'Root cause', approve: 'Approve 5 actions', approved: 'Approved by the analyst',
    callouts: [['One data model', ['Every source, one shape', 'One user, one name']],
      ['Alerts become incidents', ['AI groups related alerts', 'one case per attack']],
      ['Ranked by risk', ['The whole attack as one', 'incident, ranked first']],
      ['AI-assisted response', ['Root cause pinpointed across', 'endpoint and cloud']]],
    kicker: 'The modern SOC', headline: ['Machine speed,', 'with people in charge.'] }, opts);
  const ENT = 1.6, H1 = 8.0;
  const TEAL = COL.teal, MINT = COL.green, ATK = COL.orange, LIT = NEU('#D5D9D6'), NORM = mix(COL.teal, '#FFFFFF', 0.85);
  // the brand as text: lifted where a theme's brand is too dark to read as text (unchanged under emerald)
  const TEALT = (() => { const h = hex(TEAL), Y = 0.2126 * h[0] + 0.7152 * h[1] + 0.0722 * h[2]; return Y < 150 ? mix(TEAL, '#FFFFFF', 0.45) : TEAL; })();
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const lp3 = (a, b, e) => [lp(a[0], b[0], e), lp(a[1], b[1], e), lp(a[2], b[2], e)];
  const bez3 = (p0, p1, p2, p3, t) => { const s = 1 - t; return [0, 1, 2].map(i => s * s * s * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t * t * t * p3[i]); };
  const ok = p => p && p[2] > 0.4;
  const fog = Z => cl((82 - Z) / 50);
  function path3(cm, pts, col, lw, a, glow) {
    let run = [];
    const flush = () => { if (run.length > 1) (glow ? glowLine(run, col, lw, a, glow) : (ga(a), c.strokeStyle = col, c.lineWidth = lw, c.beginPath(), run.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))), c.stroke())); run = []; };
    for (const w of pts) { const p = cm.P(w); if (ok(p) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000) run.push(p); else flush(); }
    flush();
  }

  /* ---------- the world: x is the flow (left to right), y down, the floor at y = 0 ---------- */
  const XS = -20, XG = -11, XE = 9, XL = -2.5, YL = -3.3, ZL = 4.5, RL = 1.75, V = 1.8;
  // each source keeps its own tint and shape before the gate (its own format); the alert's source is the third (Endpoint)
  const TINT = ['#A8C4E6', '#7FD3F2', '#F0C38E', '#86E0CB', '#E9D59C', '#B8E59E', '#D8DEE6'];   // formats, not meanings: fixed hues in every theme
  const SRC = Array.from({ length: 7 }, (_, i) => { const s = (o.sources && o.sources[i]) || { n: 'Source ' + (i + 1), key: 'plug' };
    return { n: s.n, sub: s.sub, key: s.key || toolKey(s.n) || 'plug', tint: TINT[i] }; });
  SRC.forEach((s, i) => { s.z = 10.5 - 2 * i; });
  const ROWZ = r => 2.7 + 0.45 * r;
  // the weave: three threads per source, braided across one another into the rows of the fabric at the gate
  const TH = [];
  SRC.forEach((s, i) => { for (let t = 0; t < 3; t++) {
    const r = (i * 3 + t * 4 + 1) % 9, zg = ROWZ(r), P = [];
    for (let k = 0; k <= 32; k++) P.push(bez3([XS + 0.7, -0.04, s.z], [XS + 4.4, -0.04, s.z + (t - 1) * 0.32], [XG - 4.2, -0.04, zg], [XG, -0.04, zg], k / 32));
    const C = [0]; for (let k = 1; k < P.length; k++) C.push(C[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][2] - P[k - 1][2]));
    TH.push({ i, t, r, P, C, len: C[C.length - 1] });
  } });
  const thAt = (T, d) => { if (d >= T.len) return [XG + d - T.len, -0.04, ROWZ(T.r)]; let k = 1; while (k < T.C.length - 1 && T.C[k] < d) k++; return lp3(T.P[k - 1], T.P[k], (d - T.C[k - 1]) / (T.C[k] - T.C[k - 1] || 1)); };
  // the records: a steady flow from every source, a few of them alerts
  const PART = [];
  SRC.forEach((s, i) => { for (let j = 0; j < 150; j++) PART.push({ i, th: TH[i * 3 + (j % 3)], s: -11 + j * 0.27 + 0.13 * hs(i, j), al: hs(i, j + 70) < 0.15, h: hs(i, j + 9) }); });
  // the attack's own alerts: endpoint (the alert from part 1), identity, network and workloads; they reach the lens together
  const PRO = [{ i: 2 }, { i: 3 }, { i: 1 }, { i: 4 }].map((p, k) => Object.assign(p, { th: TH[p.i * 3 + 1], k }));
  const S0 = 0.55, WRISE = S0 + (PRO[0].th.len + XL - XG) / V;
  PRO.forEach(p => { p.s = WRISE + 0.1 * p.k - (p.th.len + XL - XG) / V; });

  // the clock of the flow eases to a stop at each hold; the event times follow from when the alert reaches the lens
  // restClock's twin with a softer landing: the same time lost per hold (so every event lands where the source has it),
  // but the clock's speed falls off quadratically over 0.9 s, so a thousand moving records are still at the hold frame
  const RW = 1.2, rest2 = (u, holds) => { const w2 = 0.75 * RW; let d = 0;
    for (const H of holds) { if (u >= H + w2) d += 4 * w2 / 3; else if (u >= H) { const y = u - H; d += 2 * w2 / 3 + y - y * y * y / (3 * w2 * w2); }
      else if (u >= H - w2) { const x = u - H + w2; d += x * x / w2 - x * x * x / (3 * w2 * w2); } }
    return u - d; };
  const uOf = (w, holds) => { let a = w, b = w + 3; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (rest2(m, holds) < w) a = m; else b = m; } return (a + b) / 2; };
  const RISE = uOf(WRISE, [H1]);
  const GRP = RISE + 2.05, RANK = GRP + 0.95, H2 = RANK + 2.9;
  const GO2 = H2 + 0.3, UNF = GO2 + 1.5, TRACE = UNF + 1.7, PULL = TRACE + 1.3, PROP = PULL + 0.9, APPR = PULL + 4.4, DONE = APPR + 0.45, TTL = APPR + 1.1, L = APPR + 3.6;
  // the approval leaves the analyst at APPR, reaches the middle of the chain at DONE, and runs outwards: each fence closes as it arrives
  const SHUT = j => DONE + 0.16 * Math.abs(j - 2);
  const HOLDS = [H1, H2, L];
  const flow = u => rest2(u, HOLDS);

  // the incidents. f: where each forms over the lens; the ranked column takes them in order of score
  const XQ = 5.8, slot = r => [XQ, -7.7 + 1.18 * r, 4.4];
  const CELLS = [
    { k: 'atk', n: 4, f: [-3.7, -6.4, 4.0], score: 96, rank: 0 },
    { n: 6, f: [-1.0, -7.2, 5.4], score: 71, rank: 1 },
    { n: 5, f: [0.8, -6.0, 3.4], score: 54, rank: 2 },
    { n: 7, f: [-5.8, -5.6, 5.3], score: 38, rank: 3 },
    { n: 3, f: [-1.5, -5.15, 2.4], score: 23, rank: 4 },
    { k: 'g1', n: 1, f: [-5.6, -7.6, 3.0], src: 6, tag: o.related[0] },
    { k: 'g2', n: 1, f: [-2.6, -8.1, 4.9], src: 0, tag: o.related[1] },
  ];
  CELLS.forEach((C, ci) => { C.r = C.k === 'atk' ? 0.62 : C.n > 1 ? 0.36 + 0.035 * C.n : 0.2; C.mem = [];
    for (let m = 0; m < C.n; m++) { const t = m / C.n * TAU + 0.6 * ci, rr = C.n > 1 ? C.r * 0.55 : 0; C.mem.push({ o: [rr * Math.cos(t), rr * Math.sin(t)], t: C.k === 'atk' ? RISE + 0.1 * m + 0.55 : RISE - 0.5 + 1.3 * hs(ci, m) + 0.35 }); } });
  const ATKC = CELLS[0], G1 = CELLS[5], G2 = CELLS[6];
  // texture: the rest of the 38, small and further back
  const FAR = Array.from({ length: 22 }, (_, i) => ({ f: [-7 + 10 * hs(i, 1), -5 - 4 * hs(i, 2), 8 + 7 * hs(i, 3)], n: 2 + Math.floor(3 * hs(i, 4)), t: RISE - 0.3 + 1.6 * hs(i, 5), h: hs(i, 6) }));
  // alerts that lift out of the fabric into the incidents (noise rises too; most of it joins nothing)
  const ALR = [];
  CELLS.forEach((C, ci) => { if (C.k === 'atk' || C.k === 'g1' || C.k === 'g2') return; C.mem.forEach((m, mi) => ALR.push({ to: ci, m: mi, t: m.t - 0.9, x: XL - 1.2 + 2.4 * hs(ci, mi + 3), z: ROWZ(Math.floor(9 * hs(ci, mi + 4))) })); });
  for (let i = 0; i < 80; i++) ALR.push({ to: -1, far: i % 22, t: RISE - 0.8 + 2.2 * hs(i, 11), x: XL - 1.4 + 2.8 * hs(i, 12), z: ROWZ(Math.floor(9 * hs(i, 13))) });
  // where a cell is at time u
  function cellPos(C, u) {
    if (C.k === 'g1' || C.k === 'g2') { const e = eio3(pr(u, GRP + (C.k === 'g2' ? 0.12 : 0), GRP + 0.75)); return lp3(C.f, add(cellPos(ATKC, u), [0, 0, -0.01]), e); }
    if (C.k === 'atk' && u >= GO2) return respPos(u);
    const e = eio3(pr(u, RANK + 0.06 * C.rank, RANK + 1.25 + 0.06 * C.rank)), q = slot(C.rank), bk = eio3(pr(u, GO2, GO2 + 1.4));
    return lp3(C.f, q, e).map((v, i) => v + (i === 1 ? -0.5 * Math.sin(Math.PI * e) - 1.0 * bk : i === 2 ? 4.5 * bk : 0));
  }
  // the response: the attack comes forward and opens into its story
  const PAST = { Block: 'Blocked', Isolate: 'Isolated', Reset: 'Reset', Kill: 'Killed', Revoke: 'Revoked' };
  const SY = -3.5, SZ = -6.5, NODES = o.story.slice(0, 5).map((n, j) => ({ key: n.key || toolKey(n.name) || 'alert', name: n.name, act: n.act,
    done: n.done || n.act.replace(/^(\w+)/, m => PAST[m] || m), x: 8.2 + 1.8 * j, p: [8.2 + 1.8 * j, SY, SZ], j }));
  const RC = NODES[1];                                       // the root cause: the attachment run on WS-0142
  const respPos = u => { const e = eio3(pr(u, GO2, GO2 + 1.6)), a = slot(0), b = [11.8, SY, SZ]; return bez3(a, [a[0] + 2, a[1] - 0.6, a[2] - 2.5], [b[0] - 1, b[1] - 1.5, b[2] + 3], b, e); };
  const ANL = [11.8, 0, -12.2];                               // the analyst, at the console in front of it all

  /* ---------- the camera ---------- */
  const mixK = (A, B, e) => ({ t: lp3(A.t, B.t, e), d: lp(A.d, B.d, e), p: lp(A.p, B.p, e), y: lp(A.y, B.y, e), f: lp(A.f, B.f, e) });
  const dK = (k, d) => Object.assign({}, k, { d });
  const K = {
    in: { t: [-16.4, 0.9, 4.2], d: 17, p: 0.56, y: 0.2, f: 1150 },
    h1: { t: [-14.2, 1.1, 4.4], d: 19.5, p: 0.6, y: 0.16, f: 1150 },
    lens: { t: [-2.6, -4.6, 4.5], d: 15.5, p: 0.26, y: 0.2, f: 1150 },
    h2: { t: [2.6, -5.3, 4.4], d: 18, p: 0.2, y: 0.1, f: 1150 },
    resp: { t: [11.8, -3.35, -6.5], d: 10, p: 0.06, y: 0.03, f: 1150 },
    fin: { t: [9.354, -2.3, -6.17], d: 11, p: 0, y: -0.172, f: 1150 },
  };
  function camK(u) {
    if (u < H1) return mixK(K.in, K.h1, eio2(pr(u, ENT - 0.4, H1)));                                 // track the alert along its lane
    if (u < RISE - 0.3) return mixK(K.h1, K.lens, eio3(pr(u, H1 + 0.15, RISE - 0.3)));              // crane up to the AI
    if (u < GRP) return dK(K.lens, lp(15.5, 15.0, eio2(pr(u, RISE - 0.3, GRP))));
    if (u < H2) return mixK(dK(K.lens, 15.0), K.h2, eio3(pr(u, GRP, RANK + 1.6)));                  // back a little: the column
    if (u < PULL) return mixK(K.h2, K.resp, eio3(pr(u, GO2 - 0.1, UNF + 0.7)));                     // look closer: it comes forward
    return mixK(K.resp, K.fin, eio3(pr(u, PULL, L - 0.15)));                                         // the slowest move: the analyst, and everything
  }

  /* ---------- the pieces ---------- */
  function shape(x, y, r, kind, col, a) {
    if (a <= 0.003) return; ga(a); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = Math.max(1, r * 0.45); c.beginPath();
    switch (kind) {
      case 0: c.rect(x - r, y - r, 2 * r, 2 * r); c.fill(); break;
      case 1: c.moveTo(x, y - r * 1.15); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); c.fill(); break;
      case 2: c.moveTo(x, y - r * 1.25); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.25); c.lineTo(x - r, y); c.closePath(); c.fill(); break;
      case 3: c.rect(x - r * 1.5, y - r * 0.45, 3 * r, 0.9 * r); c.fill(); break;
      case 4: c.arc(x, y, r * 0.9, 0, TAU); c.stroke(); break;
      case 5: c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); break;
      default: for (let j = 0; j < 6; j++) { const t = j / 6 * TAU; j ? c.lineTo(x + r * Math.cos(t), y + r * Math.sin(t)) : c.moveTo(x + r * Math.cos(t), y + r * Math.sin(t)); } c.closePath(); c.fill();
    }
  }
  function floorGlow(cm, a) {
    // the fabric: one band of light on the floor, from the gate to the far end
    const q = [[XG, 0, 2.35], [XE, 0, 2.35], [XE, 0, 6.65], [XG, 0, 6.65]].map(w => cm.P(w));
    if (q.every(ok) && poly(q)) { const xs = q.map(p => p[0]), g = c.createLinearGradient(Math.min(...xs), 0, Math.max(...xs), 0);
      g.addColorStop(0, rgba(TEAL, 0.16)); g.addColorStop(0.6, rgba(TEAL, 0.07)); g.addColorStop(1, rgba(TEAL, 0)); ga(a); c.fillStyle = g; c.fill(); }
    for (const z of [2.35, 6.65]) path3(cm, [[XG, 0, z], [XE - 2, 0, z]], mix(TEAL, '#FFFFFF', 0.4), 1, a * 0.45);
    // a faint floor grid, for depth
    ga(a * 0.5); c.strokeStyle = NEU('#464F48'); c.lineWidth = 1; c.beginPath();
    for (let x = -24; x <= 20; x += 2) { const p = cm.P([x, 0, -14]), r = cm.P([x, 0, 14]); if (ok(p) && ok(r)) { c.moveTo(p[0], p[1]); c.lineTo(r[0], r[1]); } }
    for (let z = -14; z <= 14; z += 2) { const p = cm.P([-24, 0, z]), r = cm.P([20, 0, z]); if (ok(p) && ok(r)) { c.moveTo(p[0], p[1]); c.lineTo(r[0], r[1]); } }
    c.stroke();
  }
  function sources(cm, u, a) {
    SRC.forEach((s, i) => {
      // the lane's threads: the weave
      for (let t = 0; t < 3; t++) path3(cm, TH[i * 3 + t].P, s.tint, 1.1, a * 0.42 * pr(u, 0.3 + 0.06 * i, 1.0 + 0.06 * i), 2.4);
      const p = cm.P([XS, -0.32, s.z]); if (!ok(p)) return;
      const k = cm.f / p[2], sz = cl(0.62 * k, 20, 38), ta = a * pr(u, ENT - 0.55 + 0.06 * i, ENT - 0.15 + 0.06 * i) * (1 - pr(u, H1 + 0.4, H1 + 1.3));
      iconTile(s.key, p[0], p[1], sz, i === 2 ? COL.fg : COL.fg, ta);
      line(s.n, p[0] - sz * 0.5 - 12, p[1] + 6, { size: 16, weight: 600, fam: DISP, color: COL.fg, align: 'right', alpha: ta });
      if (s.sub) line(s.sub, p[0] - sz * 0.5 - 12, p[1] - 15, { size: 12, weight: 500, fam: SANS, color: COL.soft, align: 'right', alpha: ta });
    });
  }
  function gate(cm, u, a) {
    // the gate: a portal of light across the braid, with a teal membrane; whatever passes comes out in one shape and one colour
    const Z0 = 1.9, Z1 = 7.1, GH = 2.9, q = [[XG, -GH, Z0], [XG, -GH, Z1], [XG, 0, Z1], [XG, 0, Z0]].map(w => cm.P(w));
    if (!q.every(ok)) return;
    const ga_ = a * pr(u, 0.6, 1.3) * (1 - 0.6 * pr(u, GO2, GO2 + 1.5)) * (1 - pr(u, PULL, PULL + 2.5));
    poly(q); const g = c.createLinearGradient(0, Math.min(q[0][1], q[1][1]), 0, Math.max(q[2][1], q[3][1])); g.addColorStop(0, rgba(TEAL, 0.04)); g.addColorStop(1, rgba(TEAL, 0.26)); ga(ga_); c.fillStyle = g; c.fill();
    for (let j = 0; j < 2; j++) { const sy = -GH + GH * ((flow(u) * 0.35 + j * 0.5) % 1); path3(cm, [[XG, sy, Z0], [XG, sy, Z1]], mix(TEAL, '#FFFFFF', 0.68), 1, ga_ * 0.45); }
    // the frame: two posts and a lintel, lit
    path3(cm, [[XG, 0, Z0], [XG, -GH, Z0], [XG, -GH, Z1], [XG, 0, Z1]], mix(TEAL, '#FFFFFF', 0.6), 2, ga_, 3.4);
    // its light on the floor, either side
    const f0 = cm.P([XG, 0, Z0]), f1 = cm.P([XG, 0, Z1]); if (ok(f0) && ok(f1)) { const mx = (f0[0] + f1[0]) / 2, my = (f0[1] + f1[1]) / 2, rr = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]) * 0.7, gl = c.createRadialGradient(mx, my, 0, mx, my, rr);
      gl.addColorStop(0, rgba(TEAL, 0.2)); gl.addColorStop(1, rgba(TEAL, 0)); ga(ga_); c.fillStyle = gl; c.beginPath(); c.ellipse(mx, my, rr, rr * 0.3, Math.atan2(f1[1] - f0[1], f1[0] - f0[0]), 0, TAU); c.fill(); }
  }
  function records(cm, u, w, a) {
    for (const P of PART) {
      const d = (w - P.s) * V; if (d < 0 || d > P.th.len + (XE - XG)) continue;
      const pos = thAt(P.th, d), p = cm.P(pos); if (!ok(p)) continue;
      const k = cm.f / p[2], post = d >= P.th.len, fa = a * fog(p[2]) * pr(d, 0, 0.6) * (1 - pr(pos[0], XE - 3, XE)) * pr(u, 0.35, 1.0);
      if (fa <= 0.01) continue;
      const r = cl(0.05 * k, 1.1, 3.4) * (P.al ? 1.35 : 1);
      if (post) { dot(p[0], p[1], r, P.al ? '#FFFFFF' : NORM, fa * (P.al ? 1 : 0.75)); const sk = d - P.th.len; if (sk < 0.3) dot(p[0], p[1], r * 1.6, mix(TEAL, '#FFFFFF', 0.75), fa * (1 - sk / 0.3), 3.2); }
      else shape(p[0], p[1], r, P.i, SRC[P.i].tint, fa * (P.al ? 1 : 0.8));
      if (P.al) ringAt(p[0], p[1], r + 3 + 2 * Math.sin(w * 5 + P.h * 9), post ? '#FFFFFF' : SRC[P.i].tint, fa * 0.55, 1);
    }
  }
  // the AI: a teal lens over the fabric (a ring of particles, a turning scale, a core); it wakes, winds up, and scans
  const LON = H1 + 1.0, SCAN = RISE - 0.85;
  function lens(cm, u, a) {
    const on = eo3(pr(u, LON, LON + 1.2)) * a; if (on <= 0.003) return;
    const ru = flow(u), wu = Math.sin(Math.PI * pr(u, SCAN - 0.45, SCAN)) * 0.12;
    const R = RL * (1 - wu), P = t => [XL + R * Math.cos(t), YL, ZL + R * Math.sin(t)];
    // the scan: a cone of light from the lens down onto the fabric
    const sc = pr(u, SCAN, SCAN + 0.3) * (1 - 0.6 * pr(u, RISE + 1.6, RISE + 2.4));
    if (sc > 0) {
      const top = [], bot = []; for (let j = 0; j < 48; j++) { const t = j / 48 * TAU; top.push(cm.P(P(t))); bot.push(cm.P([XL + 2.3 * Math.cos(t), 0, ZL + 1.9 * Math.sin(t)])); }
      if (top.every(ok) && bot.every(ok)) { const H = hull(top.concat(bot)), ys = H.map(p => p[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
        g.addColorStop(0, rgba(TEAL, 0.05)); g.addColorStop(1, rgba(TEAL, 0.2)); ga(on * sc); c.fillStyle = g; poly(H); c.fill();
        path3(cm, bot.map((_, j) => [XL + 2.3 * Math.cos(j / 48 * TAU), 0, ZL + 1.9 * Math.sin(j / 48 * TAU)]).concat([[XL + 2.3, 0, ZL]]), mix(TEAL, '#FFFFFF', 0.55), 1.2, on * sc * 0.8, 2.4); }
      // the pulse: a ring that runs out across the fabric
      const pf = pr(u, SCAN, SCAN + 0.8); if (pf > 0 && pf < 1) { const rr = 2.3 + 3.2 * eo3(pf), pts = []; for (let j = 0; j <= 72; j++) { const t = j / 72 * TAU; pts.push([XL + rr * Math.cos(t), 0, ZL + rr * 0.82 * Math.sin(t)]); } path3(cm, pts, mix(TEAL, '#FFFFFF', 0.78), 2, on * (1 - pf) * (1 - pf), 3.6); }
    }
    // the ring of particles and the scale
    const ring = []; for (let j = 0; j <= 96; j++) ring.push(P(j / 96 * TAU));
    path3(cm, ring, mix(TEAL, '#FFFFFF', 0.55), 1.6, on, 3.4);
    ga(on * 0.8); c.strokeStyle = mix(TEAL, '#FFFFFF', 0.5); c.lineWidth = 1; c.beginPath();
    for (let j = 0; j < 72; j++) { const t = j / 72 * TAU + ru * 0.12, l = j % 6 ? 0.1 : 0.22, p = cm.P([XL + (R + 0.12) * Math.cos(t), YL, ZL + (R + 0.12) * Math.sin(t)]), q = cm.P([XL + (R + 0.12 + l) * Math.cos(t), YL, ZL + (R + 0.12 + l) * Math.sin(t)]); if (ok(p) && ok(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
    c.stroke();
    for (let j = 0; j < 110; j++) {
      const t = j / 110 * TAU + ru * (0.08 + 0.1 * hs(j, 2)), rr = R * (1 + (hs(j, 1) - 0.5) * 0.22 + (1 - on) * (hs(j, 3) - 0.5)), p = cm.P([XL + rr * Math.cos(t), YL + (hs(j, 4) - 0.5) * 0.12, ZL + rr * Math.sin(t)]);
      if (ok(p)) dot(p[0], p[1], 1 + 1.6 * hs(j, 5), [NORM, TEAL, mix(TEAL, '#FFFFFF', 0.55), '#FFFFFF'][j % 4], on * (0.4 + 0.5 * Math.sin(ru * 2 + j)), j % 7 ? 0 : 3);
    }
    // the core
    const cp = cm.P([XL, YL, ZL]); if (ok(cp)) { const beat = Math.pow(Math.max(0, Math.sin(ru * 3.2)), 6), r0 = cl(0.13 * cm.f / cp[2], 4, 12);
      dot(cp[0], cp[1], r0 * 1.7, TEAL, on * (0.5 + 0.4 * beat), 3.6);
      const g = c.createRadialGradient(cp[0], cp[1], 0, cp[0], cp[1], r0); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, mix(TEAL, '#FFFFFF', 0.7)); g.addColorStop(1, rgba(TEAL, 0.9)); ga(on); c.fillStyle = g; c.beginPath(); c.arc(cp[0], cp[1], r0, 0, TAU); c.fill(); }
  }
  // an incident: a glass disc, its alerts linked into one story, and a gauge for its score once it is ranked
  function cell(cm, C, u, a) {
    const pos = cellPos(C, u), p = cm.P(pos); if (!ok(p)) return null;
    const k = cm.f / p[2], isA = C.k === 'atk', grown = isA ? 1 + 0.22 * eo3(pr(u, GRP + 0.6, GRP + 1.0)) : 1, R = C.r * k * grown;
    const arrived = C.mem.filter(m => u >= m.t).length; if (!arrived && !(C.k === 'g1' || C.k === 'g2')) return null;
    const form = eo3(pr(u, C.mem[0].t, C.mem[0].t + 0.5)), gone = (C.k === 'g1' || C.k === 'g2') ? pr(u, GRP + 0.6, GRP + 0.8) : isA ? pr(u, UNF, UNF + 0.35) : 0;
    const ca = a * fog(p[2]) * (1 - gone) * (isA ? 1 : 1 - eio2(pr(u, GO2, GO2 + 1.2))); if (ca <= 0.003) return p;
    const hue = isA ? ATK : NEU('#CACECB');
    ga(ca * 0.85 * form); c.fillStyle = isA ? rgba(mix(ATK, '#000000', 0.8), 0.7) : rgba(NEU('#1D221E'), 0.72); c.beginPath(); c.arc(p[0], p[1], R, 0, TAU); c.fill();
    const sa = pr(u, RANK + 0.9 + 0.06 * (C.rank || 0), RANK + 1.6 + 0.06 * (C.rank || 0));
    if (C.score && sa > 0) gauge(p[0], p[1], R, (C.score / 100) * eo3(sa), ca, { lw: cl(R * 0.1, 2.5, 6), track: rgba(NEU('#A0A4A1'), 0.22), c0: isA ? mix(ATK, NEU('#151A16'), 0.5) : NEU('#515A53'), c1: isA ? mix(ATK, '#FFFFFF', 0.45) : COL.soft, head: isA ? ATK : COL.fg });
    else ringAt(p[0], p[1], R, hue, ca * form * 0.8, 1.3);
    // its members and the links that stitch them into one story
    const M = C.mem.map(m => [p[0] + m.o[0] * k * grown, p[1] + m.o[1] * k * grown]);
    if (isA) { const gm = [G1, G2].map((G, gi) => { const e = pr(u, GRP + 0.5 + 0.12 * gi, GRP + 0.8 + 0.12 * gi); return e > 0 ? [p[0] + (gi ? -0.36 : 0.36) * k * grown * 0.9, p[1] + (gi ? 0.3 : 0.32) * k * grown] : null; }).filter(x => x); M.push(...gm); }
    const lk = eo3(pr(u, (isA ? RISE + 0.75 : C.mem[C.mem.length - 1].t), (isA ? RISE + 1.15 : C.mem[C.mem.length - 1].t + 0.4)));
    const n = C.mem.length;
    if (lk > 0 && n > 1) { ga(ca * lk * 0.9); c.strokeStyle = isA ? mix(ATK, '#FFFFFF', 0.6) : NEU('#C2C6C3'); c.lineWidth = isA ? 1.8 : 1.1; c.beginPath();
      for (let i = 0; i < n; i++) { const A = M[i], B = M[(i + 1) % n]; c.moveTo(A[0], A[1]); c.lineTo(lp(A[0], B[0], lk), lp(A[1], B[1], lk)); }
      for (let i = n; i < M.length; i++) { const A = M[i], B = M[(i - n) % n]; c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); }
      c.stroke(); }
    M.forEach((m, i) => { const on = i < C.mem.length ? u >= C.mem[i].t : true; if (!on) return; const r = cl(0.07 * k, 2.2, 5);
      if (isA) dot(m[0], m[1], r, ATK, ca, 3); else dot(m[0], m[1], r * 0.85, NEU(NEU('#EAEDEB')), ca * 0.95); });
    // the snap: when the attack's alerts link, a flash
    if (isA) { const fl = pr(u, RISE + 1.0, RISE + 1.6); if (fl > 0 && fl < 1) ringAt(p[0], p[1], R + 30 * eo3(fl), '#FFFFFF', ca * (1 - fl) * 0.8, 1.6); }
    if (C.score && sa > 0) line(String(C.score), p[0] - R - 10, p[1] + 5, { size: cl(R * 0.36, 12, 17), weight: 600, fam: SANS, color: isA ? '#FFFFFF' : COL.soft, align: 'right', alpha: ca * sa });
    return p;
  }
  function single(cm, C, u, a) {
    // a related alert on its own, a tiny incident of one, until it is pulled into the attack
    const pos = cellPos(C, u), p = cm.P(pos); if (!ok(p) || u < C.mem[0].t) return;
    const k = cm.f / p[2], fa = a * fog(p[2]) * pr(u, C.mem[0].t, C.mem[0].t + 0.3) * (1 - pr(u, GRP + 0.6, GRP + 0.8)), r = cl(0.07 * k, 2.2, 5);
    const hot = pr(u, GRP - 0.3, GRP + 0.1);                // it is recognised as the same attack, and turns orange
    ringAt(p[0], p[1], C.r * k, mix(NEU('#CACECB'), ATK, hot), fa * 0.8, 1.2);
    dot(p[0], p[1], r, mix(NEU(NEU('#EAEDEB')), ATK, hot), fa, hot > 0.5 ? 3 : 0);
    if (hot > 0 && fa > 0.01) line(C.tag, p[0], p[1] - C.r * k - 10, { size: 13, weight: 600, fam: SANS, color: '#FFFFFF', align: 'center', alpha: fa * hot * (1 - pr(u, GRP + 0.3, GRP + 0.6)) });
  }
  function farCells(cm, u, a) {
    for (const F of FAR) {
      if (u < F.t) continue; const drift = eio3(pr(u, RANK + 0.2, RANK + 1.6)), pos = lp3(F.f, [XQ + 1 + 2 * F.h, F.f[1] + 1, F.f[2] + 4], drift), p = cm.P(pos); if (!ok(p)) continue;
      const k = cm.f / p[2], fa = a * fog(p[2]) * 0.4 * pr(u, F.t, F.t + 0.4) * (1 - 0.7 * drift) * (1 - pr(u, GO2, GO2 + 0.6)), R = 0.3 * k; if (fa <= 0.01) continue;
      ringAt(p[0], p[1], R, NEU('#B2B6B3'), fa, 1);
      for (let m = 0; m < F.n; m++) { const t = m / F.n * TAU + F.h * 6; dot(p[0] + R * 0.5 * Math.cos(t), p[1] + R * 0.5 * Math.sin(t), cl(0.05 * k, 1, 3), NEU(NEU('#E3E6E4')), fa); }
    }
  }
  function rising(cm, u, a) {
    for (const R of ALR) {
      const f = pr(u, R.t, R.t + 0.9); if (f <= 0 || f >= 1) continue;
      let to;
      if (R.to >= 0) { const C = CELLS[R.to], m = C.mem[R.m], cp = cellPos(C, R.t + 0.9); to = [cp[0] + m.o[0], cp[1] + m.o[1], cp[2]]; }
      else to = FAR[R.far].f;
      const from = [R.x, -0.05, R.z], w = bez3(from, [R.x, YL + 1.2, R.z], [lp(R.x, XL, 0.7), YL - 0.6, lp(R.z, ZL, 0.7)], to, eio2(f)), p = cm.P(w); if (!ok(p)) continue;
      const tr = []; for (let j = 5; j >= 0; j--) { const q = cm.P(bez3(from, [R.x, YL + 1.2, R.z], [lp(R.x, XL, 0.7), YL - 0.6, lp(R.z, ZL, 0.7)], to, eio2(Math.max(0, f - 0.025 * j)))); if (ok(q)) tr.push(q); }
      if (tr.length > 1) glowLine(tr, NEU('#ECEFED'), 1.1, a * 0.4 * Math.sin(Math.PI * f), 2.2);
      dot(p[0], p[1], 2, '#FFFFFF', a * fog(p[2]) * (0.4 + 0.6 * Math.sin(Math.PI * f)));
    }
  }
  // the attack's own alerts: along their lanes, through the gate, under the lens, then up into one incident
  function proAt(P, u) {
    const w = flow(u), d = (w - P.s) * V;
    const lift = pr(u, RISE + 0.1 * P.k - 0.05, RISE + 0.1 * P.k + 0.55);
    const base = thAt(P.th, Math.max(0, d));
    if (lift <= 0) return { w: base, d };
    const m = ATKC.mem[P.k], cp = cellPos(ATKC, RISE + 0.1 * P.k + 0.55), to = [cp[0] + m.o[0], cp[1] + m.o[1], cp[2]];
    const from = thAt(P.th, (WRISE + 0.1 * P.k - P.s) * V);
    return { w: bez3(from, [from[0], YL + 1.2, from[2]], [lp(from[0], XL, 0.7), YL - 0.6, lp(from[2], ZL, 0.7)], to, eio3(lift)), d, up: lift };
  }
  const heroT = u => 0.5 + flow(u);                         // the alert's pulse rests with the flow at each hold
  function protagonists(cm, u, a, skip0) {
    PRO.forEach(P => {
      const st = proAt(P, u); if (st.d < 0 || (st.up && st.up >= 1)) return; if (skip0 && P.k === 0) return;
      const p = cm.P(st.w); if (!ok(p)) return;
      const k = cm.f / p[2], r = cl(0.075 * k, 3.2, 7), post = st.d >= P.th.len;
      if (P.k === 0) attackDot(p[0], p[1], r, a, heroT(u), 1.2); else attackDot(p[0], p[1], r, a * pr(st.d, 0, 0.4), flow(u) + P.k * 0.3, 1.0);
      if (!post && P.k > 0) shape(p[0], p[1], r * 0.55, P.i, '#FFFFFF', a * 0.9);
    });
  }
  // the protagonist's label: its user, in EDR's format; at the gate it decodes to the one name every source now shares
  function heroTag(cm, u, a) {
    const P = PRO[0], st = proAt(P, u); if (st.up || st.d < 0) return; const p = cm.P(st.w); if (!ok(p)) return;
    const tg = (P.th.len - 0.2 - P.s * V) / V + P.s, gu = uOf(P.s + (P.th.len + 0.05) / V, [H1]);
    const before = u < gu, s = before ? o.hero[0] : decode(o.hero[1], u, gu, 0.45, 5);
    const ta = a * pr(u, ENT + 0.1, ENT + 0.5) * (1 - pr(u, SCAN - 0.6, SCAN - 0.2));
    tchip(s, p[0] + 14, p[1] - 14, { size: 13, key: 'alert', hue: ATK, color: COL.fg, alpha: ta, ls: 0.3 });
  }
  function response(cm, u, a) {
    const op = eo3(pr(u, UNF, UNF + 0.9)); if (op <= 0.003) return;
    const P = NODES.map(n => cm.P(n.p)); if (!P.every(ok)) return;
    const done = pr(u, DONE, SHUT(0) + 0.4), trace = pr(u, TRACE, TRACE + 0.9), lock = pr(u, TRACE + 0.85, TRACE + 1.15);
    // the attack path, left to right, with the attack flowing along it; once contained, each link is cut
    for (let j = 0; j < 4; j++) {
      const A = P[j], B = P[j + 1], e = eo3(pr(u, UNF + 0.35 + 0.12 * j, UNF + 0.75 + 0.12 * j)); if (e <= 0) continue;
      const cut = pr(u, Math.max(SHUT(j), SHUT(j + 1)), Math.max(SHUT(j), SHUT(j + 1)) + 0.35);
      const E = [lp(A[0], B[0], e), lp(A[1], B[1], e)], ra = 0.42 * cm.f / A[2];
      if (cut < 1) glowLine([[A[0] + ra, A[1]], [E[0] - (e >= 1 ? ra : 0), E[1]]], ATK, 2.2, a * op * (1 - cut), 3.2);
      if (cut > 0) { const mx = (A[0] + B[0]) / 2, gap = 14 * eo3(cut); dashed([[A[0] + ra, A[1]], [mx - gap, A[1]]], NEU('#A5A9A6'), 1.4, a * cut * 0.8, [4, 5]); dashed([[mx + gap, A[1]], [B[0] - ra, B[1]]], NEU('#A5A9A6'), 1.4, a * cut * 0.8, [4, 5]); }
      if (cut < 1 && e >= 1) for (let q = 0; q < 2; q++) { const f = (flow(u) * 0.8 + q * 0.5 + j * 0.17) % 1; dot(lp(A[0] + ra, B[0] - ra, f), A[1], 2.4, '#FFFFFF', a * (1 - cut) * Math.sin(Math.PI * f), 2.4); }
    }
    // the trace back to the root cause: a teal line, right to left (back in time), across endpoint and cloud
    if (trace > 0) { const x0 = P[4][0], x1 = lp(P[4][0], P[1][0], eo3(trace)); glowLine([[x0, P[4][1] + 34], [x1, P[1][1] + 34]], TEAL, 2, a * (1 - 0.6 * done), 3.4); dot(x1, P[1][1] + 34, 3.4, '#FFFFFF', a * (1 - pr(u, TRACE + 0.9, TRACE + 1.3)), 3); }
    NODES.forEach((n, j) => {
      const p = P[j], k = cm.f / p[2], sz = cl(0.56 * k, 30, 58), na = a * op * pr(u, UNF + 0.1 * j, UNF + 0.4 + 0.1 * j);
      const prop = eo3(pr(u, PROP + 0.12 * j, PROP + 0.5 + 0.12 * j)), cls = eo3(pr(u, SHUT(j), SHUT(j) + 0.45));
      // the fence: proposed, a dashed teal ring; approved, it sweeps shut and turns mint
      if (prop > 0) { const R = sz * 0.95; ga(na * prop * (1 - cls)); c.strokeStyle = TEAL; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(p[0], p[1], R, 0, TAU); c.stroke(); c.setLineDash([]);
        if (cls > 0) gauge(p[0], p[1], R, cls, na, { lw: 3, track: 'rgba(0,0,0,0)', c0: mix(MINT, NEU('#151A16'), 0.4), c1: MINT, head: mix(MINT, '#FFFFFF', 0.6) }); }
      if (cls < 1) dot(p[0], p[1], sz * 0.62, ATK, na * 0.5 * (1 - cls), 2.2);
      { const hit = pr(u, SHUT(j), SHUT(j) + 0.45); if (hit > 0 && hit < 1) ringAt(p[0], p[1], sz * (0.95 + 0.7 * eo3(hit)), mix(MINT, '#FFFFFF', 0.6), na * (1 - hit) * 0.9, 1.6); }
      iconTile(n.key, p[0], p[1], sz, cls > 0.5 ? MINT : ATK, na);
      line(n.name, p[0], p[1] + sz * 0.5 + 24, { size: 14, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: na });
      if (prop > 0) {
        const lab = cls > 0.5 ? n.done : n.act;
        tchip(lab, p[0], p[1] - sz * 0.95 - 14, { size: 13, align: 'center', hue: cls > 0.5 ? MINT : TEAL, key: cls > 0.5 ? 'check' : 'bolt', color: COL.fg, alpha: na * prop, ls: 0.3 });
      }
    });
    // the lock on the root cause, and its name
    if (lock > 0) { const p = P[1], sz = cl(0.56 * cm.f / p[2], 30, 58); tchip(o.rootCause, p[0], p[1] + sz * 0.5 + 54, { size: 13, align: 'center', hue: TEAL, key: 'query', color: COL.fg, alpha: a * lock, ls: 0.3 }); }
    if (lock > 0) { const p = P[1], s = lp(70, 40, eo3(lock)); ga(a * lock * (1 - 0.7 * pr(u, PROP, PROP + 0.4))); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.8; c.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(p[0] + sx * s, p[1] + sy * (s - 10)); c.lineTo(p[0] + sx * s, p[1] + sy * s); c.lineTo(p[0] + sx * (s - 10), p[1] + sy * s); }
      c.stroke(); }
  }
  function analyst(cm, u, a) {
    const f = cm.P(ANL); if (!ok(f)) return;
    const s = cm.f / f[2], aa = a * pr(u, PULL + 0.4, PULL + 1.4); if (aa <= 0.003) return;
    { const hx = f[0], hy = f[1] - 1.9 * s, g = c.createRadialGradient(hx, hy, 0, hx, hy, 2.4 * s); g.addColorStop(0, rgba(mix(TEAL, '#FFFFFF', 0.4), 0.16)); g.addColorStop(0.5, rgba(TEAL, 0.06)); g.addColorStop(1, rgba(NEU('#121713'), 0));
      ga(aa); c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 2.4 * s, 0, TAU); c.fill(); }
    // the head follows the proposals as they appear left to right, comes back to the middle, and the analyst leans in to approve
    const turn = lp(-0.55, 0.6, eio2(pr(u, PROP - 0.1, PROP + 1.1))) * (1 - eio2(pr(u, APPR - 1.4, APPR - 0.6)));
    const lean = eio2(pr(u, APPR - 0.55, APPR - 0.05)) * (1 - eio2(pr(u, APPR + 0.5, APPR + 1.6)));
    const key = mix(ATK, MINT, pr(u, DONE, SHUT(0) + 0.4));
    analystFigure(f[0], f[1], s, aa, { rim: NEU(NEU('#E6E9E7')), key, turn, lean, breath: flow(u) });
    // the decision: the AI proposes, the analyst approves
    const head = cm.P([ANL[0], -2.25, ANL[2]]); if (!ok(head)) return;
    const ap = pr(u, APPR - 0.7, APPR - 0.4), hit = pr(u, APPR, APPR + 0.5), dn = u >= APPR + 0.15;
    if (ap > 0) {
      tchip(dn ? o.approved : o.approve, head[0], head[1] - 12, { size: 14, align: 'center', hue: dn ? MINT : TEAL, key: dn ? 'check' : 'person', color: COL.fg, alpha: aa * ap, ls: 0.3 });
      if (hit > 0 && hit < 1) ringAt(head[0], head[1] - 18, 20 + 50 * eo3(hit), '#FFFFFF', aa * (1 - hit), 1.6);
    }
    // the approval travels: up from the chip to the middle of the chain, then outwards along it to every action
    const P = NODES.map(n => cm.P(n.p)); if (!P.every(ok)) return;
    const up = pr(u, APPR + 0.05, DONE), fade = 1 - pr(u, SHUT(0) + 0.2, SHUT(0) + 0.7);
    if (up > 0 && fade > 0) {
      const m = P[2], szm = cl(0.56 * cm.f / m[2], 30, 58), A = [head[0], head[1] - 30], B = [m[0], m[1] + szm * 0.5 + 40], e = eio2(up), E = [lp(A[0], B[0], e), lp(A[1], B[1], e)];
      glowLine([A, E], MINT, 2, aa * fade * 0.9, 3.4); if (up < 1) dot(E[0], E[1], 3.6, '#FFFFFF', aa, 3);
      for (const dir of [-1, 1]) for (let j = 2; j !== 2 + 3 * dir; j += dir) {
        const k2 = j + dir; if (k2 < 0 || k2 > 4) break; const g = pr(u, SHUT(j), SHUT(k2)); if (g <= 0) continue;
        const Pa = P[j], Pb = P[k2], X = [lp(Pa[0], Pb[0], eio2(g)), lp(Pa[1], Pb[1], eio2(g))];
        glowLine([[Pa[0], Pa[1]], X], MINT, 2.2, aa * fade * 0.85, 3.6); if (g < 1) dot(X[0], X[1], 3.4, '#FFFFFF', aa * fade, 3);
      }
    }
  }
  // a label attached to its object: an anchor that pings, a leader line, then the words rise out of their slot
  function callout(cm, P, offs, name, fact, t0, u, a, acc = TEAL) {
    if (u < t0) return; const p = Array.isArray(P[0]) ? P[0] : cm.P(P); if (!ok(p)) return;
    let ox = offs[0][1], oy = offs[0][2];
    for (let i = 1; i < offs.length; i++) if (u > offs[i - 1][0]) { const e = eio2(pr(u, offs[i - 1][0], offs[i][0])); ox = lp(offs[i - 1][1], offs[i][1], e); oy = lp(offs[i - 1][2], offs[i][2], e); }
    a *= cl((Math.min(p[0], SW - p[0], p[1], SH - p[1]) - 50) / 60);
    if (a <= 0.003) return;
    { const x0 = ox >= 0 ? p[0] + ox - 12 : p[0] + ox - 330; if (x0 < 480) a *= cl((812 - (p[1] + oy + 48)) / 30); }
    if (a <= 0.003) return;
    const k = eo3(pr(u, t0, t0 + 0.35)), right = ox >= 0, lx = p[0] + ox, ly = p[1] + oy, bx = right ? lx - 12 : lx + 12, facts = [].concat(fact);
    dot(p[0], p[1], 3.4, '#FFFFFF', a * k, 2.6); ringAt(p[0], p[1], 6 + 14 * (1 - k), '#FFFFFF', a * k * 0.8, 1.2);
    ga(a * 0.85); c.strokeStyle = LIT; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lp(p[0], bx, k), lp(p[1], ly - 5, k)); c.stroke();
    if (k >= 1) { ga(a); c.strokeStyle = acc; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx, ly - 19); c.lineTo(bx, ly + 9 + 19 * facts.length); c.stroke(); }
    const bw = Math.max(tw(name, { size: 18, weight: 600, fam: DISP }), ...facts.map(f => tw(f, { size: 14, weight: 500, fam: SANS }))), sx = right ? lx - 8 : lx - bw - 8;
    c.save(); c.shadowColor = rgba(NEU('#121713'), 0.9); c.shadowBlur = 26; ga(a * eo2(pr(u, t0 + 0.15, t0 + 0.55)) * 0.62); c.fillStyle = rgba(NEU('#121713'), 1); rrect(sx, ly - 22, bw + 16, 34 + 19 * facts.length, 10); c.fill(); c.restore();
    c.save(); c.shadowColor = rgba(NEU('#060B07'), 0.95); c.shadowBlur = 12;
    withAlpha(a, () => {
      mtext(name, lx, ly, { size: 18, weight: 600, fam: DISP, color: '#FFFFFF', t0: t0 + 0.2, align: right ? 'left' : 'right', st: 0.04 }, u);
      facts.forEach((f, j) => mtext(f, lx, ly + 23 + 19 * j, { size: 14, weight: 500, fam: SANS, color: COL.soft, t0: t0 + 0.3 + 0.08 * j, align: right ? 'left' : 'right', st: 0.025 }, u));
    });
    c.restore();
  }
  // the count: 11,482 alerts in (part 1's morning), 38 incidents out
  function counter(cm, u, a) {
    const p = cm.P([XL + 3.4, YL + 0.2, ZL - 1.2]); if (!ok(p)) return;
    const ca = a * pr(u, SCAN - 0.2, SCAN + 0.3) * (1 - pr(u, GO2, GO2 + 0.4)); if (ca <= 0.003) return;
    const inc = Math.round(o.incidents * eo2(pr(u, RISE - 0.4, RISE + 1.4)));
    num(o.alerts, p[0], p[1], { size: 34, weight: 300, color: COL.fg, alpha: ca });
    line(o.alertsWord, p[0], p[1] + 22, { size: 14, weight: 500, fam: SANS, color: COL.soft, alpha: ca });
    line('→', p[0] + 128, p[1] - 4, { size: 26, weight: 300, fam: DISP, color: TEALT, alpha: ca * pr(u, RISE - 0.4, RISE) });
    num(String(inc), p[0] + 168, p[1], { size: 34, weight: 300, color: '#FFFFFF', alpha: ca * pr(u, RISE - 0.4, RISE) });
    line(o.incidentsWord, p[0] + 168, p[1] + 22, { size: 14, weight: 500, fam: SANS, color: COL.soft, alpha: ca * pr(u, RISE - 0.4, RISE) });
  }

  function world(u, cm, a, skipHero) {
    const w = flow(u);
    floorGlow(cm, a * pr(u, 0.4, 1.2));
    sources(cm, u, a);
    records(cm, u, w, a);
    gate(cm, u, a);
    lens(cm, u, a);
    rising(cm, u, a);
    farCells(cm, u, a);
    const cells = CELLS.filter(C => C.n > 1).map(C => [C, cm.P(cellPos(C, u))]).filter(x => ok(x[1])).sort((x, y) => y[1][2] - x[1][2]);
    single(cm, G1, u, a); single(cm, G2, u, a);
    for (const [C] of cells) cell(cm, C, u, a);
    protagonists(cm, u, a, skipHero);
    if (!skipHero) heroTag(cm, u, a);
    counter(cm, u, a);
    response(cm, u, a);
    analyst(cm, u, a);
    // what each stage is, on its object
    const gateP = [XG, -2.1, 4.5];
    callout(cm, gateP, [[0, 40, -96], [H2, 40, -96]], o.callouts[0][0], o.callouts[0][1], H1 - 1.9, u, a * (1 - pr(u, H1 + 0.6, H1 + 1.0)));
    callout(cm, [XL - RL, YL, ZL], [[0, -60, 54]], o.callouts[1][0], o.callouts[1][1], RISE + 1.2, u, a * (1 - pr(u, GO2 + 0.2, GO2 + 0.6)));
    callout(cm, slot(0), [[0, 74, -24]], o.callouts[2][0], o.callouts[2][1], RANK + 1.25, u, a * (1 - pr(u, GO2, GO2 + 0.3)));
    callout(cm, RC.p, [[0, -30, 178]], o.callouts[3][0], o.callouts[3][1], TRACE + 1.1, u, a);
  }
  const raw = {
    id: o.id, L, marks: HOLDS,
    probeK(k, pts) { const cm = orbitCam(k); return pts.map(q => cm.P(q)); },
    probe(u, pts) { const cm = orbitCam(camK(u)); return pts.map(q => cm.P(q)); },
    T: { RISE, GRP, RANK, H1, H2, GO2, UNF, TRACE, PROP, PULL, APPR, DONE, TTL, L },
    draw(u) {
      const cm = orbitCam(camK(Math.min(u, L)));
      world(u, cm, 1);
      title(o.kicker, o.headline, u, TTL, L + 99);
    },
  };
  return libScene(raw, o, ENT);
});
