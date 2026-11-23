/* ===== LIB.river: "the river" (platform; organic) =====
   Alerts as a river of light. Seven sources on the left are springs; their particles stream in their own tints and
   pass through a lens of light (one data model), where they take on the platform's colour. Then the river condenses:
   thousands of points gather into a few dozen orbs (incidents), one of them red and heavier than the rest (the
   attack). The counter falls from alerts to incidents. The attack's orb is ranked first; the rest dim; from it, the
   response reaches out as ribbons to the places it acts, each landing with a check.
   Proves: AI-assisted correlation: many alerts become one story, ranked first, answered (LIB.soc's point, organically).
   Camera: a slow drift right with the flow (time moves left to right), a push toward the attack's orb at the ranking
   (look closer). Tempo: calm flow, a held breath, condensation, a still hold. Look: aurora. Holds: 2. Entry: 0.8 s.
   opts: sources (7 x [name, icon]), alerts (count), incidents (count), lens (label), counted ([alerts word, incidents
         word]), rank (label), actions (up to 5 x [label, icon]), kickers ([2]), headlines ([2])
   Usage: LIB.river({ alerts: 11482, incidents: 38, headlines: ['Every source. One data model.', 'Many alerts. One story.'] }) */
libModule('river', {
  twin: 'soc', form: 'organic', name: 'The river', category: 'platform', proves: 'Many alerts become one story: normalised, correlated, ranked first, answered',
  best: 'A SOC platform explained without boxes: ingestion, one data model, AI correlation, response (an organic alternative to soc)',
  opts: { sources: '7 x [name, icon]', alerts: 'alert count', incidents: 'incident count', lens: 'the lens label', counted: '[alerts word, incidents word]',
          rank: 'label on the attack orb', actions: 'up to 5 x [label, icon]', kickers: '2 kickers', headlines: '2 headlines (one per hold)' },
}, (opts) => {
  const o = Object.assign({ id: 'river', look: 'aurora',
    sources: [['Endpoint', 'edr'], ['Network', 'ndr'], ['Identity', 'identity'], ['Cloud', 'cloud'], ['Email', 'email'], ['Workloads', 'cube'], ['Third-party', 'plug']],
    alerts: 11482, incidents: 38, lens: 'One data model', counted: ['alerts today', 'incidents'], rank: 'Ranked first · score 96',
    actions: [['Host isolated', 'edr'], ['Credentials reset', 'identity'], ['Sender blocked', 'email'], ['Token revoked', 'cloud'], ['Session killed', 'shield']],
    kickers: ['The platform', 'The platform'], headlines: ['Every source. One data model.', 'Many alerts. One story.'] }, opts);
  const SRC = o.sources.slice(0, 7), NS = SRC.length, ACT = o.actions.slice(0, 5);
  const H1 = 7.4, GRP = 8.2, RANK = 11.4, RESP = 12.8, TTL2 = 14.2, L = 18.2, HOLDS = [H1, L];
  const rest = u => stillClock(u, HOLDS, 1.2);                // a thousand particles must be exactly at rest at a hold
  const LX = 720, LY = 450, LR = 150;                        // the lens
  const TINT = Array.from({ length: NS }, (_, s) => mix(VENDOR[s % VENDOR.length], COL.soft, 0.45));
  const SPR = s => [235, lp(200, 710, s / (NS - 1))];         // the springs
  const PRE = Array.from({ length: NS }, (_, s) => catmull([SPR(s), [420, lp(240, 670, s / (NS - 1))], [560, LY + (s - 3) * 34], [LX - 6, LY + (s - 3) * 16]], 12));
  const POST = Array.from({ length: NS }, (_, s) => catmull([[LX + 6, LY + (s - 3) * 16], [940, LY + (s - 3) * 30 + 20 * Math.sin(s)], [1220, LY + (s - 3) * 48], [1720, LY + (s - 3) * 62]], 12));
  // incidents: the attack's orb, then the rest on a loose golden spiral
  const NI = Math.min(38, o.incidents), AO = [1010, 450];
  const ORB = Array.from({ length: NI }, (_, j) => { if (!j) return AO; const f = j * 2.39996 + 2.2, r = 90 + 170 * Math.sqrt(j / NI); return [AO[0] - 40 + r * Math.cos(f) * 1.0, AO[1] + 20 + r * Math.sin(f) * 0.9]; });
  const N = 1100, MEM = i => i % 2 === 0;                    // members condense into orbs; the rest keep streaming and dissolve at the lens
  const target = i => { const h = hs(i, 71); return h < 0.34 ? 0 : 1 + Math.floor(hs(i, 73) * (NI - 1)); };
  const speed = i => 0.11 + 0.05 * hs(i, 5);
  function riverPos(i, w) {                                  // where particle i is on the river at flow time w (and its 0..1 phase)
    const s = i % NS, ph = (w * speed(i) + hs(i, 3)) % 1, path = ph < 0.5 ? PRE[s] : POST[s], f = ph < 0.5 ? ph / 0.5 : (ph - 0.5) / 0.5, p = polyAt(path, f);
    return [p[0] + (hs(i, 9) - 0.5) * 14, p[1] + (hs(i, 13) - 0.5) * 14, ph];
  }
  const camS = u => ({ s: lp(1, 1.035, eio3(pr(u, RANK - 0.6, RANK + 0.9))) - 0.02 * Math.sin(Math.PI * pr(u, GRP - 0.5, GRP)), ox: AO[0] + 120, oy: AO[1] });
  function draw(u) {
    const ru = rest(u), a = pr(u, 0, 0.7), g = eio3(pr(u, GRP, GRP + 2.0)), rk = eio3(pr(u, RANK, RANK + 0.8)), cs = camS(u);
    xf({ s: cs.s, ox: cs.ox, oy: cs.oy }, () => {
      // springs
      for (let s = 0; s < NS; s++) { const p = SPR(s), sa = a * pr(u, 0.4 + 0.08 * s, 0.9 + 0.08 * s);
        orb(p[0], p[1], 7, TINT[s], sa * (1 - 0.6 * rk), { halo: 3.2 }); tchip(SRC[s][0], p[0] - 18, p[1] + 5, { size: 13, key: SRC[s][1], hue: TINT[s], align: 'right', alpha: sa * (1 - rk), ls: 0.3 }); }   // labels leave rather than dim (no grey text)
      // the lens: a ring of light, the data model
      const la = a * pr(u, 1.2, 2.0);
      if (la > 0) { lightPool(LX, LY, LR * 1.4, COL.teal, la * 0.5, 1.6);
        c.save(); c.translate(LX, LY); c.scale(0.32, 1); ga(la); c.strokeStyle = mix(COL.teal, '#FFFFFF', 0.35); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, LR, 0, TAU); c.stroke();
        ga(la * 0.35); c.lineWidth = 16; c.strokeStyle = COL.teal; c.stroke(); c.restore();
        line(o.lens, LX, LY + LR + 40, { size: 15, weight: 500, fam: SANS, color: COL.soft, align: 'center', alpha: la * (1 - rk) }); }
      // the particles: tinted before the lens, the platform's colour after it; members condense into orbs
      const live = pr(u, 0.6, 2.4), P = [], C = [];
      for (let i = 0; i < N; i++) {
        const rp = riverPos(i, ru), pre = rp[2] < 0.5, col = pre ? TINT[i % NS] : mix(COL.teal, '#FFFFFF', 0.3);
        let x = rp[0], y = rp[1], al = Math.sin(Math.PI * rp[2]) * live;
        if (MEM(i) && g > 0) {                                // a member: from its river position at GRP to its orb, then a slow orbit there
          const r0 = riverPos(i, rest(GRP)), j = target(i), O = ORB[j], rr = (j ? 9 : 26) * Math.sqrt(hs(i, 17)), f = hs(i, 19) * TAU + ru * (0.25 + 0.2 * hs(i, 23));
          const cu = curl2(r0[0] * 0.004, r0[1] * 0.004, 2 + g), bend = Math.sin(Math.PI * g) * 70;
          x = lp(r0[0], O[0] + rr * Math.cos(f), g) + cu[0] * bend; y = lp(r0[1], O[1] + rr * Math.sin(f) * 0.8, g) + cu[1] * bend;
          al = lp(Math.sin(Math.PI * r0[2]) * live, 1, g) * (j && rk > 0 ? 1 - 0.7 * rk : 1);
          P.push([x, y]); C.push(j ? mix(COL.teal, '#FFFFFF', 0.25) : mix(COL.orange, '#FFFFFF', 0.25));
          continue;
        }
        if (g > 0 && !pre) al *= 1 - g;                       // after condensation, the free stream dissolves past the lens
        if (al > 0.01) { P.push([x, y]); C.push(col); }
      }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < P.length; i++) { ga(a * 0.75 * (0.5 + 0.5 * hs(i, 31))); c.fillStyle = C[i]; c.beginPath(); c.arc(P[i][0], P[i][1], 1.3 + 0.9 * hs(i, 37), 0, TAU); c.fill(); }
      c.restore();
      // the incident orbs grow in as their members arrive; the attack's is red, heavier, and ranked first
      if (g > 0.3) for (let j = NI - 1; j >= 0; j--) { const O = ORB[j], oa = pr(g, 0.3, 1) * (j && rk > 0 ? 1 - 0.65 * rk : 1);
        if (j === 0) { orb(O[0], O[1], 22 + 4 * rk, COL.orange, oa, { halo: 3.4 }); }
        else orb(O[0], O[1], 5 + 3 * hs(j, 41), COL.teal, oa * 0.9, { halo: 2.2, rim: false }); }
      if (rk > 0) { const O = ORB[0]; gauge(O[0], O[1], 48, 0.96 * rk, rk, { lw: 3, c0: mix(COL.orange, '#000000', 0.5), c1: COL.orange, head: mix(COL.orange, '#FFFFFF', 0.7), track: rgba(COL.orange, 0.12) });
        chip(o.rank, O[0] - 70, O[1] + 86, { size: 13, color: COL.fg, stroke: COL.orange, alpha: rk, ls: 0.3 }); }
      // the response: ribbons from the attack's orb to where it acts, each landing with a check
      for (let k = 0; k < ACT.length; k++) { const t0 = RESP + 0.22 * k, e = eo3(pr(u, t0, t0 + 0.7)); if (e <= 0) continue;
        const O = ORB[0], f = lp(-1.05, 1.05, k / Math.max(1, ACT.length - 1)), E = [O[0] + 300 + 120 * Math.cos(f), O[1] + 300 * Math.sin(f)];
        const pts = catmull([O, [O[0] + 150, O[1] + 60 * Math.sin(f)], E], 12), part = polyPart(pts, e), tip = part[part.length - 1];
        ribbonPath(part, t => lp(4, 2, t), COL.teal, 0.85, { tube: true, glow: 6 });
        if (e >= 1) { orb(E[0], E[1], 9, COL.green, pr(u, t0 + 0.7, t0 + 1.0), { halo: 2.6 }); tchip(ACT[k][0], E[0] + 18, E[1] + 5, { size: 13, key: ACT[k][1], hue: COL.green, alpha: pr(u, t0 + 0.8, t0 + 1.1), ls: 0.3 }); }
        else dot(tip[0], tip[1], 3, '#FFFFFF', 0.9, 2.5); }
    });
    // the counter: alerts, then incidents
    const ca = a * pr(u, 2.6, 3.2), n = Math.round(lp(o.alerts, o.incidents, eo3(pr(u, GRP + 0.2, GRP + 2.2))));
    if (ca > 0) { num(n.toLocaleString('en-US'), 1500, 830, { size: 54, weight: 300, color: COL.fg, align: 'right', alpha: ca });
      line(g < 0.5 ? o.counted[0] : o.counted[1], 1500, 862, { size: 15, weight: 500, fam: SANS, color: COL.soft, align: 'right', alpha: ca }); }
    title(o.kickers[0], o.headlines[0], u, 4.4, GRP - 0.3);
    title(o.kickers[1], o.headlines[1], u, TTL2);
  }
  return libScene({ id: o.id, L, marks: HOLDS, look: o.look, draw }, o, 0.8);
});
