/* ===== LIB.estate: "the estate" (problem) =====
   Source: soc-platform-deck.html, S_ESTATE ("The SOC today", from an architecture slide).
   The SOC as it stands, assembled piece by piece on a flat map: seven domains (glass panels, each in its own hue), the tools in
   each, every domain with its own data store; the links between them run out and are cut in the middle; one analyst sits in
   front of a row of separate dashboards. The five ways it is siloed land as pills at the bottom, each one flashing the part
   of the picture it names (the tools, the data stores, the analyst and the cut links, the dashboards, the automation panel).
   Proves: the estate is a set of silos (separate tools, data, analytics, automation; correlation by hand).
   Tempo: a steady build (panels 0.5-2.9 s, dashboards 3.3 s, links 4.9 s, pills 7.9 s), then a still hold on the whole map.
   Holds: 1 (the whole map, at L 11.8). Entry: 0.6 s.
   opts: kicker, headline (default "<n> tools. Each one a silo.", n = the tools that are not services),
         domains ([seven { name, key: icon, tools: [[name, iconKey, tag?, service?, span?]] }], laid out in the source's seven
                  slots: sources, detection, exposure, automation, identity, cloud, services; keep each to the source's
                  row count or the panels collide), dashboards ([eight [label, figure, 'line' | 'bars' | 'donut']]),
         analyst (its label), pills ([five]: tools, data stores, correlation, analytics, automation, in that order)
   Exports: frame(u, { tiles: true | false | 'svc', boxA, a }) (the picture at time u; 'svc' keeps only the services),
            toolAt(name) ([x, y, scale, font size] of a tool's icon on screen), toolOnMap(name, a), tile.
   Usage: LIB.estate({ headline: '29 tools. Each one a silo.', domains: [...] })
   Tool names are generic categories; the contract tags ('Expiring 2028', 'End of life') and the dashboard figures are
   hypothetical (say so in the notes, or pass the audience's own). */
