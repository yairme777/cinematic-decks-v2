/* ===== LIB.layers: "the exploded view" (problem) =====
   Source: soc-platform-deck.html, S_LAYERS ("08 · Machine learning starved of connected data").
   Scattered event points (five rows of telemetry, one per tool) are pulled together into one picture: the attack, drawn in
   points, readable only when every tool's data sits in one place. Then the picture comes apart into five layers, one per
   tool, pulled apart in depth like an exploded engineering drawing, while the camera makes a slow orbit. Each layer gets its
   own model; each model scans its slice and stays far under the detection threshold. Slow and clinical.
   Proves: siloed data starves detection models; no single slice shows the attack. Tempo: gather, explode with an orbit,
   scan layer by layer, then a hold on the verdict.
   Holds: 1 (the readouts and the verdict, at L). Entry: 0.6 s.
   opts: names (5 layer / tool names), conf (5 model confidences, %), threshold (%), together (the chip on the whole picture),
         verdict (the chip under the readouts; default built from threshold), model (suffix after each name in the readouts),
         src ([[x, y], ...] screen points the picture gathers from; default five rows of surviving events, as in the
         retention scene), kicker, headline
   Exports: none.
   Usage: LIB.layers({ names: ['EDR', 'SIEM', 'NDR', 'Identity', 'Cloud'], conf: [18, 23, 9, 31, 14] }) */
