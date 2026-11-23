/* ---------- the film: scenes back to back; each scene starts on the frame the previous one ended on ----------
   A scene is { id, L, marks, draw(u, prev) }: u runs 0..L, marks are its holds (deck beats, scene time), the last mark is
   L. prev() draws the previous scene's last frame (for hand-overs). A film's last source file ends with
       return makeFilm([S_ONE, S_TWO, ...]);
   and the build wraps every source file in one function (scripts/cat_film.py), so the deck reads TIMELINE from it. */
function makeFilm(SCENES) {
  const T0 = []; { let acc = 0; for (const s of SCENES) { T0.push(acc); acc += s.L; } }
  const END = T0[T0.length - 1] + SCENES[SCENES.length - 1].L;
  // the previous scene's last frame, itself drawn with its own previous frame (a part switch shows the scene before it on
  // its old screen, also when it is someone's prev). The chain ends where a scene no longer draws its prev (after its entry)
  // each prev runs in its own scene's look; fn.look says which (a part switch draws it on the old screen)
  const prevFor = k => { const f = k > 0 ? () => withLook(lookOf(SCENES[k - 1]), () => SCENES[k - 1].draw(SCENES[k - 1].L, prevFor(k - 1))) : () => {}; f.look = k > 0 ? lookOf(SCENES[k - 1]) : LOOKS.glass; return f; };
  const sceneAt = T => { for (let i = 0; i < SCENES.length; i++) if (T < T0[i] + SCENES[i].L) return i; return SCENES.length - 1; };
  function drawFilm(T) {
    c = R.ctx; GA = 1; setHud();
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const k = sceneAt(T), u = T - T0[k], S = SCENES[k], L1 = lookOf(S), L0 = k > 0 ? lookOf(SCENES[k - 1]) : L1;
    // the look: during the scene's entry the old look's stage and finish blend into the new one (m: 0 old, 1 new)
    const m = L0 === L1 ? 1 : (S.entryMix ? cl(S.entryMix(u)) : 1);
    withLook(m < 1 ? L0 : L1, () => backdrop());
    const prev = prevFor(k), fin = mixFinish(L0, L1, m), post = fin.bloom > 0.003 || fin.grain > 0.003 || fin.vig > 0.003;
    // with a finish, text is held back and drawn after it (with its own transform, alpha and font), so type stays crisp:
    // no glow, no grain, no vignette on words
    const TQ = post && typeof c.fillText === 'function' ? [] : null;
    if (TQ) { const ctx = c; ctx.fillText = function (s, x, y, mw) { TQ.push([ctx.getTransform(), ctx.globalAlpha, ctx.font, ctx.fillStyle, ctx.__ls || ctx.letterSpacing || '0px', ctx.textAlign, ctx.textBaseline, ctx.globalCompositeOperation, s, x, y, mw]); }; }
    try { LOOK = L1; S.draw(Math.min(u, S.L + 30), prev); } finally { LOOK = LOOKS.glass; if (TQ) delete c.fillText; }
    if (post) { setHud(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; finishFrame(fin); }
    if (TQ && TQ.length) { c.save(); for (const q of TQ) { c.setTransform(q[0]); c.globalAlpha = q[1]; c.font = q[2]; c.fillStyle = q[3]; c.letterSpacing = q[4]; c.textAlign = q[5]; c.textBaseline = q[6]; c.globalCompositeOperation = q[7]; q[11] === undefined ? c.fillText(q[8], q[9], q[10]) : c.fillText(q[8], q[9], q[10], q[11]); } c.restore(); }
    // leave the context as the harness expects it, whatever a scene did
    setHud(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.letterSpacing = '0px'; c.setLineDash([]); c.filter = 'none'; GA = 1;
  }
  // every camera move is drawn by the film itself (most are 3D), so the harness gets a still camera
  const harnessCam = () => ({ x: SW / 2, y: SH / 2, z: 1 });
  const TIMELINE = SCENES.map((s, i) => ({ id: s.id, t0: +T0[i].toFixed(3), L: +s.L.toFixed(3), marks: s.marks.map(m => +(T0[i] + m).toFixed(3)) }));
  // for scripts/probe.cjs: project world points through an orbit key (frame camera keys numerically before rendering)
  const probe = (key, pts) => { const cm = orbitCam(key); return pts.map(p => cm.P(p)); };
  // the brand theme the film was drawn in (build_deck.py recolours the presenter chrome from it)
  const THEME_INFO = { id: THEME_ID, name: THEME.name, col: THEME_COL, chrome: THEME_CHROME, all: Object.keys(THEMES) };
  return { drawFilm, harnessCam, TIMELINE, END, SCENES, probe, THEME: THEME_INFO };
}
// a long continuous shot cut into deck items at its holds without changing a frame: every piece draws the same shot,
// offset, and each cut lands on a hold, so the frames either side of it are the same. ids: one per piece
function splitScene(S, cuts, ids) {
  const at = [0, ...cuts, S.L];
  // every piece keeps the shot's look; only the first keeps its entry blend (the others start on the same shot)
  return ids.map((id, i) => ({ id, L: at[i + 1] - at[i], marks: S.marks.filter(m => m > at[i] + 1e-9 && m <= at[i + 1] + 1e-9).map(m => m - at[i]),
                               draw: (u, prev) => S.draw(u + at[i], prev), look: S.look, entryMix: i === 0 ? S.entryMix : undefined, libId: S.libId }));
}
