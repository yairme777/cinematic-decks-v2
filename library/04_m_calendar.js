/* ===== LIB.calendar: "the renewal calendar" (problem) =====
   Source: soc-platform-deck.html, S_CAL ("12 · Licence and contract sprawl").
   A dot is the first renewal on a three-year calendar. The camera cranes out from it over 36 month tiles laid on the floor.
   A NOW marker ticks month by month (a steady beat); every renewal lands as an accent, lifts a small stack (RFP,
   negotiation, legal, PO), and lights the months before it, when the negotiation is open. Three of the biggest renewals
   converge inside four months. By the end, almost every month is lit.
   Proves: many contracts mean a negotiation is always open. Tempo: a crane out, then a steady monthly beat, then a hold.
   Holds: 1 (the lit calendar and the counts, at L). Entry: 1.0 s.
   opts: contracts [[name, month]] (month 0..35 from January of startYear; the first one is where the camera starts),
         lead (months of negotiation before each renewal), startYear, cluster ([first, last] month of the convergence box),
         clusterLabel, countLabel (over the contract count), openLabel (over the open-months count), kicker, headline
   Exports: lastRenewal() (screen point of the last contract's stack top at the last frame, for a neighbour to pick up).
   The default contracts, dates and cluster are hypothetical (say so in the notes, or pass the audience's own).
   Usage: LIB.calendar({ contracts: [['EDR', 2], ['SOAR', 3], ...], cluster: [2, 5], clusterLabel: '...' }) */
