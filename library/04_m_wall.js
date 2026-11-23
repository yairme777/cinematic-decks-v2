/* ===== LIB.wall: "the wraparound wall" (problem) =====
   Source: soc-platform-deck.html, S_WALL ("01 · Disconnected investigation").
   We are the analyst, inside a curved wall of nine consoles (3D, each projected exactly). It opens on a macro of the EDR alert
   and pulls back to its console. One fragment of the attack glows on each console. Whip pans (with motion blur) swing wider
   and faster from console to console in a pendulum, the analyst's head turning under pressure; each fragment is lifted into a
   tray of notes at the bottom, joined by broken dashes: pieces that don't connect. Then a long, silent pull-back reveals the
   whole wall and one small person in the middle, and the headline lands.
   Proves: investigation across separate consoles is manual and disconnected. Tempo: accelerating whips (dwell 1.5 s down to
   0.44 s), then the slowest move, the pull-back (4.5 s), then a still hold.
   Holds: 1 (the wide shot, at L). Entry: 1.2 s, a 'push' by default (the source pushed into the previous scene's dot).
   opts: consoles ([nine { name, frag: the fragment line, chip: its note in the tray }]; the fifth, centre, is the opening
         alert), kicker, headline, notes (the tray label)
   Exports: tray(u, y), SLOT(i), ORDER, TOOLS, PICK, TRAY_Y (the notes tray, for a neighbour that carries it on).
   Usage: LIB.wall({ headline: 'One attack. Nine consoles.' }) */
