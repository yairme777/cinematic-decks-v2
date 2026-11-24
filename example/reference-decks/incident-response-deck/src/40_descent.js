/* ===== 40_descent: "Four floors down" (17.5 s, 1 hold) =====
   Treatment (treatment.md section 5, item 4; the building kit BLDG, src/06_building.js):
   Idea:      weight and depth. The attack goes down the building faster and faster as it gains privilege, then the slowest
              pull-back of the film shows the whole route at once, like an x-ray.
   Camera:    a following crane: its height follows the dot's, its yaw blends between the storeys' 40, 36, 44 and 38 deg,
              pitch 32 (as BLDG.follow, on storey framings fitted to keep both lifts in the frame: see crane below).
              0.0-0.5   wind-up: a 3 % dip toward the laptop; 0.5-2.1 the camera eases from breach's close view onto the crane.
              8.1-8.4   a 2 % push in toward the vault (the wind-up before the pull-back).
              8.4-12.4  the slowest move of the film (4.0 s, eio3): BLDG.mixView(the crane at the vault, BLDG.view.xray(), e):
                        the cross-section seen low (yaw 22, pitch 20: each storey a band of its own, its route one run, each
                        lift one vertical drop), the building at full height right of the headline column.
   Tempo:     an accelerating series, then the slowest move, then still. Storeys BLDG.cutawayAt(BLDG.storeyAt(dot)).
     0.0-0.5  breach's headline leaves upward (t1 0.1), carrying on out of its slot (gone by 0.7); its callout fades 0-0.3.
     0.5-2.1  the dot leaves the laptop past the desk's right end, onto the lane and along floor 4 into the right car
              ('desk' -> 'liftR4'); 2.1-3.5 rides down to floor 3 (1.4 s, the car with it).
     3.5-4.1  crosses floor 3 to the admin console; 4.05-4.6 a slow beat in the series, the camera still (the crane follows
              the dot, which has stopped): the console's screen turns red and flares, and the key lifts with a red burst
              (dot.flare 4.05-4.35) and locks into orbit, a 22 px glyph (dot.key, hot.console); 4.6-5.4 on into the left
              car; 5.4-6.3 rides down to floor 2 (0.9 s; the right car sets off for floor 2 at 5.4, a 1.1 s move).
     6.3-6.9  sweeps past the ledger wall and the cabinets, which flicker red as it passes (hot.ledger, hot.cabinets up and
              back), past the finance terminal (hot.finance, stays) and into the right car; 6.9-7.5 rides down to floor 1
              (0.6 s, the fastest).
     7.5-8.1  reaches the backup vault, which flares red (hot.vault).
              Shafts in from 0.9 s before each ride and out from 0.2 s after (0.6 s each). Each compromised station flares to 1
              as it is taken and settles to 0.55 (breach's flare: the screen stays red, the dot's light pool stays brightest).
     8.4-12.4 the pull-back: xray 0 -> 1 (8.8-11.2), the storeys back in bottom up (0.9 s each, 0.45 s apart) and the roof
              as glass last, shafts in (9.8-10.6), the route lighting 9.6-12.0 in the order of events (route).
     14.3-17.5  the still window: the building is composed once and reused (BLDG.drawBuffered: nothing in it moves; the dot, its
              key, the thread, the labels and the headline are drawn live on top), for the frame cost.
     HOLD 17.5  the x-ray cross-section: four storeys and the roof in glass (a faint lit fill, a floor number at each slab's
              front right corner), the lifts at the front corners, the red route along each storey and down each lift, four
              lit stations, the dot pulsing at the vault with the key in orbit, the call-out thread rising from the laptop.
   Words:     kicker "02:14 to 02:33"; headline "Four floors down in 19 minutes." (6 words, 635 px) at 12.2 (done 13.3); four
              callouts from BLDG.xrayLabels(BLDG.view.xray(), labels) at 12.4, 12.65, 12.9, 13.15 (done by 14.3), accent the
              attack's red: "Floor 4 · Dispatch" / "02:14 · booking link clicked" (right); "Floor 3 · IT" / "02:27 · admin
              key lifted" (left); "Floor 2 · Finance" / "02:31 · invoices read" (right); "Floor 1 · Server room" / "02:33 ·
              backups reached" (left); each anchored at its own station, in its own band and level with it (no nudge:
              the four read 4, 3, 2, 1 down the frame).
   Hand-over: in from breach's hold (the same view, state, thread, callout and headline at u = 0); out to spread, which draws
              this scene's last view and state, its headline and callouts at u = 0.
   Look:      studio (as breach: no blend).
   Note:      the call-out thread (BLDG's `thread`, drawn on its own as in breach) fades with floor 4 as the dot leaves it and
              comes back with floor 4 in the x-ray. */
