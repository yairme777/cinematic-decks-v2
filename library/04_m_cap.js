/* ===== LIB.cap: "the cap" (problem) =====
   Source: soc-platform-deck.html, S_CAP ("09 · Visibility capped by licence").
   The SIEM's ingest, as a gauge: the onboarded sources stream in and fill it to the licensed EPS. Then the sources the
   SOC most needs (business applications, DNS, DHCP, the domain controllers, PAM) try to connect and stop at the cap: not
   onboarded. A boundary closes round them: outside the SOC's view. The attack walks through exactly those systems, and
   nothing alerts. Nobody has tested it either: there is no breach simulation to find the gap.
   No EPS figure is given: the gauge reads a share of the licence, which is the point (say so in the notes).
   Proves: a licence cap leaves the SOC blind exactly where the attack goes. Tempo: sources connect one by one, the cap
   bites, the attack walks through; locked-off camera. Holds: 1 (the verdict, at L). Entry: 0.7 s.
   opts: onboarded [[name, iconKey]] (6, left column), blocked [[name, iconKey]] (5, right column), hops (indices into
         blocked the attack walks through, in order), core (the gauge's label), unit (under the percentage),
         onStatus, waitStatus, capStatus (source status lines), capLabel (the barrier chip), noAlert, outside (the
         boundary label), untested (the closing chip), kicker, headline (string or two lines)
   Usage: LIB.cap({ blocked: [['ERP', 'waf'], ['DNS', 'ndr'], ...], headline: ['Capped by licence.', 'Blind where it matters.'] }) */
