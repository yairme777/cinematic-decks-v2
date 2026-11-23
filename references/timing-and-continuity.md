# Timing, holds and continuity

## The film and the deck

- A film is one continuous timeline of scenes `{id, L, marks, draw(u, prev)}` played back to back (`makeFilm`).
- The deck shows one item per scene; an item is a window on the film from the scene's start to its last mark. A mark is
  a hold: autoplay pauses there, the presenter's arrow advances to the next one, and the speaker notes have one paragraph
  per mark.
- **A scene's last mark is its length `L`**, so the next item starts on exactly that frame. The deck's seam between
  items is a crossfade that is invisible because the frames are identical. The builder asserts it.
- Typical lengths: a chapter hub 4.6 s; the part switch 5.4 s; a problem scene 9–14 s; a hero scene with a continuous
  camera 18–22 s. Longer shots can be split into several deck items at their holds (`splitScene`) without changing a
  frame, so the presenter gets one caption per idea.

## Hand-overs (seams)

The first frame of a scene must equal the last frame of the previous one, to the pixel. Ways to achieve it:

| Hand-over | How |
|---|---|
| Continuation | The next scene calls the previous scene's exported `world(...)`/`frame(...)` for its first moments and transforms it (tilt down into a tray, push into a dot) |
| `prev()` | `draw(u, prev)` gets a callback that draws the previous scene's last frame; fade it out under the new scene (chapter breaks only) |
| Portal | Push into a window/gap/screen until it fills the frame; switch worlds on the fully covered frame |
| Carried object | One object (the alert) crosses the cut; both sides draw it at the same place, radius and pulse phase. Export the phase (`pingT: flow(L)`) and add it to the next scene's clock |
| Title continuity | If a headline is on screen at the hold, the next scene's first frame draws it too (t0 in the past) and exits it (`t1`); a headline that vanished at the cut was a bug |
| The part switch | `face(u)` reproduces the last frame exactly; `enterPart()` starts from the switch's hold key |

Check every seam with the pop check: the frame just before the cut against the frame at it must differ by 0 pixels.

## Holds

- **At rest**: nothing moves at a hold, except deliberate idle motion that has eased to a stop (`restClock`). The pop
  check compares the frame 1/15 s before each hold with the hold; small numbers (sub-pixel drift of thousands of
  particles) are acceptable, but look at the pair before accepting anything over a few thousand pixels.
- **Complete**: every text that belongs to the hold has finished rising before the hold (a title half-typed at its hold
  was shipped once). Place the hold after `t0 + 0.1 + 0.12·(lines−1) + 0.7 + stagger·words`, plus reading time.
- **Readable**: ≥ 3 s of reading before the hold for each headline; callouts settle ≥ 1 s before.
- **The camera has arrived**: camera moves end ≈ 0.15 s before the hold; drifts into a hold ease out.
- **Event times in flow time**: when events follow a rest-clocked flow (a packet reaches a gate), compute their scene
  time with `restInv` so they stay in sync when holds move.
- **Retime the hold, not the reader**: if a label is still moving at a hold, move the label earlier or the hold later.

## Clocks

- Raw scene time `u` drives the story (what happens when).
- `flow = u => restClock(u, HOLDS, w)` drives idle motion (spins, twinkles, pulses, breathing, particles) and eases to
  rest at each hold. Use `w` 0.7–1.2 s.
- `settle(u, L, w)` slows the *whole* world's clock into a final hold (for scenes where everything is in motion, e.g. a
  swarm of agents).
- Text uses `u` (titles must arrive on cue), never the rest clock.

## Tempo

- Every scene has a slow part, a fast part and a still part. Time the fast part short (0.3–1.2 s per event) and the slow
  part long (2.5–4.5 s camera moves).
- Accelerating sequences: shrink each interval (dwell 2.0 → 0.4 s; whips 0.6 → 0.3 s).
- Measure, don't guess: a tempo chart of motion energy from frame differences (render a sequence, mean absolute
  difference per frame) shows peaks and silences. A "one speed" complaint shows as a flat chart; a crescendo must rise.
- Exits are about two-thirds of entrances (text: 0.38 s against 0.7 s).

## Order of work on timing

1. Write the beats with times in the scene's header comment.
2. Put the constants at the top (`const SCAN = 3.45, LOCK = 4.35, ...`), derived from each other where they depend
   (`const GO2 = H2 + 0.3, UNF = GO2 + 1.5`), so one change moves everything downstream.
3. Render stills at every beat boundary and at each hold (`scripts/quick.sh`), then the pop and text checks.
4. Only then tune feel (eases, wind-ups, durations).
