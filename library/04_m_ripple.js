/* ===== LIB.ripple: "the ripple" (problem) =====
   Source: soc-platform-deck.html, S_RIPPLE ("10 · Collection upkeep").
   A source on a circuit board: one firewall feeding four tools through four parsers (gates with a square slot). Square
   packets flow. The source changes its format: the packets become triangles, and every gate jams within a second, the
   ripple. A macro on one jammed gate. Then the fix: one engineer, one gate at a time, with travel between them. Three
   fixed, one still jammed, data quietly spilling off. Instant failure, slow repair.
   Proves: one upstream change breaks every tool's collection, and the repair is manual, one tool at a time.
   Tempo: a pull back from the source, steady packets, the ripple, a macro, then a slow walk of repairs.
   Holds: 1 (three of four fixed, at L). Entry: 1.0 s (the camera starts 8x close on the source, then pulls back).
   opts: tools (4 tool names, one per parser), source (the source's label), sourceIcon, change (the format-change chip),
         parserOld, parserFail, parserOk (the tools' parser status lines), mismatch (the macro chip), engineer (the
         person's label), counter (the counter's label), kicker, headline
   Usage: LIB.ripple({ tools: ['SIEM', 'EDR / XDR', 'NDR', 'Data lake'], headline: 'One format change. Fixed in every tool.' }) */
