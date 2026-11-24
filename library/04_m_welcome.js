/* ===== LIB.welcome: "the arch" (opener) =====
   Source: the soc-platform deck's welcome (item 30_welcome), already ported to this engine. 7.5 s, 1 hold.
   Message: this meeting is about passing through today's SOC to the modern one, framed by the arch.
   Wake:     a far arch glows at the end of a corridor of glass arches; the camera is nearly still (0.5 s, calm).
   Wind-up:  the camera eases back a half unit (0.4 s), then surges forward through arch after arch (fast: feeling, no
             facts; a chase, each arch left behind is a tool left behind). Each brand-coloured arch flashes as it passes.
   Arrive:   the camera brakes over about two seconds and stops before the last arch, which lights in gold (arrival;
             platinum under a gold or saffron brand, so it still stands out from the corridor).
   HOLD:     your logo (if one is embedded) on the dark, the headline, one line, the presenter. The camera is still.
   Logos are transparent images from window.__LG: build_deck.py, film_page.py and build_gallery.py embed one with
   --logo FILE (key 'logo'); with none embedded the row is left out and the words rise 60 px into its place, so the
   block sits centred in the arch (with a logo they keep their places). Never a customer's logo in the skill.
   Holds: 1 (L). Entry: 0.6 s dissolve (a film usually opens on it).
   opts: headline, subline, presenter, role, logos (keys of window.__LG, default ['logo'])
   Usage: LIB.welcome({ headline: 'The modern SOC', presenter: 'Your name', role: 'Your role' }) */
