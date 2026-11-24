/* ===== 95_contain: "Before the first shift" (9.6 s, 1 hold) =====
   Treatment (treatment.md section 5 item 10):
   Idea:      cause, then effect, then the callback. The approval releases the revocation across the estate, and the frame
              comes home to the opening image, quiet again, now fenced.
   Camera:    0-0.35 the identity card unlights (the finish comes back); 0-0.4 a 2 % push in on the card (the wind-up);
              0.4-4.4 the slowest move of Part 2: the pull-back from the identity card to the overview MAP.K_OV (4.0 s,
              T 38, Y -12; the van Wijk-Nuij path widens in flight, showing the cards round the estate: context); then a
              lock-off.
   Tempo:     0.9-1.3 the approval on the identity card ("Approved by the shift lead · 02:44", the image carried at 55 % as the
              card unlights) lights with a brand ring; 1.2-3.6 brand pulses leave that chip, run across the card (drawn over
              it) and out over the estate to the cloud tenant, Warehouse north, the cold store and HQ (staggered 0.25 s; cause,
              then effect); as each arrives, its red spoke is cut (an amber cross: the attacker's path broken) and fades, a
              pale-green fence with a check closes round the site (0.4 s: what works), and the site calms (0.6 s: its red rim,
              key glyph and 'key used' line quieten to a muted red with no glow, its words to soft white; the shapes stay,
              they record what was hit); 3.8-4.4 a pale-green ring with a check closes round the dot, its pulse stops and its
              red darkens, and HQ calms with it (its rim and floor bars); then still: the motes ease to rest. While HQ is still off frame (0.6-1.4; it enters at about 2.35) the laptop marker
              and its contained ring retire, so at the hold HQ carries one ring (the dot's) and its fence's check; the laptop's
              call-out line went in revoke.
   Hero:      the estate framing exactly (the callback to estate, 02:10 -> 02:51), every card named, four pale-green fences
              with checks (HQ, Warehouse north, the cold store, the cloud tenant) round sites whose red has gone quiet (no
              glow, no pulse), the dot dark red and still inside its ring with a 16 px check.
   Words:     kicker "02:51 · All sites checked"; headline "Contained before the first shift." at 4.6 (done 5.68); revoke's
              headline leaves upward 0.1. HOLD at 9.6.
   Hand-over: in, from revoke's card hold (S_REVOKE's exports). Out: LIB.number's entry dissolves in over this last frame,
              while this scene's words leave upward out of their slots from the seam on (leave(t), gone by 0.5 s: 99_main),
              so the outcome's kicker rises into an empty slot.
   Look constellation, entryMix = CARDS.mix('constellation', pr(u, 0, 0.35)): it ends on the constellation finish, which
   outcome's entry starts from.
*/
const S_CONTAIN = (() => {
  // ---- timing (scene time, s) ----
  const UNLIT = [0, 0.35];               // the identity card unlights; the finish comes back
  const WIND = [0, 0.4];                 // a 2 % push in on the card
  const PULL = [0.4, 4.4];               // the pull-back to the overview
  const OUT = 0.1;                       // revoke's headline leaves
  const PULSE0 = 1.2, STAG = 0.25, PD = 1.65, TAIL = 0.4;   // the pulses: first start, stagger, travel, tail out (last lands 3.6)
  const ORDER = ['cloud', 'north', 'cold', 'hq'];          // nearest first
  const CUT_D = 0.5, FENCE_D = 0.4;      // on arrival: the spoke's cut, the fence closing
  const RETIRE = [0.6, 1.4];             // the laptop marker and its ring retire while HQ is still off frame (it enters at about 2.35):
                                         // at the hold HQ carries one ring (the dot's) and its fence's check
  const RING = [3.8, 4.4];               // the dot's ring closes, its pulse stops (and HQ calms)
  const CALM_D = 0.6;                    // a site calms over this long as its fence closes
  const CHIP_ON = [0.9, 1.3], CHIP_OFF = [2.9, 3.5];   // the approval chip's brand ring (the cause), before the pulses leave it
  const HEAD = 4.6;                      // the headline rises (done 5.68)
  const L = 9.6, HOLDS = [L];
  const KICK = '02:51 · All sites checked', HEADLINE = 'Contained before the first shift.';
  // ---- cameras ----
  const K_ID = S_REVOKE.camEnd, K_IN = Object.assign({}, K_ID, { d: K_ID.d * 0.98 });
  const camKey = u => (u < PULL[0] ? Object.assign({}, K_ID, { d: lp(K_ID.d, K_IN.d, eo2(pr(u, WIND[0], WIND[1]))) }) : MAP.flight(u, PULL[0], PULL[1], K_IN, MAP.K_OV, { T: 38, Y: -12 }));
  // ---- clocks (carried on from revoke) ----
  const T = u => S_REVOKE.TL + stillClock(u, HOLDS, 0.9), P = u => S_REVOKE.pingT + restClock(u, HOLDS, 0.8);
  // ---- the beats ----
  // the pulses leave the approval chip ("Approved by the shift lead · 02:44") as the card shows it (pushed in: revoke's push)
  const ID_ST = { push: 1 }, CHIP = CARDS.SPEC.identity.approved;
  const CHIP_P = CARDS.imgPt('identity', CHIP[0] + CHIP[2] / 2, CHIP[1] + CHIP[3] / 2, ID_ST), FROM = [CHIP_P[0], CHIP_P[2]];
  const start = i => PULSE0 + i * STAG, arrive = i => start(i) + PD;
  const pulseP = (u, i) => (u < start(i) ? 0 : u < arrive(i) ? eio2((u - start(i)) / PD) : 1 + 0.4 * pr(u, arrive(i), arrive(i) + TAIL));
  const pulsesAt = u => ORDER.map((id, i) => ({ from: FROM, to: id, p: pulseP(u, i), bend: 0.12, tail: 0.35, w: 0.06 }));
  function mapState(u) {
    const cuts = {}, fences = {}, calm = {};
    ORDER.forEach((id, i) => {
      if (id !== 'hq') { cuts[id] = pr(u, arrive(i), arrive(i) + CUT_D); calm[id] = pr(u, arrive(i), arrive(i) + CALM_D); }
      fences[id] = pr(u, arrive(i), arrive(i) + FENCE_D);
    });
    calm.hq = pr(u, RING[0], RING[1]);
    const rt = 1 - pr(u, RETIRE[0], RETIRE[1]);
    return MAP.state(Object.assign({}, S_REVOKE.mapEnd, { glowT: P(u), pulses: pulsesAt(u), cuts, fences, calm, marker: rt, contained: rt,
      head: S_TRIAGE.headBox(u < HEAD ? S_REVOKE.headline : HEADLINE) }));
  }
  // the dot: attackDot exactly while k = 0; as k goes to 1 its pulse fades out, its red darkens, and a pale-green ring with a
  // check closes round it (what works). Its clock keeps running, so nothing jumps
  function heroDot(cm, u) {
    const d = MAP.dotAt(cm); if (!d) return;
    const a = S_TRIAGE.hqFade(cm), k = pr(u, RING[0], RING[1]), per = 1.2, Tp = P(u), p = ((Tp % per) + per) % per / per;
    dot(d.x, d.y, d.r, mix(COL.orange, NEU('#161B17'), 0.42 * k), a, 3.2 - k);
    ringAt(d.x, d.y, d.r + 16 * eo3(p), COL.orange, a * (1 - p) * 0.8 * (1 - k), 1.4);
    // the ring stays inside HQ's empty middle (the floor numbers sit just right of the dot); its check sits up and to the left
    if (k > 0.003) { const r = d.r * 2.0 * lp(1.5, 1, eo3(k));            // 14 px at the overview: clear of floor 3's 15 px digit
      ga(a * k); c.strokeStyle = COL.green; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(d.x, d.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * eo3(k)); c.stroke(); c.lineCap = 'butt';
      if (k > 0.7) MAP.checkBadge(d.x - r * 0.72, d.y - r * 0.72, Math.max(8, d.r * 1.15), a * pr(k, 0.7, 1)); }   // 16 px or more
  }
  const cardsAt = u => ({ host: S_REVOKE.cardsEnd.host, identity: Object.assign({}, S_REVOKE.cardsEnd.identity, { lit: 1 - pr(u, UNLIT[0], UNLIT[1]) }) });
  // the cause on the card: the approval chip lights with a brand ring, then the pulses leave it, drawn over the card (MAP.draw put
  // them on the floor, under the cards) by drawing them again clipped to the card
  function onCard(cm, u) {
    const g = CARDS.geom('identity'), Q = MAP.project(cm, MAP.rrect3(g.x, g.z, g.w, g.h, 0.03 * CARDS.W)); if (!Q) return;
    const ca = pr(u, CHIP_ON[0], CHIP_ON[1]) * (1 - pr(u, CHIP_OFF[0], CHIP_OFF[1]));
    if (ca > 0.003) { const a0 = CARDS.imgPt('identity', CHIP[0] - 0.006, CHIP[1] - 0.009, ID_ST), a1 = CARDS.imgPt('identity', CHIP[0] + CHIP[2] + 0.006, CHIP[1] + CHIP[3] + 0.009, ID_ST);
      const R_ = MAP.project(cm, MAP.rrect3((a0[0] + a1[0]) / 2, (a0[2] + a1[2]) / 2, Math.abs(a1[0] - a0[0]), Math.abs(a1[2] - a0[2]), Math.abs(a1[2] - a0[2]) / 2));
      if (R_) glowLine(R_.concat([R_[0]]), COL.teal, 2.4, ca, 3); }
    c.save(); poly(Q); c.clip(); for (const q of pulsesAt(u)) MAP.pulse(cm, q, 1); c.restore();
  }
  // w: the time of this scene's own words and out: when they leave upward (by default the scene's time, and they stay)
  function draw(u, prev, w = u, out) {
    const cm = MAP.cam(camKey(Math.min(u, L)));
    MAP.draw(cm, mapState(u), T(u));
    heroDot(cm, u);
    CARDS.drawAll(cm, cardsAt(u));
    onCard(cm, u);
    title(S_REVOKE.kick, S_REVOKE.headline, u, -9, OUT);             // revoke's title leaves upward, out of its slot
    title(KICK, HEADLINE, w, HEAD, out);
  }
  return { id: 'contain', L, marks: HOLDS, look: 'constellation', entryMix: u => CARDS.mix('constellation', pr(u, UNLIT[0], UNLIT[1])), draw,
    // exports: the last frame's camera and clocks (LIB.number dissolves in over it through prev), and the last frame with its
    // words leaving upward t s after the hold (outcome's entry draws it as prev: at t = 0 it is the last frame, to the pixel)
    camEnd: MAP.K_OV, TL: T(L), pingT: P(L), kick: KICK, headline: HEADLINE, leave: t => draw(L, null, L + t, L) };
})();
