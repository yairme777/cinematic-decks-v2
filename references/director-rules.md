# Director's rules: the motion grammar

These rules came out of a research pass on what animation, film-editing and perception experts agree on, and they were
then tested against a demanding executive-audience reviewer over many rounds. Every rule here was either asked for
explicitly or was the fix for something the reviewer rejected. Apply all of them to every scene; the reviewer notices
when one is skipped ("you did not apply the tips we researched").

## 1. Why a deck film feels like slides (the failure to avoid)

A version was rejected as "like slides… I could have done this with Google Slides" when it had any of these:

| Slide smell | What it looks like | The fix |
|---|---|---|
| The camera never moves | Each scene builds in place, holds, and is replaced | One camera in one world; every scene has at least one motivated move (push, pull, crane, orbit, chase) |
| Uniform entrances | Every element springs or fades in the same way | Entrances depend on meaning: direction, speed and source differ per element type |
| No shared world | Scenes are separate canvases joined by fades | Scenes hand over frame-exactly: the next scene starts on the last frame of the previous one |
| Diagram layout | Boxes in rows and columns, steps on a staircase, a funnel drawn flat | A spatial metaphor in 3D: things exist at depths, the camera travels between them |
| One speed | Everything moves at the same pace | Fast against slow inside every scene; stillness at holds |
| Things appear | Elements fade in where they will sit | Everything comes from somewhere already on screen, or enters from an edge that means something |
| Text-heavy | Sentences on screen that the presenter also says | One headline of seven words or fewer, plus labels attached to objects; the rest goes to speaker notes |

A concept that is a picture of the source slide (its boxes, its staircase, its funnel) is the wrong concept even if it
is well animated. Use the content, not the diagram.

## 2. The research, and what each finding means in practice

| Principle | Source | Rule in this skill |
|---|---|---|
| Don't repeat the narration on screen; put labels next to what they label | Mayer, multimedia learning (redundancy, spatial contiguity) | One headline (≤ 7 words) per scene; labels are callouts attached to their object; second sentences go to the speaker notes |
| Animate processes, slowly enough to follow; people read continuous change as discrete steps | Tversky, Morrison and Bétrancourt, *Animation: can it facilitate?* | Fast motion carries feeling only. Every fact lands in a still hold. Static facts (contracts, audits) get less motion, not more |
| Stage complex changes: one change at a time, on a stable scale | Heer and Robertson, *Animated Transitions in Statistical Data Graphics* | One change per stage. Don't re-scale the frame while something else changes |
| People track about four moving things, fewer when they move fast | Pylyshyn; Alvarez and Franconeri (multiple object tracking) | One or two movers at a time; crowds are texture (dimmer, smaller, slower, uniform) |
| Reading time: about 3 s minimum per short line, at most ~3 words per second | Kinetic typography teaching rules of thumb | Every headline holds ≥ 3 s fully still before anything competes with it |
| Fast only feels fast next to slow; uniform timing is the commonest amateur mistake | Animation timing guides | Every scene has a slow–fast–still contrast inside it, not only between scenes |
| Calm by default, expressive for the big moment; avoid bounce; exits faster than entrances | IBM Carbon motion, UX motion guidelines | Most motion is calm; big motion is reserved for the scene's hero moment; exits take about two-thirds of the entrance time |
| Typed transitions: an element becomes the next screen, a shared axis, or a fade-through between unrelated things | Material Design motion system | Hand-overs are match cuts or portals; a plain fade only at a chapter or part break |
| Emotion first, then story, rhythm, and where the eye is | Walter Murch, *Rule of Six* | At every cut the next point of interest starts where the eye already is |
| Every camera move needs a reason | Cinematography practice; Schrader on deliberate movement | Each move follows an action or reveals something. None is there to look clever |
| Screen direction carries meaning | Film grammar | Time and the protagonist move left to right; burdens and costs fall from above; only resolution rises; a deliberate reversal (right to left) means going back in time |
| Contrast holds attention; people remember the peak and the end | Duarte, *Resonate*; Kahneman's peak–end rule | Plan one emotional peak per part and an ending that calls back to the opening image |
| The glance test: a frame should read in about 3 s | Duarte, *slide:ology* | Every hold frame reads in 3 s: one image, one headline |
| Premium films feel like one seamless ride built from minimal, iconic shapes | Apple keynote film craft; award-winning product films | Frame-exact hand-overs, sparse frames, one protagonist carried through |
| About 8% of men have a red–green colour-vision deficiency | Prevalence studies | Colour never carries meaning alone: every colour role also has a shape, a motion or a word |

