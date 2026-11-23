/* ===== LIB.threads: "the threads" (problem) =====
   Source: soc-platform-deck.html, S_THREADS ("Many support channels").
   One issue becomes five support cases: five chat threads side by side, one per support desk (each desk in its own vendor
   hue, on the left). The same request lands in all five at the same height (an echo across the columns), and the SOC
   pastes the same answer into each, column by column (its bubbles one colour, on the right: the same team in every
   thread). The exchanges come faster and faster; the newest sits at the bottom, the oldest is pushed up and out.
   Proves: one issue, many support channels, no single owner. Tempo: locked off; the chat itself is the motion, its beat
   accelerating (1.1 s down to 0.4 s between messages), then a still hold.
   Holds: 1 (the five threads, at L 11.2). Entry: 0.9 s.
   opts: desks (5 desk names), cases (5 case numbers), msgs ([8 [soc (1 = the SOC, 0 = the desk), text]], in order; the
         beat is the source's), soc (the SOC bubbles' tag), desk (the desks' bubbles' tag), footer, kicker, headline
   Usage: LIB.threads({ desks: ['EDR support', 'SIEM support', ...], headline: 'One issue. Five support cases.' }) */
libModule('threads', {
  name: 'The threads', category: 'problem', proves: 'One issue, many support channels: five cases, no single owner',
  best: 'Vendor sprawl, support overhead, multi-vendor escalations, the case for one vendor and one support line',
  opts: { desks: 'five support desk names', cases: 'five case numbers', msgs: '[8 [soc 1|0, text]] the conversation, in order',
          soc: 'tag on the SOC\'s bubbles', desk: 'tag on the desks\' bubbles', footer: 'the closing chip',
          kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'threads',
    desks: ['Support desk A', 'Support desk B', 'Support desk C', 'Support desk D', 'Support desk E'],
    cases: ['#48213', '#CS-90127', '#7713-A', '#SR-2290', '#00941'],
    msgs: [[1, 'Detections stopped after update.'], [0, 'Please send the logs.'], [1, 'Logs attached.'], [0, 'Can you reproduce it?'],
           [1, 'Yes. Steps attached.'], [0, 'Escalating to tier 2.'], [0, 'Please send the logs again.'], [1, 'Logs attached.']],
    soc: 'SOC', desk: 'Support', footer: 'One issue  ·  Five cases  ·  No single owner',
    kicker: 'Many support channels', headline: 'One issue. Five support cases.' }, opts);
  const CX = k => 175 + k * 290, CW = 250, TOP = 262, BOT = 796, L = 11.2;
  const DESKS = Array.from({ length: 5 }, (_, k) => (o.desks && o.desks[k]) || 'Support desk ' + 'ABCDE'[k]);
  const CASES = Array.from({ length: 5 }, (_, k) => (o.cases && o.cases[k]) || '#' + (48213 + k));
  const DH = [VENDOR[8], VENDOR[0], VENDOR[1], VENDOR[5], VENDOR[6]];   // each desk is a different vendor: its own colour
  const SOC_H = COL.teal;                                   // the SOC is the same team in every thread: one colour, on the right
  const BEAT = [1.6, 2.7, 3.6, 4.4, 5.1, 5.7, 6.2, 6.6];    // faster and faster
  const MSG = o.msgs.slice(0, 8).map((m, i) => ({ soc: m[0] ? 1 : 0, s: m[1], t: BEAT[i] }));
  const DARK = NEU('#141714');
  const BH = 54, GAP = 12;
  const lag = (k, m) => (m.soc ? 0.09 * k : 0.05 * k + 0.12 * hs(k, m.t * 10));   // the SOC pastes column by column; the desks answer at once
  function column(k, u) {
    const x = CX(k), a = pr(u, 0.9 + 0.08 * k, 1.3 + 0.08 * k);
    withAlpha(a, () => {
      const h = DH[k];
      glass(x - 8, TOP - 76, CW + 16, BOT - TOP + 88, 14, { shadow: 26, top: NEU('#1F2520'), bot: NEU('#0F1310'), stroke: rgba(h, 0.45) });
      // the desk's header bar in its vendor's colour
      c.save(); rrect(x - 8, TOP - 76, CW + 16, BOT - TOP + 88, 14); c.clip();
      { const g = c.createLinearGradient(0, TOP - 76, 0, TOP - 14); g.addColorStop(0, mix(h, DARK, 0.30)); g.addColorStop(1, mix(h, DARK, 0.48)); ga(1); c.fillStyle = g; c.fillRect(x - 8, TOP - 76, CW + 16, 62); }
      ga(0.9); c.fillStyle = mix(h, '#FFFFFF', 0.3); c.fillRect(x - 8, TOP - 15, CW + 16, 1.5);
      c.restore();
      ga(0.2); c.fillStyle = '#FFFFFF'; rrect(x - 1, TOP - 59, 30, 30, 8); c.fill(); icon('support', x + 14, TOP - 44, 18, '#FFFFFF');
      line(DESKS[k], x + 40, TOP - 48, { size: 13, weight: 650, fam: SANS, color: '#FFFFFF' }); line('Case ' + CASES[k], x + 40, TOP - 29, Object.assign(mono(10, '#FFFFFF', 1.2), { alpha: 0.85 }));
      c.save(); c.beginPath(); c.rect(x - 6, TOP - 6, CW + 12, BOT - TOP + 6); c.clip();
      let y = BOT - 10;                                     // chat order: the newest at the bottom, the oldest pushed up and out
      const shown = MSG.filter(m => u > m.t + lag(k, m));
      for (let i = shown.length - 1; i >= 0; i--) {
        const m = shown[i], age = u - m.t - lag(k, m), pop = eo3(pr(age, 0, 0.25));
        const w = Math.min(CW - 20, tw(m.s, { size: 13, weight: 500 }) + 26), bx = m.soc ? x + CW - w : x;
        const yy = y - BH + (1 - pop) * 16;
        // the SOC's bubbles: filled in the SOC's colour, on the right, the same in every thread (pasted by hand, five times).
        // The desk's replies: on the left, in that desk's colour
        const bh = m.soc ? SOC_H : DH[k], g = c.createLinearGradient(0, yy, 0, yy + BH - 8);
        g.addColorStop(0, mix(bh, DARK, m.soc ? 0.42 : 0.62)); g.addColorStop(1, mix(bh, DARK, m.soc ? 0.56 : 0.74));
        ga(pop); c.fillStyle = g; rrect(bx, yy, w, BH - 8, 12); c.fill(); c.strokeStyle = rgba(bh, m.soc ? 0.85 : 0.55); c.lineWidth = 1; c.stroke();
        line(m.soc ? o.soc : o.desk, bx + 13, yy + 17, Object.assign(mono(9, mix(bh, '#FFFFFF', 0.55), 1.2), { alpha: pop }));
        line(m.s, bx + 13, yy + 36, { size: 13, weight: 500, color: '#FFFFFF', alpha: pop });
        y -= BH + GAP;
      }
      c.restore();
    });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      for (let k = 0; k < 5; k++) column(k, u);
      const ea = pr(u, 7.2, 7.6);
      if (ea > 0) chip(o.footer, 800, 878, { size: 11, color: COL.fg, stroke: COL.soft, align: 'center', alpha: ea, ls: 2 });
      title(o.kicker, o.headline, u, 7.8);
    },
  };
  return libScene(raw, o, 0.9);
});
