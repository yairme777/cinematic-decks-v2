/* ===== Example: the part switch into part 2 (the standard gallery, engine/04_gallery.js) =====
   face: part 1's last frame without the protagonist (the switch carries the protagonist itself, with the same pulse phase). */
ACT_NAMES.push('The problem', 'The answer');
const S_ACT2 = makeAct(1, {
  face: u => S_SIGNAL.frame(S_SIGNAL.L, false),
  carry: (x, y, r, a, T) => attackDot(x, y, r, a, T + S_SIGNAL.pingT, 1.2),
  tag: 'Alert  ·  09:14',
});
