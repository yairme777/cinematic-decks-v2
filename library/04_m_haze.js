/* ===== LIB.haze: "into the haze" (problem; organic) =====
   The trail of evidence as a night landscape: time runs away from the camera into depth (near is now, the horizon is
   twelve months ago, on a log scale). Five tools are five lines of light across the terrain; each line dies where that
   tool's retention ends, its last stretch crumbling into sparks. The camera walks back in time, slowing, into a haze
   that thickens with distance. Nine months back, a clue glows on one line; a scan ripples across the land at that
   depth and finds the other tools' evidence already gone.
   Proves: different retention per tool: half the trail is gone when you need it (LIB.fog's point, as a landscape).
   Camera: a slow, decelerating dolly into depth (walking into fog: the only way back in time), a small tilt down at the
   clue (look closer). Tempo: slow, then a still hold. Look: terrain. Holds: 1 (L). Entry: 0.8 s dissolve.
   opts: tracks (5 x { n: name, r: retention days }; the clue is on the last, which must reach clueDays), clueDays,
         kicker, headline, clue, expired, kept
   Usage: LIB.haze({ tracks: [{ n: 'EDR', r: 30 }, ...] }) */
libModule('haze', {
  twin: 'fog', form: 'organic', name: 'Into the haze', category: 'problem', proves: 'Different retention per tool: the trail is gone when you need it',
  best: 'Data retention, log cost, threat hunting, investigations that reach back months (an organic alternative to the fog)',
  opts: { tracks: '[{ n, r }] five tools and their retention in days', clueDays: 'how far back the clue is (days)', kicker: 'small line',
          headline: '7 words or fewer', clue: 'the clue label', expired: 'where evidence is gone', kept: 'where it is still there' },
}, (opts) => {
  const o = Object.assign({ id: 'haze', look: 'terrain',
    tracks: [{ n: 'EDR', r: 30 }, { n: 'SIEM', r: 365 }, { n: 'NDR', r: 7 }, { n: 'Identity', r: 90 }, { n: 'Cloud', r: 365 }],
    clueDays: 270, kicker: 'Different retention per tool', headline: 'Half the trail is already gone.', clue: 'Clue · 9 months ago',
    expired: 'Expired', kept: 'Still here' }, opts);
  const TR = o.tracks.slice(0, 5), NT = TR.length, KC = NT - 1, L = 12.2;
  const WALK0 = 1.0, WALK1 = 7.6, CLUE = 7.0, SCAN = 7.8, TTL = 9.2;
  const rest = u => stillClock(u, [L], 0.9);
  const txtA = fa => pr(fa, 0.5, 0.56);                      // text in the haze is either readable or gone, never grey
  const Z = days => 3 + 52 * Math.log(1 + days / 2) / Math.log(1 + 366 / 2);   // log time into depth
  const ZC = Z(o.clueDays);
  const TX = (k, z) => lp(-4.4, 4.4, k / (NT - 1)) * (1 - 0.3 * z / 60) + 0.35 * Math.sin(z * 0.11 + k * 1.7);   // tracks meander, converge a little
  const H = (x, z) => -1.25 * Math.max(0, fbm2(x * 0.07 + 3.1, z * 0.05) + 0.1) - 0.1 * noise2(x * 0.35, z * 0.35);
  const camK = u => { const e = eo3(pr(u, WALK0, WALK1)), tz = lp(10, ZC - 4.5, e), dip = eio2(pr(u, CLUE - 0.4, SCAN + 0.6));
    return { t: [0.3 * Math.sin(u * 0.2) * (1 - pr(u, WALK1 - 1, WALK1)), -0.4, tz], d: lp(19, 14, e), p: lp(0.3, 0.4, dip), y: 0, f: 1150 }; };
  const MARKS = [[7, '7 days'], [30, '30 days'], [90, '90 days'], [180, '6 months'], [365, '12 months']];
  function draw(u) {
    const ru = rest(u), cm = orbitCam(camK(Math.min(u, L))), a = pr(u, 0, 0.7), camZ = cm.pos[2];
    // the land: ridge lines into the haze; the month marks are faint glowing contours across it
    ridges(cm, { x0: -18, x1: 18, z0: Math.max(1, camZ + 2), z1: camZ + 46, rows: 44, cols: 84, h: H, fog: 44, col: COL.soft, a: 0.42 * a, lw: 1,
      glowAt: (x, z) => MARKS.reduce((g, [d]) => Math.max(g, 0.35 * cl(1 - Math.abs(z - Z(d)) / 0.5)), 0), glowCol: COL.soft });
    // the five tracks: lines of light on the land, alive up to each tool's retention, dark (dashed) beyond
    for (let k = 0; k < NT; k++) {
      const zEnd = Z(TR[k].r), grow = eo3(pr(u, 0.5 + 0.1 * k, 2.0 + 0.1 * k)), lit = [], dark = [];
      for (let z = Math.max(0.5, camZ + 1.5); z < camZ + 50; z += 0.35) { const x = TX(k, z), p = cm.P([x, H(x, z) - 0.03, z]); if (!p) continue; (z <= Math.min(zEnd, lp(camZ, camZ + 50, grow)) ? lit : dark).push([p[0], p[1], p[2], z]); }
      const fogA = p => cl(1 - (p[2] - 2) / 44);
      for (let i = 1; i < lit.length; i++) { const p = lit[i - 1], q = lit[i], fa = fogA(q) * a; if (fa <= 0.01) continue;
        c.save(); c.globalCompositeOperation = 'lighter'; ga(fa * 0.35); c.strokeStyle = COL.teal; c.lineWidth = 7 * cl(9 / p[2], 0.3, 1.4); c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
        ga(fa); c.strokeStyle = mix(COL.teal, '#FFFFFF', 0.45); c.lineWidth = 2.2 * cl(9 / p[2], 0.4, 1.4); c.stroke(); c.restore(); }
      if (dark.length > 1 && grow >= 1) dashed(dark.filter((_, i) => i % 2 === 0).map(p => [p[0], p[1]]), COL.dim, 1, a * 0.35, [2, 7]);
      // the retention edge: sparks rise and fade where the light dies
      const zE = zEnd, xE = TX(k, zE), pE = cm.P([xE, H(xE, zE), zE]);
      if (pE && grow >= 1 && TR[k].r < 365) { const fa = cl(1 - (pE[2] - 2) / 44) * a;
        for (let i = 0; i < 22; i++) { const ph = (ru * (0.3 + 0.25 * hs(i, k)) + hs(i, k * 7)) % 1, q = cm.P([xE + (hs(i, k + 2) - 0.5) * 0.9, H(xE, zE) - ph * 1.6, zE - hs(i, k + 5) * 1.2]); if (q) dot(q[0], q[1], 1.3, COL.brandHi, fa * (1 - ph) * 0.9, 2); }
        if (u > 2.4) line('Retention · ' + TR[k].r + ' days', pE[0], pE[1] - 18, { size: cl(Math.round(150 / pE[2] * 1.6), 12, 15), weight: 500, fam: SANS, color: COL.soft, align: 'center', alpha: txtA(fa) * pr(u, 2.4, 2.9) }); }
      // the tool's name under its own line, where the line crosses the bottom of the frame
      const all = lit.concat(dark); let best = null; for (const p of all) if (p[1] < 860 && (!best || Math.abs(p[1] - 740) < Math.abs(best[1] - 740))) best = p;
      if (best) tchip(TR[k].n, cl(best[0], 330, 1530), 818, { size: 13, align: 'center', hue: COL.teal, alpha: a * pr(u, 1.0 + 0.1 * k, 1.5 + 0.1 * k), ls: 0.3 });
    }
    // month marks: labels at the left edge of each contour
    MARKS.forEach(([d, s]) => { const z = Z(d), p = cm.P([-12.5, H(-12.5, z), z]); if (!p || p[2] < 2) return; const fa = cl(1 - (p[2] - 2) / 44) * a; line(s, p[0], p[1] - 8, { size: cl(Math.round(170 / p[2] * 1.4), 12, 15), weight: 500, fam: SANS, color: COL.soft, alpha: txtA(fa) * pr(u, 1.6, 2.2) }); });
    // the clue, nine months back, and the scan across the land at that depth
    const ca = pr(u, CLUE, CLUE + 0.4);
    if (ca > 0) {
      const xC = TX(KC, ZC), pC = cm.P([xC, H(xC, ZC) - 0.1, ZC]);
      if (pC) { lightPool(pC[0], pC[1], 90, COL.orange, ca * 0.8, 0.45); attackDot(pC[0], pC[1], 8, ca, ru, 1.0); chip(o.clue, pC[0] + 18, pC[1] + 30, { size: 12, color: COL.fg, stroke: COL.orange, alpha: ca, ls: 0.4 }); }
      const sc = eo3(pr(u, SCAN, SCAN + 1.4));
      if (sc > 0) {                                             // a ring of light spreading across the land at the clue's depth
        const ring = []; for (let i = 0; i <= 60; i++) { const x = lp(xC - 16 * sc, xC + 16 * sc, i / 60), q = cm.P([x, H(x, ZC) - 0.05, ZC]); if (q) ring.push(q); }
        if (ring.length > 1) ribbonPath(ring, 2, COL.soft, (1 - 0.6 * sc) * 0.8, { glow: 6 });
        for (let k = 0; k < NT; k++) { if (k === KC) continue; const x = TX(k, ZC); if (Math.abs(x - xC) > 16 * sc) continue;
          const q = cm.P([x, H(x, ZC), ZC]); if (!q) continue; const ra = pr(u, SCAN + 0.25 + 0.12 * k, SCAN + 0.6 + 0.12 * k), gone = TR[k].r < o.clueDays;
          const ly = k % 2 ? q[1] - 22 : q[1] + 34;              // alternate above and below so neighbours never touch
          if (gone) { cross(q[0], q[1], 7, ra, 2); chip(o.expired, q[0], ly, { size: 12, color: COL.fg, stroke: COL.red, alpha: ra, ls: 0.4, align: 'center' }); }
          else { ringAt(q[0], q[1], 10, COL.green, ra, 2); chip(o.kept, q[0], ly, { size: 12, color: COL.fg, stroke: COL.green, alpha: ra, ls: 0.4, align: 'center' }); } }
      }
    }
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.8);
});
