/* ===== 80_isolate: "First, cut the laptop off" (16.3 s, holds 7.0 and 16.3) =====
   Treatment (treatment.md section 5 item 8):
   Idea:      first contain the machine. The laptop is still calling out; one step cuts it off, and you see it stop.
   Camera:    0-0.35 the incident card unlights (the finish comes back; its image steps back to 55 %) and its ring goes; 0.4-1.4
              it sinks back into security operations, in perspective, and fades (its box stays in the map's keep-clear list while
              it shows); the estate stays at 22 % from triage's push, and HQ lifts out of it as the camera arrives; 0.4-2.7 a
              section-to-section flight from the card to HQ (2.3 s, T 44, Y 14) to K_HQ (200 px per unit, HQ just right of
              centre at (860, 560), the call-out thread rising out of the top of the frame); as it arrives (1.8-2.6) HQ lifts out
              of the ghost while the rest of the estate stays at 22 % (light only what the hold is about; this also ghosts the
              ring road that runs behind the headline at this framing); the unlit host card, faded out in triage, comes back
              off frame (3.0-3.5); HOLD 1 at 7.0; 7.0-7.4 wind-up (a 2 % push in before the flight pulls out);
              7.4-9.5 a flight along the thread to the host card (following the call-out, T 32, Y -10), the estate coming back
              (7.4-8.4), the card's image in perspective at 55 % as it comes in, its caption coming in only as the camera
              arrives (8.85-9.35: in flight it would slide under the headline); the card lights 9.6-10.05 (its image to full,
              the finish off), after its flight has ended; 10.2-11.4 the push into the chart; 11.6-13.2 the
              live reveal: a cursor sweeps from 02:36, the last red call-outs appear, at 02:38 the dashed isolation line and the
              flat zero line; at that moment (11.95, CARDS.cutAt) the map's thread, visible right of the card, is cut with an
              amber cross (0.5 s) and fades beyond it; HOLD 2 at 16.3.
   Tempo:     the beacon pulse travels the thread on the rest clock (still at the holds); calm flights; the cursor's sweep is
              the snap; still holds.
   Hero 1:    HQ lit alone, the red laptop marker on floor 4 and the red thread rising from beside it out of the top of the
              frame; the callout names the laptop.
   Hero 2:    the host card pushed into the chart: red call-outs until 02:38, then nothing; beside it the thread, cut.
   Words:     kicker "02:38 · Floor 4, dispatch"; headline "First, cut the laptop off." (5 words: the plan, true at both holds:
              hold 1 shows the laptop still calling out, hold 2 the cut) at 2.5 (done 3.58); triage's
              headline leaves upward at 0.1, out of its slot (gone by 0.6); callout at 2.8 where the
              laptop's call-out leaves floor 4 (MAP.F4, the thread's start beside the marker): "dsp-lt-0417" / "still calling
              out every 30 s" (done 3.95; it leaves 7.0-7.3, before the flight). From the marker itself every leader would
              cross HQ's name, a floor number or the bars; the label sits right of the thread, between two ghosted roads.
              The card's caption "Host view · 02:38".
   Hand-over: in, from triage's card hold (the same map state, cards, camera and clocks: S_TRIAGE's exports). Out, to revoke on
              the card hold (mapEnd, cardsEnd, camEnd, TL, pingT).
   Not as treated: K_HQ is MAP.key(-0.3, 0.55, 8.5) rather than (-1.6, 0.25, 8.5), so the callout fits right of the thread
              and the label clears the rail; the callout's anchor is F4 rather than MAP.MARK() (see Words).
   Look constellation, entryMix = CARDS.mix('constellation', min(pr(u, 0, 0.35), 1 - lit)).
*/
const S_ISOLATE = (() => {
  // ---- timing (scene time, s) ----
  const UNLIT = [0, 0.35];               // the incident card unlights; the finish comes back
  const RING_OFF = [0, 0.3];             // its ring goes
  const SINK = [0.4, 1.4];               // it sinks back into security operations, fading out 1.0-1.4
  const FLY1 = [0.4, 2.7];               // the flight from the card to HQ
  const OUT = 0.1;                       // triage's headline leaves
  const HEAD = 2.5;                      // the headline rises (done 3.69)
  const MARK_IN = [2.1, 2.6];            // the laptop marker comes up on floor 4
  const CALL = 2.8, CALL_OUT = [7.0, 7.3];   // the callout on the laptop marker, and its exit before the flight
  const H1 = 7.0;                        // HOLD 1
  const WIND = [7.0, 7.4];               // wind-up
  const FLY2 = [7.4, 9.5];               // the flight along the thread to the host card
  const CAPTION = [8.85, 9.35];          // the host card's caption comes in as the camera arrives (in flight it would cross the headline)
  const LIT = [9.6, 10.05];              // the host card lights
  const PUSH = [10.2, 11.4];             // the push into the chart
  const REV = [11.6, 13.2];              // the live reveal
  const CUT = REV[0] + (REV[1] - REV[0]) * CARDS.cutAt('host');      // 11.95: the cursor reaches 02:38
  const CUT_D = 0.5;                     // the thread's cut
  const GHOST_IN = [1.8, 2.6], GHOST_OUT = [7.4, 8.4];   // HQ lifts out of the 22 % ghost (from triage's push); the estate comes back
  const HOST_IN = [3.0, 3.5];            // the host card (faded out in triage's rise) comes back while it is off frame
  const L = 16.3, HOLDS = [H1, L];
  const KICK = '02:38 · Floor 4, dispatch', HEADLINE = 'First, cut the laptop off.';
  // ---- cameras ----
  const K_I = S_TRIAGE.camEnd, K_HQ = MAP.key(-0.3, 0.55, 8.5), K_H = CARDS.key('host');   // HQ just right of centre (860, 560)
  function camKey(u) {
    if (u < WIND[0]) return MAP.flight(u, FLY1[0], FLY1[1], K_I, K_HQ, { T: 44, Y: 14 });
    if (u < FLY2[0]) return Object.assign({}, K_HQ, { d: K_HQ.d * (1 - 0.02 * Math.sin(Math.PI * pr(u, WIND[0], WIND[1]))) });
    return MAP.flight(u, FLY2[0], FLY2[1], K_HQ, K_H, { T: 32, Y: -10 });
  }
  // ---- clocks (carried on from triage) ----
  // P: the dot's pulse and the beacon, on ATREST's time (08_rest.js): restClock's reading at each hold, exactly still just before it
  const T = u => S_TRIAGE.TL + stillClock(u, HOLDS, 0.9), P = u => S_TRIAGE.pingT + restClock(ATREST.time(u, HOLDS), HOLDS, 0.8);
  // ---- the beats ----
  const lit = u => pr(u, LIT[0], LIT[1]), sink = u => 1 - eio3(pr(u, SINK[0], SINK[1])), incA = u => 1 - pr(u, SINK[1] - 0.4, SINK[1]);
  const MAPEND = Object.assign({}, S_TRIAGE.mapEnd, { marker: 1, cut: 1, focus: { hq: 1 }, ghost: 0, motes: 1, avatars: 1 });
  function mapState(u, cm) {
    const r = sink(u), a = incA(u), box = r > 0 && a > 0 ? CARDS.box(cm, 'incident', r) : null;
    // the ghost carries on from triage's push (S_TRIAGE.ghostEnd, 1), HQ lifts out of it as the camera arrives, and it lifts
    // from the whole estate during the second flight
    const g = S_TRIAGE.ghostEnd * (1 - eio2(pr(u, GHOST_OUT[0], GHOST_OUT[1]))), hq = eio2(pr(u, GHOST_IN[0], GHOST_IN[1]));
    return MAP.state(Object.assign({}, S_TRIAGE.mapEnd, { glowT: P(u), marker: eo2(pr(u, MARK_IN[0], MARK_IN[1])), cut: pr(u, CUT, CUT + CUT_D),
      focus: { hq }, ghost: g, motes: 1 - 0.7 * g, avatars: 1 - 0.8 * g,
      head: S_TRIAGE.headBox(u < HEAD ? S_TRIAGE.headline : HEADLINE), keep: box ? [S_TRIAGE.scaleBox(box, a)] : null }));
  }
  const cardsAt = u => ({
    incident: Object.assign({}, S_TRIAGE.cardsEnd, { rise: sink(u), lit: 1 - pr(u, UNLIT[0], UNLIT[1]), ring: 1 - pr(u, RING_OFF[0], RING_OFF[1]), a: incA(u) }),
    host: { a: pr(u, HOST_IN[0], HOST_IN[1]), lit: lit(u), push: pr(u, PUSH[0], PUSH[1]), reveal: pr(u, REV[0], REV[1]), caption: pr(u, CAPTION[0], CAPTION[1]) },
    identity: { a: pr(u, HOST_IN[0], HOST_IN[1]) } });
  function draw(u) {
    const cm = MAP.cam(camKey(Math.min(u, L)));
    MAP.draw(cm, mapState(u, cm), T(u));
    const d = MAP.dotAt(cm); if (d) attackDot(d.x, d.y, d.r, S_TRIAGE.hqFade(cm), P(u), 1.2);
    CARDS.drawAll(cm, cardsAt(u));
    // the callout names the laptop where its call-out leaves floor 4 (the thread's start, F4): from the marker itself every
    // leader would cross HQ's name, the floor number or the bars; the label sits right of the thread, between two roads
    callout(cm, MAP.F4(), [[0, 218, -98]], 'dsp-lt-0417', ['still calling out every 30 s'], CALL, u, 1 - pr(u, CALL_OUT[0], CALL_OUT[1]), COL.orange);
    title(S_TRIAGE.kick, S_TRIAGE.headline, u, -9, OUT);             // triage's title leaves upward, out of its slot
    title(KICK, HEADLINE, u, HEAD);
  }
  return { id: 'isolate', L, marks: HOLDS, look: 'constellation', entryMix: u => CARDS.mix('constellation', Math.min(pr(u, UNLIT[0], UNLIT[1]), 1 - lit(u))), draw,
    // exports for revoke
    mapEnd: MAPEND, cardsEnd: { host: cardsAt(L).host }, camEnd: K_H, TL: T(L), pingT: P(L), kick: KICK, headline: HEADLINE };
})();
