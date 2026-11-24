/* ===== LIB.number: "the statement" (proof; type) =====
   One big number, full frame, and what it means. The number rolls up in the display face like an odometer, digit by
   digit as it grows, and settles: "11,482 alerts today". Then it collapses: the count falls through the orders of
   magnitude, its leading digits condensing away one by one while the type grows, until a single "1" stands in the
   frame with one lit orb beside it as its full stop: "1 story that matters". The line beneath rewrites itself.
   Type is the hero; the orb (and a pool of light) is the only graphic. No panels, no crowds, no grid.
   Proves: whatever the number pair says (default: thousands of alerts become the one story that matters).
   Camera: none (a lock-off: just look); the motion is typographic. Tempo: a fast roll that slows to settle, a still
   hold, a wind-up (the number swells), the collapse, a still hold. Look: editorial. Holds: 2. Entry: 0.8 s dissolve.
   opts: from (number), to (number), fromLabel, toLabel, kicker, headline (optional, shown with the second number; the
         number is the headline by default), accent ('attack' | 'brand': the orb's colour; attack also pulses)
   Usage: LIB.number({ from: 11482, to: 1, fromLabel: 'alerts today', toLabel: 'story that matters', accent: 'brand' }) */
libModule('number', {
  name: 'The statement', category: 'proof', form: 'type', proves: 'One big number and what it means: a count that collapses to the one that matters',
  best: 'A headline statistic as a full-frame typographic moment: alert reduction, time saved, a before and after',
  opts: { from: 'the first number', to: 'the second number', fromLabel: 'line under the first number', toLabel: 'line under the second number',
          kicker: 'small line', headline: 'optional, 7 words or fewer, shown with the second number', accent: "'attack' | 'brand': the orb's colour" },
}, (opts) => {
  const o = Object.assign({ id: 'number', look: 'editorial', from: 11482, to: 1, fromLabel: 'alerts today', toLabel: 'story that matters',
    kicker: 'One day in the SOC', headline: '', accent: 'brand' }, opts);
  const FROM = Math.max(0, Math.round(o.from)), TO = Math.max(0, Math.round(o.to)), ACC = o.accent === 'attack' ? COL.orange : COL.teal;
  const R0 = 0.7, R1 = 3.5, LAB1 = 2.7, H1 = 5.0, W0 = 5.2, C0 = 5.55, C1 = 7.85, LAB2 = 7.95, HED = 8.15, L = 11.6, HOLDS = [H1, L];
  const rest = u => stillClock(u, HOLDS, 0.9);
  const K = Math.max(1, String(Math.max(FROM, TO)).length);  // digit positions
  const SZ0 = K >= 5 ? 250 : K === 4 ? 280 : 320, SZ1 = String(TO).length <= 2 ? 400 : SZ0, CX = 800, MID = 455;
  const lg = v => Math.log10(v + 1), ex = w => Math.pow(10, w) - 1;
  // the value at time u: rolls up 0 -> FROM on a log scale (a digit every beat), holds, collapses FROM -> TO; exact at rest
  const val = u => {
    if (u <= R0) return 0; if (u < R1) return ex(lg(FROM) * eo3(pr(u, R0, R1)));
    if (u <= C0) return FROM; if (u < C1) return ex(lp(lg(FROM), lg(TO), eio3(pr(u, C0, C1)))); return TO;
  };
  const vis = (v, k) => (k === 0 ? 1 : eio2(pr(Math.log10(Math.max(v, 1e-9)), k - 0.1, k)));   // position k is shown once v reaches 10^k
  const size = u => {                                        // the type grows as the digits condense; a swell before (wind-up)
    const wu = 0.035 * Math.sin(Math.PI * pr(u, W0, C0)), e = eio3(pr(u, C0, C1));
    return lp(SZ0, SZ1, e) * (1 + wu - 0.1 * Math.sin(Math.PI * e));
  };
  const ORB = u => eo3(pr(u, lp(C0, C1, 0.45), C1 + 0.35));   // the accent arrives with the last digit
  // the odometer: a row of digit wheels; each position rolls by carry like a mechanical counter, never by a floored jump
  function odo(u, alpha) {
    const v = val(u), v2 = val(u + 1 / 30), sz = size(u), base = MID + sz * 0.36, oe = ORB(u);
    font(sz, 300, DISP, 0); const dw = mw('0'), cw = mw(','), cap = sz * 0.72, r = 0.075 * sz;
    // each position's wheel: its width is the digit's own (set as type, not as a table) and widens to a fixed cell while the
    // wheel spins, so a spinning number never jitters
    const nat = ch => mw(ch) + sz * 0.015, items = [];
    for (let k = K - 1; k >= 0; k--) {
      const vk = vis(v, k);
      if (vk > 0.002) {
        const p10 = Math.pow(10, k), low = v % p10, pos0 = k === 0 ? v : Math.floor(v / p10) + Math.max(0, low - (p10 - 1));
        const pos = Math.abs(pos0 - Math.round(pos0)) < 1e-6 ? Math.round(pos0) : pos0, d = Math.floor(pos) % 10, f = pos - Math.floor(pos);
        const rate = Math.abs(v2 - v) / p10, spin = cl(rate / 1.2);  // digits per frame: a fast wheel reads as a blur
        items.push({ k, d, f, rate, a: vk, lead: k > 0 && Math.floor(v / p10) === 0, w: vk * lp(lp(nat(String(d)), nat(String((d + 1) % 10)), f), dw, spin) });
      }
      if (k === 3 && vis(v, 3) > 0.002) items.push({ comma: true, w: (cw + sz * 0.015) * vis(v, 3), a: vis(v, 3) });
    }
    const gap = 0.14 * sz, ow = oe * (gap + 2 * r), tot = items.reduce((s, it) => s + it.w, 0) + ow;
    // each wheel is a strip of digits seen through its cell, a clip: the digit leaving slides out at one edge as the
    // next one slides in at the other (up while the count grows, down while it falls), one full cell pitch apart and
    // both at full strength, so a cell shows one digit, or the parts of two that a turning wheel shows, never two on
    // top of each other. The cell is the digits' ink (UP above the baseline, DN below: the display face's 0.735 and
    // 0.015 em) with ROOM to spare on each side, so at rest it cuts nothing; it is as wide as the wider of its digits
    // (their ink stays inside their advance), so a wide digit passing a narrow cell keeps its sides. The film driver
    // keeps the clip for the words it holds back under a finish (03_film.js textQueue)
    const UP = 0.735 * sz, DN = 0.015 * sz, ROOM = 0.08 * sz, EPS = 0.005 * sz, WT = UP + ROOM, WB = DN + ROOM, H = WT + WB;
    let x = CX - tot / 2;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = COL.fg;
    for (const it of items) {
      const xc = x + it.w / 2; x += it.w;
      const sc = lp(0.55, 1, it.a), ay = base - cap * 0.5;   // condensing digits shrink toward their own centre
      const put = (ch, dy, aa) => { if (aa * alpha <= 0.003) return; c.save(); c.translate(xc, ay); c.scale(sc, sc); c.translate(-xc, -ay); ga(alpha * aa); c.fillText(ch, xc, base + dy); c.restore(); };
      if (it.comma) { put(',', 0, it.a); continue; }
      const { d, f, rate } = it, z = it.lead ? 0 : 1;   // a leading zero is never shown: its space opens, then the 1 rolls in
      const ds = (rate > 1.2 ? [[d, 0, z * it.a * lp(0.85, 0.55, cl((rate - 1.2) / 3))]]   // a fast wheel: a flicker of digits, a little dimmer
        : f > 0.001 ? [[d, -f * H, z * it.a], [(d + 1) % 10, (1 - f) * H, it.a]] : [[d, -f * H, z * it.a]])
        .filter(q => q[2] * alpha > 0.003 && q[1] > -WT - DN - EPS && q[1] < WB + UP + EPS);   // a digit wholly outside its cell is not drawn
      if (!ds.length) continue;
      c.save(); c.translate(xc, ay); c.scale(sc, sc); c.translate(-xc, -ay);   // the cell shrinks with its digits
      // the clip goes on only while a digit is further off its line than the cell's ROOM, so that it can be cut: a clip
      // moves the edge pixels of type this big by a level (seen at 400 px), so a digit at rest and a fast wheel's flicker
      // stay exactly the unclipped type, and every hold keeps its pixels
      if (ds.some(q => Math.abs(q[1]) > ROOM - EPS)) {
        const hw = Math.max(...ds.map(q => mw(String(q[0])))) / 2 + 0.02 * sz;
        c.beginPath(); c.rect(xc - hw, base - WT, 2 * hw, H); c.clip();
      }
      for (const [n, dy, aa] of ds) { ga(alpha * aa); c.fillText(String(n), xc, base + dy); }
      c.restore();
    }
    c.restore();
    return { right: x, base, sz, r, gap, oe };
  }
  function draw(u) {
    const ru = rest(u), a = pr(u, 0, 0.6);
    // the stage light: a soft neutral pool behind the number; it takes the accent's colour as the orb arrives
    const g0 = odo(u, 0);                                    // layout only (alpha 0 draws nothing)
    const oe = g0.oe, pool = a * pr(u, 0.4, 1.4);
    lightPool(CX, MID + 10, lp(520, 470, oe), mix(NEU('#C9D2CB'), ACC, oe), pool * lp(0.22, 0.34, oe), 0.55);
    odo(u, a);
    // the accent: one lit orb, the full stop after the second number
    if (oe > 0.003) {
      const ox = g0.right + g0.gap + g0.r, oy = g0.base - g0.r, rr = g0.r * lp(0.2, 1, oe);
      lightPool(ox, oy, rr * 7, ACC, oe * 0.7);
      orb(ox, oy, rr, ACC, oe, { halo: 2.8 });
      if (o.accent === 'attack' && oe >= 1) { const ph = (ru * 0.8) % 1; ringAt(ox, oy, rr + 26 * eo3(ph), ACC, (1 - ph) * 0.7, 1.6); }
    }
    // the line beneath rewrites itself: the first carries on upward, the second rises in its place
    mtext(o.fromLabel, CX, MID + 0.36 * SZ0 + 92, { size: 34, weight: 500, fam: DISP, color: COL.soft, align: 'center', t0: LAB1, t1: W0, st: 0.06 }, u);
    mtext(o.toLabel, CX, MID + 0.36 * SZ1 + 92, { size: 34, weight: 500, fam: DISP, color: COL.soft, align: 'center', t0: LAB2, st: 0.06 }, u);
    title(o.kicker, '', u, 0.5);
    if (o.headline) title('', o.headline, u, HED);
  }
  return libScene({ id: o.id, L, marks: HOLDS, look: o.look, draw }, o, 0.8);
});
