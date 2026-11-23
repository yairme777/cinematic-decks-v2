/* ===== LIB.plan: "the containment map" (problem) =====
   Source: soc-platform-deck.html, S_PLAN ("05 · Partial containment").
   The camera cranes down through the floor of the SOC to a map of the attack: the attacker in the middle, five footholds
   round it, each reached by a live red link. One by one, from different consoles, a containment fence closes round each
   foothold (a gauge, swept shut, with a flash) and its link is cut. The last fence stalls with a gap. A pause; then
   the attacker dashes down the one live link, out through the gap, round the outside of the estate, and back in through a
   host nobody contained. The camera leaves the flat map and tilts into 3D to follow the escape.
   Proves: containment done tool by tool leaves gaps. Tempo: four closes a beat apart, a stall, a pause (hold), the dash
   (the fastest move), the loop, then a still hold in 3D.
   Holds: 2 (the stalled fence, at 6.4; the new foothold, at L). Entry: 1.4 s (the crane down onto the map).
   opts: nodes ([5] { name, key: icon, by: who closed it }; the fifth is the one whose fence stalls), host (the uncontained
         host the attacker comes back in through), foothold (its chip's prefix), kicker, headline (string or two lines)
   Usage: LIB.plan({ headline: ['Contained in one console.', 'Open in another.'] }) */
