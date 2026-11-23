/* ===== Example, part 1: "one signal in the noise" (11.2 s, two holds) =====
   Message: one real attack hides among thousands of alerts.
   Macro:     an orange point pulsing on navy, the only thing in frame (the protagonist).
   Pull back: a wind-up push in, then the camera draws back and up (context): it is one point in a field of thousands, and
              the count rolls to 4,812. The headline rises. HOLD 1: the callout names the one that matters.
   Push in:   the camera goes back down to it (look closer); the noise dims; it is the only thing that moves. HOLD 2, with the
              protagonist exactly at the frame centre, where the part switch picks it up. */
const S_SIGNAL = (() => {
  const P0 = [0.6, -0.06, 6], N = 420, H1 = 6.4, L = 11.2, HOLDS = [H1, L];
  const PTS = Array.from({ length: N }, (_, i) => ({ w: [-14 + 28 * hs(i, 1), 0, -2 + 30 * hs(i, 2)], h: hs(i, 3) }));
  const fog = fogAt(6, 46);
  const flow = u => restClock(u, HOLDS, 0.9);              // every idle motion runs on this: it rests at the holds
  const K = {
    macro: { t: P0, d: 1.25, p: 0.35, y: 0.0, f: 1150 },
    wide: { t: [0, -1.4, 11], d: 17, p: 0.42, y: 0.18, f: 1150 },
    close: { t: P0, d: 5.2, p: 0.5, y: 0.1, f: 1150 },
  };
  const CAM = [
    [0, K.macro],
    [0.6, dK(K.macro, 1.12), eio2],                       // the wind-up: a small push in before the pull
    [4.4, K.wide],                                         // pull back: one point is one of thousands (context)
    [H1, dK(K.wide, 16.6), eo2],                           // drift, easing to rest at the hold
    [H1 + 0.4, dK(K.wide, 16.6)],
    [L - 0.15, K.close],                                   // push in: look closer at the one that matters
  ];
  function field(cm, u, a) {
    // the floor grid, for depth
    ga(a * 0.45); c.strokeStyle = NEU('#404B42'); c.lineWidth = 1; c.beginPath();
    for (let x = -16; x <= 16; x += 2) { const p = cm.P([x, 0, -4]), q = cm.P([x, 0, 30]); if (ok3(p) && ok3(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
    for (let z = -4; z <= 30; z += 2) { const p = cm.P([-16, 0, z]), q = cm.P([16, 0, z]); if (ok3(p) && ok3(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
    c.stroke();
    // the noise: thousands of alerts as points, twinkling on the rest clock; dimmed once we know which one matters
    const w = flow(u), quiet = 1 - 0.6 * eio2(pr(u, H1 + 0.4, H1 + 2.2));
    for (const P of PTS) { const p = cm.P(P.w); if (!ok3(p)) continue;
      const r = cl(0.05 * cm.f / p[2], 0.8, 3), tw_ = 0.55 + 0.45 * Math.sin(w * 1.3 + P.h * 20);
      dot(p[0], p[1], r, NEU('#B6BFB8'), a * fog(p[2]) * tw_ * quiet * pr(u, 0.5 + 2.5 * P.h, 1.2 + 2.5 * P.h)); }
  }
  // the world without the protagonist: what the part switch shows on the old screen
  function frame(u, withDot = true) {
    const cm = orbitCam(camPath(CAM, Math.min(u, L)));
    field(cm, u, 1);
    const na = pr(u, 1.6, 2.0) * (1 - pr(u, H1 + 0.4, H1 + 1.0));
    if (na > 0) { num(fmtN(4812 * eo3(pr(u, 1.6, 3.8))), 800, 214, { size: 64, weight: 300, align: 'center', alpha: na });
      line('alerts today', 800, 246, { size: 16, weight: 500, fam: SANS, color: COL.soft, align: 'center', alpha: na }); }
    callout(cm, P0, [[0, 60, -70]], 'One real attack', ['Same size and place as the noise', 'until it moves'], 4.6, u, 1, COL.orange);
    title('Part 1 · The problem', 'One signal in the noise.', u, 3.4);
    // the protagonist last, on top of everything (the part switch draws it on top of this frame too, so the seam matches)
    if (withDot) { const p = cm.P(P0); if (ok3(p)) attackDot(p[0], p[1], cl(0.14 * cm.f / p[2], 3, 7), 1, flow(u), 1.2); }
  }
  return { id: 'signal', L, marks: HOLDS, frame, pingT: flow(L), draw(u) { frame(u, true); } };
})();
