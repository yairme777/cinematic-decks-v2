/* ===== LIB.aliases: "one user, five names" (problem; organic, kinetic type) =====
   One person, a soft lit figure at the centre. Their identity splinters: five name strings fly out letter by letter on
   curved paths and land around the frame, each in its own type size and face, each labelled with the tool that wrote it
   (the same user in five formats). Then each name tries to find its way back: a thread of manual work curves toward the
   person, slows, and stops short; the gap is dashed and crossed. One verdict lands at the bottom.
   Proves: every tool names the same user differently, so nothing joins (LIB.board's point, as kinetic typography).
   Camera: a close start on the person (who this is about), a wind-up and a pull back as the names fly out (context: the
   same person, five times), a slow push in through the failed joins (look closer). Tempo: calm, a snap at the
   splinter, five slow tries, a still hold.
   Look: editorial (big type is the hero). Holds: 1 (L). Entry: 0.8 s dissolve.
   opts: rows ([5] [tool, user, host] as in LIB.board; the name shown is the user, or the host where the tool has no
         user), sizes ([5] type sizes at the hold, px), verdict (default "<n> joins tried · 0 matches"), kicker, headline
   Usage: LIB.aliases({ rows: [['EDR', 'CORP\\jdoe', 'LT-221'], ...], headline: 'One user. Five names.' }) */
