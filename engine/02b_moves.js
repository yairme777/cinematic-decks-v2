/* ---------- camera moves by name: each one a reason (references/director-rules.md) ----------
   Every move returns the camera key at scene time u, built from a starting orbit key k = { t, d, p, y, f } over [t0, t1].
   Before t0 the key is k; after t1 it rests on the move's end key, so the camera arrives and stays (holds stay still).
   Chain moves by feeding one move's end key (MOVE.end(...)) to the next, or schedule them with camPath.
     push(k, u, t0, t1, s)       look closer: the distance shrinks to k.d * s (s < 1), with a small pull-back wind-up
     pull(k, u, t0, t1, s)       context: the distance grows to k.d * s (s > 1); calm, decelerating
     crane(k, u, t0, t1, dy, dp) structure: the target rises by dy (world y is down: dy < 0 goes up) and the pitch tilts by dp
     whip(k, u, t0, t1, dyaw)    fragmentation, moving on: a fast yaw with a wind-up and an exponential snap
     orbit(k, u, t0, t1, dyaw)   reveal a form in depth: a slow, even yaw round the target
     chase(k, u, at, lead)       urgency: the target follows the point at(u) (a protagonist), leading it by lead seconds
   Example: const cam = u => u < 4 ? MOVE.pull(K0, u, 0.5, 4, 2.2) : MOVE.crane(MOVE.end.pull(K0, 2.2), u, 4, 7, -3, 0.2); */
const MOVE = (() => {
  const at = (k, d) => Object.assign({}, k, d);
  const end = {
    push: (k, s = 0.6) => at(k, { d: k.d * s }),
    pull: (k, s = 1.8) => at(k, { d: k.d * s }),
    crane: (k, dy = -3, dp = 0.2) => at(k, { t: [k.t[0], k.t[1] + dy, k.t[2]], p: k.p + dp }),
    whip: (k, dyaw = 1.2) => at(k, { y: k.y + dyaw }),
    orbit: (k, dyaw = 0.6) => at(k, { y: k.y + dyaw }),
  };
  return {
    end,
    push: (k, u, t0, t1, s = 0.6) => at(k, { d: lp(k.d, k.d * s, wind(pr(u, t0, t1), 0.04)) }),
    pull: (k, u, t0, t1, s = 1.8) => at(k, { d: lp(k.d, k.d * s, eo3(pr(u, t0, t1))) }),
    crane: (k, u, t0, t1, dy = -3, dp = 0.2) => mixK(k, end.crane(k, dy, dp), eio3(pr(u, t0, t1))),
    whip: (k, u, t0, t1, dyaw = 1.2) => { const e = pr(u, t0, t1); return at(k, { y: k.y + dyaw * (e < 0.25 ? wind(e, 0.06) : xio((e - 0.25) / 0.75)) }); },
    orbit: (k, u, t0, t1, dyaw = 0.6) => at(k, { y: k.y + dyaw * eio2(pr(u, t0, t1)) }),
    chase: (k, u, atFn, lead = 0.25) => at(k, { t: atFn(u + lead) }),
  };
})();
