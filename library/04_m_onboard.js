/* ===== LIB.onboard: "the long onboarding" (problem) =====
   Source: soc-platform-deck.html, S_ONBOARD ("Skills and staffing").
   A new analyst's first months as a timeline: one bar per console and query language, each filling in turn (blue: learning,
   by hand; warm white: learned). The camera pans along it and keeps panning (the length of the pan is the message), then
   stops hard at the month the analyst is productive. It pulls back to the whole timeline: the one senior analyst who knows
   every console is linked to six of them. In one beat the senior walks out; the links snap and that knowledge goes dark.
   Proves: months to productivity, knowledge held by a few. Tempo: a linear, laborious pan, a hard stop, a pull back, one
   fast exit, then a still hold.
   Holds: 1 (the whole timeline after the senior has left, at L 13.6). Entry: 0.8 s.
   opts: rows ([9 [label, weeks]] consoles and query languages, in learning order; the icon follows the label),
         linked (indices of the rows only the senior knows), month (the month ticks' word), weeks (the bars' unit),
         productive (the stop chip; default 'Productive · Month <n>'), newcomer (the rider's tag), senior (initials),
         seniorLine (the senior's line), kicker, headline (two lines)
   Usage: LIB.onboard({ rows: [['SIEM · Query language', 5], ...], headline: ['Months to productivity.', 'Knowledge held by a few.'] }) */
