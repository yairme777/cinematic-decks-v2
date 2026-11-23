# Camera and 3D cookbook

Everything is drawn with Canvas 2D and a small pinhole projection (`cam3`). That is enough for premium 3D motion if the
geometry is honest. These recipes are the ones that held up under review; the pitfalls are the ones that were shipped
once and caught.

## Conventions

- World: x right, **y down** (the floor is y = 0; a point 2 units above the floor has y = −2), z forward. Units ≈ metres.
- An orbit key `{t, d, p, y, f}`: look at target `t` from distance `d`, pitch `p` (radians, positive looks down), yaw `y`
  (positive turns right), focal length `f` px (1050–1250 for a 1600 px frame; keep one `f` per scene).
- The target projects to the frame centre (800, 450). To put a subject elsewhere on screen, move the target, not `cx`.
- `P()` returns `null` behind the lens and depth `Z` third; reject points with `Z < ~0.4` (`ok3`) before drawing, or
  near-lens points explode across the frame.

## Designing camera keys

1. Write the shot list first: for each beat, the subject, the move, and its reason (push = look closer, pull = context,
   crane up = structure, whip = fragmentation, chase = urgency).
2. Give each key a name (`macro`, `wide`, `lens`, `resp`, `fin`) and schedule them with `camPath`.
3. **Probe before rendering.** A small Node script that loads the film module, exposes the scene's `probeK(key, points)`
   (project anchor points through a key) and prints screen positions makes framing a numeric job: are the labels inside
   the safe area, off the caption plate, clear of the title? Solve awkward keys (an over-the-shoulder shot that must frame
   both a person and a distant chain) analytically from the anchors, then confirm with one still.
4. Every move ends a little before the hold (≈ 0.15 s) so the hold frame is at rest; a drift into a hold uses `eo2`.
5. Mix keys with `eio3` for calm moves, `eio2` for gentler drifts, `wind()` before snaps. Don't mix more than one key
   change at a time with another big change on screen (stage the change).

## Framing rules

- **Safe area**: keep labels and faces inside x 96–1500, y 90–790. The deck draws a caption plate at the bottom left
  (about x < 560, y > 820), a chapter strip at the top left and a rail on the right; `CHROME` in `02_rig.js` holds the
  values the callouts avoid.
- **Headline space**: the title block sits top-left (x 96, y 86–200). Scenes whose content rises into it (columns, a
  crowded top) must move the camera target or the title (`title(..., { y: 750 })` for a bottom title), not shrink text.
- **Fill the frame at openings and holds.** Empty real estate reads as weak.
- **Edge fade**: anything anchored to a moving object fades out as it nears a frame edge (callouts: 50–110 px), instead
  of being cut by the frame.

## Honest 3D

- **Rectangles in 3D**: project the four corners and fill the polygon. Never fake a tilted panel with a 2D skew.
- **Rounded panels**: project a rounded-rectangle outline sampled as a polygon (≈ 6 segments per corner).
- **Text on a 3D plane**: `planeXf` builds an affine from the projected origin and unit steps. It is exact at the
  origin and approximate away from it, so anchor each label at its own start and keep labels short. Use `planeLabel`,
  which fades the label when it becomes too small, too big (> 70 px per unit) or edge-on (obliqueness < 0.3); without
  the guard a plane close to the lens sheared a label into a giant white wedge across the frame.
- **Labels belong on the object's plane**: a device's name lies on its top face; floor labels lie on the floor
  (`onFloor`). A horizontal label next to a tilted device was called out.
- **Cylinders**: the silhouette is the convex hull of the two projected rims (`hull`); shade across the axis (dark
  edges, a lit band, a specular line); draw the back rim arc first and the front rim arc last; draw the top face only if
  the camera is above it. Earlier columns that drew faces the camera couldn't see looked "broken, garbage".
- **Level cameras for upright objects**: pitching the camera tilts verticals; keep pitch 0 and shift the principal point
  (`cam3(..., cx, cy)` with `cy` 470–615) to place the horizon.
- **Depth order**: sort objects by projected depth and draw far to near (painter's algorithm). Sort groups, not
  particles.
- **Fog by depth** (`fogAt(near, far)`) and a horizon haze band; a hard far edge of a field looks cheap.
- **Floor grids** at 2-unit spacing, faint (`#2E4A66` at ~0.45), give every shot depth for free.

## Moves that worked

| Move | Recipe |
|---|---|
| **Macro → reveal** | Start at d ≈ 1–2 on the protagonist; wind-up push of 2–10 %; pull back over 3–4 s (`eio3`) and crane up (raise pitch) to a wide key |
| **Portal push** | Push into a window, a gap or a screen until it fills the frame, then hand over on a fully covered frame (card colour, black, or the screen's own content). For a screen of width W at focal f, it fills a 1600 px frame at `d = f · W / 1600` |
| **Whip pans** | A schedule of dwell → whip → dwell; each whip faster and wider than the last (a pendulum order across the wall); 0.3–0.6 s each; slight roll; motion blur by averaging 4 sub-frame cameras 1/30 s apart (`motionBlur`). The deck harness's own whip smear is driven by the harness camera, so expose your real camera to it only inside the whip windows |
| **Chase** | A key derived from the mover: target slightly ahead on its path, yaw along its tangent, d ≈ 4, low pitch; ease into the chase with `eio2` after a wind-up dip |
| **Crane** | Raise the target and the pitch together; good for "from the lane up to the AI" and "from the hit component up to its cone" |
| **Orbit** | Animate yaw slowly around a fixed target; once per film |
| **Stepped zoom** | Pull back in steps, one per round of growth (a call tree that keeps growing) |
| **Over the shoulder** | A person in the foreground lower third, what they act on in the background upper half; the slowest move of the part |
| **Exit drift** | After the last hold, `d *= 1 + 0.18 · ei2(...)` over 0.6 s while the next scene fades in (only at chapter breaks) |

## Light in 3D

- Light pools under lit objects (radial ellipses on the floor), soft reflections of screens (a gradient wash that fades
  to nothing by ~55 % of the mirrored height), glows behind people and lenses, a teal top haze.
- A light source in the scene should light what faces it: the analyst's rim takes the colour of what is on screen.

## Performance

- Budget: < 20 ms per frame in headless Chromium for normal scenes (the renderers print ms/frame).
- Large translucent polygons with gradient fills are very slow in software rendering: use flat fills for big panes.
- Expensive static layers (a settled board, a blurred copy for rack focus) are drawn once into an offscreen canvas and
  reused.
- Hundreds of particles are fine; thousands of gradient dots are not. Glows on every particle are not: glow one in five.
- `layer(fn, filter)` (CSS filter blur) is expensive; use it for a short focus pull, not for a whole scene.