Sources: Mayer's principles (Dartmouth summary), Tversky et al. (Stanford CS448B reading), Heer & Robertson (UW IDL),
multiple object tracking (Pylyshyn; Alvarez & Franconeri), IBM Carbon motion, Material Design motion system, Murch's
Rule of Six (No Film School), motivated camera movement (No Film School), Schrader on camera movement (Film Comment),
screen direction, Duarte on contrast, slide:ology, the peak–end rule (Laws of UX), Apple keynote film editing
(9to5Mac), Segel & Heer *Narrative Visualization*, UX in Motion (Willenskomer). Re-verify online before quoting any of
them to a user; don't invent new citations.

## 3. The camera

**Two moods, never mixed without a reason.**
- **Calm:** slow push or pull, 2.5–4.5 s, `eio3` or `eio2`, for facts and context.
- **Agitated:** whip pans (0.3–0.6 s, motion-blurred, slight roll), chases, fast orbits, only when the story is about
  urgency or fragmentation (an analyst switching between consoles, an attack in flight).

**What each move means.** Pick the move from this table, and write the reason next to it in the scene comment.

| Move | Meaning | Used for |
|---|---|---|
| Push in | "Look closer" | Locking onto the protagonist, the root cause, a flaw |
| Pull back | "Here is the context you were missing" | Every reveal: one console is one of nine, the core hangs over a field of code, the frame was a screen in a gallery |
| Crane up | Structure, overview, rising above detail | From a lane of data up to the AI lens; from a hit component up to its dependency cone |
| Crane / tilt down | Entering a world of detail, weight | Onto a map, a desk, a tray of fragments |
| Orbit | Examining a 3D structure | Exploded layers; use once per film |
| Whip pan | Context switching, fragmentation | The analyst's console-hopping; never as decoration |
| Chase (camera behind the mover) | Urgency, following the action | An attack punching through defences |
| Lock-off (static) | Clinical, mechanical, "just look" | A machine that stalls; a departure board |
| Long sideways dolly | Duration; the length of the move is the message | An onboarding timeline that keeps going |
| Following crane (the camera rides with the protagonist, its key computed from the protagonist's position) | Scale discovered on the way; "more than you expected" when it accelerates | An event rising past floor after floor of engines (the tower) |
| Slowest move of the scene | Resolution, the payoff | The last pull-back that shows everything at once |

**Wind-up before every snap.** A small move against the direction of travel before every fast move or impact
(`wind(u, k)` with k 0.02–0.12; a scale dip before a burst; a flicker before a cone lights up; a push-in before a pull
back). Without it, the big moment is missed.

**The camera exits faster than it enters**, and a part's last frame may drift back a little (an exit pull-back of
10–20 % of the distance over 0.6 s) so a hard stop doesn't read as a freeze.

**Lens.** One focal length per scene (around 1050–1250 px for a 1600 × 900 frame). Keep verticals vertical with a lens
shift (move the principal point `cy`) instead of pitching a level camera.

## 4. Tempo and holds

- **Every scene has fast, slow and still.** Measure it: a tempo chart from frame differences should show peaks and
  silences, not a flat line. A crescendo must actually accelerate (measure it; one "crescendo" turned out to be slowing).
- **Holds are where facts land.** A hold (a deck "mark") is ≥ 3 s of reading time, fully at rest. Idle motion (spins,
  drifts, particles, breathing) runs on a rest clock that eases to a stop at each hold and picks up after it.
- **Never pause on a half-finished thing.** A title still rising, a camera still drifting, a label half-typed at a hold
  is a bug. Retime the hold, not the reader.
