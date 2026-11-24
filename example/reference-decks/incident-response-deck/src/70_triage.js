/* ===== 70_triage: "214 alerts, one incident" (16.4 s, holds 8.6 and 16.4) =====
   Treatment (treatment.md section 5 item 7):
   Idea:      the same night, from the response team's chair, from 02:29. Many alerts pour into two analysts' room; the
              console turns them into one story whose next steps wait for a person.
   Camera:    0-1.6 enterPart(S_ACT2): the push into the new screen, the Part 2 map coming up inside it at the overview, the
              carried dot gliding from under the title card to HQ (MAP.dotAt), the switch's tag fading out 0.1-0.45 (drawn
              here with S_ACT2.tagAt: the switch leaves A.tag unset); 2.0-4.2 a flight to frame HQ and security
              operations (look closer: K_HS, T 30, Y 10); HOLD 1 at 8.6; 8.6-9.0 wind-up (a 2 % dip toward the map);
              9.0-11.4 the rise on a crane: the incident card lifts out of the security-operations card to 4 units above the
              map and the camera rises with it, straight down all the way (CARDS.riseKey), so the card grows toward the lens
              while the estate drops away beneath it; it is face-on throughout, so its image fades up as it rises (9.3-9.9);
              11.7-12.9 the push into the assistant summary; 12.8-13.35 the ring lands on "Nothing runs until an analyst
              approves it"; HOLD 2 at 16.4.
   Tempo:     fast: the alert stream (neutral white sparks leave HQ 2.0-3.4 and run along their road into security operations,
              about a second each, and vanish into its card: the last are in by 4.7, so the road is clean at the hold) and the
              counter 0 -> 214 (3.0-4.4, fading in over the card's detail line as it starts, landing before the headline);
              as the clock runs on from 02:29, floor 2 (02:31) and floor 1 (02:33) turn red again, so the map agrees with the
              console at 02:33; slow: the rise; a snap: the ring; still holds.
   Hero 1:    HQ red with its call-out thread, security operations lit with "214" and its two analysts; the road clean. As
              the camera arrives (3.6-4.6) the rest of the estate steps back to 22 % (light only what the hold is about: the
              cards the frame's edges cut would read as empty boxes).
   Hero 2:    the incident card pushed into the assistant's summary, its two steps waiting for review, the ring on the
              approval line. During the push the estate steps back to 22 % (no empty card boxes at the frame's edges), and the
              unlit host and identity cards fade out during the rise. The dot fades with its HQ card when the card slides
              under the caption plate.
   Words:     kicker "02:31 to 02:33"; headline "214 alerts. One incident." at 4.4 (done 5.42), kept through both holds; on the
              security-operations card the counter and "alerts by 02:33" (countA: they fade in over "2 on the night shift" as
              the count starts); the card's caption "Incident view · 02:33".
   Hand-over: in, from act2's hold through enterPart (the dot keeps its clock: S_ACT2.pingT). Out, to isolate on the card hold:
              isolate draws the same map state (mapEnd), the same cards (cardsEnd), the same camera (camEnd) and clocks.
   Look CARDS.LOOK ('starfield'), entryMix = CARDS.mix(CARDS.LOOK, 1 - lit): the constellation finish until the card lights.
*/
const S_TRIAGE = (() => {
  // ---- timing (scene time, s) ----
  const ENT = 1.6;                       // enterPart: the push into the new screen
  const FLY = [2.0, 4.2];                // the flight from the overview to HQ and security operations
  const STREAM = [2.0, 3.4];             // the alert stream: sparks leave HQ in this window (about a second each to the card)
  const SPARK_K = 2.7;                   // their speed (x the kit's): 0.97-1.32 s from HQ to the card, the last in by 4.7
  const COUNT = [3.0, 4.4];              // the counter rolls 0 -> 214 (landing before the headline); the clock runs 02:29 -> 02:33
  const COUNT_IN = [2.8, 3.4];           // the card's detail line fades out, then the counter fades in, as the count starts
  const HEAD = 4.4;                      // the headline rises (done 5.42)
  const H1 = 8.6;                        // HOLD 1
  const FOCUS_IN = [3.6, 4.6];           // as the camera arrives, the rest of the estate steps back to 22 % (HQ and security operations lit)
  const GHOST = [11.7, 12.9];            // during the push HQ and security operations step back too (isolate starts from it)
  const OTHERS_OUT = [9.0, 10.0];        // the unlit host and identity cards fade out during the rise (isolate brings the host back)
  const WIND = [8.6, 9.0];               // the wind-up dip
  const RISE = [9.0, 11.4];              // the incident card's rise, the camera rising with it
  const LIT = [9.3, 9.9];                // its image fades up
  const PUSH = [11.7, 12.9];             // the push into the assistant summary
  const RING = [12.8, 13.35];            // the ring on the approval line
  const L = 16.4, HOLDS = [H1, L];
  const KICK = '02:31 to 02:33', HEADLINE = '214 alerts. One incident.';
  // ---- cameras ----
  const K_HS = MAP.frame([-1.6, -1.1, 6.95, 2.9]);                    // HQ and security operations under the headline, the booking
                                                                      // portal whole at the right (clear of the rail, so it keeps its words)
  const K_CARD = CARDS.riseKey(K_HS, 1);                              // the risen incident card, 800 px wide (= CARDS.key('incident'))
  // ---- clocks ----
  const T0 = 34.5;                                                    // where the Part 2 map's idle clock starts (the map is unseen at
                                                                      // u = 0): no spark freezes on the thread, and the stream spreads out
                                                                      // toward security operations at the hold
  const T = u => T0 + stillClock(u, HOLDS, 0.9);                      // the Part 2 map's idle clock (motes, sparks): still at the holds
  // the dot's pulse and the beacon, carried on from the switch; on ATREST's time (08_rest.js): the same reading as restClock at
  // each hold, and exactly still for the last 0.15 s before it (restClock alone leaves the pulse ring creeping a fraction of a pixel)
  const P = u => S_ACT2.pingT + restClock(ATREST.time(u, HOLDS), HOLDS, 0.8);
  // ---- the beats ----
  const rise = u => eio3(pr(u, RISE[0], RISE[1])), cardA = u => eo2(pr(u, RISE[0], RISE[0] + 0.35)), lit = u => pr(u, LIT[0], LIT[1]);
  const cnt = u => pr(u, COUNT[0], COUNT[1]);                          // 0..1 over the count = 02:29..02:33
  const floorRed = (u, x) => pr(cnt(u), x, x + 0.12);                 // a floor turns red as the clock passes its time
  function camKey(u) {
    if (u < WIND[0]) return MAP.flight(u, FLY[0], FLY[1], MAP.K_OV, K_HS, { T: 30, Y: 10 });
    if (u < RISE[0]) return Object.assign({}, K_HS, { d: K_HS.d * (1 - 0.02 * Math.sin(Math.PI * pr(u, WIND[0], WIND[1]))) });
    return CARDS.riseKey(K_HS, rise(u));
  }
  // ---- helpers ----
  const headBox = s => [80, 60, 96 + tw(s, { size: 46, weight: 500, fam: DISP, ls: -0.8 }) + 40, 215];
  // a box scaled about its centre (the incident card's keep-clear box grows with its fade, so the map steps back smoothly)
  const scaleBox = (b, k) => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; return [cx + (b[0] - cx) * k, cy + (b[1] - cy) * k, cx + (b[2] - cx) * k, cy + (b[3] - cy) * k]; };
  // the dot fades with its HQ card when the card slides under the deck's caption plate or the rail (the map kit's chrome rule)
  function hqFade(cm) {
    const Q = MAP.project(cm, MAP.rrect3(0, 0, MAP.N.hq.w, MAP.N.hq.h, 0.14)); if (!Q) return 0;
    const x0 = Math.min(...Q.map(p => p[0])), x1 = Math.max(...Q.map(p => p[0])), y1 = Math.max(...Q.map(p => p[1]));
    return (x0 < CHROME.captionX1 + 40 ? cl((CHROME.captionY0 + 20 - y1) / 40) : 1) * cl((CHROME.railX0 + 30 - x1) / 40);
  }
  // ---- the world ----
  const MAPEND = { hqRed: 1, floors: [1, 1, 1, 1], thread: 1, sparks: 0, count: 214, countLabel: 'alerts by 02:33' };
  const ghost = u => eio2(pr(u, FOCUS_IN[0], FOCUS_IN[1])), lift = u => 1 - eio2(pr(u, GHOST[0], GHOST[1]));
  function mapState(u, cm) {
    const r = rise(u), box = r > 0 ? CARDS.box(cm, 'incident', r) : null, g = ghost(u), k = lift(u);
    return MAP.state({ hqRed: 1, floors: [floorRed(u, 0.88), floorRed(u, 0.38), 1, 1], thread: 1, glowT: P(u),
      sparks: 1, sparkWin: [T(STREAM[0]), T(STREAM[1])], sparkSpeed: SPARK_K, count: 214 * eo3(cnt(u)), countA: pr(u, COUNT_IN[0], COUNT_IN[1]), countLabel: MAPEND.countLabel,
      focus: { hq: k, sec: k }, ghost: g, motes: 1 - 0.7 * g, avatars: 1 - 0.8 * g * (1 - k),
      head: u > HEAD ? headBox(HEADLINE) : null, keep: box ? [scaleBox(box, cardA(u))] : null });
  }
  const othersA = u => 1 - pr(u, OTHERS_OUT[0], OTHERS_OUT[1]);
  const cardsAt = u => ({ incident: { rise: rise(u), lit: lit(u), push: pr(u, PUSH[0], PUSH[1]), ring: pr(u, RING[0], RING[1]), a: cardA(u) },
    host: { a: othersA(u) }, identity: { a: othersA(u) } });
  function world(u, cm, withDot) {
    MAP.draw(cm, mapState(u, cm), T(u));
    if (withDot) { const d = MAP.dotAt(cm); if (d) attackDot(d.x, d.y, d.r, hqFade(cm), P(u), 1.2); }
    CARDS.drawAll(cm, cardsAt(u));
  }
  function draw(u) {
    if (u < ENT) {                                                    // the push into the new screen; the map comes up inside it
      const wcm = MAP.cam(MAP.K_OV), hcm = enterPart(S_ACT2, u, ENT, uu => world(uu, wcm, false));
      // the dot: from under the title card (where the switch left it) to its place at HQ, in the screen's frame
      const to = MAP.dotAt(wcm), g = eio3(pr(u, 0.15, ENT - 0.05)), q = hcm.P(actPt(S_ACT2.k, lp(800, to.x, g), lp(610, to.y, g), 0.06));
      if (q) attackDot(q[0], q[1], Math.max(4.6 * (1 - g), lp(7, to.r, g) * ACT.FILL / (q[2] + 0.06)), 1, P(u), 1.2);
      S_ACT2.tagAt(hcm, 1 - pr(u, 0.1, 0.45));                       // the switch's tag, fading as enterPart's would (60_act2.js)
      return;
    }
    world(u, MAP.cam(camKey(Math.min(u, L))), true);
    title(KICK, HEADLINE, u, HEAD);
  }
  return { id: 'triage', L, marks: HOLDS, look: CARDS.LOOK, entryMix: u => CARDS.mix(CARDS.LOOK, 1 - lit(u)), draw,
    // exports for isolate: the end state of the map, the cards, the camera and the clocks, and the headline to exit
    mapEnd: MAPEND, cardsEnd: cardsAt(L).incident, camEnd: K_CARD, TL: T(L), pingT: P(L), kick: KICK, headline: HEADLINE,
    ghostEnd: ghost(L) * (1 - lift(L)),
    headBox, scaleBox, hqFade };
})();