libModule('calendar', {
  name: 'The renewal calendar', category: 'problem', proves: 'Licence and contract sprawl: there is always a renewal in negotiation',
  best: 'Vendor consolidation, procurement overhead, total cost of ownership, platform licensing',
  opts: { contracts: '[[name, month 0..35]] the renewals (about 16)', lead: 'months of negotiation before a renewal',
          startYear: 'the calendar\'s first year', cluster: '[first, last] month of the convergence box', clusterLabel: 'its tag',
          countLabel: 'label over the contract count', openLabel: 'label over the open-months count',
          kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'calendar',
    contracts: [['EDR', 2], ['SOAR', 3], ['SIEM', 5], ['Email', 8], ['NDR', 10], ['Identity', 13], ['PAM', 14], ['CNAPP', 16], ['Vuln', 17], ['Exposure', 19], ['Intel', 21], ['UEBA', 22], ['DLP', 25], ['WAF', 27], ['CASB', 31], ['MDM', 34]],
    lead: 4, startYear: 2028, cluster: [2, 5], clusterLabel: 'Three renewals in four months · Mar to Jun 2028',
    countLabel: 'Contracts', openLabel: 'Months with a negotiation open',
    kicker: 'Licence and contract sprawl', headline: 'Many contracts. Always a renewal.' }, opts);
  const CON = o.contracts.map(([n, r]) => [n, Math.max(0, Math.min(35, Math.round(r)))]).sort((a, b) => a[1] - b[1]);
  const CLUSTER = o.cluster;                                 // three of the biggest renewals inside four months
  const LEAD = o.lead, TW = 1.0, TD = 0.78, G = 0.12, M0 = 2.0, DM = 0.24, L = 13.2;
  const MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const tile = m => { const col = m % 12, row = Math.floor(m / 12); return [(col - 5.5) * (TW + G), 0, (1 - row) * (TD + G) * 1.35]; };
  const nowM = u => (u - M0) / DM;                           // the month the marker is on (continuous)
  const OPEN = new Array(36).fill(0); CON.forEach(([, r]) => { for (let m = Math.max(0, r - LEAD); m <= r; m++) OPEN[m]++; });
  function orbit(k) { const f = [Math.sin(k.y) * Math.cos(k.p), Math.sin(k.p), Math.cos(k.y) * Math.cos(k.p)]; return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.p, k.f); }
  function camAt(u) {
    const first = tile(CON[0][1]), e = eio3(pr(u, 1.0, 3.0)), drift = eo2(pr(u, 3.0, L));
    const A = { t: [first[0], -0.62, first[2]], d: 2.2, p: Math.PI / 2 - 0.001, y: 0, f: 1150 }, B = { t: [lp(-0.35, 0.35, drift), 0, 0.35], d: 13.6, p: 0.86, y: lp(-0.1, 0.08, drift), f: 1250 };
    return orbit({ t: A.t.map((v, i) => lp(v, B.t[i], e)), d: Math.exp(lp(Math.log(A.d), Math.log(B.d), e)), p: lp(A.p, B.p, e), y: lp(A.y, B.y, e), f: lp(A.f, B.f, e) });
  }
  const distAt = u => Math.exp(lp(Math.log(2.2), Math.log(13.6), eio3(pr(u, 1.0, 3.0))));
  function scene(u) {
    const cm = camAt(u), nm = nowM(u), dr = Math.max(3.6, 56 * 2.2 / distAt(u));
    const order = Array.from({ length: 36 }, (_, m) => m).sort((a, b) => tile(a)[2] - tile(b)[2]).reverse();
    for (const m of order) {
      const [x, , z] = tile(m), q = [cm.P([x - TW / 2, 0, z - TD / 2]), cm.P([x + TW / 2, 0, z - TD / 2]), cm.P([x + TW / 2, 0, z + TD / 2]), cm.P([x - TW / 2, 0, z + TD / 2])];
      const lit = CON.reduce((s, [, r]) => s + (m >= r - LEAD && m <= r && nm >= r - LEAD - 0.5 ? pr(nm, r - LEAD - 0.5, r - LEAD) : 0), 0);
      ga(1); c.fillStyle = mix(NEU('#1A201B'), mix(NEU('#232A24'), COL.amber, 0.13), Math.min(1, lit * 0.6)); if (poly(q)) { c.fill(); ga(0.9); c.strokeStyle = lit > 0.05 ? rgba(COL.amber, 0.45 + 0.25 * Math.min(1, lit)) : m <= nm ? COL.dim : COL.rule; c.lineWidth = 1; c.stroke(); }   // a month with a negotiation open glows amber (people at work)
      const lab = cm.P([x - TW / 2 + 0.08, 0, z + TD / 2 - 0.1]), lu = cm.P([x - TW / 2 + 0.09, 0, z + TD / 2 - 0.1]), lv = cm.P([x - TW / 2 + 0.08, 0, z + TD / 2 - 0.11]);
      if (lab && lu && lv) { c.save(); planeXf(lab, lu, lv); line(MONS[m % 12] + (m % 12 === 0 ? ' ' + (o.startYear + m / 12) : ''), 0, 14, mono(11, m <= nm ? COL.soft : COL.grey, 1.2)); c.restore(); }
    }
    // the NOW marker: a bar across the current month
    if (u > M0 - 0.2 && nm < 36) { const m = Math.max(0, Math.floor(nm)), [x, , z] = tile(m), a = cm.P([x - TW / 2, 0, z + TD / 2 + 0.06]), b = cm.P([x + TW / 2, 0, z + TD / 2 + 0.06]); if (a && b) glowLine([a, b], '#FDFFFF', 2.2, pr(u, M0 - 0.2, M0), 3); }
    // renewals: an accent on the tick, and a small stack of paper that rises
    CON.forEach(([n, r], i) => {
      const t = M0 + r * DM, ap = pr(u, t - 0.05, t + 0.1); if (ap <= 0 && !(i === 0 && u < M0)) return;
      const [x, , z] = tile(r), p = cm.P([x, 0, z]); if (!p) return;
      const a = i === 0 && u < M0 ? 1 : ap;
      for (let s = 0; s < 4; s++) {                          // RFP, negotiation, legal, PO
        const h = sp(u - t - 0.05 * s, 1.6, 0.75), y = -0.1 - 0.13 * s * h, Q = [cm.P([x - 0.3, y, z - 0.2]), cm.P([x + 0.3, y, z - 0.2]), cm.P([x + 0.3, y, z + 0.2]), cm.P([x - 0.3, y, z + 0.2])];
        ga(a * 0.95); c.fillStyle = mix(NEU('#E4EAE5'), NEU('#9DA49F'), s / 3); if (poly(Q)) { c.fill(); ga(a * 0.6); c.strokeStyle = NEU('#060907'); c.lineWidth = 1; c.stroke(); }
      }
      const top = cm.P([x, -0.62, z]); if (top) { dot(top[0], top[1], i === 0 ? dr : 4, i === 0 ? mix(COL.orange, COL.amber, pr(u, 1.0, 2.0)) : COL.amber, a, 3); tchip(n, top[0] + 8, top[1] - 8, { size: 9, color: COL.fg, alpha: a, ls: 1, pad: 4 }); }
      const pulse = pr(u, t, t + 0.6); if (pulse > 0 && pulse < 1) ringAt(p[0], p[1], 8 + 40 * eo3(pulse), COL.amber, (1 - pulse) * 0.8, 1.5);
    });
    // the convergence: three of the biggest contracts come up inside four months
    const cv = CLUSTER ? eo3(pr(nm, CLUSTER[1] + 0.3, CLUSTER[1] + 1.6)) : 0;
    if (cv > 0) {
      const a0 = tile(CLUSTER[0]), a1 = tile(CLUSTER[1]), x0 = a0[0] - TW / 2 - 0.1, x1 = a1[0] + TW / 2 + 0.1, z0 = a0[2] - TD / 2 - 0.1, z1 = a0[2] + TD / 2 + 0.1;
      const q = [cm.P([x0, 0, z0]), cm.P([x1, 0, z0]), cm.P([x1, 0, z1]), cm.P([x0, 0, z1])];
      if (poly(q)) { ga(cv * 0.10); c.fillStyle = COL.red; c.fill(); glowLine(q.concat([q[0]]), COL.red, 2, cv, 3.2); }
      onPlane(cm, [(x0 + x1) / 2, 0, z1 + 1.05], [1, 0, 0], [0, 0, -1], 0.0105, () => tchip(o.clusterLabel, 0, 0, { size: 17, color: COL.fg, hue: COL.red, key: 'contract', align: 'center', ls: 0.4, alpha: cv }));
    }
    // the count of months with a negotiation open
    const shown = OPEN.filter((v, m) => v > 0 && m <= nm).length, ca = pr(u, M0, M0 + 0.4);
    { const lw = line(o.countLabel, 1504, 96, Object.assign(mono(11, COL.grey, 2.5), { align: 'right', alpha: ca })); icon('contract', 1504 - lw - 12, 92, 13, COL.grey, { alpha: ca }); }
    num(String(CON.filter(([, r]) => r <= nm).length), 1504, 142, { size: 40, weight: 300, align: 'right', alpha: ca });
    { const lw = line(o.openLabel, 1504, 190, Object.assign(mono(11, mix(COL.amber, COL.fg, 0.35), 2.5), { align: 'right', alpha: ca })); icon('calendar', 1504 - lw - 12, 186, 13, COL.amber, { alpha: ca }); }   // the label lifted toward white, so a theme's deeper 'manual' colour still reads as 11 px text
    num(shown + ' / 36', 1504, 236, { size: 40, weight: 300, align: 'right', alpha: ca, color: mix(COL.amber, COL.fg, 0.35) });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      scene(u);
      title(o.kicker, o.headline, u, 8.6, undefined, { y: 750 });
    },
    lastRenewal() { const cm = camAt(L), [x, , z] = tile(CON[CON.length - 1][1]), p = cm.P([x, -0.62, z]); return p || [1300, 400]; },
  };
  return libScene(raw, o, 1.0);
});