libModule('cap', {
  name: 'The cap', category: 'problem', proves: 'Visibility capped by licence: the sources that matter are never onboarded',
  best: 'SIEM licensing by EPS or volume, ingest cost, visibility gaps, breach and attack simulation',
  opts: { onboarded: '[[name, iconKey]] six sources that fit under the cap', blocked: '[[name, iconKey]] five sources stopped at the cap',
          hops: 'indices into blocked: the attack\'s path', core: 'the gauge\'s label', unit: 'line under the percentage',
          onStatus: 'status of an onboarded source', waitStatus: 'status before it tries', capStatus: 'status when stopped',
          capLabel: 'the barrier chip', noAlert: 'label at each attack step', outside: 'the boundary label',
          untested: 'the closing chip', kicker: 'small line over the headline', headline: 'one or two lines, 7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'cap',
    onboarded: [['Endpoints', 'edr'], ['Firewalls', 'firewall'], ['Email', 'email'], ['Web proxy', 'casb'], ['Cloud', 'cloud'], ['Identity provider', 'identity']],
    blocked: [['Business apps', 'waf'], ['DNS', 'ndr'], ['DHCP', 'ndr'], ['Domain controllers', 'identity'], ['PAM', 'pam']],
    hops: [0, 1, 3, 4], core: 'SIEM ingest', unit: 'of licensed EPS', onStatus: 'Onboarded', waitStatus: 'Waiting to onboard',
    capStatus: 'Not onboarded · EPS cap', capLabel: 'Licence cap', noAlert: 'No alert', outside: 'Outside the SOC’s view',
    untested: 'Never tested · No breach simulation', kicker: 'Visibility capped by licence',
    headline: ['Capped by licence.', 'Blind where it matters.'] }, opts);
  const pick = (arr, i, d) => (arr && arr[i] !== undefined ? arr[i] : d);
  const IN = Array.from({ length: 6 }, (_, i) => pick(o.onboarded, i, ['Source ' + (i + 1), 'server']));
  const OUT = Array.from({ length: 5 }, (_, i) => pick(o.blocked, i, ['Source ' + (i + 7), 'server']));
  const CX = 800, CY = 470, R = 118, L = 11.6;
  const LX = 120, LW = 214, LY = i => 300 + 70 * i, RX = 1250, RW = 222, RY = i => 330 + 70 * i;
  const CONN = i => 1.0 + 0.32 * i, TRY = i => 4.3 + 0.36 * i, BOUND = 6.3, ATK = 6.9, BREACH = 9.0, TTL = 8.4;
  const HOPS = (o.hops || [0, 1, 3, 4]).filter(i => i >= 0 && i < 5), HOP_T = k => ATK + 0.55 * k;
  const rest = u => restClock(u, [L], 0.8);                  // streams, rings and the attack's pulse slow to rest into the hold
  const bez = (p0, p1, p2, p3, t) => { const a = 1 - t; return [a * a * a * p0[0] + 3 * a * a * t * p1[0] + 3 * a * t * t * p2[0] + t * t * t * p3[0], a * a * a * p0[1] + 3 * a * a * t * p1[1] + 3 * a * t * t * p2[1] + t * t * t * p3[1]]; };
  const inPath = i => { const y = LY(i); return [[LX + LW, y], [LX + LW + 170, y], [CX - R - 150, CY + (y - CY) * 0.25], [CX - R - 16, CY + (y - CY) * 0.12]]; };
  const outPath = i => { const y = RY(i); return [[RX, y], [RX - 150, y], [CX + R + 170, CY + (y - CY) * 0.4], [CX + R + 36, CY + (y - CY) * 0.3]]; };
  function src(x, y, w, nm, key, a, status, stCol, hl) {
    if (a <= 0.003) return;
    glass(x, y - 27, w, 54, 11, { alpha: a, shadow: 16, stroke: hl ? rgba(stCol, 0.7) : rgba(NEU('#C5CCC7'), 0.45) });
    iconTile(key, x + 28, y, 30, COL.fg, a);
    line(nm, x + 52, y - 3, { size: 15, weight: 600, fam: DISP, color: COL.fg, alpha: a });
    if (status) line(status, x + 52, y + 15, { size: 11, weight: 600, fam: SANS, color: stCol, alpha: a });
  }
  function draw(u) {
    const ca = eo3(pr(u, 0.4, 1.2));
    // how full the ingest is: each onboarded source adds its share; the last one takes it to the licence
    const fill = IN.reduce((s, _, i) => s + eo3(pr(u, CONN(i) + 0.4, CONN(i) + 1.0)) / IN.length, 0), capped = fill > 0.995;
    const bump = OUT.reduce((m, _, i) => Math.max(m, u >= TRY(i) + 0.55 ? 1 - pr(u, TRY(i) + 0.55, TRY(i) + 0.95) : 0), 0);
    // the core: ambient light, dotted rings, the gauge (a dashboard radial), the SIEM in the middle
    if (ca > 0) {
      const g = c.createRadialGradient(CX, CY, 0, CX, CY, R * 1.6); g.addColorStop(0, rgba(NEU('#3A413C'), 0.5)); g.addColorStop(1, rgba(NEU('#181E19'), 0));
      ga(ca); c.fillStyle = g; c.beginPath(); c.arc(CX, CY, R * 1.6, 0, TAU); c.fill();
      dotRings(CX, CY, 46, R - 26, 4, ca * 0.32, { gap: 10, rot: u * 0.03 });
      ticks(CX, CY, R + 14, 100, 4, ca * 0.6, NEU('#9EA5A0'), -Math.PI / 2);
      gauge(CX, CY, R, fill, ca, { lw: 10, c0: mix(COL.teal, '#000000', 0.5), c1: capped ? mix(COL.red, '#FFFFFF', 0.2 * bump) : COL.teal, head: capped ? COL.red : COL.teal, track: rgba(NEU('#9BA29D'), 0.22) });
      iconTile('siem', CX, CY - 46, 32, COL.fg, ca);
      num(Math.round(fill * 100) + '%', CX, CY + 22, { size: 46, weight: 300, align: 'center', alpha: ca, color: capped ? mix(COL.red, '#FFFFFF', 0.45) : COL.fg });
      line(o.unit, CX, CY + 48, { size: 13, weight: 500, fam: SANS, color: COL.soft, align: 'center', alpha: ca });
      line(o.core, CX, CY + R + 46, { size: 15, weight: 600, fam: DISP, color: COL.fg, align: 'center', alpha: ca });
    }
    // the onboarded sources, streaming in
    IN.forEach(([nm, key], i) => {
      const a = eo3(pr(u, 0.6 + 0.08 * i, 1.0 + 0.08 * i)), on = pr(u, CONN(i), CONN(i) + 0.5);
      if (on > 0) {
        const P = inPath(i), pts = []; for (let k = 0; k <= 40; k++) pts.push(bez(...P, k / 40 * on));
        glowLine(pts, NEU('#B9C0BB'), 1.6, 0.8, 2.6);
        if (on >= 1) for (let j = 0; j < 4; j++) { const f = ((u * 0.7 + j / 4 + hs(i, 3)) % 1), q = bez(...P, f); dot(q[0], q[1], 2.4, j % 2 ? COL.teal : '#FFFFFF', Math.sin(Math.PI * f), 2.4); }
      }
      src(LX, LY(i), LW, nm, key, a, on >= 1 ? o.onStatus : null, mix(COL.green, '#FFFFFF', 0.35), false);
    });
    // the cap: a barrier on the far side of the gauge, lit each time a new source runs into it
    if (capped) {
      const ba = pr(u, TRY(0) + 0.4, TRY(0) + 0.7);
      sectorGlow(CX, CY, R + 8, R + 52, 0, 0.75, COL.red, ba * (0.45 + 0.55 * bump));
      glowLine(Array.from({ length: 25 }, (_, k) => { const t = -0.75 + 1.5 * k / 24; return [CX + (R + 36) * Math.cos(t), CY + (R + 36) * Math.sin(t)]; }), COL.red, 2.4, ba, 2.8 + 2 * bump);
      if (ba > 0) tchip(o.capLabel, CX + (R + 52) * Math.cos(-0.95) + 6, CY + (R + 52) * Math.sin(-0.95) - 6, { size: 12, color: COL.fg, hue: COL.red, key: 'lock', ls: 0.6, alpha: ba });
    }
    // the sources the SOC needs: each tries to connect, and stops at the cap
    OUT.forEach(([nm, key], i) => {
      const a = eo3(pr(u, 3.6 + 0.08 * i, 4.0 + 0.08 * i)), t0 = TRY(i), go = pr(u, t0, t0 + 0.55), blocked = u >= t0 + 0.55;
      if (go > 0) {
        const P = outPath(i);
        if (!blocked) { const q = bez(...P, eio2(go)); const pts = []; for (let k = 0; k <= 30; k++) pts.push(bez(...P, k / 30 * eio2(go))); glowLine(pts, NEU('#CFD6D1'), 1.4, 0.6, 2); dot(q[0], q[1], 3, '#FFFFFF', 1, 2.6); }
        else { const pts = []; for (let k = 0; k <= 30; k++) pts.push(bez(...P, k / 30)); dashed(pts, mix(COL.red, '#FFFFFF', 0.2), 1.3, 0.75, [4, 5]);
          const e = P[3], fl = 1 - pr(u, t0 + 0.55, t0 + 0.95); cross(e[0] + 8, e[1], 5 + 3 * fl, 1, 2); if (fl > 0) ringAt(e[0] + 8, e[1], 8 + 18 * (1 - fl), COL.red, fl, 1.4); }
      }
      const hk = HOPS.indexOf(i), hit = hk >= 0 && u >= HOP_T(hk);
      src(RX, RY(i), RW, nm, key, a, blocked ? o.capStatus : a > 0 ? o.waitStatus : null, blocked ? mix(COL.red, '#FFFFFF', 0.3) : COL.soft, blocked);
      if (hit) { const ga_ = pr(u, HOP_T(hk) + 0.1, HOP_T(hk) + 0.35); line(o.noAlert, RX - 36, RY(i) - 8, { size: 12, weight: 600, fam: SANS, color: COL.soft, align: 'right', alpha: ga_ * 0.95 }); }
    });
    // the boundary: everything in it is outside the SOC's view
    const bd = eo3(pr(u, BOUND, BOUND + 0.6));
    if (bd > 0) {
      const x0 = RX - 22, y0 = RY(0) - 64, w = RW + 44, h = RY(4) - RY(0) + 102;
      ga(bd * 0.06); c.fillStyle = COL.red; rrect(x0, y0, w, h, 18); c.fill();
      c.setLineDash([6, 6]); ga(bd * 0.9); c.strokeStyle = rgba(COL.red, 0.85); c.lineWidth = 1.5; rrect(x0, y0, w, h, 18); c.stroke(); c.setLineDash([]);
      line(o.outside, x0 + 18, y0 + 24, { size: 13, weight: 600, fam: SANS, color: mix(COL.red, '#FFFFFF', 0.4), alpha: bd });
      // no breach simulation: nobody has looked for this gap
      const ba = pr(u, BREACH, BREACH + 0.35);
      if (ba > 0) tchip(o.untested, x0 + w / 2, y0 + h + 32, { size: 13, color: COL.fg, hue: COL.red, key: 'alert', align: 'center', ls: 0.5, alpha: ba });
    }
    // the attack: in through the first blocked system, then the next ones. Every step on a system the SOC cannot see
    if (u >= ATK - 0.4 && HOPS.length) {
      const pts = [[RX + RW - 30, RY(0) - 96]].concat(HOPS.map(i => [RX + 28, RY(i)]));
      const k = (u - (ATK - 0.4)) / 0.55, n = Math.min(pts.length - 1, Math.floor(k)), f = eio3(cl(k - n)), trail = [];
      for (let j = 0; j <= n && j < pts.length - 1; j++) { const e = j < n ? 1 : f; for (let s = 0; s <= 12; s++) { const t = s / 12 * e; trail.push([lp(pts[j][0], pts[j + 1][0], t) - 34 * Math.sin(Math.PI * t), lp(pts[j][1], pts[j + 1][1], t)]); } }
      if (trail.length > 1) glowLine(trail, COL.orange, 2.2, 0.95, 3);
      const p = trail.length ? trail[trail.length - 1] : pts[0]; attackDot(p[0], p[1], 6, pr(u, ATK - 0.4, ATK - 0.2), u, 0.9);
    }
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      draw(rest(u));
      title(o.kicker, o.headline, u, TTL);
    },
  };
  return libScene(raw, o, 0.7);
});
