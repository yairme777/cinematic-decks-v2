/* ===== LIB.path: "the attack path" (problem; organic) =====
   The estate as a night sky: users, hosts, cloud resources and data stores are stars, laid out once by force and joined
   by faint curved edges, on a gently curved sheet that turns slowly in 3D. The attacker arrives from outside the sky and
   hops along edges: phished user, laptop, privileged identity, cloud admin, data store. Each hop lights a ribbon in the
   attack's colour and lands inside a different tool's view (a dashed ring around that hop only, tagged with the tool),
   while the rest of the sky dims. The hold shows the whole path lit across the sky, cut into five separate views.
   Proves: an attack path crosses tools; each tool saw one hop, none saw the whole path.
   Camera: the constellation drifts and turns slowly (a 3D structure, examined); the camera pushes along the path as it
   lights (chase: following the attacker), then the slowest move of the scene pulls back to the whole path (context).
   Tempo: a calm sky, five quick hops, a long pull back, a still hold. Look: constellation. Holds: 1 (L). Entry: 0.8 s.
   opts: stars (5 x [label, icon]: the path, first to last), tools (5 x [name, icon]: the tool that sees each hop; the
         first hop is the way in), kicker, headline
   Usage: LIB.path({ tools: [['Email', 'email'], ['EDR', 'edr'], ['Identity', 'identity'], ['Cloud', 'cloud'], ['DLP', 'dlp']] }) */
