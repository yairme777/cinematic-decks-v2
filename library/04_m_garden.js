/* ===== LIB.garden: "the garden" (platform; organic) =====
   The data lake is a luminous pool, seen at an angle. The platform's core rises around it first: a ring of lit orbs in
   the brand colour. Around them lies a sunflower of dormant seeds: the whole catalogue of use cases, already there.
   Family by family, the seeds bloom: a stem of light grows from the pool and an orb opens in the family's hue, inside
   out, wedge after wedge, and the counter of use cases climbs. The camera walks round the bloom as the second half
   grows. Last, it pulls back: the bloom is one flower in a dark field, and ribbons of light carry it to the remote sites
   and teams, each a small bloom of its own.
   Proves: a modular platform: use cases (not tools) switch on, one by one, on one data lake (LIB.hive's point, as a
           living bloom).
   Camera: a push toward the pool as it lights (look closer at the core), a crane up and pull back to the whole bloom as
   the families open (context), a slow walk round it as the rest grows (reveal the far side), a long pull back and crane
   up to the sites (context: every site). Tempo: calm, a quick growth per family, still holds. Look: aurora.
   Holds: 4 (core, add, every, reach). Entry: 0.8 s dissolve.
   Colour: the lake, the core, the stems and the ribbons are the platform (the theme's brand); the ten families keep the
   hive's graded categorical hues (a family hue within 20 degrees of the brand takes the spare hue that reads farthest
   from the core and its neighbours, as in the hive; under emerald the original rule stands, and no family moves).
   opts: kicker, headlines [4], lake (the pool's label), counter (the counter's caption), coreName, core [9 labels],
         fams [10 x { name, cells: [[label, short?], ...], hue? }] (the hive's families; their cells count the use cases),
         groups [[family indices], [family indices]] (which families bloom at hold 2 and hold 3), sites [4 x { name, key }]
   Cut it into deck items without changing a frame:
       const S = LIB.garden(); splitScene(S, S.marks.slice(0, -1), S.ITEM_IDS)   // 'core', 'add', 'every', 'reach'
   Usage: LIB.garden({ headlines: ['One data lake at the core.', ...], sites: [{ name: 'Plants', key: 'server' }, ...] }) */
