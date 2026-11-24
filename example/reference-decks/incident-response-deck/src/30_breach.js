/* ===== 30_breach: "In through the top floor" (11.0 s, 1 hold) =====
   Treatment (treatment.md section 5, item 3; the kits MAP, src/05_map.js, then BLDG, src/06_building.js):
   Idea:      the burden falls from above. The attack arrives as a red dot falling onto headquarters; the camera dives after
              it into the HQ card, which turns out to be the building's roof, and tilts down into the top storey.
   Camera:    0.0-0.5   wind-up: the map camera eases back 3 % (a pull before the push).
              1.2-2.8   the dive (look closer): MAP.fly from the wound-up overview to MAP.portalKey('hq'), tilt 26 deg and yaw
                        8 deg in flight, face-on at both ends; the card's width fills the frame (its depth 1000 of the 900 px).
              1.9-2.8   the portal: state.portal 0 -> 1 (corners square off, words and floor bars fade, the fill turns to
                        MAP.ROOF, opaque). 2.8-2.9 the frame rests: one flat colour plus the dot (the dive ends before the
                        switch, and the dot's pulse is mid-phase there, far from a wrap).
              2.9       the switch, on the covered frame: BLDG.draw(BLDG.view.top(), { roof: 1, dot }) is the same flat colour
                        (the kit draws only the roof under a covering roof) and the same dot (MAP.PORTAL_R, the same clock).
              2.9-5.3   tilt down into floor 4 (entering a world of detail): BLDG.mixView(view.top(), view.storey(3), eio3);
                        the roof fades 3.0-4.0; storeys BLDG.cutaway(3) (floors below dark at 0.38, for depth).
              5.3-6.7   a slow push in, 1.25x (look closer), about the laptop, onto the dispatch cluster (the two desks, the
                        laptop, the route board), eio2 into rest; then still. The hold's view also sits 42 px lower than the
                        push alone would put it (V_END, a lens shift: LOWER), so the back wall's top corner stays below the
                        headline (with the push alone it rose into it, behind 'through': y 130, the descenders end at 151).
   Tempo:     a fast fall (0.4-1.2, ei3, with a comet trail; it lands on the HQ card at 1.2 with a red ripple: hqRed, floor
              4's bar red), a calm dive and tilt, a fast flare (5.0-5.6: hot.laptop up to 1, settling to 0.55 by 6.1 so the
              screen stays red and the dot's own light pool stays the brightest red on the floor; the call-out thread shoots up
              out of the frame), then still.
   The dot:   MAP.dotAt(cm) on the map (it grows with the zoom to MAP.PORTAL_R = 18.07 px); in the building at the roof's
              centre at 2.9, sinking through the roof and gliding down to rest over the laptop, under the callout's anchor
              3.2-5.0 (BLDG.along('roof', 'desk', e)), its radius easing to 9 px, a hot core coming up in it (3.6-4.4: the kit's
              light pool under it is the same red), its light pool fading in on the floor as it comes down. Its pulse clock
              starts here (stillClock: exactly still around the hold). Only the dot has a pool: the compromised station keeps
              its red screen and flares on it, with no floor glow of its own (two pools read as a red smear).
   HOLD 11.0  floor 4 at yaw 40, pitch 32, 1.25x on the dispatch cluster: the two dispatch desks with their empty chairs, the
              dispatcher at the open laptop, the red dot over the desk and its pool on the floor, the laptop's red screen, the
              route board, the call-out thread; the lit floor edge and lane; the storeys below dark under it; the back wall's
              top corner at y 172, about 20 px below the headline's descenders.
   Words:     estate's headline leaves upward at 0.1, carrying on out of its slot (mtext's exit, gone by 0.65; the slot is a
              clip, which the film driver keeps under a finish); kicker "02:14 · Floor 4, dispatch"; headline "It came in through the
              top floor." (7 words) at 6.6 (done 7.8); a callout on the laptop at 6.8 (accent: the attack's red):
              "Dispatch laptop" / "a booking link, clicked at 02:14" (done 7.95). 3 s of reading before the hold.
   Hand-over: in from estate's last frame (MAP.draw with its key, state and clock; its headline drawn on, then leaving);
              out to descent, which draws the building with this scene's last view and state, its headline and callout.
   Look:      studio, entryMix(u) = eio2(pr(u, 1.2, 2.8)): the finish blends during the dive and the backdrop switches under
              the covered frame.
   Note:      the call-out thread is drawn by a second BLDG.draw with only the thread in it (everything else off), so the
              next scenes can fade it with floor 4 (the kit's own `thread` ties its alpha to its length). */
