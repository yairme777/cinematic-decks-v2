/* ===== LIB.tangle: "the tangle" (problem; organic) =====
   One issue, a small amber orb at the left, is reported to five support desks at once. Five threads of light leave it,
   one per desk, each in that desk's hue, and travel right through time. Every message is a hop: up to the SOC's side
   when the SOC writes, down to the vendors' side when a desk answers. The same request lands on all five threads, a
   moment apart, and the threads cross and knot as they bounce; the messages come faster and faster. At the right the
   five threads end apart, at five desks with five case numbers: they never converge into one owner.
   Proves: one issue, many support channels, no single owner (LIB.threads' point, as a tangle of light).
   Camera: close on the issue as it is reported, then a pull back as the threads multiply (context), drifting right with
   time. Tempo: an accelerating beat (1.1 s down to 0.4 s between messages), then a still hold on the tangle.
   Look: aurora. Holds: 1 (L 11.2). Entry: 0.9 s dissolve.
   opts: desks (5 desk names), cases (5 case numbers), msgs ([8 [soc (1 = the SOC, 0 = a desk), text]], in order), issue
         (the orb's label), soc (the SOC side's label), desk (the desks' side's label), footer, kicker, headline
   Usage: LIB.tangle({ desks: ['EDR support', 'SIEM support', ...], headline: 'One issue. Five support cases.' }) */
