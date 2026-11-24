/* ===== 99_main: "Anatomy of a contained incident" (11 items, 15 holds, 137.4 s, theme emerald) =====
   Treatment: treatment.md (section 3, the film at a glance; section 6, the hand-overs). A post-incident review in two parts,
   told with three devices that each carry across several items:
     the estate map (MAP, src/05_map.js):           estate, spread, contain, and the ground of triage, isolate and revoke;
     the four-storey building (BLDG, 06_building):  breach, descent (entered through the HQ card, left through its roof);
     the window cards (CARDS, src/07_cards.js):     triage, isolate, revoke (the console screenshots, meta.json "images").
   Order and hand-overs:
     welcome  LIB.welcome (the arch, 7.5 s)                        -> estate cross-dissolves from its last frame (prev)
     Part 1 "The intrusion":  estate, breach, descent, spread      each starts on the previous scene's last frame
     act2     the gallery part switch (src/60_act2.js: makeAct with the rewinding face and the carried dot; it also sets
              ACT_NAMES, so they are not pushed here)
     Part 2 "The response":   triage (enters through enterPart), isolate, revoke, contain
     outcome  LIB.number (the statement; 14.0 s here, holds 6.7 and 14.0) -> its 0.8 s entry dissolves from contain's last
              frame, which ends on the constellation finish (CARDS.mix), the look its entry blends from; contain's words
              leave upward during it (S_OUTCOME below).
   Estate must follow the welcome directly (it dissolves from prev), and every scene reads its neighbours' exports when the
   film is built, so the file order 20 < 30 < ... < 95 < 99 defines them in time. Ids: 8 characters at most (the deck rail).
   Every number on screen is illustrative (treatment.md section 10; the notes in meta.json flag them per hold). */
// the welcome on ATREST's time (08_rest.js): the module's own hold frame, reached 0.15 s early (its motes and the gold arch's
// breathing ease to rest on restClock, which still creeps in the last frames)
const W_WELCOME = ATREST.scene(LIB.welcome({ headline: 'Contained in time', subline: 'A post-incident review, floor by floor',
                                             presenter: 'Presenter name', role: 'Role · Team' }));
// the coda: 37 minutes collapsing to 0 records. Its second hold carries a headline (the module's option), a callback to the
// welcome's title: without it the two holds read as one picture with a different number (variety.py: 0.90, the limit).
// Every fact gets 3 s of reading in a still frame before its hold: the headline lands 9.3 s in, so the last hold gets 0.7 s more
// (extraHold, the module's option: 12.3); the first label ('minutes from the click to contained') lands 3.7 s in, 1.3 s before
// hold 1, so the module's frame is held 1.7 s at 4.0 s, where nothing in it moves (ATREST.stretch): hold 1 at 6.7, its frame
// and every frame of the module unchanged, the last hold at 14.0
const S_NUMBER = ATREST.stretch(LIB.number({ id: 'outcome', from: 37, fromLabel: 'minutes from the click to contained', to: 0,
                              toLabel: 'records left the network', kicker: 'The outcome', accent: 'brand',
                              headline: 'Seen in full. Contained in time.', extraHold: 0.7 }), 4.0, 1.7);
// its entry (a 0.8 s dissolve over prev, contain's last frame) gets contain's last frame with contain's words leaving upward
// from the seam on (S_CONTAIN.leave: gone by 0.5 s, as every outgoing headline in this film leaves), so the outcome's kicker,
// which rises at 0.5 in the same slot, never shares it with the old one; at u = 0 nothing has moved, so the seam is exact
const OUT_ENTRY = 0.8;
const S_OUTCOME = Object.assign({}, S_NUMBER, { draw: (u, prev) => S_NUMBER.draw(u, u >= OUT_ENTRY ? prev
  : Object.assign(() => withLook(prev.look || lookOf(S_CONTAIN), () => S_CONTAIN.leave(u)), { look: prev.look })) });
return makeFilm([
  W_WELCOME,
  S_ESTATE, S_BREACH, S_DESCENT, S_SPREAD,          // Part 1: the intrusion
  S_ACT2,                                           // the part switch
  S_TRIAGE, S_ISOLATE, S_REVOKE, S_CONTAIN,         // Part 2: the response
  S_OUTCOME,
]);