libModule('estate', {
  name: 'The estate', category: 'problem', proves: 'Today\u2019s SOC is a set of silos: separate tools, data, analytics and automation',
  best: 'Opening a customer conversation: their architecture as it is, tool sprawl, consolidation',
  opts: { kicker: 'small line over the headline', headline: '7 words or fewer (default counts the tools)',
          domains: '[7 { name, key, tools: [[name, icon, tag?, service?, span?]] }] in the source slots',
          dashboards: '[8 [label, figure, line|bars|donut]]', analyst: 'the analyst label',
          pills: '[5] tools, data stores, correlation, analytics, automation' },
}, (opts) => {
  const T = (name, key, tag, svc, span) => ({ name, key, tag: tag || null, svc: !!svc, span: span || 1 });
  const EXP = 'Expiring 2028';                             // hypothetical tags: three renewals (LIB.calendar's cluster) and one legacy tool
  const o = Object.assign({ id: 'estate', kicker: 'Today’s SOC architecture', headline: null, analyst: 'SOC analyst',
    domains: [
      { name: 'Key sources and telemetry', key: 'ndr', tools: [['Office suite', 'cloud'], ['WAF', 'waf'], ['DB monitoring', 'datalake'], ['Legacy EDR', 'edr', 'End of life'], ['FIM', 'vuln'], ['Awareness', 'person']] },
      { name: 'Threat detection and response', key: 'alert', tools: [['SIEM', 'siem', EXP], ['MSSP', 'siem', null, true], ['EDR', 'edr', EXP], ['MDR', 'edr'], ['CDN WAF', 'waf'],
        ['DNS security', 'ndr'], ['ZTNA', 'firewall'], ['Web gateway', 'casb'], ['Email gateway', 'email']] },
      { name: 'Exposure management', key: 'exposure', tools: [['Bug bounty', 'exposure'], ['Risk ratings', 'exposure'], ['Vuln scanner', 'vuln'], ['Code scanning', 'vuln'], ['Threat intel', 'intel'], ['Digital risk', 'intel']] },
      { name: 'Automation and orchestration', key: 'soar', tools: [['SOAR', 'soar', EXP], ['EDR playbooks', 'soar'], ['Helpdesk', 'itsm'], ['ITSM', 'itsm', null, false, 2]] },
      { name: 'Identity and data', key: 'identity', tools: [['PAM', 'pam'], ['SSO and MFA', 'identity'], ['DLP', 'dlp']] },
      { name: 'Cloud', key: 'cloud', tools: [['CASB', 'casb'], ['CNAPP', 'cloud']] },
      { name: 'Continuous improvement and managed services', key: 'support', tools: [['Managed SOC', 'support', null, true], ['IR retainer', 'support', null, true], ['CDN support', 'support', null, true], ['IT outsourcer', 'support', null, true]] }],
    dashboards: [['SIEM alerts', '18,742', 'line'], ['Incidents', '263', 'bars'], ['Vulnerabilities', '5,892', 'bars'], ['Data protection', '63%', 'donut'],
      ['Identity risks', '317', 'donut'], ['Cloud security', '256', 'line'], ['Email security', '1,109', 'line'], ['Endpoints', '2,345', 'bars']],
    pills: ['Separate tools', 'Separate data stores', 'Manual correlation', 'Siloed analytics', 'Fragmented automation'] }, opts);
  // the seven slots of the source's map (position, width, columns, hue, entrance); the domains fill them in order
  const SLOTS = [{ x: 520, y: 380, w: 668, cols: 6, hue: VENDOR[4], t: 0.5 }, { x: 520, y: 178, w: 560, cols: 5, hue: VENDOR[3], t: 0.9 },
    { x: 146, y: 178, w: 344, cols: 3, hue: VENDOR[0], t: 1.3 }, { x: 1110, y: 178, w: 344, cols: 3, hue: VENDOR[1], t: 1.7 },
    { x: 146, y: 380, w: 344, cols: 3, hue: VENDOR[2], t: 2.1 }, { x: 1218, y: 380, w: 236, cols: 2, hue: VENDOR[8], t: 2.5 },
    { x: 900, y: 516, w: 554, cols: 4, hue: VENDOR[6], t: 2.9 }];
  const PANELS = o.domains.slice(0, 7).map((d, i) => Object.assign({ slot: i, name: d.name, key: d.key || 'alert', tools: d.tools.map(a => T(...a)) }, SLOTS[i]));
  const NTOOLS = PANELS.reduce((n, P) => n + P.tools.filter(t => !t.svc).length, 0), HEADLINE = o.headline || NTOOLS + ' tools. Each one a silo.', KICKER = o.kicker;
  const HEAD = 36, TH = 56, TG = 8, PAD = 14;
  // lay out each panel's tiles (row by row; a tile can span two columns)
  for (const P of PANELS) {
    const tw_ = (P.w - 2 * PAD - (P.cols - 1) * TG) / P.cols; let col = 0, row = 0;
    P.tools.forEach((t, j) => { if (col + t.span > P.cols) { col = 0; row++; } t.x = P.x + PAD + col * (tw_ + TG); t.y = P.y + HEAD + 8 + row * (TH + TG); t.w = tw_ * t.span + TG * (t.span - 1); t.j = j; col += t.span; });
    P.rows = row + 1; P.h = HEAD + 8 + P.rows * TH + (P.rows - 1) * TG + 12;
  }
  const ALL = PANELS.flatMap(P => P.tools.map(t => Object.assign(t, { P })));
  const tileT = t => t.P.t + 0.25 + 0.07 * t.j;
  // the analyst's dashboards: separate screens, separate numbers (illustrative)
  const DASH = o.dashboards.slice(0, 8);
  const DW = 155, DH = 62, DY = [516, 586], DX = [146, 309, 552, 715], DT = 3.3, AN = [508, 652];
  // the broken links between the silos: short runs across the gaps, each cut in the middle
  const LINKS = [[[490, 236], [520, 236]], [[1080, 236], [1110, 236]], [[640, 380], [640, 354]], [[860, 380], [860, 354]], [[1060, 380], [1060, 354]],
    [[490, 438], [520, 438]], [[1188, 438], [1218, 438]], [[318, 354], [318, 380]], [[1282, 354], [1282, 380]], [[640, 492], [640, 516]], [[1336, 492], [1336, 516]]];
  const LK0 = 4.9;
  const PILLS = o.pills.slice(0, 5), PT = i => 7.9 + 0.5 * i;
  const L = 11.8, MAPX = { s: 1.05, ox: 800, oy: 420, dy: 22 };            // the map, a little larger and lower than its layout
  const flash = (u, t) => (u >= t ? Math.sin(Math.PI * pr(u, t, t + 0.7)) : 0);
  function drum(x, y, col, a, glow) {                        // a data store: a small cylinder
    if (a <= 0.003) return; const w = 9, h = 14, e = 3.2;
    ga(a); c.fillStyle = mix(col, NEU('#0C130E'), 0.35); c.beginPath(); c.ellipse(x, y + h / 2, w, e, 0, 0, Math.PI); c.lineTo(x - w, y - h / 2); c.ellipse(x, y - h / 2, w, e, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.1; c.stroke(); c.beginPath(); c.ellipse(x, y - h / 2, w, e, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(x, y, w, e, 0, 0, Math.PI); c.stroke();
    if (glow > 0) ringAt(x, y, 14 + 12 * glow, '#FFFFFF', a * glow * 0.8, 1.4);
  }
  function tile(t, a, hl, bare) {
    if (a <= 0.003) return;
    const x = t.x, y = t.y, w = t.w, cx = x + w / 2;
    glass(x, y, w, TH, 8, { alpha: a, top: NEU('#1C241E'), bot: NEU('#0E1510'), stroke: t.tag ? rgba(COL.red, 0.8) : rgba(NEU('#BDC6C0'), 0.45) });
    if (hl > 0) { ga(a * hl); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.6; rrect(x, y, w, TH, 8); c.stroke(); }
    if (!bare) iconTile(t.key, cx, y + 15, 20, COL.fg, a);
    const fs = nameSz(t);
    if (!bare) line(t.name, cx, y + 39, { size: fs, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: a });
    if (t.tag) line(t.tag, cx, y + 51, { size: 9, weight: 600, fam: SANS, color: mix(COL.red, '#FFFFFF', 0.25), align: 'center', alpha: a });
  }
  const nameSz = t => { let fs = 11; while (fs > 9 && tw(t.name, { size: fs, weight: 600, fam: SANS }) > t.w - 10) fs -= 0.5; return fs; };
  function panel(P, u, a, o) {
    const pa = eo3(pr(u, P.t, P.t + 0.45)) * a; if (pa <= 0.003) return;
    const s = lp(0.96, 1, eo3(pr(u, P.t, P.t + 0.5))), cx = P.x + P.w / 2, cy = P.y + P.h / 2;
    const hl = P.slot === 3 ? flash(u, PT(4)) : 0;
    xf({ s, ox: cx, oy: cy }, () => {
      glass(P.x, P.y, P.w, P.h, 14, { alpha: pa, shadow: 22, stroke: rgba(P.hue, 0.55 + 0.4 * hl) });
      c.save(); rrect(P.x, P.y, P.w, P.h, 14); c.clip();
      const g = c.createLinearGradient(0, P.y, 0, P.y + HEAD); g.addColorStop(0, mix(P.hue, NEU('#0C130E'), 0.38)); g.addColorStop(1, mix(P.hue, NEU('#0C130E'), 0.55));
      ga(pa); c.fillStyle = g; c.fillRect(P.x, P.y, P.w, HEAD); ga(pa * 0.9); c.fillStyle = mix(P.hue, '#FFFFFF', 0.3); c.fillRect(P.x, P.y + HEAD - 1, P.w, 1.2);
      c.restore();
      if (hl > 0) { ga(pa * hl); c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; rrect(P.x, P.y, P.w, P.h, 14); c.stroke(); }
      ga(pa * 0.2); c.fillStyle = '#FFFFFF'; rrect(P.x + 10, P.y + 7, 22, 22, 6); c.fill(); icon(P.key, P.x + 21, P.y + 18, 14, '#FFFFFF', { alpha: pa });
      line(P.name, P.x + 42, P.y + 23, { size: 14, weight: 600, fam: DISP, color: '#FFFFFF', alpha: pa });
      drum(P.x + P.w - 22, P.y + 18, P.hue, pa, flash(u, PT(1) + 0.05 * PANELS.indexOf(P)));
      for (const t of P.tools) {
        if (o.tiles === false) continue;
        const ta = eo3(pr(u, tileT(t), tileT(t) + 0.3)) * a;
        if (o.tiles === 'svc' && !t.svc) { tile(t, ta * (o.boxA === undefined ? 0 : o.boxA), 0, true); continue; }   // the tool has left: its empty box fades
        tile(t, ta, flash(u, PT(0) + 0.008 * (t.x - 146)));
      }
    });
  }
  function dashboards(u, a) {
    DASH.forEach((d, k) => {
      const x = DX[k % 4], y = DY[Math.floor(k / 4)], da = eo3(pr(u, DT + 0.08 * k, DT + 0.08 * k + 0.4)) * a, hl = flash(u, PT(3) + 0.04 * k); if (da <= 0.003) return;
      glass(x, y, DW, DH, 9, { alpha: da, top: NEU('#19211B'), bot: NEU('#0C120E'), stroke: hl > 0 ? rgba('#FFFFFF', 0.4 + 0.5 * hl) : rgba(NEU('#BDC6C0'), 0.38) });
      line(d[0], x + 10, y + 17, { size: 10, weight: 600, fam: SANS, color: COL.soft, alpha: da });
      line(d[1], x + 10, y + 46, { size: 21, weight: 300, fam: DISP, color: COL.fg, alpha: da });
      const gx = x + 92, gy = y + 14, gw = 54, gh = 36, red = mix(COL.orange, '#FFFFFF', 0.1);
      if (d[2] === 'line') { ga(da); c.strokeStyle = red; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 12; i++) { const px = gx + gw * i / 12, py = gy + gh - gh * (0.25 + 0.6 * hs(k, i) * (0.4 + 0.6 * i / 12)); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
      else if (d[2] === 'bars') { ga(da * 0.9); c.fillStyle = red; for (let i = 0; i < 7; i++) { const bh = gh * (0.25 + 0.75 * hs(k + 3, i)); c.fillRect(gx + i * 8, gy + gh - bh, 5, bh); } }
      else { const v = d[1].endsWith('%') ? cl(parseFloat(d[1]) / 100) : 0.45 + 0.4 * hs(k, 2); ga(da); c.lineWidth = 5; c.strokeStyle = rgba(NEU('#BDC6C0'), 0.25); c.beginPath(); c.arc(gx + 30, gy + 18, 14, 0, TAU); c.stroke(); c.strokeStyle = red; c.beginPath(); c.arc(gx + 30, gy + 18, 14, -Math.PI / 2, -Math.PI / 2 + TAU * v); c.stroke(); }
    });
    // the analyst, between the screens, stitching it all together by hand
    const fa = eo3(pr(u, DT + 0.2, DT + 0.8)) * a, hl = flash(u, PT(2));
    if (hl > 0) { const g = c.createRadialGradient(AN[0], AN[1] - 40, 0, AN[0], AN[1] - 40, 70); g.addColorStop(0, rgba(COL.amber, 0.45 * hl)); g.addColorStop(1, rgba(COL.amber, 0)); ga(fa); c.fillStyle = g; c.beginPath(); c.arc(AN[0], AN[1] - 40, 70, 0, TAU); c.fill(); }
    analystFigure(AN[0], AN[1], 40, fa, {});
    line(o.analyst, AN[0], AN[1] + 18, { size: 11, weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: fa });
  }
  function links(u, a) {
    LINKS.forEach(([p, q], i) => {
      const t0 = LK0 + 0.07 * i, f = eo3(pr(u, t0, t0 + 0.35)); if (f <= 0) return;
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = [lp(p[0], q[0], f), lp(p[1], q[1], f)];
      dashed([p, e], NEU('#C2CAC4'), 1.4, a * 0.9, [3, 3]);
      // a pulse runs up to the cut and stops there
      const k = pr(u, t0 + 0.5, t0 + 1.0); if (k > 0 && k < 1) dot(lp(p[0], m[0], k), lp(p[1], m[1], k), 2.6, '#FFFFFF', a, 2.4);
      const cf = Math.max(flash(u, t0 + 1.0) , flash(u, PT(2) + 0.03 * i));
      if (u > t0 + 0.3) { dot(m[0], m[1], 7, COL.bg, a); cross(m[0], m[1], 4 + 1.5 * cf, a, 2); if (cf > 0) ringAt(m[0], m[1], 8 + 10 * cf, COL.red, a * cf * 0.8, 1.2); }
    });
  }
  function pills(u, a) {
    const st = { size: 15, weight: 600, fam: SANS }, W = PILLS.map(s => tw(s, st) + 46), tot = W.reduce((x, y) => x + y, 0) + 14 * (PILLS.length - 1);
    let x = 800 - tot / 2;
    PILLS.forEach((s, i) => {
      const pa = eo3(pr(u, PT(i), PT(i) + 0.35)) * a, y = 712 + 12 * (1 - pa);
      if (pa > 0.003) {
        glass(x, y - 21, W[i], 38, 19, { alpha: pa, tint: COL.orange, tintA: 0.22, stroke: rgba(COL.orange, 0.9), top: NEU('#2A1C2A'), bot: NEU('#1A1220') });
        dot(x + 19, y - 2, 4, COL.orange, pa, 2.6); line(s, x + 32, y + 3, Object.assign({}, st, { color: '#FFFFFF', alpha: pa }));
      }
      x += W[i] + 14;
    });
  }
  // the whole picture at time u; o.tiles: true (all), false (none), 'svc' (only the services: the tools have left)
  function frame(u, o = {}) {
    const a = o.a === undefined ? 1 : o.a; if (a <= 0.003) return;
    withAlpha(a, () => {
      title(KICKER, HEADLINE, u, 0.5);
      xf(MAPX, () => {
        links(u, 1);
        for (const P of PANELS) panel(P, u, 1, o);
        dashboards(u, 1);
        pills(u, 1);
      });
    });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) { frame(u, { tiles: true }); },
    frame,
    // where a tool sits on the map (the centre of its icon), by name
    toolAt(name) { const t = ALL.find(x => x.name === name && !x.svc); if (!t) return null; const M = MAPX; return [M.ox + (t.x + t.w / 2 - M.ox) * M.s, M.oy + (t.y + 15 - M.oy) * M.s + M.dy, M.s, nameSz(t)]; },
    tile,
    // a tool's icon and name exactly as the map draws them (the first frame of its flight)
    toolOnMap(name, a = 1) { const t = ALL.find(x => x.name === name && !x.svc); if (!t) return; xf(MAPX, () => { const cx = t.x + t.w / 2;
      iconTile(t.key, cx, t.y + 15, 20, COL.fg, a); line(t.name, cx, t.y + 39, { size: nameSz(t), weight: 600, fam: SANS, color: COL.fg, align: 'center', alpha: a }); }); },
  };
  return libScene(raw, o, 0.6);
});