libModule('tangle', {
  name: 'The tangle', category: 'problem', proves: 'One issue, many support channels: five cases, no single owner',
  best: 'Vendor sprawl, support overhead, multi-vendor escalations (an organic alternative to the threads)',
  twin: 'threads', form: 'organic',
  opts: { desks: 'five support desk names', cases: 'five case numbers', msgs: '[8 [soc 1|0, text]] the conversation, in order',
          issue: 'label on the issue', soc: 'label on the SOC side', desk: 'label on the desks\' side', footer: 'the closing line',
          kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'tangle', look: 'aurora',
    desks: ['Support desk A', 'Support desk B', 'Support desk C', 'Support desk D', 'Support desk E'],
    cases: ['#48213', '#CS-90127', '#7713-A', '#SR-2290', '#00941'],
    msgs: [[1, 'Detections stopped after update.'], [0, 'Please send the logs.'], [1, 'Logs attached.'], [0, 'Can you reproduce it?'],
           [1, 'Yes. Steps attached.'], [0, 'Escalating to tier 2.'], [0, 'Please send the logs again.'], [1, 'Logs attached.']],
    issue: 'One issue', soc: 'SOC', desk: 'Vendor support', footer: 'One issue  ·  Five cases  ·  No single owner',
    kicker: 'Many support channels', headline: 'One issue. Five support cases.' }, opts);
  const L = 11.2, TTL = 7.6, ENDT = 7.3, DLAB = 7.4;
  const rest = u => stillClock(u, [L], 0.9);
  const DESKS = Array.from({ length: 5 }, (_, k) => (o.desks && o.desks[k]) || 'Support desk ' + 'ABCDE'[k]);
  const CASES = Array.from({ length: 5 }, (_, k) => (o.cases && o.cases[k]) || '#' + (48213 + k));
  const DH = [VENDOR[8], VENDOR[7], VENDOR[1], VENDOR[5], VENDOR[6]].map(h => mix(h, '#FFFFFF', 0.08));   // each desk its own hue (no amber: that is the break)
  const BEAT = [1.6, 2.7, 3.6, 4.4, 5.1, 5.7, 6.2, 6.6];      // faster and faster
  const MSG = o.msgs.slice(0, 8).map((m, i) => ({ soc: m[0] ? 1 : 0, s: m[1], t: BEAT[i] }));
  const NM = MSG.length, OX = 252, OY = 470, YS = 322, YD = 628, X0 = 392, DX = 112, EX = 1330;
  const MX = i => X0 + i * DX;
  const EY = k => lp(300, 650, k / 4);
  // each message's hop: the desk's place in the lane is reshuffled every hop (so the threads cross), and the same
  // message reaches each desk a moment apart (the SOC pastes it thread by thread; the desks answer when they answer)
  const rank = i => { const v = [0, 1, 2, 3, 4].map(k => hs(k + 3, i * 7 + 3)); return v.map(x => v.filter(y => y < x).length); };
  const RK = MSG.map((_, i) => rank(i));
  const lag = (k, i) => (MSG[i].soc ? (k - 2) * 19 : (hs(k, i * 5 + 1) - 0.5) * 120);
  const NODE = (k, i) => [MX(i) + lag(k, i), (MSG[i].soc ? YS : YD) + lp(-56, 56, RK[i][k] / 4)];
  // some replies knot: the thread curls once around its bead before it climbs back (a loop the case goes round)
  const KNOT = (k, i) => !MSG[i].soc && hs(k * 3 + 1, i * 11 + 2) > 0.5;
  const PATH = Array.from({ length: 5 }, (_, k) => {
    const pts = [[OX + 14, OY + (k - 2) * 3], [OX + 70, lp(OY, YS, 0.45) + (k - 2) * 14]];
    for (let i = 0; i < NM; i++) { const n = NODE(k, i); if (KNOT(k, i)) { const r = 17, sg = hs(k, i) > 0.5 ? 1 : -1; pts.push([n[0] - 12, n[1] - 6], [n[0] + sg * r * 0.2, n[1] + r], [n[0] + 2 * r, n[1] + 2], [n[0] + r * 0.6, n[1] - r * 1.1], n); } else pts.push(n); }
    pts.push([lp(MX(NM - 1), EX, 0.5) + 10, lp(NODE(k, NM - 1)[1], EY(k), 0.6)]); pts.push([EX, EY(k)]);
    return catmull(pts, 14);
  });
  // where the head of time is (x), from the beat: the threads reach each message on its beat, then the desks
  const KX = [[1.0, OX + 14], [1.2, OX + 40]].concat(MSG.map((m, i) => [m.t, MX(i)])).concat([[ENDT, EX]]);
  const headX = u => { if (u <= KX[0][0]) return KX[0][1]; for (let i = 1; i < KX.length; i++) if (u <= KX[i][0]) return lp(KX[i - 1][1], KX[i][1], eio2(pr(u, KX[i - 1][0], KX[i][0]))); return EX; };
  // draw-on by the head of time: a point is reached when the furthest x so far passes it (a knot is drawn as its rightmost point is reached)
  const RUN = PATH.map(pts => { let m = -1e9; return pts.map(p => (m = Math.max(m, p[0]))); });
  const cutX = (pts, X, k) => { const R = RUN[k], out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (R[i] <= X) { out.push(pts[i]); continue; } const p = pts[i - 1], q = pts[i]; if (R[i - 1] < X && q[0] > p[0]) out.push([X, lp(p[1], q[1], (X - p[0]) / (q[0] - p[0]))]); break; } return out; };
  const cam = u => ({ s: lp(1.22, 1, eio3(pr(u, 1.0, 5.4))), ox: OX, oy: OY });
  // label rows: SOC messages above the SOC side, desk replies under the desks' side, alternating two rows per side
  const ROW = MSG.map((m, i) => MSG.slice(0, i).filter(n => n.soc === m.soc).length % 2);
  function draw(u) {
    const ru = rest(u), a = pr(u, 0, 0.6), hx = headX(u), cm = cam(u);
    xf({ s: cm.s, ox: cm.ox, oy: cm.oy }, () => {
      // the two sides: soft bands of light, named at the left
      const sa = a * pr(u, 2.6, 3.2);
      lightPool(820, YS, 700, NEU('#C9D0CA'), sa * 0.10, 0.1); lightPool(820, YD, 700, NEU('#C9D0CA'), sa * 0.10, 0.1);
      line(o.soc, OX - 46, YS + 5, { size: 15, weight: 600, fam: SANS, color: COL.fg, align: 'right', alpha: sa });
      line(o.desk, OX - 46, YD + 5, { size: 15, weight: 600, fam: SANS, color: COL.fg, align: 'right', alpha: sa });
      // the threads: lit tubes, drawn up to the head of time; beads at each message; particles keep running down them
      for (let k = 0; k < 5; k++) {
        const part = cutX(PATH[k], hx, k); if (part.length < 2) continue;
        ribbonPath(part, 3.6, DH[k], a * 0.92, { tube: true, glow: 5 });
        if (u > 1.2 && hx < EX - 1) { const tip = part[part.length - 1]; dot(tip[0], tip[1], 3, '#FFFFFF', a * 0.95, 3); }
        for (let i = 0; i < NM; i++) { const n = NODE(k, i); if (n[0] > hx) continue; const e = pr(hx - n[0], 0, 40);
          orb(n[0], n[1], 4.6, MSG[i].soc ? NEU('#E9EEEA') : DH[k], a * e, { halo: 2.4, rim: false }); }
        if (hx >= EX) for (let m = 0; m < 6; m++) { const f = (ru * 0.05 + m / 6 + k * 0.11) % 1, p = polyAt(PATH[k], f); dot(p[0], p[1], 1.7, '#FFFFFF', a * 0.8 * Math.sin(Math.PI * f), 2.2); }
      }
      // the issue: an amber orb with a break mark, where every thread starts
      const ia = a * pr(u, 0.3, 0.9);
      lightPool(OX, OY, 110, COL.red, ia * 0.55);
      orb(OX, OY, 15, COL.red, ia, { halo: 2.8 });
      ga(ia); c.strokeStyle = NEU('#0F1410'); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(OX - 6, OY); c.lineTo(OX + 6, OY); c.stroke(); c.lineCap = 'butt';
      line(o.issue, OX, OY + 44, { size: 15, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: ia * pr(u, 0.7, 1.2) });
      // the messages: each named once, on its own side, with a short leader to its beads
      MSG.forEach((m, i) => { const x = MX(i), la = a * pr(hx - x, 4, 60); if (la <= 0) return;
        const y = m.soc ? YS - 104 - 24 * ROW[i] : YD + 116 + 24 * ROW[i], y1 = m.soc ? YS - 86 : YD + 92;
        ga(la * 0.6); c.strokeStyle = COL.soft; c.lineWidth = 1; c.beginPath(); c.moveTo(x, m.soc ? y + 6 : y - 16); c.lineTo(x, y1); c.stroke();
        line(m.s, x, y, { size: 13, weight: 500, fam: SANS, color: m.soc ? COL.fg : COL.soft, align: 'center', alpha: la }); });
      // the five desks at the right: five ends, five cases, apart
      for (let k = 0; k < 5; k++) { const da = a * pr(u, DLAB + 0.08 * k, DLAB + 0.45 + 0.08 * k), y = EY(k); if (hx < EX - 2) continue;
        orb(EX, y, 9, DH[k], pr(u, ENDT, ENDT + 0.3), { halo: 3 });
        line(DESKS[k], EX + 22, y - 2, { size: 14, weight: 600, fam: SANS, color: mix(DH[k], '#FFFFFF', 0.55), alpha: da });
        line('Case ' + CASES[k], EX + 22, y + 17, { size: 13, weight: 500, fam: SANS, color: COL.soft, alpha: da }); }
    });
    const fa = pr(u, 8.2, 8.7);
    if (fa > 0 && o.footer) line(o.footer, 1500, 722, { size: 13, weight: 500, fam: SANS, color: COL.soft, align: 'right', alpha: fa, ls: 0.6 });
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.9);
});
