/* ===== Example, part 2: "many alerts, one story" (9.2 s, one hold) =====
   Enter:     the camera pushes into the gallery's new screen (enterPart); the title card leaves upward and the protagonist
              glides from under the title to its place in the same field, now inside part 2's world.
   Group:     the alerts that belong to the same attack link to it one after another (one mover at a time), turn the attack's
              colour, and a teal ring closes round them: an incident, scored. The rest of the field steps back.
   Pull back: slow, to see the group whole (context). The headline lands. HOLD.
   Teal means the platform here: it was only light in part 1, and the switch gave it its meaning. */
const S_ANSWER = (() => {
  const P0 = [0.6, -0.06, 6], ENT = 1.6, LINK = 2.5, RING = 3.7, TTL = 5.0, L = 9.2;
  const PTS = Array.from({ length: 420 }, (_, i) => ({ w: [-14 + 28 * hs(i, 1), 0, -2 + 30 * hs(i, 2)], h: hs(i, 3) }));   // part 1's field
  const NEAR = PTS.map((P, i) => [i, Math.hypot(P.w[0] - P0[0], P.w[2] - P0[2])]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const MEM = NEAR.map(x => x[0]), RW = NEAR[3][1] + 0.35;            // the incident's ring hugs its members
  const fog = fogAt(6, 46), flow = u => restClock(u, [L], 1.0);
  const K = { in: { t: P0, d: 6, p: 0.5, y: 0.1, f: 1150 }, out: { t: [P0[0] + 0.9, -0.5, P0[2] + 0.6], d: 10, p: 0.55, y: -0.22, f: 1150 } };
  const CAM = [[0, K.in], [ENT - 0.4, K.in], [5.6, K.out], [L, dK(K.out, 9.7), eo2]];   // pull back: see the group whole
  const heroT = u => S_ACT2.rest(S_ACT2.L) + S_SIGNAL.pingT + flow(u);                // the pulse keeps part 1's phase
  const heroR = cm => { const p = cm.P(P0); return ok3(p) ? cl(0.14 * cm.f / p[2], 3, 7) : 7; };
  function world(u, cm, withHero) {
    ga(0.45); c.strokeStyle = NEU('#404B42'); c.lineWidth = 1; c.beginPath();
    for (let x = -16; x <= 16; x += 2) { const p = cm.P([x, 0, -4]), q = cm.P([x, 0, 30]); if (ok3(p) && ok3(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
    for (let z = -4; z <= 30; z += 2) { const p = cm.P([-16, 0, z]), q = cm.P([16, 0, z]); if (ok3(p) && ok3(q)) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
    c.stroke();
    const w = flow(u), back = 1 - 0.55 * eio2(pr(u, RING, RING + 1.2)), hp = cm.P(P0);
    PTS.forEach((P, i) => { const p = cm.P(P.w); if (!ok3(p)) return; const m = MEM.indexOf(i), r = cl(0.05 * cm.f / p[2], 0.8, 3.2);
      if (m < 0) { dot(p[0], p[1], r, NEU('#B6BFB8'), fog(p[2]) * (0.55 + 0.45 * Math.sin(w * 1.3 + P.h * 20)) * 0.4 * back); return; }
      // a member: it links to the protagonist (wind-up: a brief flash first), then takes the attack's colour
      const t = LINK + 0.22 * m, lk = eo3(pr(u, t, t + 0.4)), hot = pr(u, t + 0.3, t + 0.6);
      if (lk > 0 && ok3(hp)) glowLine([[p[0], p[1]], [lp(p[0], hp[0], lk), lp(p[1], hp[1], lk)]], COL.teal, 1.6, 0.9, 3.2);
      if (u > t - 0.12 && u < t + 0.1) ringAt(p[0], p[1], r + 8, '#FFFFFF', 0.8 * (1 - pr(u, t - 0.12, t + 0.1)), 1.2);
      dot(p[0], p[1], r * (1 + 0.6 * hot), mix(NEU('#B6BFB8'), COL.orange, hot), 1, hot > 0.5 ? 2.6 : 0);
    });
    // the incident: a teal gauge closing round the group, with its score
    if (ok3(hp)) { const R = RW * cm.f / hp[2], g = eo3(pr(u, RING, RING + 1.1));
      if (g > 0) { gauge(hp[0], hp[1], R, 0.96 * g, 1, { lw: 4, c0: mix(COL.teal, NEU('#131814'), 0.5), c1: BRH('#B6F4C5'), head: NEU('#EEFFF1') });
        line(String(Math.round(96 * g)), hp[0] - R - 12, hp[1] + 6, { size: 17, weight: 600, fam: SANS, color: '#FFFFFF', align: 'right', alpha: pr(u, RING, RING + 0.3) }); }
      if (withHero) attackDot(hp[0], hp[1], heroR(cm), 1, heroT(u), 1.2); }
    callout(cm, add3(P0, [RW, 0, 0]), [[0, 70, -60]], 'Grouped into one incident', ['Five alerts, one attack', 'scored and ranked first'], RING + 1.0, u, 1);
  }
  return {
    id: 'answer', L, marks: [L],
    draw(u) {
      if (u < ENT) {
        const wcm = orbitCam(camPath(CAM, u)), hcm = enterPart(S_ACT2, u, ENT, uu => world(uu, wcm, false));
        // the protagonist: from under the title card to its place in the world, in the screen's frame
        const to = wcm.P(P0), g = eio3(pr(u, 0.15, ENT - 0.05)), lx = to ? lp(800, to[0], g) : 800, ly = to ? lp(610, to[1], g) : 610;
        const q = hcm.P(actPt(S_ACT2.k, lx, ly, 0.06));
        if (q) attackDot(q[0], q[1], Math.max(4.6 * (1 - g), lp(7, heroR(wcm), g) * ACT.FILL / (q[2] + 0.06)), 1, heroT(u), 1.2);
        return;
      }
      world(u, orbitCam(camPath(CAM, Math.min(u, L))), true);
      title('Part 2 · The answer', ['Many alerts.', 'One story.'], u, TTL);
    },
  };
})();