libModule('path', {
  name: 'The attack path', category: 'problem', form: 'organic', proves: 'An attack path crosses tools: each tool saw one hop, no one saw the whole path',
  best: 'Siloed tools, identity-led attacks, lateral movement, why correlation across sources matters (an organic, networked problem scene)',
  opts: { stars: '5 x [label, icon]: the stars on the path, first to last', tools: '5 x [name, icon]: the tool that sees each hop (the first is the way in)',
          kicker: 'small line', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'path', look: 'constellation',
    stars: [['Phished user', 'person'], ['Laptop', 'edr'], ['Privileged identity', 'pam'], ['Cloud admin', 'cloud'], ['Customer data', 'datalake']],
    tools: [['Email', 'email'], ['EDR', 'edr'], ['Identity', 'identity'], ['Cloud', 'cloud'], ['DLP', 'dlp']],
    kicker: 'The attack path', headline: 'Five hops. Five tools. No one saw it.' }, opts);
  const ST = o.stars.slice(0, 5), TL = o.tools.slice(0, 5), NP = 5, N = 32, L = 12.6;
  const H0 = 1.7, DH = 1.05, RUN = 0.75, PULL0 = 6.9, PULL1 = 9.7, TTL = 8.1;
  const rest = u => stillClock(u, [L], 0.9);
  // the graph: the path is a chain 0..4; every other star hangs off an earlier one (a tree), some with a second link
  const E = [[0, 1], [1, 2], [2, 3], [3, 4]];
  for (let i = NP; i < N; i++) { const j = Math.floor(hs(i, 7) * i); E.push([i, j]); if (hs(i, 11) < 0.45) { const k = Math.floor(hs(i, 13) * i); if (k !== j) E.push([i, k]); } }
  // laid out once (seed chosen so the path runs left to right with even hops), turned so the path is level, flipped so
  // its first climb goes down (clear of the headline), centred on the path and set on a sheet that curves away
  const W = (() => {
    let P = forceLayout(N, E, 375);
    const an = Math.atan2(P[4][1] - P[0][1], P[4][0] - P[0][0]), ca = Math.cos(-an), sa = Math.sin(-an);
    P = P.map(p => [p[0] * ca - p[1] * sa, -(p[0] * sa + p[1] * ca)]);
    const xs = P.slice(0, NP).map(p => p[0]), ys = P.slice(0, NP).map(p => p[1]);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, S = 9 / (Math.max(...xs) - Math.min(...xs));
    return P.map((p, i) => { const x = (p[0] - mx) * S, y = (p[1] - my) * S * 0.82; return [x, y, (x * x + y * y) / 26 + (i < NP ? 0 : (hs(i, 19) - 0.5) * 1.4)]; });
  })();
  // the rest of the estate around it: more stars in the open sky, each linked to its nearest neighbour (kept clear of the
  // path, so the path's labels have room)
  for (let i = 0, got = 0; i < 400 && got < 26; i++) {
    const x = (hs(i, 61) * 2 - 1) * 12, y = (hs(i, 67) * 2 - 1) * 7, near = W.map((w, j) => [Math.hypot(w[0] - x, w[1] - y), j]).sort((p, q) => p[0] - q[0]);
    if (near[0][0] < 1.8 || W.slice(0, NP).some(w => Math.hypot(w[0] - x, w[1] - y) < 2.4)) continue;
    const n = W.length; W.push([x, y, (x * x + y * y) / 26 + (hs(i, 71) - 0.5) * 1.4]); E.push([n, near[0][1]]); if (hs(i, 73) < 0.4 && near[1][1] >= NP) E.push([n, near[1][1]]); got++;
  }
  const NN = W.length;
  const R = W.map((_, i) => (i < NP ? 9 : 1.8 + 4.4 * hs(i, 23) * hs(i, 23)));
  const BEND = n => (n % 2 ? 0.12 : -0.12);                    // edge n's bow (the hops ride their own edges)
  // the larger stars of the estate carry a faint glyph of what they are (users, hosts, cloud, data)
  const KIND = R.map((r, i) => (i >= NP && r > 3.6 ? ['person', 'server', 'cloud', 'datalake', 'edr', 'identity'][i % 6] : null));
  const SRC = [W[0][0] - 7.5, W[0][1] - 2.2, W[0][2] + 1.5];   // where the attacker comes from: outside the sky, upper left
  const CEN = [0, -0.35, 0.6];
  const hopT = k => H0 + k * DH;                              // hop k runs hopT(k) .. hopT(k) + RUN and lands on star k
  const hopE = (u, k) => eio2(pr(u, hopT(k), hopT(k) + RUN));
  // label places per star (screen offsets) and the side each tool's tag sits on (+1 below the hop, -1 above)
  const LAB = [[-20, 6, 'right'], [0, 40, 'center'], [-18, -22, 'right'], [0, -26, 'center'], [20, 6, 'left']];
  const SIDE = [-1, 1, 1, -1, 1];
  const camK = u => {
    // follow: where the attacker is (the head of the current hop), blended with the centre so the push is not a whip
    const hp = cl((u - H0) / DH, 0, NP - 1 + RUN / DH), k = Math.min(NP - 1, Math.floor(hp)), f = eio2(cl((hp - k) / (RUN / DH)));
    const A = k === 0 ? SRC : W[k - 1], head = lp3(A, W[k], f), fol = lp3(CEN, head, 0.45 * pr(u, H0 - 0.6, H0 + 0.4));
    const pull = eio3(pr(u, PULL0, PULL1));
    return { t: lp3(fol, CEN, pull), d: lp(lp(13.5, 10.6, eio3(pr(u, 0.6, H0 + 0.6))), 11.6, pull), p: lp(0.1, 0.03, eio2(pr(u, 0, PULL1))),
             y: lp(-0.2, 0.07, eio2(pr(u, 0, PULL1))), f: 1150 };
  };
  const ellip = (p, q, ry, a, col) => {                       // a tool's view: a dashed ring around one hop
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, rx = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 + 30, ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    ga(a); c.strokeStyle = col; c.lineWidth = 1.3; c.setLineDash([3, 6]); c.lineCap = 'round'; c.beginPath(); c.ellipse(mx, my, rx, ry, ang, 0, TAU); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
    return { mx, my, rx, ang };
  };
  const edge = (x0, x1) => cl((Math.min(x0, SW - x1) - 16) / 50);   // labels leave before the frame edge cuts them
  function draw(u) {
    const ru = rest(u), cm = orbitCam(camK(Math.min(u, L))), a = pr(u, 0, 0.7), sky = 1 - 0.55 * pr(u, H0 - 0.2, H0 + 1.2);
    const S = W.map(w => cm.P(w)), lit = k => u >= hopT(k) + RUN;
    // faint curved edges (the path's own edges stay faint until lit)
    c.save(); c.lineJoin = 'round';
    E.forEach(([i, j], n) => { const p = S[i], q = S[j]; if (!p || !q) return; const pts = curvePts(p, q, BEND(n), 18), d = cl(1 - ((p[2] + q[2]) / 2 - 8) / 14);
      ga(a * (i < NP && j < NP ? 0.3 : 0.3 * sky) * (0.4 + 0.6 * d)); c.strokeStyle = NEU('#A9B3AB'); c.lineWidth = 1; c.beginPath(); pts.forEach((t, m) => (m ? c.lineTo(t[0], t[1]) : c.moveTo(t[0], t[1]))); c.stroke(); });
    c.restore();
    // the stars of the estate: small, neutral, dimming as the attack takes the stage
    for (let i = NP; i < NN; i++) { const p = S[i]; if (!p) continue; const d = cl(1 - (p[2] - 8) / 14), tw_ = 0.85 + 0.15 * Math.sin(ru * (0.8 + hs(i, 29)) + i);
      orb(p[0], p[1], R[i] * 11 / p[2], mix(NEU('#C9D2CB'), COL.cool, hs(i, 31)), a * pr(u, 0.1 + 0.03 * i % 0.6, 0.7 + 0.03 * i % 0.6) * lp(1, sky, 0.8) * (0.55 + 0.45 * d) * tw_, { halo: 2.6, rim: false });
      if (KIND[i]) icon(KIND[i], p[0] + 16 * 11 / p[2], p[1] - 14 * 11 / p[2], 15, COL.soft, { alpha: a * pr(u, 0.6, 1.2) * lp(0.9, 0.55, 1 - sky) * (0.5 + 0.5 * d) }); }
    // the hops: a ribbon of the attack's light along each edge, the attacker's head pulsing at its tip
    const curve = k => { const p = k === 0 ? cm.P(SRC) : S[k - 1], q = S[k]; return p && q ? curvePts(p, q, k === 0 ? -0.1 : BEND(k - 1), 30) : null; };
    for (let k = 0; k < NP; k++) {
      const e = hopE(u, k); if (e <= 0) continue; const pts = curve(k); if (!pts) continue;
      const part = polyPart(pts, e), tip = part[part.length - 1];
      ribbonPath(part, k === 0 ? (t => lp(0.5, 3.6, t)) : 3.6, COL.orange, a * 0.95, { tube: true, glow: 9 });
      if (e < 1) attackDot(tip[0], tip[1], 6, a, ru, 0.7);
      // the tool's view: a dashed ring around this hop only, and the tool's tag on it
      const va = a * pr(u, hopT(k) + RUN - 0.2, hopT(k) + RUN + 0.3);
      if (va > 0) {
        const p0 = k === 0 ? polyAt(pts, 0.55) : pts[0], q0 = pts[pts.length - 1], ry = 36, g = ellip(p0, q0, ry, va * 0.7, COL.soft);
        const nx = -Math.sin(g.ang), ny = Math.cos(g.ang), sd = SIDE[k] * (ny < 0 ? -1 : 1), tx = g.mx + nx * sd * (ry + 18), ty = g.my + ny * sd * (ry + 18);
        const tw2 = tchipW(TL[k][0], { size: 14, key: TL[k][1], ls: 0.3 }) / 2;
        tchip(TL[k][0], tx, ty + 5, { size: 14, key: TL[k][1], align: 'center', alpha: va * edge(tx - tw2, tx + tw2), ls: 0.3 });
      }
    }
    // the path's stars: neutral until the attacker lands, then lit in the attack's colour; the newest one pulses
    let headK = -1; for (let k = 0; k < NP; k++) if (lit(k)) headK = k;
    for (let k = 0; k < NP; k++) {
      const p = S[k]; if (!p) continue; const la = pr(u, hopT(k) + RUN - 0.1, hopT(k) + RUN + 0.3), r = R[k] * 11 / p[2];
      orb(p[0], p[1], r, mix(NEU('#DDE3DF'), COL.orange, la), a * pr(u, 0.3, 0.9), { halo: lp(2.4, 3.4, la) });
      if (la > 0) lightPool(p[0], p[1], 70, COL.orange, a * la * 0.5);
      if (k === headK) attackDot(p[0], p[1], r * 0.55, a * la, ru, 1.1);
      // its label: an icon and a name beside the star, once the attacker is there
      const ta = a * pr(u, hopT(k) + RUN, hopT(k) + RUN + 0.35);
      if (ta > 0) { const [dx, dy, al] = LAB[k], isz = 18, wl = tw(ST[k][0], { size: 15, weight: 500, fam: SANS });
        const x0 = al === 'right' ? p[0] + dx - wl - isz - 8 : al === 'center' ? p[0] + dx - (wl + isz + 8) / 2 : p[0] + dx;
        const ea = ta * edge(x0, x0 + isz + 8 + wl);
        icon(ST[k][1], x0 + isz / 2, p[1] + dy - 5, isz, COL.fg, { alpha: ea });
        line(ST[k][0], x0 + isz + 8, p[1] + dy, { size: 15, weight: 500, fam: SANS, color: COL.fg, alpha: ea }); }
    }
    title(o.kicker, o.headline, u, TTL);
  }
  return libScene({ id: o.id, L, marks: [L], look: o.look, draw }, o, 0.8);
});
