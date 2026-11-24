/* ===== 20_estate: "The estate at night" (10.0 s, 1 hold) =====
   Treatment (treatment.md section 5, item 2; the map kit MAP, src/05_map.js):
   Idea:      the stage, at scale. The company is eleven sites and two analysts at 02:10; the map is the film's table of
              contents and comes back in every part.
   Camera:    a crane down (entering a world of detail) from a high key over the estate (d 26) to the overview MAP.K_OV over
              4.2 s on the Atlas ease, tilting back up to 42 deg and turning up to 10 deg in flight, face-on at both ends
              (MAP.fly); then a lock-off.
   Tempo:     the world boots up briskly while the camera is slow (MAP.boot: HQ at 0.6, spokes 1.0-2.0, sites as their spokes
              reach them, the ring road 1.8-2.8, words HQ outward 3.8-4.4, the analysts 4.2-4.6); motes on stillClock; then still.
     0.0-1.0  a cross-dissolve from the welcome (a chapter break): the new floor (the constellation stage) comes in at alpha k =
              eio2(pr(u, 0, 1)), the welcome's last frame (prev) fades out over it at 1 - k, and the new world comes in at k;
              entryMix blends the finish the same way. prev is drawn under withAlpha(1 - k), so its words fade with it: with a
              finish the film driver holds every word back and draws it after the finish, faded only by covers drawn after
              it, and the new floor here is drawn before prev, so a prev drawn at full strength would keep its whole title
              block on top of the new world until the dissolve ends.
     0.0-4.2  the crane down; the estate boots under it.
     4.6      the headline rises (done 5.7).
     HOLD 10.0  the whole estate face-on, every card named, the two analysts on security operations, the motes still,
              HQ at the centre (800, 450); the headline box (state.head) holds only stars.
   Words:     kicker "02:10 · The estate"; headline "A quiet night across the estate." (6 words, 648 px).
   Hand-over: in from the welcome's last frame (prev, dissolve); out to breach, which calls MAP.draw with this scene's last
              key (MAP.K_OV), state (MAP.boot at L with the head box) and idle clock (T(L)), and draws this headline (t0 in
              the past) until it leaves upward.
   Look:      constellation, entryMix(u) = eio2(pr(u, 0, 1)). */
const S_ESTATE = (() => {
  const L = 10.0, HOLDS = [L];
  const ENT = 1.0;                                  // the dissolve from the welcome
  const CRANE = [0, 4.2], TILT = 42, YAW = 10;      // the crane down to the overview (degrees in flight)
  const HEAD_T0 = 4.6;                              // the headline (done at 5.7: 4.3 s of reading before the hold)
  const KICK = '02:10 · The estate', HEAD = 'A quiet night across the estate.';
  const K_HIGH = { t: [0.3, 0, -0.2], d: 26, p: MAP.FACE, y: 0, f: MAP.F };   // high over the estate, face-on
  const T = u => stillClock(u, HOLDS, 0.9);         // the map's idle clock (motes): exactly still around the hold
  const camKey = u => MAP.fly(K_HIGH, MAP.K_OV, MAP.ease(pr(u, CRANE[0], CRANE[1])), { T: TILT, Y: YAW });
  // the headline's box (kept clear of cards: at the overview it holds only stars), from the headline's own width
  const headBox = () => [80, 60, 96 + tw(HEAD, { size: 46, weight: 500, fam: DISP, ls: -0.8 }) + 40, 215];
  const state = (u, o = {}) => MAP.boot(u, Object.assign({ head: u >= HEAD_T0 ? headBox() : null }, o));
  function world(u) { MAP.draw(MAP.cam(camKey(Math.min(u, L))), state(u), T(u)); }
  // the headline in this scene's time; t1: when it leaves upward (breach passes it)
  const words = (u, t1) => title(KICK, HEAD, u, HEAD_T0, t1);
  return {
    id: 'estate', L, marks: HOLDS, look: 'constellation', entryMix: u => eio2(pr(u, 0, ENT)),
    draw(u, prev) {
      const k = eio2(pr(u, 0, ENT));
      // the dissolve: the new floor comes in at k, the welcome fades out over it at 1 - k (its words too: they are drawn after
      // the finish at the alpha they get here), the new world comes in at k. At u = 0, k = 0: exactly the welcome's last frame
      if (k < 1) { backdrop(k); withAlpha(1 - k, prev); }
      withAlpha(k, () => world(u));
      words(u);
    },
    // for breach (the continuation): the last key, the state, the idle clock and the headline
    key: MAP.K_OV, state, T, words, headBox,
  };
})();
