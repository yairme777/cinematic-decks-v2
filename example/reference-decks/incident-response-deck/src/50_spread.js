/* ===== 50_spread: "One key, three more sites" (12.0 s, 1 hold) =====
   Treatment (treatment.md section 5, item 5; the kits BLDG, src/06_building.js, then MAP, src/05_map.js):
   Idea:      pull back = the context you were missing. Headquarters was one site of eleven, and the stolen key opens the rest.
   Camera:    0.0-0.3   descent's headline and callouts leave (exits faster: the headline carries on upward out of its slot,
                        gone by 0.55; the callouts fade).
              0.3-2.0   the building cranes up to top-down and pushes in until the roof covers the frame (a push in before the
                        pull back is the wind-up): BLDG.mixView(view.xray(), view.top(), eio3); xray 1 -> 0 (the glass roof turns
                        solid), the route, the shafts, the key and the call-out thread go; the dot rises from the vault to the
                        roof's centre, its radius growing to MAP.PORTAL_R. 2.0-2.1 the covered frame rests.
              2.1       the switch, on the covered frame: MAP.draw at MAP.portalKey('hq') with portal 1 (the same flat colour,
                        the same dot at the same place, radius and clock).
              2.1-4.4   the reverse dive (pull back: context): MAP.flight(u, 2.1, 4.4, portalKey, K_OV, { T: 26, Y: -8 }),
                        portal 1 -> 0 (2.1-3.2: the corners round off and the words return); then a lock-off.
   Tempo:     calm crane and pull; 4.4-4.8 a wind-up (the dot dips in scale, then swells); 4.8-6.8 the spread, an accelerating
              series: red spokes shoot out (eo2, a bright head on each) to Warehouse north (4.8-5.9), the cold store (5.6-6.4)
              and the cloud tenant (6.2-6.8); at each arrival a red ripple, the rim turns red, a red key glyph lands; then still.
     HOLD 12.0  the overview again (MAP.K_OV): HQ red with its four floor bars red, three red spokes with a travelling glow at
              rest, three red sites with their key glyphs and 'key used' lines, everything else calm; the dot at HQ.
   Words:     kicker "02:36 to 02:41"; headline "One stolen key. Three more sites." (6 words, 682 px) at 7.0 (done 8.1); the
              sites' detail lines 'key used 02:36 / 02:39 / 02:41' fade in 7.4-8.0 (detail, detailA). 3.9 s of reading.
   The dot at the hold: MAP.dotAt(MAP.cam(MAP.K_OV)) = (800, 450), r 7, its clock exported (pingT): that is where and how
              makeAct picks it up.
   Hand-over: in from descent's hold (its view, state, callouts and headline at u = 0); out to act2: faceAt(rw) draws this
              scene's last frame without the dot and without the floor (the gallery's screen draws the floor), rewound by rw
              (0 = exactly the last frame; 1 = the night at 02:29: the three red spokes retracted into HQ, far ends first,
              the keys, red rims and 'key used' lines gone, floors 2 and 1 no longer red: floors [0, 0, 1, 1]).
   Look:      constellation, entryMix(u) = eio2(pr(u, 0.3, 2.0)): the finish blends during the crane and is complete when the
              roof covers the frame (2.0), so the backdrop switches under it and the covered frame rests unchanged to the switch. */
