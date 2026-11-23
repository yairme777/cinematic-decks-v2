/* ===== LIB.orbits: "the orbits" (problem; organic) =====
   Every contract is a small moon on its own orbit around now (a lit point at the centre); its orbit period is its term
   (annual contracts on the inner orbit, two-year in the middle, three-year outside). A renewal meridian runs from the
   centre: each time a moon crosses it, the moon flashes amber, leaves a short trail, and a tick lands on the three-year
   ring of months around the system. Time sweeps three years, accelerating; the flashes never stop. Then a still hold on
   the ring full of renewals, with the cluster (three big renewals inside four months) lit on it.
   Proves: many contracts mean a negotiation is always open (LIB.calendar's point, as an orbital system).
   Camera: the orbital plane opens from edge-on as the system appears (reveal the mechanism), then a slow push toward the
   cluster on the ring (look closer). Tempo: calm build, an accelerating sweep, a stop, a still hold.
   Look: constellation. Holds: 1 (L). Entry: 0.9 s dissolve.
   opts: contracts ([[name, first renewal month 0..35 from January of startYear, term in months 12 | 24 | 36]]), startYear,
         cluster ([first, last] month of the convergence), clusterLabel, meridian (the meridian's label), countLabel,
         renewLabel, kicker, headline
   The default contracts, dates and cluster are hypothetical (say so in the notes, or pass the audience's own). Keep the
   cluster's window free of the other contracts' renewals, so its label ("three renewals") stays true.
   Usage: LIB.orbits({ contracts: [['EDR', 2, 36], ['Email', 1, 12], ...], cluster: [2, 5] }) */