libModule('welcome', {
  name: 'The arch', category: 'opener', proves: 'Welcome: through a corridor of arches to the title and the presenter (and your logo, if one is embedded)',
  best: 'The first item of any deck: the meeting title, the presenter, your own logo (optional)',
  opts: { headline: 'the meeting title', subline: 'one line under it', presenter: 'the presenter\'s name', role: 'their role',
          logos: 'logo keys (window.__LG), default [\'logo\'] (embedded with --logo)' },
}, (opts) => {
  const o = Object.assign({ id: 'welcome', headline: 'The modern SOC', subline: 'The problem, and the answer',
    presenter: 'Presenter name', role: 'Role · Team', logos: ['logo'] }, opts);
  const L = 7.5, HOLDS = [L];
  // the arrival: gold, unless the brand reads close to gold (CIEDE2000 under 20: a gold or saffron brand); then platinum, so
  // the last arch still stands out from the corridor. Emerald, glacier and the triad keep the gold
  const [GOLD, GOLD_HI] = DE00('#B5975A', COL.teal) >= 20 ? ['#B5975A', '#D9BC7C'] : ['#C9D1DA', '#EEF2F7'], TEAL = COL.teal;
  const N = 9, GAP = 5.2, Z0 = -1, ZC0 = -6.5, ZC1 = Z0 + (N - 1) * GAP + 2.0, ZF = ZC1 + 15.5;
  const R1 = 3.3, H1 = 2.2, RF = 5.4, HF = 2.6;         // teal arches: half width, side height; the last arch is bigger
  const EYE = -2.0, F = 1100, CX = 772, CY = 525;
  const T_WIND = 0.5, T_GO = 0.9, T_STOP = 5.4, T_TXT = 4.6;
  const PASS_D = 6.5, FL_UP = 0.03, FL_DN = 0.12;      // an arch flashes as it sweeps past the frame edge (PASS_D ahead of the lens), 0.15 s in all
  const flow = u => restClock(u, HOLDS, 1.6);        // the motes and the gold arch's breathing ease to rest over 1.6 s before the hold
  const archPts = (z, r, h, n = 30, mirror = false) => {
    const s = mirror ? -1 : 1, pts = [[-r, 0, z]];
    pts.push([-r, -h * s, z]);
    for (let i = 0; i <= n; i++) { const a = Math.PI - Math.PI * i / n; pts.push([r * Math.cos(a), -(h + r * Math.sin(a)) * s, z]); }
    pts.push([r, 0, z]);
    return pts;
  };
  // camera z over time: still, a wind-up back, a long surge that brakes into arrival, a last slow drift to rest
  const camZ = u => {
    const back = 0.5 * Math.sin(Math.PI * pr(u, T_WIND, T_GO)) * (u < T_GO ? 1 : 0);
    const wake = 0.35 * eo2(pr(u, 0, T_WIND));
    const surge = (ZC1 - ZC0 - 0.35) * (u < T_GO ? 0 : eio3(pr(u, T_GO, T_STOP)));
    const end = 0.3 * eo2(pr(u, T_STOP, L - 1.0)) + 0.5 * eio2(pr(u, L, L + 1.2));      // the camera has arrived a second before the hold
    return ZC0 + wake - back + surge + end;
  };
  // the time at which the camera is PASS_D short of each teal arch (camZ rises monotonically after T_GO): a pure function of the schedule
  const passT = z => { let a = T_GO, b = T_STOP + 2; if (z - camZ(b) > PASS_D) return Infinity; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (z - camZ(m) > PASS_D) a = m; else b = m; } return (a + b) / 2; };
  const PT = Array.from({ length: N }, (_, i) => passT(Z0 + i * GAP));
  const flashAt = (i, u) => { const x = u - PT[i]; return x < -FL_UP || x > FL_DN ? 0 : x < 0 ? eo2(1 + x / FL_UP) : 1 - eio2(x / FL_DN); };
  const camX = u => 0.55 * Math.sin(u * 0.55) * (1 - pr(u, T_STOP - 1.5, T_STOP + 0.6)) * (1 - pr(u, L, L + 0.1));
  const camYaw = u => -0.045 * Math.sin(u * 0.55 + 0.4) * (1 - pr(u, T_STOP - 1.5, T_STOP + 0.6));
  const logo = k => { const im = typeof window !== 'undefined' && window.__LG && window.__LG[k]; return im && im.complete && im.naturalWidth ? im : null; };
  const embedded = k => typeof window !== 'undefined' && !!(window.__LG && window.__LG[k]);
  const NOLOGO_LIFT = 60;
  const fogA = d => cl((74 - d) / 52);

  function world(u, cm, a, fl) {
    const z0 = cm.pos[2];
    // floor: two rails and cross ticks, receding
    for (const x of [-2.6, 2.6]) { const pts = []; for (let z = z0 + 0.6; z < z0 + 70; z += 2.5) pts.push([x, 0, z]); path3(cm, pts, mix(TEAL, NEU('#101511'), 0.45), 1.1, 0.5 * a); }
    for (let z = Math.ceil((z0 + 1) / 2.6) * 2.6; z < z0 + 66; z += 2.6) {
      const p = cm.P([-6, 0, z]), q = cm.P([6, 0, z]); if (!p || !q) continue;
      const fa = fogA(p[2]) * 0.34 * a; if (fa < 0.02) continue;
      ga(fa); c.strokeStyle = NEU('#8A948C'); c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    }
    // the arches, far to near; each lights as the camera nears it, then is left behind
    for (let i = N - 1; i >= 0; i--) {
      const z = Z0 + i * GAP, d = z - z0; if (d < 0.5) continue;
      const near = 1 - cl((d - 3) / 16), lit = 0.28 + 0.72 * near * near;
      const fa = fogA(d) * a * (0.35 + 0.65 * lit);
      const pts = archPts(z, R1, H1), inner = archPts(z, R1 - 0.42, H1 - 0.12), mir = archPts(z, R1, H1, 30, true);
      const fx = flashAt(i, u);                      // the pass-flash: brighter, thicker, a wider glow, for ~0.15 s
      path3(cm, pts, mix(mix(TEAL, COL.brandHi, near * 0.5), '#FDFFFF', fx * 0.85), 2.2 + 2.4 * fx, lp(fa, a, fx), 3.2 + 6 * fx);
      path3(cm, inner, mix(TEAL, COL.brandHi, fx * 0.7), 1.2 + 1.2 * fx, lp(fa * 0.6, a * 0.9, fx));
      path3(cm, mir, TEAL, 1.2, fa * 0.16);
    }
    // the last arch: gold (or platinum), two concentric lines, lit as the camera arrives
    {
      const d = ZF - z0, ign = 0.32 + 0.68 * eo2(pr(u, 3.1, T_STOP)), fa = fogA(d) * a * ign;
      const ph = 0.5 + 0.5 * Math.sin(fl * 1.4);
      path3(cm, archPts(ZF, RF, HF, 44), GOLD_HI, 2.6, fa, 4 + 1.2 * ph);
      path3(cm, archPts(ZF, RF - 0.5, HF - 0.1, 44), GOLD, 1.5, fa * 0.8);
      path3(cm, archPts(ZF, RF, HF, 44, true), GOLD, 1.2, fa * 0.2);
    }
    // motes in the corridor (hashed, drifting on the rest clock)
    for (let i = 0; i < 90; i++) {
      const x = (hs(i, 1) - 0.5) * 15, y = -hs(i, 2) * 8.5, z = z0 + 3 + ((hs(i, 3) * 60 - fl * (0.3 + 0.4 * hs(i, 4))) % 60 + 60) % 60;
      const p = cm.P([x, y, z]); if (!ok3(p)) continue;
      ga(fogA(p[2]) * 0.55 * a * (0.5 + 0.5 * hs(i, 5))); c.fillStyle = hs(i, 6) > 0.8 ? GOLD_HI : NEU('#C8CFC9'); c.beginPath(); c.arc(p[0], p[1], 0.9 + 1.2 * hs(i, 7), 0, TAU); c.fill();
    }
  }

  function words(u) {
    const tIn = T_TXT, tOut = L;
    // with no logo embedded, the words and their scrim rise by NOLOGO_LIFT into the logo row's band, so the block sits centred
    // in the arch instead of under an empty dome; with a logo (embedded, decoded or not) everything stays where it was
    const dy = o.logos.some(embedded) ? 0 : -NOLOGO_LIFT;
    // a quiet scrim keeps the text clear of the arch lines behind it
    const sc = eo2(pr(u, tIn - 0.4, tIn + 0.6)) * (1 - ei2(pr(u, tOut, tOut + 0.5)));
    if (sc > 0.01) { const g = c.createRadialGradient(CX, 450 + dy, 40, CX, 450 + dy, 400); g.addColorStop(0, rgba(COL.bg, 0.78)); g.addColorStop(0.65, rgba(COL.bg, 0.5)); g.addColorStop(1, rgba(COL.bg, 0)); ga(sc); c.fillStyle = g; c.fillRect(CX - 440, 40 + dy, 880, 740); }
    // the logo row (the --logo image, if any); the row's own width is centred on CX, so it sits true under the arch
    const lx = eo3(pr(u, tIn, tIn + 0.9)) * (1 - ei2(pr(u, tOut, tOut + 0.45)));
    const rise = (1 - eo3(pr(u, tIn, tIn + 0.9))) * 26 + ei2(pr(u, tOut, tOut + 0.45)) * -40;
    const row = o.logos.map(k => [k, 32]).map(([k, h]) => { const im = logo(k); return im && { im, h, w: h * im.naturalWidth / im.naturalHeight }; }).filter(Boolean);
    const SEP = 52, tot = row.reduce((s, r) => s + r.w, 0) + SEP * (row.length - 1), CY0 = 303;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (lx > 0.01) {
      let x = CX - tot / 2;
      row.forEach((r, i) => {
        ga(lx); c.drawImage(r.im, x, CY0 - r.h / 2 + rise, r.w, r.h); x += r.w;
        if (i < row.length - 1) { ga(lx * 0.7); c.strokeStyle = COL.line; c.lineWidth = 1; c.beginPath(); c.moveTo(x + SEP / 2, CY0 - 24 + rise); c.lineTo(x + SEP / 2, CY0 + 24 + rise); c.stroke(); x += SEP; }
      });
    }
    mtext(o.headline, CX, 452 + dy, { size: 78, weight: 500, fam: DISP, ls: -1.4, t0: tIn + 0.4, t1: tOut, st: 0.09, align: 'center' }, u);
    mtext(o.subline, CX, 510 + dy, { size: 28, weight: 500, fam: SANS, ls: -0.1, color: COL.soft, t0: tIn + 0.85, t1: tOut, st: 0.05, align: 'center' }, u);
    mtext(o.presenter, CX, 606 + dy, { size: 24, weight: 500, fam: DISP, color: COL.fg, t0: tIn + 1.3, t1: tOut, st: 0.07, align: 'center' }, u);
    mtext(o.role, CX, 640 + dy, { size: 18, weight: 500, fam: SANS, color: COL.grey, t0: tIn + 1.45, t1: tOut, st: 0.05, align: 'center' }, u);
  }

  const raw = {
    id: o.id, L, marks: HOLDS,
    draw(u0) {
      const u = Math.min(u0, L + 1.2), fl = flow(u);
      const cm = cam3([camX(u), EYE, camZ(u)], camYaw(u), 0, F, CX, CY);
      world(u, cm, 0.4 + 0.6 * eo3(pr(u, 0, 1.4)), fl);
      words(u);
    },
    world, PT, flashAt,
  };
  return libScene(raw, o, 0.6);
});
