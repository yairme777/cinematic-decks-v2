/* ===== LIB.mirror: "the kaleidoscope" (problem) =====
   Source: soc-platform-deck.html, S_MIRROR ("06 · Data duplication").
   Close on the activity light of a data-centre firewall. The camera cranes up to a high view: one pipeline (conduit,
   collector, silo) to the first tool. Then the pipeline clones itself: a ghost copy swings round the firewall and lands as a
   second, identical pipeline, then a third. From above, the symmetry is the waste. The heartbeat of the data is steady, a
   packet down every arm at once; the counter jumps each time a copy lands, and every copy fills in the colour of a break.
   Proves: the same data is collected, stored and paid for once per tool. Tempo: a slow crane up, two clones a beat apart,
   then a still hold.
   Holds: 1 (the three pipelines and the ×3, at L). Entry: 1.0 s, a 'push' by default (the source pushed into the previous
   scene's dot, which became the firewall's light).
   opts: arms ([3] tool names: the original, then the two copies), firewall (the source's label), counter (the counter's
         label), costs (the line under it), kicker, headline
   Usage: LIB.mirror({ arms: ['SIEM', 'EDR / XDR', 'NDR'], headline: 'One source. Paid for three times.' }) */
libModule('mirror', {
  name: 'The kaleidoscope', category: 'problem', proves: 'Data duplication: one source, collected, stored and paid for once per tool',
  best: 'Data and storage cost, duplicate log pipelines, ingestion licensing, consolidating onto one data platform',
  opts: { arms: 'three tool names (the original, then two copies)', firewall: 'the source label', counter: 'the counter label',
          costs: 'the line under the counter', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'mirror', entry: 'push', arms: ['SIEM', 'EDR / XDR', 'NDR'], firewall: 'Data-centre firewall',
    counter: 'Copies of the same data', costs: 'collected · stored · paid for', kicker: 'Data duplication', headline: 'One source. Paid for three times.' }, opts);
  const BOX = { w: 3.0, d: 1.6, h: 0.8 }, LED = [0.0, -0.46, -BOX.d / 2 - 0.001];
  const A0 = -Math.PI / 6 - 0.35, ARMS = [0, 1, 2].map(i => ({ ang: A0 + i * TAU / 3, name: String(o.arms[i] === undefined ? '' : o.arms[i]) }));
  const LAND = [0, 5.4, 7.2], CLONE = [0, 4.4, 6.2], BEAT1 = 1.0, L = 10.6, ENTRY = 1.0;
  const R0 = 1.9, RC = 4.2, RS = 7.4;                        // conduit start, collector, silo
  const rest = u => restClock(u, [L], 0.8);                  // the heartbeat slows to rest into the hold
  const CLOSE = { t: LED, d: 1.25, p: 0.0, y: 0, f: 1400 }, HIGH = { t: [-2.6, 0, 2.3], d: 25, p: 1.08, y: 0.0, f: 1250 };
  function orbit(k) { const f = [Math.sin(k.y) * Math.cos(k.p), Math.sin(k.p), Math.cos(k.y) * Math.cos(k.p)]; return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.p, k.f); }
  function camAt(u) {
    const e = eio3(pr(u, 1.1, 3.6));
    const d = Math.exp(lp(Math.log(CLOSE.d), Math.log(HIGH.d), e));        // zoom moves in log space, so the pull feels even
    return orbit({ t: CLOSE.t.map((v, i) => lp(v, HIGH.t[i], e)), d, p: lp(CLOSE.p, HIGH.p, e), y: lp(0, 0.2, e) + 0.06 * eo2(pr(u, 3.6, L)), f: lp(CLOSE.f, HIGH.f, e) });
  }
  const polar = (a, r) => [r * Math.cos(a), 0, r * Math.sin(a)];
  // a box: top lit, front and side shaded, soft rims
  function box(cm, x, z, w, d, h, a, top, front, side) {
    const V = (dx, dy, dz) => cm.P([x + dx, dy, z + dz]);
    const t = [V(-w / 2, -h, -d / 2), V(w / 2, -h, -d / 2), V(w / 2, -h, d / 2), V(-w / 2, -h, d / 2)];
    const f = [V(-w / 2, 0, -d / 2), V(w / 2, 0, -d / 2), V(w / 2, -h, -d / 2), V(-w / 2, -h, -d / 2)];
    const sx = x > 0 ? -w / 2 : w / 2, s = [V(sx, 0, -d / 2), V(sx, 0, d / 2), V(sx, -h, d / 2), V(sx, -h, -d / 2)];
    for (const [q, col] of [[s, side], [f, front], [t, top]]) {
      if (!poly(q)) continue; const ys = q.map(p => p[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
      g.addColorStop(0, mix(col, '#FDFFFF', q === t ? 0.10 : 0.05)); g.addColorStop(1, mix(col, NEU('#0A0F0B'), 0.25));
      ga(a); c.fillStyle = g; c.fill(); ga(a * 0.9); c.strokeStyle = q === t ? rgba(NEU('#E1E9E3'), 0.42) : rgba(NEU('#B0B8B2'), 0.5); c.lineWidth = 1; c.stroke();
    }
  }
  function firewall(cm, u, ur) {
    box(cm, 0, 0, BOX.w, BOX.d, BOX.h, 1, NEU('#282F2A'), NEU('#181D19'), NEU('#1F2520'));
    // the front panel: ports, and the activity light
    for (let i = 0; i < 8; i++) {
      const x = -1.2 + i * 0.34, q = [cm.P([x, -0.32, -BOX.d / 2 - 0.002]), cm.P([x + 0.22, -0.32, -BOX.d / 2 - 0.002]), cm.P([x + 0.22, -0.14, -BOX.d / 2 - 0.002]), cm.P([x, -0.14, -BOX.d / 2 - 0.002])];
      ga(1); c.fillStyle = NEU('#0E130F'); if (poly(q)) { c.fill(); ga(0.8); c.strokeStyle = NEU('#9EA6A0'); c.lineWidth = 1; c.stroke(); }
    }
    const p = cm.P(LED), pr_ = cm.P([LED[0] + 0.05, LED[1], LED[2]]); if (!p || !pr_) return;
    const r = Math.max(2.5, Math.abs(pr_[0] - p[0])), beat = Math.max(0, 1 - ((ur - BEAT1) % 1 + 1) % 1 * 4);
    dot(p[0], p[1], r, COL.orange, 1, 2.6 + beat);
  }
  // an arm: conduit, collector, silo; at angle a; alpha a0
  function arm(cm, a, a0, fill, label, glow, copy = 0) {
    if (a0 <= 0.003) return;
    const P = (r, y = 0) => cm.P([r * Math.cos(a), y, r * Math.sin(a)]);
    const p0 = P(R0), p1 = P(RC - 0.5), p2 = P(RC + 0.5), p3 = P(RS - 1.0);
    if (p0 && p1) glowLine([p0, p1], COL.soft, 1.6, a0 * 0.7, 2.2);
    if (p2 && p3) glowLine([p2, p3], COL.soft, 1.6, a0 * 0.7, 2.2);
    const [cx, , cz] = polar(a, RC);
    box(cm, cx, cz, 1.0, 0.7, 0.55, a0, NEU('#262D28'), NEU('#171C18'), NEU('#1D231E'));
    // the silo: a stack of discs (the data, stored)
    const [sx, , sz] = polar(a, RS), H = 2.4, RR = 0.95;
    const ell = (y, rr = RR) => { const pts = []; for (let i = 0; i < 28; i++) { const t = i / 28 * TAU, q = cm.P([sx + rr * Math.cos(t), y, sz + rr * Math.sin(t)]); if (!q) return null; pts.push(q); } return pts; };
    const bot = ell(0), top = ell(-H); if (!bot || !top) return;
    // a glass cylinder: its silhouette is the hull of its two rims (right from any angle), shaded across its axis: dark at the
    // edges, a soft light down its body
    const Hl = hull(bot.concat(top)), cb = cm.P([sx, 0, sz]), ct = cm.P([sx, -H, sz]);
    if (cb && ct) { const ax = [ct[0] - cb[0], ct[1] - cb[1]], al_ = Math.hypot(ax[0], ax[1]) || 1, n = [-ax[1] / al_, ax[0] / al_];
      const ds = Hl.map(p => (p[0] - cb[0]) * n[0] + (p[1] - cb[1]) * n[1]), d0 = Math.min(...ds), d1 = Math.max(...ds);
      const g = c.createLinearGradient(cb[0] + n[0] * d0, cb[1] + n[1] * d0, cb[0] + n[0] * d1, cb[1] + n[1] * d1);
      g.addColorStop(0, NEU('#121713')); g.addColorStop(0.3, NEU('#323934')); g.addColorStop(0.5, NEU('#3F4540')); g.addColorStop(1, NEU('#101511'));
      ga(a0 * 0.92); c.fillStyle = g; if (poly(Hl)) c.fill(); }
    // the data inside: the original in warm white; every copy after it, paid for again, in the colour of a break
    const n = Math.floor(fill * 14), dc = copy ? COL.red : COL.soft;
    for (let k = 0; k < n; k++) { const e = ell(-0.12 - k * 0.16, RR * 0.9); if (e && poly(e)) { ga(a0 * (0.06 + 0.22 * glow)); c.fillStyle = mix(dc, '#FDFFFF', glow * 0.5); c.fill(); ga(a0 * 0.55); c.strokeStyle = dc; c.lineWidth = 0.8; c.stroke(); } }
    if (poly(bot)) { ga(a0 * 0.8); c.strokeStyle = NEU('#9EA6A0'); c.lineWidth = 1; c.stroke(); }
    if (poly(top)) { ga(a0 * 0.9); c.strokeStyle = COL.soft; c.lineWidth = 1.2; c.stroke(); }
    if (poly(Hl)) { ga(a0 * 0.75); c.strokeStyle = NEU('#9EA6A0'); c.lineWidth = 1; c.stroke(); }
    onPlane(cm, [sx, -H - 0.001, sz], [1, 0, 0], [0, 0, -1], 0.0105, () => tchip(label, 0, 8, { size: 21, color: COL.fg, align: 'center', alpha: a0, ls: 0.4, pad: 9, hue: copy ? COL.red : undefined }));
  }
  // the heartbeat: a packet leaves on every beat and travels every arm at once (identical copies)
  function packets(cm, ur, angs) {
    for (let n = 0; n < 12; n++) {
      const tb = BEAT1 + n, f = pr(ur, tb, tb + 1.6); if (f <= 0 || f >= 1) continue;
      const r = lp(R0, RS - 1.0, eio2(f));
      for (const [a, a0] of angs) { const p = cm.P(polar(a, r)); if (p) dot(p[0], p[1], 3.2, '#FDFFFF', a0 * 0.9, 2.5); }
    }
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const cm = camAt(u), ur = rest(u);
      // the floor
      ga(0.5); c.strokeStyle = NEU('#727974'); c.lineWidth = 1;
      for (let r = 2; r <= 10; r += 2) { const pts = []; for (let i = 0; i <= 64; i++) { const q = cm.P(polar(i / 64 * TAU, r)); if (q) pts.push(q); } if (pts.length > 2) { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); } }
      const angs = [];
      ARMS.forEach((A, i) => {
        let a = A.ang, a0 = 1, glow = 0;
        if (i > 0) {
          if (u < CLONE[i]) return;
          const e = eio3(pr(u, CLONE[i], LAND[i]));          // the clone: a ghost of the previous arm swings round and lands
          a = lp(ARMS[i - 1].ang, A.ang, e); a0 = u < LAND[i] ? 0.35 : 1; glow = u >= LAND[i] ? 1 - pr(u, LAND[i], LAND[i] + 0.6) : 0;
        }
        const fill = cl((u - 1.6) / 9) * 0.9 + 0.08;
        arm(cm, a, a0, fill, A.name, glow, i);
        if (u >= (i ? LAND[i] : 0)) angs.push([a, 1]);
      });
      packets(cm, ur, angs);
      firewall(cm, u, ur);
      if (u > 2.6) onPlane(cm, [0, -BOX.h - 0.001, 0.05], [1, 0, 0], [0, 0, -1], 0.0105, () => {
        const fa = pr(u, 2.6, 3.1), wd = tw(o.firewall, { size: 21, weight: 600, fam: DISP, ls: -0.1 }) + 40;
        iconTile('firewall', -wd / 2 + 14, -7, 28, COL.fg, fa); line(o.firewall, -wd / 2 + 40, 0, { size: 21, weight: 600, fam: DISP, ls: -0.1, color: COL.fg, alpha: fa }); });
      // the counter: copies of the same data, collected, stored and paid for
      if (u > 3.6) {
        const k = u >= LAND[2] ? 3 : u >= LAND[1] ? 2 : 1, tk = [3.6, LAND[1], LAND[2]][k - 1], pop = 1 - xo(pr(u, tk, tk + 0.25));
        line(o.counter, 1504, 118, Object.assign(mono(11, COL.grey, 2.5), { align: 'right', alpha: pr(u, 3.6, 3.9) }));
        c.save(); c.translate(1504, 200); c.scale(1 + 0.25 * pop, 1 + 0.25 * pop); line('×' + k, 0, 0, { size: 96, weight: 200, fam: DISP, align: 'right', alpha: pr(u, 3.6, 3.9), color: k > 1 ? mix(COL.red, COL.fg, 0.35) : COL.fg }); c.restore();
        line(o.costs, 1504, 236, { size: 16, weight: 400, color: COL.soft, align: 'right', alpha: pr(u, 3.8, 4.2) });
      }
      title(o.kicker, o.headline, u, 7.9);
    },
  };
  return libScene(raw, o, ENTRY);
});
