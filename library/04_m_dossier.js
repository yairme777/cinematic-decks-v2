/* ===== LIB.dossier: "the dossier" (problem) =====
   Source: soc-platform-deck.html, S_DOSSIER ("Governance and audit spread").
   Looking straight down at a dark desk. An audit request slides in; an empty folder waits with eight slots, one per tool.
   Pages arrive from all four edges on a beat, each in its own layout (table, log, list, mail, JSON, steps) and its own
   timestamp format; stamps slam onto some of them (access has to be requested); the missing slots stay empty (the
   retention ran out). Then stillness over an incomplete file, with a very slow push.
   Proves: evidence for one audit question is spread over many tools and assembled by hand. Tempo: pages every 0.4 s, three
   stamp slams, then a still hold with a breath of motion (a 5 % push).
   Holds: 1 (the incomplete file, at L 9.8). Entry: 0.7 s.
   opts: pages ([8, slot order { tool, kind: 'table' | 'log' | 'list' | 'mail' | 'json' | 'steps', ts, stamp: true } or
         { tool, missing: true }]; pages arrive in order on the beat, stamps and missing slots follow),
         request ([4] the request's tag, two lines, its sender line), stamp ([2] the stamp's two words), expired (the missing
         slots' line), kicker, headline
   Usage: LIB.dossier({ request: ['Audit request', 'Show the full investigation', 'of incident 4127, end to end.', 'Requested by · Internal audit'] }) */
