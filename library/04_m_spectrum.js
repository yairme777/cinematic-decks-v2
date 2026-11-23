/* ===== LIB.spectrum: "the spectrum" (problem; organic) =====
   One attack enters as a single beam of light. It strikes a crystal (the SOC's tool estate) and splits, like light
   through a prism, into seven beams: seven tools, seven investigations of the same attack. Each beam ends in a soft
   orb that opens its own case and starts its own clock; the clocks run at different rates (parallel effort). The beams
   drift apart; particles keep flowing down each one.
   Proves: one attack, many investigations (the same point as LIB.prism, in the organic vocabulary).
   Camera: a slow push toward the crystal as the beam arrives (look closer), a wind-up as it charges, a gentle pull back
   as the spectrum opens (context). Tempo: calm beam, a snap at the split, a still hold on the seven cases.
   Look: aurora (bloom, nebulae). Holds: 1 (L). Entry: 0.8 s dissolve.
   opts: tools (7 x [name, icon]), caseBase (first case number), rates (7 clock speeds), kicker, headline, attack (the
         beam's label)
   Usage: LIB.spectrum({ tools: [['EDR', 'edr'], ...], headline: 'One attack. Seven investigations.' }) */
libModule('spectrum', {
  twin: 'prism', form: 'organic', name: 'The spectrum', category: 'problem', proves: 'One attack, many investigations: every tool opens its own case',
  best: 'Tool sprawl in the SOC, duplicated triage, alert fatigue (an organic alternative to the burst)',
  opts: { tools: '7 x [name, icon]', caseBase: 'first case number', rates: '7 clock speeds', kicker: 'small line', headline: '7 words or fewer',
          attack: 'label on the incoming beam' },
}, (opts) => {
  const o = Object.assign({ id: 'spectrum', look: 'aurora',
    tools: [['EDR', 'edr'], ['SIEM', 'siem'], ['NDR', 'ndr'], ['Identity', 'identity'], ['Email', 'email'], ['Cloud', 'cloud'], ['Firewall', 'firewall']],
    caseBase: 4810, rates: [1.0, 1.35, 0.8, 1.6, 0.6, 1.15, 0.9], kicker: 'One attack, many investigations',
    headline: 'One attack. Seven investigations.', attack: 'One attack' }, opts);
  const TOOLS = o.tools.slice(0, 7), N = TOOLS.length, L = 10.2;
  const IN0 = 0.5, HIT = 2.3, CHG = 2.75, SPLIT = 2.95, OPEN1 = 4.4, LAB0 = 4.6, TTL = 6.6;
  const rest = u => stillClock(u, [L], 0.9);
  const CX = 470, CY = 480;                                  // the crystal
  // the beams' ends: an arc on the right, spread top to bottom; they drift apart a little after the split
  const END = k => { const f = lp(-0.66, 0.66, k / (N - 1)); return [CX + 800 * Math.cos(f) + 20, CY + 350 * Math.sin(f)]; };
  // investigation hues: grades of the attack colour (one attack, refracted), never the brand (that is the answer)
  const HUE = Array.from({ length: N }, (_, k) => mix(mix(COL.orange, COL.red, 0.12 + 0.6 * k / (N - 1)), '#FFFFFF', 0.06 * (k % 2)));
  const cam = u => {                                         // a screen-space camera: scale about the crystal
    const push = lp(1, 1.1, eio2(pr(u, IN0, HIT))), wind_ = 0.025 * Math.sin(Math.PI * pr(u, HIT, SPLIT)), pull = lp(0, 0.1, eo3(pr(u, SPLIT, OPEN1 + 1.2)));
    return { s: push + wind_ - pull, ox: CX, oy: CY };
  };
  const crystal = (u, a) => {                                // a faceted crystal: three lit facets, a bright edge; charges before the split
    const ch = pr(u, HIT, CHG) * (1 - pr(u, SPLIT, SPLIT + 0.6) * 0.6), r = 86;
    const P = [[CX, CY - r * 1.25], [CX + r * 0.95, CY + r * 0.7], [CX - r * 0.95, CY + r * 0.7]], M = [CX + 8, CY + 6];
    const facet = (p, q, col, aa) => { ga(a * aa); c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(M[0], M[1]); c.closePath(); c.fill(); };
    // neutral glass catching the light (the tool estate is not the platform: no brand colour in a problem part)
    facet(P[0], P[1], NEU('#3A433C'), 0.85); facet(P[1], P[2], NEU('#1D231E'), 0.9); facet(P[2], P[0], NEU('#5C675E'), 0.8);
    ga(a * (0.55 + 0.45 * ch)); c.strokeStyle = mix(COL.soft, '#FFFFFF', ch * 0.6); c.lineWidth = 1.6 + 1.4 * ch; c.lineJoin = 'round'; c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.closePath(); c.stroke();
    ga(a * 0.5); c.lineWidth = 1; c.beginPath(); P.forEach(p => { c.moveTo(p[0], p[1]); c.lineTo(M[0], M[1]); }); c.stroke();
    lightPool(CX, CY, 150 + 110 * ch, mix(COL.orange, '#FFFFFF', 0.5), a * (0.15 + 0.6 * ch));
  };
  function draw(u) {
    const ru = rest(u), cm = cam(u);
    xf({ s: cm.s, ox: cm.ox, oy: cm.oy }, () => {
      const a = pr(u, 0, 0.6);
      // the incoming beam: from the left edge to the crystal, a white-hot core in the attack's glow
      const bf = eo3(pr(u, IN0, HIT)), B0 = [-80, CY + 40], B1 = [CX - 60, CY + 10], beam = catmull([B0, [200, CY + 30], [420, CY + 22], B1], 12);
      if (bf > 0) {
        ribbonPath(polyPart(beam, bf), t => 3 + 9 * t, COL.orange, a * 0.95, { tube: true, glow: 10 });
        const head = polyAt(beam, bf); if (u < SPLIT) attackDot(head[0], head[1], 7, a, ru, 0.8);
        if (u > HIT - 0.6) line(o.attack, 300, CY - 18, { size: 15, weight: 500, fam: SANS, color: COL.fg, alpha: a * pr(u, HIT - 0.6, HIT - 0.2) * (1 - pr(u, SPLIT + 0.3, SPLIT + 0.8)) });
      }
      crystal(u, a);
      // the spectrum: seven beams from the crystal, each a lit tube ending in an orb
      const sp = pr(u, SPLIT, OPEN1);
      for (let k = 0; k < N; k++) {
        const d = 0.05 * k, e = eo3(cl((sp - d) / (1 - 0.3))); if (e <= 0) continue;
        const E = END(k), S0 = [CX + 50, CY + 4 + (k - 3) * 3], mid = [lp(S0[0], E[0], 0.45), lp(S0[1], E[1], 0.3) + 18 * Math.sin(k)], pts = catmull([S0, mid, E], 14);
        const part = polyPart(pts, e), tip = part[part.length - 1];
        ribbonPath(part, t => lp(8, 3.5, t), HUE[k], 0.9, { tube: true, glow: 8 });
        // particles flowing down the beam (positions interpolated: no hop at the hold)
        if (e >= 1) for (let m = 0; m < 5; m++) { const f = (ru * 0.22 * o.rates[k] + m / 5 + k * 0.13) % 1, p = polyAt(pts, f); dot(p[0], p[1], 1.8, '#FFFFFF', 0.85 * Math.sin(Math.PI * f), 2.2); }
        // the case orb: its own clock, its own number
        const oa = pr(e, 0.85, 1);
        if (oa > 0) {
          orb(tip[0], tip[1], 21 + 3 * Math.sin(ru * 1.3 + k), HUE[k], oa, { halo: 3 });
          const la = oa * pr(u, LAB0 + 0.12 * k, LAB0 + 0.12 * k + 0.4), t = Math.floor((9 * 60 + 40 * k) + ru * 60 * o.rates[k]);
          const clock = '00:' + String(Math.floor(t / 60) % 60).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
          tchip(TOOLS[k][0], tip[0] + 38, tip[1] - 7, { size: 14, key: TOOLS[k][1], hue: HUE[k], alpha: la, ls: 0.3 });
          line('Case ' + (o.caseBase + 7 * k) + '  ·  ' + clock, tip[0] + 38, tip[1] + 22, { size: 15, weight: 500, fam: SANS, color: COL.soft, alpha: la });
        }
      }
    });
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.8);
});