const S_BREACH = (() => {
  const L = 11.0, HOLDS = [L];
  const OUT_T1 = 0.1;                               // estate's headline leaves upward
  const HEAD_OFF = 0.7;                             // estate's headline box released (the headline is gone)
  const WIND = [0, 0.5], WIND_K = 0.03;             // the map camera eases back 3 %
  const FALL = [0.4, 1.2], LAND = 1.2, TRAIL = 0.16; // the dot falls onto HQ, and lands; its trail: the last 0.16 s of the fall
  const DIVE = [1.2, 2.8], PORTAL = [1.9, 2.8];     // the dive into the HQ card; the portal
  const SWITCH = 2.9;                               // map -> building, on the covered frame
  const TILT = [2.9, 5.3], ROOF_OUT = [3.0, 4.0];   // tilt down into floor 4; the roof fades
  const SINK = [3.2, 5.0], R_EASE = [2.9, 4.6];     // the dot sinks through the roof onto the laptop; its radius to 9 px
  const FLARE = [5.0, 5.6];                         // the laptop's screen and the call-out thread
  const HOT_REST = 0.55;                            // a compromised station after its flare: red screen, its floor glow halved
  const DRIFT = [5.3, 6.7], DRIFT_K = 1.25;         // the slow push in, onto the dispatch cluster
  const LOWER = 42;                                 // ... and the hold's view 42 px lower: the back wall's top corner clears the headline
  const HEAD_T0 = 6.6, CALL_T0 = 6.8;
  const KICK = '02:14 · Floor 4, dispatch', HEAD = 'It came in through the top floor.';
  const CALL = ['Dispatch laptop', ['a booking link, clicked at 02:14']], CALL_OFF = [[0, 70, -90]];
  const DOT_R = 9, PERIOD = 1.2;

  /* ---- clocks ---- */
  const P = u => stillClock(u, HOLDS, 0.8);         // the dot's pulse (and its key's orbit later): exactly still at the hold
  const T = u => S_ESTATE.T(S_ESTATE.L) + stillClock(u, HOLDS, 0.9);   // the map's idle clock carries on from estate

  /* ---- the map part (u < SWITCH) ---- */
  const K_W = u => Object.assign({}, S_ESTATE.key, { d: S_ESTATE.key.d * (1 + WIND_K * eio2(pr(u, WIND[0], WIND[1]))) });
  const K_PORT = MAP.portalKey('hq');
  const mapKey = u => (u < DIVE[0] ? K_W(u) : MAP.fly(K_W(WIND[1]), K_PORT, MAP.ease(pr(u, DIVE[0], DIVE[1])), { T: 26, Y: 8 }));
  const mapState = u => S_ESTATE.state(S_ESTATE.L, {
    head: u < HEAD_OFF ? S_ESTATE.headBox() : null,
    hqRed: eo2(pr(u, LAND, LAND + 0.25)), floors: [0, 0, 0, eo2(pr(u, LAND + 0.1, LAND + 0.4))], ripple: { hq: pr(u, LAND, LAND + 0.8) },
    portal: eio2(pr(u, PORTAL[0], PORTAL[1])), motes: 1 - pr(u, 1.4, 2.4) });
  // the fall: from above the top edge straight down onto HQ's centre, accelerating (ei3)
  const fallDy = (u, y) => -(1 - ei3(pr(u, FALL[0], FALL[1]))) * (y + 50);
  function mapFrame(u) {
    const cm = MAP.cam(mapKey(u));
    MAP.draw(cm, mapState(u), T(u));
    const d = MAP.dotAt(cm); if (!d || u < FALL[0]) return;
    if (u < LAND + 0.15) {                          // the comet trail of the fall: fading to its tail, gone just after the landing
      const y1 = d.y + fallDy(u, d.y), y0 = Math.max(y1 - 170, d.y + fallDy(Math.max(FALL[0], u - TRAIL), d.y)), fade = 1 - pr(u, LAND, LAND + 0.15);
      if (y1 - y0 > 2) for (const [w, k] of [[9, 0.22], [2.6, 0.9]]) {
        const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(COL.orange, 0)); g.addColorStop(1, rgba(COL.orange, k));
        ga(fade); c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x, y0); c.lineTo(d.x, y1); c.stroke(); c.lineCap = 'butt';
      }
    }
    if (u > LAND && u < LAND + 0.6) ringAt(d.x, d.y, d.r + 46 * eo3(pr(u, LAND, LAND + 0.6)), COL.orange, 0.9 * (1 - pr(u, LAND, LAND + 0.6)), 2);
    attackDot(d.x, d.y + fallDy(u, d.y), d.r, 1, P(u), PERIOD);
  }

  /* ---- the building part (u >= SWITCH) ---- */
  const V_TOP = BLDG.view.top(), V_F4 = BLDG.view.storey(3);
  // a view zoomed by k about a screen point Q (Q stays where it is): the target shifts in the floor plane (the kit's camera is
  // orthographic: screen = centre + s * rotation(world - target))
  const zoomAt = (v, Q, k) => { const sP = Math.sin(v.pitch * Math.PI / 180), cY = Math.cos(v.yaw * Math.PI / 180), sY = Math.sin(v.yaw * Math.PI / 180), f = (1 - 1 / k) / v.s, ox = (Q[0] - SW / 2) * f, yr = (Q[1] - SH / 2) * f / sP;
    return Object.assign({}, v, { tx: v.tx + ox * cY + yr * sY, ty: v.ty - ox * sY + yr * cY, s: v.s * k }); };
  // a view moved down the screen by dy px, nothing turned (a lens shift): raising the target by dy / (s cos pitch) moves every
  // point of the orthographic view down by dy
  const lower = (v, dy) => Object.assign({}, v, { tz: v.tz + dy / (v.s * Math.cos(v.pitch * Math.PI / 180)) });
  // the hold's view: floor 4, 1.25x about the laptop (the cluster), LOWER px lower (descent starts from it, so the seam holds)
  const V_END = lower(zoomAt(V_F4, BLDG.at(V_F4, 'laptop'), DRIFT_K), LOWER);
  const view = u => (u <= TILT[0] ? V_TOP : u >= DRIFT[1] ? V_END : u < DRIFT[0] ? BLDG.mixView(V_TOP, V_F4, eio3(pr(u, TILT[0], TILT[1]))) : BLDG.mixView(V_F4, V_END, eo2(pr(u, DRIFT[0], DRIFT[1]))));
  const dotP = u => (u < SINK[0] ? BLDG.way('roof') : BLDG.along('roof', 'desk', eio2(pr(u, SINK[0], SINK[1]))));   // to rest over the laptop
  // a station's flare when the attack takes it: up to 1, then down to HOT_REST (the screen stays red; the dot's own light pool
  // stays the brightest red on the floor)
  const flare = (u, t) => eo2(pr(u, t, t + 0.2)) * lp(1, HOT_REST, eio2(pr(u, t + 0.35, t + 1.1)));
  const bState = u => ({ storeys: BLDG.cutaway(3), roof: 1 - pr(u, ROOF_OUT[0], ROOF_OUT[1]), hot: { laptop: flare(u, FLARE[0]) },
    dot: { p: dotP(u), r: lp(MAP.PORTAL_R, DOT_R, eio2(pr(u, R_EASE[0], R_EASE[1]))), T: P(u), period: PERIOD, key: 0 } });
  const threadLen = u => pr(u, FLARE[0] + 0.1, FLARE[1]);           // the call-out shoots up out of the frame
  // the dot's hot core in the building: the kit's light pool under the dot is the same red, so without a brighter centre the
  // protagonist reads as a pale disc in it; drawn over BLDG.draw, in from the sink, out again before spread's covered frame
  const CORE = [3.6, 4.4];
  const core = (v, d, a) => { if (a <= 0.003 || !d) return; const q = BLDG.toScreen(v, d.p); dot(q[0], q[1], d.r * 0.42, mix(COL.orange, '#FFFFFF', 0.55), a); };
  // the call-out thread on its own (a BLDG.draw with everything else off), so a scene can fade it without shortening it
  const thread = (v, len, a) => BLDG.draw(v, { a, storeys: [0, 0, 0, 0], roof: 0, ground: 0, lanes: 0, dispatcher: 0, shafts: 0, thread: len });
  // the laptop's callout, anchored through the view in use (descent fades it while its camera starts to move)
  const callAt = (v, u, a) => callout(null, [[...BLDG.at(v, 'laptop'), 10]], CALL_OFF, CALL[0], CALL[1], CALL_T0, u, a, COL.orange);
  const words = (u, t1) => title(KICK, HEAD, u, HEAD_T0, t1);

  return {
    id: 'breach', L, marks: HOLDS, look: 'studio', entryMix: u => eio2(pr(u, DIVE[0], DIVE[1])),
    draw(u) {
      if (u < SWITCH) mapFrame(u);
      else { const v = view(u), st = bState(u); BLDG.draw(v, st); core(v, st.dot, pr(u, CORE[0], CORE[1])); thread(v, threadLen(u), 1); callAt(v, u, 1); words(u); }
      // estate's headline, leaving upward: its words carry on out of their slot (mtext's exit; under a finish the film driver
      // draws them after it, inside the slot's clip)
      S_ESTATE.words(u + S_ESTATE.L, S_ESTATE.L + OUT_T1);
    },
    // for descent (the continuation): the last view and state, the call-out thread, the callout, the headline, the clocks
    V_END, state: bState, thread, core, callAt, words, zoomAt, flare, HOT_REST, P, pingT: P(L), DOT_R, PERIOD, SWITCH,
  };
})();
