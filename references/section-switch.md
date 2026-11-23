# The section switch: "the gallery"

The standard, repeatable transition between a film's big parts (problem → solution → proof …). Built once
(`engine/04_gallery.js`), reused for every part change. About 5.4 s, one hold.

## The idea

The film's parts are screens on a curved wall in a dark hall, left to right in story order, standing on a turntable of
dotted rings. The audience has been watching part 1 full-frame; the switch reveals it was a screen all along.

| Beat | Time (s) | What happens | Why (rule) |
|---|---|---|---|
| Wind-up | 0–0.4 | A tiny push in (2 % of the pull distance) | A wind-up before the move |
| Pull back | 0–2.6 | The camera draws back out of the frame. The frame's edges become a lit rim; the hall opens round it | Pull-back = context: where are we in the story (calm mood) |
| Turn | 2.25–3.7 | A wind-up against the turn (6 %), then the gallery swings fast to the next screen; the camera breathes out mid-turn (+3 units) so the hall reads; rims leave faint motion trails | Fast = feeling (moving on); fast against the calm pull |
| Lead object | 2.4–3.55 | The part's protagonist (the alert) flies off the old screen, across the gap in front of the wall, onto the new screen, with a comet trail. It leads the camera | One protagonist, carried across the cut; the eye is already where the next part starts |
| Arrive | 3.05–3.85 | The old screen dims (55 %) and takes its nameplate ("Part 1 · The problem") on its own plane; the new one powers on with a teal edge sweeping left to right; its title rises ("Part 2" / the part name); the carried tag decodes beneath | A colour gains its meaning here (teal = the platform/AI) |
| Hold | 5.4 | Still: idle motion has eased to rest | Every fact lands in a hold |
| Enter | next scene, 0–1.6 | The next part's first scene pushes into the new screen until it fills the frame (distance `ACT.FILL`), the title exits upward, and the world comes up inside the screen | The exit is faster than the entrance |

Screens for parts not yet named stay dark and unlabelled: the hall reads as "more to come".

## Geometry

- `ACT = {R: 20, W: 16, H: 9, Y: -5.1, DPHI: 50°, F: 1150}`: screens 16 × 9 units on an arc of radius 20, centres at
  height 5.1, 50° apart. `actPhi(k) = (k − 0.5) · DPHI`.
- `ACT.FILL = F · W / 1600 = 11.5`: the distance at which a screen exactly fills a 1600 px frame at focal length 1150.
  Push the camera to this distance, square on, and the screen *is* the frame: that is what makes the hand-over
  pixel-identical.
- `actPt(k, lx, ly, n)`: a point on screen k in its own 1600 × 900 frame, lifted `n` units off the glass towards the
  viewer. `actFace(cm, k, fn)` draws `fn` (which draws in frame pixels) onto the screen with an affine transform about
  the centre, clipped to the glass; it is exact when the screen is square on, which is the only time it is full frame.
- `hallK(phi, d, p)`: an orbit key looking at the arc at angle `phi`, from distance `d`, pitch `p`.

## Reusing it

```js
// in 99_main.js, after the last scene of part k
ACT_NAMES.push('The problem', 'The modern SOC');          // once: the parts' names, in order
const S_ACT2 = makeAct(1, {                                 // the switch into part 2 (0-based index)
  face: u => /* the last frame of part 1 without the protagonist, in frame pixels */,
  carry: (x, y, r, a, T) => attackDot(x, y, r, a, T + LAST_SCENE.pingT, 1.2),  // the protagonist, same pulse phase
  tag: 'Alert · EDR · 09:14:08',                           // its label, decoded onto the new screen
});
// the next scene enters by pushing into screen 1 (see the template in engine/04_gallery.js: enterPart)
```

Rules for a clean switch:
- **`face(u)` must reproduce the previous scene's final frame exactly** (minus the carried object, which the switch draws
  itself). Easiest: call the previous scene's `draw(L)` or a helper it exports. Check the seam with `popcheck` (0 px).
- **The carried object must keep its phase**: pass the same clock (`T + pingT`) and period so its pulse doesn't jump.
- **The next scene's first frame** must be the switch's hold frame: draw the hall from `S_ACT.hold()` at `u = 0` and push
  to `ACT.FILL`, `p = 0` over the entry; draw the new world inside the screen with `actFace`, fading in.
- The switch is its own deck item with one beat ("Part 2"), so the presenter can pause on the part title.
- Keep the switch identical every time. Only the names, the carried object and the tag change. Its consistency is
  what makes it a standard.

## Variations that keep the grammar

- A part that ends on black: `face` draws nothing; the carried object is the only light that crosses.
- Going back to an earlier part (a recap): turn right to left; the direction reversal means going back.
- An index for Q&A: pull further back (d ≈ 40) to show every screen with its nameplate; the presenter can jump to any.