libModule('garden', {
  name: 'The garden', category: 'platform', twin: 'hive', form: 'organic',
  proves: 'A modular platform: use cases bloom, family by family, on one data lake',
  best: 'Platform modules, licences and capabilities without boxes: start with what you need, add use cases (not tools) on the same data (an organic alternative to the hive)',
  opts: { kicker: 'small line over each headline', headlines: '4 headlines, one per hold', lake: 'the pool\'s label', counter: 'the counter\'s caption',
          coreName: 'the core\'s name', core: '9 core capabilities (labels)', fams: '10 families { name, cells: [[label, short?]], hue? }',
          groups: '[[families at hold 2], [families at hold 3]]', sites: '4 remote sites { name, key } (hold 4)' },
  demo: {},
}, (opts) => {
  const DEF_HEADS = ['One data lake at the core.', 'Add use cases, not tools.', 'One lake. Every use case.', 'Every site. Every team. One platform.'];
  const o = Object.assign({ id: 'garden', look: 'aurora', kicker: 'The platform · Modular by design', headlines: DEF_HEADS, lake: 'Data lake',
    counter: 'Use cases switched on', coreName: 'Core platform',
    core: ['SIEM', 'Analytics and UEBA', 'Automation', 'Case management', 'Threat hunting', 'Dashboards', 'Data federation', 'Event forwarding', 'Multi-tenancy'],
    groups: [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]],
    sites: [{ name: 'Data centres', key: 'server' }, { name: 'Cloud', key: 'cloud' }, { name: 'Remote sites', key: 'route' }, { name: 'Distributed teams', key: 'person' }] }, opts);
  const HEADS = Array.from({ length: 4 }, (_, i) => String((o.headlines && o.headlines[i]) || DEF_HEADS[i]));
  const CORE = o.core.slice(0, 9), NC = CORE.length;
  // ---------- the families (the hive's table: names, cells, graded hues) ----------
  const DEF_FAMS = [
    { name: 'Detection and response', hue: '#3FA9F5', cells: [['EDR'], ['Endpoint protection'], ['NDR'], ['ITDR'], ['CDR'], ['Forensics'], ['Decoy accounts'], ['File integrity']] },
    { name: 'Threat intelligence', hue: '#E2AE84', cells: [['Threat intel management', 'Threat intel'], ['Curated intelligence', 'Curated intel'], ['Additional intel feeds', 'Intel feeds'], ['CTI playbooks']] },
    { name: 'Cloud security', hue: '#7A90F8', cells: [['Cloud posture'], ['Cloud entitlements', 'Entitlements'], ['Workload protection', 'Workloads'], ['Kubernetes security', 'Kubernetes']] },
    { name: 'Application security', hue: '#A08BF5', cells: [['Application security posture', 'AppSec posture'], ['Code security', 'Code'], ['Web app and API security', 'Web app and API'], ['Agentless workload scanning', 'Agentless'], ['CI/CD pipeline security', 'CI/CD']] },
    { name: 'Exposure, risk and compliance', hue: '#E8C64E', cells: [['Exposure management', 'Exposure'], ['Attack surface management', 'Attack surface'], ['Vulnerability management', 'Vulnerabilities'], ['Compliance posture', 'Compliance'], ['Remediation playbooks', 'Remediation']] },
    { name: 'IT operations', hue: '#B7E056', cells: [['Asset management', 'Assets'], ['IT health metrics', 'IT health'], ['Hygiene playbooks', 'Hygiene']] },
    { name: 'Data security', hue: '#2EBE86', cells: [['Data classification', 'Classification'], ['Data security posture', 'Data posture'], ['Access governance', 'Access'], ['Data detection and response', 'Data detection'], ['Endpoint DLP', 'DLP']] },
    { name: 'Email security', hue: '#EDE2D0', cells: [['Email security']] },
    { name: 'AI security', hue: '#EE82C6', cells: [['Shadow AI'], ['AI detection and response', 'AI detection'], ['AI supply chain security', 'AI supply chain'], ['AI runtime security', 'AI runtime'], ['AI security posture', 'AI posture']] },
    { name: 'AI agents', hue: '#C3A2F7', cells: [['AI assistant'], ['Autonomous agents'], ['Custom agents']] },
  ];
  const FAMS = (o.fams || DEF_FAMS).map((F, i) => Object.assign({}, DEF_FAMS[i % DEF_FAMS.length], F));
  const GROUPS = o.groups.map(g => g.filter(i => i < FAMS.length));
  const ORDER = GROUPS[0].concat(GROUPS[1]);                  // the order the families bloom in
  // a family hue that would read as the brand (the platform) moves to a spare hue, as in the hive: under emerald by the
  // original rule (unchanged to the pixel; no spare fits there), in every other theme the family most like the core first,
  // to the spare (a lime, the reference's teal, a coral) that reads farthest from the core and from the wedges either side
  // of its own: at least 25 from the core and 12 from each of them (CIEDE2000, DE00). A near-white family never moves.
  const hueSat = h => { const [r, g, b] = hex(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0];
    const H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(H * 60 + 360) % 360, d / (1 - Math.abs(mx + mn - 1))]; };
  const hueD = (x, y) => { const d = Math.abs(x - y) % 360; return Math.min(d, 360 - d); };
  const BH = hueSat(COL.teal)[0], SPARE = ['#1FD1C1', '#F2936E'];
  const brandLike = F => { const [h, s] = hueSat(F.hue); return s >= 0.35 && hueD(h, BH) < 20; };
  if (THEME_ID === 'emerald') FAMS.forEach(F => { if (!brandLike(F)) return;
    const q = SPARE.find(q => hueD(hueSat(q)[0], BH) >= 30 && FAMS.every(G => G === F || hueD(hueSat(G.hue)[0], hueSat(q)[0]) >= 15)); if (q) F.hue = q; });
  else {
    const CORE_C = [COL.teal, mix(COL.teal, COL.brandHi, 0.325)], gapC = h => Math.min(...CORE_C.map(c => DE00(h, c)));
    const near = f => { const k = ORDER.indexOf(f), n = ORDER.length; return k < 0 ? [] : [ORDER[(k + 1) % n], ORDER[(k + n - 1) % n]].filter(j => j !== f); };
    const pale = h => { const v = hex(h); return Math.max(...v) + Math.min(...v) > 408; };   // HSL lightness above 0.8: never reads as a brand
    FAMS.map((F, i) => i).filter(i => brandLike(FAMS[i]) && !pale(FAMS[i].hue)).sort((i, j) => gapC(FAMS[i].hue) - gapC(FAMS[j].hue)).forEach(i => {
      let best = null, bs = 12;
      for (const q of ['#7BD35F'].concat(SPARE)) { if (FAMS.some(G => G.hue === q)) continue;
        const dc = gapC(q), sc = Math.min(dc, ...near(i).map(j => DE00(q, FAMS[j].hue))); if (dc >= 25 && sc >= bs) { bs = sc; best = q; } }
      if (best) FAMS[i].hue = best; });
  }
  const NM = FAMS.reduce((s, F) => s + F.cells.length, 0), TOTAL = 1 + NC + NM;

  // ---------- timing (each hold lands 3 s after its headline has typed) ----------
  const rd = (t0, s) => Math.round((t0 + 0.1 + 0.7 + 0.055 * (s.split(' ').length - 1) + 3.0) * 100) / 100;
  const POOL0 = 0.3, CORE0 = 1.7, CSTEP = 0.17, TT1 = 3.2, H1 = rd(TT1, HEADS[0]);
  const MV2 = H1 + 0.5, G2 = H1 + 1.2, FST2 = 0.85, TT2 = G2 + FST2 * (GROUPS[0].length - 1) + 1.3, H2 = rd(TT2, HEADS[1]);
  const MV3 = H2 + 0.5, G3 = H2 + 1.0, FST3 = 0.8, TT3 = G3 + FST3 * (GROUPS[1].length - 1) + 1.4, H3 = rd(TT3, HEADS[2]);
  const MV4 = H3 + 0.5, SITE0 = MV4 + 1.4, TT4 = MV4 + 3.4, H4 = rd(TT4, HEADS[3]), L = H4, HOLDS = [H1, H2, H3, H4];
  const FAM_T = {};                                           // when each family starts to bloom
  GROUPS[0].forEach((f, k) => { FAM_T[f] = G2 + FST2 * k; }); GROUPS[1].forEach((f, k) => { FAM_T[f] = G3 + FST3 * k; });
  const FDUR = 1.0;                                           // a family's cells open over this long, inside out
  const rest = u => stillClock(u, HOLDS, 1.2);

  // ---------- the world: x right, y down (the pool is y = 0, the bloom rises to negative y), z forward ----------
  const LR = 2.0, R0 = 3.5, R1 = 8.2;                          // the pool, the inner and outer radius of the bloom
  const hgt = r => -0.32 - 0.045 * (r - 2) * (r - 2);          // a lotus: the bloom rises gently toward its rim
  const A0 = 2.25;                                            // where the first family's wedge starts (radians)
  // the cells: a sunflower (golden angle) of NM seeds, cut into contiguous wedges by angle, one wedge per family
  const SEED = Array.from({ length: NM }, (_, j) => { const r = R0 + (R1 - R0) * Math.sqrt((j + 0.5) / NM), a = j * 2.39996323 + 0.4; return { r, a: ((a - A0) % TAU + TAU) % TAU }; });
  const byAng = SEED.map((_, j) => j).sort((p, q) => SEED[p].a - SEED[q].a);
  const CELLS = []; { let k = 0; for (const f of ORDER) { const mine = byAng.slice(k, k + FAMS[f].cells.length).sort((p, q) => SEED[p].r - SEED[q].r); k += FAMS[f].cells.length;
      mine.forEach((j, m) => { const s = SEED[j], a = s.a + A0; CELLS.push({ f, m, n: mine.length, P: [s.r * Math.cos(a), hgt(s.r), s.r * Math.sin(a)], a, r: s.r }); }); } }
  // faint seeds beyond the rim: room to grow (never lit)
  const ROOM = Array.from({ length: 34 }, (_, j) => { const a = j * TAU / 34 + 0.09 * Math.sin(j * 1.7), r = R1 + 0.9 + 0.35 * hs(j, 3); return [r * Math.cos(a), hgt(r), r * Math.sin(a)]; });
  const COREP = Array.from({ length: NC }, (_, k) => { const a = -Math.PI / 2 + k * TAU / NC, r = 2.65; return [r * Math.cos(a), -0.42, r * Math.sin(a)]; });
  // ---------- camera: orbit keys (the reason for each move beside it) ----------
  const KC = { t: [0, -0.4, 0], d: 9.6, p: 0.56, y: 0.0, f: 1150 };            // close on the pool and its core
  const K0 = Object.assign({}, KC, { d: 11.5, p: 0.5 });                        // the entry: a touch wider (it pushes in)
  const KB = { t: [0, -1.1, 1.5], d: 30, p: 0.9, y: 0.0, f: 1150 };          // crane up, pull back: the whole bloom
  const KR = Object.assign({}, KB, { y: 0.75 });                                // walk round it: the far side grows
  const KF = { t: [0, -1.0, 0.8], d: 56, p: 1.0, y: 0.75, f: 1150 };            // pull back, crane up: every site
  const SEQ = [[0, K0], [TT1 - 0.6, KC, eio2], [MV2, KC], [MV2 + 2.8, KB, eio3], [MV3, KB], [MV3 + 3.0, KR, eio2], [MV4, KR], [MV4 + 3.2, KF, eio3]];
  const camAt = u => orbitCam(camPath(SEQ, u));
  // the remote sites: placed where they read at the final camera (screen points cast down onto the pool's plane)
  const onPlane0 = (k, sx, sy) => { const cm = orbitCam(k), cy_ = Math.cos(k.y), sy_ = Math.sin(k.y), cp = Math.cos(k.p), sp_ = Math.sin(k.p), X = (sx - 800) / cm.f, Y = (sy - 450) / cm.f;
    const dy = cp * Y + sp_, Z1 = -sp_ * Y + cp, dx = cy_ * X + sy_ * Z1, dz = -sy_ * X + cy_ * Z1, t = -cm.pos[1] / dy; return [cm.pos[0] + t * dx, 0, cm.pos[2] + t * dz]; };
  const SITES = o.sites.slice(0, 4), SXY = [[300, 640], [1290, 600], [330, 330], [1260, 300]];
  const SITEP = SITES.map((_, k) => onPlane0(KF, SXY[k][0], SXY[k][1])), SA = SITEP.map(P => Math.atan2(P[2], P[0]));
  // ---------- small helpers ----------
  const P3 = (cm, p) => { const q = cm.P(p); return q && q[2] > 0.5 ? q : null; };
  const lit = (u, cell) => { const t0 = FAM_T[cell.f] + FDUR * cell.m / Math.max(1, cell.n); return eo3(pr(u, t0, t0 + 0.55)); };
  const grow = (u, cell) => { const t0 = FAM_T[cell.f] + FDUR * cell.m / Math.max(1, cell.n) - 0.25; return eo3(pr(u, t0, t0 + 0.45)); };
  const stemPts = (cm, P, k) => { const a = Math.atan2(P[2], P[0]), r0 = Math.hypot(P[0], P[2]) * k, B = [r0 * Math.cos(a), 0, r0 * Math.sin(a)], M = [lp(B[0], P[0], 0.45), lp(0, P[1], 0.85), lp(B[2], P[2], 0.45)];
    const out = []; for (let i = 0; i <= 8; i++) { const t = i / 8, s = 1 - t, w = [s * s * B[0] + 2 * s * t * M[0] + t * t * P[0], s * s * B[1] + 2 * s * t * M[1] + t * t * P[1], s * s * B[2] + 2 * s * t * M[2] + t * t * P[2]], q = P3(cm, w); if (q) out.push(q); } return out; };
  const famLabel = (F, x, y, al, a, hue) => {                  // a family's name and its use cases, beside its wedge (no plate: words on light)
    if (a <= 0.003) return;
    const n = F.cells.length, sh = F.cells.map(q => q[1] || q[0]), facts = n === 1 ? '1 use case' : n + ' use cases  ·  ' + sh.slice(0, 2).join(' · ') + (n > 2 ? ' …' : '');
    const w = tw(F.name, { size: 18, weight: 600, fam: DISP }), dx = al === 'right' ? -1 : 1;
    orb(x + (al === 'right' ? 10 : -10), y - 6, 5, hue, a, { halo: 2.4, rim: false });
    line(F.name, x + 8 * dx, y, { size: 18, weight: 600, fam: DISP, color: '#FFFFFF', align: al, alpha: a });
    line(facts, x + 8 * dx, y + 22, { size: 14, weight: 500, fam: SANS, color: COL.soft, align: al, alpha: a });
    return w;
  };
  const famLabelA = (u, f, g) => { const done = FAM_T[f] + FDUR + 0.2, H = HOLDS[g + 1]; return pr(u, done, done + 0.4) * (1 - pr(u, H + 0.3, H + 0.65)); };

  function draw(u) {
    const ru = rest(u), cm = camAt(u), a = pr(u, 0, 0.6);
    const C0 = P3(cm, [0, 0, 0]);
    // ---- the remote sites (hold 4): small blooms far out on the dark, linked to the pool by ribbons of light ----
    const sa = pr(u, SITE0, SITE0 + 1.2);
    if (sa > 0) SITES.forEach((S, k) => {
      const P = SITEP[k], q = P3(cm, P); if (!q) return;
      const t0 = SITE0 + 0.25 * k, e = eo3(pr(u, t0, t0 + 1.3));
      const arc = []; for (let i = 0; i <= 24; i++) { const t = i / 24, w = [lp(LR * Math.cos(SA[k]) * 1.1, P[0], t), -Math.sin(Math.PI * t) * 3.2, lp(LR * Math.sin(SA[k]) * 1.1, P[2], t)], p = P3(cm, w); if (p) arc.push(p); }
      if (arc.length > 2 && e > 0) {
        ribbonPath(polyPart(arc, e), t => lp(5, 2.6, t), COL.teal, 0.8 * a, { tube: true, glow: 7 });
        if (e >= 1) for (let m = 0; m < 6; m++) { const f = (ru * 0.16 + m / 6 + k * 0.11) % 1, p = polyAt(arc, f); dot(p[0], p[1], 2.0, '#FFFFFF', 0.85 * Math.sin(Math.PI * f) * a, 2.4); }
      }
      const ba = a * pr(u, t0 + 0.9, t0 + 1.5); if (ba <= 0) return;
      lightPool(q[0], q[1], 70, COL.teal, ba * 0.7, 0.55);
      for (let j = 0; j < 9; j++) { const ff = j * 2.39996, rr = 0.9 * Math.sqrt((j + 0.5) / 9) + 0.25, w = [P[0] + rr * Math.cos(ff), -0.25 - 0.1 * rr, P[2] + rr * Math.sin(ff)], p = P3(cm, w); if (!p) continue;
        orb(p[0], p[1], Math.max(2.2, 0.28 * cm.f / p[2]), mix(COL.teal, COL.brandHi, 0.4 * hs(j, k)), ba, { halo: 2.4, rim: false }); }
      tchip(S.name, q[0], q[1] + 44, { size: 14, key: S.key, hue: COL.teal, align: 'center', alpha: ba * pr(u, t0 + 1.2, t0 + 1.6), ls: 0.3 });
    });
    // ---- the pool: a disc of light at an angle, rippling outward ----
    const pa = a * eo2(pr(u, POOL0, POOL0 + 1.6));
    if (pa > 0 && C0) {
      const ring = (r, wob = 0, sd = 0) => { const out = []; for (let i = 0; i <= 56; i++) { const f = i / 56 * TAU, rr = r * (1 + wob * noise2(Math.cos(f) * 1.6 + sd, Math.sin(f) * 1.6 + ru * 0.25)), p = P3(cm, [rr * Math.cos(f), 0, rr * Math.sin(f)]); if (p) out.push(p); } return out; };
      const rim = ring(LR), xs = rim.map(p => p[0]), ys = rim.map(p => p[1]), rx = (Math.max(...xs) - Math.min(...xs)) / 2, ry = (Math.max(...ys) - Math.min(...ys)) / 2;
      lightPool(C0[0], C0[1], rx * 2.6, COL.teal, pa * 0.55, ry / rx);
      ga(pa * 0.9); c.fillStyle = BRH('#0C3A22'); c.beginPath(); rim.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill();
      lightPool(C0[0], C0[1], rx * 1.05, mix(COL.teal, '#FFFFFF', 0.25), pa * 0.9, ry / rx);
      for (let k = 0; k < 4; k++) { const f = (ru * 0.12 + k / 4) % 1, rr = ring(LR * (0.15 + 0.85 * f), 0.07, k * 3.1); if (rr.length > 2) { ga(pa * 0.55 * Math.sin(Math.PI * f)); c.strokeStyle = mix(COL.teal, '#FFFFFF', 0.5); c.lineWidth = 1.3; c.beginPath(); rr.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } }
      ga(pa); c.strokeStyle = mix(COL.teal, '#FFFFFF', 0.4); c.lineWidth = 2.4; c.beginPath(); rim.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
      ga(pa * 0.35); c.strokeStyle = COL.teal; c.lineWidth = 9; c.stroke();
      // the lake's label: under the pool's near rim, gone once the bloom covers it
      line(o.lake, C0[0], C0[1] + 6, { size: 16, weight: 600, fam: SANS, color: '#FFFFFF', align: 'center', alpha: pa * pr(u, 1.4, 2.0) * (1 - pr(u, MV2 + 0.2, MV2 + 0.6)) });
    }
    // ---- pollen: light rising off the pool (texture; on the rest clock, so it stops at a hold) ----
    if (C0) { c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 150; i++) { const f = (ru * (0.05 + 0.03 * hs(i, 2)) + hs(i, 5)) % 1, r = LR * Math.sqrt(hs(i, 7)) + f * 2.4 * hs(i, 8), an = hs(i, 9) * TAU + f * 0.8,
          p = P3(cm, [r * Math.cos(an), -f * 4.5, r * Math.sin(an)]); if (!p) continue; const al = a * pa * 0.6 * Math.sin(Math.PI * f); if (al <= 0.01) continue;
        ga(al); c.fillStyle = i % 5 ? mix(COL.teal, '#FFFFFF', 0.55) : '#FFFFFF'; c.beginPath(); c.arc(p[0], p[1], 1.1 + 0.8 * hs(i, 11), 0, TAU); c.fill(); }
      c.restore(); }
    // ---- the bloom: every cell (core, family cells, room seeds) depth-sorted, far first ----
    const items = [];
    COREP.forEach((P, k) => { const q = P3(cm, P); if (q) items.push({ q, P, k: 'core', i: k }); });
    CELLS.forEach((cell, i) => { const q = P3(cm, cell.P); if (q) items.push({ q, P: cell.P, k: 'cell', i }); });
    ROOM.forEach((P, i) => { const q = P3(cm, P); if (q) items.push({ q, P, k: 'room', i }); });
    items.sort((p, q) => q.q[2] - p.q[2]);
    const breathe = (i, k) => 1 + 0.06 * Math.sin(ru * 1.1 + i * 1.7 + k);
    for (const it of items) {
      const q = it.q, rpx = s => s * cm.f / q[2];
      if (it.k === 'room') { dot(q[0], q[1], Math.max(1.2, rpx(0.07)), COL.soft, a * 0.35 * pr(u, MV2, MV2 + 1.5)); continue; }
      if (it.k === 'core') {
        const t0 = CORE0 + CSTEP * it.i, e = eo3(pr(u, t0, t0 + 0.6)), g = eo3(pr(u, t0 - 0.2, t0 + 0.3)); if (g <= 0) continue;
        const st = stemPts(cm, it.P, 0.55); if (st.length > 1) ribbonPath(polyPart(st, g), 2.2, COL.teal, a * 0.7, { glow: 3 });
        const hue = mix(COL.teal, COL.brandHi, 0.15 + 0.35 * (it.i % 3) / 2);
        if (e > 0) orb(q[0], q[1], rpx(0.3) * (0.4 + 0.6 * e) * breathe(it.i, 0), hue, a * e, { halo: 2.6 });
        continue;
      }
      const cell = CELLS[it.i], F = FAMS[cell.f], e = lit(u, cell), g = grow(u, cell);
      if (e <= 0) { dot(q[0], q[1], Math.max(1.4, rpx(0.09)), COL.soft, a * 0.45 * pr(u, MV2, MV2 + 1.2)); if (g <= 0) continue; }   // dormant: a seed, already in the catalogue
      const st = stemPts(cm, cell.P, 0.62); if (st.length > 1 && g > 0) ribbonPath(polyPart(st, g), 1.8, mix(F.hue, COL.teal, 0.35), a * 0.6, { glow: 2.5 });
      if (e > 0) { const flash = Math.sin(Math.PI * pr(u, FAM_T[cell.f] + FDUR * cell.m / cell.n, FAM_T[cell.f] + FDUR * cell.m / cell.n + 0.7));
        if (flash > 0.01) lightPool(q[0], q[1], rpx(1.2), F.hue, a * flash * 0.7);
        orb(q[0], q[1], rpx(0.34) * (0.3 + 0.7 * e) * breathe(it.i, 2), mix(F.hue, '#FFFFFF', 0.08 * (cell.m % 2)), a * e, { halo: 2.4 }); }
    }
    const litPts = [];                                         // where the lit cells are on screen (labels keep clear of them)
    for (const it of items) { if (it.k === 'room') continue; const on = it.k === 'core' ? u > CORE0 : lit(u, CELLS[it.i]) > 0; if (on) litPts.push([it.q[0], it.q[1], (it.k === 'core' ? 0.3 : 0.34) * cm.f / it.q[2] * 1.3 + 4]); }
    // ---- words on the objects ----
    // the core: its name and capabilities, to the right of the ring (hold 1)
    const ca = a * pr(u, TT1 + 0.2, TT1 + 0.7) * (1 - pr(u, H1 + 0.3, H1 + 0.65));
    if (ca > 0) { const q = P3(cm, COREP[2]) || [1100, 450], x = Math.max(q[0] + 60, 1040), y = q[1] - 30;
      ga(ca * 0.85); c.strokeStyle = COL.teal; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 12, y - 19); c.lineTo(x - 12, y + 9 + 19 * 3); c.stroke();
      line(o.coreName, x, y, { size: 18, weight: 600, fam: DISP, color: '#FFFFFF', alpha: ca });
      [CORE.slice(0, 3), CORE.slice(3, 6), CORE.slice(6, 9)].forEach((g, j) => line(g.join(' · '), x, y + 23 + 19 * j, { size: 14, weight: 500, fam: SANS, color: COL.soft, alpha: ca })); }
    // the families: each named beside its wedge, outward from the pool, while its group is the subject
    if (C0) GROUPS.forEach((grp, g) => {
      const LB = [];
      grp.forEach(f => { const al = famLabelA(u, f, g) * a; if (al <= 0.003) return;
        const mine = CELLS.filter(q => q.f === f), am = Math.atan2(mine.reduce((s, q) => s + Math.sin(q.a), 0), mine.reduce((s, q) => s + Math.cos(q.a), 0));
        // the anchor: the wedge's outermost lit cell; the label sits beyond it, outward from the pool
        let tip = null; mine.forEach(q => { const p = P3(cm, q.P); if (p && (!tip || Math.hypot(p[0] - C0[0], p[1] - C0[1]) > Math.hypot(tip[0] - C0[0], tip[1] - C0[1]))) tip = p; }); if (!tip) return;
        const right = tip[0] >= C0[0], w = Math.max(tw(FAMS[f].name, { size: 18, weight: 600, fam: DISP }), 250) + 24;
        const L_ = { f, al, tip, right, w, x: tip[0] + (right ? 26 : -26), y: tip[1] + (tip[1] < C0[1] ? -10 : 26) };
        // push it outward from the pool until it clears every lit cell
        const dl = Math.hypot(tip[0] - C0[0], tip[1] - C0[1]) || 1, ux = (tip[0] - C0[0]) / dl, uy = (tip[1] - C0[1]) / dl;
        const hit = () => litPts.some(([px, py, pr_]) => { const x0 = L_.right ? L_.x - 18 : L_.x - L_.w, x1 = L_.right ? L_.x + L_.w : L_.x + 18; return px + pr_ > x0 && px - pr_ < x1 && py + pr_ > L_.y - 22 && py - pr_ < L_.y + 30; });
        for (let i = 0; i < 30 && hit(); i++) { L_.x += ux * 10; L_.y += uy * 10; }
        LB.push(L_); }); 
      // per side, top to bottom: keep 54 px apart, inside the frame, clear of the title, the counter and the rail
      [true, false].forEach(side => { const S_ = LB.filter(l => l.right === side).sort((p, q) => p.y - q.y);
        S_.forEach((l, i) => { l.y = cl(l.y, 222, side ? 735 : 770); if (i) l.y = Math.max(l.y, S_[i - 1].y + 54);
          l.x = side ? Math.min(l.x, 1515 - l.w) : Math.max(l.x, 24 + l.w); });
        for (let i = S_.length - 1; i >= 0; i--) { const lim = side ? 735 : 770; if (S_[i].y > lim) S_[i].y = lim; if (i < S_.length - 1) S_[i].y = Math.min(S_[i].y, S_[i + 1].y - 54); } });
      LB.forEach(l => { const ax = l.x + (l.right ? -14 : 14), ay = l.y - 6;
        if (Math.hypot(ax - l.tip[0], ay - l.tip[1]) > 30) { ga(l.al * 0.7); c.strokeStyle = mix(FAMS[l.f].hue, '#FFFFFF', 0.35); c.lineWidth = 1.2; c.beginPath(); c.moveTo(l.tip[0], l.tip[1]); c.quadraticCurveTo(lp(l.tip[0], ax, 0.5), ay, ax, ay); c.stroke(); }
        famLabel(FAMS[l.f], l.x, l.y, l.right ? 'left' : 'right', l.al, FAMS[l.f].hue); });
    });
    // ---- the counter: use cases switched on (the lake, the core, then every family's cells) ----
    let n = pr(u, POOL0 + 0.4, POOL0 + 1.0);
    for (let k = 0; k < NC; k++) n += eo3(pr(u, CORE0 + CSTEP * k, CORE0 + CSTEP * k + 0.6));
    for (const cell of CELLS) n += lit(u, cell);
    const na = a * pr(u, 1.6, 2.2);
    if (na > 0) { num(String(Math.round(n)), 1500, 820, { size: 54, weight: 300, color: COL.fg, align: 'right', alpha: na });
      line(o.counter, 1500, 852, { size: 15, weight: 500, fam: SANS, color: COL.soft, align: 'right', alpha: na }); }
    title(o.kicker, HEADS[0], u, TT1, H1 + 0.35);
    title(o.kicker, HEADS[1], u, TT2, H2 + 0.35);
    title(o.kicker, HEADS[2], u, TT3, H3 + 0.35);
    title(o.kicker, HEADS[3], u, TT4);
  }
  const S = libScene({ id: o.id, L, marks: HOLDS, look: o.look, draw }, o, 0.8);
  return Object.assign(S, { ITEM_IDS: ['core', 'add', 'every', 'reach'], T: { H1, H2, H3, H4, TT1, TT2, TT3, TT4, L }, TOTAL, camAt });
});
