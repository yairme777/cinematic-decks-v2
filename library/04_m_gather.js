/* ===== LIB.gather: "the gathering" (problem; organic) =====
   The audit question types itself onto a soft sheet of light at the centre: the dossier that has to answer it. Around it
   float eight clouds of evidence, one per tool. A beam turns out of the sheet and sweeps them one by one; each cloud it
   finds lights up and fragments start to leave it, pulled across by hand (the manual colour, a person at each source),
   each tool at its own speed, some only after access is requested (a lock). They settle on the sheet as rows of light.
   Two clouds dissolve as the beam reaches them: retention expired (an amber cross). The hold: an incomplete dossier.
   Proves: one audit question, many tools: evidence assembled by hand, some of it gone (LIB.dossier's point, as light).
   Camera: a pull back from the sheet as the beam turns (context), then a very slow push onto the incomplete sheet (look
   closer). Tempo: typing, a steady sweep, streams at different speeds, a still hold. Look: aurora. Holds: 1 (L 10.6).
   Entry: 0.7 s dissolve.
   opts: pages ([8 { tool, stamp: true } | { tool, missing: true }], in sweep order from the top), rates (8 relative
         speeds of the hand work), request ([4] the request's tag, two lines, its sender line), stamp ([2] the access
         words), expired (on a missing cloud), tally (under the sheet; {n} found, {t} tools), kicker, headline
   Usage: LIB.gather({ request: ['Audit request', 'Show the full investigation', 'of incident 4127, end to end.', 'Requested by · Internal audit'] }) */