libModule('layers', {
  name: 'The exploded view', category: 'problem', proves: 'ML starved of connected data: each model sees only its slice',
  best: 'AI/ML detection claims, data silos, correlation across tools, why a single data platform matters',
  opts: { names: 'five tools, one per layer', conf: 'five model confidences (%), all under the threshold', threshold: 'detection threshold (%)',
          together: 'chip on the whole picture', verdict: 'chip under the readouts', model: 'suffix after each tool in the readouts',
          src: '[[x, y]] screen points the picture gathers from', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'layers', names: ['EDR', 'SIEM', 'NDR', 'Identity', 'Cloud'], conf: [18, 23, 9, 31, 14], threshold: 70,
    together: 'All the data, in one place', verdict: null, model: ' model', src: null,
    kicker: 'ML starved of connected data', headline: 'Each model sees only its slice.' }, opts);
  const NAMES = Array.from({ length: 5 }, (_, k) => (o.names && o.names[k] !== undefined ? o.names[k] : 'Tool ' + (k + 1)));
  const CONF = Array.from({ length: 5 }, (_, k) => (o.conf && o.conf[k] !== undefined ? o.conf[k] : 20)), THR = o.threshold;
  const VERDICT = o.verdict || ('Threshold ' + THR + '%  ·  No model reaches it');
  const W = 6.4, H = 3.8;
  const MORPH = 1.4, EX0 = 3.2, EX1 = 6.6, SCAN = 6.8, PUSH = 9.0, L = 12.2;
  // where the points start: five rows of surviving events on a logarithmic time axis (the retention scene's last frame,
  // regenerated here so the module stands alone)
  function lay_src() {
    const RET = [30, 365, 7, 90, 365], X = t => 1350 - 330 * Math.log(1 + t / 2), CLUE = 270;
    const P = Math.max(0, 820 - X(CLUE)), out = [];
    RET.forEach((r, k) => { for (let j = 0; j < 150; j++) { const t = 2 * (Math.exp(hs(k * 151 + j, 3) * Math.log(1 + 420 / 2)) - 1); if (t > r) continue; const x = X(t) + P; if (x > 0 && x < 1600) out.push([x, 330 + k * 90]); } });
    return out;
  }
  const SRC = (o.src && o.src.length) ? o.src : lay_src();
  const path = s => [-2.7 + 5.4 * s, 0.95 * Math.sin(TAU * 0.85 * s + 0.4) - 0.2 * s];
  const PTS = []; {
    let n = 0;
    // each tool holds one stretch of the attack (its own step), never the whole shape
    for (let i = 0; i < 320; i++) { const s = hs(i, 1), p = path(s); PTS.push({ x: p[0] + (hs(i, 2) - 0.5) * 0.12, y: p[1] + (hs(i, 3) - 0.5) * 0.12, k: Math.min(4, Math.floor(s * 5)), sig: 1, n: n++ }); }
    [0.06, 0.3, 0.52, 0.74, 0.95].forEach((s, j) => { const p = path(s); for (let i = 0; i < 34; i++) { const a = hs(i, j + 7) * TAU, r = Math.sqrt(hs(j, i + 3)) * 0.24; PTS.push({ x: p[0] + r * Math.cos(a), y: p[1] + r * Math.sin(a), k: j, sig: 1, n: n++ }); } });
    for (let i = 0; i < 420; i++) PTS.push({ x: (hs(i, 11) - 0.5) * W * 0.94, y: (hs(i, 12) - 0.5) * H * 0.92, k: Math.floor(hs(i, 13) * 5), sig: 0, n: n++ });
  }
  const gap = u => 2.8 * eio3(pr(u, EX0, EX1));
  function camK(u) {
    const e = eio3(pr(u, EX0 - 0.2, EX1 + 0.6)), drift = eo2(pr(u, EX1 + 0.6, L));
    return { t: [0, 0.15 * e, 0], d: lp(12.5, 17.5, e), y: lp(0, 1.02, e) + 0.08 * drift, pit: lp(0, 0.2, e), f: lp(1150, 1300, e) };
  }
  function cm3(k) { const f = [Math.sin(k.y) * Math.cos(k.pit), Math.sin(k.pit), Math.cos(k.y) * Math.cos(k.pit)]; return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.pit, k.f); }
  const zOf = (k, u) => (k - 2) * gap(u);
  function scene(u, opt = {}) {
    const cm = cm3(camK(u)), stacked = 1 - pr(u, EX0, EX0 + 1.2);
    // back to front
    const order = [0, 1, 2, 3, 4].map(k => ({ k, z: (cm.P([0, 0, zOf(k, u)]) || [0, 0, 0])[2] })).sort((a, b) => b.z - a.z);
    for (const { k } of order) {
      const z = zOf(k, u), C = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]].map(([x, y]) => cm.P([x, y, z]));
      const la = (1 - stacked) * pr(u, EX0 + 0.3, EX0 + 1.0);
      if (la > 0 && poly(C)) { ga(la * 0.07); c.fillStyle = NEU('#E6ECE7'); c.fill(); ga(la * 0.75); c.strokeStyle = NEU('#8E9A91'); c.lineWidth = 1.2; c.stroke();
        if (C[0] && C[1]) { ga(la * 0.5); c.strokeStyle = NEU('#D0D7D2'); c.beginPath(); c.moveTo(C[0][0], C[0][1]); c.lineTo(C[1][0], C[1][1]); c.stroke(); } }   // a lit top edge
      // this layer's points
      ga(1); c.fillStyle = COL.cool;
      for (const p of PTS) {
        if (p.k !== k) continue;
        let q = cm.P([p.x, p.y, z]); if (!q) continue;
        if (u < MORPH + 0.6 && opt.src) { const s = opt.src[p.n % opt.src.length], f = eio3(pr(u, 0.1 + 0.4 * hs(p.n, 21), 0.8 + 0.4 * hs(p.n, 21) + 0.2)); q = [lp(s[0], q[0], f), lp(s[1], q[1], f)]; }
        ga(0.75 * (opt.src ? pr(u, 0, 0.25) : 1)); c.fillRect(q[0] - 1.6, q[1] - 1.6, 3.2, 3.2);
      }
      if (la > 0) {
        const na = pr(u, EX0 + 2.0, EX0 + 2.6); if (na > 0) onPlane(cm, [-W / 2 + 0.14, -H / 2 + 0.14, z], [1, 0, 0], [0, 1, 0], 0.02, () => tchip(NAMES[k], 0, 15, { size: 12, color: COL.fg, alpha: la * na, ls: 0.6, pad: 6 }));   // names wait until the layers stand apart; each lies on its layer
        // the model on this layer: a scan, then a confidence that settles far below the threshold
        const t0 = SCAN + 0.3 * k, sc = pr(u, t0, t0 + 0.7);
        if (sc > 0 && sc < 1) { const xs = lp(-W / 2, W / 2, sc), a1 = cm.P([xs, -H / 2, z]), a2 = cm.P([xs, H / 2, z]); if (a1 && a2) glowLine([a1, a2], COL.soft, 1.4, la * 0.9, 3); }
        if (u > t0) {                                       // the readouts, one per layer, in a row under the stack (easy to read)
          const v = CONF[k] * eo3(pr(u, t0 + 0.2, t0 + 1.0)), bx = 330 + 200 * k, by = 772, ba = pr(u, t0, t0 + 0.3);
          icon('model', bx + 7, by - 28, 14, COL.soft, { alpha: ba }); line(NAMES[k] + o.model, bx + 20, by - 24, Object.assign(mono(10, COL.grey, 2), { alpha: ba }));
          num(String(Math.round(v)) + '%', bx, by + 6, { size: 26, weight: 300, alpha: ba });
          ga(ba); c.fillStyle = NEU('#252C27'); rrect(bx, by + 18, 150, 5, 2.5); c.fill(); c.fillStyle = mix(COL.red, COL.soft, 0.25); rrect(bx, by + 18, Math.max(5, 150 * v / 100), 5, 2.5); c.fill();
          c.fillStyle = COL.fg; c.fillRect(bx + 150 * THR / 100 - 0.75, by + 12, 1.5, 16);                 // the threshold
        }
      }
    }
    // the whole picture, while stacked: the attack's shape, which no single layer holds
    const pa = stacked * pr(u, MORPH, MORPH + 0.6);
    if (pa > 0) { const pts = []; for (let i = 0; i <= 60; i++) { const p = path(i / 60), q = cm.P([p[0], p[1], 0]); if (q) pts.push(q); } glowLine(pts, COL.orange, 2, pa * 0.85, 3); }
    if (pa > 0) chip(o.together, 800, 230, { size: 11, color: COL.fg, stroke: COL.soft, align: 'center', alpha: pa * pr(u, MORPH + 0.4, MORPH + 0.8), ls: 1.5 });
    const ta = pr(u, SCAN + 1.6, SCAN + 2.0);
    if (ta > 0) chip(VERDICT, 800, 846, { size: 11, color: COL.fg, stroke: COL.red, align: 'center', alpha: ta, ls: 1.5 });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      scene(u, { src: SRC });
      title(o.kicker, o.headline, u, PUSH + 0.6);
    },
  };
  return libScene(raw, o, 0.6);
});
