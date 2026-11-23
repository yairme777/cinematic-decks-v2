/* ===== LIB.act: "the gallery" (switch) =====
   Source: engine/04_gallery.js (makeAct), the standard divider between a film's big parts (references/section-switch.md).
   The frame we were watching turns out to be a screen on a curved wall in a dark hall; the camera pulls back (context),
   the gallery turns fast to the next screen (moving on), the new screen powers on with a brand-coloured edge sweep and
   the next part's title rises on it. HOLD. The old screen keeps the previous part's last frame as its face (drawn from
   prev, so the switch starts exactly on that frame).
   Proves: nothing by itself; it tells the audience where they are in the story. Tempo: wind-up, calm pull, fast turn, still.
   Holds: 1 (at L = 5.4 s). Entry: its own (the previous frame becomes the old screen's face).
   opts: parts (every part's name, in order; sets the film's ACT_NAMES), to (the index of the part being entered, 1 =
         the second part; default 1), tag (a short label decoded onto the new screen, e.g. 'Alert · 09:14'),
         carry (true: the attack dot flies from the old screen to the new one; use when the protagonist is that dot)
   The next scene: use entry 'push' (it flies into the new screen), or engine enterPart() in a hand-written scene.
   Usage: LIB.act({ parts: ['The problem', 'The answer'], to: 1, tag: 'Alert · 09:14' }) */
libModule('act', {
  entry: 'own', name: 'The gallery', category: 'switch', proves: 'Where we are in the story: one part ends, the next begins',
  best: 'Every change of part (problem to solution, solution to proof); one per part change, the only device that may repeat',
  opts: { parts: 'all part names in order', to: 'index of the part being entered (1 = second)', tag: 'label on the new screen',
          carry: 'true: the attack dot leads the move' },
  demo: { parts: ['The problem', 'The answer'], to: 1 },
}, (opts) => {
  const o = Object.assign({ to: 1 }, opts);
  if (o.parts) { ACT_NAMES.length = 0; ACT_NAMES.push(...o.parts); }
  if (ACT_NAMES.length <= o.to) throw new Error('LIB.act: name the parts first (opts.parts), at least ' + (o.to + 1));
  let prevFn = () => {};                                     // the previous scene's last frame, set on every draw
  const A = makeAct(o.to, { face: () => withLook(prevFn.look, () => { backdrop(); prevFn(); }), tag: o.tag, carry: o.carry ? (x, y, r, a, T) => attackDot(x, y, r, a, T, 1.2) : null });
  const raw = Object.assign({}, A, { id: o.id || A.id, draw(u, prev) { prevFn = prev || (() => {}); A.draw(u); } });
  return libScene(raw, o, null);
});
