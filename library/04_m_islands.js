/* ===== LIB.islands: "the archipelago" (problem; organic) =====
   A SOC's tool estate as an archipelago in a dark sea, seen from above at an angle. Seven domains are seven island
   groups, each in its own hue family, each ringed by its own shoal; every tool is a small lit island with its name and its
   own pulse (its own dashboard, its own rhythm). Between the groups is dark water: dashed links reach out from each
   shore and stop short, crossed, in the middle of the gap. One small light, the analyst, rows from group to group,
   leaving a wake: the only thing that crosses the water is a person, by hand.
   Proves: the estate is a set of silos: separate tools, nothing joins, correlation by hand (LIB.estate's point, organically).
   Camera: a low drift over the islands as they light up (the estate seen tool by tool, from inside), a wind-up, then the
   slowest move of the scene: a crane up and pull back to the whole archipelago (context: how many, how far apart).
   Tempo: calm lighting, the links reaching and failing, the analyst's hops, a still hold.
   Look: constellation (points of light). Holds: 1 (L). Entry: 0.8 s dissolve.
   opts: domains ([7 { name, tools: [[name, icon, tag?, service?]] }] as in LIB.estate; services are drawn as small
         outlying islands and not counted), kicker, headline (default "<n> tools. Each one a silo.", n = the tools that are
         not services), analyst (the label on the light that crosses the water)
   Usage: LIB.islands({ domains: [{ name: 'Endpoint', tools: [['EDR'], ['Asset inventory']] }, ...] }) */