libModule('orbits', {
  name: 'The orbits', category: 'problem', proves: 'Licence and contract sprawl: there is always a renewal in negotiation',
  best: 'Vendor consolidation, procurement overhead, total cost of ownership, platform licensing (an organic alternative to the calendar)',
  twin: 'calendar', form: 'organic',
  opts: { contracts: '[[name, first renewal month 0..35, term months 12|24|36]] (about 16)', startYear: 'the first year shown',
          cluster: '[first, last] month of the convergence', clusterLabel: 'its tag', meridian: 'label on the renewal line',
          countLabel: 'label over the contract count', renewLabel: 'label over the renewal count',
          kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'orbits', look: 'constellation',
    contracts: [['MDM', 0, 12], ['Email', 1, 12], ['NDR', 8, 12], ['CNAPP', 9, 12], ['DLP', 10, 12], ['CASB', 11, 12], ['Intel', 6, 12], ['Exposure', 7, 12],
                ['WAF', 6, 24], ['Identity', 14, 24], ['UEBA', 17, 24], ['PAM', 20, 24], ['Vuln', 23, 24],
                ['SOAR', 3, 36], ['EDR', 2, 36], ['SIEM', 5, 36]],
    startYear: 2028, cluster: [2, 5], clusterLabel: 'Three renewals in four months · Mar to Jun 2028', meridian: 'Renewal',
    countLabel: 'Contracts', renewLabel: 'Renewals in three years',
    kicker: 'Licence and contract sprawl', headline: 'Many contracts. Always a renewal.' }, opts);
  const L = 13.2, M0 = 2.5, M1 = 9.3, TEND = 35.5, CLU = 9.5, LAB = 9.9, TTL = 8.6;
  const rest = u => stillClock(u, [L], 0.9);
  const MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const CX = 790, CY = 492, RB = 640;                         // the system's centre and the ring of months
  const TERMS = Array.from(new Set(o.contracts.map(k => k[2]))).sort((a, b) => a - b);
  const RAD = t => lp(220, 515, TERMS.length > 1 ? TERMS.indexOf(t) / (TERMS.length - 1) : 1);
  const CON = o.contracts.map(([n, r, t]) => ({ n, r: Math.max(0, Math.min(35, r)), t: Math.max(6, t), R: RAD(t) }));
  CON.forEach(k => { k.cross = []; for (let m = k.r % k.t; m < TEND; m += k.t) k.cross.push(m); });
  const CL = o.cluster;
  const inClu = k => CL && k.cross.some(m => m >= CL[0] && m <= CL[1] && k.t === TERMS[TERMS.length - 1]);
  // the sweep: months as a function of time; slow, accelerating, then a short stop (a cumulative speed table)
  const NT = 600, TAB = (() => { const v = []; let s = 0; for (let i = 0; i <= NT; i++) { const x = i / NT; v.push(s); s += (0.1 + 1.8 * x ** 1.6) * (1 - eio2(pr(x, 0.82, 1))); } return v.map(y => y / v[NT]); })();
  const F = x => { const f = cl(x) * NT, i = Math.min(NT - 1, Math.floor(f)); return lp(TAB[i], TAB[i + 1], f - i); };
  const monthAt = u => TEND * F(pr(u, M0, M1));
  const uOf = m => { let a = M0, b = M1; for (let i = 0; i < 40; i++) { const h = (a + b) / 2; if (monthAt(h) < m) a = h; else b = h; } return (a + b) / 2; };
  CON.forEach(k => { k.uc = k.cross.map(uOf); });
  // the plane opens from edge-on (a reveal), then a small push toward the cluster on the ring
  const FL = u => lp(0.16, 0.43, eio3(pr(u, 0.3, 3.2)));
  const ang = (m, k) => TAU * (m - k.r) / k.t;                // the moon's angle: on the meridian (0, to the right) at each renewal
  const RA = m => Math.PI / 2 + (m - (CL ? (CL[0] + CL[1]) / 2 : 9.5)) * TAU / 36;   // the ring: the cluster sits at the front
  const P = (R, a, fl) => [CX + R * Math.cos(a), CY + R * Math.sin(a) * fl];
  const ellipse = (R, fl, a0 = 0, a1 = TAU, n = 120) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(P(R, lp(a0, a1, i / n), fl)); return pts; };
  const loop = (pts, col, aa, lw, glow) => { if (aa <= 0.003 || pts.length < 2) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col;
    c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    if (glow) { c.globalCompositeOperation = 'lighter'; ga(aa * 0.18); c.lineWidth = lw * glow; c.stroke(); c.globalCompositeOperation = 'source-over'; }
    ga(aa); c.lineWidth = lw; c.stroke(); c.restore(); };
  const cam = u => ({ s: lp(0.94, 1, eo3(pr(u, 0.2, 3.0))) + 0.045 * eio3(pr(u, CLU - 0.4, CLU + 1.6)), ox: CX, oy: CY + 260 });
  const date = m => { const k = Math.min(35, Math.floor(m)); return MONS[k % 12] + ' ' + (o.startYear + Math.floor(k / 12)); };
  // hold labels: name tags beside each moon at its final place, nudged once so none overlap (computed at build time)
  const FINAL = (() => { const fl = FL(L), out = CON.map(k => { const a = ang(TEND, k), p = P(k.R, a, fl), g = k.t === TERMS[TERMS.length - 1] ? 28 : 16, dx = Math.cos(a) >= 0 ? g : -g; return { p, dx, y: p[1] + 5, al: dx > 0 ? 'left' : 'right' }; });
    const order = out.map((_, i) => i).sort((i, j) => out[i].y - out[j].y);
    for (let s = 0; s < order.length; s++) for (let t = 0; t < s; t++) { const A = out[order[s]], B = out[order[t]];
      const ax = A.p[0] + A.dx, bx = B.p[0] + B.dx, wA = 9 * CON[order[s]].n.length + 20, wB = 9 * CON[order[t]].n.length + 20;
      const ox = A.al === B.al ? Math.abs(ax - bx) < Math.max(wA, wB) : (A.al === 'left' ? bx > ax - 10 && bx - wB < ax + wA : ax > bx - 10 && ax - wA < bx + wB);
      if (ox && Math.abs(A.y - B.y) < 19) A.y = B.y + 19; }
    return out; })();
  function draw(u) {
    const ru = rest(u), a = pr(u, 0, 0.6), fl = FL(u), m = monthAt(u), cm = cam(u);
    xf({ s: cm.s, ox: cm.ox, oy: cm.oy }, () => {
      // the ring of months: three years around the system; a tick at each month, the year marks brighter
      const ba = a * pr(u, 1.3, 2.3);
      if (ba > 0) {
        const ring = ellipse(RB, fl, RA(0), RA(36), 180);
        loop(polyPart(ring, eo3(pr(u, 1.3, 2.6))), COL.soft, ba * 0.5, 1.4, 5);
        for (let k = 0; k <= 36; k++) { const q0 = P(RB - 7, RA(k), fl), q1 = P(RB + (k % 12 ? 7 : 16), RA(k), fl); ga(ba * (k % 12 ? 0.45 : 0.9)); c.strokeStyle = COL.soft; c.lineWidth = k % 12 ? 1 : 1.6; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); }
        for (let y = 0; y < 3; y++) { const q = P(RB + 40, RA(12 * y + 0.4), fl); line(String(o.startYear + y), q[0], q[1] + 5, { size: 14, weight: 500, fam: SANS, color: COL.soft, align: q[0] < CX ? 'right' : 'left', alpha: ba * pr(u, 2.0, 2.5) }); }
        // now: a bright bead on the ring, travelling with time
        if (u > M0 - 0.3 && u < M1 + 1.2) { const q = P(RB, RA(m), fl); dot(q[0], q[1], 4, '#FFFFFF', ba * pr(u, M0 - 0.3, M0) * (1 - pr(u, M1 + 0.4, M1 + 1.2)), 3); }
      }
      // the orbits: one ellipse per term, drawn on
      TERMS.forEach((t, i) => { const e = eo3(pr(u, 0.5 + 0.2 * i, 1.8 + 0.2 * i)); if (e > 0) loop(polyPart(ellipse(RAD(t), fl), e), COL.soft, a * 0.4, 1.1, 5); });
      // the renewal meridian: a dashed amber line from the centre out to the ring
      const ma = a * pr(u, 1.8, 2.4);
      if (ma > 0) { const e = eo3(pr(u, 1.8, 2.5)); dashed([[CX + 18, CY], [CX + 18 + (RB - 18) * e, CY]], COL.red, 1.6, ma * 0.85, [7, 6]);
        chip(o.meridian, CX + RB - 22, CY - 14, { size: 13, color: COL.fg, stroke: COL.red, align: 'right', alpha: ma * pr(u, 2.2, 2.6), ls: 0.4 }); }
      // the moons, back to front around the centre
      const moon = (k, j) => {
        const sa = a * pr(u, 0.9 + 0.05 * j, 1.4 + 0.05 * j); if (sa <= 0) return;
        const an = ang(m, k), p = P(k.R, an, fl), big = k.t === TERMS[TERMS.length - 1], r0 = big ? 9.5 : k.t === TERMS[0] ? 6 : 7.5;
        // flashes and trails: each crossing of the meridian, a burst of amber that fades in 1 s, its arc behind the moon
        let fx = 0;
        k.uc.forEach((uc, n) => { const age = u - uc; if (age < 0 || age > 1.1) return; const f = 1 - pr(age, 0, 1.1); fx = Math.max(fx, f);
          const tr = [], a0 = ang(k.cross[n], k), a1 = Math.max(a0, an), aS = Math.max(a0, a1 - 1.5); for (let s = 0; s <= 24; s++) tr.push(P(k.R, lp(aS, a1, s / 24), fl));
          if (tr.length > 1) ribbonPath(tr.reverse(), t => lp(4, 0.5, t), COL.red, f * 0.9 * sa, { glow: 5, fade: true });
          const q = P(k.R, a0, fl); lightPool(q[0], q[1], 70, COL.red, f * 0.7 * sa); ringAt(q[0], q[1], 8 + 34 * eo3(pr(age, 0, 0.8)), COL.red, f * 0.8 * sa, 1.6);
          // the name, at the meridian, while time is still slow enough to read
          const la = sa * (1 - pr(age, 0.35, 0.55)) * pr(age, 0, 0.1) * (1 - pr(uc, M0 + 1.4, M0 + 2.2));
          if (la > 0.01) line(k.n, q[0], j % 2 ? q[1] + 40 : q[1] - 26, { size: 14, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: la }); });
        const clu = inClu(k) ? eo3(pr(u, CLU, CLU + 0.7)) : 0;
        orb(p[0], p[1], r0 + 2 * fx + 0.6 * Math.sin(ru * 1.1 + j), mix(mix(NEU('#C9D0CA'), COL.red, fx), COL.red, clu), sa, { halo: 2.4 + 1.6 * fx });
        if (clu > 0) ringAt(p[0], p[1], r0 + 9, COL.red, clu * 0.9, 1.6);
        // the hold: every moon named, beside its final place
        const la = sa * pr(u, LAB + 0.03 * j, LAB + 0.4 + 0.03 * j);
        if (la > 0) { const L_ = FINAL[j]; line(k.n, L_.p[0] + L_.dx, L_.y, { size: clu > 0 ? 14 : 13, weight: clu > 0 ? 650 : 500, fam: SANS, color: clu > 0 ? COL.fg : COL.soft, align: L_.al, alpha: la }); }
      };
      const order = CON.map((k, j) => [k, j, Math.sin(ang(m, k))]);
      order.filter(q => q[2] < 0).forEach(q => moon(q[0], q[1]));
      // now: the centre, a white orb with the date
      const ca = a * pr(u, 0.3, 0.9);
      lightPool(CX, CY, 120, COL.teal, ca * 0.35, fl * 1.6);
      orb(CX, CY, 13, NEU('#F4F7FC'), ca, { halo: 3 });
      line(date(m), CX, CY + 40, { size: 15, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: ca * pr(u, 1.0, 1.5) });
      order.filter(q => q[2] >= 0).forEach(q => moon(q[0], q[1]));
      // renewal ticks on the ring: every renewal leaves a mark at its month; the cluster lights up at the end
      CON.forEach(k => k.cross.forEach((mm, n) => { const uc = k.uc[n], e = pr(u, uc, uc + 0.25); if (e <= 0) return;
        const q0 = P(RB - 10, RA(mm + 0.5), fl), q1 = P(RB + 10, RA(mm + 0.5), fl), f = 1 - pr(u - uc, 0, 1.0);
        glowLine([q0, q1], mix(COL.red, '#FFFFFF', 0.4 * f), 2.4 + 2 * f, e * a, 3); }));
      const cv = CL ? eo3(pr(u, CLU, CLU + 0.8)) : 0;
      if (cv > 0) {
        const arc = ellipse(RB, fl, RA(CL[0]), RA(CL[0] + (CL[1] + 1 - CL[0]) * cv), 40);
        ribbonPath(arc, 7, COL.red, cv * 0.75, { glow: 8 });
        const mid = P(RB, RA((CL[0] + CL[1] + 1) / 2), fl);
        dashed([[mid[0], mid[1] + 14], [mid[0], mid[1] + 34]], COL.red, 1.4, cv, [3, 3]);
        tchip(o.clusterLabel, mid[0], mid[1] + 58, { size: 14, key: 'contract', hue: COL.red, color: COL.fg, align: 'center', alpha: cv, ls: 0.3 });
      }
    });
    // the counts, top right
    const ka = pr(u, M0 - 0.4, M0);
    const done = CON.reduce((s, k) => s + k.uc.filter(x => u >= x).length, 0);
    { const lw = line(o.countLabel, 1504, 96, { size: 14, weight: 500, fam: SANS, color: COL.soft, align: 'right', alpha: ka }); icon('contract', 1504 - lw - 14, 91, 15, COL.soft, { alpha: ka }); }
    num(String(CON.length), 1504, 142, { size: 40, weight: 300, align: 'right', alpha: ka });
    { const lw = line(o.renewLabel, 1504, 190, { size: 14, weight: 500, fam: SANS, color: mix(COL.red, COL.fg, 0.3), align: 'right', alpha: ka }); icon('calendar', 1504 - lw - 14, 185, 15, COL.red, { alpha: ka }); }
    num(String(done), 1504, 236, { size: 40, weight: 300, align: 'right', alpha: ka, color: mix(COL.red, COL.fg, 0.3) });
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.9);
});
