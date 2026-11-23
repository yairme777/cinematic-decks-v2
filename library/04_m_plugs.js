/* ===== LIB.plugs: "the plugs" (problem) =====
   Source: soc-platform-deck.html, S_PLUGS ("11 · Action upkeep").
   Close and physical. One tool's API is a socket; four tools are plugged into it to take action. Actions flow. The
   camera creeps in (tension). The API version ticks over, the pins flicker (the wind-up), and on one frame every plug
   springs out: sparks frozen in the air, then silence. A "Block IP" action fires down one cable and dies at the
   dangling plug.
   Proves: one API change breaks every connector that acts through it. Tempo: a slow creep in, one sharp snap, a still
   hold on the failed action. Holds: 1 (at L). Entry: 1.2 s.
   opts: tools (4 tool names, one per plug; the action fires down the first), device (the socket's tool), deviceIcon,
         apiOld, apiNew (the version label before and after), action (the action's chip), failed (the failure chip),
         kicker, headline
   Usage: LIB.plugs({ tools: ['SOAR', 'SIEM', 'EDR / XDR', 'ITSM'], headline: 'One API changes. Every connector breaks.' }) */
libModule('plugs', {
  name: 'The plugs', category: 'problem', proves: 'Action upkeep: one API change and every integration that acts through it breaks',
  best: 'Integration maintenance, SOAR playbooks and connectors, response automation fragility, API versioning',
  opts: { tools: 'four tool names, one per plug (the action fires down the first)', device: 'the tool whose API is the socket',
          deviceIcon: 'its icon key', apiOld: 'version label before', apiNew: 'version label after', action: 'the action chip',
          failed: 'the failure chip', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'plugs', tools: ['SOAR', 'SIEM', 'EDR / XDR', 'ITSM'], device: 'Firewall', deviceIcon: 'firewall',
    apiOld: 'API v3', apiNew: 'API v4', action: 'Block IP 185.220.x.x', failed: 'Action failed',
    kicker: 'Action upkeep', headline: 'One API changes. Every connector breaks.' }, opts);
  const NAMES = Array.from({ length: 4 }, (_, i) => (o.tools && o.tools[i] !== undefined ? o.tools[i] : 'Tool ' + (i + 1)));
  const SX = 1120, SYS = [300, 410, 520, 630];
  const SNAP = 4.3, FIRE = 5.6, DIE = 6.5, L = 9.8;
  const cable = (k, pop) => {                                // a cable from off-screen left to the plug; pop pulls the plug out
    const y = SYS[k], px = SX - 96 - pop * (120 + 30 * k), py = y + pop * (40 * (k - 1.5));
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, x = lp(-80, px, t), yy = lp(150 + 200 * k, py, eio3(t)) + 26 * Math.sin(Math.PI * t) * (k - 1.5); pts.push([x, yy]); }
    return { pts, px, py, rot: pop * (k - 1.5) * 0.18 };
  };
  const at = (pts, f) => { const fj = cl(f) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(fj)), r = fj - j; return [lp(pts[j][0], pts[j + 1][0], r), lp(pts[j][1], pts[j + 1][1], r)]; };   // interpolated, never floored to a point
  const popAt = u => (u < SNAP ? 0 : 1 + 0.12 * Math.exp(-6 * (u - SNAP)) * Math.cos(18 * (u - SNAP)));   // a damped overshoot
  function socket(u) {
    const flick = u > SNAP - 0.7 && u < SNAP ? 1 : 0;
    glass(SX - 32, 214, 158, 500, 18, { shadow: 30, stroke: rgba(NEU('#C9D0CB'), 0.55) });
    const ver = u < SNAP - 0.6 ? o.apiOld : decode(o.apiNew, u, SNAP - 0.6, 0.4, 3);
    iconTile(o.deviceIcon, SX + 7, 252, 26, COL.fg, 1); line(o.device, SX + 30, 258, { size: 17, weight: 600, fam: DISP, color: COL.fg }); line(ver, SX - 4, 290, mono(13, u > SNAP - 0.6 ? COL.fg : COL.grey, 1));
    SYS.forEach((y, k) => {
      ga(1); c.fillStyle = NEU('#0C120D'); rrect(SX - 4, y - 26, 70, 52, 8); c.fill(); ga(1); c.strokeStyle = rgba(NEU('#C9D0CB'), 0.45); c.lineWidth = 1.2; rrect(SX - 4, y - 26, 70, 52, 8); c.stroke();
      // the pins: three slots that change shape when the API changes
      for (let i = 0; i < 3; i++) {
        const jitter = flick ? (hs(i + k * 3, Math.floor(u * 24)) - 0.5) * 6 : 0, newShape = u >= SNAP;
        ga(1); c.fillStyle = flick ? mix(COL.grey, '#FDFFFF', hs(k, Math.floor(u * 30))) : COL.grey;
        if (newShape) c.fillRect(SX + 12 + i * 16, y - 12 + (i % 2) * 10, 8, 4); else c.fillRect(SX + 14 + i * 16 + jitter * 0.2, y - 10 + jitter, 4, 20);
      }
    });
  }
  function plugs(u) {
    const pop = popAt(u);
    for (let k = 0; k < 4; k++) {
      const C = cable(k, pop);
      glowLine(C.pts, NEU('#8B928D'), 9, 1, 1.0); glowLine(C.pts, NEU('#39403B'), 6, 1, 1.0); glowLine(C.pts, NEU('#ABB2AD'), 1.2, 0.5, 1.0);
      { const q = C.pts[29]; tchip(NAMES[k], q[0] - 80, q[1] + 36, { size: 12, color: COL.fg, ls: 2 }); }   // each tool's name rides just under its own cable
      // actions flowing down the cable while connected
      if (u < SNAP) for (let m = 0; m < 3; m++) { const f = ((u * 0.55 + m / 3 + k * 0.13) % 1), p = at(C.pts, f); dot(p[0], p[1], 3, '#FDFFFF', 0.85, 2.2); }
      c.save(); c.translate(C.px, C.py); c.rotate(C.rot);
      { const g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, NEU('#69706B')); g.addColorStop(1, NEU('#343A35')); ga(1); c.fillStyle = g; rrect(-18, -22, 96, 44, 8); c.fill(); ga(1); c.strokeStyle = rgba(NEU('#DDE4DF'), 0.7); c.lineWidth = 1.3; rrect(-18, -22, 96, 44, 8); c.stroke(); }
      ga(1); c.fillStyle = COL.grey; for (let i = 0; i < 3; i++) c.fillRect(78, -12 + i * 10, 14, 3);        // the prongs: still the old shape
      c.restore();
    }
    // sparks at each socket on the snap, slowed almost to a stop
    if (u >= SNAP) for (let k = 0; k < 4; k++) for (let i = 0; i < 14; i++) {
      const t = u - SNAP, sl = 1 - Math.exp(-5 * t), a = Math.atan2(hs(i, k + 3) - 0.5, -0.4 - hs(k, i)), sp_ = 60 + 140 * hs(i, k);
      const x = SX - 8 + Math.cos(a) * sp_ * sl * 0.9, y = SYS[k] + Math.sin(a) * sp_ * sl + 30 * t * t;
      dot(x, y, 1.6 + hs(i, k * 5), mix('#FDFFFF', COL.orange, hs(i, 9)), 1 - pr(t, 1.6, 3.0), 2);
    }
    // the action that never lands: down the first cable, dies at the dangling plug
    if (u >= FIRE) {
      const C = cable(0, pop), f = eio2(pr(u, FIRE, DIE)), p = at(C.pts, f);
      if (u < DIE) { dot(p[0], p[1], 5, '#FDFFFF', 1, 3); chip(o.action, p[0] + 12, p[1] - 14, { size: 10, color: COL.fg, stroke: COL.soft, ls: 1.2 }); }
      else { const ea = pr(u, DIE, DIE + 0.2), tip = [C.px + 92 * Math.cos(C.rot), C.py + 92 * Math.sin(C.rot)]; cross(tip[0] + 10, tip[1], 8, ea, 2.6); chip(o.failed, tip[0] + 30, tip[1] + 5, { size: 11, color: COL.fg, stroke: COL.red, alpha: ea, ls: 1.5 }); }
    }
  }
  function cam(u) {                                          // a slow creep in, a snap back on the pop
    const creep = lp(1, 1.16, eio2(pr(u, 1.0, SNAP))), back = u < SNAP ? 0 : xo(pr(u, SNAP, SNAP + 0.3));
    return { s: lp(creep, 0.96, back), ox: SX + 40, oy: 465 };
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const k = cam(u);
      xf({ s: k.s, ox: k.ox, oy: k.oy }, () => { socket(u); plugs(u); });
      title(o.kicker, o.headline, u, 7.0);
    },
  };
  return libScene(raw, o, 1.2);
});
