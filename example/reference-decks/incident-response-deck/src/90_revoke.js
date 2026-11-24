/* ===== 90_revoke: "Then revoke the key everywhere" (17.7 s, holds 7.1 and 17.7) =====
   Treatment (treatment.md section 5 item 9):
   Idea:      isolating the laptop was not enough. The key is already out; the decisive act is on the identity, a person makes
              it, and the actions follow it one by one.
   Camera:    0-0.35 the host card unlights (the finish comes back); 0.4-2.8 a flight from the host card to frame HQ and the
              three sites (pull back: context; T 40, Y -12); HOLD 1 at 7.1; 7.1-7.5 wind-up (a 2 % push in); 7.5-9.6 the
              flight to the identity card (T 32, Y 10); the card lights 9.7-10.15, after its flight has ended; 10.3-11.5 the
              push into the suggestion, the approval and the sessions; 11.7-14.6 the rows flip: a brand pulse leaves "Approved
              by the shift lead · 02:44" for each session in turn, and as it arrives the row's Active (red) folds shut and the
              screenshot's own "Revoked 02:44" unfolds, faster and faster; then "6 of 6 sessions revoked"; HOLD 2 at 17.7.
   Tempo:     during the first flight two things, one after the other: 0.8-1.6 the isolation's effect (a pale-green ring with a
              check closes on the laptop marker), and 1.8-2.3 the laptop's cut call-out line goes (its cut cross has left the
              frame by 1.75; left on, the stub would read as a live call-out at the hold); then 1.4-2.6 the key's three red
              spokes grow, fast and accelerating (02:36, 02:39, 02:41), each arrival with a ripple, a red rim, a key glyph and
              its 'key used' line, while the rest of the estate steps back to 22 % (light only what the hold is about; this
              also ghosts the ring road behind the headline); then still; then the card beat (slow push, the accelerating
              flips, still). The estate comes back during the second flight (7.5-8.5).
   Hero 1:    HQ with its green check just right of floor 4's bar but its rim still red, three red spokes, three red sites,
              the callout on HQ.
   Hero 2:    the identity card pushed into the suggestion, the approval and the six sessions, all revoked.
   Words:     kicker "02:44 · Admin account adm-0093"; headline "Then revoke the key everywhere." (5 words: the plan, true at
              both holds: hold 1 shows the key still live at three sites, hold 2 every session revoked) at 2.6 (done 3.68);
              isolate's headline leaves upward at 0.1, out of its slot (gone by 0.62); callout at 2.9 on HQ's right edge,
              its label inside the key's fan between the red spokes to the cloud tenant and Warehouse north: "adm-0093" /
              "signed in at 6 places tonight" (done 4.05; it leaves 7.1-7.4); the sites keep their 'key used' lines; caption
              "Identity view · 02:47".
   Hand-over: in, from isolate's card hold (S_ISOLATE's exports). Out, to contain on the card hold (mapEnd, cardsEnd, camEnd,
              TL, pingT).
   Not as treated: the callout sits on HQ's right edge, not its top edge (above HQ is the headline; left of it two roads leave
              too little room); the thread goes after the cut (the treatment keeps it).
   Look CARDS.LOOK ('starfield'), entryMix = CARDS.mix(CARDS.LOOK, min(pr(u, 0, 0.35), 1 - lit)).
*/
const S_REVOKE = (() => {
  // ---- timing (scene time, s) ----
  const UNLIT = [0, 0.35];               // the host card unlights; the finish comes back
  const FLY1 = [0.4, 2.8];               // the flight from the host card to HQ and the three sites
  const OUT = 0.1;                       // isolate's headline leaves
  const CONT = [0.8, 1.6];               // the laptop's contained ring closes
  // the key's spokes grow (an accelerating series): [site, start, end = its arrival]; each arrival ripples, reddens, lands a key
  const SPOKE = [['north', 1.4, 1.9], ['cold', 1.72, 2.16], ['cloud', 2.02, 2.42]];
  const USED = { north: 'key used 02:36', cold: 'key used 02:39', cloud: 'key used 02:41' };
  const THREAD_OFF = [1.8, 2.3];         // the laptop's cut call-out line goes (its cut cross has left the frame by 1.75)
  const GHOST_IN = [1.4, 2.4], GHOST_OUT = [7.5, 8.5];   // the rest of the estate steps back to 22 % while the key's sites are the subject
  const FOCUS = ['hq', 'north', 'cold', 'cloud'];
  const HEAD = 2.6;                      // the headline rises (done 3.73)
  const CALL = 2.9, CALL_OUT = [7.1, 7.4];   // the callout on HQ's top edge, and its exit before the flight
  const H1 = 7.1;                        // HOLD 1
  const WIND = [7.1, 7.5];               // wind-up
  const FLY2 = [7.5, 9.6];               // the flight to the identity card
  const LIT = [9.7, 10.15];              // the identity card lights
  const PUSH = [10.3, 11.5];             // the push into the suggestion, the approval and the sessions
  const FLIP = [11.7, 14.6];             // the rows flip, faster and faster (rows 0 -> 6.5)
  const L = 17.7, HOLDS = [H1, L];
  const KICK = '02:44 · Admin account adm-0093', HEADLINE = 'Then revoke the key everywhere.';
  // ---- cameras ----
  const K_H = S_ISOLATE.camEnd, K_S = MAP.frame([-1.6, -3.4, 6.4, 1.1]), K_ID = CARDS.key('identity');
  function camKey(u) {
    if (u < WIND[0]) return MAP.flight(u, FLY1[0], FLY1[1], K_H, K_S, { T: 40, Y: -12 });
    if (u < FLY2[0]) return Object.assign({}, K_S, { d: K_S.d * (1 - 0.02 * Math.sin(Math.PI * pr(u, WIND[0], WIND[1]))) });
    return MAP.flight(u, FLY2[0], FLY2[1], K_S, K_ID, { T: 32, Y: 10 });
  }
  // ---- clocks (carried on from isolate) ----
  // P: the dot's pulse and the beacon, on ATREST's time (08_rest.js): restClock's reading at each hold, exactly still just before it
  const T = u => S_ISOLATE.TL + stillClock(u, HOLDS, 0.9), P = u => S_ISOLATE.pingT + restClock(ATREST.time(u, HOLDS), HOLDS, 0.8);
  // ---- the beats ----
  const lit = u => pr(u, LIT[0], LIT[1]);
  const rows = u => 6.5 * Math.pow(pr(u, FLIP[0], FLIP[1]), 1.7);   // faster and faster
  function keyState(u) {
    const o = { red: {}, siteRed: {}, ripple: {}, keys: {}, detail: {}, detailA: {} };
    for (const [id, t0, t1] of SPOKE) {
      o.red[id] = eio2(pr(u, t0, t1)); o.siteRed[id] = pr(u, t1, t1 + 0.15); o.ripple[id] = pr(u, t1, t1 + 0.7);
      o.keys[id] = pr(u, t1, t1 + 0.35); o.detail[id] = USED[id]; o.detailA[id] = pr(u, t1 + 0.1, t1 + 0.5);
    }
    return o;
  }
  const MAPEND = Object.assign({}, S_ISOLATE.mapEnd, { contained: 1, threadA: 0, focus: FOCUS, ghost: 0, motes: 1, avatars: 1 }, keyState(L));
  function mapState(u, cm) {
    const g = eio2(pr(u, GHOST_IN[0], GHOST_IN[1])) * (1 - eio2(pr(u, GHOST_OUT[0], GHOST_OUT[1])));
    return MAP.state(Object.assign({}, S_ISOLATE.mapEnd, { glowT: P(u), contained: pr(u, CONT[0], CONT[1]), threadA: 1 - pr(u, THREAD_OFF[0], THREAD_OFF[1]),
      focus: FOCUS, ghost: g, motes: 1 - 0.7 * g, avatars: 1 - 0.8 * g }, keyState(u), { head: S_TRIAGE.headBox(u < HEAD ? S_ISOLATE.headline : HEADLINE) }));
  }
  const cardsAt = u => ({ host: Object.assign({}, S_ISOLATE.cardsEnd.host, { lit: 1 - pr(u, UNLIT[0], UNLIT[1]) }),
    identity: { lit: lit(u), push: pr(u, PUSH[0], PUSH[1]), rows: rows(u) } });
  function draw(u) {
    const cm = MAP.cam(camKey(Math.min(u, L)));
    MAP.draw(cm, mapState(u, cm), T(u));
    const d = MAP.dotAt(cm); if (d) attackDot(d.x, d.y, d.r, S_TRIAGE.hqFade(cm), P(u), 1.2);
    CARDS.drawAll(cm, cardsAt(u));
    // the callout on HQ's right edge, its label inside the key's fan (between the red spokes to the cloud tenant and Warehouse
    // north): the space left of HQ is too narrow between two roads, and above it sits the headline
    callout(cm, MAP.W3('hq', 240, 86), [[0, 126, 24]], 'adm-0093', ['signed in at 6 places tonight'], CALL, u, 1 - pr(u, CALL_OUT[0], CALL_OUT[1]), COL.orange);
    title(S_ISOLATE.kick, S_ISOLATE.headline, u, -9, OUT);           // isolate's title leaves upward, out of its slot
    title(KICK, HEADLINE, u, HEAD);
  }
  return { id: 'revoke', L, marks: HOLDS, look: CARDS.LOOK, entryMix: u => CARDS.mix(CARDS.LOOK, Math.min(pr(u, UNLIT[0], UNLIT[1]), 1 - lit(u))), draw,
    // exports for contain
    mapEnd: MAPEND, cardsEnd: cardsAt(L), camEnd: K_ID, TL: T(L), pingT: P(L), kick: KICK, headline: HEADLINE };
})();