libModule('aliases', {
  name: 'Five names', category: 'problem', twin: 'board', form: 'organic',
  proves: 'No common language: every tool names the same user differently, so nothing joins',
  best: 'Data normalisation, identity correlation across tools, why a common data model matters (an organic alternative to the board)',
  opts: { rows: '[5] [tool, user, host] the same person in each tool\'s format (host is used where user is empty or —)',
          sizes: '[5] type sizes of the names at the hold (px, 18 or more)', verdict: 'the line at the bottom (default counts the joins)',
          kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'aliases', look: 'editorial',
    rows: [
      ['EDR', 'WS-0142\\auser', 'WS-0142.corp.local'],
      ['SIEM', 'auser', 'ws-0142'],
      ['Identity', 'a.user@corp.example', '—'],
      ['NDR', '—', '10.20.4.17'],
      ['Cloud', 'arn:…:user/a.user', 'i-0f3a9c']],
    sizes: [38, 84, 32, 54, 28], verdict: null, kicker: 'No common language', headline: 'One user. Five names.' }, opts);
  const empty = s => !s || s === '—' || s === '-';
  const NAMES = o.rows.slice(0, 5).map((r, k) => ({ tool: String(r[0]), s: String(empty(r[1]) ? r[2] : r[1]), size: Math.max(18, o.sizes[k] || 32) }));
  const N = NAMES.length, VERDICT = o.verdict || N + ' joins tried  ·  0 matches';
  const L = 11.6, IN0 = 0.5, SPLIT = 2.0, FLY = 1.3, TRY0 = 4.5, TRYD = 0.62, TTL = 7.7;
  const rest = u => stillClock(u, [L], 0.9);
  const PX = 790, PY = 470, PR = 44;                         // the person
  // where each name lands (its centre) and its face: identifiers in the code face, the bare name in the display face
  const SPOT = [[1150, 292], [372, 436], [1090, 712], [1262, 520], [478, 712]];
  const FACE = [CODE, DISP, CODE, CODE, CODE];
  const WT = [500, 500, 500, 400, 500];
  const BEND = [0.22, -0.25, -0.2, 0.16, 0.24];              // the flight's curve, per name
  let LAY = null;                                            // per-character offsets, measured once (needs the canvas)
  function layout() {
    if (LAY) return LAY;
    LAY = NAMES.map((n, k) => {
      const sp = SPOT[k % SPOT.length], fam = FACE[k % FACE.length], wt = WT[k % WT.length];
      font(n.size, wt, fam, 0); const chars = Array.from(n.s), W = mw(n.s), off = []; let pre = '';
      for (const ch of chars) { off.push(mw(pre)); pre += ch; }
      c.letterSpacing = '0px';
      const x0 = sp[0] - W / 2, y = sp[1] + n.size * 0.34;   // baseline: the visual centre of the caps on the spot
      const box = [x0, y - n.size * 0.78, x0 + W, y + n.size * 0.12];
      // the thread leaves from the box's edge nearest the person
      const s0 = [cl(PX, box[0], box[2]), cl(PY, box[1], box[3])], d = Math.hypot(PX - s0[0], PY - s0[1]) || 1;
      const start = [s0[0] + (PX - s0[0]) / d * 14, s0[1] + (PY - s0[1]) / d * 14];
      const end = [PX - (PX - start[0]) / d * (PR + 20), PY - (PY - start[1]) / d * (PR + 20)];
      return { chars, off, W, x0, y, fam, wt, box, thread: curvePts(start, end, BEND[k % BEND.length] * 0.6, 40), sp };
    });
    return LAY;
  }
  const cam = u => {                                         // a screen-space camera about the person
    const close = lp(1.12, 1.0, eio3(pr(u, SPLIT, SPLIT + FLY + 0.6))), wnd = -0.025 * Math.sin(Math.PI * pr(u, SPLIT - 0.35, SPLIT));
    const push = lp(0, 0.03, eio2(pr(u, TRY0 - 0.2, TTL + 0.6)));
    return { s: close + wnd + push, ox: PX, oy: PY + 10 };
  };
  function person(u, ru, a) {
    const br = pr(u, IN0, IN0 + 0.8), snap = Math.sin(Math.PI * pr(u, SPLIT - 0.05, SPLIT + 0.5));
    lightPool(PX, PY, 190 + 60 * snap, COL.soft, a * br * (0.22 + 0.25 * snap));
    for (let i = 0; i < 3; i++) {                            // identity rings: one person, whole
      const rr = PR + 18 + 16 * i + 2 * Math.sin(ru * 0.8 + i);
      ringAt(PX, PY, rr, COL.soft, a * br * (0.2 - 0.05 * i) * (1 - 0.6 * pr(u, SPLIT, SPLIT + 0.6)), 1.2);
    }
    avatar(PX, PY, PR * (1 - 0.06 * snap), null, NEU('#7E8A81'), { alpha: a * br, glyph: true, halo: 0.5 });
  }
  function names(u, a) {
    const LY = layout();
    LY.forEach((n, k) => {
      const N0 = NAMES[k], t0 = SPLIT + 0.12 * k, path = catmull([[PX, PY], curvePts([PX, PY], n.sp, BEND[k % BEND.length], 4)[2], n.sp], 14);
      // the try: the name leans toward the person while its thread runs, then settles back
      const tt = TRY0 + TRYD * k, lean = 16 * Math.sin(Math.PI * pr(u, tt, tt + 1.1)), dl = Math.hypot(PX - n.sp[0], PY - n.sp[1]);
      const lx = (PX - n.sp[0]) / dl * lean, ly = (PY - n.sp[1]) / dl * lean;
      font(N0.size, n.wt, n.fam, 0); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = COL.fg;
      const ctr = n.W / 2;
      n.chars.forEach((ch, i) => {
        const d = 0.25 * i / Math.max(1, n.chars.length - 1), e = eo3(pr(u, t0 + d, t0 + d + FLY - 0.25)); if (e <= 0) return;
        const p = polyAt(path, e), s = lp(0.3, 1, e), dx = (n.off[i] - ctr) * s;
        ga(a * pr(e, 0, 0.25)); c.save(); c.translate(p[0] + dx + lx, n.y - n.sp[1] + p[1] + ly); if (s !== 1) c.scale(s, s); c.fillText(ch, 0, 0); c.restore();
      });
      // the tool that wrote it, above the name
      const la = a * pr(u, t0 + FLY - 0.1, t0 + FLY + 0.3);
      tchip(N0.tool, n.sp[0] + lx, n.box[1] - 14 + ly, { size: 13, align: 'center', key: toolKey(N0.tool) || 'query', alpha: la, ls: 0.3 });
    });
    c.letterSpacing = '0px';
  }
  function threads(u, a) {
    const LY = layout();
    LY.forEach((n, k) => {
      const tt = TRY0 + TRYD * k, e = eo3(pr(u, tt, tt + 0.9)); if (e <= 0) return;
      const STOP = 0.6, solid = polyPart(n.thread, STOP * e), tip = solid[solid.length - 1];
      ribbonPath(solid, t => lp(3.2, 1.6, t), COL.amber, a * 0.9, { glow: 4 });   // manual work: the analyst's attempt to join
      if (e < 1) { dot(tip[0], tip[1], 3, '#FFFFFF', a * 0.9, 2.5); return; }
      // the gap it cannot cross: dashed, in the colour of a break, and a cross where it stops
      const ga_ = pr(u, tt + 1.0, tt + 1.3), from = Math.round(STOP * (n.thread.length - 1)), gap = n.thread.slice(from, Math.round(0.97 * (n.thread.length - 1)) + 1);
      if (ga_ > 0 && gap.length > 1) dashed(gap, COL.red, 1.6, a * ga_ * 0.9, [4, 6]);
      const xa = pr(u, tt + 1.05, tt + 1.25);
      if (xa > 0) { dot(tip[0], tip[1], 11, COL.bg, a * xa); ringAt(tip[0], tip[1], 11, COL.red, a * xa * 0.8, 1.3); cross(tip[0], tip[1], 5.5 * (0.6 + 0.4 * xo(pr(u, tt + 1.05, tt + 1.3))), a * xa, 2.2); }
    });
  }
  function draw(u) {
    const ru = rest(u), cm = cam(u), a = pr(u, 0, 0.6);
    xf({ s: cm.s, ox: cm.ox, oy: cm.oy }, () => {
      person(u, ru, a);
      threads(u, a);
      names(u, a);
    });
    // the verdict, once the last try has failed
    const vt = TRY0 + TRYD * (N - 1) + 1.4, va = pr(u, vt, vt + 0.4);
    if (va > 0) { const w = chip(VERDICT, 800, 806, { size: 14, color: COL.fg, stroke: COL.red, align: 'center', alpha: va, ls: 0.6 }); cross(800 - w / 2 - 16, 801, 5, va, 2); }
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.8);
});
