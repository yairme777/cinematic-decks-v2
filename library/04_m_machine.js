/* ===== LIB.machine: "the machine that waits" (problem) =====
   Source: soc-platform-deck.html, S_MACH ("02 · Automation fetches, people still stitch").
   The camera tilts down to the analyst's notes, and below them, the playbook: a clean machine that fetches at machine speed,
   then stops dead at every junction where a person has to decide the next query from the last answer. Stop-start: three
   bursts, three stalls, each stall longer. Side-on, like an engineering drawing; the camera dollies with it. Two clocks,
   machine time (seconds) and analyst time (minutes), meet under the machine for the hold.
   Proves: automation fetches, but people still stitch the investigation together. Tempo: burst, stall, burst, longer stall,
   burst, open stall; then the machine pulls back whole and holds.
   Holds: 1 (the whole playbook and the two clocks, at L). Entry: 1.2 s (the tilt: the notes slide up, the machine rises).
   opts: steps ([11 nodes]: a step is { a: verb, b: 'what · tool' }, a junction is { q: 'query = ', ans: the typed answer,
         chip: the note (0-8) the analyst copies it from }; exactly three junctions, the first step is the trigger),
         notes (9 note chips in the tray, left to right), notesLabel, playbook (the rail label), machineT, analystT (clock
         labels), kicker, headline
   Usage: LIB.machine({ headline: 'Automation fetches. People still stitch.' }) */
