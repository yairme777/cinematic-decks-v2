/* ===== LIB.open: "the command centre" (opener) =====
   Source: soc-platform-deck.html, S_OPEN (the cold open; the orbit idea from a SOC command-centre dashboard, in 3D).
   A cold open in two movements. 1) A morning in the SOC: its tools settle on three tilted, dotted orbits round a
   counter (they turn in alternating directions); each tool streams its alerts in and the count climbs. One alert from the
   EDR does not arrive: it turns red and stops halfway. World time slows to a crawl, everything else dims, the camera dives
   at it, and it is left alone in the middle of the frame. 2) The alert eases left and the chapter ring gathers round it:
   the agenda of the problem ("Four places it breaks"); then the ring turns the first chapter to the right, its spoke lit,
   and the panel lists that chapter's angles.
   Proves: one alert among thousands is where the story starts; it sets out the agenda. Tempo: a busy build, a sudden
   stop and slow-down (time dilation), a dive, then two calm holds on the ring.
   Holds: 2 (H1 10.4 the ring and the problem statement; L 13.6 chapter 1 lit with its angles). Entry: 0.9 s, after which
   the tools drop onto their orbits as the orbits draw in (the source flew them off the previous scene's map).
   opts: tools ([[iconKey, name, orbit 0|1|2]], up to ~30; the first is the alert's source, keep it an EDR on orbit 1),
         count (the day's alert count), countLine (default 'alerts today, across <n> tools'), kicker (top left),
         alert (the stopped alert's chip), problem ([3] kicker, headline, line under it, beside the ring),
         chapters ([4 { word: on the ring, name: the panel's headline, items: [its angles], icon }]), chapterOf (the panel
         kicker; '{k}' and '{n}' are replaced by the chapter number and count)
   The counts are illustrative (say so in the notes). Default tool names are generic tool categories (pass the audience's own in opts.tools).
   Usage: LIB.open({ count: 8200, chapters: [{ word: 'Investigation', name: 'Investigation and response', items: [...], icon: 'siem' }, ...] }) */
