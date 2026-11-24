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
  const TQ = textQueue();
  function drawFilm(T) {
    c = R.ctx; GA = 1; setHud();
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const k = sceneAt(T), u = T - T0[k], S = SCENES[k], L1 = lookOf(S), L0 = k > 0 ? lookOf(SCENES[k - 1]) : L1;
    // the look: during the scene's entry the old look's stage and finish blend into the new one (m: 0 old, 1 new)
    const m = L0 === L1 ? 1 : (S.entryMix ? cl(S.entryMix(u)) : 1);
    withLook(m < 1 ? L0 : L1, () => backdrop());
    const prev = prevFor(k), fin = mixFinish(L0, L1, m), post = fin.bloom > 0.003 || fin.grain > 0.003 || fin.vig > 0.003;
    // with a finish, text is held back and drawn after it, so type stays crisp (no glow, no grain, no vignette on words),
    // each word inside the clips that were on it and faded by the covers drawn over it (textQueue below)
    const q = post && typeof c.fillText === 'function' ? TQ.open(c) : null;
    try { LOOK = L1; S.draw(Math.min(u, S.L + 30), prev); } finally { LOOK = LOOKS.glass; if (q) TQ.close(); }
    if (post) { setHud(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; finishFrame(fin); }
    if (q) TQ.replay();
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
/* ---------- the text queue: under a finish, words are drawn after it, as if they had been drawn in place ----------
   A finish (bloom, grain, vignette: 02d_look.js) would blur and speckle type, so while one is on the driver holds every
   fillText of the frame back and draws it after the finish. A held-back word must still look as it would have looked
   drawn in place, so the queue keeps with each word what acts on it after it is drawn:
     - the clips in force: mtext's slot (so rising words come out of their line), a gallery screen, a card's window. Each
       clip keeps its path (the path calls since the last beginPath), its fill rule and its transform; on replay the word
       is drawn inside all of them.
     - the covers drawn over it later in the frame: a fillRect that covers the whole frame in its own frame of reference
       (x <= 0, y <= 0, to SW x SH and beyond) in a solid colour, or in a gradient marked `opaque` (the looks' floors), at
       alpha a leaves the words under it at 1 - a: the new world's floor in a dissolve (prev(); backdrop(k)), a screen
       dimmed in the gallery. A cover counts only for the words inside its own clip, and, when it does not reach every
       corner of the canvas (a screen's face), only for the words whose anchor it covers.
   A word at rest inside its slot replays exactly as before (the clip does not touch it), so holds keep their pixels; a
   hold changes only where a word sits outside its clip or under a cover (the old screen of a part switch, dimmed).
   Not covered: strokeText (drawn in place), covers drawn as a path fill or an image, and a clip whose path was built
   across a transform change or before the scene began drawing (its words replay without that clip, as before).
   For the QA tools: while replay() draws a word, the context's `__cover` holds that word's cover factor (1: nothing over
   it; 0.45: the dimmed old screen of a part switch), and it is 1 again after the replay. scripts/contrast.cjs reads it
   to tell a word that a cover ghosts from grey text. No film reads it, and it changes no pixel. */
function textQueue() {
  let cx = null, W = null, Q = [], clip = null;
  const stack = [], path = [];
  let pathOK = false, pathXf = false;                        // the path is known since its beginPath; it spans a transform change
  const lose = () => { pathOK = false; path.length = 0; };    // a path too long to be a clip (a field of dots): not kept
  function wrappers(P) {
    const wr = {}, has = n => typeof P[n] === 'function', f = {};
    for (const n of ['save', 'restore', 'clip', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'rect', 'roundRect', 'arc', 'arcTo', 'ellipse',
      'bezierCurveTo', 'quadraticCurveTo', 'translate', 'scale', 'rotate', 'transform', 'setTransform', 'resetTransform', 'fillRect']) if (has(n)) f[n] = P[n];
    const keep = () => path.length > 4096 && lose();
    // the path, recorded since its beginPath (op code, then its arguments)
    if (f.beginPath) wr.beginPath = function () { path.length = 0; pathOK = true; pathXf = false; return f.beginPath.call(this); };
    if (f.moveTo) wr.moveTo = function (x, y) { if (pathOK) { path.push(0, x, y); keep(); } return f.moveTo.call(this, x, y); };
    if (f.lineTo) wr.lineTo = function (x, y) { if (pathOK) { path.push(1, x, y); keep(); } return f.lineTo.call(this, x, y); };
    if (f.closePath) wr.closePath = function () { if (pathOK) path.push(2); return f.closePath.call(this); };
    if (f.rect) wr.rect = function (x, y, w, h) { if (pathOK) { path.push(3, x, y, w, h); keep(); } return f.rect.call(this, x, y, w, h); };
    if (f.roundRect) wr.roundRect = function (x, y, w, h, r) { if (pathOK) { path.push(4, x, y, w, h, r); keep(); } return f.roundRect.call(this, x, y, w, h, r); };
    if (f.arc) wr.arc = function (x, y, r, a0, a1, ccw) { if (pathOK) { path.push(5, x, y, r, a0, a1, ccw); keep(); } return f.arc.call(this, x, y, r, a0, a1, ccw); };
    if (f.arcTo) wr.arcTo = function (x1, y1, x2, y2, r) { if (pathOK) { path.push(6, x1, y1, x2, y2, r); keep(); } return f.arcTo.call(this, x1, y1, x2, y2, r); };
    if (f.ellipse) wr.ellipse = function (x, y, rx, ry, rot, a0, a1, ccw) { if (pathOK) { path.push(7, x, y, rx, ry, rot, a0, a1, ccw); keep(); } return f.ellipse.call(this, x, y, rx, ry, rot, a0, a1, ccw); };
    if (f.bezierCurveTo) wr.bezierCurveTo = function (a, b, c_, d, e, g) { if (pathOK) { path.push(8, a, b, c_, d, e, g); keep(); } return f.bezierCurveTo.call(this, a, b, c_, d, e, g); };
    if (f.quadraticCurveTo) wr.quadraticCurveTo = function (a, b, x, y) { if (pathOK) { path.push(9, a, b, x, y); keep(); } return f.quadraticCurveTo.call(this, a, b, x, y); };
    // a transform change in the middle of a path: its points no longer share one transform (a clip of it is not kept)
    const moved = () => { if (path.length) pathXf = true; };
    if (f.translate) wr.translate = function (x, y) { moved(); return f.translate.call(this, x, y); };
    if (f.scale) wr.scale = function (x, y) { moved(); return f.scale.call(this, x, y); };
    if (f.rotate) wr.rotate = function (r) { moved(); return f.rotate.call(this, r); };
    if (f.transform) wr.transform = function (a, b, c_, d, e, g) { moved(); return f.transform.call(this, a, b, c_, d, e, g); };
    if (f.setTransform) wr.setTransform = function () { moved(); return f.setTransform.apply(this, arguments); };
    if (f.resetTransform) wr.resetTransform = function () { moved(); return f.resetTransform.call(this); };
    // the clips in force: a chain of nodes (each with its path, rule and transform), saved and restored with the state
    if (f.save) wr.save = function () { stack.push(clip); return f.save.call(this); };
    if (f.restore) wr.restore = function () { if (stack.length) clip = stack.pop(); moved(); return f.restore.call(this); };
    if (f.clip) wr.clip = function (a, b) {
      const r = f.clip.apply(this, arguments), n = { up: clip, m: null, path: null, p2: null, rule: undefined };
      if (a && typeof a === 'object') { n.p2 = a; n.rule = b; n.m = this.getTransform(); }          // clip(Path2D, rule)
      else if (pathOK && !pathXf) { n.path = path.slice(); n.rule = a; n.m = this.getTransform(); }
      clip = n;                                              // n.m null: a clip it could not keep (still a scope for covers)
      return r;
    };
    // the words: held back with their state, the clips on them and a cover factor (1: nothing over them yet)
    wr.fillText = function (s, x, y, mw) {
      Q.push([this.getTransform(), this.globalAlpha, this.font, this.fillStyle, this.__ls || this.letterSpacing || '0px', this.textAlign, this.textBaseline,
              this.globalCompositeOperation, s, x, y, mw, clip, 1]);
    };
    // the covers: a fill of the whole frame (in its own frame of reference) over words already held back
    if (f.fillRect) wr.fillRect = function (x, y, w, h) {
      if (Q.length && x <= 0 && y <= 0 && x + w >= SW && y + h >= SH) cover(this, x, y, w, h);
      return f.fillRect.call(this, x, y, w, h);
    };
    return wr;
  }
  // a solid colour's alpha as the context reads it back ('#rrggbb' or 'rgba(r, g, b, a)'); a gradient counts when `opaque`
  const alphaOf = s => { if (typeof s !== 'string') return s && s.opaque ? 1 : 0; if (s[0] === '#') return 1; const m = /^rgba\(.*,\s*([\d.e+-]+)\s*\)$/.exec(s); return m ? +m[1] : 1; };
  function cover(ctx, x, y, w, h) {
    if (ctx.globalCompositeOperation !== 'source-over') return;
    const k = cl(ctx.globalAlpha * alphaOf(ctx.fillStyle)); if (k <= 0.002) return;
    const iv = ctx.getTransform().inverse(), W_ = ctx.canvas.width, H_ = ctx.canvas.height;
    const over = (px, py) => { const lx = iv.a * px + iv.c * py + iv.e, ly = iv.b * px + iv.d * py + iv.f; return lx >= x && lx <= x + w && ly >= y && ly <= y + h; };
    const all = over(0, 0) && over(W_, 0) && over(0, H_) && over(W_, H_);   // it reaches every corner of the canvas
    for (const q of Q) {
      if (clip) { let n = q[12]; while (n && n !== clip) n = n.up; if (!n) continue; }   // only words inside the cover's clip
      if (!all) { const M = q[0], ax = M.a * q[9] + M.c * q[10] + M.e, ay = M.b * q[9] + M.d * q[10] + M.f; if (!over(ax, ay)) continue; }
      q[13] *= 1 - k;
    }
  }
  // the clips of a chain, outermost first, on the context (each in its own transform)
  function applyClips(n) {
    const list = []; for (; n; n = n.up) if (n.m) list.push(n);
    for (let i = list.length - 1; i >= 0; i--) {
      const k = list[i], p = k.path; cx.setTransform(k.m);
      if (k.p2) { if (k.rule) cx.clip(k.p2, k.rule); else cx.clip(k.p2); continue; }
      cx.beginPath();
      for (let j = 0; j < p.length;) switch (p[j++]) {
        case 0: cx.moveTo(p[j++], p[j++]); break;
        case 1: cx.lineTo(p[j++], p[j++]); break;
        case 2: cx.closePath(); break;
        case 3: cx.rect(p[j++], p[j++], p[j++], p[j++]); break;
        case 4: cx.roundRect(p[j++], p[j++], p[j++], p[j++], p[j++]); break;
        case 5: cx.arc(p[j++], p[j++], p[j++], p[j++], p[j++], p[j++]); break;
        case 6: cx.arcTo(p[j++], p[j++], p[j++], p[j++], p[j++]); break;
        case 7: cx.ellipse(p[j++], p[j++], p[j++], p[j++], p[j++], p[j++], p[j++], p[j++]); break;
        case 8: cx.bezierCurveTo(p[j++], p[j++], p[j++], p[j++], p[j++], p[j++]); break;
        case 9: cx.quadraticCurveTo(p[j++], p[j++], p[j++], p[j++]); break;
      }
      if (k.rule) cx.clip(k.rule); else cx.clip();
    }
  }
  return {
    // hold back the words drawn on ctx until replay(); returns true
    open(ctx) {
      if (!W) W = wrappers(Object.getPrototypeOf(ctx));
      cx = ctx; Q = []; clip = null; stack.length = 0; lose(); pathXf = false;
      for (const n in W) ctx[n] = W[n];
      return true;
    },
    close() { for (const n in W) delete cx[n]; },
    // draw them, in order, after the finish: each with its own state and clips, at its alpha times its cover factor
    replay() {
      if (!Q.length) return;
      let on = null; cx.save();
      for (const q of Q) {
        if (q[12] !== on) { cx.restore(); cx.save(); applyClips(q[12]); on = q[12]; }
        cx.setTransform(q[0]); cx.globalAlpha = q[1] * q[13]; cx.font = q[2]; cx.fillStyle = q[3]; cx.letterSpacing = q[4]; cx.textAlign = q[5]; cx.textBaseline = q[6];
        cx.globalCompositeOperation = q[7]; cx.__cover = q[13]; q[11] === undefined ? cx.fillText(q[8], q[9], q[10]) : cx.fillText(q[8], q[9], q[10], q[11]);
      }
      cx.restore(); cx.__cover = 1; Q = [];
    },
  };
}
// a long continuous shot cut into deck items at its holds without changing a frame: every piece draws the same shot,
// offset, and each cut lands on a hold, so the frames either side of it are the same. ids: one per piece
function splitScene(S, cuts, ids) {
  const at = [0, ...cuts, S.L];
  // every piece keeps the shot's look; only the first keeps its entry blend (the others start on the same shot)
  return ids.map((id, i) => ({ id, L: at[i + 1] - at[i], marks: S.marks.filter(m => m > at[i] + 1e-9 && m <= at[i + 1] + 1e-9).map(m => m - at[i]),
                               draw: (u, prev) => S.draw(u + at[i], prev), look: S.look, entryMix: i === 0 ? S.entryMix : undefined, libId: S.libId }));
}
