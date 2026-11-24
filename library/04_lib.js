/* =============================================================================
   The animation library: reusable scenes picked by name. Each module (library/04_m_<id>.js) registers a factory
       LIB.<id>(opts) -> scene { id, L, marks, draw(u, prev), ...exports }
   and its catalogue entry LIB_INFO.<id> (category, what it proves, its options), which the gallery, the scaffolder
   (scripts/new_film.py) and references/library.md read. Use them in a film's 99_main.js:
       return makeFilm([LIB.estate({ id: 'estate' }), LIB.fog({ headline: 'Half the trail is gone.' }), ...]);
   Build with the library: cat_film.py OUT.js ENGINE_DIR PROJECT/src --lib   (scripts/quick.sh passes it on).
   Every module:
     - keeps its camera moves and tempo inside (tempo is part of the design); content comes in through opts, and the
       defaults are generic, story-ready words;
     - starts on the previous scene's last frame (entry 'dissolve' by default, or 'push' into a point of it), so any
       order works with no pop at a seam, including as a film's first scene;
     - follows the brand theme (colours through COL, NEU and BRH: engine/00_brand.js);
     - accepts opts.look (a look from engine/02d_look.js: the stage and finish; default the module's own, else studio),
       opts.id (8 characters at most: the deck rail), opts.extraHold (seconds added to its final hold) and
       opts.entry ('dissolve' | 'push'), opts.from ([x, y], the point a 'push' entry flies into; default the centre).
   One device per film: the build warns when a module is used twice (scripts/probe.cjs).
   ========================================================================== */
const LIB = {}, LIB_INFO = {};
// Wrap a raw scene into the library contract. ENTRY is the window (s) the module leaves for its hand-off: the scene
// draws nothing of its own before ENTRY*0.7 except through this entry, as in the reference films. ENTRY = null: the
// module draws its own entry from prev (it must still start exactly on prev at u = 0); opts.entry is then ignored.
function libScene(raw, opts, ENTRY) {
  const o = opts || {}, id = o.id || raw.id, extra = Math.max(0, o.extraHold || 0), kind = o.entry || 'dissolve';
  if (id.length > 8) throw new Error('library scene id "' + id + '" is longer than 8 characters (the deck rail)');
  const from = o.from || [800, 450], L = raw.L + extra, marks = raw.marks.slice(0, -1).concat([raw.marks[raw.marks.length - 1] + extra]);
  const noop = () => {};
  function draw(u, prev) {
    if (ENTRY === null) { raw.draw(u, prev); return; }
    if (u >= ENTRY) { raw.draw(u, noop); return; }
    const e = pr(u, 0, ENTRY);
    if (kind === 'push') {                                   // fly into a point of the previous frame, then the world arrives
      xf({ s: lp(1, 7, ei3(e)), ox: from[0], oy: from[1], a: 1 - eio3(pr(e, 0.35, 1)) }, () => prev());
    } else prev();
    const k = kind === 'push' ? eio2(pr(e, 0.55, 1)) : eio2(e);
    if (k <= 0.003) return;
    // the new world's floor covers the old frame as it fades in, words included: under a finish the driver holds prev's
    // words back and fades them with this cover (03_film.js textQueue), so prev needs no fade of its own here
    backdrop(k);
    withAlpha(k, () => raw.draw(u, noop));
  }
  // the look (02d_look.js): opts.look, else the module's own (raw.look), else glass; entryMix tells the film driver how
  // far the entry has gone, so the stage and the finish blend from the previous scene's look into this one
  const look = o.look || raw.look || 'studio', entryMix = u => eio2(pr(u, 0, ENTRY === null ? 0.8 : ENTRY));
  return Object.assign({}, raw, { id, L, marks, draw, look, entryMix, libId: raw.libId || raw.id });
}
// register a module: LIB[id] = factory, LIB_INFO[id] = its catalogue entry
function libModule(id, info, factory) {
  LIB_INFO[id] = Object.assign({ id }, info);
  LIB[id] = (opts = {}) => Object.assign(factory(opts), { libId: id });
}