libModule('ripple', {
  name: 'The ripple', category: 'problem', proves: 'Collection upkeep: one format change breaks every parser, fixed by hand one tool at a time',
  best: 'Parser and connector maintenance, data onboarding cost, operational overhead of many tools, normalisation',
  opts: { tools: 'four tool names, one per parser', source: 'the source\'s label', sourceIcon: 'the source\'s icon key',
          change: 'the format-change chip', parserOld: 'parser status before', parserFail: 'parser status when jammed',
          parserOk: 'parser status once fixed', mismatch: 'the macro chip', engineer: 'the person\'s label',
          counter: 'the counter\'s label', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'ripple', tools: ['SIEM', 'EDR / XDR', 'NDR', 'Data lake'], source: 'Source · DC firewall', sourceIcon: 'firewall',
    change: 'Format change · v2 → v3', parserOld: 'Parser v2', parserFail: 'Parser failing', parserOk: 'Parser updated',
    mismatch: 'The new format doesn’t fit the old parser', engineer: 'Engineer', counter: 'Parsers updated',
    kicker: 'Collection upkeep', headline: 'One format change. Fixed in every tool.' }, opts);
  const NAMES = Array.from({ length: 4 }, (_, i) => (o.tools && o.tools[i] !== undefined ? o.tools[i] : 'Tool ' + (i + 1)));
  const SRC = [330, 450], GX = 880, GY = [225, 375, 525, 675], TX = 1110;
  const CHANGE = 4.7, MAC0 = 6.3, MAC1 = 7.5, BACK = 8.4, L = 14.4;
  const FIX = [9.6, 11.0, 12.4];                            // when each of the first three gates is fixed (the fourth never is)
  const rest = u => restClock(u, [L], 0.8);                  // the board (packets, the spill) slows to rest into the hold
  const TRACE = GY.map(gy => [[SRC[0] + 40, SRC[1]], [520, SRC[1]], [520 + Math.abs(gy - SRC[1]) * 0.75, gy], [GX - 14, gy]].map((p, i) => (i === 2 && gy === SRC[1] ? [600, gy] : p)));
  const LEN = TRACE.map(t => { let s = 0; for (let i = 1; i < t.length; i++) s += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); return s; });
  const along = (k, d) => { const t = TRACE[k]; for (let i = 1; i < t.length; i++) { const sl = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (d <= sl) return [lp(t[i - 1][0], t[i][0], d / sl), lp(t[i - 1][1], t[i][1], d / sl)]; d -= sl; } return t[t.length - 1].slice(); };
  const V = 420, EMIT = n => 2.2 + 0.34 * n, NP = 34;
  const fixT = k => (k < 3 ? FIX[k] : Infinity);
  // the camera: out from the source, then a macro on one jammed gate, then back
  function cam(u) {
    const e = eio3(pr(u, 1.0, 2.6)), s0 = lp(8, 1, e), cx = lp(800, SRC[0], e), cy = lp(450, SRC[1], e);
    const m = eio3(pr(u, MAC0, MAC1)) * (1 - eio3(pr(u, BACK - 0.3, BACK + 0.7)));
    return { s: s0 * lp(1, 3.1, m), ax: lp(SRC[0], GX - 40, m), ay: lp(SRC[1], GY[1], m), cx: lp(cx, 800, m), cy: lp(cy, 450, m) };
  }
  // packet n on trace k: where it is, and whether it is a triangle (after the format change)
  function packet(n, k, u) {
    const t0 = EMIT(n); if (u < t0) return null;
    const tri = t0 >= CHANGE, arrive = t0 + LEN[k] / V, d = (u - t0) * V;
    if (!tri || arrive >= fixT(k)) {                         // passes the gate (squares always; triangles once the gate is fixed)
      if (d <= LEN[k]) return { p: along(k, d), tri, a: 1 };
      const past = d - LEN[k]; if (past > 230) return null; return { p: [GX - 14 + past, GY[k]], tri, a: 1 - pr(past, 170, 230) };
    }
    // jammed: it queues in front of the gate; beyond five, it spills off the board and is lost
    let q = 0; for (let m = 0; m < n; m++) if (EMIT(m) >= CHANGE && EMIT(m) + LEN[k] / V < fixT(k)) q++;
    if (u >= fixT(k)) { const rel = u - fixT(k) - 0.06 * q; if (q < 5 && rel > 0) { const x = GX - 26 - 18 * q + rel * V * 1.4; if (x > GX + 220) return null; return { p: [x, GY[k]], tri, a: 1 - pr(x, GX + 170, GX + 220) }; } }
    if (d < LEN[k] - 18 * q - 12) return { p: along(k, d), tri, a: 1 };
    const qp = [GX - 26 - 18 * q, GY[k]];
    if (q >= 5) { const tq = arrive - (18 * q + 12) / V, f = u - tq; return { p: [qp[0] + 40 * f, qp[1] + 320 * f * f], tri, a: 1 - pr(f, 0.2, 0.9), spill: true }; }
    return { p: qp, tri, a: 1 };
  }
  function packetJam(k, u) { for (let n = 0; n < NP; n++) { const t0 = EMIT(n); if (t0 >= CHANGE && u >= t0 + LEN[k] / V - 0.05) return true; } return false; }
  function shape(x, y, tri, a, col = '#FDFFFF') {
    ga(a); c.fillStyle = col; c.beginPath();
    if (tri) { c.moveTo(x - 6, y + 5); c.lineTo(x + 6, y + 5); c.lineTo(x, y - 6); } else c.rect(x - 5, y - 5, 10, 10);
    c.closePath(); c.fill();
  }
  function board(u) {
    const ap = pr(u, 1.3, 1.9);
    // traces
    TRACE.forEach((t, k) => {
      const f = eo3(pr(u, 1.4 + 0.08 * k, 2.0 + 0.08 * k)); if (f <= 0) return;
      const pts = [t[0]]; let rem = f * LEN[k];
      for (let i = 1; i < t.length && rem > 0; i++) { const sl = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); const g = Math.min(1, rem / sl); pts.push([lp(t[i - 1][0], t[i][0], g), lp(t[i - 1][1], t[i][1], g)]); rem -= sl; }
      c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      ga(0.22); c.strokeStyle = NEU('#89908B'); c.lineWidth = 8; c.stroke(); ga(0.95); c.strokeStyle = NEU('#B7BEB9'); c.lineWidth = 2; c.stroke(); c.lineJoin = 'miter';
    });
    // vias: the circuit-board detail
    for (let i = 0; i < 18; i++) ringAt(420 + hs(i, 1) * 380, 170 + hs(i, 2) * 560, 2.4, NEU('#7B827D'), ap * 0.8, 1);
    // the source
    const wind = u > CHANGE - 0.15 && u < CHANGE ? Math.sin(Math.PI * pr(u, CHANGE - 0.15, CHANGE)) : 0;
    glass(SRC[0] - 40, SRC[1] - 40, 80, 80, 12, { shadow: 18, stroke: rgba(NEU('#E4EBE6'), 0.45) }); icon(o.sourceIcon, SRC[0] + 26, SRC[1] - 26, 13, COL.grey, { alpha: ap });
    dot(SRC[0], SRC[1], 7 * (1 - 0.35 * wind), COL.orange, 1, 3);
    line(o.source, SRC[0], SRC[1] + 64, Object.assign(mono(10, COL.soft, 2), { align: 'center', alpha: ap }));
    if (u >= CHANGE) { const f = pr(u, CHANGE, CHANGE + 0.9); ringAt(SRC[0], SRC[1], 40 + 300 * eo3(f), COL.orange, 0.8 * (1 - f), 2); chip(o.change, SRC[0] - 92, SRC[1] - 60, { size: 10, color: COL.fg, stroke: COL.orange, alpha: pr(u, CHANGE, CHANGE + 0.3), ls: 1.2 }); }
    // gates and tools
    GY.forEach((gy, k) => {
      const ft = fixT(k), fixed = u >= ft, morph = pr(u, ft - 0.5, ft), jam = !fixed && packetJam(k, u);
      const ga_ = pr(u, 1.6 + 0.08 * k, 2.1 + 0.08 * k);
      withAlpha(ga_, () => {
        ga(1); c.fillStyle = NEU('#222823'); c.fillRect(GX - 8, gy - 34, 16, 68);
        ga(1); c.strokeStyle = jam ? COL.red : fixed ? COL.green : COL.soft; c.lineWidth = 1.6; if (jam) c.setLineDash([4, 3]); c.strokeRect(GX - 8, gy - 34, 16, 68); c.setLineDash([]);
        // the slot: a square hole that becomes a triangle when the engineer fixes it
        ga(1); c.fillStyle = NEU('#0B110C'); c.beginPath();
        if (morph > 0.5) { c.moveTo(GX - 7, gy + 6); c.lineTo(GX + 7, gy + 6); c.lineTo(GX, gy - 7); } else c.rect(GX - 6, gy - 6, 12, 12);
        c.closePath(); c.fill();
        if (jam) cross(GX, gy - 48, 6, 1, 2);
        // the tool
        const st = jam ? COL.red : fixed ? COL.green : null;
        glass(TX, gy - 30, 230, 60, 9, { shadow: 16, tint: st || undefined, tintA: 0.14, stroke: st ? rgba(st, 0.6) : undefined });
        iconTile(toolKey(NAMES[k]), TX + 26, gy, 32, COL.soft, 1);
        line(NAMES[k], TX + 52, gy - 4, mono(11, COL.fg, 2));
        line(jam ? o.parserFail : fixed ? o.parserOk : o.parserOld, TX + 52, gy + 16, mono(10, st || COL.grey, 1.5));
        if (st) { ga(1); c.fillStyle = st; c.fillRect(TX, gy - 22, 3, 44); }
      });
    });
    // packets (15 ms off the rest clock's landing time: at exactly 14.0 s the 3-4-5 traces put the packets on round pixel
    // positions, where the last frame's tiny drift tips the rasteriser and pops the seam)
    for (let n = 0; n < NP; n++) for (let k = 0; k < 4; k++) { const P = packet(n, k, u + 0.015); if (P) shape(P.p[0], P.p[1], P.tri, P.a * pr(u, 2.0, 2.3), P.spill ? COL.grey : '#FDFFFF'); }
  }
  function engineer(u) {
    if (u < BACK) return;
    const stops = [[640, 820], [GX - 30, GY[0] + 46], [GX - 30, GY[1] + 46], [GX - 30, GY[2] + 46], [GX - 30, GY[3] + 46]];
    const legs = [[BACK + 0.4, FIX[0] - 0.6], [FIX[0] + 0.2, FIX[1] - 0.6], [FIX[1] + 0.2, FIX[2] - 0.6], [FIX[2] + 0.2, FIX[2] + 1.0]];
    let p = stops[0];
    legs.forEach(([a, b], i) => { if (u >= a) { const e = eio3(pr(u, a, b)); p = [lp(stops[i][0], stops[i + 1][0], e), lp(stops[i][1], stops[i + 1][1], e)]; } });
    const a = pr(u, BACK, BACK + 0.4), working = FIX.some(t => u > t - 0.6 && u < t);
    avatar(p[0], p[1], 16, '', COL.amber, { alpha: a, glyph: true, halo: working ? 0.5 : 0.15 });     // a person, by hand (amber)
    // the wrench badge, turning while they work
    dot(p[0] + 13, p[1] + 11, 9, NEU('#1D231E'), a); ringAt(p[0] + 13, p[1] + 11, 9, COL.amber, a, 1.2);
    c.save(); c.translate(p[0] + 13, p[1] + 11); c.rotate(working ? 0.5 * Math.sin(u * 18) : 0); icon('wrench', 0, 0, 12, COL.amber, { alpha: a }); c.restore();
    line(o.engineer, p[0], p[1] + 36, Object.assign(mono(10, mix(COL.amber, COL.fg, 0.35), 2), { align: 'center', alpha: a }));   // lifted toward white, so a theme's deeper 'manual' colour still reads as 10 px text
    const done = FIX.filter(t => u >= t).length;
    line(o.counter, 1504, 112, Object.assign(mono(11, COL.grey, 2.5), { align: 'right', alpha: a }));
    num(done + ' / 4', 1504, 168, { size: 52, weight: 300, align: 'right', alpha: a, color: done ? mix(COL.green, COL.fg, 0.4) : COL.fg });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const k = cam(u), t = rest(u);
      c.save(); c.translate(k.cx, k.cy); c.scale(k.s, k.s); c.translate(-k.ax, -k.ay);
      board(t); engineer(t);
      c.restore();
      if (u > MAC0 + 0.6 && u < BACK + 0.2) chip(o.mismatch, 800, 812, { size: 11, color: COL.fg, stroke: COL.red, align: 'center', alpha: pr(u, MAC0 + 0.6, MAC0 + 0.9) * (1 - pr(u, BACK - 0.2, BACK + 0.2)), ls: 1.5 });
      title(o.kicker, o.headline, u, BACK + 0.8);
    },
  };
  return libScene(raw, o, 1.0);
});