libModule('open', {
  name: 'The command centre', category: 'opener', proves: 'One alert among thousands is where the story starts; the agenda of the problem',
  best: 'Opening a SOC story: alert volume, tool sprawl, then the agenda (the chapters of the problem) on a ring',
  opts: { tools: '[[icon, name, orbit 0-2]] the tools on the orbits; the first is the EDR whose alert stops',
          count: 'alerts today (illustrative)', countLine: 'line under the count', kicker: 'the dashboard kicker, top left',
          alert: 'the stopped alert\'s chip', problem: '[3] kicker, headline, line beside the ring',
          chapters: '[4 { word, name, items, icon }] the ring\'s chapters', chapterOf: 'panel kicker with {k} and {n}' },
}, (opts) => {
  const o = Object.assign({ id: 'open',
    tools: [['edr', 'EDR', 1],
      ['siem', 'SIEM', 0], ['soar', 'SOAR', 0], ['identity', 'SSO and MFA', 0], ['itsm', 'ITSM', 0], ['cloud', 'Office suite', 0], ['email', 'Email gateway', 0], ['pam', 'PAM', 0],
      ['edr', 'MDR', 1], ['soar', 'EDR playbooks', 1], ['firewall', 'ZTNA', 1], ['ndr', 'DNS security', 1], ['casb', 'Web gateway', 1], ['waf', 'WAF', 1], ['edr', 'Legacy EDR', 1], ['dlp', 'DLP', 1], ['vuln', 'Vuln scanner', 1],
      ['exposure', 'Bug bounty', 2], ['exposure', 'Risk ratings', 2], ['vuln', 'Code scanning', 2], ['intel', 'Threat intel', 2], ['intel', 'Digital risk', 2], ['waf', 'CDN WAF', 2], ['itsm', 'Helpdesk', 2],
      ['datalake', 'DB monitoring', 2], ['vuln', 'FIM', 2], ['person', 'Awareness', 2], ['casb', 'CASB', 2], ['cloud', 'CNAPP', 2]],
    count: 11482, countLine: null, kicker: 'Security operations · Monday, 09:14', alert: 'Alert · EDR · 09:14:07',
    problem: ['The problem', 'Four places it breaks.', 'Sixteen ways it costs the SOC.'],
    chapters: [
      { word: 'Investigation', name: 'Investigation and response', icon: 'siem', items: ['Disconnected investigation', 'Automation fetches, people stitch', 'No common language', 'One attack, many investigations', 'Partial containment'] },
      { word: 'Data', name: 'Data', icon: 'datalake', items: ['Data duplication', 'Different retention per tool', 'Machine learning starved of data', 'Visibility capped by licence'] },
      { word: 'Operations', name: 'Operations and maintenance', icon: 'wrench', items: ['Collection upkeep', 'Action upkeep', 'Agentic AI waste'] },
      { word: 'Commercial', name: 'Commercial and organisational', icon: 'coin', items: ['Licence and contract sprawl', 'Many support channels', 'Skills and staffing', 'Governance and audit spread'] }],
    chapterOf: 'Chapter {k} of {n}' }, opts);
  const FLY = 2.4, INTRO = 4.6, SHIFT = INTRO - 3.0, L = FLY + 9.6 + SHIFT, H1 = FLY + 6.4 + SHIFT;
  const rest = u => restClock(u, [H1, L], 0.8);             // idle motion (ring particles, pulses) comes to rest at the holds
  const ORB = [2.0, 3.3, 4.6], SPIN = [0.16, -0.1, 0.07];
  const TOOLS = o.tools.map(t => [t[0], t[1], cl(Math.round(t[2] || 0), 0, 2)]);
  const COUNT = o.count, CLINE = o.countLine || 'alerts today, across ' + TOOLS.length + ' tools';
  const EDR = 0, FIRE = 2.3, STOP = 2.9, PUSH0 = 3.5;
  // each tool's place on its orbit: evenly spaced per orbit; the EDR sits front right of the core when its alert fires
  const TH0 = (() => { const per = [[], [], []]; TOOLS.forEach((t, i) => per[t[2]].push(i)); const th = []; per.forEach((ids, k) => ids.forEach((i, j) => { th[i] = (j / ids.length) * TAU + k * 0.7; }));
    const want = -Math.PI / 2 + 0.62, at = th[EDR] + SPIN[TOOLS[EDR][2]] * FIRE, d = want - at; per[TOOLS[EDR][2]].forEach(i => { th[i] += d; }); return th; })();
  // world time: it runs, then slows almost to a stop once the alert has landed (the moment the room goes quiet)
  const W = u => (u < STOP ? u : STOP + (u - STOP) * 0.18);
  const thAt = (i, w) => TH0[i] + SPIN[TOOLS[i][2]] * w;
  const posAt = (i, w) => { const r = ORB[TOOLS[i][2]], t = thAt(i, w); return [r * Math.cos(t), 0, r * Math.sin(t)]; };
  function camAt(u) {                                       // a slow drift round and in: the plane turns under us (3D, not a flat map)
    const e = eio2(pr(u, 0, PUSH0)), yaw = lp(-0.12, 0.05, e), D = lp(10.8, 10.1, e), H = lp(4.7, 4.4, e);
    return cam3([-D * Math.sin(yaw), -H, -D * Math.cos(yaw)], yaw, Math.atan2(H, D) - 0.06, 1060);   // aimed above the core: the orbit sits low, the count above it
  }
  // an alert particle from tool i: leaves at t0, spirals in to the core over 1.4 s
  const flight = (i, f, w0) => { const r0 = ORB[TOOLS[i][2]], t = thAt(i, w0) - 0.9 * eo2(f), r = lp(r0, 0.42, eio2(f)); return [r * Math.cos(t), -0.04, r * Math.sin(t)]; };
  const TSZ = 36, labSz = d => Math.round(12 * Math.min(1.12, d)), labA = d => cl((d - 0.8) / 0.25);   // the back of the orbit keeps its icons, not its names
  function intro(u, drawIn) {
    const cm = camAt(u), w = W(u), focus = pr(u, STOP, PUSH0 - 0.1), dimO = 1 - 0.68 * focus;
    const core = cm.P([0, 0, 0]);
    // the floor of the command centre: dotted orbits, drawn round from the front (while the tools arrive; complete after)
    const draw = drawIn === undefined ? 1 : drawIn;
    ORB.forEach((r, k) => {
      const n = Math.round(TAU * r / 0.11), m = Math.max(1, Math.floor(n * cl(0.25 + draw * 0.75)));
      ga(dimO * 0.55 * draw); c.fillStyle = NEU('#A2A6A3'); c.beginPath();
      for (let j = 0; j < m; j++) { const t = -Math.PI / 2 + (j / n) * TAU + w * SPIN[k] * 0.5, p = cm.P([r * Math.cos(t), 0, r * Math.sin(t)]); if (!p) continue; const rd = 1.5 * 9.8 / p[2]; c.moveTo(p[0] + rd, p[1]); c.arc(p[0], p[1], rd, 0, TAU); }
      c.fill();
      ga(dimO * 0.10 * draw); c.strokeStyle = NEU('#CACECB'); c.lineWidth = 1; c.beginPath();
      for (let j = 0; j <= 96; j++) { const t = (j / 96) * TAU, p = cm.P([r * Math.cos(t), 0, r * Math.sin(t)]); if (p) (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }
      c.stroke();
    });
    // the core: a pool of light, a gauge-like ring and the day's count (a dashboard radial's total in its middle)
    if (core) {
      const g = c.createRadialGradient(core[0], core[1], 0, core[0], core[1], 260); g.addColorStop(0, rgba(NEU('#545C56'), 0.38)); g.addColorStop(1, rgba(NEU('#2F3631'), 0));
      ga(draw); c.fillStyle = g; c.beginPath(); c.ellipse(core[0], core[1], 260, 120, 0, 0, TAU); c.fill();
      ga(dimO * draw * 0.9); c.strokeStyle = rgba(COL.teal, 0.55); c.lineWidth = 2; c.beginPath();
      for (let j = 0; j <= 64; j++) { const t = (j / 64) * TAU, p = cm.P([0.62 * Math.cos(t), 0, 0.62 * Math.sin(t)]); if (p) (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }
      c.stroke();
      if (drawIn !== undefined) return;                     // the build draws the floor only
      const n = Math.round(lp(0, COUNT, eo3(pr(u, 0.5, 2.4)))) + Math.max(0, Math.floor((w - 2.4) * 4));
      // the count floats above the core on a thread of light, clear of the orbits
      const na = pr(u, 0.4, 0.9) * (1 - 0.5 * focus), bx = 800, by = 236;
      { const bg = c.createLinearGradient(0, by + 40, 0, core[1]); bg.addColorStop(0, rgba(COL.teal, 0)); bg.addColorStop(1, rgba(COL.teal, 0.45));
        ga(na * draw); c.strokeStyle = bg; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx, by + 44); c.lineTo(core[0], core[1] - 6); c.stroke(); }
      num(fmtN(n), bx, by, { size: 96, weight: 300, align: 'center', alpha: na });
      line(CLINE, bx, by + 36, { size: 20, weight: 400, fam: SANS, color: COL.soft, align: 'center', alpha: pr(u, 0.6, 1.1) * (1 - 0.5 * focus) });
    }
    // the streams: every tool sends its alerts in to the core, each a dot with a short trail
    const CS = [COL.fg, COL.teal, COL.soft, COL.cool];
    for (let i = 0; i < TOOLS.length; i++) for (let j = 0; j < 5; j++) {
      const t0 = 0.5 + hs(i, 3) * 0.9 + j * 0.62, f = (w - t0) / 1.4; if (f <= 0 || f >= 1) continue;
      if (i === EDR && j === 3) continue;                    // the alert that will not arrive is drawn on its own
      const p = cm.P(flight(i, f, t0)), q = cm.P(flight(i, Math.max(0, f - 0.12), t0)); if (!p || !q) continue;
      const col = CS[(i + j) % 4], al = dimO * pr(f, 0, 0.12) * (1 - pr(f, 0.85, 1));
      ga(al * 0.35); c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke();
      dot(p[0], p[1], 2.4 * 9.8 / p[2], col, al, 2.6);
    }
    // the tools, back to front: icon tiles on the orbits, named underneath
    const order = TOOLS.map((t, i) => ({ i, p: cm.P(posAt(i, w)) })).filter(x => x.p).sort((a, b) => b.p[2] - a.p[2]);
    for (const { i, p } of order) {
      const depth = 9.8 / p[2], sz = TSZ * depth, isE = i === EDR, red = isE ? pr(u, FIRE + 0.2, FIRE + 0.5) : 0;
      const al = (isE ? 1 : dimO) * (0.55 + 0.45 * cl((depth - 0.7) / 0.5));
      if (red > 0) dot(p[0], p[1], sz * 0.55, COL.orange, red * 0.5, 2.4);
      iconTile(TOOLS[i][0], p[0], p[1], sz, red > 0.5 ? COL.orange : COL.fg, al);
      line(TOOLS[i][1], p[0], p[1] + sz * 0.5 + 16, { size: labSz(depth), weight: 500, fam: SANS, color: isE && red > 0.5 ? COL.fg : COL.soft, align: 'center', alpha: al * labA(depth) });
    }
    // the kicker, top left, as on a SOC dashboard
    line(o.kicker, 96, 86, { size: 15, weight: 500, fam: SANS, color: COL.grey, alpha: pr(u, 0.3, 0.8) * (1 - focus) });
  }
  // the build (replaces the source's flight off the previous scene's map): the orbits draw in, and the tools drop onto
  // them one by one, each landing exactly where the intro's first frame has it
  function build(u) {
    intro(0, eo3(pr(u, 0.7, FLY)));
    const cm = camAt(0), its = TOOLS.map((t, i) => ({ i, to: cm.P(posAt(i, 0)) })).filter(x => x.to);
    its.sort((a, b) => b.to[2] - a.to[2]);
    for (const { i, to } of its) {
      const t0 = 0.15 + 0.03 * i, f = eio3(pr(u, t0, t0 + 1.3)); if (f <= 0) continue;
      const depth = 9.8 / to[2], sz = TSZ * depth * lp(0.6, 1, f), y = to[1] - 60 * (1 - f);
      const al = (0.55 + 0.45 * cl((depth - 0.7) / 0.5)) * pr(f, 0, 0.5);
      iconTile(TOOLS[i][0], to[0], y, sz, COL.fg, al);
      line(TOOLS[i][1], to[0], y + sz * 0.5 + 16, { size: labSz(depth), weight: 500, fam: SANS, color: COL.soft, align: 'center', alpha: al * labA(depth) });
    }
  }

  /* ---------- the chapter ring (the agenda): it gathers round the alert, turns a chapter to the right, lists its angles ---------- */
  const CH = o.chapters.slice(0, 4), NCH = CH.length;
  const CH_FIRST = (() => { let n = 1; return CH.map(C => { const f = n; n += C.items.length; return f; }); })();   // the first angle number in each chapter
  const RING = { x: 470, y: 450, r: 200 }, PANEL_X = 960;
  // the angle numbers in the manual-work hue, lifted where a theme's hue is too dark to read as text (unchanged under emerald)
  const NUMC = (() => { const h = hex(COL.amber), Y = 0.2126 * h[0] + 0.7152 * h[1] + 0.0722 * h[2]; return Y < 150 ? mix(COL.amber, '#FFFFFF', 0.4) : COL.amber; })();
  const STEP = TAU / NCH, ringRot = k => Math.PI / 2 - STEP * k;   // rotation that brings chapter k to the right (angle 0)
  // o: { k: active chapter, from: previous chapter (rotation start), tAppear, tSpin, tPanel; idle: the resting clock }
  function ringFrame(u, f) {
    const ap = eo3(pr(u, f.tAppear, f.tAppear + 1.0)), T = f.idle;
    const rot = lp(ringRot(f.from), ringRot(f.k), sp(u - f.tSpin, 0.9, 0.75)), act = pr(u, f.tSpin + 0.35, f.tSpin + 0.85);
    const X = RING.x, Y = RING.y, RR = RING.r;
    if (ap > 0) {
      // a polar chart: ambient light in the disc, dotted orbits, a tick scale that turns with the ring, and the ring itself,
      // gathered from scattered particles (a loading ring) round a fine drawn line
      const form = eo3(pr(u, f.tAppear - 0.1, f.tAppear + 1.5)), ins = c.createRadialGradient(X, Y, 0, X, Y, RR * 1.1);
      ins.addColorStop(0, rgba(NEU('#323A34'), 0.55)); ins.addColorStop(0.7, rgba(NEU('#252A26'), 0.25)); ins.addColorStop(1, rgba(NEU('#1D221E'), 0));
      ga(ap); c.fillStyle = ins; c.beginPath(); c.arc(X, Y, RR * 1.1, 0, TAU); c.fill();
      dotRings(X, Y, 84, RR - 26, 5, ap * 0.30, { gap: 10, rot: T * 0.025 });
      ticks(X, Y, RR + 12, 120, 4, ap * 0.6, NEU('#8D968F'), rot);
      ga(0.10 * ap); c.strokeStyle = COL.soft; c.lineWidth = 8; c.beginPath(); c.arc(X, Y, RR, -Math.PI / 2, -Math.PI / 2 + TAU * ap); c.stroke();
      ga(0.5 * ap); c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, RR, -Math.PI / 2, -Math.PI / 2 + TAU * ap); c.stroke();
      particleRing(X, Y, RR, 150, T, form, ap, { cols: [COL.fg, COL.teal, COL.soft, COL.cool, COL.teal, COL.fg, COL.green, COL.orange], gap: 0.075, spread: 0.24 });
      // where the film is in the problem: a gauge round the centre, chapter k of n, its head in the attack's red
      gauge(X, Y, 62, lp(f.k / NCH, (f.k + 1) / NCH, act) * ap, ap, { lw: 5, track: rgba(NEU('#A0A4A1'), 0.32), c0: NEU('#515A53'), c1: COL.soft, head: COL.orange });
    }
    // the chosen chapter's slice of the disc lights up in the attack's red (a highlighted sector)
    if (act > 0) sectorGlow(X, Y, 70, RR, -Math.PI / 2 + STEP * f.k + rot, Math.PI / 5, COL.orange, act * ap);
    for (let k = 0; k < NCH; k++) {
      const s = sp(u - (f.tAppear + 0.2 + 0.12 * k), 1.2, 0.65), rad = RR * s, th = -Math.PI / 2 + STEP * k + rot;
      const mx = X + rad * Math.cos(th), my = Y + rad * Math.sin(th), on = k === f.k ? act : 0, al = cl(s * 1.4);
      if (al <= 0) continue;
      if (on > 0.01) { const g = c.createLinearGradient(X, Y, mx, my); g.addColorStop(0, COL.orange); g.addColorStop(1, mix(COL.orange, '#FFFFFF', 0.35));
        ga(on * 0.3); c.strokeStyle = g; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.lineTo(lp(X, mx, on), lp(Y, my, on)); c.stroke();
        ga(on); c.lineWidth = 3; c.beginPath(); c.moveTo(X, Y); c.lineTo(lp(X, mx, on), lp(Y, my, on)); c.stroke(); c.lineCap = 'butt'; }
      dot(mx, my, 4.5 + 2.5 * on, on > 0.5 ? COL.orange : COL.soft, al, on > 0.5 ? 2.6 : 0);
      const co = Math.cos(th), sn = Math.sin(th), tx = X + (rad + 34) * co, ty = Y + (rad + 34) * sn;
      iconTile(CH[k].icon || 'alert', tx, ty, 34, COL.fg, al);
      const side = co > 0.35 ? 'left' : co < -0.35 ? 'right' : 'center';
      const lx = side === 'left' ? tx + 28 : side === 'right' ? tx - 28 : tx, ly = side === 'center' ? (sn > 0 ? ty + 44 : ty - 30) : ty + 7;
      font(21, 600, DISP, -0.2); c.textAlign = side; c.textBaseline = 'alphabetic';
      c.fillStyle = on > 0.5 ? COL.fg : COL.soft; ga(al); c.fillText(CH[k].word, lx, ly); c.letterSpacing = '0px'; c.textAlign = 'left';
    }
    // the panel: which chapter, and its angles (signposting: the presenter's agenda for the next minutes)
    if (f.tPanel !== undefined && u >= f.tPanel) {
      const C = CH[f.k], t0 = f.tPanel;
      mtext(o.chapterOf.replace('{k}', f.k + 1).replace('{n}', NCH), PANEL_X, 300, { size: 14, weight: 500, fam: SANS, ls: 0.2, color: COL.grey, t0, st: 0.02 }, u);
      const hsz = Math.min(46, Math.floor(46 * 590 / tw(C.name, { size: 46, weight: 500, fam: DISP, ls: -0.8 })));   // long names fit the frame
      mtext(C.name, PANEL_X, 358, { size: hsz, weight: 500, fam: DISP, ls: -0.8, t0: t0 + 0.1 }, u);
      C.items.forEach((it, j) => {
        const y = 430 + j * 44, tj = t0 + 0.45 + 0.1 * j;
        mtext(String(CH_FIRST[f.k] + j).padStart(2, '0'), PANEL_X, y, { size: 13, weight: 600, fam: MONO, ls: 1.5, color: NUMC, t0: tj }, u);
        mtext(it, PANEL_X + 44, y, { size: 22, weight: 400, fam: SANS, color: COL.soft, t0: tj + 0.04, st: 0.03 }, u);
      });
    }
  }

  // the one alert: leaves the EDR at FIRE, stops halfway at STOP, and pulses; its screen position at time u
  function alertAt(u) { const cm = camAt(u), w = W(u), f = 0.55 * eo3(pr(w, FIRE, STOP)); return cm.P(flight(EDR, f, FIRE)); }
  function draw(U) {
    const pulse = rest(U) - FLY - SHIFT - 0.5;               // one pulse clock for the alert across both movements
    if (U < FLY) { build(U); return; }
    const u = U - FLY;
    if (u < INTRO) {
      const p = alertAt(u), e = pr(u, PUSH0, INTRO), sc = lp(1, 7, eio3(e));
      const tx = p ? lp(0, 800 - p[0], eio3(e)) : 0, ty = p ? lp(0, 450 - p[1], eio3(e)) : 0;
      xf({ s: sc, ox: p ? p[0] : 800, oy: p ? p[1] : 450, dx: tx, dy: ty, a: 1 - eio3(pr(e, 0.4, 0.95)) }, () => intro(u));
      if (u >= FIRE && p) {
        const x = lp(p[0], 800, eio3(e)), y = lp(p[1], 450, eio3(e)), a = pr(u, FIRE, FIRE + 0.15);
        attackDot(x, y, 7, a, pulse, 1.2);
        const ca = pr(u, STOP, STOP + 0.25) * (1 - pr(e, 0, 0.4));
        if (ca > 0) tchip(o.alert, x + 20, y - 16, { size: 13, key: 'alert', hue: COL.orange, color: COL.fg, alpha: ca, ls: 0.3 });
      }
      return;
    }
    // the ring movement (from the frame where the alert sits alone in the middle)
    const v = u - SHIFT, dx = lp(800, RING.x, eio3(pr(v, 3.0, 4.3)));
    if (v >= 3.2) ringFrame(v, { k: 0, from: 1, tAppear: 3.3, tSpin: 6.9, tPanel: 7.4, idle: rest(U) - FLY - SHIFT });
    attackDot(dx, 450, 7, 1, pulse, 1.2);
    const PB = o.problem;
    mtext(PB[0], PANEL_X, 300, { size: 14, weight: 500, fam: SANS, ls: 0.2, color: COL.grey, t0: 3.9, t1: 6.5, st: 0.02 }, v);
    mtext(PB[1], PANEL_X, 358, { size: 46, weight: 500, fam: DISP, ls: -0.8, t0: 4.0, t1: 6.5 }, v);
    mtext(PB[2], PANEL_X, 410, { size: 26, weight: 400, fam: SANS, color: COL.soft, t0: 4.5, t1: 6.5, st: 0.04 }, v);
  }
  const raw = { id: o.id, L, marks: [H1, L], draw };
  return libScene(raw, o, 0.9);
});