libModule('machine', {
  name: 'The machine that waits', category: 'problem', proves: 'Automation fetches at machine speed, then waits on a person at every junction',
  best: 'SOAR and playbook limits, manual pivots between tools, analyst time against machine time, the case for stitched data',
  opts: { steps: '[11] { a, b } steps and three { q, ans, chip } junctions; the first step is the trigger',
          notes: 'nine note chips in the tray', notesLabel: 'the tray label', playbook: 'the rail label',
          machineT: 'machine clock label', analystT: 'analyst clock label', kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'machine',
    steps: [
      { a: 'Trigger', b: 'EDR alert' }, { a: 'Get', b: 'process tree · EDR' }, { a: 'Query', b: 'logons · SIEM' },
      { q: 'user = ', ans: 'auser', chip: 1 },
      { a: 'Get', b: 'risk score · identity' }, { a: 'Enrich', b: 'IP · threat intel' },
      { q: 'src_ip = ', ans: '10.20.4.17', chip: 2 },
      { a: 'Query', b: 'flows · NDR' }, { a: 'Get', b: 'exposure · VM' },
      { q: 'hash = ', ans: '', chip: 0 },
      { a: 'Contain', b: 'isolate host' }],
    notes: ['EDR · WS-0142', 'SIEM · auser', 'NDR · beacon', 'Identity · a.user', 'Intel · C2', 'UEBA · 03:12', 'Vuln · WS-0142', 'Exposure · RDP', 'Cloud · bucket'],
    notesLabel: 'The analyst’s notes', playbook: 'The playbook', machineT: 'Machine time', analystT: 'Analyst time',
    kicker: 'Automation fetches, people stitch', headline: 'Automation fetches. People still stitch.' }, opts);
  const N = o.steps.map(s => Object.assign({ t: s.q !== undefined ? 'j' : 'st' }, s));
  const J = N.map((n, i) => (n.t === 'j' ? i : -1)).filter(i => i >= 0);
  if (J.length !== 3) throw new Error('LIB.machine: steps needs exactly three junctions ({ q, ans, chip })');
  const TY = 250, MY = 610, TILT = 1.2, TRAY_Y = 764;
  const SLOT = i => 118 + i * 154;
  const NOTES = Array.from({ length: 9 }, (_, i) => (o.notes && o.notes[i] !== undefined ? o.notes[i] : ''));
  const NHUE = [4, 3, 5, 2, 6, 1, 7, 0, 8].map(k => VENDOR[k]);     // each note keeps its console's colour
  { let x = 160; N.forEach((n, i) => { if (i) x += (n.t === 'j' || N[i - 1].t === 'j') ? 130 : 250; n.x = x; }); }
  // runs: burst k carries the packets from the previous junction to junction k; stall k waits for the analyst
  const RUN = [
    { b0: 2.2, b1: 2.8, from: 0, to: J[0], s1: 5.0, type0: 3.95, cur0: 3.0 },
    { b0: 5.0, b1: 5.6, from: J[0], to: J[1], s1: 8.9, type0: 6.75, cur0: 5.75 },
    { b0: 8.9, b1: 9.5, from: J[1], to: J[2], s1: 1e9, type0: 1e9, cur0: 9.7 },
  ];
  const ZOOM0 = 10.2, ZOOM1 = 11.9, L = 14.2;
  const rest = u => restClock(u, [L], 0.8);                  // the open stall's pulse, cursor and analyst clock slow to rest into the hold
  const FIT = { z: 0.715, cx: (N[0].x - 95 + N[N.length - 1].x + 95) / 2 };
  function cam(u) {
    let fx = N[0].x;
    for (const r of RUN) if (u > r.b0 - 0.1) fx = lp(r === RUN[0] ? N[0].x : N[r.from].x, N[r.to].x, eio3(pr(u, r.b0 - 0.1, r.b1 + 0.5)));
    const follow = { z: 1, cx: Math.max(800, fx - 100) }, e = eio3(pr(u, ZOOM0, ZOOM1));
    return { z: lp(1, FIT.z, e), cx: lp(follow.cx, FIT.cx, e) };
  }
  const SX = (cm, x) => 800 + (x - cm.cx) * cm.z, SY = (cm, y) => MY + (y - MY) * cm.z - 70 * (1 - cm.z) / (1 - FIT.z);
  function reached(u, i) {                                  // when the first packet reaches node i (or Infinity)
    for (const r of RUN) { const i0 = r === RUN[0] ? 0 : r.from; if (i >= i0 && i <= r.to) return lp(r.b0, r.b1, (N[i].x - N[i0].x) / (N[r.to].x - N[i0].x || 1)); }
    return Infinity;
  }
  // the analyst's notes, collected, not connected (the tray, settled)
  function tray(y) {
    glass(96, y - 30, 1408, 54, 10, { alpha: 1, shadow: 24 });
    line(o.notesLabel, 110, y - 40, mono(11, COL.grey, 2.5));
    NOTES.forEach((s, i) => {
      const w = tchip(s, SLOT(i), y + 5, { size: 10, color: COL.fg, hue: NHUE[i], ls: 0.6, pad: 6, alpha: 1 });
      dot(SLOT(i) + w - 3, y - 8, 3.2, COL.orange, 1, 2.4);          // a piece of the attack, like a badge
    });
    for (let i = 0; i < 8; i++) {                            // the pieces don't connect: a broken dash between every pair
      const x0 = SLOT(i) + tchipW(NOTES[i], { size: 10, ls: 0.6, pad: 6 }) + 1, x1 = SLOT(i + 1) - 2, m = (x0 + x1) / 2;
      dashed([[x0 + 2, y], [m - 3, y]], COL.red, 1.4, 1, [2, 3]); dashed([[m + 3, y], [x1 - 2, y]], COL.red, 1.4, 1, [2, 3]);
    }
  }
  function machine(u, cm, rise) {
    const oy = rise;                                         // the machine rises from below during the tilt
    const y = SY(cm, MY) + oy, z = cm.z;
    // the rail
    { const x0 = SX(cm, N[0].x), x1 = SX(cm, N[N.length - 1].x), g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, rgba(COL.green, 0.55)); g.addColorStop(1, rgba(COL.soft, 0.22));
      ga(1); c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    line(o.playbook, SX(cm, N[0].x) - 95 * z, y - 70 * z, mono(11 * Math.max(z, 0.85), COL.grey, 2.5));
    N.forEach((n, i) => {
      const x = SX(cm, n.x), drawn = pr(u, 1.2 + 0.07 * i, 1.5 + 0.07 * i), lit = u >= reached(u, i) ? 1 - 0.6 * pr(u, reached(u, i) + 0.2, reached(u, i) + 1.2) : 0;
      if (drawn <= 0) return;
      if (n.t === 'st') {
        const w = 190 * z, h = 70 * z, last = i === N.length - 1, dim = last ? 0.85 : 1;
        const trig = i === 0, hue = trig ? COL.orange : lit > 0.02 || u >= reached(u, i) ? COL.green : COL.soft, key = trig ? 'alert' : last ? 'edr' : (toolKey(String(n.b).split('·').pop().trim()) || 'query');
        withAlpha(drawn * dim, () => {
          glass(x - w / 2, y - h / 2, w, h, 8 * z, { tint: hue, tintA: 0.08 + 0.2 * lit, shadow: 14, top: mix(NEU('#1E241F'), NEU('#29302B'), lit), bot: NEU('#101511'), stroke: rgba(hue, 0.3 + 0.5 * lit) });
          iconTile(key, x - w / 2 + 24 * z, y, 28 * z, trig ? COL.orange : COL.soft, 1);
          line(n.a, x - w / 2 + 46 * z, y - 6 * z, mono(Math.max(10 * z, 8.5), mix(COL.soft, COL.fg, lit), 2));
          line(n.b, x - w / 2 + 46 * z, y + 15 * z, { size: Math.max(13 * z, 11.5), weight: 500, fam: SANS, color: COL.soft });
        });
      } else {
        const r = 16 * z, k = J.indexOf(i), R_ = RUN[k], stalled = u >= R_.b1 && u < R_.s1, done = u >= R_.s1, ur = rest(u);
        const pulse = stalled ? 0.5 + 0.5 * Math.sin((ur - R_.b1) * 6) : 0;
        withAlpha(drawn, () => {
          c.save(); c.translate(x, y); c.rotate(Math.PI / 4);
          if (stalled) dot(0, 0, r * 0.9, COL.amber, 0.25 + 0.35 * pulse, 2.6);       // waiting: a slow pulse in the colour of manual work
          ga(1); c.fillStyle = done ? COL.soft : NEU('#111612'); c.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
          ga(1); c.strokeStyle = stalled ? mix(COL.amber, '#FDFFFF', 0.3 + 0.4 * pulse) : COL.soft; c.lineWidth = 1.6; c.strokeRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
          c.restore();
          if (!done) line('?', x, y + 6 * z, { size: 16 * z, weight: 700, fam: SANS, color: COL.fg, align: 'center' });
        });
        // the query box, waiting for a person
        const qa = pr(u, R_.b1, R_.b1 + 0.3) * (done ? 1 - pr(u, R_.s1, R_.s1 + 0.4) : 1);
        if (qa > 0) {
          const bw = 250 * z, bh = 44 * z, bx = x - bw / 2, by = y - 175 * z;
          dashed([[x, y - r], [x, by + bh]], COL.grey, 1.2, qa, [3, 4]);
          withAlpha(qa, () => {
            glass(bx, by, bw, bh, 8, { shadow: 18, tint: COL.amber, tintA: done ? 0.05 : 0.12, stroke: done ? rgba(COL.soft, 0.6) : rgba(COL.amber, 0.85) });
            const typed = n.ans ? n.ans.slice(0, Math.max(0, Math.floor((u - R_.type0) * 5.5))) : '';
            const blink = Math.floor(ur * 3.2) % 2 === 0 && !done;
            const tx = bx + 14 * z, ty = by + bh / 2 + 6 * z;
            const w1 = line(n.q, tx, ty, { size: 16 * z, weight: 500, fam: MONO, color: COL.grey });
            const w2 = line(typed, tx + w1, ty, { size: 16 * z, weight: 600, fam: MONO, color: COL.fg });
            if (blink) { ga(1); c.fillStyle = COL.fg; c.fillRect(tx + w1 + w2 + 2, by + 11 * z, 9 * z, bh - 22 * z); }
          });
        }
      }
    });
    // packets: fast, many, in bursts; a few wait in front of each stalled junction
    for (const r of RUN) {
      const i0 = r === RUN[0] ? 0 : r.from, x0 = N[i0].x, x1 = N[r.to].x - 22;
      for (let p = 0; p < 7; p++) {
        const tp = r.b0 + p * 0.045, f = eio2(pr(u, tp, r.b1 + p * 0.02)); if (u < tp) continue;
        if (u >= r.s1 + 0.1) continue;                       // released into the next run
        const xq = lp(x0, x1 - p * 9, f), sx = SX(cm, xq), tr = u < r.b1 + 0.1 ? 26 * cm.z : 0;
        if (tr > 0 && f < 1) { const g = c.createLinearGradient(sx - tr, 0, sx, 0); g.addColorStop(0, rgba(COL.green, 0)); g.addColorStop(1, rgba(COL.green, 0.7)); ga(1); c.fillStyle = g; c.fillRect(sx - tr, y - 1.5, tr, 3); }
        dot(sx, y, 3.4, mix(COL.green, '#FDFFFF', 0.6), 0.95, 2.4);
      }
    }
  }
  function human(u, cm) {                                    // the analyst's cursor: slow, between the notes and the query box
    let px = null, py = null;
    for (let k = 0; k < RUN.length; k++) {
      const r = RUN[k], j = N[r.to]; if (u < r.cur0 || u >= r.s1) continue;
      const src = [SLOT(j.chip || 0) + 60, TY + 6], dst = [SX(cm, j.x) - 60 * cm.z, SY(cm, MY) - 175 * cm.z + 30 * cm.z];
      if (k < 2) { const e = eio3(pr(u, r.cur0, r.cur0 + 0.9)); px = lp(src[0], dst[0], e); py = lp(src[1], dst[1], e); }
      else {                                                 // the third time, the analyst doesn't know what to look for: the cursor searches the notes
        const hops = [SLOT(0) + 60, SLOT(7) + 60, SLOT(4) + 60, SLOT(0) + 60], t = (rest(u) - r.cur0) / 1.3, i = Math.floor(t) % hops.length, f = eio3(t - Math.floor(t));
        px = lp(hops[i], hops[(i + 1) % hops.length], f); py = TY + 6 + 26 * Math.sin(Math.PI * f);
      }
    }
    if (px === null) return;
    c.save(); c.translate(px, py); ga(1); c.fillStyle = '#FDFFFF'; c.strokeStyle = NEU('#0A0F0B'); c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22); c.lineTo(6, 17); c.lineTo(10, 26); c.lineTo(14, 24); c.lineTo(10, 15.5); c.lineTo(17, 15.5); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function clocks(u) {
    let mt = 0, at = 0; const ur = rest(u);
    for (const r of RUN) { mt += Math.max(0, Math.min(u, r.b1) - r.b0); at += Math.max(0, Math.min(ur, r.s1) - r.b1); }
    // the two clocks start in their lanes, then meet side by side under the machine for the hold: seconds against minutes
    const a = pr(u, 2.2, 2.6), e = eio3(pr(u, ZOOM0, ZOOM1)), sz = lp(30, 52, e);
    const mx = lp(1490, 700, e), my = lp(826, 812, e), ax = lp(1490, 1160, e), ay = lp(366, 812, e);
    const lw1 = line(o.machineT, mx, my - sz - 6, Object.assign(mono(11, COL.green, 2.5), { align: 'right', alpha: a }));
    icon('bolt', mx - lw1 - 14, my - sz - 10, 14, COL.green, { alpha: a });
    num((mt).toFixed(1) + ' s', mx, my, { size: sz, weight: 300, align: 'right', alpha: a, color: mix(COL.green, '#FDFFFF', 0.55) });
    const lw2 = line(o.analystT, ax, ay - sz - 6, Object.assign(mono(11, mix(COL.amber, '#FDFFFF', 0.4), 2.5), { align: 'right', alpha: a }));
    icon('person', ax - lw2 - 14, ay - sz - 10, 14, COL.amber, { alpha: a });
    num(hms(at * 240 + 0.5), ax, ay, { size: sz, weight: 300, align: 'right', alpha: a, color: mix(COL.amber, '#FDFFFF', 0.45) });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const e = eio3(pr(u, 0, TILT));                        // the tilt down: the notes slide up from the desk, the machine rises
      tray(lp(TRAY_Y, TY, e));
      const cm = cam(u);
      machine(u, cm, (1 - e) * 700);
      if (u >= TILT) { clocks(u); human(u, cm); }
      title(o.kicker, o.headline, u, ZOOM0 + 0.5);
    },
  };
  return libScene(raw, o, TILT);
});