const S_SPREAD = (() => {
  const L = 12.0, HOLDS = [L];
  const OUT = [0, 0.3];                             // descent's headline (t1 0) and callouts leave
  const CRANE = [0.3, 2.0], XRAY_OUT = [0.3, 1.2], GONE = [0.3, 0.9];   // crane up and push in; the x-ray specifics go
  const RISE = [0.3, 1.8], R_GROW = [0.8, 2.0];     // the dot rises to the roof's centre; its radius grows to MAP.PORTAL_R
  const CORE_OUT = [0.9, 1.6];                      // the building's hot core leaves the dot (the map's dot has none)
  const SWITCH = 2.1;                               // building -> map, on the covered frame
  const PULL = [2.1, 4.4], PORTAL = [2.1, 3.2], MOTES = [3.0, 4.0];
  const WIND = [4.4, 4.6, 4.8], BURST = [4.8, 5.5];  // the dot dips, swells, and lets go
  const SPOKE = { north: [4.8, 5.9], cold: [5.6, 6.4], cloud: [6.2, 6.8] };
  const USED = { north: 'key used 02:36', cold: 'key used 02:39', cloud: 'key used 02:41' };
  const MINUTE = { cloud: 41, cold: 39, north: 36 };   // when the key signed in at each site (for the rewind)
  const DETAIL0 = 7.4, DETAIL_D = 0.45, DETAIL_DT = 0.075;
  const HEAD_T0 = 7.0;
  const KICK = '02:36 to 02:41', HEAD = 'One stolen key. Three more sites.';
  const L_D = S_DESCENT.L;

  /* ---- clocks ---- */
  const P = u => S_DESCENT.pingT + stillClock(u, HOLDS, 0.8);        // the dot's pulse carries on from descent
  const T = u => S_ESTATE.T(S_ESTATE.L) + stillClock(u, HOLDS, 0.9);  // the map's idle clock (hidden at the switch)

  /* ---- the building part (u < SWITCH) ---- */
  const V_XR = S_DESCENT.V_XR, V_TOP = BLDG.view.top(), D_END = S_DESCENT.state(L_D);
  const bView = u => (u <= CRANE[0] ? V_XR : u >= CRANE[1] ? V_TOP : BLDG.mixView(V_XR, V_TOP, eio3(pr(u, CRANE[0], CRANE[1]))));
  const bState = u => Object.assign({}, D_END, { xray: 1 - eio2(pr(u, XRAY_OUT[0], XRAY_OUT[1])), routeA: 1 - pr(u, GONE[0], 1.0), shafts: 1 - pr(u, GONE[0], GONE[1]),
    dot: Object.assign({}, D_END.dot, { p: lp3(BLDG.way('vault'), BLDG.way('roof'), eio3(pr(u, RISE[0], RISE[1]))), r: lp(D_END.dot.r, MAP.PORTAL_R, eio2(pr(u, R_GROW[0], R_GROW[1]))),
      T: P(u), key: 1 - pr(u, GONE[0], GONE[1] - 0.1), pool: 1 - pr(u, RISE[0], RISE[0] + 0.35) }) });   // its pool fades as it rises
  function bldgFrame(u) {
    const v = bView(u), st = bState(u);
    BLDG.draw(v, st);
    S_BREACH.core(v, st.dot, 1 - pr(u, CORE_OUT[0], CORE_OUT[1]));    // the dot's hot core goes before the covered frame
    S_BREACH.thread(v, 1, 1 - pr(u, GONE[0], GONE[1] - 0.1));        // the call-out thread goes with the x-ray
    S_DESCENT.labels(u + L_D, 1 - pr(u, OUT[0], OUT[1]));             // descent's callouts fade
  }

  /* ---- the map part (u >= SWITCH) ---- */
  const K_PORT = MAP.portalKey('hq');
  const mapKey = u => MAP.flight(u, PULL[0], PULL[1], K_PORT, MAP.K_OV, { T: 26, Y: -8 });
  const arrive = id => SPOKE[id][1];
  const headBox = () => [80, 60, 96 + tw(HEAD, { size: 46, weight: 500, fam: DISP, ls: -0.8 }) + 40, 215];
  // rw: the rewind for act2 (0 = as built here); each event undone as the rewound clock (02:41 -> 02:29) passes its minute
  const minute = rw => 41 - 12 * rw;
  const still = (rw, m) => eio2(cl(minute(rw) - m + 1));            // 1 while the clock reads m or later, 0 a minute before
  function mapState(u, rw = 0) {
    const red = {}, siteRed = {}, ripple = {}, keys = {}, detail = {}, detailA = {};
    MAP.ATTACKED.forEach((id, i) => { const t = arrive(id), k = still(rw, MINUTE[id]);
      red[id] = eo2(pr(u, SPOKE[id][0], t)) * k; siteRed[id] = pr(u, t, t + 0.2) * k; ripple[id] = pr(u, t, t + 0.8); keys[id] = pr(u, t, t + 0.4) * k;
      detail[id] = USED[id]; detailA[id] = pr(u, DETAIL0 + DETAIL_DT * i, DETAIL0 + DETAIL_DT * i + DETAIL_D) * k; });
    return MAP.state({ hqRed: 1, floors: [still(rw, 33), still(rw, 31), 1, 1], portal: 1 - eio2(pr(u, PORTAL[0], PORTAL[1])), motes: pr(u, MOTES[0], MOTES[1]),
      red, siteRed, ripple, keys, detail, detailA, head: u >= HEAD_T0 ? headBox() : null });
  }
  // the dot's scale: a dip, a swell, then it lets go as the spokes leave (back to 1 well before the hold)
  const dotK = u => (u < WIND[1] ? 1 - 0.14 * eio2(pr(u, WIND[0], WIND[1])) : u < WIND[2] ? lp(0.86, 1.3, eio2(pr(u, WIND[1], WIND[2]))) : lp(1.3, 1, eio2(pr(u, BURST[0], BURST[1]))));
  const words = (u, t1) => title(KICK, HEAD, u, HEAD_T0, t1);
  // the point at length fraction f along a floor polyline (the kit grows each red spoke from HQ by length: its tip)
  const tipOf = (pts, f) => { let L_ = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); seg.push(d); L_ += d; }
    let w = L_ * cl(f); for (let i = 1; i < pts.length; i++) { if (w <= seg[i - 1] || i === pts.length - 1) { const k = seg[i - 1] ? Math.min(1, w / seg[i - 1]) : 0; return [lp(pts[i - 1][0], pts[i][0], k), 0, lp(pts[i - 1][2], pts[i][2], k)]; } w -= seg[i - 1]; }
    return pts[pts.length - 1]; };
  function mapFrame(u) {
    const cm = MAP.cam(mapKey(Math.min(u, L))), st = mapState(u);
    MAP.draw(cm, st, T(u));
    // a bright head on each spoke while it grows (the attack's light, as the kit's pulse on the call-out thread): one or two
    // movers at a time, none once a spoke has arrived (so the hold, and act2's face, have none)
    for (const id of MAP.ATTACKED) { const f = st.red[id]; if (f <= 0.002 || f >= 1) continue; const p = cm.P(tipOf(MAP.SPOKER[id], f));
      if (ok3(p)) dot(p[0], p[1], 4.5, mix(COL.orange, '#FFFFFF', 0.5), pr(f, 0, 0.06) * (1 - pr(f, 0.92, 1)), 3); }
    const d = MAP.dotAt(cm); if (!d) return;
    if (u > BURST[0] && u < BURST[0] + 0.6) ringAt(d.x, d.y, d.r + 40 * eo3(pr(u, BURST[0], BURST[0] + 0.6)), COL.orange, 0.7 * (1 - pr(u, BURST[0], BURST[0] + 0.6)), 1.8);
    attackDot(d.x, d.y, d.r * dotK(u), 1, P(u), S_BREACH.PERIOD);
  }

  return {
    id: 'spread', L, marks: HOLDS, look: 'constellation', entryMix: u => eio2(pr(u, CRANE[0], CRANE[1])),
    draw(u) {
      if (u < SWITCH) bldgFrame(u); else mapFrame(u);
      // descent's headline, leaving upward out of its slot (see breach)
      S_DESCENT.words(u + L_D, L_D + OUT[0]);
      words(u);
    },
    // for act2 (makeAct's face and carry): the last frame without the dot and the floor, rewound by rw (0..1). o.u: act2's scene
    // time; o.out: the act2 time at which this headline leaves upward (none: it stays). The dot: (800, 450), r 7, clock pingT.
    faceAt(rw = 0, o = {}) {
      MAP.draw(MAP.cam(MAP.K_OV), mapState(L, rw), T(L));
      words(L + (o.u || 0), o.out === undefined ? undefined : L + o.out);
    },
    minute, pingT: P(L), dotAt: () => MAP.dotAt(MAP.cam(MAP.K_OV)), mapState, T,
  };
})();
