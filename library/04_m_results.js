/* ===== LIB.results: "the ceiling" (proof) =====
   Source: soc-platform-deck.html, S_RESULTS ("Results").
   Pieces of every earlier scene (packets, triangles, alerts, pages, the orange attack) rain onto four columns: time to
   detect, time to respond, effort, cost. They rise. Beside them, SOC maturity is a gauge on a five-level scale: it
   climbs slowly, then pushes harder, and strikes something it could not see at level 3. The ceiling appears where it hit,
   the levels above it lock, and the gauge keeps pressing against it. The readouts flicker to question marks: none of it is
   measured end to end. Black. Then the opening image: one alert, the next morning.
   The maturity scale is a generic five-level model, illustrative (say so in the notes).
   Proves: the sum of the problems: rising burden, a ceiling on maturity, nothing measured. Tempo: a crescendo of rain,
   a hard strike, question marks, then black and a single ping.
   Holds: 3 (the ceiling struck, the question marks, the closing alert at L). Entry: 1.0 s.
   opts: bars [{ n: name, h: height 0.4..5.7, ic: icon }] (4 columns), levels (5 maturity level names), ceiling (the level it
         strikes, 1..4), kicker, lines (3 headlines in turn: [burden, burden, ceiling]), unmeasured (the closing chip),
         gauge (the gauge's name), levelLabel, noBaseline (the level's label once it turns to a question mark),
         ceilingLabel, ping (the closing alert line; '' for none)
   Exports: pingT (the closing alert's own clock at the last frame).
   Usage: LIB.results({ lines: ['Slower detection. Slower response.', 'More effort. More cost.', 'A ceiling on maturity.'] }) */
