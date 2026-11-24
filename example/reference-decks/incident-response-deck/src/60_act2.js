/* ===== 60_act2: "The gallery, rewinding" (the engine's part switch, 5.4 s, 1 hold) =====
   Treatment (treatment.md section 5 item 6; section 6):
   Idea:      Part 1 ("The intrusion") was the attacker's night; Part 2 ("The response") replays it from the response team's
              chair, from 02:29. The reset is shown, so it does not read as an early fix: the night rewinds on the screen
              before the gallery turns.
   Face:      spread's last frame without the dot: the overview (MAP.K_OV), HQ red with its four floor bars red, three red
              spokes from HQ to Warehouse north, the cold store and the cloud tenant, their red rims, key glyphs and 'key used'
              lines, the headline "One stolen key. Three more sites.". Drawn here with MAP.draw and spread's parameters (SP).
   Rewind:    0.25 the headline leaves upward out of its slot (gone by 0.8); from 0.55 a clock rises into the same slot from
              below (64 px digit cells and a clock icon), "02:41"; 0.9-2.2 it rolls back minute by minute to "02:29" (eased,
              each digit a full cell, like a mechanical counter), then still. As the clock passes each time, what
              happened then un-happens, latest first: the cloud tenant's line, key, rim and spoke (02:41), the cold store's
              (02:39), Warehouse north's (02:36), each spoke retracting into HQ far end first; then floor 1 and floor 2 lose
              their red (02:33, 02:31). The motes run backwards while the clock rolls (right to left = back in time).
              The dot stays at HQ.
   Switch:    the standard gallery (engine makeAct, otherwise unchanged): a wind-up push, the calm pull-back (the map was a
              screen on a curved wall: context), the fast turn with the dot leading across the gap, the old screen dimming
              while its words give way to the map's silhouettes (2.3-3.0: the past part, and no tiny words at the hold), the
              new one powering on with "Part 2 / The response". The tag "Night shift · 02:29" fades in under the title
              3.6-4.1: a plain fade at weight 500 drawn here (tagAt), because makeAct's own tag decodes through capital
              letters (failure-log V23) and the engine sets its tags at weight 600, which reads bold; A.tag stays unset, so
              enterPart draws none, and triage draws this one with tagAt while it pushes in (fading it 0.1-0.45, as enterPart
              would). While the dot flies, its pulse phase runs on a little so that at the hold its ring is compact, clear of
              the tag under it. HOLD at 5.4.
   Hand-over: in, from spread's hold: face(0) is spread's last frame without the dot, and makeAct carries the dot (r 7 at
              (800, 450), its clock spread's pingT). Out: triage enters through enterPart (the push into the new screen).
   Look constellation (as spread: no blend). The finish chain of Part 2 (treatment section 3) starts here.
*/
const S_ACT2 = (() => {
  // ---- timing (scene time, s) ----
  const L = 5.4;                         // makeAct's length (the standard switch): the hold
  const HEAD_T1 = 0.25;                  // spread's headline leaves upward
  const CLK_T0 = 0.55;                   // the clock rises into the headline's slot from below as the headline's words leave it at the top
  const ROLL = [0.9, 2.2];               // the clock rolls back, eased: 02:41 -> 02:29
  const TAG = [3.6, 4.1];                // the tag fades in on the new screen
  const QUIET = [2.3, 3.0];              // as the gallery turns, the old screen's words go (silhouettes: the past part)
  const PHASE_HOLD = 0.12;               // the dot's pulse phase at the hold: a compact ring, clear of the tag under it
  const FLIGHT = [2.4, 3.55];            // makeAct's carried-object flight (the phase shift above is spent inside it)
  const BACK = 2.4;                      // how far the motes run backwards (map clock units) while the clock rolls
  const M0 = 41, M1 = 29;                // the clock, minutes past 02:00: from, to
  // ---- spread's last frame: what spread draws at its hold (treatment.md sections 4.1 and 5 item 5). SEAM: taken from the
  // built spread's exports when they exist (S_SPREAD.mapState(L, 0) its end state, S_SPREAD.T(L) its map clock, S_SPREAD.pingT
  // the dot's clock), else the treatment's values; the headline's words and t0 are the treatment's (spread does not export
  // them): keep them equal to spread's ----
  const SPR = (() => { try { return S_SPREAD; } catch (e) { return null; } })();
  const isNum = v => typeof v === 'number' && isFinite(v);
  const SP_L = SPR && isNum(SPR.L) ? SPR.L : 12.0;
  const SP = {
    L: SP_L, kick: '02:36 to 02:41', head: 'One stolen key. Three more sites.', headT0: 7.0,
    ping: SPR && isNum(SPR.pingT) ? SPR.pingT : 0,
    T: SPR && typeof SPR.T === 'function' ? SPR.T(SP_L) : SPR && isNum(SPR.mapT) ? SPR.mapT : 0,
    // read at draw time (spread's state measures its headline, and the top level must stay DOM-free)
    state: () => (SPR && typeof SPR.mapState === 'function' ? SPR.mapState(SP_L, 0) : { hqRed: 1, floors: [1, 1, 1, 1],
      red: { north: 1, cold: 1, cloud: 1 }, siteRed: { north: 1, cold: 1, cloud: 1 }, ripple: { north: 1, cold: 1, cloud: 1 },
      keys: { north: 1, cold: 1, cloud: 1 }, detail: { north: 'key used 02:36', cold: 'key used 02:39', cloud: 'key used 02:41' },
      detailA: { north: 1, cold: 1, cloud: 1 } }),
  };
  // ---- the clock, and when it passes each event (the rewind is synced to it) ----
  const ieio2 = v => (v < 0.5 ? Math.sqrt(v / 2) : 1 - Math.sqrt((1 - v) / 2));
  const roll = u => eio2(pr(u, ROLL[0], ROLL[1]));
  const clockAt = u => M0 - (M0 - M1) * roll(u);                                       // minutes past 02:00, continuous
  const passes = m => ROLL[0] + (ROLL[1] - ROLL[0]) * ieio2((M0 - m) / (M0 - M1));     // the scene time the clock passes minute m
  const SITES = [['cloud', 41], ['cold', 39], ['north', 36]];                           // where the key signed in, latest first
  const FLOOR = [[0, 33], [1, 31]];                                                     // floor 1 (backups 02:33), floor 2 (finance 02:31)
  const gone = (u, t, d) => 1 - pr(u, t, t + d);
  // the face's map state at u: spread's last state, rewound to the clock
  function faceState(u) {
    const o = { red: {}, siteRed: {}, keys: {}, detailA: {} };
    for (const [id, m] of SITES) {
      const t = passes(m);
      o.detailA[id] = gone(u, t - 0.1, 0.16); o.keys[id] = gone(u, t - 0.06, 0.22); o.siteRed[id] = gone(u, t, 0.24);
      o.red[id] = 1 - eio2(pr(u, t + 0.04, t + 0.4));                                  // the spoke retracts into HQ, far end first
    }
    const base = SP.state(), floors = (base.floors || [1, 1, 1, 1]).slice(); for (const [f, m] of FLOOR) floors[f] = Math.min(floors[f], gone(u, passes(m) - 0.08, 0.16));
    const w = tw(SP.head, { size: 46, weight: 500, fam: DISP, ls: -0.8 }), q = 1 - pr(u, QUIET[0], QUIET[1]);
    const lit = q < 1 ? Object.fromEntries(MAP.IDS.map(id => [id, q])) : {};
    for (const k of ['red', 'siteRed', 'keys', 'detailA']) for (const id in o[k]) o[k][id] = Math.min(o[k][id], base[k] && base[k][id] !== undefined ? base[k][id] : 1);
    return MAP.state(Object.assign({}, base, o, { floors, lit, head: [80, 60, 96 + w + 40, 215] }));
  }
  // the clock in the headline's slot: a clock icon and 02:MM in fixed digit cells; the minutes roll down like an odometer.
  // It rises out of its slot as mtext's words do, and each rolling digit is cut at its cell's edges: both are clips, which the
  // film driver keeps for the words it holds back under a finish
  function clock(u) {
    if (u < CLK_T0) return;
    const S = 64, X = 96, Y = 150, k = xo(pr(u, CLK_T0, CLK_T0 + 0.7)), a = eo2(pr(u, CLK_T0, CLK_T0 + 0.35)), dy = (1 - k) * S * 1.2, D = S * 0.92;
    font(S, 300, DISP, 0);
    const dw = mw('0'), cw = mw(':'), v = clockAt(u), tens = Math.floor(v / 10) + Math.max(0, (v % 10) - 9);
    c.save(); c.beginPath(); c.rect(X - 8, Y - S * 1.08, 58 + 4 * dw + cw + 24, S * 1.42); c.clip();      // the slot
    icon('clock', X + 22, Y - S * 0.36 + dy, 44, COL.fg, { alpha: a });
    font(S, 300, DISP, 0); c.fillStyle = COL.fg; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const put = (ch, x, y, al) => { if (al <= 0.003) return; ga(al); c.fillText(ch, x, y); };
    // one digit cell for a falling value, cut at the cell's edges: digit n + 1 slides down out of the cell while digit n comes in
    // from above, a full cell (D) behind it, both at full strength, like a mechanical counter (the two never overlap, so no
    // digit shows through another)
    const drum = (x, val) => { const n = Math.floor(val + 1e-9), f = Math.max(0, val - n), d = q => String(((q % 10) + 10) % 10);
      c.save(); c.beginPath(); c.rect(x - dw / 2 - 3, Y + dy - S * 0.8, dw + 6, S * 0.92); c.clip();
      put(d(n), x, Y + dy - f * D, a); if (f > 0.002) put(d(n + 1), x, Y + dy + (1 - f) * D, a); c.restore(); };
    let x = X + 58;
    put('0', x + dw / 2, Y + dy, a); x += dw; put('2', x + dw / 2, Y + dy, a); x += dw; put(':', x + cw / 2, Y + dy, a); x += cw;
    drum(x + dw / 2, tens); x += dw; drum(x + dw / 2, v);
    c.restore(); c.letterSpacing = '0px';
  }
  // the old screen's face, in frame pixels (makeAct draws it on the screen)
  function face(u) {
    MAP.draw(MAP.cam(MAP.K_OV), faceState(u), SP.T - BACK * roll(u));
    title(SP.kick, SP.head, SP.L + u, SP.headT0, SP.L + HEAD_T1);     // spread's headline leaves upward, out of its slot
    clock(u);
  }
  ACT_NAMES.length = 0; ACT_NAMES.push('The intrusion', 'The response');
  // the carried dot keeps spread's clock; while it flies, its phase runs on by SHIFT so that at the hold it rests on PHASE_HOLD
  // (A is read only when the switch draws, after makeAct has returned)
  const per = 1.2, shift = () => { const r0 = A.rest(L) + SP.ping; return (((PHASE_HOLD * per - r0) % per) + per) % per; };
  const shiftAt = T => shift() * eio2(pr(T, A.rest(FLIGHT[0]), A.rest(FLIGHT[1])));
  const A = makeAct(1, { face, carry: (x, y, r, a, T) => attackDot(x, y, r, a, T + SP.ping + shiftAt(T), per) });
  // the tag on the new screen (a camera of the hall, an alpha); triage draws it too, as it pushes into the screen
  const TAG_S = 'Night shift · 02:29';
  const tagAt = (cm, a) => { if (a > 0.003) actFace(cm, A.k, () => line(TAG_S, 800, 676, Object.assign(mono(28, COL.soft, 6, 500), { align: 'center', alpha: a }))); };
  const drawAct = A.draw;
  // the switch on ATREST's time (08_rest.js): it reaches its hold frame 0.15 s early and rests there (makeAct's rest clock alone
  // leaves the carried dot's pulse ring creeping a fraction of a pixel into the hold); the hold frame and the exports are unchanged
  function draw(u0) {
    const u = ATREST.time(u0, [L]);
    drawAct(u);
    tagAt(orbitCam(A.camK(Math.min(u, L))), pr(u, TAG[0], TAG[1]));
  }
  // exports: triage carries the dot's clock on (pingT), enters through this switch (enterPart reads k, hold, state, rest; tag is
  // left unset) and draws the tag with tagAt
  return Object.assign(A, { look: 'constellation', draw, face, faceState, clockAt, pingT: A.rest(L) + SP.ping + shift(), SP, tagAt });
})();