- **Accelerating series tell "more and more"** (whips that get faster and wider; renewals that get denser).
  **Decelerating series tell weight or fog** (walking back into the past).
- **Stillness is the loudest moment.** After a long moving stretch, one held frame on black (the question, the verdict)
  lands harder than any effect.

## 5. Text in motion

- **Words rise out of an invisible slot**, one after another (mask reveal, exponential ease-out, ~0.7 s per word with a
  ~0.055 s stagger), and **leave by carrying on upward**, faster (~0.38 s). Text never bounces, never scales up, never
  types on in a headline. Springs are for physical objects only; that line separates premium from playful.
- **One headline per scene**, top-left by default, ≤ 7 words, sentence case, display face at a regular weight (500). A
  short kicker above it names the angle (e.g. "07 · Different retention per tool").
- **Labels belong to objects**: a callout with an anchor ping, a leader line, an accent bar and a soft scrim, rising word
  by word. Labels lying on a surface in 3D (a device's top face, a floor, a tilted plane) are drawn on that plane.
- **Numbers roll like an odometer** in fixed digit cells, and land on a beat. One hero number on screen at a time.
- **Telemetry decodes**: identifiers arrive scrambled and lock left to right. That is the console's language; keep it out
  of headlines.

## 6. Composition

- **One protagonist** per part, carried through every scene (one alert, one dot). It is the brightest, it moves, it
  glows and pulses. Everything else is texture until it matters.
- **Depth layers**: at least three planes (far grid or field, objects, type) moving at different speeds; fog by depth.
- **Fill the frame.** An opening of one dot and a line of small text on an empty frame was rejected as weak ("a lot of
  real estate not used"). Openings need scale and density, then narrow to the protagonist.
- **Respect the deck chrome**: nothing important under the caption plate (bottom-left), the chapter strip (top-left) or
  the right rail. The checks know these rectangles.
- **Faces matter**: a person seen from behind is lit by what they are looking at (rim light), and has a little life
  (breathing on the rest clock, a head that follows the action, a lean when they decide).

## 7. Colour as meaning

- Each accent has one meaning for the whole film (see `visual-language.md`), and every meaning also has a shape or a
  motion: the attack glows and pulses; a break is a gap, a dash or a cross; manual work has a person or a cursor; what
  works has a check.
- A colour can gain a meaning at a part break (teal was only light in the problem part; it became "the platform/AI" in
  the solution part, introduced by the section switch powering a screen on in teal).

## 8. Structure of a film

- **Content first.** List all the angles (problems, capabilities), agree the list, then design one device per angle.
  Never reuse a device inside a film; each scene gets its own metaphor, camera and tempo.
- **Chapters with moods** (urgent and human; slow and contemplative; mechanical; heavy and organisational), introduced by
  a recurring chapter device (a ring that spins to the chapter) so the audience knows where they are.
- **Part switches** (problem → solution) use one standard, repeatable transition (`section-switch.md`).
- **Problem and solution never mix.** In the problem part there is no comparison and no product; the solution appears
  only after the part switch.
- **The peak** sits about two-thirds through a part; **the end** calls back to the opening image ("tomorrow at 09:14 it
  starts again").
- **Typed hand-overs**: an element becomes the next scene (a fragment becomes a board row, a failed action becomes the
  agent's question); a push through a portal (a window, a gap, a screen) until it fills the frame; a fade only at a
  chapter break.

## 9. Questions to ask of every scene before building it

1. What is the one sentence this scene proves? Does the motion prove it, or decorate it?
2. What is the metaphor, and is it mine or a redraw of the source slide?
3. Why this angle and this view? Why this camera move, and what reveals or follows it?
4. What is the protagonist, and where is the eye at the first and last frame (does it match the neighbours)?
5. Where is the fast part, the slow part, and the still part? Where are the wind-ups?
6. What is on screen at each hold, and can it be read in 3 s? Is anything still moving there?
7. Which edge does each thing enter from, and does that direction mean something?
8. What carries each colour's meaning besides the colour?
9. What would a senior motion designer at a large company cut from this frame?
10. What would the reviewer's first complaint be? (Dim? grey text? small labels? boxy? one speed? slide-like?)