libModule('plan', {
  name: 'The containment map', category: 'problem', proves: 'Partial containment: each console closes its own piece, and the attacker walks out through the gap',
  best: 'Incident response across tools, containment gaps, identity as the way back in, the case for coordinated automated response',
  opts: { nodes: '[5] { name, key, by } footholds; the fifth stalls', host: 'the host nobody contained', foothold: 'the new foothold chip prefix',
          kicker: 'small line over the headline', headline: 'string, or two lines' },
}, (opts) => {
  const o = Object.assign({ id: 'plan',
    nodes: [
      { name: 'Endpoint · WS-0142', key: 'edr', by: 'EDR · Host isolated' },
      { name: 'Mailbox rule', key: 'email', by: 'Email · Rule removed' },
      { name: 'VPN session', key: 'vpn', by: 'VPN · Session killed' },
      { name: 'Cloud token', key: 'cloud', by: 'Cloud · Token revoked' },
      { name: 'Identity · auser', key: 'identity', by: 'Identity · Still active' }],
    host: 'WS-0277', foothold: 'New foothold', kicker: 'Partial containment', headline: ['Contained in one console.', 'Open in another.'] }, opts);
  const RI = 3.0, RO = 4.7, FR = 0.66, WH = 0.34, D2R = Math.PI / 180;      // footholds' ring, the estate's ring, fence radius and height
  const GEO = [{ th: 150, close: 2.6 }, { th: 90, close: 3.4 }, { th: 30, close: 4.2 }, { th: 210, close: 5.0 }, { th: 330, close: 1e9 }];
  const NODES = GEO.map((g, i) => Object.assign({}, { name: '', key: 'edr', by: '' }, o.nodes[i] || {}, g, { x: RI * Math.cos(g.th * D2R), z: RI * Math.sin(g.th * D2R) }));
  const ID = NODES[4], NEW = { th: 186, x: RO * Math.cos(186 * D2R), z: RO * Math.sin(186 * D2R) };
  const ACTIVE = 5.8, STALL = 0.8, L = 12.8, ENTRY = 1.4;
  // the rest of the estate: hosts on the outer ring, nobody's foothold (the uncontained host is one of them)
  const ESTATE = Array.from({ length: 26 }, (_, i) => (i / 26) * 360 + 5 * (hs(i, 4) - 0.5)).filter(t => Math.abs(t - NEW.th) > 9);
  // the attacker's path: centre -> down the last link -> out through the gap -> round the outside -> in through the host
  const PATH = (() => {
    const pts = [[0, 0], [ID.x * 0.8, ID.z * 0.8], [ID.x, ID.z]], RE = RO + 0.85;
    for (let t = 330; t >= NEW.th - 4; t -= 4) pts.push([RE * Math.cos(t * D2R), RE * Math.sin(t * D2R)]);
    pts.splice(3, 0, [(RI + FR + 0.35) * Math.cos(330 * D2R), (RI + FR + 0.35) * Math.sin(330 * D2R)]);
    pts.push([(RO + 0.3) * Math.cos(NEW.th * D2R), (RO + 0.3) * Math.sin(NEW.th * D2R)], [NEW.x, NEW.z]);
    return pts;
  })();
  const SEG = (() => { const out = [0]; for (let i = 1; i < PATH.length; i++) out.push(out[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1])); return out; })();
  const LEN = SEG[SEG.length - 1];
  const at = s => { s = cl(s, 0, LEN); let i = 1; while (i < SEG.length - 1 && SEG[i] < s) i++; const f = (s - SEG[i - 1]) / (SEG[i] - SEG[i - 1] || 1); return [lp(PATH[i - 1][0], PATH[i][0], f), lp(PATH[i - 1][1], PATH[i][1], f)]; };
  const DOOR_S = SEG[2], OUT_S = SEG[4];
  function sAt(u) {                                          // slow approach, then the dash (the fastest move), then the loop
    if (u < 6.0) return 0;
    if (u < 6.8) {                                           // the approach eases to rest at the first hold (6.4), then goes on
      const x = pr(u, 6.0, 6.8), w = x < 0.5 ? 0.5 * eo2(2 * x) : 0.5 + 0.5 * ei2(2 * x - 1);
      return DOOR_S * 0.85 * eio3(w);
    }
    if (u < 7.15) return lp(DOOR_S * 0.85, OUT_S, eo2(pr(u, 6.8, 7.15)));
    return lp(OUT_S, LEN, eo3(pr(u, 7.15, 8.9)));
  }
  // the camera: an orbit about a target on the floor (target, distance, pitch, yaw), from a high overview of a room down to
  // the map, then 3D. The overview is the burst's (LIB.prism) final camera, kept as constants
  const CB = { pos: [0, -7.9, -13.0], pitch: 0.47, f: 1150 }, OVd = -CB.pos[1] / Math.sin(CB.pitch);
  const OV = { t: [0, 0, CB.pos[2] + OVd * Math.cos(CB.pitch)], d: OVd, p: CB.pitch, y: 0, f: CB.f }, PLAN = { t: [0, 0, 0.1], d: 19.5, p: Math.PI / 2 - 0.001, y: 0, f: 1450 }, HERO = { t: [-1.6, 0, -0.9], d: 15.8, p: 0.9, y: 0.3, f: 1250 };
  function orbit(k) { const f = [Math.sin(k.y) * Math.cos(k.p), Math.sin(k.p), Math.cos(k.y) * Math.cos(k.p)]; return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.p, k.f); }
  const mixK = (A, B, e) => ({ t: A.t.map((v, i) => lp(v, B.t[i], e)), d: lp(A.d, B.d, e), p: lp(A.p, B.p, e), y: lp(A.y, B.y, e), f: lp(A.f, B.f, e) });
  function camK(u) {
    if (u < 2.1) return mixK(OV, PLAN, eio3(pr(u, 0.55, 2.1)));
    const plan = Object.assign({}, PLAN, { d: lp(19.5, 19.0, eo2(pr(u, 2.1, 6.4))) });
    if (u < 6.6) return plan;
    const dotp = at(sAt(Math.min(u, 8.9))), follow = { t: [dotp[0] * 0.45, 0, dotp[1] * 0.45], d: 18.5, p: 1.08, y: 0.2, f: 1320 };
    if (u < 8.3) return mixK(plan, follow, eio3(pr(u, 6.6, 8.3)));
    return mixK(follow, HERO, eio3(pr(u, 8.3, 9.8)));
  }
  const fl = (cm, x, z, y = 0) => cm.P([x, y, z]);
  const FLAT = 1 / 76;                                       // floor px: about one screen px in the top-down view
  const onFloor = (cm, x, z, fn) => onPlane(cm, [x, 0, z], [1, 0, 0], [0, 0, -1], FLAT, fn);
  // the room's floor grid, which the camera cranes down through on the way in
  function grid(cm, a) {
    if (a <= 0.003) return;
    ga(a * 0.8); c.strokeStyle = NEU('#46524A'); c.lineWidth = 1;
    for (let x = -12; x <= 12; x += 1.5) { const p = cm.P([x, 0, -9]), q = cm.P([x, 0, 9]); if (p && q) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
    for (let z = -9; z <= 9; z += 1.5) { const p = cm.P([-12, 0, z]), q = cm.P([12, 0, z]); if (p && q) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
  }
  // a fence: an arc of a short wall round (x, z), from angle a0 to a1 (radians, on the floor), drawn in 3D
  function fence(cm, x, z, a0, a1, col, al, flash) {
    if (al <= 0.003 || Math.abs(a1 - a0) < 0.01) return;
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 0.08)), B = [], T = [];
    for (let i = 0; i <= n; i++) { const t = lp(a0, a1, i / n); B.push(fl(cm, x + FR * Math.cos(t), z + FR * Math.sin(t))); T.push(fl(cm, x + FR * Math.cos(t), z + FR * Math.sin(t), -WH)); }
    if (B.some(p => !p) || T.some(p => !p)) return;
    ga(al * (0.20 + 0.25 * flash)); c.fillStyle = col; c.beginPath(); B.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = T.length - 1; i >= 0; i--) c.lineTo(T[i][0], T[i][1]); c.closePath(); c.fill();
    glowLine(T, mix(col, '#FFFFFF', 0.25 + 0.5 * flash), 2.2, al, 3 + 2 * flash);
    ga(al * 0.6); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); B.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  }
  // a fence's sweep: it starts beside the node's outer side and closes the circle; the last one stalls, leaving its gap facing out
  function sweep(n, u) {
    const out = n.th * D2R, s0 = out + 0.75;
    if (n === ID) { const f = STALL * eo3(pr(u, 5.0, ACTIVE - 0.1)); return [s0, s0 + f * (TAU - 1.5)]; }
    const f = eio3(pr(u, n.close - 0.5, n.close)); return [s0, s0 + f * TAU];
  }
  function map(cm, u, a, ur) {
    // the floor: a polar chart, laid flat. Dotted rings, faint spokes, a tick scale outside the estate
    const ringDots = (r, step, col, al, rad) => { ga(al); c.fillStyle = col; c.beginPath(); const n = Math.round(TAU * r / step);
      for (let j = 0; j < n; j++) { const t = (j / n) * TAU, p = fl(cm, r * Math.cos(t), r * Math.sin(t)); if (!p) continue; const rd = rad * 19 / p[2]; c.moveTo(p[0] + rd, p[1]); c.arc(p[0], p[1], rd, 0, TAU); } c.fill(); };
    ringDots(1.5, 0.16, NEU('#9BA39D'), a * 0.45, 1.3); ringDots(RI, 0.16, NEU('#9BA39D'), a * 0.35, 1.3); ringDots(RO + 0.85, 0.2, NEU('#9BA39D'), a * 0.3, 1.2);
    { ga(a * 0.55); c.strokeStyle = NEU('#8F9791'); c.lineWidth = 1.1; c.beginPath(); for (let j = 0; j <= 120; j++) { const t = (j / 120) * TAU, p = fl(cm, RO * Math.cos(t), RO * Math.sin(t)); if (p) (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); } c.stroke(); }
    for (let j = 0; j < 72; j++) { const t = (j / 72) * TAU, l = j % 6 ? 0.12 : 0.28, p = fl(cm, (RO + 1.35) * Math.cos(t), (RO + 1.35) * Math.sin(t)), q = fl(cm, (RO + 1.35 + l) * Math.cos(t), (RO + 1.35 + l) * Math.sin(t)); if (p && q) { ga(a * 0.6); c.strokeStyle = NEU('#9EA6A0'); c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
    for (let j = 0; j < 12; j++) { const t = (j / 12) * TAU, p = fl(cm, 0.9 * Math.cos(t), 0.9 * Math.sin(t)), q = fl(cm, (RO - 0.15) * Math.cos(t), (RO - 0.15) * Math.sin(t)); if (p && q) { ga(a * 0.14); c.strokeStyle = NEU('#C3CBC5'); c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
    // the estate: the hosts nobody is looking at
    for (const t of ESTATE) { const p = fl(cm, RO * Math.cos(t * D2R), RO * Math.sin(t * D2R)); if (p) { dot(p[0], p[1], 3.2 * 19 / p[2], NEU('#ABB3AD'), a * 0.8); ringAt(p[0], p[1], 7 * 19 / p[2], NEU('#ABB3AD'), a * 0.3, 1); } }
    // the uncontained host: one of them, until the attacker comes in through it
    const hit = pr(u, 8.85, 9.1), np = fl(cm, NEW.x, NEW.z);
    if (np) {
      if (hit > 0) { const g = c.createRadialGradient(np[0], np[1], 0, np[0], np[1], 70); g.addColorStop(0, rgba(COL.orange, 0.45 * hit)); g.addColorStop(1, rgba(COL.orange, 0)); ga(a); c.fillStyle = g; c.beginPath(); c.arc(np[0], np[1], 70, 0, TAU); c.fill(); }
      dot(np[0], np[1], 5 * 19 / np[2], hit > 0.5 ? COL.orange : NEU('#CFD7D0'), a); ringAt(np[0], np[1], 11 * 19 / np[2], hit > 0.5 ? COL.orange : NEU('#CFD7D0'), a * 0.7, 1.3);
    }
    onFloor(cm, NEW.x - 0.25, NEW.z - 0.62, () => line(o.host, 0, 0, Object.assign(mono(14, COL.fg, 1), { align: 'right', alpha: a * (0.85 + 0.15 * hit) })));
    // the attacker's reach: a live link to every foothold, data flowing out to it; a contained link goes dark and breaks
    for (const n of NODES) {
      const p = fl(cm, 0, 0), q = fl(cm, n.x * (1 - FR / RI - 0.04), n.z * (1 - FR / RI - 0.04)); if (!p || !q) continue;
      const cut = pr(u, n.close, n.close + 0.3), leave = 1 - pr(u, 6.0, 6.6) * (n === ID ? 0 : 1);
      if (cut < 1) { glowLine([p, q], COL.orange, 1.8, a * (1 - cut) * leave, 3); for (let j = 0; j < 3; j++) { const f = ((ur * 0.55 + j / 3 + hs(n.th, 2)) % 1), m = [lp(p[0], q[0], f), lp(p[1], q[1], f)]; dot(m[0], m[1], 2.6, mix(COL.orange, '#FFFFFF', 0.8), a * (1 - cut) * leave * Math.sin(Math.PI * f)); } }
      if (cut > 0) { const m = [lp(p[0], q[0], 0.5), lp(p[1], q[1], 0.5)]; dashed([p, [lp(p[0], q[0], 0.44), lp(p[1], q[1], 0.44)]], NEU('#8F9791'), 1.2, a * cut, [4, 4]); dashed([[lp(p[0], q[0], 0.56), lp(p[1], q[1], 0.56)], q], NEU('#8F9791'), 1.2, a * cut, [4, 4]);
        ga(a * cut); c.strokeStyle = COL.green; c.lineWidth = 2; c.lineCap = 'round'; const dx = q[1] - p[1], dy = p[0] - q[0], dl = Math.hypot(dx, dy) || 1; c.beginPath(); c.moveTo(m[0] - 7 * dx / dl, m[1] - 7 * dy / dl); c.lineTo(m[0] + 7 * dx / dl, m[1] + 7 * dy / dl); c.stroke(); c.lineCap = 'butt'; }
    }
    // the footholds: a disc on the floor, red underneath while live, green once its fence closes
    for (const n of NODES) {
      const p = fl(cm, n.x, n.z); if (!p) continue;
      const cont = n !== ID ? pr(u, n.close, n.close + 0.35) : 0, live = 1 - cont, flash = n !== ID && u >= n.close ? 1 - pr(u, n.close, n.close + 0.5) : 0;
      const R = Math.abs((fl(cm, n.x + FR, n.z) || p)[0] - p[0]) + 0.01;
      const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 1.9); g.addColorStop(0, rgba(cont > 0.5 ? COL.green : COL.orange, 0.34)); g.addColorStop(1, rgba(cont > 0.5 ? COL.green : COL.orange, 0));
      ga(a * (n === ID && u >= ACTIVE ? 0.8 + 0.2 * Math.sin(ur * 5) : 1)); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], R * 1.9, 0, TAU); c.fill();
      const disc = []; for (let j = 0; j < 40; j++) { const t = (j / 40) * TAU; disc.push(fl(cm, n.x + FR * 0.86 * Math.cos(t), n.z + FR * 0.86 * Math.sin(t))); }
      if (poly(disc)) { ga(a * 0.92); c.fillStyle = NEU('#1D231E'); c.fill(); ga(a); c.strokeStyle = cont > 0.5 ? rgba(COL.green, 0.7) : rgba(COL.orange, 0.7); c.lineWidth = 1.2; c.stroke(); }
      onFloor(cm, n.x, n.z, () => iconTile(n.key, 0, 0, 34, COL.fg, a));
      // the fence
      const [a0, a1] = sweep(n, u), fc = n === ID ? (u >= ACTIVE ? COL.orange : COL.green) : COL.green;
      if (a1 > a0 + 0.01) fence(cm, n.x, n.z, a0, a1, fc, a * (n === ID && u >= ACTIVE ? 0.75 : 1), flash);
      if (flash > 0) { const fr = Math.abs((fl(cm, n.x + FR, n.z) || p)[0] - p[0]); ringAt(p[0], p[1], fr + 26 * eo3(1 - flash), '#FDFFFF', a * flash * 0.8, 1.6); }
      if (n === ID && u >= ACTIVE) {                         // the gap: two red posts, and the way out
        const [g0, g1] = sweep(n, u); for (const t of [g1, g0 + TAU]) { const b = fl(cm, n.x + FR * Math.cos(t), n.z + FR * Math.sin(t)), tp = fl(cm, n.x + FR * Math.cos(t), n.z + FR * Math.sin(t), -WH * 1.4); if (b && tp) glowLine([b, tp], COL.orange, 3, a, 2.6); }
      }
      // the foothold's badge: the attack while live; a check once contained
      const bp = fl(cm, n.x + FR * 0.62, n.z + FR * 0.62);
      if (bp) { if (live > 0.5) attackDot(bp[0], bp[1], 4.5, a, ur + n.th); else { dot(bp[0], bp[1], 7, mix(COL.green, '#000000', 0.8), a); ringAt(bp[0], bp[1], 7, COL.green, a, 1.4); ga(a); c.strokeStyle = COL.green; c.lineWidth = 1.8; c.beginPath(); c.moveTo(bp[0] - 3, bp[1]); c.lineTo(bp[0] - 0.5, bp[1] + 2.6); c.lineTo(bp[0] + 3.5, bp[1] - 2.6); c.stroke(); } }
      // its name and who closed it (or didn't), on the floor beneath it
      onFloor(cm, n.x, n.z - FR - 0.34, () => {
        line(n.name, 0, 0, { size: 20, weight: 600, fam: DISP, color: COL.fg, align: 'center', alpha: a });
        const ca = n === ID ? pr(u, ACTIVE, ACTIVE + 0.3) : pr(u, n.close + 0.15, n.close + 0.45);
        if (ca > 0) tchip(n.by, 0, 32, { size: 13, color: COL.fg, hue: n === ID ? COL.orange : COL.green, align: 'center', alpha: a * ca, ls: 0.6 });
      });
    }
  }
  function attacker(cm, u, a, ur) {
    const s = sAt(u), pts = [];
    for (let k = 0; k <= 90; k++) { const q = at(s * k / 90), p = fl(cm, q[0], q[1]); if (p) pts.push(p); }
    if (s > 0.01) glowLine(pts, COL.orange, 2.6, a, 3.2);
    const q = at(s), p = fl(cm, q[0], q[1]); if (!p) return;
    const speed = u > 6.8 && u < 8.9 ? 1 : 0;
    if (speed) { const back = at(Math.max(0, s - 1.6)), pb = fl(cm, back[0], back[1]); if (pb) glowLine([pb, p], COL.orange, 6, a * 0.35, 2); }
    attackDot(p[0], p[1], 8, a, ur, 0.8);
    const na = pr(u, 8.9, 9.2);                              // back in, through a host nobody contained
    if (na > 0) { ringAt(p[0], p[1], 8 + 34 * eo3(pr(u, 8.9, 9.6)), COL.orange, a * (1 - pr(u, 8.9, 9.6)), 2);
      onFloor(cm, NEW.x - 0.25, NEW.z + 0.42, () => tchip(o.foothold + ' · ' + o.host, 0, 0, { size: 13, color: COL.fg, hue: COL.orange, align: 'right', alpha: a * na, ls: 0.6, key: 'edr' })); }
  }
  const HOLDS = [ACTIVE + 0.6, L], rest = u => restClock(u, HOLDS, 0.8);
  const raw = {
    id: o.id, L, marks: HOLDS,
    draw(u) {
      const cm = orbit(camK(u)), ur = rest(u);               // idle motion (link flow, pulses) runs on the rest clock
      grid(cm, 1 - pr(u, 0.6, ENTRY));                       // the room's floor fades as the camera cranes down through it
      const pa = pr(u, 0.9, 1.9);
      if (pa > 0) { map(cm, u, pa, ur); attacker(cm, u, pa, ur); }
      title(o.kicker, o.headline, u, 9.7);
    },
  };
  return libScene(raw, o, ENTRY);
});