libModule('wall', {
  name: 'The wraparound wall', category: 'problem', proves: 'One attack, nine consoles: investigation is manual and disconnected',
  best: 'Swivel-chair investigation, tool sprawl in the SOC, the case for one console and stitched data',
  opts: { consoles: '[9 { name, frag, chip }] the fifth opens the scene', kicker: 'small line over the headline',
          headline: '7 words or fewer', notes: 'the tray label' },
}, (opts) => {
  const o = Object.assign({ id: 'wall', entry: 'push', kicker: 'Disconnected investigation', headline: 'One attack. Nine consoles.', notes: 'The analyst’s notes',
    consoles: [
      { name: 'Exposure', frag: 'RDP 3389 open to the internet', chip: 'Exposure · RDP' },
      { name: 'UEBA', frag: 'a.user  login 03:12  anomaly', chip: 'UEBA · 03:12' },
      { name: 'Identity · ITDR', frag: 'MFA push ×14  a.user', chip: 'Identity · a.user' },
      { name: 'SIEM', frag: 'event 4625 ×37  user auser', chip: 'SIEM · auser' },
      { name: 'EDR', frag: 'powershell -enc …  WS-0142', chip: 'EDR · WS-0142' },
      { name: 'NDR', frag: 'beacon every 60 s → 185.220.x.x', chip: 'NDR · beacon' },
      { name: 'Threat intel', frag: '185.220.x.x  known C2', chip: 'Intel · C2' },
      { name: 'Vulnerability', frag: 'WS-0142  critical, unpatched', chip: 'Vuln · WS-0142' },
      { name: 'Cloud posture · CNAPP', frag: 'prod-data bucket is public', chip: 'Cloud · bucket' }] }, opts);
  if (o.consoles.length !== 9) throw new Error('LIB.wall: consoles needs exactly nine entries');
  const R0 = 10, STEP = 27 * Math.PI / 180, F = 1500;
  const TOOLS = o.consoles;
  const ORDER = [4, 3, 5, 2, 6, 1, 7, 0, 8];                 // the pendulum: each whip swings wider than the last
  const ang = k => (k - 4) * STEP;
  const FRAG_Y = 50 + 3 * 29;                                // the fragment's row, in panel px
  // panel px (420 x 270, 100 px = 1 world unit) -> world
  const W = (k, lx, ly) => { const t = ang(k), u = (lx - 210) / 100, v = (ly - 135) / 100; return [R0 * Math.sin(t) + u * Math.cos(t), v, R0 * Math.cos(t) - u * Math.sin(t)]; };
  // the schedule: macro on the EDR alert, then dwell / whip / dwell ... then the wide pull-back
  const MAC0 = 1.2, MAC1 = 3.2, DW = [0.75, 1.5, 1.25, 1.0, 0.85, 0.7, 0.58, 0.5, 0.44], WP = [0.55, 0.5, 0.46, 0.42, 0.4, 0.37, 0.34, 0.32];
  const SEG = []; {
    let t = MAC1;
    ORDER.forEach((k, i) => {
      if (i > 0) { SEG.push({ type: 'whip', a: ORDER[i - 1], b: k, t0: t, t1: t + WP[i - 1] }); t += WP[i - 1]; }
      SEG.push({ type: 'dwell', k, t0: t, t1: t + DW[i], pick: t + DW[i] * (i === 0 ? 0.25 : 0.5) }); t += DW[i];
    });
    SEG.push({ type: 'wide', t0: t + 0.15, t1: t + 4.65 });
  }
  const WIDE = SEG[SEG.length - 1], PICK = {}; SEG.forEach(s => { if (s.type === 'dwell') PICK[s.k] = s.pick; });
  const L = WIDE.t1 + 2.0;                                   // the hold: the wide shot with the title
  // the camera, as {phi (yaw), d (dolly along phi), lat (sideways), h (height), pitch, f}
  function camAt(u) {
    if (u < MAC1) {                                          // from the macro on the EDR alert badge, pull back to the console
      const e = eio3(pr(u, MAC0 + 0.15, MAC1)), b = W(4, 26, FRAG_Y - 3);
      return { phi: 0, d: lp(8.4, 3.0, e), lat: lp(b[0], 0, e), h: lp(b[1], 0, e), pitch: 0, f: F };
    }
    for (const s of SEG) {
      if (u > s.t1 && s !== WIDE) continue;
      if (s.type === 'dwell') return { phi: ang(s.k), d: 3.0 + 0.5 * eo3(pr(u, s.t0, s.t1)), lat: 0, h: 0, pitch: 0, f: F };
      if (s.type === 'whip') {
        const e = eio3(pr(u, s.t0, s.t1)), dEnd = 3.5;
        return { phi: lp(ang(s.a), ang(s.b), e), d: lp(dEnd, 3.0, e) - 1.2 * Math.sin(Math.PI * e), lat: 0, h: 0, pitch: 0, f: F, roll: 0.02 * Math.sin(Math.PI * e) * Math.sign(ang(s.b) - ang(s.a)) };
      }
      if (s.type === 'wide') {
        const e = eio3(pr(u, s.t0, s.t1)), last = ang(ORDER[ORDER.length - 1]);
        return { phi: lp(last, 0, e), d: lp(3.5, -10.5, e), lat: 0, h: lp(0, -3.4, e), pitch: lp(0, 0.2, e), f: lp(F, 1150, e) };
      }
    }
    return { phi: 0, d: -10.5, lat: 0, h: -3.4, pitch: 0.2, f: 1150 };
  }
  function mk(k) {
    const s = Math.sin(k.phi), co = Math.cos(k.phi);
    return cam3([k.d * s + k.lat * co, k.h, k.d * co - k.lat * s], k.phi, k.pitch, k.f, 800, 450, k.roll || 0);
  }
  // pseudo log lines, the same every frame
  const LOG = k => Array.from({ length: 7 }, (_, r) => `09:${10 + Math.floor(hs(k, r) * 40)}:${String(Math.floor(hs(r, k) * 60)).padStart(2, '0')}  ${['evt', 'proc', 'auth', 'flow', 'dns', 'file', 'reg'][Math.floor(hs(k * 3, r) * 7)]} ${Math.floor(1000 + hs(r * 7, k) * 8999)}`);
  function panel(k, cm, a, glow, visited, T) {
    const P = (lx, ly) => cm.P(W(k, lx, ly)), corners = [P(0, 0), P(420, 0), P(420, 270), P(0, 270)];
    if (corners.some(p => !p)) return;
    if (HAZE > 0) { const m = P(210, 135), r = Math.hypot(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]) * 0.85, g = c.createRadialGradient(m[0], m[1], r * 0.2, m[0], m[1], r);
      g.addColorStop(0, rgba(NEU('#E6EAE7'), 0.07)); g.addColorStop(1, rgba(NEU('#E6EAE7'), 0)); ga(HAZE); c.fillStyle = g; c.beginPath(); c.arc(m[0], m[1], r, 0, TAU); c.fill(); }
    const hue = toolHue(TOOLS[k].name), key = toolKey(TOOLS[k].name);
    // the console: a rounded panel (a rounded-rectangle outline in panel px, projected), its contents clipped to it
    const outline = []; { const r = 18, cs = [[420 - r, r, -Math.PI / 2], [420 - r, 270 - r, 0], [r, 270 - r, Math.PI / 2], [r, r, Math.PI]];
      for (const [cx, cy, a0] of cs) for (let j = 0; j <= 6; j++) { const t = a0 + (Math.PI / 2) * j / 6; outline.push(P(cx + r * Math.cos(t), cy + r * Math.sin(t))); } }
    if (outline.some(p => !p)) return;
    glassPoly(outline, { alpha: a, top: NEU('#232B25'), bot: NEU('#0D1410'), stroke: rgba(NEU('#C6CEC8'), 0.55), lw: 1.3 });
    c.save(); poly(outline); c.clip();
    // text is set with a local affine anchored at its own start (short runs only); every rectangle is projected exactly
    const at = (lx, ly, fn) => { const o = P(lx, ly), ou = P(lx + 1, ly), ov = P(lx, ly + 1); if (!o || !ou || !ov) return; c.save(); planeXf(o, ou, ov); fn(); c.restore(); };
    const rect = (x0, y0, x1, y1, col, al) => { const q = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]; ga(al); c.fillStyle = col; if (poly(q)) c.fill(); };
    const txt = (s, lx, ly, size, weight, col, al, ls = 0) => at(lx, ly, () => { font(size, weight, MONO, ls); ga(al); c.fillStyle = col; c.textBaseline = 'alphabetic'; c.fillText(s, 0, 0); c.letterSpacing = '0px'; });
    const vh = VENDOR[k];
    rect(0, 0, 420, 34, mix(vh, NEU('#0C130E'), 0.40), a); rect(0, 0, 420, 15, 'rgba(255,255,255,0.07)', a); rect(0, 33, 420, 35, mix(vh, '#FFFFFF', 0.25), a * 0.9);
    at(24, 17, () => { ga(a * 0.2); c.fillStyle = '#FFFFFF'; rrect(-11, -11, 22, 22, 6); c.fill(); icon(key, 0, 0, 15, '#FFFFFF', { alpha: a }); });
    txt(TOOLS[k].name, 44, 22, 12, 650, '#FFFFFF', a, 0.5);
    for (let i = 0; i < 3; i++) at(386 + 10 * i, 15, () => { ga(a * (i === 2 ? 1 : 0.55)); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); });
    const lines = LOG(k);
    for (let r = 0; r < 7; r++) {
      const y = 50 + r * 29;
      if (r === 3) {
        const g = Math.max(glow, visited * 0.45);
        rect(10, y - 16, 410, y + 10, COL.orange, a * (0.10 + 0.26 * g));
        rect(10, y - 16, 14, y + 10, mix(COL.grey, COL.orange, g), a);
        txt(TOOLS[k].frag, 40, y + 2, 12, 650, mix(COL.soft, '#FFFFFF', g), a, 0.3);
        if (k === 4) at(26, y - 3, () => { ga(a); c.fillStyle = COL.orange; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); });
      } else {
        rect(22, y - 8, 52 + 200 * hs(k, r + 9), y - 4, NEU('#545B56'), a * 0.85);
        txt(lines[r], 290, y, 9, 500, COL.soft, a * 0.95, 0.4);
      }
    }
    { const pts = []; for (let i = 0; i <= 40; i++) pts.push(P(14 + i * 9.8, 244 - 10 * hs(k * 11, i) - 6 * Math.sin(i * 0.4 + k)));   // a sparkline
      if (!pts.some(p => !p)) {
        const b0 = P(14, 258), b1 = P(406, 258);
        if (b0 && b1) { ga(a * 0.20); c.fillStyle = vh; c.beginPath(); c.moveTo(b0[0], b0[1]); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(b1[0], b1[1]); c.closePath(); c.fill(); }
        ga(a); c.strokeStyle = mix(vh, '#FFFFFF', 0.15); c.lineWidth = 1.8; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } }
    c.restore();
  }
  function figure(cm, a) {                                   // the analyst, small, in the middle of the wall
    if (a <= 0.003) return;
    const g = cm.P([0, 1.7, 0]); if (!g) return;
    const pool = cm.P([1.6, 1.7, 0]), rr = pool ? Math.abs(pool[0] - g[0]) : 40;
    const s1 = cm.P([1, 1.7, 0]), s = s1 ? Math.abs(s1[0] - g[0]) : 50;
    analystFigure(g[0], g[1], s, a, {});
  }
  function floorArc(cm, a) {
    if (a <= 0.003) return;
    ga(a); c.strokeStyle = COL.line; c.lineWidth = 1.2; c.beginPath(); let st = false;
    for (let t = -118; t <= 118; t += 3) { const r = t * Math.PI / 180, p = cm.P([R0 * Math.sin(r), 1.6, R0 * Math.cos(r)]); if (!p) { st = false; continue; } st ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); st = true; }
    c.stroke();
  }
  let HAZE = 0;
  function scene(u, cmK, dimOthers, wideA) {
    const cm = mk(cmK), items = []; HAZE = wideA;
    for (let k = 0; k < 9; k++) { const p = cm.P(W(k, 210, 135)); if (!p) continue; if (p[0] < -1400 || p[0] > 3000) continue; items.push({ k, z: p[2] }); }
    if (wideA > 0) items.push({ fig: true, z: 10.5 });
    items.sort((a, b) => b.z - a.z);
    floorArc(cm, wideA * 0.9);
    if (wideA > 0) for (const it of items) { if (it.fig) continue; const f = cm.P([R0 * 0.93 * Math.sin(ang(it.k)), 1.62, R0 * 0.93 * Math.cos(ang(it.k))]); if (!f) continue;
      const hue = toolHue(TOOLS[it.k].name), g = c.createRadialGradient(f[0], f[1], 0, f[0], f[1], 170); g.addColorStop(0, rgba(VENDOR[it.k], 0.16)); g.addColorStop(1, rgba(VENDOR[it.k], 0));
      ga(wideA); c.fillStyle = g; c.beginPath(); c.ellipse(f[0], f[1], 170, 34, 0, 0, TAU); c.fill(); }
    const cur = SEG.find(s => s.type === 'dwell' && u >= s.t0 && u <= s.t1);
    for (const it of items) {
      if (it.fig) { figure(cm, wideA); continue; }
      const k = it.k, isCur = (cur && cur.k === k) || (u < MAC1 && k === 4);
      const glow = isCur ? (u < PICK[k] + 0.2 ? pr(u, (cur ? cur.t0 : MAC0), (cur ? cur.t0 : MAC0) + 0.25) : 1) : wideA;
      const visited = u > PICK[k] ? 1 : 0;
      panel(k, cm, isCur ? 1 : lp(dimOthers, 0.9, wideA), glow, visited, u);
    }
  }
  // the tray: the analyst's pieces, collected, not connected
  const SLOT = i => 118 + i * 154;
  const TRAY_Y = 764;
  function tray(u, ty = TRAY_Y) {
    const ta = eo3(pr(u, 2.9, 3.4)); if (ta <= 0) return;
    const y = ty + (1 - ta) * 80;
    glass(96, y - 30, 1408, 54, 10, { alpha: ta, shadow: 24 });
    line(o.notes, 110, y - 40, Object.assign(mono(11, COL.grey, 2.5), { alpha: ta }));
    ORDER.forEach((k, i) => {
      const t = PICK[k]; if (u < t) { ga(ta * 0.5); c.strokeStyle = COL.dim; c.setLineDash([3, 4]); rrect(SLOT(i) - 2, y - 17, 140, 26, 6); c.stroke(); c.setLineDash([]); return; }
      const f = eo3(pr(u, t, t + 0.45));
      let x = SLOT(i), yy = y + 1;
      if (f < 1) { const src = chipSrc(k, t); x = lp(src[0], x, f); yy = lp(src[1], yy, f) - 60 * Math.sin(Math.PI * f); }
      const w = tchip(TOOLS[k].chip, x, yy + 4, { size: 10, color: COL.fg, hue: VENDOR[k], ls: 0.6, pad: 6, alpha: ta });
      dot(x + w - 3, yy - 9, 3.2, COL.orange, ta, 2.4);             // a piece of the attack, like a badge
    });
    // the pieces don't connect: a broken dash between every pair
    for (let i = 0; i < 8; i++) {
      if (u < PICK[ORDER[i + 1]] + 0.45) continue;
      const x0 = SLOT(i) + tchipW(TOOLS[ORDER[i]].chip, { size: 10, ls: 0.6, pad: 6 }) + 1, x1 = SLOT(i + 1) - 2, m = (x0 + x1) / 2;
      dashed([[x0 + 2, y], [m - 3, y]], COL.red, 1.4, ta, [2, 3]); dashed([[m + 3, y], [x1 - 2, y]], COL.red, 1.4, ta, [2, 3]);
    }
  }
  function chipSrc(k, t) { const cm = mk(camAt(t)), p = cm.P(W(k, 40, FRAG_Y)); return p ? [p[0], p[1]] : [800, 450]; }
  // whip motion blur: average several sub-frame cameras
  function wallFrame(u) {
    const k0 = camAt(u), wideA = u > WIDE.t0 ? eio3(pr(u, WIDE.t0 + 1.0, WIDE.t1)) : 0;
    const whip = SEG.find(s => s.type === 'whip' && u > s.t0 && u < s.t1);
    if (whip) {
      const n = 4, sh = 1 / 30;
      c.save(); c.globalCompositeOperation = 'lighter';
      const g0 = GA; GA = g0 / n;
      for (let i = 0; i < n; i++) scene(u, camAt(u - sh * i / n), 0.45, 0);
      GA = g0; c.restore();
    } else scene(u, k0, 0.45, wideA);
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      wallFrame(u);
      tray(u);
      title(o.kicker, o.headline, u, WIDE.t0 + 1.8, undefined);
    },
    tray, SLOT, ORDER, TOOLS, PICK, TRAY_Y,
  };
  return libScene(raw, o, MAC0);
});