libModule('gather', {
  name: 'The gathering', category: 'problem', proves: 'One audit question, many tools: evidence assembled by hand, some of it gone',
  best: 'Governance, audit and compliance, evidence collection, retention gaps (an organic alternative to the dossier)',
  twin: 'dossier', form: 'organic',
  opts: { pages: '[8 { tool, stamp } | { tool, missing: true }] the sources, in sweep order', rates: '8 relative hand-work speeds',
          request: '[4] tag, two lines, sender', stamp: '[2] the access words', expired: 'line on a missing source',
          tally: 'line under the sheet ({n} found, {t} tools)', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'gather', look: 'aurora',
    pages: [{ tool: 'EDR' }, { tool: 'SIEM', stamp: true }, { tool: 'Identity' }, { tool: 'NDR', missing: true },
            { tool: 'Email', stamp: true }, { tool: 'Cloud' }, { tool: 'VPN', missing: true }, { tool: 'SOAR', stamp: true }],
    rates: [1.0, 0.7, 1.3, 1, 0.55, 1.15, 1, 0.8],
    request: ['Audit request', 'Show the full investigation', 'of incident 4127, end to end.', 'Requested by · Internal audit'],
    stamp: ['Access', 'requested'], expired: 'Retention expired', tally: 'Evidence from {n} of {t} tools',
    kicker: 'Governance and audit spread', headline: 'One audit question. Eight tools.' }, opts);
  const PG = o.pages.slice(0, 8), NP = PG.length, RQ = o.request, L = 10.6, TTL = 6.4;
  const rest = u => stillClock(u, [L], 0.9);
  const SX = 800, SY = 500, SW2 = 150, SH2 = 196;            // the sheet: centre and half size
  const B0 = 2.1, B1 = 5.5, DONE = 8.2, NF = 24, FLY = 1.0;   // the beam's sweep; every fragment lands by DONE
  const ANG = k => -Math.PI / 2 + (k + 0.5) * TAU / NP;       // the clouds, clockwise from the top
  const CP = k => [SX + 600 * Math.cos(ANG(k)), SY + 236 * Math.sin(ANG(k))];
  const beamA = u => -Math.PI / 2 + TAU * eio2(pr(u, B0, B1));
  const FOUND = PG.map((_, k) => { let a = B0, b = B1; for (let i = 0; i < 40; i++) { const h = (a + b) / 2; if (beamA(h) < ANG(k)) a = h; else b = h; } return (a + b) / 2; });
  // the hand work: each live source starts after it is found (later if access must be requested), at its own pace
  const START = PG.map((p, k) => FOUND[k] + 0.35 + (p.stamp ? 1.1 : 0));
  const STEP = PG.map((p, k) => Math.min(0.13 / (o.rates[k] || 1), (DONE - FLY - START[k]) / NF));
  const CLOUD = PG.map((p, k) => shapePts('cloud', p.missing ? 60 : 120, { x: CP(k)[0], y: CP(k)[1], r: 92, flat: 0.62, seed: 11 + k }).filter(q => ((q[0] - CP(k)[0]) / 96) ** 2 + ((q[1] - CP(k)[1]) / 52) ** 2 < 1));
  // the sheet's rows: one band per source, two rows of twelve slots of light
  const ROWOF = (() => { const ord = PG.map((_, k) => k).sort((i, j) => (Math.sin(ANG(i)) - Math.sin(ANG(j))) || (Math.cos(ANG(i)) - Math.cos(ANG(j)))), r = []; ord.forEach((k, j) => (r[k] = j)); return r; })();   // bands follow the clouds' heights, so the threads do not cross
  const BAND = k => SY - 66 + ROWOF[k] * 31;
  const SLOT = (k, i) => [SX - 112 + (i % 12) * 20.5, BAND(k) + Math.floor(i / 12) * 11];
  const found = NP - PG.filter(p => p.missing).length;
  const cam = u => ({ s: lp(1.14, 1, eio3(pr(u, 1.4, 4.6))) + 0.04 * eio2(pr(u, 6.2, L - 0.4)), ox: SX, oy: SY });
  const qb = (p, q, b, t) => { const mx = (p[0] + q[0]) / 2 - (q[1] - p[1]) * b, my = (p[1] + q[1]) / 2 + (q[0] - p[0]) * b, s = 1 - t; return [s * s * p[0] + 2 * s * t * mx + t * t * q[0], s * s * p[1] + 2 * s * t * my + t * t * q[1]]; };
  function draw(u) {
    const ru = rest(u), a = pr(u, 0, 0.6), cm = cam(u);
    xf({ s: cm.s, ox: cm.ox, oy: cm.oy }, () => {
      // the sheet: a soft-edged sheet of light (pools, no edges), the question typed at its head
      const sa = a * pr(u, 0.3, 1.0);
      for (let j = 0; j < 5; j++) lightPool(SX, SY - 150 + j * 80, 190, NEU('#DCE3DD'), sa * 0.2, 0.75);
      lightPool(SX, SY, 300, NEU('#DCE3DD'), sa * 0.25, 1.2);
      lightPool(SX, SY - 150, 140, COL.teal, sa * 0.18, 0.5);
      icon('audit', SX - 120, SY - 186, 15, COL.fg, { alpha: sa });
      line(RQ[0], SX - 104, SY - 181, { size: 13, weight: 600, fam: SANS, color: COL.fg, alpha: sa, ls: 0.4 });
      line(typeOn(RQ[1], u, 0.8, 42), SX - 128, SY - 146, { size: 19, weight: 600, fam: SANS, color: '#FFFFFF', alpha: sa });
      line(typeOn(RQ[2], u, 0.8 + RQ[1].length / 42 + 0.1, 42), SX - 128, SY - 121, { size: 19, weight: 600, fam: SANS, color: '#FFFFFF', alpha: sa });
      line(RQ[3], SX - 128, SY - 94, { size: 13, weight: 500, fam: SANS, color: COL.soft, alpha: sa * pr(u, 2.0, 2.4) });
      // the beam: out of the sheet, sweeping the clouds once
      const ba = a * pr(u, B0 - 0.3, B0) * (1 - pr(u, B1, B1 + 0.6));
      if (ba > 0) { const an = beamA(u); c.save(); c.translate(SX, SY); c.scale(1, 0.43); lightCone(0, 0, an, 0.13, 720, NEU('#F4F7FC'), ba * 0.9); c.restore(); }
      // the clouds and their streams
      for (let k = 0; k < NP; k++) {
        const p = PG[k], C = CP(k), f = FOUND[k], hit = pr(u, f - 0.1, f + 0.3), ca = a * pr(u, 0.6 + 0.05 * k, 1.4 + 0.05 * k);
        if (p.missing) {                                      // found empty: the cloud thins and dissolves; a cross, and the reason
          const d = eo3(pr(u, f, f + 1.4));
          const P = CLOUD[k].map((q, i) => { const dx = q[0] - C[0], dy = q[1] - C[1], cu = curl2(q[0] * 0.01, q[1] * 0.01, 3 + d); return [q[0] + dx * 0.6 * d + cu[0] * 30 * d, q[1] + dy * 0.6 * d - 30 * d * hs(i, 3) + cu[1] * 30 * d]; });
          drawSwarm(P, NEU('#B8C0BA'), 1.5, ca * 0.75 * (1 - d));
          const xa = a * pr(u, f + 0.2, f + 0.6);
          cross(C[0], C[1], 11, xa, 2.6);
          line(p.tool, C[0], C[1] + 40, { size: 15, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: xa });
          chip(o.expired, C[0], C[1] + 68, { size: 12, color: COL.fg, stroke: COL.red, align: 'center', alpha: xa, ls: 0.4 });
          // its band on the sheet: an amber dash where its rows should be
          dashed([[SX - 112, BAND(k) + 5], [SX + 114, BAND(k) + 5]], COL.red, 1.6, xa * 0.9, [5, 5]);
          continue;
        }
        const tw_ = 0.6 + 0.4 * hit, P = CLOUD[k].map((q, i) => [q[0] + 2.2 * noise2(i * 0.31, ru * 0.4), q[1] + 2.2 * noise2(i * 0.47 + 5, ru * 0.4)]);
        drawSwarm(P, mix(NEU('#B8C0BA'), '#FFFFFF', hit * 0.5), 1.5 + 0.3 * hit, ca * tw_, { glow: 3 });
        if (hit > 0) lightPool(C[0], C[1], 110, NEU('#F4F7FC'), hit * 0.25 * (1 - 0.5 * pr(u, f + 0.6, f + 1.6)));
        // the label: name, a person (hand work) while it flows, a lock if access had to be requested
        const la = a * pr(u, f, f + 0.35), rt = Math.cos(ANG(k)) >= 0, ly = C[1] + 80, nw = tw(p.tool, { size: 15, weight: 600 }) + 22 + (p.stamp ? 22 : 0), lx = C[0] - nw / 2;
        const w = line(p.tool, lx, ly, { size: 15, weight: 600, fam: SANS, color: COL.fg, alpha: la });
        const ix = lx + w + 14;
        icon('person', ix, ly - 5, 16, mix(COL.amber, '#FFFFFF', 0.25), { alpha: a * pr(u, START[k], START[k] + 0.3) });
        if (p.stamp) { icon('lock', ix + 22, ly - 5, 15, COL.red, { alpha: la });
          const wa = a * pr(u, f + 0.25, f + 0.45) * (1 - pr(u, START[k] - 0.1, START[k] + 0.2));
          chip(o.stamp.join(' '), C[0], C[1] - 64, { size: 12, color: COL.fg, stroke: COL.red, align: 'center', alpha: wa, ls: 0.4 }); }
        // the stream: fragments pulled across one by one (manual colour), each settling into its slot on the sheet
        const done = [];
        for (let i = 0; i < NF; i++) { const t0 = START[k] + STEP[k] * i, e = pr(u, t0, t0 + FLY); if (e <= 0) break;
          const S = CLOUD[k][(i * 7) % CLOUD[k].length], T = SLOT(k, i);
          if (e >= 1) { done.push(T); continue; }
          const ee = eio2(e), q = qb(S, T, 0.16 * (rt ? 1 : -1), ee), q1 = qb(S, T, 0.16 * (rt ? 1 : -1), Math.max(0, ee - 0.05));
          ga(a * 0.5); c.strokeStyle = COL.amber; c.lineWidth = 1.4; c.beginPath(); c.moveTo(q1[0], q1[1]); c.lineTo(q[0], q[1]); c.stroke();
          dot(q[0], q[1], 2.4, mix(COL.amber, '#FFFFFF', 0.35), a, 3); }
        drawSwarm(done, '#FFFFFF', 1.7, a, { glow: 2.5 });
        // a faint thread from the source to its band: where the evidence came from
        const th = a * pr(u, START[k] + 0.4, START[k] + 1.2);
        if (th > 0) { const S = C, T = [SX + (rt ? 140 : -140), BAND(k) + 5], pts = []; for (let s = 0; s <= 30; s++) pts.push(qb(S, T, 0.16 * (rt ? 1 : -1), s / 30));
          ga(th * 0.28); c.strokeStyle = mix(COL.amber, '#FFFFFF', 0.3); c.lineWidth = 1; c.beginPath(); pts.forEach((q, s) => (s ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); }
      }
      // the tally under the sheet
      const ta = a * pr(u, DONE - 0.2, DONE + 0.3);
      line(o.tally.replace('{n}', found).replace('{t}', NP), SX, SY + 206, { size: 15, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: ta });
    });
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.7);
});