const S_DESCENT = (() => {
  const L = 17.5, HOLDS = [L];
  const OUT_T1 = 0.1, CALL_OUT = [0, 0.3];          // breach's headline leaves; its callout fades
  const WIND = [0, 0.5], WIND_K = 1.03, ONTO = [0.5, 2.1];   // the dip toward the laptop; onto the crane
  // the accelerating series: [from, to, t0, t1] along the kit's waypoints (rides are the legs between two lift points)
  const LEGS = [['desk', 'liftR4', 0.5, 2.1], ['liftR4', 'liftR3', 2.1, 3.5], ['liftR3', 'console', 3.5, 4.1], ['console', 'liftL3', 4.6, 5.4],
                ['liftL3', 'liftL2', 5.4, 6.3], ['liftL2', 'liftR2', 6.3, 6.9], ['liftR2', 'liftR1', 6.9, 7.5], ['liftR1', 'vault', 7.5, 8.1]];
  const RIDES = [[2.1, 3.5], [5.4, 6.3], [6.9, 7.5]];
  const KEY = [4.1, 4.6], CONSOLE = 4.05, R_SET = [5.4, 6.5];        // the key lifts; the console turns red; the right car sets off
  const KEY_FLARE = [4.05, 4.35];                                    // the red burst as the key lifts (the camera is still)
  const PUSH = [8.1, 8.4], PUSH_K = 1.02, PULL = [8.4, 12.4];       // the wind-up and the slowest pull-back
  const XRAY = [8.8, 11.2], BACK = [9.0, 9.45, 9.9, 10.35], BACK_D = 0.9, SHAFTS_X = [9.8, 10.6], ROUTE = [9.6, 12.0];
  const HEAD_T0 = 12.2, LABEL_T0 = 12.4, LABEL_DT = 0.25;
  const STILL = 14.3;                                                // the x-ray's still window: the building composed once (BLDG.drawBuffered)
  const KICK = '02:14 to 02:33', HEAD = 'Four floors down in 19 minutes.';
  const LABELS = [['Floor 4 · Dispatch', '02:14 · booking link clicked'], ['Floor 3 · IT', '02:27 · admin key lifted'],
                  ['Floor 2 · Finance', '02:31 · invoices read'], ['Floor 1 · Server room', '02:33 · backups reached']];

  /* ---- the dot's path and clock ---- */
  const P = u => S_BREACH.pingT + stillClock(u, HOLDS, 0.8);        // the pulse (and the key's orbit) carries on from breach
  function dotP(u) {
    if (u < LEGS[0][2]) return BLDG.way('desk');
    for (const [a, b, t0, t1] of LEGS) if (u < t1) return u < t0 ? BLDG.way(a) : BLDG.along(a, b, eio2(pr(u, t0, t1)));
    return BLDG.way('vault');
  }
  // when the dot passes a station's waypoint (computed once: the floor-2 flickers are timed to the dot)
  const passT = (name, t0, t1) => { const w = BLDG.way(name); let best = t0, bd = 1e9; for (let i = 0; i <= 600; i++) { const t = lp(t0, t1, i / 600), p = dotP(t), d = Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]); if (d < bd) { bd = d; best = t; } } return best; };
  const T_LEDGER = passT('ledger', 6.3, 6.9), T_CAB = passT('cabinets', 6.3, 6.9), T_FIN = passT('finance', 6.3, 6.9), T_VAULT = 7.95;
  const flick = (u, t) => pr(u, t - 0.04, t + 0.04) * (1 - pr(u, t + 0.26, t + 0.44));   // up as the dot passes, then back

  /* ---- the building's state ---- */
  const ZF = BLDG.ZF, HOVER = BLDG.HOVER;
  const inRide = (u, r) => u >= r[0] && u < r[1];
  const carR = u => (u < RIDES[0][0] ? ZF(3) : inRide(u, RIDES[0]) ? dotP(u)[2] - HOVER : u < R_SET[0] ? ZF(2) : u < R_SET[1] ? lp(ZF(2), ZF(1), eio2(pr(u, R_SET[0], R_SET[1])))
    : u < RIDES[2][0] ? ZF(1) : inRide(u, RIDES[2]) ? dotP(u)[2] - HOVER : ZF(0));
  const carL = u => (u < RIDES[1][0] ? ZF(2) : inRide(u, RIDES[1]) ? dotP(u)[2] - HOVER : ZF(1));
  // the shafts: only the lift about to run or running, as tall as its ride (two storeys); both, full height, in the x-ray (the
  // whole building). Each ride's shaft in from 0.9 s before it, out from 0.2 s after (0.6 s each)
  const RIDE_SIDE = ['R', 'L', 'R'], RIDE_F = [2, 1, 0];          // which lift, and the storey each ride ends on
  const rideA = (u, i) => pr(u, RIDES[i][0] - 0.9, RIDES[i][0] - 0.3) * (1 - pr(u, RIDES[i][1] + 0.2, RIDES[i][1] + 0.8));
  const shafts = u => { const x = pr(u, SHAFTS_X[0], SHAFTS_X[1]); if (x > 0) return x;   // the cross-section (after every ride)
    const o = { L: 0, R: 0 }; RIDES.forEach((r, i) => { o[RIDE_SIDE[i]] = Math.max(o[RIDE_SIDE[i]], rideA(u, i)); }); return o; };
  const shaftZ = u => { if (u >= SHAFTS_X[0]) return null; const o = {};
    RIDES.forEach((r, i) => { if (rideA(u, i) > 0) o[RIDE_SIDE[i]] = [ZF(RIDE_F[i]) - 40, ZF(RIDE_F[i] + 1) + 420]; }); return o; };
  const storeys = u => { if (u < PULL[0]) return BLDG.cutawayAt(BLDG.storeyAt(dotP(u)));
    const base = BLDG.cutawayAt(0); return base.map((a, i) => (i === 0 ? a : lp(a, 1, pr(u, BACK[i - 1], BACK[i - 1] + BACK_D)))); };
  const state = u => ({ storeys: storeys(u), roof: pr(u, BACK[3], BACK[3] + BACK_D), xray: eio2(pr(u, XRAY[0], XRAY[1])),
    hot: { laptop: S_BREACH.HOT_REST, console: S_BREACH.flare(u, CONSOLE), ledger: flick(u, T_LEDGER), cabinets: flick(u, T_CAB), finance: S_BREACH.flare(u, T_FIN - 0.04), vault: S_BREACH.flare(u, T_VAULT) },
    route: [0, eio2(pr(u, ROUTE[0], ROUTE[1]))], shafts: shafts(u), shaftZ: shaftZ(u), cars: { L: carL(u), R: carR(u) },
    dot: { p: dotP(u), r: S_BREACH.DOT_R, T: P(u), period: S_BREACH.PERIOD, key: eo3(pr(u, KEY[0], KEY[1])), flare: pr(u, KEY_FLARE[0], KEY_FLARE[1]) } });

  /* ---- the camera ---- */
  const V_B = S_BREACH.V_END, V_W = S_BREACH.zoomAt(V_B, BLDG.at(V_B, 'laptop'), WIND_K), V_XR = BLDG.view.xray();
  // the following crane, as BLDG.follow (the target's height follows the dot's; yaw, target and scale blend between the storeys'
  // framings by eio2 of the dot's storey as a number), on framings of its own: BLDG.follow frames a storey under a headline and
  // leaves the right lift below the frame's bottom edge (the dot would ride out of the frame), and its scale steps between
  // storeys. Each storey is fitted with BLDG.fitView at its own yaw (BLDG.view.storey(f).yaw), pitch 32, over its stations, both
  // lift landings and the storey's walls (footprint x -650..1820, y -362..520, walls 470 high: treatment section 4.2)
  const CR_ST = [['rackA', 'rackB', 'vault'], ['ledger', 'cabinets', 'finance'], ['server', 'console', 'keys'], ['desk4', 'laptop', 'board']];
  const CV = CR_ST.map((ids, f) => { const Z = ZF(f), X = BLDG.XR, XL = BLDG.XL, Y = BLDG.YL;
    return BLDG.fitView(BLDG.view.storey(f).yaw, BLDG.view.storey(f).pitch, BLDG.pts(...ids).concat([[X, Y, Z], [XL, Y, Z], [X, Y + 150, Z], [XL - 150, Y, Z],
      [-650, -362, Z + 470], [1820, -362, Z + 470], [-650, 520, Z], [1820, 520, Z]]), 1380, 760, 800, 470, 1.2, Z + 150); });
  const crane = p => { const f = BLDG.storeyAt(p), i = Math.min(2, Math.floor(f)), e = eio2(f - i), A = CV[i], B = CV[i + 1];
    return { yaw: lp(A.yaw, B.yaw, e), pitch: A.pitch, tx: lp(A.tx, B.tx, e), ty: lp(A.ty, B.ty, e), tz: p[2] - HOVER + 150, s: Math.exp(lp(Math.log(A.s), Math.log(B.s), e)) }; };
  const V_V = crane(BLDG.way('vault')), V_P = S_BREACH.zoomAt(V_V, BLDG.toScreen(V_V, BLDG.way('vault')), PUSH_K);
  function view(u) {                                // (the ends return the keys themselves, so the seams are exact)
    if (u <= WIND[0]) return V_B;
    if (u >= PULL[1]) return V_XR;
    if (u < WIND[1]) return BLDG.mixView(V_B, V_W, eio2(pr(u, WIND[0], WIND[1])));
    if (u < PUSH[0]) return BLDG.mixView(V_W, crane(dotP(u)), eio2(pr(u, ONTO[0], ONTO[1])));
    if (u < PULL[0]) return BLDG.mixView(V_V, V_P, eio2(pr(u, PUSH[0], PUSH[1])));
    return BLDG.mixView(V_P, V_XR, eio3(pr(u, PULL[0], PULL[1])));
  }

  /* ---- words ---- */
  // the storey callouts (placed for the x-ray view by the kit: each level with its own storey's station, which sits in its own
  // band, on alternating sides, 34 px or more clear of the building's silhouette); a: their alpha
  const labels = (u, a) => { if (u < LABEL_T0 || a <= 0.003) return; BLDG.xrayLabels(V_XR, LABELS.map(x => ({ name: x[0], facts: [x[1]] })))
    .forEach((lb, i) => callout(null, lb.P, lb.offs, LABELS[i][0], [LABELS[i][1]], LABEL_T0 + LABEL_DT * i, u, a, COL.orange)); };
  const words = (u, t1) => title(KICK, HEAD, u, HEAD_T0, t1);
  const L_B = S_BREACH.L;

  return {
    id: 'descent', L, marks: HOLDS, look: 'studio',
    draw(u) {
      const v = view(Math.min(u, L)), st = state(u);
      if (u >= STILL) BLDG.drawBuffered(v, st, 'descent-xray'); else BLDG.draw(v, st);
      S_BREACH.core(v, st.dot, 1);                                     // the dot's hot core (see breach)
      S_BREACH.thread(v, 1, st.storeys[3]);                            // the call-out, faded with floor 4
      S_BREACH.callAt(v, u + L_B, 1 - pr(u, CALL_OUT[0], CALL_OUT[1]));  // breach's callout, fading
      // breach's headline, leaving upward out of its slot (see breach)
      S_BREACH.words(u + L_B, L_B + OUT_T1);
      labels(u, 1); words(u);
    },
    // for spread (the continuation): the x-ray view, the state, the callouts, the headline and the dot's clock
    V_XR, state, labels, words, P, pingT: P(L),
  };
})();