libModule('dossier', {
  name: 'The dossier', category: 'problem', proves: 'One audit question, many tools: evidence assembled by hand, some of it gone',
  best: 'Governance, audit and compliance, evidence collection, retention gaps, access to data across tools',
  opts: { pages: '[8 { tool, kind, ts, stamp } | { tool, missing: true }] the folder\'s slots', request: '[4] tag, two lines, sender',
          stamp: '[2] the stamp\'s words', expired: 'line on a missing slot', kicker: 'small line over the headline',
          headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'dossier',
    pages: [
      { tool: 'EDR', kind: 'table', ts: '2027-11-03 09:14 +04' },
      { tool: 'SIEM', kind: 'log', ts: '05:14:07Z', stamp: true },
      { tool: 'Identity', kind: 'list', ts: '11/03/2027 9:14 AM' },
      { tool: 'NDR', missing: true },
      { tool: 'Email', kind: 'mail', ts: 'Wed, 3 Nov 2027 09:14', stamp: true },
      { tool: 'Cloud', kind: 'json', ts: '"ts": 1825218847' },
      { tool: 'VPN', missing: true },
      { tool: 'SOAR', kind: 'steps', ts: 'run 77 · 03-11 05:14', stamp: true }],
    request: ['Audit request', 'Show the full investigation', 'of incident 4127, end to end.', 'Requested by · Internal audit'],
    stamp: ['Access', 'Requested'], expired: 'Retention expired',
    kicker: 'Governance and audit spread', headline: 'One audit question. Eight tools.' }, opts);
  const SL = i => [650 + (i % 4) * 212, 222 + Math.floor(i / 4) * 300], PW = 192, PH = 272;
  // the beat: pages every 0.4 s from 1.4 s, each from the next edge (top, right, bottom, left); stamps at 4.0 s + 0.35 s
  // apiece; the missing slots at 5.1 s + 0.3 s apiece
  const FROM = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const PAGES = (() => { let j = 0, s = 0, m = 0; return o.pages.slice(0, 8).map(p0 => {
    const p = Object.assign({}, p0);
    if (p.missing) { p.t = 5.1 + 0.3 * m++; return p; }
    p.from = FROM[j % 4]; p.t = 1.4 + 0.4 * j++; if (p.stamp) p.stamp = 4.0 + 0.35 * s++; return p; }); })();
  const RQ = o.request, L = 9.8;
  function page(p, x, y, rot, a) {
    c.save(); c.translate(x + PW / 2, y + PH / 2); c.rotate(rot); c.translate(-PW / 2, -PH / 2);
    ga(a * 0.5); c.fillStyle = NEU('#0C110D'); c.fillRect(6, 8, PW, PH);                     // a soft shadow on the desk
    ga(a); c.fillStyle = NEU('#E7EBE8'); c.fillRect(0, 0, PW, PH);
    ga(a); c.fillStyle = NEU('#2E3730'); c.fillRect(0, 0, PW, 26); icon(toolKey(p.tool) || 'soar', 16, 13, 14, NEU('#EAF1FB'), { alpha: a }); line(p.tool, 30, 17, Object.assign(mono(10, NEU('#EAF1FB'), 2), { alpha: a }));
    ga(a); c.fillStyle = NEU('#A0A4A1');
    if (p.kind === 'table') for (let r = 0; r < 9; r++) { c.fillRect(10, 40 + r * 22, 50, 6); c.fillRect(70, 40 + r * 22, 70, 6); c.fillRect(150, 40 + r * 22, 30, 6); }
    if (p.kind === 'log') for (let r = 0; r < 14; r++) c.fillRect(10, 38 + r * 14, 40 + 130 * hs(r, 3), 4);
    if (p.kind === 'list') for (let r = 0; r < 7; r++) { c.beginPath(); c.arc(16, 44 + r * 28, 4, 0, TAU); c.fill(); c.fillRect(28, 41 + r * 28, 60 + 80 * hs(r, 5), 6); }
    if (p.kind === 'mail') { for (let r = 0; r < 4; r++) c.fillRect(10, 40 + r * 16, 50 + 60 * hs(r, 2), 5); for (let r = 0; r < 8; r++) c.fillRect(10, 120 + r * 14, 170 * (0.6 + 0.4 * hs(r, 7)), 4); }
    if (p.kind === 'json') { line('{', 10, 48, Object.assign(mono(14, NEU('#68706A'), 0), { alpha: a })); for (let r = 0; r < 9; r++) c.fillRect(24 + 10 * (r % 3), 58 + r * 18, 60 + 70 * hs(r, 9), 5); line('}', 10, 232, Object.assign(mono(14, NEU('#68706A'), 0), { alpha: a })); }
    if (p.kind === 'steps') for (let r = 0; r < 6; r++) { c.strokeStyle = NEU('#A0A4A1'); c.lineWidth = 1.5; c.strokeRect(10, 40 + r * 34, 16, 16); c.fillRect(34, 46 + r * 34, 90 + 50 * hs(r, 4), 5); }
    line(p.ts || '', 10, PH - 12, Object.assign(mono(9, NEU('#48514A'), 0.5), { alpha: a }));
    c.restore();
  }
  function stamp(x, y, t, u) {
    if (u < t) return;
    const f = pr(u, t, t + 0.16), s = lp(1.5, 1, eo3(f)), a = pr(u, t, t + 0.06);
    c.save(); c.translate(x, y); c.rotate(-0.14); c.scale(s, s);
    ga(a * 0.92); c.strokeStyle = COL.red; c.lineWidth = 2.5; rrect(-78, -22, 156, 44, 4); c.stroke();
    // a lock
    ga(a); c.lineWidth = 2; c.beginPath(); c.arc(-56, -4, 6, Math.PI, 0); c.stroke(); c.fillStyle = COL.red; c.fillRect(-64, -4, 16, 12);
    line(o.stamp[0], -38, -4, Object.assign(mono(11, COL.red, 2, 700), { alpha: a })); line(o.stamp[1], -38, 12, Object.assign(mono(11, COL.red, 2, 700), { alpha: a }));
    c.restore();
  }
  function desk(u) {
    const g = c.createRadialGradient(1000, 470, 100, 1000, 470, 1100); g.addColorStop(0, NEU('#1E231F')); g.addColorStop(1, NEU('#0F1410'));
    ga(1); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    // the audit request
    const ra = eo3(pr(u, 0.6, 1.2)), rx = lp(-520, 96, ra);
    withAlpha(ra, () => {
      ga(1); c.fillStyle = NEU('#EBEFEC'); c.save(); c.translate(rx + 210, 380); c.rotate(-0.02); c.fillRect(-210, -120, 420, 240); c.restore();
      icon('audit', rx + 32, 292, 18, NEU('#39423B'), {}); line(RQ[0], rx + 48, 296, mono(11, NEU('#39423B'), 2.5));
      line(RQ[1], rx + 24, 350, { size: 22, weight: 600, color: NEU('#181D19') });
      line(RQ[2], rx + 24, 380, { size: 22, weight: 600, color: NEU('#181D19') });
      line(RQ[3], rx + 24, 460, mono(9, NEU('#68706A'), 1.5));
    });
    // the folder
    const fa = pr(u, 0.3, 0.9);
    ga(fa); c.fillStyle = NEU('#252A26'); rrect(626, 196, 860, 612, 8); c.fill(); ga(fa); c.strokeStyle = NEU('#3C453E'); c.lineWidth = 1.2; rrect(626, 196, 860, 612, 8); c.stroke();
    PAGES.forEach((p, i) => {
      const [x, y] = SL(i);
      ga(fa * 0.6); c.strokeStyle = NEU('#48514A'); c.lineWidth = 1; c.setLineDash([3, 4]); c.strokeRect(x, y, PW, PH); c.setLineDash([]);
      if (p.missing) {
        const ma = pr(u, p.t, p.t + 0.25); if (ma <= 0) return;
        dashed([[x, y], [x + PW, y], [x + PW, y + PH], [x, y + PH], [x, y]], COL.red, 2, ma, [6, 4]);
        cross(x + PW / 2, y + PH / 2 - 16, 12, ma, 2.6);
        icon(toolKey(p.tool) || 'vpn', x + PW / 2, y + PH / 2 - 62, 26, COL.grey, { alpha: ma }); line(p.tool, x + PW / 2, y + PH / 2 + 26, Object.assign(mono(11, COL.fg, 2), { align: 'center', alpha: ma }));
        line(o.expired, x + PW / 2, y + PH / 2 + 46, Object.assign(mono(10, COL.soft, 1.5), { align: 'center', alpha: ma }));
        return;
      }
      if (u < p.t) return;
      const e = eo3(pr(u, p.t, p.t + 0.42)), dx = p.from[0] * 1100 * (1 - e), dy = p.from[1] * 900 * (1 - e), rot = (hs(i, 3) - 0.5) * 0.06 + (1 - e) * 0.25 * (p.from[0] + p.from[1]);
      page(p, x + dx, y + dy, rot, 1);
      if (p.stamp) stamp(x + PW / 2, y + PH / 2, p.stamp, u);
    });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const s = lp(1, 1.05, eio2(pr(u, 5.6, L - 0.3)));       // the push settles 0.3 s before the hold (sub-pixel drift of the paper text read as motion)
      withAlpha(pr(u, 0.2, 0.7), () => xf({ s, ox: 1056, oy: 500 }, () => desk(u)));
      title(o.kicker, o.headline, u, 5.9, undefined, { y: 140 });
    },
  };
  return libScene(raw, o, 0.7);
});
