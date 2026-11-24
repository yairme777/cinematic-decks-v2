/* ===== 08_rest: holds that arrive exactly at rest =====
   restClock eases idle motion to a stop at each hold, but in its last 0.1 s it still creeps: a pulsing dot's ring moves a
   fifth of a pixel, which the rest check counts (qa-toolkit.md: frame H against H - 0.1, pixels more than 12 levels apart).
   ATREST.time(u, holds) warps a scene's time so that it reaches each hold's own time S seconds early and stays there until
   the hold:
     - at every hold it reads exactly the hold's time, so hold frames, a scene's exports (pingT = P(L)) and seams are unchanged;
     - between holds it runs a little faster (S over the gap: 1.4 to 2.9 % in this film);
     - for the last S seconds before each hold nothing moves at all, and a restClock taken of it stops smoothly (its speed is
       already zero at the hold).
   ATREST.scene(S) applies it to a whole scene whose clocks are not ours (a library module), keeping its id, length and
   holds. Used by: 99_main (LIB.welcome), 60_act2 (makeAct's draw), and the dot's pulse clock P in 70_triage, 80_isolate
   and 90_revoke.
   ATREST.stretch(S, t, d) holds a scene's own frame at its time t for d seconds, so the hold after t comes d seconds later
   with the same frame: valid only where nothing in the scene moves at t. Used by 99_main: LIB.number's first label lands
   1.3 s before its hold; held still for 1.7 s longer, it has 3 s (every frame is the module's own). */
const ATREST = (() => {
  const S = 0.15;
  // [previous hold a, hold H]: a .. H - s maps linearly onto a .. H; H - s .. H is H; after the last hold, time runs on as is
  const time = (u, holds, s = S) => {
    let a = 0;
    for (const H of holds) { if (u <= H - s) return a + (u - a) * (H - a) / (H - s - a); if (u <= H) return H; a = H; }
    return u;
  };
  const scene = (sc, s = S) => Object.assign({}, sc, { draw: (u, prev) => sc.draw(time(u, sc.marks, s), prev) });
  const stretch = (sc, t, d) => Object.assign({}, sc, { L: sc.L + d, marks: sc.marks.map(m => (m > t ? m + d : m)),
    draw: (u, prev) => sc.draw(u <= t ? u : u <= t + d ? t : u - d, prev) });
  return { S, time, scene, stretch };
})();
