/* ===== LIB.fog: "into the fog" (problem) =====
   Source: soc-platform-deck.html, S_FOG ("07 · Different retention per tool").
   Five tracks of events, one per tool, stretch back into the past on a logarithmic time axis. A hunt travels back in
   time (the film's one right-to-left move, slowing as it goes, like walking into fog). Each track crumbles to dust
   where its retention ends. Far back, a clue in one track; the matching evidence in the others has expired.
   Proves: different retention per tool loses the trail. Tempo: slow push back, then a still hold on the verdict.
   Holds: 1 (the verdict, at L). Entry: 1.0 s.
   opts: tracks [{ n: name, r: retention in days }] (5; the clue sits on the last one, which must reach clueDays),
         clueDays, kicker, headline, hunt (the beam's label), clue (the clue chip), expired, kept (the verdict chips)
   Exports: trackPoints() (screen points of the surviving events at the last frame, for a neighbour to pick up).
   Usage: LIB.fog({ tracks: [{ n: 'EDR', r: 30 }, ...], headline: 'Half the trail is already gone.' }) */
libModule('fog', {
  name: 'Into the fog', category: 'problem', proves: 'Different retention per tool: the trail is gone when you need it',
  best: 'Data retention, log cost, threat hunting, investigations that reach back months',
  opts: { tracks: '[{ n, r }] five tools and their retention in days', clueDays: 'how far back the clue is (days)',
          kicker: 'small line over the headline', headline: '7 words or fewer', hunt: 'the beam label', clue: 'the clue chip',
          expired: 'chip where evidence is gone', kept: 'chip where it is still there' },
}, (opts) => {
  const o = Object.assign({ id: 'fog', tracks: [{ n: 'EDR', r: 30 }, { n: 'SIEM', r: 365 }, { n: 'NDR', r: 7 }, { n: 'Identity', r: 90 }, { n: 'Cloud', r: 365 }],
    clueDays: 270, kicker: 'Different retention per tool', headline: 'Half the trail is already gone.', hunt: 'Manual threat hunt',
    clue: 'Clue · 9 months ago', expired: 'Expired', kept: 'Still here' }, opts);
  const TR = o.tracks.slice(0, 5), CLUE = o.clueDays, KC = TR.length - 1;
  const TY = k => 330 + k * 90, X = t => 1350 - 330 * Math.log(1 + t / 2), L = 11.8;
  const H0 = 2.4, H1 = 7.4;
  const rest = u => restClock(u, [L], 0.8);                  // the dust settles into the hold (still at rest)
  const tBeam = u => 2 * (Math.exp(Math.log(1 + CLUE / 2) * eo3(pr(u, H0, H1))) - 1);
  const pan = u => Math.max(0, 820 - X(tBeam(u)));
  const EV = TR.map((_, k) => Array.from({ length: 150 }, (_, j) => 2 * (Math.exp(hs(k * 151 + j, 3) * Math.log(1 + 420 / 2)) - 1)));
  function tracks(u, P) {
    const fa = pr(u, 1.0, 1.6);
    TR.forEach((tr, k) => {
      const y = TY(k), xr = X(tr.r) + P, grow = eo3(pr(u, 1.0 + 0.08 * k, 2.2 + 0.08 * k)), xl = lp(X(0) + P, xr, grow);
      ga(fa); c.strokeStyle = COL.line; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0) + P, y); c.lineTo(xl, y); c.stroke();
      // events, uniform on screen (the time axis is logarithmic)
      ga(fa * 0.85); c.fillStyle = COL.cool;
      for (const t of EV[k]) { if (t > tr.r) continue; const x = X(t) + P; if (x < xl || x > 1700) continue; const h = 6 + 10 * hs(t * 7, k); c.fillRect(x - 0.75, y - h, 1.5, h * 2); }
      // the retention edge: the track crumbles into dust that drifts up and fades
      if (grow >= 1 && xr > -60 && xr < 1700) {
        for (let i = 0; i < 26; i++) {
          const ph = ((rest(u) * (0.35 + 0.3 * hs(i, k)) + hs(i, k * 9)) % 1), dx = -60 * hs(i, k + 4) - 30 * ph, dy = -70 * ph * (0.5 + hs(k, i));
          dot(xr + dx, y + dy + (hs(i, 2) - 0.5) * 10, 1.4 + hs(i, k) * 1.2, COL.cool, fa * (1 - ph) * 0.8);
        }
        dashed([[xr - 120, y], [xr - 10, y]], COL.cool, 1, fa * 0.25, [2, 6]);
        const passed = tBeam(u) > tr.r - 0.5 || u > H1;
        if (passed && tr.r < 365) { const lab = 'Retention · ' + tr.r + ' days', lw = tw(lab, mono(10, COL.soft, 1.2)) + 14;    // kept inside the frame as the edge pans off
          chip(lab, Math.min(xr + 10, 1480 - lw), y - 18, { size: 10, color: COL.soft, stroke: COL.dim, alpha: pr(u, 0, 0.3) * fa, ls: 1.2 }); }
      }
    });
  }
  function axis(u, P) {
    const a = pr(u, 1.6, 2.2);
    [[0, 'Now'], [7, '7 days'], [30, '30 days'], [90, '90 days'], [180, '6 months'], [270, '9 months'], [365, '12 months']].forEach(([t, s]) => {
      const x = X(t) + P; if (x < -100 || x > 1700) return;
      ga(a * 0.6); c.fillStyle = COL.dim; c.fillRect(x - 0.5, 250, 1, 470);
      line(s, x, 238, Object.assign(mono(10, COL.grey, 2), { align: 'center', alpha: a }));
    });
  }
  function beam(u, P) {
    if (u < H0) return;
    const x = X(tBeam(u)) + P, a = pr(u, H0, H0 + 0.3) * (1 - 0.5 * pr(u, H1 + 0.6, H1 + 1.4));
    const g = c.createLinearGradient(x - 40, 0, x + 40, 0); g.addColorStop(0, 'rgba(253,255,255,0)'); g.addColorStop(0.5, 'rgba(253,255,255,0.16)'); g.addColorStop(1, 'rgba(253,255,255,0)');
    ga(a); c.fillStyle = g; c.fillRect(x - 40, 260, 80, 460); ga(a * 0.8); c.fillStyle = '#FDFFFF'; c.fillRect(x - 0.75, 260, 1.5, 460);
    line(o.hunt, x, 744, Object.assign(mono(11, COL.fg, 2.5), { align: 'center', alpha: cl(a * 1.8) }));
  }
  function clue(u, P) {
    const ca = pr(u, H1 + 0.1, H1 + 0.4); if (ca <= 0) return;
    const x = X(CLUE) + P, yC = TY(KC);
    attackDot(x, yC, 6, ca, u);
    chip(o.clue, x + 16, yC + 30, { size: 10, color: COL.fg, stroke: COL.orange, alpha: ca, ls: 1.2 });
    // look for the same user, the same host, in the other tools at the same moment
    TR.map((_, k) => k).filter(k => k !== KC).reverse().forEach((k, j) => {
      const t0 = H1 + 0.6 + 0.3 * j, f = eo3(pr(u, t0, t0 + 0.35)); if (f <= 0) return;
      const y = TY(k); dashed([[x, yC - 8], [x, lp(yC - 8, y + 12, f)]], COL.soft, 1.2, 0.7, [3, 4]);
      if (f < 1) return;
      const gone = TR[k].r < CLUE, ra = pr(u, t0 + 0.35, t0 + 0.5);
      if (gone) { dashed([[x - 20, y - 13], [x + 20, y - 13], [x + 20, y + 13], [x - 20, y + 13], [x - 20, y - 13]], COL.red, 1.6, ra, [4, 3]); cross(x, y, 6, ra, 2); chip(o.expired, x + 28, y + 5, { size: 10, color: COL.fg, stroke: COL.red, alpha: ra, ls: 1.2 }); }
      else { ringAt(x, y, 9, COL.green, ra, 1.8); chip(o.kept, x + 28, y + 5, { size: 10, color: COL.fg, stroke: COL.green, alpha: ra, ls: 1.2 }); }
    });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const P = pan(u);
      axis(u, P); tracks(u, P); beam(u, P); clue(u, P);
      // the fog: the further back, the thicker
      const fog = pr(P, 0, 700), g = c.createLinearGradient(0, 0, 760, 0);
      g.addColorStop(0, rgba(NEU('#080807'), 0.82 * fog)); g.addColorStop(1, rgba(COL.bg, 0)); c.fillStyle = g;
      for (let b = 0; b < 24; b++) { const y0 = 150 + b * 27.5, m = Math.min(1, (b + 0.5) / 5, (24 - b - 0.5) / 5); ga(m); c.fillRect(0, y0, 760, 27.5); }
      TR.forEach((tr, k) => tchip(tr.n, 96, TY(k) + 4, { size: 11, color: COL.fg, alpha: pr(u, 1.0 + 0.08 * k, 1.4 + 0.08 * k), ls: 1.5 }));
      title(o.kicker, o.headline, u, H1 + 1.5);
    },
    trackPoints() { const P = pan(L), out = []; TR.forEach((tr, k) => EV[k].forEach(t => { if (t <= tr.r) { const x = X(t) + P; if (x > 0 && x < 1600) out.push([x, TY(k)]); } })); return out; },
  };
  return libScene(raw, o, 1.0);
});