libModule('islands', {
  name: 'The archipelago', category: 'problem', twin: 'estate', form: 'organic',
  proves: 'Today’s SOC is a set of silos: every tool an island, nothing joins, correlation by hand',
  best: 'Opening a customer conversation: their tool estate as it is, tool sprawl, consolidation (an organic alternative to the estate)',
  opts: { domains: '[7 { name, tools: [[name, icon, tag?, service?]] }] as in LIB.estate', kicker: 'small line over the headline',
          headline: '7 words or fewer (default counts the tools)', analyst: 'label on the light that crosses the water' },
}, (opts) => {
  const EXP = 'Expiring 2028';                             // hypothetical tags: three renewals (LIB.calendar's cluster) and one legacy tool
  const o = Object.assign({ id: 'islands', look: 'constellation', kicker: 'Today’s SOC architecture', headline: null, analyst: 'SOC analyst · by hand',
    domains: [
      { name: 'Key sources and telemetry', tools: [['Office suite', 'cloud'], ['WAF', 'waf'], ['DB monitoring', 'datalake'], ['Legacy EDR', 'edr', 'End of life'], ['FIM', 'vuln'], ['Awareness', 'person']] },
      { name: 'Threat detection and response', tools: [['SIEM', 'siem', EXP], ['MSSP', 'siem', null, true], ['EDR', 'edr', EXP], ['MDR', 'edr'], ['CDN WAF', 'waf'],
        ['DNS security', 'ndr'], ['ZTNA', 'firewall'], ['Web gateway', 'casb'], ['Email gateway', 'email']] },
      { name: 'Exposure management', tools: [['Bug bounty', 'exposure'], ['Risk ratings', 'exposure'], ['Vuln scanner', 'vuln'], ['Code scanning', 'vuln'], ['Threat intel', 'intel'], ['Digital risk', 'intel']] },
      { name: 'Automation and orchestration', tools: [['SOAR', 'soar', EXP], ['EDR playbooks', 'soar'], ['Helpdesk', 'itsm'], ['ITSM', 'itsm']] },
      { name: 'Identity and data', tools: [['PAM', 'pam'], ['SSO and MFA', 'identity'], ['DLP', 'dlp']] },
      { name: 'Cloud', tools: [['CASB', 'casb'], ['CNAPP', 'cloud']] },
      { name: 'Managed services', tools: [['Managed SOC', 'support', null, true], ['IR retainer', 'support', null, true], ['CDN support', 'support', null, true], ['IT outsourcer', 'support', null, true]] }] }, opts);
  // the seven groups on the sea (world x right, z away from the camera), in LIB.estate's slot order:
  // sources, detection, exposure, automation, identity, cloud, services
  const SEA = [[-1.6, -1.3], [-0.2, 2.7], [-5.9, 1.9], [5.5, 2.8], [-6.1, -2.5], [4.5, -0.2], [3.1, -3.2]];
  const HUES = ['#7FB8E8', '#E6CB6A', '#B49AE6', '#E39C78', '#7FD0C9', '#D7A6C8', '#C2B59A'];
  const G = o.domains.slice(0, 7).map((d, i) => ({ name: d.name, hue: mix(HUES[i % HUES.length], NEU('#E0E3E1'), 0.25), C: SEA[i],
    tools: d.tools.map(t => ({ name: String(t[0]), svc: !!t[3] })) }));
  const NTOOLS = G.reduce((n, g) => n + g.tools.filter(t => !t.svc).length, 0), HEADLINE = o.headline || NTOOLS + ' tools. Each one a silo.';
  // islands inside each group: a loose sunflower spiral (no rows, no grid)
  G.forEach((g, gi) => { const n = g.tools.length, s = 0.8;
    g.tools.forEach((t, j) => { const f = j * 2.39996 + gi * 1.3, r = s * Math.sqrt(j + (n > 4 ? 0.6 : 0.9)) * (n > 6 ? 0.92 : 0.86);
      t.p = [g.C[0] + r * Math.cos(f) * 1.35, g.C[1] + r * Math.sin(f) * 0.8]; t.rate = 0.35 + 0.45 * hs(gi * 13 + j, 3); t.ph = hs(gi, j * 7); t.j = j; }); });
  // each group's shoal: its islands' support function plus a margin, a little noise: a rounded organic outline
  const shoal = (g, m) => { const out = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, dx = Math.cos(a), dz = Math.sin(a); let R = 0;
      for (const t of g.tools) R = Math.max(R, (t.p[0] - g.C[0]) * dx + (t.p[1] - g.C[1]) * dz);
      R = (R + m) * (1 + 0.07 * noise2(Math.cos(a) * 1.6 + g.C[0], Math.sin(a) * 1.6 + g.C[1])); out.push([g.C[0] + R * dx, g.C[1] + R * dz]); }
    return out; };
  G.forEach(g => { g.s1 = shoal(g, 0.5); g.s2 = shoal(g, 0.8); g.rad = a => { const k = Math.round(((a % TAU) + TAU) % TAU / TAU * 48) % 48; return Math.hypot(g.s2[k][0] - g.C[0], g.s2[k][1] - g.C[1]); }; });
  // links that reach across the water and never meet: [group A, group B]
  const LINKS = [[2, 1], [1, 3], [4, 0], [0, 5], [2, 4], [1, 0], [3, 5], [5, 6], [0, 6]];
  // the analyst's route: group to group, by hand
  const ROUTE = [4, 0, 1, 5], WAY = () => { const A = G[5].C, B = G[6].C; return ROUTE.map(k => G[k].C).concat([[lp(A[0], B[0], 0.5) + 1.6, lp(A[1], B[1], 0.5)]]); };   // it ends out on the water, still rowing
  const L = 13.6, LIT0 = 0.7, PULL0 = 6.4, PULL1 = 10.0, LK0 = 5.4, AN0 = 7.6, AN1 = 10.4, TTL = 9.8;
  const rest = u => stillClock(u, [L], 0.9);
  const HOLDK = { t: [-0.9, 0, -0.05], d: 16.2, p: 1.08, y: 0, f: 1150 };
  const KEYS = [[0, { t: [-2.6, 0, 2.3], d: 9.6, p: 0.66, y: -0.14, f: 1150 }],
    [PULL0 - 0.4, { t: [0.4, 0, 1.0], d: 9.6, p: 0.7, y: 0.06, f: 1150 }, t => t],          // drift: the estate, tool by tool
    [PULL0, { t: [0.55, 0, 1.0], d: 9.2, p: 0.7, y: 0.07, f: 1150 }, eio2],                  // wind-up: a breath in before the pull
    [PULL1, HOLDK, eio3]];                                                                    // crane up and pull back: the whole archipelago
  const camK = u => camPath(KEYS, Math.min(u, PULL1));
  const P = (cm, x, z, h = 0) => cm.P([x, h, z]);
  const ring = (cm, x, z, r, n = 24) => { const out = []; for (let i = 0; i <= n; i++) { const q = P(cm, x + r * Math.cos(i / n * TAU), z + r * Math.sin(i / n * TAU)); if (q) out.push(q); } return out; };
  const stroke = (pts, col, lw, a, close) => { if (a <= 0.003 || pts.length < 2) return; ga(a); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); c.stroke(); };
  const litT = (gi, j) => LIT0 + 0.5 * ORDER.indexOf(gi) + 0.07 * j;
  const ORDER = [0, 1, 4, 2, 5, 6, 3];                        // groups light up in the order the camera passes them
  const TOOL_ST = { size: 13, weight: 500, fam: SANS }, DOM_ST = { size: 14, weight: 650, fam: SANS, ls: 0.2 };
  // label placement, once, at the hold camera: each tool's name goes where it touches no other name, island or chrome
  let LAB = null, ANL = null;
  function labels() {
    if (LAB) return LAB;
    const cm = orbitCam(HOLDK), placed = [], hit = (r, s) => !(r[2] < s[0] || r[0] > s[2] || r[3] < s[1] || r[1] > s[3]);
    const keep = [[60, 30, 96 + tw(HEADLINE, { size: 46, weight: 500, fam: DISP, ls: -0.8 }) + 24, 162], [20, 784, 300, 890], [1360, 800, 1600, 900], [1530, 0, 1600, 900]];
    const discs = []; G.forEach(g => g.tools.forEach(t => { const q = P(cm, t.p[0], t.p[1]); discs.push([q[0] - 10, q[1] - 10, q[0] + 10, q[1] + 10]); }));
    const cost = r => { let k = 0; if (r[0] < 26 || r[2] > 1574 || r[1] < 26 || r[3] > 874) k += 100; for (const s of keep) if (hit(r, s)) k += 50; for (const s of placed) if (hit(r, s)) k += 10; for (const s of discs) if (hit(r, s)) k += 4; return k; };
    // the analyst's label, at the end of its wake
    { const W = WAY(), e = P(cm, W[W.length - 1][0], W[W.length - 1][1]), w = tw(o.analyst, { size: 13, weight: 600, fam: MONO, ls: 0.3 }) + 16;
      const cands = [[16, 30], [16, -16], [-w - 16, 30], [-w - 16, -16]]; let best = null;
      for (const [dx, dy] of cands) { const r = [e[0] + dx - 2, e[1] + dy - 18, e[0] + dx + w + 2, e[1] + dy + 8], k = cost(r); if (!best || k < best.k) best = { dx, dy, r, k }; }
      placed.push(best.r); ANL = best; }
    // the group names: next to their own shoal, never over another group's
    const boxes = G.map(g => { const pts = g.s1.map(p => P(cm, p[0], p[1])); return [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))]; });
    const dom = G.map((g, gi) => { const pts = g.s2.map(p => P(cm, p[0], p[1])), w = tw(g.name, DOM_ST), top = Math.min(...pts.map(p => p[1])), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const bot = Math.max(...pts.map(p => p[1])), lft = Math.min(...pts.map(p => p[0])), rgt = Math.max(...pts.map(p => p[0])), cy = (top + bot) / 2;
      const cands = [[cx, top - 8], [cx, bot + 22], [lft - w / 2 - 10, cy + 5], [rgt + w / 2 + 10, cy + 5], [lft + w / 2, top - 4], [rgt - w / 2, top - 4]];
      let best = null; for (const [x, y] of cands) { const r = [x - w / 2 - 4, y - 14, x + w / 2 + 4, y + 5]; let k = cost(r);
        const bd = (b, px, py) => Math.hypot(Math.max(b[0] - px, 0, px - b[2]), Math.max(b[1] - py, 0, py - b[3])), own = bd(boxes[gi], x, y - 5);
        boxes.forEach((b, bj) => { if (bj === gi) return; if (hit(r, b)) k += 8; if (bd(b, x, y - 5) < own + 30) k += 3; }); k += Math.hypot(x - cx, y - cy) / 400;
        if (!best || k < best.k) best = { x, y, r, k, dy: y - P(cm, g.C[0], g.C[1])[1], dx: x - P(cm, g.C[0], g.C[1])[0] }; }
      placed.push(best.r); return best; });
    const tool = G.map(g => g.tools.map(t => { const q = P(cm, t.p[0], t.p[1]), w = tw(t.name, TOOL_ST), rr = 9;
      const cands = [[0, rr + 17, 'center'], [rr + 7, 5, 'left'], [-rr - 7, 5, 'right'], [0, -rr - 8, 'center'], [rr + 4, rr + 15, 'left'], [-rr - 4, rr + 15, 'right'], [rr + 4, -rr - 4, 'left'], [-rr - 4, -rr - 4, 'right']];
      let best = null; for (const [dx, dy, al] of cands) { const x0 = al === 'center' ? q[0] + dx - w / 2 : al === 'right' ? q[0] + dx - w : q[0] + dx, r = [x0 - 3, q[1] + dy - 12, x0 + w + 3, q[1] + dy + 4], k = cost(r);
        if (!best || k < best.k) best = { dx, dy, al, r, k }; }
      placed.push(best.r); return best; }));
    LAB = { dom, tool }; return LAB;
  }
  function draw(u) {
    const ru = rest(u), cm = orbitCam(camK(u)), a = pr(u, 0, 0.7), LB = labels(), pull = eio3(pr(u, PULL0, PULL1));
    // the sea: slow currents as faint lines across the water (frozen at the hold)
    for (let r = 0; r < 16; r++) { const z = lp(-6, 7, r / 15), pts = [];
      for (let i = 0; i <= 40; i++) { const x = lp(-13, 13, i / 40), dz = 0.35 * fbm2(x * 0.18 + r * 1.7, ru * 0.05 + r, 3); const q = P(cm, x, z + dz); if (q) pts.push(q); }
      stroke(pts, NEU('#5C675E'), 1, a * 0.22, false); }
    // the groups: shoals (two contour lines and a faint fill), then the islands
    G.forEach((g, gi) => {
      const ga0 = a * eo3(pr(u, litT(gi, 0) - 0.3, litT(gi, 0) + 0.5)); if (ga0 <= 0.003) return;
      const s1 = catmull(g.s1.concat([g.s1[0]]), 3).map(p => P(cm, p[0], p[1])).filter(Boolean), s2 = catmull(g.s2.concat([g.s2[0]]), 3).map(p => P(cm, p[0], p[1])).filter(Boolean);
      ga(ga0 * 0.16); c.fillStyle = g.hue; c.beginPath(); s1.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill();
      stroke(s1, g.hue, 1.3, ga0 * 0.55, true); stroke(s2, g.hue, 1, ga0 * 0.28, true);
      const q0 = P(cm, g.C[0], g.C[1]); if (q0) lightPool(q0[0], q0[1], 120 * cl(9 / q0[2] * 1.4, 0.5, 1.6), g.hue, ga0 * 0.35, 0.6);
    });
    // the links: dashed, reaching from each shore, stopping short in the middle of the gap, crossed
    LINKS.forEach(([A, B], i) => {
      const t0 = LK0 + 0.16 * i, f = eo3(pr(u, t0, t0 + 0.7)); if (f <= 0) return;
      const ga_ = G[A], gb = G[B], dx = gb.C[0] - ga_.C[0], dz = gb.C[1] - ga_.C[1], D = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
      const sA = ga_.rad(ang) + 0.1, sB = D - gb.rad(ang + Math.PI) - 0.1, mid = (sA + sB) / 2, gap = Math.min(0.55, (sB - sA) * 0.2);
      const at = s => { const k = s / D, b = 0.6 * Math.sin(Math.PI * k) * (i % 2 ? 1 : -1); return [ga_.C[0] + dx * k - dz / D * b, ga_.C[1] + dz * k + dx / D * b]; };
      const stub = (s0, s1) => { const out = []; for (let k = 0; k <= 12; k++) { const w = at(lp(s0, s1, k / 12)), q = P(cm, w[0], w[1]); if (q) out.push([q[0], q[1]]); } return out; };
      const e1 = lp(sA, mid - gap, f), e2 = lp(sB, mid + gap, f), A1 = stub(sA, e1), B1 = stub(sB, e2);
      if (A1.length > 1) dashed(A1, COL.red, 1.5, a * 0.85, [5, 5]); if (B1.length > 1) dashed(B1, COL.red, 1.5, a * 0.85, [5, 5]);
      const xa = pr(u, t0 + 0.75, t0 + 0.95), w = at(mid), q = P(cm, w[0], w[1]);
      if (xa > 0 && q) { const s = cl(9 / q[2] * 1.2, 0.6, 1.3); dot(q[0], q[1], 8 * s, COL.bg, a * xa); cross(q[0], q[1], 4.5 * s * (0.7 + 0.3 * xo(pr(u, t0 + 0.75, t0 + 1.0))), a * xa, 2); }
    });
    // the analyst's wake: a light that rows from group to group (the only thing that crosses the water)
    const ae = pr(u, AN0, AN1);
    if (ae > 0) {
      const wp = catmull(WAY(), 10), seg = polyPart(wp, eio2(ae)), sp = seg.map(w => P(cm, w[0], w[1])).filter(Boolean).map(q => [q[0], q[1]]);
      if (sp.length > 1) dashed(sp, COL.amber, 1.6, a * 0.8, [2, 5]);
      const hd = sp[sp.length - 1]; if (hd) { dot(hd[0], hd[1], 5, COL.amber, a * pr(ae, 0, 0.05), 3.2);
        const la = a * pr(u, AN1 - 0.2, AN1 + 0.3); if (la > 0) chip(o.analyst, hd[0] + ANL.dx, hd[1] + ANL.dy, { size: 13, color: COL.fg, stroke: COL.amber, alpha: la, ls: 0.3 }); }
    }
    // islands: a coast, a lit orb, its own pulse; names where the layout put them
    G.forEach((g, gi) => g.tools.forEach((t, j) => {
      const ia = a * eo3(pr(u, litT(gi, j), litT(gi, j) + 0.45)); if (ia <= 0.003) return;
      const q = P(cm, t.p[0], t.p[1]); if (!q) return; const s = cl(9.5 / q[2] * 1.15, 0.55, 1.5);
      stroke(ring(cm, t.p[0], t.p[1], 0.3), g.hue, 1.1, ia * 0.6, false);
      const ph = (ru * t.rate + t.ph) % 1; stroke(ring(cm, t.p[0], t.p[1], 0.32 + 0.5 * ph), g.hue, 1, ia * 0.5 * (1 - ph), false);
      orb(q[0], q[1], (t.svc ? 4.5 : 7) * s, g.hue, ia, { halo: 2.6 });
      const lb = LB.tool[gi][j], la = a * pr(u, litT(gi, j) + 0.3, litT(gi, j) + 0.7);
      line(t.name, q[0] + lb.dx, q[1] + lb.dy, Object.assign({}, TOOL_ST, { color: mix(g.hue, '#FFFFFF', 0.72), align: lb.al, alpha: la }));
    }));
    // the group names, over their shoals (they arrive as the camera pulls back: the overview's labels)
    G.forEach((g, gi) => { const q = P(cm, g.C[0], g.C[1]); if (!q) return; const d = LB.dom[gi], k = lp(0.75, 1, pull);
      line(g.name, q[0] + d.dx * k, q[1] + d.dy * k, Object.assign({}, DOM_ST, { color: mix(g.hue, '#FFFFFF', 0.45), align: 'center', alpha: a * pr(u, PULL0 + 1.2 + 0.1 * gi, PULL0 + 1.7 + 0.1 * gi) })); });
    title(o.kicker, HEADLINE, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.8);
});
