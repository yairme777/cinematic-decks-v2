/* ===== LIB.board: "the split-flap board" (problem) =====
   Source: soc-platform-deck.html, S_BOARD ("03 · No common language").
   The analyst's notes fly in and become the first column of a departure board: one row per tool. Each row clatters through
   its letters and settles on the same user, host and time, in that tool's own format. Silence. Then the focus pulls off the
   board onto three thin join lines that try to match rows; each ends in a cross, and one verdict lands under the board.
   Proves: every tool names the same thing differently, so nothing joins. Tempo: a clatter, a silence, three slow tries,
   then a still hold.
   Holds: 1 (the settled board, the crosses and the verdict, at L). Entry: 1.4 s (the notes fly onto the rows).
   opts: cols ([4 column headers]), rows ([5 rows] of [tool, user, host, time]; the tool picks the row's icon), notes (the
         5 chips that fly in and become the tool column), joins ([3] [rowA, rowB, column] the analyst tries to match),
         verdict, kicker, headline. Column widths grow to fit longer values (keep values short: the board is 1 screen wide).
   Usage: LIB.board({ headline: 'One user. Five names.' }) */
libModule('board', {
  name: 'The split-flap board', category: 'problem', proves: 'No common language: every tool names the same user, host and time differently',
  best: 'Data normalisation, correlation across tools, why a common data model matters, swivel-chair joins',
  opts: { cols: 'four column headers', rows: '[5] [tool, user, host, time] the same entity in each tool\'s format',
          notes: 'five chips that fly in as the tool column', joins: '[3] [rowA, rowB, column] the failed matches',
          verdict: 'the line under the board', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'board', cols: ['Tool', 'User', 'Host', 'Time'],
    rows: [
      ['EDR', 'WS-0142\\auser', 'WS-0142.corp.local', '2027-11-03 09:14 +04'],
      ['SIEM', 'auser', 'ws-0142', '05:14:07Z'],
      ['Identity', 'a.user@corp.example', '—', '11/03/2027 9:14 AM'],
      ['NDR', '—', '10.20.4.17', '1825218847'],
      ['Cloud', 'arn:…:user/a.user', 'i-0f3a9c', '2027-11-03T05:14:07Z']],
    notes: ['EDR · WS-0142', 'SIEM · auser', 'Identity · a.user', 'NDR · beacon', 'Cloud · bucket'],
    joins: [[0, 1, 1], [0, 3, 2], [1, 2, 3]], verdict: '3 joins tried  ·  0 matches',
    kicker: 'No common language', headline: 'One user. Five names.' }, opts);
  const ROWS = o.rows.slice(0, 5).map(r => [0, 1, 2, 3].map(k => String(r[k] === undefined ? '' : r[k])));
  const W0 = [9, 20, 18, 21];
  const COLS = W0.map((w, k) => [String(o.cols[k] || ''), Math.max(w, ...ROWS.map(r => r[k].length))]);
  const CW = 17, CH = 34, GAPC = 2, ROWH = 50;
  const SLOTX = [0, 1, 3, 2, 8].map(s => 118 + s * 154);     // where each note sat in the notes tray
  const colX = []; { let x = 0; COLS.forEach(([, n]) => { colX.push(x); x += n * CW + GAPC * CW; }); }
  const BW = colX[3] + COLS[3][1] * CW, BH = 40 + ROWS.length * ROWH;
  const HAND = 1.4, FLIP0 = 1.5, L = 10.8;
  const JOIN = [5.4, 6.6, 7.8].map((t, k) => [t].concat(o.joins[k] || [0, 1, 1]));   // [t, rowA, rowB, column]
  const beta = 0.2, alpha = -0.04;
  const CAM = cam3([0, 0, 0], 0, 0, 1180), cam = () => CAM;
  const zoom = u => lp(1, 1.07, eio2(pr(u, 0, L))), SETTLED = 4.7;
  const blurAt = u => pr(u, 5.1, 5.5) * (1 - pr(u, 9.4, 9.9));          // the focus pulls to the joins, then back to the names for the hold
  let BC = null;                                             // the settled board, rendered once per canvas size (sharp and blurred)
  function cache() {
    const cv = c.canvas;
    if (BC && BC.w === cv.width && BC.h === cv.height) return BC;
    const mk = () => { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; return k; };
    const sharp = mk(), blur = mk(), main = c, q = cv.width / SW;
    const sc = sharp.getContext('2d'); sc.setTransform(q, 0, 0, q, 0, 0); c = sc; const g0 = GA; GA = 1;
    try { board(SETTLED + 1, CAM, 1); } finally { c = main; GA = g0; }
    const bc = blur.getContext('2d'); bc.filter = `blur(${(2.4 * q).toFixed(2)}px)`; bc.drawImage(sharp, 0, 0);
    BC = { w: cv.width, h: cv.height, sharp, blur }; return BC;
  }
  const Wp = (lx, ly) => { const x = (lx - BW / 2) / 100, y = (ly - BH / 2) / 100; return [x * Math.cos(beta), y * Math.cos(alpha), 12.6 + x * Math.sin(beta) + y * Math.sin(alpha)]; };
  const cellXY = (r, col, i) => [colX[col] + i * CW, 40 + r * ROWH];
  const settle = (r, col, i) => FLIP0 + 0.24 * r + 0.55 + 0.012 * (colX[col] / CW + i) + 0.18 * hs(r * 31 + col, i);
  const fstart = (r, col, i) => FLIP0 + 0.24 * r + 0.008 * (colX[col] / CW + i);
  function board(u, cm, a) {
    const P = (lx, ly) => cm.P(Wp(lx, ly));
    const at = (lx, ly, fn) => { const p = P(lx, ly), pu = P(lx + 1, ly), pv = P(lx, ly + 1); if (!p || !pu || !pv) return; c.save(); planeXf(p, pu, pv); fn(); c.restore(); };
    // the housing: a dark glass case behind the flaps
    { const ha = a * pr(u, 0.4, 1.0), q = [P(-74, -14), P(BW + 30, -14), P(BW + 30, BH + 22), P(-74, BH + 22)];
      glassPoly(q, { alpha: ha, top: NEU('#1B211C'), bot: NEU('#0E130F'), stroke: 'rgba(253,255,255,0.10)', lw: 1.2 }); }
    COLS.forEach(([h], col) => at(colX[col], 26, () => { font(12, 600, MONO, 3); ga(a * pr(u, 0.5, 1.0)); c.fillStyle = COL.grey; c.fillText(h, 0, 0); c.letterSpacing = '0px'; }));
    // each row's tool, as an icon in its own colour, left of the flaps
    ROWS.forEach((R_, r) => at(-38, 40 + r * ROWH + CH / 2, () => iconTile(toolKey(R_[0]) || 'query', 0, 0, 30, toolHue(R_[0]), a * pr(u, 1.0, 1.3))));
    for (let r = 0; r < ROWS.length; r++) for (let col = 0; col < 4; col++) {
      const n = COLS[col][1], s = ROWS[r][col].padEnd(n, ' ');
      for (let i = 0; i < n; i++) {
        const [x, y] = cellXY(r, col, i), q = [P(x, y), P(x + CW - 2, y), P(x + CW - 2, y + CH), P(x, y + CH)];
        const appear = col === 0 ? pr(u, 1.0, 1.3) : pr(u, 1.2 + 0.05 * r, 1.6 + 0.05 * r);
        if (appear <= 0) continue;
        const qm = [P(x, y + CH / 2), P(x + CW - 2, y + CH / 2)];
        ga(a * appear); c.fillStyle = NEU('#252B26'); if (poly([q[0], q[1], qm[1], qm[0]])) c.fill();     // the upper flap catches the light
        c.fillStyle = NEU('#191E1A'); if (poly([qm[0], qm[1], q[2], q[3]])) c.fill();
        const ts = settle(r, col, i), t0 = fstart(r, col, i);
        let ch = ' ', squash = 1;
        if (col === 0) ch = u > HAND ? s[i] : ' ';
        else if (u >= ts) ch = s[i];
        else if (u >= t0) { const ph = (u - t0) / 0.07; ch = GLY[Math.floor(hs(r * 97 + col * 13 + i, Math.floor(ph)) * GLY.length)]; squash = Math.abs(Math.cos(Math.PI * (ph - Math.floor(ph)))); }
        at(x + (CW - 2) / 2, y + CH / 2, () => {
          ga(a * appear); c.fillStyle = NEU('#0A0F0B'); c.fillRect(-(CW - 2) / 2, -0.6, CW - 2, 1.2);          // the flap's hinge
          if (ch !== ' ') { c.scale(1, Math.max(0.05, squash)); font(22, 600, CODE, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col === 0 ? COL.soft : COL.fg; c.fillText(ch, 0, 1); }
        });
      }
    }
  }
  // the end of a cell group (where a join line leaves from), on screen
  function anchor(cm, r, col, side) {
    const s = ROWS[r][col], n = s.length, [x0, y0] = cellXY(r, col, 0);
    return cm.P(Wp(side === 'r' ? x0 + n * CW + 4 : x0 - 6, y0 + CH / 2));
  }
  function joins(u, cm) {
    for (const [t, ra, rb, col] of JOIN) {
      if (u < t) continue;
      const A = anchor(cm, ra, col, 'r'), B = anchor(cm, rb, col, 'r'); if (!A || !B) continue;
      // the arc bows out into the gap after its column, so its cross never sits on a name
      const G = cm.P(Wp(colX[col] + COLS[col][1] * CW + CW * 0.95, 40 + (ra + rb) / 2 * ROWH + CH / 2));
      const bulge = Math.max(40, (G ? G[0] : 0) - (A[0] + B[0]) / 2), f = eo3(pr(u, t, t + 0.6)), pts = [];
      for (let i = 0; i <= 24; i++) { const s = i / 24 * f, x = lp(A[0], B[0], s) + bulge * Math.sin(Math.PI * s), y = lp(A[1], B[1], s); pts.push([x, y]); }
      glowLine(pts, COL.amber, 1.6, 1, 2.6);                  // the analyst's attempt to match, in the colour of manual work
      const mid = [lp(A[0], B[0], 0.5) + bulge, lp(A[1], B[1], 0.5)], xa = pr(u, t + 0.85, t + 1.0);    // a beat of hesitation, then the cross
      if (xa > 0) { plate(mid[0] - 13, mid[1] - 13, 26, 26, 0.95 * xa, 13); ringAt(mid[0], mid[1], 12, COL.red, xa * 0.8, 1.2); cross(mid[0], mid[1], 6 * (0.6 + 0.4 * xo(pr(u, t + 0.85, t + 1.05))), xa, 2.2); }
    }
    // one verdict under the board, once the last join has failed
    const va = pr(u, JOIN[2][0] + 1.1, JOIN[2][0] + 1.4), V = cm.P(Wp(BW / 2, BH + 70));
    if (va > 0 && V) { const w = chip(o.verdict, V[0], V[1], { size: 11, color: COL.fg, stroke: COL.red, align: 'center', alpha: va, ls: 2 }); cross(V[0] - w / 2 - 16, V[1] - 4, 5, va, 2); }
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const cm = cam(u), zm = zoom(u);
      xf({ s: zm }, () => {
        if (u < SETTLED) board(u, cm, 1);
        else { const B = cache(), f = blurAt(u); ga(1 - f); c.drawImage(B.sharp, 0, 0, SW, SH); if (f > 0) { ga(0.62 * f); c.drawImage(B.blur, 0, 0, SW, SH); } }
      });
      // the notes fly in from where the tray sat and become the first column of the board
      if (u < HAND + 0.2) ROWS.forEach((R_, r) => {
        const t = 0.15 + 0.08 * r, f = eio3(pr(u, t, t + 0.9)), dst = cm.P(Wp(colX[0], 40 + r * ROWH + CH / 2)); if (!dst) return;
        const x = lp(SLOTX[r], dst[0], f), y = lp(255, dst[1] + 4, f), sc = lp(1, 1.6, f);
        xf({ s: sc, ox: x, oy: y }, () => tchip(String(o.notes[r] || R_[0]), x, y, { size: 10, color: COL.fg, ls: 0.6, pad: 6, alpha: pr(u, 0.02, 0.3) * (1 - pr(u, HAND - 0.2, HAND + 0.2)) }));
      });
      xf({ s: zm }, () => joins(u, cm));
      title(o.kicker, o.headline, u, 4.5);
    },
  };
  return libScene(raw, o, HAND);
});