libModule('onboard', {
  name: 'The long onboarding', category: 'problem', proves: 'Months to productivity, and knowledge held by a few people',
  best: 'SOC staffing and skills, analyst onboarding, tool sprawl as a training cost, key-person risk, retention',
  opts: { rows: '[9 [label, weeks]] consoles to learn, in order', linked: 'indices of the rows only the senior knows',
          month: 'the month ticks\' word', weeks: 'the bars\' unit', productive: 'the stop chip', newcomer: 'the new analyst\'s tag',
          senior: 'the senior\'s initials', seniorLine: 'the senior\'s line', kicker: 'small line over the headline',
          headline: 'two short lines' },
}, (opts) => {
  const o = Object.assign({ id: 'onboard',
    rows: [['SIEM · Query language', 5], ['EDR console', 3], ['NDR console', 3], ['Identity · ITDR', 4], ['Cloud · CNAPP', 4], ['Vulnerability', 3],
           ['Threat intel', 3], ['SOAR playbooks', 4], ['UEBA', 3]],
    linked: [0, 1, 3, 4, 6, 7], month: 'Month', weeks: 'weeks', productive: null, newcomer: 'New', senior: 'SR',
    seniorLine: 'The one person who knows them all', kicker: 'Skills and staffing',
    headline: ['Months to productivity.', 'Knowledge held by a few.'] }, opts);
  const R9 = o.rows.slice(0, 9), N = R9.length, LAST = N - 1;
  const ROWS = R9.map(r => r[0]), WEEKS = R9.map(r => r[1]);
  const WX = 54, X0 = 400, RY = k => 268 + k * 56, LABX = 96;
  const START = []; { let w = 0; WEEKS.forEach(n => { START.push(w); w += n; }); }
  const TOTAL = START[LAST] + WEEKS[LAST], MONTHS = Math.round(TOTAL / 4);   // 32 weeks: about eight months
  const PROD = o.productive || 'Productive · ' + o.month + ' ' + MONTHS;
  const P0 = 1.6, P1 = 8.4, STOP = P1, PULL0 = 8.7, PULL1 = 10.0, EXIT = 10.9, L = 13.6;
  const weekAt = u => TOTAL * pr(u, P0, P1);                 // a steady, laborious pace
  const camX = u => { const w = weekAt(u), head = X0 + w * WX; const follow = Math.max(0, head - 1100); const e = eio3(pr(u, PULL0, PULL1)); return lp(follow, 0, e); };
  const zoomAt = u => lp(1, (1600 - X0 - 80) / (TOTAL * WX + 120), eio3(pr(u, PULL0, PULL1)));
  const LINKED = o.linked.filter(k => k < N);
  function draw(u) {
    const cx = camX(u), z = zoomAt(u), w = weekAt(u), gone = pr(u, EXIT + 0.35, EXIT + 0.6);
    const sx = x => X0 + (x - X0 - cx) * z;
    c.save(); c.beginPath(); c.rect(X0 - 12, 0, SW, SH); c.clip();             // the timeline slides under the pinned labels
    // months along the top
    for (let m = 0; m <= MONTHS; m++) { const x = sx(X0 + m * 4 * WX); if (x < X0 - 20 || x > 1640) continue; ga(0.7); c.fillStyle = COL.rule; c.fillRect(x - 0.5, 240, 1, 516); if (m > 0) line(o.month + ' ' + m, x, 232, Object.assign(mono(10, COL.grey, 2), { align: 'center' })); }
    ROWS.forEach((r, k) => {
      const y = RY(k), b0 = sx(X0 + START[k] * WX), b1 = sx(X0 + (START[k] + WEEKS[k]) * WX), fill = cl((w - START[k]) / WEEKS[k]);
      const lost = LINKED.includes(k) ? gone : 0;
      ga(1); c.fillStyle = NEU('#232824'); rrect(b0, y - 13, b1 - b0 - 4, 26, 6); c.fill();
      // learning fills in amber (a person, by hand); learned turns warm white; knowledge that walked out goes dark
      if (fill > 0) { const g = c.createLinearGradient(0, y - 13, 0, y + 13), base = mix(fill >= 1 ? NEU('#D4D8D5') : COL.amber, NEU('#2A322C'), lost);
        g.addColorStop(0, mix(base, '#FDFFFF', 0.15)); g.addColorStop(1, mix(base, NEU('#0C110D'), 0.15)); ga(1); c.fillStyle = g; rrect(b0, y - 13, (b1 - b0 - 4) * fill, 26, 6); c.fill(); }
      if (fill > 0 && fill < 1) dot(b0 + (b1 - b0 - 4) * fill, y, 4, '#FDFFFF', 1, 3);
      line(WEEKS[k] + ' ' + o.weeks, b0 + 8, y + 4, Object.assign(mono(10, fill > 0.35 && !lost ? NEU('#181D19') : COL.grey, 1.2), { alpha: fill > 0 ? 1 : 0.7 }));
    });
    // the new analyst, riding the front of the timeline (gone before the hold)
    const head = sx(X0 + w * WX), kf = START.findIndex((s, i) => w < s + WEEKS[i]), k = kf < 0 ? LAST : Math.min(LAST, kf);
    if (u > P0 - 0.3 && u < PULL0 + 0.6) { const y = RY(k) - 32, a = pr(u, P0 - 0.3, P0) * (1 - pr(u, PULL0, PULL0 + 0.6)); avatar(head, y, 13, '', COL.amber, { alpha: a, glyph: true, halo: 0.3 }); line(o.newcomer, head + 20, y + 4, Object.assign(mono(10, COL.amber, 1.5), { alpha: a })); }
    // the hard stop: productive, at the last month
    if (u > STOP) { const x = sx(X0 + TOTAL * WX), a = pr(u, STOP, STOP + 0.15); ga(a); c.fillStyle = COL.green; c.fillRect(x - 1, 240, 2, 520);
      const cw = tw(PROD, mono(11, COL.fg, 1.5)) + 14; chip(PROD, x - Math.max(156, cw + 10), 790, { size: 11, color: COL.fg, stroke: COL.green, alpha: a, ls: 1.5 }); }
    // the senior, linked to the consoles only they know; then gone in one beat
    const sa = pr(u, PULL1 - 0.2, PULL1 + 0.3);
    if (sa > 0) {
      const ex = u < EXIT ? 0 : ei3(pr(u, EXIT, EXIT + 0.45)), px = lp(1490, 1780, ex), py = 480;
      LINKED.forEach((kk) => {
        const y = RY(kk), bx = sx(X0 + (START[kk] + WEEKS[kk]) * WX) - 4, la = sa * (1 - gone);
        if (gone < 1) { ga(la * 0.8); c.strokeStyle = COL.soft; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px - 18, py); c.bezierCurveTo(px - 140, py, bx + 120, y, bx + 6, y); c.stroke(); }
        if (gone > 0) { const m = [(px + bx) / 2 - 20, (py + y) / 2]; cross(lp(bx + 60, m[0], 0.2), y + (py - y) * 0.15, 5, gone, 2); }
      });
      avatar(px, py, 22, o.senior, NEU('#C8CCC9'), { alpha: sa, halo: 0.2 });
      line(o.seniorLine, 1504, 540, Object.assign(mono(10, COL.soft, 1.5), { align: 'right', alpha: sa * (1 - pr(u, EXIT, EXIT + 0.3)) }));
    }
    c.restore();
    // the labels stay pinned at the left, each with its tool's icon
    ROWS.forEach((r, k) => { const la = pr(u, 0.9 + 0.05 * k, 1.3 + 0.05 * k), col = LINKED.includes(k) && gone > 0 ? mix(COL.soft, COL.grey, gone) : COL.soft;
      icon(toolKey(r) || 'soar', LABX + 8, RY(k), 16, col, { alpha: la }); line(r, LABX + 26, RY(k) + 4, Object.assign(mono(11, col, 1.5), { alpha: la })); });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      withAlpha(pr(u, 0.6, 1.1), () => draw(u));
      title(o.kicker, o.headline, u, PULL1 - 0.4);
    },
  };
  return libScene(raw, o, 0.8);
});