libModule('results', {
  name: 'The ceiling', category: 'proof', proves: 'The sum of the problems: burden rises, maturity hits a ceiling, nothing is measured',
  best: 'The close of a problem section: outcomes, MTTD / MTTR, cost, SOC maturity',
  opts: { bars: '[{ n, h, ic }] four burden columns', levels: 'five maturity level names', ceiling: 'level the gauge strikes (1..4)',
          kicker: 'small line over the headlines', lines: 'three headlines, shown in turn', unmeasured: 'closing chip',
          gauge: 'the gauge\'s name', levelLabel: 'label under the level', noBaseline: 'that label once it turns to ?',
          ceilingLabel: 'the ceiling tag', ping: 'the closing alert line (empty for none)' },
}, (opts) => {
  const o = Object.assign({ id: 'results',
    bars: [{ n: 'Time to detect', h: 5.0, ic: 'alert' }, { n: 'Time to respond', h: 5.7, ic: 'clock' }, { n: 'Operational effort', h: 4.6, ic: 'person' }, { n: 'Cost', h: 5.3, ic: 'coin' }],
    levels: ['Initial', 'Managed', 'Defined', 'Measured', 'Optimised'], ceiling: 3,
    kicker: 'The result', lines: ['Slower detection. Slower response.', 'More effort. More cost.', 'A ceiling on maturity.'],
    unmeasured: 'None of it measured end to end', gauge: 'SOC maturity', levelLabel: 'Maturity level', noBaseline: 'No maturity baseline',
    ceilingLabel: 'Ceiling', ping: 'Alert  ·  EDR  ·  09:14:08' }, opts);
  const BX = [-8.1, -5.8, -3.5, -1.2], BDEF = { n: '', h: 5.0, ic: 'alert' };
  const BARS = BX.map((x, k) => Object.assign({}, BDEF, (o.bars || [])[k] || {}, { x }));
  BARS.forEach(B => { B.h = cl(B.h, 0.6, 5.7); });
  const BW = 1.5;
  const RAIN0 = 1.0, RAIN1 = 8.4, HIT = 9.7, Q = 12.4, BLACK = 14.5, PING = 15.5, L = 18.7;
  // the pieces: each lands on a column at an accelerating rate (the crescendo)
  const PCS = []; { let acc = 0, t = RAIN0, i = 0; while (t < RAIN1) { const r = 2 + 26 * Math.pow((t - RAIN0) / (RAIN1 - RAIN0), 1.6); acc += r * 0.01; while (acc >= 1) { acc -= 1; PCS.push({ t, k: Math.floor(hs(i, 7) * 4), kind: Math.floor(hs(i, 8) * 5), dx: (hs(i, 9) - 0.5) * 1.2, i }); i++; } t += 0.01; } }
  const CNT = [0, 0, 0, 0]; PCS.forEach(p => CNT[p.k]++);
  const heightAt = (k, u) => { let n = 0; for (const p of PCS) if (p.k === k && u >= p.t) n++; return 0.4 + (BARS[k].h - 0.4) * n / CNT[k]; };
  // maturity, in levels (0..5): a slow climb with the rain, then a harder push, into the ceiling; a recoil, then it keeps pressing
  const CEIL = Math.max(1, Math.min(4, Math.round(o.ceiling))), matAt = u => {
    if (u < HIT) return (0.25 + 2.15 * eo2(pr(u, 2.0, 7.4)) + 0.6 * ei3(pr(u, 7.9, HIT))) * CEIL / 3;
    const k = u - HIT; return CEIL - 0.22 * Math.sin(Math.PI * pr(k, 0, 0.45)) * (k < 0.45 ? 1 : 0) - (k > 0.45 ? 0.05 * (0.5 - 0.5 * Math.cos(TAU * (k - 0.45) / 1.3)) : 0);
  };
  function camAt(u) {                                        // level, with a lens shift: verticals stay vertical, the set sits low; a slow push
    return cam3([0.4, -1.5, -16.5], 0, 0, lp(1150, 1185, eio2(pr(u, 1.0, HIT))), 800, 572);
  }
  // a column: a cylinder of radius BW / 2. Burdens are lit graphite; maturity is green glass (what works). The camera is above
  // the floor and below every top, so the visible rims are the front arcs of both (a glass column also shows its back arcs, faintly)
  function column(cm, x, h, a, style) {
    if (a <= 0.003) return cm.P([x, -h, -BW / 2]);
    const r = BW / 2, N = 48, M = style === 'mat';
    const ring = y => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * TAU; return { p: cm.P([x + r * Math.cos(t), y, r * Math.sin(t)]), front: Math.sin(t) <= 0 }; });
    const B = ring(0), T = ring(-h); if (B.some(q => !q.p) || T.some(q => !q.p)) return null;
    const H = hull(B.concat(T).map(q => q.p)), xs = H.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = H.map(p => p[1]);
    // the floor: a soft pool of light under the column
    { const f = cm.P([x, 0, 0]); if (f) { const rr = (x1 - x0) * 1.1, g = c.createRadialGradient(f[0], f[1], 0, f[0], f[1], rr);
      g.addColorStop(0, M ? rgba(COL.green, 0.22) : rgba(NEU('#B0BAB2'), 0.14)); g.addColorStop(1, rgba(NEU('#B0BAB2'), 0)); ga(a); c.fillStyle = g; c.beginPath(); c.ellipse(f[0], f[1], rr, rr * 0.22, 0, 0, TAU); c.fill(); } }
    // the side, shaded across its width: dark edges, a lit band left of centre (round, not flat)
    const g = c.createLinearGradient(x0, 0, x1, 0);
    if (M) { g.addColorStop(0, rgba(COL.green, 0.08)); g.addColorStop(0.28, rgba(COL.green, 0.34)); g.addColorStop(0.5, rgba(COL.green, 0.16)); g.addColorStop(1, rgba(COL.green, 0.05)); }
    else { g.addColorStop(0, NEU('#18201A')); g.addColorStop(0.3, NEU('#56625A')); g.addColorStop(0.55, NEU('#343F37')); g.addColorStop(1, NEU('#121813')); }
    ga(a); c.fillStyle = g; poly(H); c.fill();
    // light falls off towards the floor
    const v = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); v.addColorStop(0, rgba(NEU('#0A0F0B'), 0)); v.addColorStop(1, rgba(NEU('#0A0F0B'), M ? 0.15 : 0.45));
    c.fillStyle = v; poly(H); c.fill();
    // a specular line down the lit band
    { const t = 1.25 * Math.PI, p0 = cm.P([x + r * Math.cos(t), 0, r * Math.sin(t)]), p1 = cm.P([x + r * Math.cos(t), -h, r * Math.sin(t)]);
      if (p0 && p1) { ga(a * (M ? 0.6 : 0.35)); c.strokeStyle = M ? mix(COL.green, '#FFFFFF', 0.5) : NEU('#D0D8D2'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); } }
    // the rims
    const arc = (R_, front, col, lw, al) => { ga(al); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); let on = false;
      for (const q of R_) { if (q.front !== front) { on = false; continue; } on ? c.lineTo(q.p[0], q.p[1]) : c.moveTo(q.p[0], q.p[1]); on = true; } c.stroke(); };
    if (M) { arc(T, false, COL.green, 1, a * 0.35); arc(B, false, COL.green, 1, a * 0.25); }
    arc(B, true, M ? COL.green : NEU('#8C9890'), 1.2, a * 0.8);
    arc(T, true, M ? mix(COL.green, '#FFFFFF', 0.3) : NEU('#C3CCC5'), M ? 2 : 1.5, a);
    ga(a * 0.8); c.strokeStyle = M ? rgba(COL.green, 0.7) : rgba(NEU('#B0BAB2'), 0.45); c.lineWidth = 1; poly(H); c.stroke();
    return cm.P([x, -h, -BW / 2]);
  }
  function piece(x, y, kind, a) {
    if (kind === 0) { ga(a); c.fillStyle = '#FDFFFF'; c.fillRect(x - 4, y - 4, 8, 8); }
    else if (kind === 1) { ga(a); c.fillStyle = '#FDFFFF'; c.beginPath(); c.moveTo(x - 5, y + 4); c.lineTo(x + 5, y + 4); c.lineTo(x, y - 5); c.closePath(); c.fill(); }
    else if (kind === 2) { ga(a); c.fillStyle = COL.red; c.fillRect(x - 6, y - 3, 12, 6); }
    else if (kind === 3) { ga(a); c.fillStyle = NEU('#E1E9F3'); c.fillRect(x - 5, y - 7, 10, 14); }
    else dot(x, y, 4, COL.orange, a, 2.5);
  }
  // SOC maturity: a gauge of five levels, open at the bottom. Before it hits, the whole scale looks open; at the hit, the ceiling
  // appears where it struck and the levels beyond it lock
  const GX = 1160, GY = 468, GR = 185, A0 = 140 * Math.PI / 180, SPAN = 260 * Math.PI / 180;
  const LV = Array.from({ length: 5 }, (_, k) => (o.levels && o.levels[k] !== undefined ? o.levels[k] : 'Level ' + (k + 1)));
  const angAt = v => A0 + SPAN * cl(v / 5);
  function maturity(u) {
    const a = pr(u, 1.6, 2.3); if (a <= 0.003) return;
    const v = matAt(u), hit = u >= HIT ? 1 : 0, lock = pr(u, HIT + 0.05, HIT + 0.6), fl_ = 1 - pr(u, HIT, HIT + 0.5), form = eo3(pr(u, 1.6, 2.6));
    // the ambient disc, dotted rings and an outer scale
    const g = c.createRadialGradient(GX, GY, 0, GX, GY, GR * 1.25); g.addColorStop(0, rgba(BRH('#1E4A32'), 0.42)); g.addColorStop(0.7, rgba(BRH('#142E20'), 0.18)); g.addColorStop(1, rgba(COL.bg, 0));
    ga(a); c.fillStyle = g; c.beginPath(); c.arc(GX, GY, GR * 1.25, 0, TAU); c.fill();
    dotRings(GX, GY, 64, GR - 46, 4, a * 0.32, { gap: 10, rot: u * 0.02 });
    ga(a * 0.65); c.strokeStyle = NEU('#9BA59D'); c.lineWidth = 1; c.beginPath();
    for (let i = 0; i <= 52; i++) { const t = A0 + SPAN * i / 52, l = i % 2 ? 5 : 10; c.moveTo(GX + (GR + 18) * Math.cos(t), GY + (GR + 18) * Math.sin(t)); c.lineTo(GX + (GR + 18 + l) * Math.cos(t), GY + (GR + 18 + l) * Math.sin(t)); }
    c.stroke();
    // the track: open all the way round at first; beyond the ceiling, once it has struck, a locked dotted run
    const tEnd = A0 + SPAN * form, trk = rgba(NEU('#A0ABA3'), 0.20);
    ga(a); c.lineCap = 'round'; c.lineWidth = 16; c.strokeStyle = trk; c.beginPath(); c.arc(GX, GY, GR, A0, hit ? angAt(CEIL) : tEnd); c.stroke();
    if (hit) { c.lineWidth = 16; c.strokeStyle = rgba(COL.red, 0.10 * lock); c.beginPath(); c.arc(GX, GY, GR, angAt(CEIL) + 0.04, A0 + SPAN); c.stroke();
      c.lineCap = 'butt'; c.setLineDash([2, 7]); ga(a * (1 - 0.6 * lock)); c.lineWidth = 16; c.strokeStyle = trk; c.beginPath(); c.arc(GX, GY, GR, angAt(CEIL) + 0.04, A0 + SPAN); c.stroke(); c.setLineDash([]);
      ga(a * lock); c.lineWidth = 1.2; c.strokeStyle = rgba(COL.red, 0.75); c.setLineDash([3, 5]); for (const rr of [GR - 9, GR + 9]) { c.beginPath(); c.arc(GX, GY, rr, angAt(CEIL) + 0.05, A0 + SPAN); c.stroke(); } c.setLineDash([]); }
    c.lineCap = 'butt';
    if (hit) sectorGlow(GX, GY, GR - 60, GR + 30, (angAt(CEIL) + A0 + SPAN) / 2, (A0 + SPAN - angAt(CEIL)) / 2, COL.red, a * lock * 0.5);
    // level boundaries and names round the outside
    for (let k = 1; k < 5; k++) { const t = angAt(k); ga(a * 0.8); c.strokeStyle = NEU('#C4CDC6'); c.lineWidth = 1.4; c.beginPath(); c.moveTo(GX + (GR - 11) * Math.cos(t), GY + (GR - 11) * Math.sin(t)); c.lineTo(GX + (GR + 11) * Math.cos(t), GY + (GR + 11) * Math.sin(t)); c.stroke(); }
    LV.forEach((nm, k) => {
      const t = angAt(k + 0.5), co = Math.cos(t), sn = Math.sin(t), r = GR + 48, x = GX + r * co, y = GY + r * sn + 6, side = co > 0.3 ? 'left' : co < -0.3 ? 'right' : 'center';
      const locked = k >= CEIL && hit, reached = v >= k + 0.02, la = a * pr(u, 2.0 + 0.12 * k, 2.4 + 0.12 * k);
      const lx = side === 'left' ? x - 8 : side === 'right' ? x + 8 : x;
      line(String(k + 1), lx, y - 20, Object.assign(mono(11, locked ? mix(COL.red, '#FFFFFF', 0.35) : reached ? mix(COL.green, '#FFFFFF', 0.35) : COL.soft, 1), { align: side, alpha: la }));
      line(nm, lx, y, { size: 17, weight: 500, fam: SANS, color: locked ? mix(COL.red, '#FFFFFF', 0.55) : COL.fg, align: side, alpha: la });
      if (locked && lock > 0) { const w = tw(nm, { size: 17, weight: 500, fam: SANS }), ix = side === 'left' ? lx + w + 14 : side === 'right' ? lx - w - 14 : lx + w / 2 + 14; icon('lock', ix, y - 6, 14, COL.red, { alpha: la * lock }); }
    });
    // the fill: green, brightening to its head
    if (v > 0.01) {
      const t1 = angAt(v), cg = c.createConicGradient(A0, GX, GY); cg.addColorStop(0, mix(COL.green, NEU('#0C120E'), 0.6)); cg.addColorStop(cl((t1 - A0) / TAU), mix(COL.green, '#FFFFFF', 0.25));
      c.lineCap = 'round'; c.strokeStyle = cg; ga(a * 0.25); c.lineWidth = 34; c.beginPath(); c.arc(GX, GY, GR, A0, t1); c.stroke();
      ga(a); c.lineWidth = 14; c.beginPath(); c.arc(GX, GY, GR, A0, t1); c.stroke(); c.lineCap = 'butt';
      dot(GX + GR * Math.cos(t1), GY + GR * Math.sin(t1), 8, mix(COL.green, '#FFFFFF', 0.82), a, 3.4 + 2 * fl_ * hit);
    }
    // the ceiling: nothing, until it is struck; then a hard bar across the track, a flash, a shock along the arc
    if (hit) {
      const t = angAt(CEIL), co = Math.cos(t), sn = Math.sin(t), ap = pr(u, HIT, HIT + 0.08);
      glowLine([[GX + (GR - 30) * co, GY + (GR - 30) * sn], [GX + (GR + 30) * co, GY + (GR + 30) * sn]], '#FFFFFF', 4, a * ap, 3.6 + 3 * fl_);
      dot(GX + GR * co, GY + GR * sn, 40 * fl_ + 2, '#FFFFFF', a * fl_ * 0.7, 2);
      for (const d of [-1, 1]) { const s0 = t + d * 0.04, s1 = t + d * (0.05 + 0.9 * eo3(1 - fl_)); ga(a * fl_ * 0.8); c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; c.beginPath(); c.arc(GX, GY, GR + 22, Math.min(s0, s1), Math.max(s0, s1)); c.stroke(); }
      const cx = GX + (GR + 34) * co, cy = GY + (GR + 34) * sn - 26;
      tchip(o.ceilingLabel, cx + 8, cy, { size: 13, color: COL.fg, hue: COL.red, key: 'lock', ls: 0.6, alpha: a * pr(u, HIT + 0.2, HIT + 0.5) });
    }
    // the readout: the level reached, and the name of the gauge
    const lvl = Math.max(1, Math.min(5, Math.ceil(v - 0.001)));
    // and no baseline to measure it against: when the readouts go to question marks, so does the level
    const qa = pr(u, Q + 0.5, Q + 0.9);
    num(qa > 0 ? decode('?', u, Q + 0.5, 0.4, 9) : String(lvl), GX - 14, GY + 22, { size: 112, weight: 300, align: 'center', alpha: a, color: COL.fg });
    line('of 5', GX + 30, GY + 22, { size: 22, weight: 400, fam: SANS, color: COL.soft, alpha: a });
    line(qa > 0.5 ? o.noBaseline : o.levelLabel, GX, GY + 62, { size: 14, weight: qa > 0.5 ? 600 : 500, fam: SANS, color: qa > 0.5 ? mix(COL.red, '#FFFFFF', 0.4) : COL.soft, align: 'center', alpha: a });
    iconTile('gauge', GX - 62, GY + 152, 30, COL.green, a); line(o.gauge, GX - 38, GY + 159, { size: 18, weight: 600, fam: DISP, color: COL.fg, alpha: a });
  }
  function scene(u) {
    const cm = camAt(u);
    // the floor line
    const f0 = cm.P([-9.7, 0, -1]), f1 = cm.P([0.4, 0, -1]); if (f0 && f1) { ga(0.8); c.strokeStyle = COL.line; c.lineWidth = 1.2; c.beginPath(); c.moveTo(f0[0], f0[1]); c.lineTo(f1[0], f1[1]); c.stroke(); }
    BARS.forEach((B, k) => {
      const h = heightAt(k, u), top = column(cm, B.x, h, pr(u, 0.8, 1.4));
      const base = cm.P([B.x, 0, -BW / 2]); if (base) { iconTile(B.ic, base[0], base[1] + 34, 28, COL.fg, pr(u, 1.0, 1.4)); line(B.n, base[0], base[1] + 72, { size: 16, weight: 500, fam: SANS, color: COL.soft, align: 'center', alpha: pr(u, 1.0, 1.4) }); }
      if (top) { const qa = pr(u, Q + 0.1 * k, Q + 0.1 * k + 0.4); line(qa > 0 ? decode('?', u, Q + 0.1 * k, 0.4, k) : '↑', top[0], top[1] - 22, { size: 40, weight: 300, fam: DISP, align: 'center', color: qa > 0 ? COL.fg : mix(COL.red, COL.fg, 0.25), alpha: pr(u, 1.6, 2.0) }); }
    });
    // the pieces, falling with gravity onto their column
    for (const p of PCS) {
      const t0 = p.t - 0.55; if (u < t0 || u > p.t) continue;
      const f = pr(u, t0, p.t), B = BARS[p.k], hNow = heightAt(p.k, p.t - 0.001), y = lp(-14, -hNow, f * f), q = cm.P([B.x + p.dx * (1 - f), y, -BW / 2]);
      if (q) piece(q[0], q[1], p.kind, 1);
    }
    maturity(u);
    if (u > Q + 0.4) chip(o.unmeasured, 800, 862, { size: 11, color: COL.fg, stroke: COL.red, align: 'center', alpha: pr(u, Q + 0.4, Q + 0.7), ls: 2 });
  }
  const LN = Array.from({ length: 3 }, (_, j) => (o.lines && o.lines[j]) || '');
  const raw = {
    id: o.id, L, marks: [HIT + 1.05, Q + 1.2, L],
    pingT: L - PING,                                        // the alert's own clock at the last frame (the next part carries it on)
    draw(u) {
      const blk = pr(u, BLACK, BLACK + 0.7);
      if (blk < 1) withAlpha((1 - blk) * pr(u, 0.5, 1.0), () => {
        scene(u);
        mtext(o.kicker, 96, 86, { size: 12, weight: 600, fam: MONO, ls: 3, color: COL.grey, t0: 2.6 }, u);
        mtext(LN[0], 96, 140, { size: 44, weight: 500, fam: DISP, ls: -0.6, t0: 2.8, t1: 6.2 }, u);
        mtext(LN[1], 96, 140, { size: 44, weight: 500, fam: DISP, ls: -0.6, t0: 6.5, t1: 9.4 }, u);
        mtext(LN[2], 96, 140, { size: 44, weight: 500, fam: DISP, ls: -0.6, t0: 9.8 }, u);
      });
      // the callback: the opening image. One alert, one second later. It starts again.
      if (u >= PING && o.ping) {
        const a = sp(u - PING, 1.4, 0.7);
        attackDot(800, 450, 7 * cl(a, 0, 1.2), cl(a), u - PING, 1.2);
        line(decode(o.ping, u, PING + 0.4, 0.5), 800, 498, Object.assign(mono(12, COL.soft, 3), { align: 'center' }));
      }
    },
  };
  return libScene(raw, o, 1.0);
});
