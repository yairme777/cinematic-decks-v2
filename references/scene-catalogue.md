# Scene design catalogue: the cinematic animated deck

Every scene in this catalogue is now a ready-made library module (`LIB.<id>`, see `library.md`; the hubs became
the chapter ring inside `LIB.open`). Use the module when one fits; read here for how a device works.

This is the design reference for the cinematic deck engine. It catalogues every scene of the v4 film, a problem
statement for a customer's security operations centre (SOC) followed by a "modern SOC" answer. For each scene it records
the visual device and what it proves, the camera grammar, the tempo, how it hands off to its neighbours, the helpers
worth reusing, and the pitfalls the code guards against. The final section, **Cross-cutting patterns**, pulls out the
engineering patterns shared by all the scenes, with code sketches.

Anonymisation and numbers:

- The customer is never named. Their estate is written as "the customer" or "the client's estate".
- Third-party security products in the scenes are replaced with categories ("the SIEM", "an EDR", "a SOAR"). The
  film's colours come from the engine's default theme, called "the default palette" below.
- Every count, score, date and duration below is illustrative and shown only as an example of technique.

Source layout: the film's scene sources (`src/05_ring.js` … `src/61_soc.js`, one file per device, and `src/99_main.js`,
the film driver) belong to a customer project and are **not in this repository**: this catalogue is how to rebuild
their ideas. The engine they ran on is the skill's `engine/`: `00_core.js` and `01_design.js` as named here; the
helpers the scenes defined locally (orbit keys, `restClock`, `callout`, `planeLabel`, `path3`) are gathered in
`02_rig.js`; the film driver is `03_film.js` (`makeFilm`, `splitScene`); the part switch `60_act.js` is
`04_gallery.js`. Stage is **1600 × 900 stage px**; every painter draws in stage px.


## Device index (check it before choosing a device: one device per scene, never repeated in a film)

| Device | Scene | Message | Camera | Signature move |
|---|---|---|---|---|
| The machine-speed run | `threat` §1 | flaws become attacks at machine speed | a one-take chase on orbit keys | one AI agent runs from discovery to execution without a pause |
| The silo map | `estate` §2 | N tools means N silos | locked off on a 2D map | the architecture assembles piece by piece; the links between stores break |
| The command centre → chapter ring | `open` §3 | one alert among thousands | a slow drift, then a dive at the alert | tools on tilted orbits; one alert stops, turns orange, and the ring gathers round it |
| The chapter ring | hubs §4 | signposting between chapters | lock-off | the ring spins the next chapter's spoke into place |
| The wraparound wall | `wall` §5 | fragments that don't connect | inside a curved wall; whip pans, then a silent pull-back | each fragment lifts into a tray of notes |
| The machine that waits | `machine` §6 | automation stops where a person must decide | a 2D dolly following each burst | three bursts and three stalls, each stall longer; two clocks |
| The split-flap board | `board` §7 | no common language | fixed, a slow push, a rack focus | rows settle on the same facts in different formats; joins end in crosses |
| The burst | `prism` §8 | one attack becomes many cases | close on the core, then a pull back | one core bursts into seven streams, each landing on its own case card |
| The containment map | `plan` §9 | partial containment | a crane down through the floor to a top-down map | fences close one by one; the identity fence stalls |
| The kaleidoscope | `mirror` §10 | one source paid for many times | a crane up from a port to a high view (log-space distance) | the pipeline clones itself round the source |
| Into the fog | `fog` §11 | retention ends before the hunt does | a 2D pan into the past | the film's only right-to-left move; tracks crumble where retention ends |
| The exploded view | `layers` §12 | each model sees only its slice | the film's only orbit | the picture comes apart into layers in depth |
| The cap | `cap` §13 | the sources the SOC needs stop at the licence cap | locked off | sources stop at a gauge; the attack walks through the unseen systems |
| The ripple | `ripple` §14 | instant failure, slow repair | a 2D camera over a circuit board | square packets turn triangular and every gate jams |
| The plugs | `plugs` §15 | integrations break on an API change | a creeping 2D push-in | on one frame every plug springs out of the socket |
| The call tree | `tree` §16 | an AI agent has to ask every tool, round after round | a 2D zoom that steps back once per round | the tree grows in waves; one small, low-confidence answer |
| The renewal calendar | `calendar` §17 | always a renewal | top-down crane out over a floor calendar | renewals light the months before them |
| The threads | `threads` §18 | one issue, five support cases | locked off | the same request lands in five chat columns at the same height |
| The long onboarding | `onboard` §19 | months to productivity, knowledge held by a few | a pan that keeps going, then a pull back | the length of the pan is the message; the senior walks out and links snap |
| The dossier | `dossier` §20 | evidence assembled by hand | top-down lock-off, a very slow push | pages arrive from every edge into an eight-slot folder |
| The ceiling | `results` §21 | metrics rise, maturity hits a ceiling | level, lens shift, a slow zoom | pieces of every scene rain onto columns; the gauge strikes level 3 |
| The gallery switch | `act2` §22 | from one part to the next | out of the frame into a hall of screens | it was a screen all along; the alert leads the move across |
| One fabric | `soc` + `socResp` §23 | all data in, incidents out, AI-assisted response | orbit keys; a crane up to a lens, the slowest pull back | threads braid through a gate; fences close as the approval arrives |
| The tower | `tower` §24 | every source, one data model, dozens of engines, action | a vertical crane that follows the protagonist | floor after floor lights, faster each time |

---

## 0. How the film is put together

### 0.1 The scene contract

Every scene is an IIFE returning a plain object:

```js
const S_X = (() => {
  const L = 10.8, H1 = 6.4;                       // length and named event times, in seconds of this scene
  ...
  return { id: 'x', L, marks: [H1, L],            // marks = holds; the deck stops at each one
           draw(u, prev) { ... },                 // u: seconds into the scene; prev(): the previous scene at its L
           /* exports for neighbours */ };
})();
```

- `draw(u, prev)` is a **pure painter of time**: every pixel derives from `u`, so the film can be seeked to any frame.
  There is no `Math.random`: pseudo-randomness comes from `hs(i, j)` (a sine hash), and all schedules are precomputed
  at module load.
- `marks` are the holds. The deck (a presenter-paced beat engine) plays to a mark and **stops there** until the
  presenter advances, so the frame at each mark must look intentionally at rest.
- The last mark is always `L`. **A scene's frame at `L` is identical to the next scene's frame at `0`**, which makes
  the cut between deck items invisible. QA measured a pixel diff of 0 to ~500 px at these seams.

### 0.2 The film driver (`99_main.js`)

```js
function drawFilm(T) {
  c = R.ctx; GA = 1; setHud(); backdrop();                         // navy floor, lift, top haze
  const k = sceneAt(T), u = T - T0[k];
  const prev = k > 0 ? () => SCENES[k - 1].draw(SCENES[k - 1].L, () => {}) : () => {};
  SCENES[k].draw(Math.min(u, SCENES[k].L + 30), prev);             // scenes may be drawn past L (hand-offs need it)
  setHud(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.letterSpacing = '0px'; c.setLineDash([]); GA = 1;              // reset everything a scene might leak
}
```

- `prev` always redraws the previous scene **at its last frame**. A scene that needs the previous one to keep
  moving (camera drifting on, title leaving) calls that scene's `draw(L + u)` directly.
- `harnessCam()` returns a still camera, because every camera move is drawn by the film itself (several are 3D).
- `splitScene(S, cuts, ids)` cuts one long continuous shot into several deck items at its holds without changing a
  frame. The SOC scene uses it to become `soc` + `socResp`.

### 0.3 Film order and timeline (absolute seconds)

| # | id | file | device | start | L | holds (scene-relative) |
|---|----|------|--------|------:|---:|------------------------|
| 1 | threat | 07_threat | the machine-speed run (one-take chase) | 0.00 | 22.10 | 8.7 · 15.1 · 22.1 |
| 2 | estate | 08_estate | the silo map | 22.10 | 11.80 | 11.8 |
| 3 | open | 10_open | the command centre → the chapter ring | 33.90 | 13.60 | 10.4 · 13.6 |
| 4 | wall | 11_wall | the wraparound wall | 47.50 | 20.78 | 20.78 |
| 5 | machine | 12_machine | the machine that waits | 68.28 | 14.20 | 14.2 |
| 6 | board | 13_board | the split-flap board | 82.48 | 10.80 | 10.8 |
| 7 | prism | 14_prism | the burst | 93.28 | 8.80 | 8.8 |
| 8 | plan | 15_blueprint | the containment map | 102.08 | 12.80 | 6.4 · 12.8 |
| 9 | hubB | 05_ring | the chapter ring (hub) | 114.88 | 4.60 | 4.6 |
| 10 | mirror | 21_mirror | the kaleidoscope | 119.48 | 10.60 | 10.6 |
| 11 | fog | 22_fog | into the fog | 130.08 | 11.80 | 11.8 |
| 12 | layers | 23_layers | the exploded view | 141.88 | 12.20 | 12.2 |
| 13 | cap | 24_capped | the cap | 154.08 | 11.60 | 11.6 |
| 14 | hubC | 05_ring | the chapter ring (hub) | 165.68 | 4.60 | 4.6 |
| 15 | ripple | 31_ripple | the ripple | 170.28 | 14.40 | 14.4 |
| 16 | plugs | 32_plugs | the plugs | 184.68 | 9.80 | 9.8 |
| 17 | tree | 33_tree | the call tree | 194.48 | 12.60 | 12.6 |
| 18 | hubD | 05_ring | the chapter ring (hub) | 207.08 | 4.60 | 4.6 |
| 19 | calendar | 41_calendar | the renewal calendar | 211.68 | 13.20 | 13.2 |
| 20 | threads | 42_threads | the threads | 224.88 | 11.20 | 11.2 |
| 21 | onboard | 43_onboard | the long onboarding | 236.08 | 13.60 | 13.6 |
| 22 | dossier | 44_dossier | the dossier | 249.68 | 9.80 | 9.8 |
| 23 | results | 50_results | the ceiling | 259.48 | 18.70 | 10.75 · 13.6 · 18.7 |
| 24 | act2 | 60_act | the gallery switch | 278.18 | 5.40 | 5.4 |
| 25 | soc | 61_soc (split) | one fabric (part 1 of the shot) | 283.58 | 17.347 | 8.0 · 17.347 |
| 26 | socResp | 61_soc (split) | one fabric (part 2 of the shot) | 300.927 | 12.80 | 12.8 |

Total ≈ 5 min 14 s. Average scene ≈ 12 s and one hold; the long one-take scenes (threat, soc) carry three holds.

### 0.4 The director's rules (from the header of `00_core.js`)

These rules shape every scene below:

1. The presenter talks, so the screen carries **one headline per scene (7 words or fewer)** plus labels on objects.
2. **Fast motion carries feeling, never facts.** Every fact lands in a hold of 3 s or more.
3. **One or two things move at a time**; crowds are texture.
4. **Colour never carries meaning alone.** The attack is bright orange *and* glows *and* pulses (`attackDot`). A
   break is the break colour *and* always a gap, a dash or a cross (`cross`, `dashed`).
5. **A wind-up before every snap**; **exits run faster than entrances**; **every camera move has a reason**.
6. Time and the attack move **left to right**; burdens **fall from above**; the one backwards trip (retention) runs
   **right to left**.
7. **Every scene starts on the frame the previous one ended on.**

Colour roles (the `COL` keys keep their role names, with values from the default palette):

- `orange`: the attack.
- `red`: a break (an amber value).
- `amber`: people doing it by hand (a blue value).
- `green`: what works (mint).
- `teal`: automation. In part 1 teal is only ever ambient light; in part 2 it means automation and the AI.

Text is never darker than `COL.grey`.

### 0.5 Helper glossary (engine, for reading the sections below)

- **Time and easing:**
  - Basics: `pr(T,a,b)` (0..1 progress), `lp`, `cl`.
  - Eases: `eo2/eo3` (out), `ei2/ei3` (in), `eio2/eio3` (in-out), `xo/xi/xio` (expo).
  - `wind(u,k)` is a wind-up: a small move against the direction of travel, then `eio3`.
  - `sp(t,f,z)` is a closed-form spring (frequency, damping).
  - `restClock(u, holds, w)` is an idle clock that eases to a stop at each hold (defined in `60_act.js`, global).
- **Alpha:**
  - `GA` is the layer alpha. `ga(a)` sets `globalAlpha = a*GA`.
  - `withAlpha(a, fn)` multiplies GA and skips `fn` below 0.003.
  - `xf({s,ox,oy,dx,dy,r,a}, fn)` draws in a transformed frame (translate first, then scale/rotate about `ox,oy`).
- **Type:**
  - `line` draws one line. `mtext` is word-by-word rise-in/rise-out text (0.7 s in, 0.38 s out).
  - `title(kick, head, T, t0, t1, {x,y,align})` draws the scene title block: kicker 54 px above the headline,
    default at (96, 140).
  - `num` sets numbers in fixed digit cells (counting never jitters). `decode(s,T,t0,d,seed)` is scrambled text that
    locks left to right. `typeOn`, `fmtN`, `hms`.
- **Marks:** `chip` (tag on a plate), `tchip` (icon + name in a glass pill), `glass`, `glassPoly` (projected quad as
  glass), `iconTile`, `badge`, `avatar`, `analystFigure` (lit figure from behind; `turn`, `lean`, `breath`),
  `glowLine` (wide faint pass + core pass), `dot` (optional radial glow), `ringAt`, `attackDot` (orange + glow +
  expanding pulse ring), `cross`, `dashed`, `plate`.
- **3D:**
  - `cam3(pos,yaw,pitch,f,cx,cy,roll)` returns `{P}`. `P` gives `[x,y,Z]`, or `null` behind the lens.
  - `poly(pts)` returns false if any point is null. `planeXf(O,U,V)` sets an affine from three projected points.
  - `onPlane(cm, origin, ux, vy, scale, fn)` draws a label lying on a world plane.
  - `hull(P)` is a convex hull (a cylinder silhouette).
  - `layer(fn, filter, alpha)` draws into an offscreen canvas and composites it with a CSS filter.
- **Dashboard devices:** `dotRings` (polar dot grid), `particleRing` (scattered → gathered ring), `gauge` (round-capped
  arc brightening to a glowing head), `sectorGlow` (lit wedge), `ticks`, `backdrop`, `vignette`.

---

## 1. `threat`: "the machine-speed run" (07_threat.js)

**Device and message.** A one-take chase that follows a single protagonist, an AI agent. It proves that **flaws now
become attacks at machine speed**: discovery, weaponisation, evasion, spread and execution, all without a human in the
loop.

**Metaphor and why it fits.**

- The agent is an orange core in a ring of particles that beats like a clock. Time pressure is literally its pulse.
- It hangs over **a field of code that runs to the horizon** ("all the software there is"): tokens on the floor in
  editor syntax colours.
- A **scan wave** raises hundreds of flaws as red spikes topped with crosses (scale = feeling).
- A **stopwatch drawn on the floor** round one flaw runs from "Disclosed" to just short of 15 minutes (the fact).
- **Two circular shields** (endpoint, OS) are punched open as it passes, with torn break-coloured edges and cracks.
- **A cone of dependants** opens from one open-source component and every node ignites in the same instant (systemic
  spread).
- **Agents arc up and out** of the cone (exfiltration).

Every stage is a physical event on one continuous path, so the audience feels one uninterrupted run.

**Camera.**

- Orbit keys `{t: target, d: distance, p: pitch, y: yaw, f: focal}`, mixed with `mixK`. `dK(k, d)` overrides only
  the distance, for creeps.
- Keys:
  - `close {t:C0=[-9.5,-4.4,11.5], d:2.1, p:0.18, y:0.55, f:1150}`
  - `wide {t:[-7.5,-1.4,15], d:21, p:0.4, y:0.28}`
  - `flaw {t:[-5.6,-0.9,6.0], d:7.2, p:0.5, y:0.2}`
  - `lat {t:[8,-1.6,6.2], d:22, p:0.32, y:0.75}`
  - `fin {t:[5.5,-1.6,6], d:25, p:0.34, y:0.85}`
  - `chase(u) = {t: onPath(sAt(u)) + [1,0,0], d:4.0, p:0.1, y:1.47, f:1050}`: behind the head, looking along +x
    and slightly ahead of it, with a slightly wider lens for speed.

| time | move | values | motivation |
|------|------|--------|------------|
| 0–0.9 | extreme close-up, tiny drift | `close`, d 2.1→2.25 (eo2) | wake: the core alone, pulsing |
| 0.9–3.4 | slow pull-back (reveal) | close→wide, eio3 | context: it hangs over all the code there is |
| 3.4–4.65 | creep | wide, d 21→20.3 | scan in progress; let the spikes read |
| 4.65–6.4 | push-in | wide→flaw, eio3 | "look closer": follows the dive onto one flaw |
| 6.4–8.7 | creep into hold | flaw, d 7.2→6.8 (eio2) | stopwatch draws; settle for H1 |
| 8.95–9.8 | swing in behind | flaw→chase(u), eio2 | the launch: we become its wingman |
| 9.25–11.2 | chase (lock-on to a moving key) | `chase(u)` | punch through both shields with it |
| 11.2–13.1 | pull back and crane up | chase(HIT)→lat, eio3 | context: the component is the root of a cone |
| 13.1–15.1 | creep into hold | lat, d 22→21.5 | H2 |
| 15.1–19.3 | slowest move: long pull-back | lat→fin, eio3 (4.2 s) | the whole run in one view; headline lands |
| 19.3–22.1 | creep | fin, d 25→24.5 | final hold |
| >22.1 (hand-off) | keeps drifting back | d × (1 + 0.18·ei2(pr(u0,L,L+0.6))) | the next scene crossfades over a still-moving shot |

**Tempo.**

- Constants: `SCAN 3.45, LOCK 4.35, DIVE0 4.7, DIVE1 5.75, CLK0 6.0, CLK1 7.05, ARM 7.2, WIND 8.95, GO 9.25, HIT 11.2,
  BLOOM 13.35, RUN 15.35, TTL 18.6, H1 8.7, H2 15.1, L 22.1`.
- Fast moments: the scan wave (44 world units in 1.1 s, eo2), the chase (accelerates all the way in:
  `s = LEN·(0.25x + 0.75x²)`), the bloom (all nodes ignite within ~0.4 s).
- Slow moments: the reveal (2.5 s), the dive, the stopwatch (1 s sweep), the final pull-back (4.2 s).
- Wind-ups:
  - Before the scan, a beam gathers under the agent for ~0.8 s (`sin(π·pr(u, SCAN-0.45, SCAN+0.35))`) while the
    core shrinks 14 %.
  - Before the launch (`WIND→GO`, 0.3 s), the core dips 0.22 units.
  - Before the bloom, the cone **flickers** for 0.45 s (`0.55 + 0.45·sin(u·47)`), then every node lights at once.
- Holds:
  - **H1 8.7**: the flaw armed (orange glow), stopwatch with "Disclosed" and "15 min" lying on the floor, callouts
    "Zero-day discovery at scale" and "Immediate exploitation".
  - **H2 15.1**: lateral view, punched shields, lit cone, callouts "Defence-in-depth evasion" and "Systemic
    supply-chain exposure".
  - **L 22.1**: the whole run, agents' exfiltration arcs, callout "End-to-end attack execution", headline "Flaws
    become attacks / at machine speed."
- Idle clock: `amb(u)` (a local copy of `restClock` with w = 0.8 at H1 and H2) drives the core's spin and beat, so
  the agent eases to rest at each hold.
- Final settle: past `U1 = L − 1.6` the world clock decelerates (`u = U1 + 1.6·(x − x²/2)`) and freezes at L − 0.8,
  so the agents **come to rest** rather than freeze mid-run.

**Hand-off.**

- **In**: the film opens here, from black, with the close-up.
- **Out**: the next scene (`estate`) calls `S_THREAT.draw(S_THREAT.L + u)` for its first 0.6 s at fading alpha, so
  the camera keeps drifting back and the title **exits upwards** (`title(..., t1 = L)`) while the map builds.
- For tooling, the scene exports `probe(u, pts)`, `probeK(k, pts)`, `pathPts()` and `anchors()` (flaw, clock, gates,
  root, a node, an agent arc point, cone extremes). They are used to check composition and label placement.

**Techniques worth reusing.**

- **`path3(cm, pts, col, lw, a, glow)`**: a world polyline split into runs wherever a point is behind the lens or
  projects off to infinity (`|x|,|y| > 6000`). Required for anything the camera flies through.
- **`planeLabel(cm, o, ux, vy, s, size, fn)`**: a label on a world plane, gated by **projected size** (fades below
  9 px and above 70 px) and by **obliqueness** (`sn` = the sine of the angle between the projected axes; fades below
  0.3–0.5). Text never smears edge-on. `onFloor` is a floor-plane wrapper.
- **`callout(cm, P, offs, name, fact, t0, u, a)`**: an anchored label.
  - Anchor dot plus a ping ring, then a leader line that draws out, then an orange accent bar, then the name and
    facts rising via `mtext`.
  - A soft shadow plate behind the text (shadowBlur 26).
  - **Keyframed offsets** `offs = [[time, dx, dy], ...]` re-lay the label as the camera changes between holds.
  - **Edge fade**: 70 px margin plus a 60 px ramp.
  - **HUD gate**: a box left of x 480 fades if it would extend below y 812.
- **Arc-length parametrised path** (`LP`, `LC`, `onPath(s)`) with an analytic inverse of the speed curve
  (`tAtS(s)`). This computes the exact moment the head crosses each shield (`g.t`), so the punch happens on the
  frame the head passes.
- **Lock-on brackets**: four corner brackets closing in (size 46→16 over 0.3 s) mark the chosen flaw.
- **Stopwatch on the floor**: face, minute ticks and a sector fill, all in world space. Hand plus glowing tip.
- **Shield membrane with a hole**: one path containing the rim and a wobbly hole, filled with `'evenodd'`. The torn
  edge and 9 cracks are drawn in the break colour.
- **Dependency cone**: tiered nodes on golden-angle spirals (`th = i·2.39996`), parents chosen by nearest neighbour
  plus an occasional second parent. Edges light from the root outwards with eo2 progress. Hexagon nodes are drawn far
  to near.
- **Horizon haze band**: project a point 400 units ahead along the camera's yaw. Its screen y is the horizon, and a
  vertical gradient band is painted there.
- **Syntax-coloured code field**: one `beginPath` per colour class across all rows (4 strokes per row instead of one
  per token). Rows are culled by fog and by distance.

**Pitfalls handled.**

- `ok(p)` requires `Z > 0.4`, not merely non-null: points just in front of the lens explode in size.
- The shield membrane's alpha also scales with the camera's distance to the shield centre (`(cz[2] − 1.2)/2.5`). When
  the chase camera passes through a shield, the membrane does not fill the screen. Cracks are skipped when
  `Z < 2.5`.
- Draw order is decided per frame. Shields draw far first. The cone and the launch line swap order depending on
  whether the cone root or the first shield is nearer (`cp[2] > gp[2]`).
- Flaw spikes are placed only on code, never under the shields or the cone (`x > 5` or near F are rejected). Placement
  is capped at 320 with a 2000-try loop guard.
- The `Frontier AI` chip is shown only from 1.5 s until the dive begins (`la = pr(u,1.5,2.0)·(1 − pr(u, DIVE0 −
  0.25, DIVE0))`), so it never trails across the field behind the diving core.
- The final settle (`U1`) avoids freezing agents mid-arc at the last hold.

---

## 2. `estate`: "the silo map" (08_estate.js)

**Device and message.** The customer's own SOC architecture, assembled piece by piece. It proves that **N tools means
N silos**: every domain has its own data store, the links between domains are broken, and one analyst sits in front
of a row of separate dashboards.

**Metaphor.**

- An architecture board of seven glass domain panels, each with a tinted header, a domain icon, a little **data-store
  drum** and a grid of tool tiles.
- Contract tags on tiles are drawn in the break colour, e.g. "Expiring …", "End of life".
- Between panels, short **dashed links cut in the middle by a cross**.
- Below: eight mini dashboards (line, bars, donut) and the analyst figure between them.
- Five orange **pills** name the five ways it is siloed. **Each pill lights the part of the picture it names**: tiles
  flash in a left-to-right wave, drums flash panel by panel, the analyst glows and the link crosses flash, dashboards
  flash, the automation panel flashes.

The board is literally the customer's slide, so the audience recognises it before the critique lands.

**Camera.** Locked off. The map sits in a fixed 2D transform `MAPX = {s:1.05, ox:800, oy:420, dy:22}` ("a little
larger and lower than its layout").

**Tempo.**

- Panels every 0.4 s (0.5 → 2.9). Tiles 0.25 s after their panel, then +0.07 s each.
- Dashboards from `DT 3.3` (+0.08 s each). Links from `LK0 4.9` (+0.07 s each): each draws its dashed run in 0.35 s,
  a white pulse runs to the cut in 0.5 s, and the cut flashes.
- Pills `PT(i) = 7.9 + 0.5i`; each pill's flash lasts 0.7 s (`flash = sin(π·pr)`).
- No fast moments: this is an inventory, so its tempo is a steady build.
- Hold **L 11.8**: the full map, all five pills, title "… N tools. Each one a silo." (from 0.5 s).

**Hand-off.**

- **In**: for u < 0.6 it calls `S_THREAT.draw(S_THREAT.L + u)` at alpha `1 − eio2(pr(u,0,0.6))`. The previous
  shot keeps moving while it dissolves and its title exits upward. The map builds underneath from 0.5 s.
- **Out**, through exported helpers:
  - `frame(u, {tiles: true | false | 'svc', boxA, a})` draws the whole picture. `'svc'` leaves only the managed
    services, with the other tiles' empty boxes fading by `boxA`.
  - `toolAt(name)` returns the screen position of a tool's icon centre plus the map scale and its fitted font size.
  - `toolOnMap(name, a)` draws one tool **exactly** as the map draws it (the first frame of its flight).
  - `tile` is also exported.

**Techniques worth reusing.**

- Flow layout of tiles with column spans (`span: 2`).
- **Auto-fit font** (`nameSz`: 11 → 9 px in 0.5 steps until the name fits the tile).
- `glass()` panels with a hue-tinted header clipped to the rounded rect.
- `drum()` cylinder glyph for a data store (two ellipses plus sides).
- Callback highlighting with one `flash(u, t)` helper and per-item delays (`0.008·(x − 146)`), which turns a
  wave across the board into a single expression.

**Pitfalls.**

- QA flagged small text at the hold (9–10.5 px tags and tool names). A dense map at 1.05 scale pushes labels under
  ~11 px. Keep held text ≥ 12 px or drop the tags.
- The previous scene must be drawn **past its L** (not via `prev`, which is pinned at L) to get its exit motion.

---

## 3. `open`: "the command centre" → "the chapter ring" (10_open.js)

**Device and message.** A cold open in two movements:

1. The customer's tools lift off the map onto three tilted orbits round a counter. Alerts stream in (the count climbs
   to an illustrative 11,482). **One EDR alert does not arrive**: it turns orange and stops, time slows, and the
   camera dives at it.
2. The alert is left alone in the middle of the frame, eases left, and **the chapter ring gathers round it**: "Four
   places it breaks. Sixteen ways it costs the SOC."

The message is that **one alert among thousands is where the story starts**.

**Metaphor.**

- The orbits are a SOC command-centre radial in 3D: dotted orbits on a floor plane, alternating spin
  directions (`SPIN = [0.16, −0.1, 0.07]`) and a pool of light at the core.
- Each tool sends 5 particles spiralling in (1.4 s each, a 0.9 rad swirl).
- The protagonist alert stops halfway. Silence is shown as **world time slowing to 0.18×** (`W(u)`), while the
  others dim to 32 %.

**Camera.**

- Flight (0–2.4): the camera is fixed at `camAt(0)`.
- Intro: `camAt(u)` is a slow drift round and in over `0..PUSH0 (3.5)`: yaw −0.12 → 0.05, distance 10.8 → 10.1,
  height 4.7 → 4.4, pitch `atan2(H, D) − 0.06` (aimed above the core so the count has room), f 1060. Motivation: the
  plane turns under us, so it reads as 3D rather than a flat map.
- **Portal push** (`PUSH0 3.5 → INTRO 4.6`): the alert's screen point becomes the pivot.
  `xf({s: 1→7 (eio3), ox,oy: alert, dx,dy: alert→(800,450)})`, and the whole intro fades over the second half of the
  push. The alert dot is drawn **outside** the scaled layer at radius 7, so it stays crisp and constant.
- Ring movement: a lock-off. The dot eases left to the ring centre (`RING.x 470`) over 3.0–4.3 s of the ring
  timeline.

**Tempo.**

- `FLY 2.4`. Intro: `FIRE 2.3, STOP 2.9, PUSH0 3.5, INTRO 4.6`. `SHIFT = INTRO − 3.0 = 1.6` re-bases the older cold
  open that follows.
- The count: `num(fmtN(lp(0, 11482, eo3(pr(u,0.5,2.4)))))` plus 4 per world-second. Digits sit in fixed cells.
- Fast: the alert fires and lands in 0.6 s. Slow: everything after STOP (world at 0.18×).
- Ring: `ringFrame(u, {k:0, from:1, tAppear:3.3, tSpin:6.9, tPanel:7.4})`. The headline set "The problem / Four places
  it breaks. / Sixteen ways it costs the SOC." enters 3.9–4.5 and exits at `t1 = 6.5`.
- Holds:
  - **10.4** (ring-relative 6.4): ring formed and the headline set held. It leaves 0.1 s after the presenter
    advances (an exit as the first motion after a hold).
  - **13.6**: ring turned with chapter 1's spoke lit, panel "Chapter 1 of 4 / Investigation and response" with its
    five numbered angles.

**Hand-off.**

- **In**: the flight. The estate map fades (`S_ESTATE.frame(L, {tiles:'svc', boxA, a})`) and each tool flies from
  `S_ESTATE.toolAt(name)` to its orbit point:
  - eio3 over 1.3 s, staggered 0.03 s per tool;
  - an arc lift `−60·sin(πf)`;
  - size `20·mapScale → 36·depth`;
  - the label's size, weight (600→500) and colour (fg→soft) all lerp to the orbit style;
  - a faint glow under it in flight.
  Tools that haven't started are drawn by `S_ESTATE.toolOnMap`, so nothing pops. The orbits **draw in** under them:
  the dot count grows from 25 % to 100 % via `intro(0, drawIn)`, which returns early and draws only the floor.
- **Out**: the ring's centre dot. The next scene (`wall`) pushes into it with `pushIntoDot`.

**Techniques worth reusing.**

- **Solve the layout backwards from the hero moment.** `TH0` computes each tool's start angle, then rotates the EDR's
  whole orbit so the EDR is front-right of the core (`−π/2 + 0.62`) exactly when its alert fires
  (`th[EDR] + SPIN·FIRE`).
- **Depth-driven label policy**: `labSz(d) = round(12·min(1.12, d))` and `labA(d) = cl((d − 0.8)/0.25)`. The back of
  the orbit keeps its icons, not its names.
- **Time dilation** via a remapped world clock `W(u)` that is continuous at STOP (only its slope changes).
- **Pulse phase continuity across internal phases**: both phases pass `u − SHIFT − 0.5` as the `attackDot` clock, so
  the ring pulse doesn't jump when the code switches from `intro` to `old`.

**Pitfalls.**

- The protagonist particle is skipped in the stream loop (`i === EDR && j === 3`) and drawn on its own. Otherwise it
  would be drawn twice and the copy inside the scaled layer would bloat during the push.
- The managed-service tiles stay on the map while the other tiles leave; their empty boxes fade separately (`boxA`).

---

## 4. Hubs `hubB` / `hubC` / `hubD` and `ringFrame`: "the chapter ring" (05_ring.js)

**Device and message.** The chapter map. It returns between chapters, turns the next chapter's spoke to the right,
lists that chapter's angles (the presenter's agenda for the next minutes) and holds. It proves nothing by itself; it
is **signposting**.

**Metaphor.** A dashboard's polar chart:

- an ambient disc, five counter-rotating dot rings (`dotRings`), a tick scale that turns with the ring (`ticks`);
- the ring itself, gathered from scattered particles (`particleRing` with `form` 0→1) round a fine drawn line;
- a **progress gauge** round the centre showing chapter k of 4, its head in the attack's orange (`gauge(…,
  lp(k/4, (k+1)/4, act))`);
- the chosen chapter's slice lit orange (`sectorGlow`);
- spokes that spring out with overshoot (`sp(…, 1.2, 0.65)`, 0.12 s apart), the active spoke drawn as a glowing
  orange line, an `iconTile` at each spoke end.

**Camera.** Lock-off. The "move" is the ring's spin: `rot = lp(ringRot(from), ringRot(k), sp(u − tSpin, 0.9, 0.75))`,
a spring with a slight overshoot. `ringRot(k) = (π/2)(1 − k)` brings chapter k to the right (angle 0).

**Tempo (makeHub).** `L 4.6`.

- The previous scene fades 0 → 0.6.
- The ring appears at 0.55 (`tAppear`). The centre attack dot springs in (`sp(u − 0.55, 1.4, 0.7)`, clamped at 1.2
  overshoot).
- Spin at 1.35. Spoke and sector light 1.70–2.20. The panel lists items from 1.9 (+0.1 s each).
- Hold **4.6**: ring turned, panel "Chapter k+1 of 4 / name / numbered angles".

**Hand-off.**

- **In**: `withAlpha(1 − eio3(pr(u,0,0.6)), prev)`. Per the source comment, this is the only place a scene fades
  through to the backdrop by design (chapter breaks).
- **Out**: `pushIntoDot(e, drawFrame)` scales the whole ring frame about the dot (`s = lp(1, 8, ei3(e))`,
  accelerating like an exit) while translating the dot to the stage centre (`eio3`). It returns **a dot of radius
  56 at (800, 450)**. Every scene entered from a hub frames its first object to that exact size and place:
  - `wall`: the EDR badge macro. `d = 8.4` puts the camera 1.6 units from the panel, and the 6-panel-px dot projects
    to 1500·0.06/1.6 ≈ 56 px.
  - `mirror`: the firewall's activity LED at `d = 1.25`, f 1400: 0.05 world → 56 px.
  - `ripple`: the 2D camera starts at scale 8 on the source dot of radius 7 → 56 px.
  - `calendar`: the first renewal dot is drawn at `max(3.6, 56·2.2/dist)`.

**Techniques worth reusing.**

- **Label alignment round a circle**: `side = cos > 0.35 ? 'left' : cos < −0.35 ? 'right' : 'center'`, with a
  vertical offset for the top and bottom spokes, so labels always read away from the centre.
- **Auto-fit headline**: `hsz = min(46, floor(46·590/width))`.
- `ringFrame(u, o)` is a parametrised painter (`k`, `from`, `tAppear`, `tSpin`, `tPanel`, `tOut`), reused by the cold
  open with its own times.

**Pitfalls.** Hubs are the film's chapter breaks. A fade anywhere else is a design smell unless it carries an object
across (see the cross-cutting notes). The hub's dot clock is its own `u`. Scenes that push into it redraw it at L via
`prev`, so its phase is stable.

---

## 5. `wall`: "the wraparound wall" (11_wall.js)

**Device and message.** We are the analyst, inside a curved wall of nine consoles, each a different tool showing one
fragment of the same attack. Whip pans swing wider and faster from console to console, and each fragment is lifted
into a tray of notes that **don't connect**. A long silent pull-back shows the whole wall with one small person in
the middle: **one attack, nine consoles, and the person is the integration layer**.

**Metaphor.**

- A cylinder of consoles (radius `R0 10`, 27° apart). Each console is a projected rounded glass panel with:
  - a vendor-hued header bar;
  - window dots;
  - seven log rows, row 3 being the highlighted fragment;
  - a sparkline.
- The **pendulum order** `[4,3,5,2,6,1,7,0,8]` makes each whip cross more of the wall than the last: rising
  pressure.
- The tray of chips at the bottom, joined by **broken red dashes** (a gap in the middle of each), is the analyst's
  notebook.

**Camera.** Parametrised as `{phi (yaw), d (dolly along phi from the centre), lat, h (height), pitch, f, roll}`.

| segment | move | values | motivation |
|---------|------|--------|------------|
| 1.2–3.2 | pull-back from macro | d 8.4→3.0, lateral from the EDR badge to 0 | out of the ring's dot: we are on the EDR alert badge |
| dwell (×9) | slow push-in | d 3.0→3.5 (eo3) | read the fragment |
| whip (×8) | **whip pan** | phi eio3 between consoles; `d − 1.2·sin(πe)` (breathes back mid-whip); `roll 0.02·sin(πe)·sign` (banks into the turn) | the analyst's head turning, under pressure |
| 14.28–18.78 | long silent pull-back and crane up | d 3.5 → −10.5 (passes through and behind the centre), h 0 → −3.4, pitch 0 → 0.2, f 1500 → 1150 | reveal: the whole wall and one small person |

**Tempo.**

- `MAC0 1.2, MAC1 3.2`.
- Dwells `[0.75, 1.5, 1.25, 1.0, 0.85, 0.7, 0.58, 0.5, 0.44]`, accelerating after the second.
- Whips `[0.55, 0.5, 0.46, 0.42, 0.4, 0.37, 0.34, 0.32]`, shrinking.
- Each fragment is picked at a dwell's midpoint (the first at 25 %) and flies to its tray slot in 0.45 s.
- The tray rises 2.9–3.4.
- Wide 14.28–18.78, title at 16.08, hold **L 20.78** (2 s after the move ends): all nine consoles lit, the figure,
  floor arc and light pools, the tray full of disconnected chips, headline "One attack. Nine consoles."

**Hand-off.**

- **In**: `pushIntoDot(pr(u,0,MAC0), prev)` for 1.2 s. The radius-56 dot is matched by the EDR badge in the macro
  framing.
- **Out**: exports `tray(u, ty)`, `SLOT(i)`, `ORDER`, `TOOLS`, `PICK`, `TRAY_Y`. `machine` redraws the tray at a
  new y; `board` flies the chips from their slots.

**Techniques worth reusing.**

- **Whip motion blur by sub-frame accumulation**:

  ```js
  c.globalCompositeOperation = 'lighter'; GA = g0 / n;
  for (i < n) scene(u, camAt(u − (1/30)·i/n));   // 4 sub-frames across a 1/30 s shutter
  ```

- **Text on a projected panel**: `at(lx, ly, fn)` builds a local affine from three projected points at the text's
  own start. It is exact only nearby, so it is used for **short runs only**. Every rectangle is projected exactly
  (`rect` via `poly`). The panel content is clipped to the projected rounded outline.
- **Chip flight from a moving 3D source**: `chipSrc(k, t)` projects the fragment with the camera **as it was at pick
  time** (not the current camera), so the chip leaves from where the fragment was seen.
- Depth-sorted panels plus the figure (inserted at z 10.5) in one painter's list. Wide-shot light pools are per
  console in the vendor hue.

**Pitfalls.**

- Panels are culled when their centre projects far off-screen (`x < −1400 || x > 3000`) to avoid degenerate
  projections during whips.
- `HAZE` is a module-level variable set per frame (`scene()` sets it, `panel()` reads it). It works because painting
  is synchronous, but it is fragile.
- The 'lighter' sub-frame blend only approximates an average (it brightens overlaps). It is acceptable because
  whips are short and the deck disables smear under reduced motion.
- Panel text is 9–12 px in panel space. At hold distance this is fine, but in the next scene's tilt QA flagged it
  small: decorative log text should be explicitly decorative.

---

## 6. `machine`: "the machine that waits" (12_machine.js)

**Device and message.** A clean playbook machine that fetches at machine speed, then **stops dead at every junction**
where a person must decide the next query from the last answer. It runs three bursts and three stalls, each stall
longer than the one before (the third never ends). Two clocks, "Machine time" in seconds and "Analyst time" in
hours, meet side by side for the hold: **automation fetches; people still stitch**.

**Metaphor.**

- Side-on, like an engineering drawing: a green-to-grey rail with step boxes (`glass` + `iconTile` + mono verb +
  object).
- Junctions are diamonds with "?". Stalled junctions pulse amber (manual).
- Above each junction, a dashed tether to a **query box** where the answer is **typed** at 5.5 chars/s with a blinking
  cursor.
- The analyst's **mouse cursor** travels slowly from the notes (the tray) to the query box. The third time, it
  searches the notes back and forth and never commits.

**Camera.** A 2D dolly that follows each burst's front: `cx = max(800, fx − 100)`, eased with eio3 over each burst.
Then a **pull-back** to fit the whole machine (`z 1 → 0.715`, centred) at `ZOOM0 10.2 → ZOOM1 11.9`. `SY` adds a
`−70·(1 − z)/(1 − FIT.z)` lift so the shrinking machine stays optically centred.

**Tempo.**

- `TILT 1.2`. Runs `{b0, b1, s1}`: (2.2, 2.8, 5.0), (5.0, 5.6, 8.9), (8.9, 9.5, ∞). Bursts are 0.6 s; stalls are
  2.2 s, 3.3 s and open-ended.
- `ZOOM 10.2–11.9`, title at 10.7, hold **L 14.2**.
- Contrast: 7 packets per burst stagger 0.045 s and cross 2–3 steps in 0.6 s with gradient trails, then sit queued.
- Hold content: all three junctions, two answered, the third stalled with the searching cursor, both clocks side by
  side under the machine, headline "Automation fetches. People still stitch."

**Hand-off.**

- **In**: a **tilt down** (a crane, in 2D). `xf({dy: −DROP·eio3})` slides the whole previous frame up by
  `TRAY_Y − TY = 514` px, so the wall leaves the top and the tray lands at y 250. The machine **rises from below**
  (`rise = (1 − e)·700`). After the tilt only the tray is redrawn, via `S_WALL.tray(1e3, TY)` (u = 1e3 means fully
  settled).
- **Out**: the tray chips at y 250 are where `board` picks them up. It exports `N, RUN, cam, SX, SY, MY`.

**Techniques worth reusing.**

- Packets are pure functions of `(u, burst, index)`: position by `eio2` progress, a queue offset `p·9` px.
- **Two clocks that start in their own lanes and converge** (positions and size lerp with the zoom) into a
  side-by-side comparison for the hold.
- Typed text: `n.ans.slice(0, floor((u − type0)·5.5))`, cursor blink `floor(u·3.2) % 2`.

**Pitfalls.**

- Minimum font sizes under zoom: `max(10·z, 8.5)` and `max(13·z, 11.5)`. Without the floor, text vanished at
  `z 0.715`.
- The "Analyst time" is a scaled clock (`at·240`) and the notes must say so.
- The wall's title is part of `prev()` and slides up with it during the tilt (an accepted side effect).

---

## 7. `board`: "the split-flap board" (13_board.js)

**Device and message.** The analyst's notes become the first column of a departure board, one row per tool. Each row
clatters through its letters and settles on **the same user, host and time, in that tool's own format**. Three amber
join arcs try to match rows; each ends in a cross. Verdict: "3 joins tried · 0 matches". **No common language.**

**Metaphor.** A split-flap board is the archetype of "many sources announcing the same thing in a fixed format", and
its clatter-then-silence gives the scene its rhythm. Joins are drawn in amber (manual work) and fail with the break
colour's cross on a plate.

**Camera.**

- A fixed `cam3` at the origin, f 1180. The board is a slightly turned plane in world space (`beta 0.2` yaw,
  `alpha −0.04` tilt) at z 12.6.
- A very slow 2D **push-in** over the whole scene (`xf({s: 1 → 1.07})`, eio2).
- A **rack focus**: the board blurs while the joins are tried (5.1–5.5 in), then sharpens for the hold (9.4–9.9 out).

**Tempo.**

- `HAND 1.4, FLIP0 1.5, SETTLED 4.7, joins at 5.4 / 6.6 / 7.8, verdict 8.9, L 10.8`.
- Flaps:
  - Each cell flips every 0.07 s.
  - Rows start 0.24 s apart, chars 0.008 s apart, settle 0.55 s later with a 0.18 s random spread.
  - The noisy part lasts ~3 s. Then **silence** (static board) before the joins.
- Each join draws in 0.6 s, then **hesitates 0.85 s** (the wind-up), then the cross snaps in with an expo-out scale.
- Hold **10.8**: board sharp again, three failed joins, verdict chip, title "One user. Five names." (from 4.5).

**Hand-off.**

- **In**: the previous frame fades (`1 − eio3(pr(u, 0.1, 0.9))`). Five tray chips are redrawn at **exactly** their
  tray positions (`S_WALL.SLOT(slot), y 255`) and fly to each row's first cell with a 1 → 1.6 scale (eio3 0.9 s,
  0.08 s apart). They fade out across `HAND ± 0.2` as the board's first column characters appear at `HAND`. The chip
  "becomes" column 0.
- **Out**: the board slides up as `prism` tilts down after a falling alert (see next).

**Techniques worth reusing.**

- **Split-flap cell**: a lighter upper flap and a darker lower flap (two projected quads), a hinge line, a glyph drawn
  with `scale(1, |cos(π·phase)|)` to fake the flip, glyphs from `GLY` hashed per flip. The code face is `CODE`
  (true monospace) because fixed cells need it.
- **Cached sharp and blurred renders of a static set**. Once the board has settled, render it once into an offscreen
  canvas (sharp) and a `blur(2.4·q px)` copy. Each frame crossfades the two (`ga(1 − f)` sharp, `ga(0.62·f)`
  blurred). Keyed on canvas size. `c` and `GA` are swapped inside `try/finally`.
- **Join arcs bow into the gap after their column** (`bulge` from the gap's projected x), so the cross never sits on
  a name.

**Pitfalls.**

- The cache must restore `c` and `GA` in `finally`, and must be invalidated on canvas resize. A stale cache shows
  the wrong DPI.
- The blur cache is valid only because nothing on the board changes after `SETTLED`. Anything animated must be drawn
  on top, as the joins are.

---

## 8. `prism`: "the burst" (14_prism.js)

**Device and message.** One alert falls into a core (the attack, held in a ring that charges like a gauge). The core
**bursts into seven streams**, tapered ribbons in grades of the attack's red with particles flowing down them, each
tagged with the tool that saw it. Each stream lands on its own **case card** (tool, severity, case number, owner
avatar, running clock): **one attack, seven investigations**.

**Metaphor.** A prism splitting one beam into a spectrum: here one attack split into parallel efforts. The clocks
tick at different rates (`RATE`), so the effort is visibly parallel and unsynchronised. **Only one card is lit at a
time** (cycling every 0.55 s) so the eye isn't asked to track seven.

**Camera.** `CAM_A {pos:[0,−3.6,−7.5], pitch 0, f 1100}` (close and level on the core) → `CAM_B {pos:[0,−7.9,−13.0],
pitch 0.47, f 1150}` (back and up to see all seven cards), eio3 over `PULL0 2.2 → PULL1 4.8`. Motivation: start
intimate on the attack, then pull back so the cost is the spread. A floor grid fades in during the pull for depth.

**Tempo.**

- `HAND 0.9, FALL0 0.9, HIT 1.55, SPLIT 1.95, PULL 2.2–4.8, L 8.8`.
- The fall uses gravity (`y` lerp with `t²`).
- The **charge**: the gauge fills HIT → SPLIT (0.4 s), the wind-up.
- The **burst**: a ring at SPLIT; streams grow in 0.45 s, 0.04 s apart.
- Cards land at `SPLIT + 0.35 + 0.05i`.
- Title at 4.4 ("One attack. Seven investigations."). Hold **8.8**.

**Hand-off.**

- **In**: "an alert drops out of the board; the camera tilts down after it". The board frame slides up
  (`dy −760·eio3`) and fades to 40 %, while an orange dot rises on screen from y 700 to y 140 (eio2). y 140 is
  exactly where the world's falling dot starts (`[0, −5.71, 0]` through CAM_A projects to y ≈ 140), so at HAND the 2D
  dot is replaced by the 3D one without a jump.
- **Out**: exports `world(u, a, {cm, deskA, prismA})`, `camAt`, `CAM_B`, `DESK`, `floor`, `box`. `plan` re-renders
  this world **with its own camera** while craning down. `mirror` reuses `box`.

**Techniques worth reusing.**

- **Tapered ribbon along a projected Bézier**: compute per-point normals in screen space, offset left and right by a
  width that tapers (16 → 3) and scales with depth (`0.6 + 0.4·(9.8/Z)`), then fill the polygon. Add a gradient along
  it and a `glowLine` centre line.
- Particles flowing down a stream at the card's rate. The tool `tchip` appears at the stream's midpoint once it is
  60 % grown.
- **Cards on upright planes turned towards the middle** (`cardP` + `planeXf`). Contents are drawn in card px with the
  normal 2D helpers (`glass`, `tchip`, `avatar`, `num(hms)`).
- `box(cm, x, z, w, d, h, a, top, front, side)`: a lit extruded box (top, front and the visible side), reused
  elsewhere.

**Pitfalls.** The lit-card cycle and ticking clocks **keep moving through the hold**, and QA measured visible motion
at this hold. If the hold must be still, drive `litAt` and the clocks from a `restClock`.

---

## 9. `plan`: "the containment map" (15_blueprint.js)

**Device and message.**

- One analyst clicks "Isolate host". The camera cranes down through the floor of the SOC to a map of the attack: the
  attacker in the middle, five footholds round it, each reached by a live orange link.
- One by one, from four different consoles, a **containment fence** closes round a foothold (a gauge swept shut,
  with a flash), and its link is cut (a dashed line with a gap and a mint tick).
- The **identity fence stalls** with a gap. A pause; then the attacker dashes down the one live link, out through the
  gap, round the outside of the estate and back in through a host nobody contained.

The message: **contained in one console, open in another**.

**Metaphor.**

- A dashboard's polar chart laid flat as a floor: dotted rings, faint spokes and a tick scale outside the estate.
- Fences are 3D wall arcs (a band between floor ring and top ring, glowing top edge). A fence that closes is a gauge
  completing its sweep.
- The gap is two orange posts.
- The escape is a long orange glowLine with a **speed streak** (a wide faint trailing segment) during the dash.

**Camera.** Orbit keys again.

- `OV` is derived from `S_PRISM.CAM_B`: `OVd = −pos.y / sin(pitch)`, target `z = pos.z + OVd·cos(pitch)`. The first
  frame is the prism's last camera, re-expressed as an orbit.
- `PLAN {t:[0,0,0.1], d:19.5, p: π/2 − 0.001, f:1450}` (top-down).
- `follow {t: 0.45·attacker, d:18.5, p:1.08, y:0.2, f:1320}`.
- `HERO {t:[−1.6,0,−0.9], d:15.8, p:0.9, y:0.3, f:1250}`.

| time | move | motivation |
|------|------|------------|
| 0–0.55 | lock-off on the SOC overview | the click comes first |
| 0.55–2.1 | **crane down through the floor** (OV → PLAN, eio3) | from the people to the attack's map |
| 2.1–6.6 | creep (d 19.5 → 19.0) | fences close; facts on the floor |
| 6.6–8.3 | tilt off the flat map into 3D, following the attacker | the escape is the event |
| 8.3–9.8 | settle to a hero angle | show where it came back in |

**Tempo.**

- Fences close at 2.6, 3.4, 4.2, 5.0, each sweeping in 0.5 s (eio3) with a flash ring.
- The identity fence sweeps to 80 % of `TAU − 1.5` over 5.0 → 5.7 and stalls. `ACTIVE 5.8`: it turns orange and
  pulses.
- The attacker, via `sAt`:
  - holds until 6.0;
  - slow approach 6.0–6.8 (eio3 to 85 % of the door);
  - **the dash** 6.8–7.15 (eo2; "the fastest move in chapter A");
  - the loop 7.15–8.9 (eo3);
  - arrival at the new foothold 8.85–9.6 (glow, ring, chip "New foothold").
- Title at 9.7.
- Holds:
  - **6.4**: four green fences with "who closed it" chips, the identity gap orange with "Identity · Still active".
  - **12.8**: the hero angle on the escape path and the new foothold, headline "Contained in one console. / Open in
    another."

**Hand-off.**

- **In**: the SOC fades (`1 − pr(u, 0.6, 1.4)`) while being **re-rendered by `S_PRISM.world(S_PRISM.L + u, sa, {cm})`
  with this scene's camera**, so the crane-down moves through the previous world. Because the previous world is
  redrawn without its title, this scene redraws the previous title and **exits it** (`title('04 …', u, −10, 0.1)`).
- **Out**: a hub fade.

**Techniques worth reusing.**

- `onPlane(cm, [x,0,z], [1,0,0], [0,0,−1], FLAT = 1/76, fn)`: floor labels where one floor px ≈ one screen px in the
  top-down view, so 2D helpers (`line`, `tchip`, `iconTile`) work unchanged on the floor.
- `fence(cm, x, z, a0, a1, col, al, flash)`: an arc wall from projected base and top rings.
- **Cut link grammar**: the live link is a glowLine with outflowing particles; the cut link is dashed with a gap at
  0.44–0.56 and a short mint tick across the gap. A break always has a shape.
- **Path speed profile as a piecewise `sAt(u)`**: different eases per leg to choreograph approach, dash and coast.

**Pitfalls.**

- `PLAN.p = π/2 − 0.001`: a pitch of exactly π/2 makes the orbit's forward vector degenerate with yaw.
- At the 6.4 hold the attacker has **already begun its slow approach** (sAt starts at 6.0, so it is mid-ease at 6.4).
  The deck freezes it there. Either move the approach after the hold or accept a held "creeping" pose.
- QA flagged small text (8.6–10.3 px) in the first second, from the prism cards' contents during the crane. Transit
  frames with tiny text are acceptable only because they are not holds.

---

## 10. `mirror`: "the kaleidoscope" (21_mirror.js)

**Device and message.**

- The ring's dot becomes the activity LED on a data-centre firewall. The camera cranes up from the port to a high
  view: one pipeline (conduit, collector box, silo) to the SIEM.
- Then the pipeline **clones itself**: a ghost copy swings round the firewall and lands as a second identical
  pipeline (EDR), then a third (NDR).
- From above, **the symmetry is the waste**: one source, paid for three times.

**Metaphor.**

- Rotational symmetry (a kaleidoscope) reads instantly as duplication.
- The data in the original silo is warm white; every copy's data is in the break colour.
- A heartbeat: one packet per beat travels **every arm at once** (identical copies).
- A counter "×k" in the right rail **jumps on the beat** each time a copy lands.

**Camera.**

- `CLOSE {t: LED, d:1.25, p:0, y:0, f:1400}` → `HIGH {t:[−2.6,0,2.3], d:25, p:1.08, y:0, f:1250}`, eio3 over
  1.1–3.6, with distance **interpolated in log space** (`exp(lp(log d0, log d1, e))`) "so the pull feels even".
- Yaw 0 → 0.2 during the crane, then a slow +0.06 drift to L.
- Motivation: from the physical port (the source) up to the view where the pattern is visible.

**Tempo.**

- `BEAT1 1.0` (one beat per second).
- `CLONE [0, 4.4, 6.2]`, `LAND [0, 5.4, 7.2]`: each clone swings for 1 s (eio3) at alpha 0.35, then lands at full
  alpha with a 0.6 s glow.
- Counter from 3.6; its pop on each landing: `1 + 0.25·(1 − xo(pr(u, tk, tk + 0.25)))`.
- Silo fill grows linearly across the scene.
- Title 7.9 ("One source. Paid for three times."). Hold **10.6**.

**Hand-off.**

- **In**: `pushIntoDot` → the LED. `r = max(2.5, projected 0.05)` = 56 px at d 1.25 and f 1400.
- **Out**: exports `siloAt(i, u)`, the screen point of silo i's middle. `fog` pushes into silo 0 (the SIEM).

**Techniques worth reusing.**

- **Glass cylinder from `hull()`**: the silhouette is the convex hull of the projected top and bottom rims (correct
  from any angle). Shade it with a linear gradient **across the axis normal** (`n = perp(top − bottom)`), dark at the
  edges and lit just off centre. The data is stacked elliptical discs inside.
- `onPlane` labels on the silo top and on the firewall top (`tchip`, `iconTile` + `line`).
- **A counter that pops on an event**: scale about its right-aligned anchor using `xo` decay.

**Pitfalls.** There are vestigial expressions (`ld` unused; `lp(0, 0, e)` adds 0). They are harmless but worth
cleaning in a template. A clone's ghost must start exactly on arm 0's angle so it reads as a copy, not a new
object.

---

## 11. `fog`: "into the fog" (22_fog.js)

**Device and message.** The camera pushes into the SIEM's store and comes out beside five event tracks, one per tool,
stretching back into the past. A manual threat hunt travels **back in time**: the film's only right-to-left move,
slowing as it goes, like walking into fog. Each track **crumbles to dust where its retention ends**. Nine months
back, a clue on one track; the matching evidence in the others is gone. **Half the trail is already gone.**

**Metaphor.**

- A logarithmic time axis (`X(t) = 1350 − 330·ln(1 + t/2)`, now at the right) gives evenly spaced events on screen
  and makes "further back" feel compressed.
- Fog thickens on the left as the camera pans into the past.
- Retention edges are physical: dust drifting up and away from the end of the track.

**Camera.** A 2D **pan** that follows the hunt: `P = max(0, 820 − X(tBeam(u)))`. The set slides right once the beam
passes x 820, so the beam stays near the centre-left while the world moves.

**Tempo.**

- Tracks grow 1.0–2.5 (0.08 s apart). The axis appears 1.6–2.2.
- The beam runs `H0 2.4 → H1 7.4` (5 s). `tBeam` is exponential in eo3 progress, so it moves evenly in log space
  and **slows as it goes**.
- The clue at `H1 + 0.1`. Checks run down/up to the other tracks at `H1 + 0.6 + 0.3j`, each resolving 0.35 s later
  with "Expired" (dashed box + cross) or "Still here" (green ring).
- Title 8.9 ("Half the trail is already gone."). Hold **11.8**.

**Hand-off.**

- **In**: `xf({s: lp(1, 7, ei3(e)), ox,oy: S_MIRROR.siloAt(0, S_MIRROR.L), a: 1 − eio3(pr(e, 0.35, 1))}, prev)`
  over 1.0 s. The new scene starts drawing at 0.7 underneath (a 0.3 s overlap).
- **Out**: exports `trackPoints()`, the screen positions of every surviving event mark at L. `layers` morphs these
  points into its picture.

**Techniques worth reusing.**

- **Feathered fog rectangle**: 24 horizontal bands of a left-to-right gradient, each band's alpha ramped near the
  top and bottom (`min(1, (b+0.5)/5, (24−b−0.5)/5)`). This gives soft vertical edges with no blur filter. Intensity
  follows the pan (`pr(P, 0, 700)`).
- **Dust particles at an edge**: per-particle phase `(u·speed + seed) % 1`, drifting up and left, fading with phase.
- **Labels kept in frame**: `chip(…, min(xr + 10, 1480 − lw), …)` as the retention edge pans off-screen. A label is
  shown only after the beam has passed its edge.
- Track name chips are pinned at x 96 and drawn **after** the fog so they stay legible.

**Pitfalls.** The log axis makes `t = 0` sit at x 1350; values past ~420 days leave the frame. `EV` is generated in
log-uniform space, so marks are uniform on screen.

---

## 12. `layers`: "the exploded view" (23_layers.js)

**Device and message.**

- What survives of the tracks is pulled together into one picture: the attack drawn in points, **readable only when
  every tool's data sits in one place** (an orange path appears over the stacked points).
- Then the picture comes apart into five layers, one per tool, pulled apart in depth like an exploded engineering
  drawing, while the camera makes the film's only orbit.
- Each layer's model scans its slice and stays far under the 70 % detection threshold: **each model sees only its
  slice**.

**Metaphor.** An exploded assembly drawing: clinical and analytical. Each tool's data holds one stretch of the attack
plus noise. Separated, no slice shows the shape.

**Camera.** The only orbit in the film, as orbit keys:

- Target y 0 → 0.15, d 12.5 → 17.5, **yaw 0 → 1.02 rad**, pitch 0 → 0.2, f 1150 → 1300, eio3 over `EX0 − 0.2 →
  EX1 + 0.6` (3.0 → 7.2).
- Then a slow yaw drift +0.08 to L (eo2).
- Motivation: an orbit is the only move that reveals depth separation. Square-on, the layers would overlap.

**Tempo.**

- `MORPH 1.4, EX0 3.2, EX1 6.6, SCAN 6.8, PUSH 9.0, L 12.2`.
- Points morph from fog marks over ~0.1–1.5 with per-point random delay (eio3).
- The stacked picture (orange path + chip "All the data, in one place") is visible from 1.4 and fades as the stack
  separates (`stacked = 1 − pr(u, 3.2, 4.4)`). The layers part with gap 0 → 2.8 each, eio3 over 3.4 s.
- Layer names wait until the layers stand apart (5.2–5.8).
- Scans 0.7 s each, 0.3 s apart. Readouts settle over 0.8 s.
- Verdict chip "Threshold 70% · No model reaches it" at 8.4. Title 9.6. Hold **12.2**.
- "Slow and clinical": there are no fast moves at all.

**Hand-off.**

- **In**: `prev` fades over 0.6 s while 760 points fly from `S_FOG.trackPoints()[p.n % len]` to their positions in
  the stacked picture. The points are the carried object. `SRC` is cached lazily on the first draw.
- **Out**: crossfade into `cap`.

**Techniques worth reusing.**

- **Point-cloud morph between scenes**: source = the previous scene's exported screen points (wrapped modulo); target
  = the new layout. Per-point random timing gives organic gathering.
- **Readouts as a 2D row under a 3D stack** ("easy to read"): icon, label, `num` %, a bar with a threshold tick. Facts
  go in screen space even when the world is 3D.
- Translucent layer planes, z-sorted by projected centre depth, with a lit top edge. `onPlane` names lie on each
  layer.

**Pitfalls.** `PUSH` is used only for title timing; no push happens (a vestige). Points are drawn as 3.2 px squares
(`fillRect`), which is cheaper than arcs for 760 points per frame.

---

## 13. `cap`: "the cap" (24_capped.js)

**Device and message.**

- The SIEM's ingest is a gauge. Onboarded sources stream in and fill it to the licensed EPS.
- Then the sources the SOC most needs (for example business applications, directory and name services, privileged access) try to
  connect and **stop at the cap**: not onboarded.
- A dashed boundary closes round them ("Outside the SOC's view"). The attack walks through exactly those systems with
  "No alert" at each step, and nobody has tested it ("Never tested · No breach simulation").

The message: **capped by licence, blind where it matters**.

**Metaphor.** A gauge that reads a share of the licence (no absolute EPS figure, which is the point). Its colour flips
teal → break colour at 100 %. The cap is a **barrier arc on the far side of the gauge** (`sectorGlow` + `glowLine`)
that **re-lights each time a source runs into it** (`bump`).

**Camera.** Locked off (2D). Motion is in the streams.

**Tempo.**

- `CONN(i) = 1.0 + 0.32i` (the six onboard sources connect; each adds its share over 0.6 s).
- Capped at ~3.6. `TRY(i) = 4.3 + 0.36i` (each blocked source travels 0.55 s, then becomes a dashed line with a
  flashing cross).
- `BOUND 6.3`. `ATK 6.9`: the attack hops 0.55 s per system, arcing left 34 px, with "No alert" labels. Title at
  `TTL 8.4`, `BREACH 9.0`.
- Hold **L 11.6**: the full gauge in the break colour, the blocked column inside its boundary, the attack trail, both
  chips, headline "Capped by licence. / Blind where it matters."

**Hand-off.** **In**: crossfade from `prev` over 0.7 s. **Out**: the hub fade.

**Techniques worth reusing.**

- A gauge **fill as a sum of eased per-source shares** (`Σ eo3(pr(…))/N`), so it reaches exactly 1 with the last
  arrival.
- A **barrier that reacts on impact**: a `bump` envelope (max over recent impacts) drives glow width and colour.
- Bézier streams with flowing particles (`bez(...P, t)`).
- A boundary as a dashed rounded rect with a faint fill and its label in the top-left inside corner.

**Pitfalls.**

- Comparisons on a float fill use a tolerance (`capped = fill > 0.995`).
- Statuses depend on time windows (`blocked = u ≥ t0 + 0.55`) so each label changes exactly once.

---

## 14. `ripple`: "the ripple" (31_ripple.js)

**Device and message.**

- The ring's dot becomes a source on a circuit board: one firewall feeding four tools through four parsers (gates
  with a square slot). Square packets flow.
- The source changes format: packets become **triangles**, and every gate jams within a second (the ripple).
- The fix: one engineer, one gate at a time, with travel between them. Three fixed, one still jammed, data quietly
  spilling off.

The message: **instant failure, slow repair**.

**Metaphor.** Shape mismatch (a square slot and a triangle packet) is a format change made physical. A circuit board
gives traces, vias and a sense of engineering.

**Camera.** A 2D camera `{s, ax, ay, cx, cy}` applied as `translate(cx,cy)·scale(s)·translate(−ax,−ay)`:

- **pull-back from the dot**: s 8 → 1, focus point SRC moved from (800, 450) to its board position, eio3 1.0–2.6;
- **macro** on one jammed gate: ×3.1 centred, `MAC0 6.3 → MAC1 7.5`;
- **back** to full board at 8.1–9.1.

**Tempo.**

- Packets emitted every 0.34 s at `V = 420 px/s`.
- `CHANGE 4.7`, with a wind-up: the source dot shrinks 35 % over the 0.15 s before the change, then a 300 px
  shockwave and the chip "Format change · v2 → v3".
- Jams follow within ~0.6 s. Macro chip "The new format doesn't fit the old parser" from 6.9 to 8.6.
- The engineer walks in from 8.4. Fixes at 9.6, 11.0, 12.4. The slot morphs square → triangle 0.5 s before each fix,
  and queued packets release 0.06 s apart at 1.4 V.
- Title 9.2 ("One format change. Fixed in every tool."). Hold **14.4**: 3 of 4 fixed, one spilling.

**Hand-off.**

- **In**: `pushIntoDot` from the hub (dot r 7 × 8 = 56 at centre). The 2D camera **reverses** that zoom.
- **Out**: exports `gate4()` → `[GX, GY[3]]`. At L the 2D camera is the identity (s 1, ax = cx), so board coordinates
  equal screen coordinates, and `plugs` pushes into that point.

**Techniques worth reusing.**

- **A deterministic queue simulation as a pure function**. `packet(n, k, u)` returns position, shape and alpha:
  - it counts earlier jammed packets to find its queue slot;
  - beyond 5 it spills with gravity (`x + 40f, y + 320f²`) in grey;
  - after the fix it releases in order.
  No state is carried between frames, so the scene is seekable.
- **An engineer avatar with a working badge**: a wrench icon wiggling `0.5·sin(u·18)` while working, eased legs
  between stops, a halo when active.
- Right-rail counter "Parsers updated n / 4".

**Pitfalls.**

- Export points in **screen** space at L. Here that works because the camera is the identity at L. If a scene ends
  zoomed, transform the point before exporting (as `plugs.failAt()` does).
- `packetJam(k, u)` scans all packets every frame. That is fine at 34 × 4, but quadratic in principle.

---

## 15. `plugs`: "the plugs" (32_plugs.js)

**Device and message.** Close and physical. A firewall's API is a socket and four tools are plugged into it to take
action. Actions flow. The camera creeps in (tension). The API version ticks over, the pins flicker (the wind-up), and
**on one frame every plug springs out**: sparks frozen in the air, then silence. A "Block IP" action fires down one
cable and dies at the dangling plug: **one API changes; every connector breaks**.

**Metaphor.** Plugs and a socket are universally understood "connectors". The pin shape changes on the version bump,
and the prongs keep the old shape.

**Camera.** 2D scale about (SX + 40, 465):

- **creep in** 1 → 1.16 (eio2) over 1.0 → SNAP;
- **snap back** to 0.96 with `xo` (expo-out) over 0.3 s on the pop (a camera reaction to an impact).

**Tempo.**

- `SNAP 4.3, FIRE 5.6, DIE 6.5, L 9.8`.
- Wind-up: the pins flicker for 0.7 s (jitter re-hashed 24×/s) and the version label decodes "API v3" → "API v4"
  (`decode`, 0.4 s from SNAP − 0.6).
- The pop is a damped overshoot `1 + 0.12·e^(−6t)·cos(18t)`.
- Sparks decelerate (`1 − e^(−5t)`) with slight gravity: "frozen in the air". They fade 1.6–3.0 s after the snap.
- Action travel 0.9 s, then a cross and "Action failed". Title 7.0. Hold **9.8**.

**Hand-off.**

- **In**: push into the ripple's last jammed gate. `xf({s: lp(1, 6, ei3(e)), ox,oy: S_RIPPLE.gate4(), a: 1 −
  eio3(pr(e, 0.3, 1))})` over 1 s. The new scene fades in 0.6–1.2.
- **Out**: exports `failAt()`, the "Action failed" chip's screen position **with the camera scale applied** (and the
  scale itself). `tree` picks the chip up there.

**Techniques worth reusing.**

- A **cable as a triple `glowLine`** (outer 9 px light, inner 6 px dark, a 1.2 px highlight) reads as a tube.
- Tool name chips **ride under their own cable** (sampled at `pts[29]`), so they follow it on the pop.
- Every plug pops on the same frame: synchronicity is the message.

**Pitfalls.** `popAt` contains a vestigial `− 0.12·…·0` term. When exporting a point from a scene with its own 2D
camera, apply the camera (`(x − ox)·s + ox`). That is why `failAt` returns `k.s` too.

---

## 16. `tree`: "the call tree" (33_tree.js)

**Device and message.** The failed action becomes a question to an AI agent ("Is auser compromised?"). It has to ask
every tool: requests go out, it waits, partial answers come back, it asks again. The tree grows in three waves
(6 → 12 → 24 calls) while tokens, tool calls and time run in the corner. At the end, one small answer: "possibly · Low
confidence". **One question, dozens of tool calls.**

**Metaphor.** A fan-out call tree reads as cost. Requests (white dots) and replies (cool dots) travel at different
paces, giving a ping-pong rhythm. "partial" labels sit on first-round replies.

**Camera.** A 2D zoom about (120, 450) that **steps back once per round, on the beat**: scale 1.55 → 1.18 → 1.0, each
step eio3 over `ROUND[r] − 0.35 → +0.15`. Motivation: each round's new column must come into frame exactly when it
starts.

**Tempo.**

- `ROUND [2.0, 4.4, 6.8]` (2.4 s period), `ANSWER 9.0, L 12.6`.
- Requests stagger 0.04 s (round 0) or 0.02 s (later rounds). Replies arrive `0.55 + 0.45·hash` s later.
- Counters ramp tokens per reply over 0.3 s. Elapsed time is an illustrative scaled clock.
- Title at 9.6, **placed low** (`{y: 750}`) because the tree fills the upper frame. Hold **12.6**.

**Hand-off.**

- **In**: `prev` fades over 0.8 s. The "Action failed" chip is redrawn at `S_PLUGS.failAt()` at its old scale and
  travels to the agent's question position, mapped **through this scene's zoom** (`(AG − o)·s + o`) with its scale
  going `f[2] → 1`. At 0.5 s its text **decodes** into the question. The chip is the carried object; text morphing via
  `decode` changes its meaning.
- **Out**: a hub fade.

**Techniques worth reusing.**

- Bézier edges drawn progressively with a travelling dot. The explicit cubic `bz(t)` matches
  `bezierCurveTo(mx,P.y, mx,B.y, …)`, so the dot rides the drawn curve exactly.
- Right-rail counters: three stacked readouts (label + icon + `num`) at x 1504.

**Pitfalls.** The time readout is a scaled clock: say so in the notes. Round 2 has 24 leaves at 22.5 px pitch, so
they are drawn as dots, not chips (crowds are texture).

---

## 17. `calendar`: "the renewal calendar" (41_calendar.js)

**Device and message.**

- The ring's dot is the first renewal on a three-year calendar of 36 month tiles laid on the floor.
- A NOW marker ticks month by month (a steady beat). Every renewal lands as an accent, lifts a small paper stack (RFP,
  negotiation, legal, PO) and **lights the months before it** in amber, while the negotiation is open.
- Three big renewals converge in four months, boxed in the break colour.

The message: **many contracts, always a renewal**.

**Metaphor.** A floor calendar is "time as territory". Amber months are people at work. The paper stacks rising on
springs are the paperwork.

**Camera.** Orbit keys:

- `A {t: first tile at the dot's height (−0.62), d:2.2, p: π/2 − 0.001, f:1150}`: top-down on the first renewal.
- `B {t:[−0.35,0,0.35], d:13.6, p:0.86, y:−0.1, f:1250}`.
- Log-space distance, eio3 over 1.0–3.0: a **crane out**.
- Then a slow drift (target x −0.35 → 0.35, yaw −0.1 → 0.08) to L.

**Tempo.**

- `M0 2.0`, `DM 0.24 s per month` (the beat). Month 36 is reached at 10.64.
- `LEAD 4` months of negotiation. Stacks spring in (`sp(·, 1.6, 0.75)`, 0.05 s per sheet).
- The convergence box fades in once the marker passes the cluster's last month (month ~5.3–6.6 with the default cluster, ≈ 3.3–3.6 s).
- Title at 8.6 (low, `{y: 750}`). Hold **13.2**: almost every month lit, counters "Contracts" and "Months with a
  negotiation open n / 36" in the right rail.

**Hand-off.**

- **In**: `pushIntoDot`. The first renewal dot is drawn at `max(3.6, 56·2.2/dist)` (exactly 56 px at the start) and
  its colour eases **orange → amber** over 1.0–2.0: the attack's dot becomes a renewal (a colour hand-over).
- **Out**: exports `lastRenewal()`, the screen point of the final renewal's dot at L. `threads` launches a "Support
  case" chip from there.

**Techniques worth reusing.**

- **Floor tile labels via a tiny local affine** (`lab`, `lu`, `lv` 0.01 world apart). The year is shown on January
  only.
- The NOW marker is a `glowLine` along the current month's front edge.
- **Lit-window accumulation**: each month's glow is the sum of ramps from every contract whose window covers it.

**Pitfalls.** The NOW marker disappears after month 36 (`nm < 36`), so the hold has no marker. That is intentional:
the clock has run out. Sort tiles by z (far to near) so the paper stacks overlap correctly.

---

## 18. `threads`: "the threads" (42_threads.js)

**Device and message.** A renewal opens a support case, and the case becomes five: five chat threads side by side,
one per support desk. **The same request lands in all five at the same height** (an echo across the columns), and the
SOC pastes the same answer into each, column by column. **One issue, five support cases, no single owner.**

**Metaphor.** Chat columns are instantly legible. The echo across columns is the waste. SOC bubbles are one colour
(the same team in every thread, on the right); desk replies are in each vendor's hue on the left.

**Camera.** Locked off. The header comment says "the camera tilts up with the threads", but `scroll()` returns 0: the
motion is the chat itself (newest at the bottom, oldest pushed up and clipped).

**Tempo.**

- Messages at `1.6, 2.7, 3.6, 4.4, 5.1, 5.7, 6.2, 6.6`: intervals 1.1 → 0.4 s, **faster and faster**.
- `lag(k, m)`: SOC pastes 0.09 s per column (visibly by hand, left to right); desks answer almost at once (0.05 s per
  column + 0.12 s jitter).
- Bubbles pop up with a 16 px rise (eo3, 0.25 s).
- Footer chip at 7.2, title at 7.8. Hold **11.2**.

**Hand-off.**

- **In**: `prev` fades over 0.7 s. A "Support case" `tchip` flies from `S_CAL.lastRenewal()` to column 0's header
  (eio3, 0.1–0.9).
- **Out**: crossfade into `onboard`.

**Techniques worth reusing.**

- A column clip (`rect` clip) with bottom-anchored stacking, so chat scrolls naturally without a scroll variable.
- Per-column lag functions create echoes and canons from one message list.

**Pitfalls.**

- **Carried chip pop**: the chip is drawn only while `u < 0.9`, and column 0 fades in from 0 starting at 0.9. The
  chip vanishes on one frame while its destination is still invisible. Overlap the two: fade the chip out over
  `0.8–1.0` while the header fades in from `0.8`.
- **Palette deviation**: teal here means "the SOC" (a meaning), against the part 1 rule that teal is only ambient
  light. Pick another neutral or accept it consciously.
- The stale camera comment shows that header comments must be updated with the code.

---

## 19. `onboard`: "the long onboarding" (43_onboard.js)

**Device and message.**

- A new analyst's first months as a timeline: one bar per console or query language, each filling in turn.
- The camera pans along it and keeps panning (**the length of the pan is the message**), then stops hard at month
  eight.
- It pulls back: the one senior analyst who knows every console is linked to six of them. In one beat the senior
  walks out and the links snap.

The message: **months to productivity, knowledge held by a few**.

**Metaphor.** A Gantt-like learning bar is time made spatial. Amber fill means learning by hand; warm white means
learned; knowledge that walked out goes dark.

**Camera.** A 2D pan that keeps the head at x 1100 (`camX = max(0, head − 1100)`), then a pull-back to fit the whole
timeline (`zoomAt` 1 → `(1600 − X0 − 80)/(TOTAL·WX + 120)`) with the pan returning to 0, eio3 over 8.7–10.0.

**Tempo.**

- `P0 1.6 → P1 8.4`: **linear** (`weekAt` has no easing; "a steady, laborious pace").
- `STOP 8.4` is a hard stop: the green bar appears in 0.15 s.
- `PULL 8.7–10.0`. The senior appears 9.8–10.3. Title 9.6.
- `EXIT 10.9`: the senior leaves right with `ei3` (accelerating) in 0.45 s; links snap 11.25–11.5.
- Hold **13.6**.

**Hand-off.** **In**: `prev` fades over 0.8 s, and the scene fades in 0.6–1.1. **Out**: crossfade into `dossier`.

**Techniques worth reusing.**

- **Pinned labels with a sliding timeline**: clip the timeline to `x ≥ X0 − 12` and draw the row labels after the
  clip, so the track slides under them.
- Contrast-aware text on bars: dark text once the fill passes 35 %.
- A rider avatar on the progress front ("New").

**Pitfalls.**

- The cross alpha contains a `· 0` vestige.
- QA flagged 10 px text at the very start, from the previous scene's chat labels during the crossfade. Crossfades
  inherit the previous scene's small text.

---

## 20. `dossier`: "the dossier" (44_dossier.js)

**Device and message.** Looking straight down at a dark desk. An audit request slides in ("Show the full
investigation of incident N, end to end."). An empty folder waits with eight slots, one per tool. Pages arrive from
all four edges on a beat, each in its own format:

- **stamps** "Access Requested" slam onto three of them;
- **two slots stay empty**: "Retention expired".

Then stillness over an incomplete file: **one audit question, eight tools**.

**Metaphor.** Physical paperwork: a folder, pages with distinct layouts (table, log, list, mail, JSON, steps) and
distinct timestamp formats (a callback to `board`), red stamps and red dashed empty slots (a callback to `fog`).

**Camera.** Top-down lock-off, then a very slow push 1 → 1.05 about (1056, 500) over 5.6 → L ("stillness" with a
breath of motion).

**Tempo.**

- The request slides 0.6–1.2. The folder fades 0.3–0.9.
- Pages every 0.4 s (1.4 … 3.4), each landing in 0.42 s (eo3) with rotation settling.
- Stamps at 4.0, 4.35, 4.7: scale 1.5 → 1 in 0.16 s, alpha in 0.06 s (a slam).
- Missing slots at 5.1, 5.4. Title 5.9 (`{y: 140}`). Hold **9.8**.

**Hand-off.**

- **In**: `prev` fades over 0.7 s. The desk fades in 0.2–0.7 and **paints its own full-frame radial background** over
  the backdrop.
- **Out**: `results` lifts this frame off (`dy −260·ei2`) and fades it.

**Techniques worth reusing.**

- **Stamp slam**: overshoot scale (1.5 → 1) plus near-instant alpha plus a slight rotation.
- **Arrivals from screen edges**: `from: [dx, dy]` unit vectors × (1100, 900), with rotation proportional to the
  remaining distance.
- **Visual callbacks**: elements that reuse earlier scenes' grammar tie the film together.

**Pitfalls.** Full-frame backgrounds inside a scene must be drawn inside the scene's alpha, here
`withAlpha(pr(u, 0.2, 0.7))`, or they cut over the crossfade.

---

## 21. `results`: "the ceiling" (50_results.js)

**Device and message.**

- The dossier's pages lift off and pieces of every scene rain down (packets, triangles, break bars, pages, orange
  attack dots) onto four columns: time to detect, time to respond, effort, cost. They rise.
- Beside them, SOC maturity is a five-level gauge. It climbs slowly, pushes harder, and **strikes something it could
  not see at level 3**: the ceiling appears where it hit, the levels above lock, and the gauge keeps pressing against
  it.
- The readouts flicker to "?" ("None of it measured end to end").
- Black. Then the opening image: one alert, the next morning.

**Metaphor.**

- Burdens fall from above (rule 6), so the columns are literally made of the film's pieces.
- An invisible ceiling revealed on impact.
- Question marks are the absence of a baseline.

**Camera.** `cam3([0.4, −1.5, −16.5], 0, 0, f, 800, 572)`:

- level, with a **lens shift** (principal point at y 572), so verticals stay vertical and the set sits low;
- a slow **zoom** (f 1150 → 1185), not a dolly, over 1.0 → HIT.

**Tempo.**

- `RAIN 1.0–8.4`: the piece rate is `2 + 26·x^1.6` per second, a crescendo. Each piece falls 0.55 s with gravity.
- Maturity:
  - slow climb (eo2) 2.0–7.4;
  - **hard push** (ei3) 7.9 → `HIT 9.7`;
  - recoil `0.22·sin` over 0.45 s;
  - then **keeps pressing** (0.05 amplitude, 1.3 s period).
- At HIT: a bar flash, shock arcs running both ways along the ring, locks on the upper levels, a "Ceiling" chip.
- Three sequential headlines at the same spot (`mtext` with t0/t1 pairs): 2.8–6.2, 6.5–9.4, 9.8–.
- `Q 12.4`: readouts decode to "?". `BLACK 14.5–15.2`. `PING 15.5`.
- Holds:
  - **10.75**: the ceiling struck and locked, headline "A ceiling on maturity."
  - **13.6**: question marks and "None of it measured end to end".
  - **18.7**: one alert on black, "Alert · EDR · 09:14:08" decoded.

**Hand-off.**

- **In**: `prev` translated up `260·ei2` and fading over 0.2–1.0: the pages lift off. The scene fades in 0.5–1.0.
- **Out**: exports `pingT = L − PING`, the alert's own pulse clock at the last frame. `act2` carries the dot with
  `T + pingT`, so its pulse never jumps.

**Techniques worth reusing.**

- **Cylinder columns**:
  - `hull()` silhouette;
  - side gradient across the width (dark edges, lit band left of centre);
  - vertical light falloff;
  - a specular line;
  - **front and back rim arcs split by `sin(t) ≤ 0`** (back arcs only for glass).
- **Accumulation from a precomputed event list** (`PCS`): heights are a function of how many pieces have landed by
  `u`, so rain and growth are coupled and seekable.
- **A gauge with a revealed limit**: before impact the track is open; after it, a dotted locked run in the break
  colour, a `sectorGlow`, and lock icons beside the level names.
- `decode('?', …)` to flicker numbers into uncertainty.

**Pitfalls.**

- The pressing oscillation continues through the holds (by design it reads as "still pushing"). The deck freezes the
  frame anyway.
- The black uses `withAlpha((1 − blk)·…)` around everything except the final ping, so the ping is not affected by the
  fade.

---

## 22. `act2`: "the gallery switch" (60_act.js)

**Device and message.** The standard divider between the film's big parts:

1. The camera draws back out of the frame we were watching. Its edges turn into a lit rim: **it was a screen all
   along**, and a dark hall opens round it, with screens on a curved wall in story order, standing on a turntable of
   dotted rings.
2. The gallery turns, fast, to the next screen. The part's last object (the alert) **leads the move across the gap**.
3. The new screen powers on with a teal edge sweeping left to right, and the part's title rises on its face.

The message: **where we are in the story, and that we are moving on**.

**Metaphor.** A gallery or control room of screens: parts are exhibits. The turntable and floor reflections sell the
space. Teal power-on introduces part 2's colour.

**Camera.** `hallK(phi, d, p) = {t: point on the arc at screen height, d, p, y: phi, f: 1150}` via `orbitCam`.

- **Pull back**, `PULL [0, 2.6]`: `d = FILL + (27 − FILL)·wind(e, 0.02)`. A tiny push **in** comes first (the
  wind-up), then the draw back. Pitch 0 → 0.07.
- **Turn**, `PAN [2.25, 3.7]`: `phi = lp(P0, P1, wind(g, 0.06))` winds up against the turn, plus a **swell**
  `3·sin(π·eio2(g))` (the camera breathes out mid-turn so the hall reads).
- `ACT.FILL = F·W/1600 = 11.5` is the distance at which a 16-unit screen exactly fills the 1600 px frame.

**Tempo.** `L 5.4`. The carried object flies `FL [2.4, 3.55]` (a cubic Bézier off the old screen, 5 units in front
of the wall, onto the new screen at (800, 610)). Power-on `POW [3.05, 3.85]`, title `TT 3.75`, tag decode from 3.65.
Hold **5.4**: hall view, old screen dimmed with its nameplate, new screen lit with "Part 2 / The modern SOC" and the
tag.

**Hand-off.**

- **In**: first frame = `results`' last frame. The camera is at `d = FILL`, square-on. The current screen's face draws
  `backdrop()` plus `o.face(u)` (the alert label). The rim alpha is `cl((d − FILL − 0.02)/1.2)`, so it is **zero at
  full frame**. The carried dot is drawn at `max(4.6, 7·FILL/(Z + 0.06))` (exactly 7 px at full frame) with clock
  `T + S_RESULTS.pingT`.
- **Out**: exports `hold() = camK(L)`, `state`, `rest`, `P1`, `carryEnd`. `soc` pushes from `hold()` into screen 1
  until it fills the frame.
- Reuse for part n: `makeAct(n − 1, {face, carry, tag})` plus a name added to `ACT_NAMES`. Screens for unnamed parts
  stay dark ("more to come").

**Techniques worth reusing.**

- **`actFace(cm, k, fn, clip)`**: draw any 1600 × 900 frame onto a 3D screen (affine about its centre via `planeXf`,
  clipped to the projected quad). The whole film can be rendered **on** a screen in the hall.
- **Floor reflection**: mirror the screen quad (`y → −y`) and fill it with a gradient that fades away from the wall,
  plus faint mirrored rim lines.
- **Ghost-rim speed smear**. When the yaw speed (a central difference of `camK`) exceeds 0.25 rad/s, draw the screens'
  rims from 4 earlier cameras (`ku − 0.018·i`) with decreasing alpha. It is cheaper than re-rendering the whole hall.
- **Comet trail** for the carried object: 12 samples of its past path through the current camera.
- **Power-on sweep**: clip the face to `x < 1600·sweep`, then draw a teal gradient edge and a bright 6 px line at the
  sweep front.
- `restClock(u, [L], 0.7)` drives the turntable and the carry pulse, so the hold is at rest.

**Pitfalls.**

- `actFace` is exact only when the screen is square-on. At an angle the affine drifts at the edges, which the clip
  hides.
- Screens with `Z < 0.5` are skipped (`q[2] < 0.5`) to avoid inverted quads when the camera is near the wall.
- One extra unlabelled screen is drawn beyond the last named part (`N = max(names + 1, upto + 2)`) so the wall
  continues.

---

## 23. `soc` + `socResp`: "one fabric" (61_soc.js, split by `splitScene`)

**Device and message.** The same alert as part 1's last frame, the next morning, in a modern SOC. It is one
continuous shot with the alert as protagonist, cut into two deck items at its middle hold.

- **Enter**: push into the gallery screen. The alert glides back to its source (Endpoint), one of seven sources whose
  data flows in from the left, each in its own shapes and tints (its own format).
- **Stitch**: the lanes braid (the weave) and run through a teal gate. Every record comes out the same shape and
  colour, on one fabric (one data model). The alert's user name, in EDR's format, **decodes** to the one name every
  source now shares. HOLD.
- **Create**: the camera cranes up to the AI, a teal lens over the fabric (the defender's answer to part 1's orange
  agent). A wind-up, then it scans. Alerts lift out of the fabric into a few incidents, the attack's four alerts snap
  together into one, and the count falls from 11,482 alerts to 38 incidents.
- **Rank**: two small incidents (a phishing mail, an exposed storage setting) are recognised as the same attack and
  pulled in, making one holistic incident. Every incident takes its place in a ranked column with a score gauge, the
  attack at the top. HOLD.
- **Respond**:
  - The attack comes forward and opens into its story, left to right: mail, endpoint, identity, VPN, cloud.
  - A teal trace runs back from the cloud to the endpoint and locks on the root cause.
  - The AI proposes five actions as dashed teal rings with action chips. Part 1 closed four of these; the fifth never
    closed.
  - The camera's slowest move pulls back: **the analyst has been watching**. They approve. The approval travels from
    the analyst to the middle of the chain and outward, **each fence closing as the approval arrives**. HOLD.

The message: **machine speed, with people in charge**.

**Metaphor.**

- A loom/fabric: many coloured threads braided into one cloth.
- A gate (a portal of light) as normalisation.
- A lens as AI.
- Incidents as glass discs whose member alerts are linked into one story.
- A ranked column as prioritisation.
- The fences return from `plan` (callback), closed this time.
- The analyst figure from `estate`/`wall` returns, now in control.

**Camera.** Orbit keys via the hall's `orbitCam`:

- `in {t:[−16.4, 0.9, 4.2], d:17, p:0.56, y:0.2}`
- `h1 {t:[−14.2, 1.1, 4.4], d:19.5, p:0.6, y:0.16}`
- `lens {t:[−2.6, −4.6, 4.5], d:15.5, p:0.26, y:0.2}`
- `h2 {t:[2.6, −5.3, 4.4], d:18, p:0.2, y:0.1}`
- `resp {t:[11.8, −3.35, −6.5], d:10, p:0.06, y:0.03}`
- `fin {t:[9.354, −2.3, −6.17], d:11, p:0, y:−0.172}` (finely tuned so analyst and chain compose)
- All with f 1150.

| time (s) | move | motivation |
|----------|------|------------|
| 0–1.6 | portal push into gallery screen 1 (hall d: hold → FILL, pitch → 0) | enter part 2 |
| 1.2–8.0 | track along the alert's lane (in → h1, eio2) | follow the protagonist to the gate |
| 8.15–11.15 | crane up to the AI (h1 → lens, eio3) | the lens is the next actor |
| 11.15–13.5 | creep (d 15.5 → 15.0) | the scan and the snap |
| 13.5–16.05 | back a little (lens → h2) | the ranked column needs room |
| 17.55–19.85 | push in: it comes forward (h2 → resp) | the response is about one incident |
| 22.15–30.0 | **the slowest move** (resp → fin, 7.85 s) | reveal the analyst, and everything at once |

**Tempo.** These are derived constants. Event times are scheduled in **flow time** and converted back to real time.

- `flow(u) = restClock(u, HOLDS, 1.2)`, the world clock that rests at holds.
- `uOf(w, holds)` inverts it by 40-step bisection.
- `RISE = uOf(WRISE, [H1]) ≈ 11.45` is when the alert reaches the lens.
- Then:
  - `GRP = RISE + 2.05 ≈ 13.5` (grouping)
  - `RANK ≈ 14.45`
  - `H2 = RANK + 2.9 ≈ 17.35`
  - `GO2 ≈ 17.65` (the attack comes forward)
  - `UNF ≈ 19.15` (unfolds into the story)
  - `TRACE ≈ 20.85`
  - `PULL ≈ 22.15`
  - `PROP ≈ 23.05` (proposals)
  - `APPR ≈ 26.55` (approve)
  - `DONE ≈ 27.0`
  - `SHUT(j) = DONE + 0.16·|j − 2|` (fences close outward from the middle)
  - `TTL ≈ 27.65`
  - `L ≈ 30.15`
- Wind-up before the scan: the lens shrinks 12 % over `SCAN − 0.45 → SCAN` (`SCAN = RISE − 0.85`), then the scan cone
  and a pulse ring run across the fabric.
- Fast moments: alerts lifting (0.9 s arcs with glow trails), the snap flash, the approval ripple (0.16 s per
  fence).
- Slow moments: the lane track, the crane, the final 7.85 s pull-back.

Holds:

- **H1 8.0**: seven labelled sources, the weave, the gate, the hero chip decoded to the shared name, the callout
  "One data model". The `soc` deck item, first mark.
- **H2 17.35**: the ranked column with score gauges, the attack on top, the counter "11,482 alerts → 38 incidents",
  callouts for incident creation and risk ranking. The cut between `soc` and `socResp`.
- **L 30.15**: the analyst at the console, "Approved by the analyst", all five fences mint, links cut, the callout
  "AI-assisted response", the title "Machine speed, / with people in charge." (`t1 = L + 99`: it never exits; this
  is the end of the film).

**Hand-off.**

- **In** (u < ENT):
  - `actHall` is drawn with the camera pushing from `S_ACT2.hold()` to `FILL` and pitch to 0.
  - Screen 1's `face` renders **this scene's world** with its own world camera (fading in 0.2–0.95), with
    `skipHero = true`.
  - The part title on the face **exits immediately** (`mtext` with `t1 = 0 / 0.04`) and the tag fades over 0.1–0.45.
  - The hero alert is drawn in hall space (`actPt(1, lx, ly, 0.06)` → `hcm.P`), lerping from under the title
    (800, 610) to its source in the face's frame. Its radius blends from the carry radius to the world radius, and
    its clock is `heroT(u) = S_ACT2.rest(S_ACT2.L) + S_RESULTS.pingT + flow(u)`: **one continuous pulse across
    results → act2 → soc**.
- **Cut**: `splitScene(S_SOC, [S_SOC.marks[1]], ['soc', 'socResp'])` cuts on the H2 hold, so the frames either side
  are identical.
- **Out**: the end of the film.

**Techniques worth reusing.**

- **Braided threads**: three Bézier threads per source with crossing end rows (`r = (3i + 4t + 1) % 9`), and an
  arc-length table per thread (`thAt(T, d)`). Records ride the threads at constant speed `V`.
- **Normalisation as a shape and colour change at a gate**: before the gate, a per-source `shape()` (square, triangle,
  diamond, bar, ring, plus, hexagon) in the source tint. After it, a uniform dot with a teal flash on crossing. Alerts
  carry a pulsing ring.
- **Text decode as normalisation**: the hero chip switches from "WS-0142\auser" to the shared form exactly when it
  crosses the gate (`gu = uOf(…)`).
- **Lens/AI device**: a particle ring, a turning tick scale, a beating core, a scan cone (`hull` of the lens ring and
  the floor ellipse, gradient fill) and a pulse ring on the floor.
- **Incident cells**: a glass disc, members placed round a circle, a link ring drawn progressively (`lk`), extra links
  for members pulled in later, a `gauge` showing the score once ranked, and the score label left of the disc.
- **Rank hop**: cells move to their slots with a `−0.5·sin(πe)` lift (a hop), staggered by rank.
- **Response chain**:
  - an orange path with particles, cut into dashed lines with a widening gap once both ends are contained;
  - a teal root-cause trace running right to left (back in time) with lock-on brackets;
  - proposals as dashed teal rings that sweep shut as mint `gauge`s;
  - labels switched to past tense via a regex map ("Block" → "Blocked").
- **Causality made visible**: the approval line travels from the analyst's chip to the middle node, then outward along
  the chain. Each fence closes on arrival (`SHUT(j)`).
- **Performer animation**: `analystFigure(…, {turn, lean, breath: flow(u)})`.
  - The head follows the proposals left to right (`turn −0.55 → 0.6`), comes back, and the analyst leans in to
    approve.
  - Breathing runs on the rest clock, so it stops at holds.
  - The rim key light shifts orange → mint as the fences close.
- **`callout` with an accent colour parameter** (teal in part 2). It accepts a pre-projected point and uses a 50 px
  edge margin.

**Pitfalls (some visible in the latest revision).**

- The fences originally all closed at once after approval. They now close **when the approval reaches them**
  (`SHUT(j)`) and links cut only when both ends are closed: cause before effect.
- Non-attack incidents originally faded only partially (linear 60 % + 28 %), leaving ghosts behind the response. They
  now fade fully with `eio2` over 1.2 s.
- `analystFigure` gained `turn`, `lean` and `breath`. Breath must be fed a resting clock, or the figure moves during
  holds.
- `path3` and `ok(p)` (Z > 0.4) guard every world polyline. Fog is by depth (`(82 − Z)/50`).
- The hero is skipped inside the face world during the entrance (`skipHero`) and drawn once in hall space. Otherwise
  it appears twice.
- The callout HUD gate (x < 480, bottom > 812) and edge fade are inherited from `threat`.

---

## 24. `tower`: "the tower" (`LIB.tower` in library/04_m_tower.js, split by `splitScene` in example/tower/src/99_main.js into `intake`, `engines`, `actions`)

A solution scene built on the skill's engine as a test of the skill (source: `library/04_m_tower.js`; `example/tower`
cuts it into three deck items): 46 s, four holds, one continuous shot.

**Device and message.** A platform's data pipeline as a glass tower on a round plaza. Data rises: the sources stand
round its foot, the data lake is the stratified base (one disc per dataset), the engines are lit floors round a glass
core, automation is the crown. The message: every source in, one data model, dozens of engines on one data set, and
from data to action. The length of the crane is the message of the engines: floor after floor, more than the eye
expects.

- **Open**: a macro on one endpoint in the agent district; its event pulses (the protagonist, the film's 09:14 event).
- **Collect**: pull back and crane up to the plaza: agent streams along the ground, agentless arcs falling from cloud
  tiles above, on-premises feeds gathered by a collector box into one stream; all flow into the base. HOLD 1, with three
  district callouts.
- **Parse**: push in to the intake: the protagonist's raw record as a glass card. A squeeze (the wind-up), then the
  fields that don't matter are cut away and fall as dust; the card's height collapses.
- **Model**: the kept field names `decode` one by one into data-model names; the record drops into its stratum.
- **Query**: a query line types; a beam pierces every stratum at once and lights a match in each. HOLD 2.
- **Rise**: the protagonist rises in the core; the camera cranes with it, turning a little; each floor lights as it
  passes and the engines that see it fire beams into it; the issues it raises orbit it with a count.
- **Reveal**: the slowest move, a pull back to the whole lit tower; one callout per floor, alternating sides. HOLD 3.
- **Crown and act**: the issues fly up from the floors into one case at the crown, its services light, the analyst
  approves; three mint actions fall outside the tower back to where the data came from (endpoint, identity API,
  firewall) and land with checks. HOLD 4, with one callout naming the crown's services.

**Camera.** Orbit keys (`macro`, `plaza`, `intake`, `strata`, `tower`, `crown`, `fin`) mixed by a piecewise `camK(u)`;
the rise follows a key computed from the protagonist's height (`riseK(u)` targets `heroY(u)`), so the camera and the
protagonist can never drift apart. The world's y is up-negative: floors at `FY(i) = −4.4 − 1.95 i`.

**Tempo.** Calm streams at hold 1; a wind-up and snap at the cut; staccato renames; a fast pierce; an accelerating
series on the rise (`heroY` eases in, so each floor passes faster than the last: `tempo.cjs` reads this stretch as
mostly fast, by design); the slowest move at the reveal; fast falls for the actions.

**Hand-over.** Enters with a cross-dissolve from the previous item's last frame (`prev` at alpha 1 − x, the world at
x, so u = 0 is exactly the previous frame); a chapter break. Inside, the three items share one shot (`splitScene`).

**Helpers worth reusing.**

- `floorT(i)`: the time the protagonist reaches a floor, by bisection on `heroY` (events tied to a moving object, not to
  the clock).
- `ghost(u)`: everything that isn't the subject drops to 0.3 alpha while the camera is elsewhere (the tower's rings
  crossed the headline at hold 2 before this).
- `frontArc(cm, R, y)`: the half of a ring nearer the camera, drawn bright in a second pass over a faint full ring.
- `stream(cm, pts, col, a, n, speed, seed, w)`: a bright path with records moving along it on the rest clock.
- Callouts alternating sides by floor index, so seven never stack; the crown's callout added only at the last hold.
- The record card: rows with `cut` flags and data-model names, height collapsing with clipping, dust from cut rows.

**Pitfalls it hit.**

- `ok3` received the array index as its `near` parameter inside `every()`, and the strata never drew (fixed in the
  engine; `failure-log.md`).
- Item ids over 8 characters overflowed the rail; renaming them left `hud.json` stale (both now checked).
- Facts that only appeared in motion (the crown's services during the crane): every fact needs a hold.
- The on-screen query first used an undocumented form; on-screen technical strings must copy documented syntax
  (`content-research.md`).
- The hero drawn over the record card: while the card is the protagonist, the dot hides.

---

## Cross-cutting patterns

### C1. Scene module shape and exports for neighbours

Each scene is self-contained and exports **only what its neighbours need, in screen space at the frame they need
it**:

| exporter | export | consumer | use |
|----------|--------|----------|-----|
| threat | `draw(L + u)` (continuation) | estate | keep the shot moving while it dissolves |
| estate | `frame(u, {tiles:'svc', boxA, a})`, `toolAt(name)`, `toolOnMap(name)` | open | tools lift off the map |
| ring | `ringFrame`, `pushIntoDot`, `RING` | open, wall, mirror, ripple, calendar | chapter map and portal |
| wall | `tray(u, ty)`, `SLOT`, `ORDER`, `TOOLS`, `TRAY_Y` | machine, board | the notes travel on |
| prism | `world(u, a, {cm})`, `CAM_B`, `DESK`, `box`, `floor` | plan, mirror | re-render with a new camera |
| mirror | `siloAt(i, u)` | fog | portal into the SIEM's store |
| fog | `trackPoints()` | layers | point-cloud morph |
| ripple | `gate4()` | plugs | portal into the jammed gate |
| plugs | `failAt()` → [x, y, scale] | tree | the failed action becomes the question |
| calendar | `lastRenewal()` | threads | a case drops out of the last renewal |
| results | `pingT` | act2, soc | pulse-phase continuity |
| act2 | `hold()`, `state`, `rest`, `P1`, `carryEnd` | soc | push into the new screen |
| threat, soc | `probe`, `probeK`, `anchors`, `pathPts`, `T` | tooling | layout and QA checks |

```js
const S_A = (() => {
  ...
  return { id: 'a', L, marks: [L], draw,
    // screen point of the object the next scene will push into, at THIS scene's last frame
    exitPoint() { const cm = camAt(L); return cm.P(OBJ) || [800, 450]; } };   // always a fallback
})();
```

Rule: if the scene ends with a non-identity 2D camera, apply it before exporting (`plugs.failAt` returns `[(x − ox)·s
+ ox, (y − oy)·s + oy, s]`).

### C2. The hand-off toolkit (every scene starts on the previous one's last frame)

```js
// a) portal push into a dot (from a hub): returns a radius-56 dot at (800, 450)
if (u < 1.0) { pushIntoDot(pr(u, 0, 1.0), () => prev()); return; }
//    ...and the new scene's first frame draws its first object as a 56 px dot at stage centre

// b) push into an exported point, overlapping the new scene underneath
if (u < 1.0) { const e = pr(u, 0, 1), q = S_PREV.exitPoint();
  xf({ s: lp(1, 7, ei3(e)), ox: q[0], oy: q[1], a: 1 - eio3(pr(e, 0.35, 1)) }, () => prev());
  if (u < 0.7) return; }                                       // start drawing the new world at 0.7

// c) tilt/crane in 2D: slide the old frame out, bring the new up from below
const e = eio3(pr(u, 0, 1.2)); if (u < 1.2) xf({ dy: -DROP * e }, () => prev()); else S_PREV.part(1e3, NEWY);
newWorld(u, rise = (1 - e) * 700);

// d) continuation: draw the previous scene PAST its end (camera keeps drifting, title exits)
if (u < 0.6) withAlpha(1 - eio2(pr(u, 0, 0.6)), () => S_PREV.draw(S_PREV.L + u));

// e) carried object: redraw the previous scene's object where it was, at its old scale, then move/morph it
const f = S_PREV.failAt(), e = eio3(pr(u, 0, 1));
chip(u < 0.5 ? 'Action failed' : decode('Is auser compromised?', u, 0.5, 0.5), lp(f[0], X, e), lp(f[1], Y, e), …);

// f) re-render the previous world with this scene's camera (crane through it), and exit its title yourself
S_PREV.world(S_PREV.L + u, 1 - pr(u, 0.6, 1.4), { cm: myCam(u) });
title(prevKick, prevHead, u, -10, 0.1);                         // t0 far past, t1 = 0.1 → it leaves upward now

// g) derive the new camera's first key from the previous scene's last camera (exact continuity)
const OVd = -CB.pos[1] / Math.sin(CB.pitch);
const OV = { t: [0, 0, CB.pos[2] + OVd * Math.cos(CB.pitch)], d: OVd, p: CB.pitch, y: 0, f: CB.f };

// h) fade through to the backdrop: chapter breaks (hubs)
if (u < 0.6) withAlpha(1 - eio3(pr(u, 0, 0.6)), () => prev());
```

Notes:

- The ring's header says fades happen only at chapter breaks. In practice, chapters B–D also crossfade (cap, tree,
  threads, onboard, dossier, layers), but always **while carrying an object across** (points, chips, a case). A
  crossfade with nothing carried reads as a slide change.
- **Size and position contract** for portals: the push ends on a specific object at a specific size (radius 56 at
  the centre). The receiving scene's camera at u = 0 must frame its first object at exactly that size; check it with
  arithmetic (`f·worldR/dist = 56`).
- **Overlap carried objects with their destinations.** Fade the carrier out while the destination fades in, never
  "carrier off at t, destination from 0 at t" (see the `threads` pitfall).
- **Phase continuity** for anything periodic: pass the previous clock forward (`T + S_RESULTS.pingT`, then
  `S_ACT2.rest(L) + pingT + flow(u)`).

### C3. Cutting long shots without changing a frame (`splitScene`)

```js
function splitScene(S, cuts, ids) {               // every cut must land on one of S.marks
  const at = [0, ...cuts, S.L];
  return ids.map((id, i) => ({ id, L: at[i + 1] - at[i],
    marks: S.marks.filter(m => m > at[i] + 1e-9 && m <= at[i + 1] + 1e-9).map(m => m - at[i]),
    draw: (u, prev) => S.draw(u + at[i], prev) }));
}
```

### C4. Keeping holds still

1. **Resting idle clocks.** Any idle motion (spin, beat, breath, particle drift, turntable) runs on a clock that eases
   to a stop at each hold and picks up after it. The C¹-continuous piecewise quadratic below gives zero velocity at
   the hold and recovers over `w` seconds.

   ```js
   function restClock(u, holds, w = 0.8) {
     let d = 0;
     for (const H of holds) {
       if (u >= H + w) d += w;
       else if (u >= H) { const y = u - H; d += w / 2 + y - y * y / (2 * w); }
       else if (u >= H - w) { const x = u - H + w; d += x * x / (2 * w); }
     }
     return u - d;                                   // slope 1 → 0 at H → 1 again after H + w
   }
   // schedule events in flow time, then find their real time for camera keys:
   const uOf = (w, holds) => { let a = w, b = w + 3; for (let i = 0; i < 40; i++) { const m = (a + b) / 2;
     if (restClock(m, holds, 1.2) < w) a = m; else b = m; } return (a + b) / 2; };
   ```

2. **Camera creeps that end in an ease.** Before a hold, interpolate only the distance (`dK(K.flaw, lp(7.2, 6.8,
   eio2(pr(u, 6.4, H1))))`). `eio2` ends with zero velocity exactly at the hold.
3. **World clock deceleration into the last hold** (`threat`): `u = U1 + (L − U1)·(x − x²/2)`, so moving agents
   arrive and stop instead of freezing mid-flight.
4. **Text exits are scheduled after the hold** (`t1 = H + 0.1`), so the first thing that happens after the presenter
   advances is an exit (exits are fast: 0.38 s).
5. **Known exceptions** to fix or accept: `prism` (lit-card cycle and clocks), `plan` 6.4 (attacker mid-ease),
   `results` (pressing gauge).

### C5. Camera keys and how they are mixed

```js
// orbit key: target, distance, pitch (+ looks down), yaw, focal length
function orbit(k) {
  const f = [Math.sin(k.y) * Math.cos(k.p), Math.sin(k.p), Math.cos(k.y) * Math.cos(k.p)];
  return cam3([k.t[0] - k.d * f[0], k.t[1] - k.d * f[1], k.t[2] - k.d * f[2]], k.y, k.p, k.f);
}
const mixK = (A, B, e) => ({ t: lp3(A.t, B.t, e), d: lp(A.d, B.d, e), p: lp(A.p, B.p, e), y: lp(A.y, B.y, e), f: lp(A.f, B.f, e) });
const dK = (k, d) => Object.assign({}, k, { d });               // creeps: change distance only
const logD = (d0, d1, e) => Math.exp(lp(Math.log(d0), Math.log(d1), e));   // big pulls feel even
const chase = u => ({ t: add(onPath(sAt(u)), [1, 0, 0]), d: 4, p: 0.1, y: 1.47, f: 1050 }); // a key that moves

function camK(u) {                                // piecewise by time; one comment per move = its motivation
  if (u < 0.9)  return dK(K.close, lp(2.1, 2.25, eo2(pr(u, 0, 0.9))));
  if (u < 3.4)  return mixK(dK(K.close, 2.25), K.wide, eio3(pr(u, 0.9, 3.4)));     // the reveal: slow
  if (u < WIND) return dK(K.flaw, lp(7.2, 6.8, eio2(pr(u, 6.4, H1))));             // creep into the hold
  if (u < GO + 0.55) return mixK(K.flaw, chase(u), eio2(pr(u, WIND, GO + 0.55)));  // swing in behind it
  ...
}
```

- Each segment starts from the exact value the previous one ended on. Write the start key as the previous segment's
  end (`dK(K.close, 2.25)`), never a fresh literal.
- Use `eio3` for big moves and `eio2` for creeps. Use `ei3` (accelerating) for pushes that **exit** into a portal.
- Never use pitch exactly `π/2`: use `π/2 − 0.001`.
- 2D equivalents:
  - `xf({s, ox, oy, dx, dy})`;
  - `{s, ax, ay, cx, cy}` as `translate(cx, cy)·scale(s)·translate(−ax, −ay)` (zoom onto a point and move it to a
    screen position independently);
  - the lens shift via `cam3(…, cx, cy)` keeps verticals vertical.
- **Every move has a reason.** The film uses each move type for one job:
  - pull-back = context;
  - push-in = "look closer";
  - crane = changing level of abstraction;
  - orbit = reveal depth (once);
  - whip = pressure;
  - chase = speed;
  - lock-off = inventory or facts;
  - creep = tension.

### C6. Fast versus slow, wind-ups and snaps

```js
const wind = (u, k = 0.12) => (u < 0.25 ? -k * Math.sin(Math.PI * u / 0.25) : eio3((u - 0.25) / 0.75));
// local wind-ups: a shrink, a dip or a flicker just before the event
const wu = Math.sin(Math.PI * pr(u, SCAN - 0.4, SCAN)) * 0.14;   // core shrinks 14 % then snaps back as the scan fires
const flick = u < BLOOM ? 0.55 + 0.45 * Math.sin(u * 47) * pr(u, BLOOM - 0.45, BLOOM) : 1;
const pop = 1 + 0.12 * Math.exp(-6 * t) * Math.cos(18 * t);      // damped overshoot on a snap
const slam = lp(1.5, 1, eo3(pr(u, t, t + 0.16)));               // stamp
```

- Fast moves (feeling) last 0.3–0.6 s: whips, dashes, bursts, snaps, the plug pop.
- Slow moves (fact) last 2–8 s: reveals and the final pull-backs. Each one-take scene ends on its slowest move.
- Exits use 0.38 s word exits or `ei3`; entrances use 0.7 s word rises or `eo3`.
- Accelerating schedules make crescendos: `DW` dwells, shrinking `WP` whips, a `2 + 26x^1.6` rain, message gaps
  1.1 → 0.4.
- Linear time is used on purpose for "laborious" (`onboard`'s pan) and "steady beat" (`calendar`'s NOW marker).

### C7. Alpha gates that prevent pops

```js
function withAlpha(a, fn) { const g0 = GA; GA = g0 * cl(a); if (GA > 0.003) fn(); GA = g0; }   // nested, multiplicative
if (a <= 0.003) return;                                        // every primitive starts with this
const ap = eo3(pr(u, t0, t0 + 0.35));                          // every appearance is a ramp, never a step

// edge fade and HUD gate for floating labels (callout)
a *= cl((Math.min(p[0], SW - p[0], p[1], SH - p[1]) - 70) / 60);
{ const x0 = ox >= 0 ? p[0] + ox - 12 : p[0] + ox - 330; if (x0 < 480) a *= cl((812 - (p[1] + oy + 48)) / 30); }

// text on a 3D plane: fade by projected size and by obliqueness
const px = size * Math.min(lu, lv), sn = |cross(U-O, V-O)| / (lu * lv);
a = cl((px - 9) / 3) * cl((70 - px) / 20) * cl((sn - 0.3) / 0.2);

// a rim that must vanish exactly at full frame
rimA = cl((camK(u).d - ACT.FILL - 0.02) / 1.2);
// depth-gated names: icons stay at the back, names don't
labA = d => cl((d - 0.8) / 0.25);
```

- Deliberate hard cuts (0.06–0.15 s ramps) are kept for impact: stamps, the hard stop at month eight, the ceiling.
- When a carried object is redrawn by the next scene, draw it at the **same** place, size and style the previous
  scene used (`toolOnMap`, `S_WALL.SLOT`, `failAt`) and cross-dissolve: never swap styles on the same frame.

### C8. Labels versus the deck HUD and the right rail

The deck draws chrome in screen space after the film:

- top-left chapter strip (y 14–44);
- **bottom-left title plate** (x 22 → title width + 30, y ≈ 824–886);
- bottom-right beat dots (x ≈ 1507–1578, y ≈ 856–886);
- an optional top-right mini-map (not used by the film).

The film's layout grid avoids these zones:

- **Title block** at (96, 140): kicker at y 86, below the chapter strip. When the subject fills the top of the
  frame, the title moves low (`{y: 750}` in `tree` and `calendar`: headline at 750, kicker at 696). It stays above
  y 812 so it clears the plate.
- **Right rail** (readouts): right-aligned at **x 1504 = SW − 96** (mirroring the left margin), stacked from y ≈ 96 to
  240, in the upper right, clear of the beat dots. The pattern:

  ```js
  const lw = line(label, 1504, y, Object.assign(mono(11, COL.grey, 2.5), { align: 'right', alpha: a }));
  icon(key, 1504 - lw - 12, y - 4, 13, COL.grey, { alpha: a });      // icon left of the label
  num(value, 1504, y + 46, { size: 40, weight: 300, align: 'right', alpha: a });   // fixed digit cells
  ```

- **Verdict chips** are centred at x 800 with a baseline of y 812–878. Centred, they clear both the bottom-left
  plate and the bottom-right dots.
- **Floating callouts** fade if their box would be left of x 480 and below y 812 (the C7 gate), and fade within
  50–70 px of any edge.
- **Labels kept in frame** while their anchor pans away: `min(xr + 10, 1480 − labelW)` (`fog`).
- **Small text at holds**: QA flagged 9–10.5 px text on holds (estate tags, prism and machine contents in transit).
  Keep held text at 12 px or more; transit frames may be smaller.

### C9. Z-sorting (painter's algorithm per frame)

```js
const order = items.map((it, i) => ({ i, z: (cm.P(it.p) || [0, 0, 0])[2] })).sort((a, b) => b.z - a.z);
for (const { i } of order) drawItem(i);                         // far to near
```

- Sort by **projected Z**, recomputed per frame, because the camera moves: tools, cone nodes, cards, wall panels,
  layers, hall screens, incident cells.
- Insert heterogeneous items into the same list (the wall's analyst figure at z 10.5).
- When two big groups interpenetrate, choose the order by comparing representative depths (`threat`: cone versus
  launch line; shields far first).
- Floors, grids, fog and haze come first. Labels and callouts come last (screen space).

### C10. Depth cues: fog, size and haze

```js
const fog = Z => cl((74 - Z) / 46);                             // alpha falls off with depth (soc: (82 - Z)/50, hall: (70 - Z)/40)
dot(p[0], p[1], 2.4 * 9.8 / p[2], col, al * fog(p[2]));         // size ∝ 1/Z, with a reference depth
const r = cl(0.075 * cm.f / p[2], 3.2, 7);                      // clamp so near objects don't balloon and far ones don't vanish
// horizon haze: project a far point straight ahead; paint a soft band there
const hy = cm.P([cm.pos[0] + 400 * Math.sin(cm.yaw), 0, cm.pos[2] + 400 * Math.cos(cm.yaw)]);
```

- Use texture crowds at low alpha and small size (`FAR` cells, noise points, ESTATE hosts), with the protagonist at
  full alpha, glow and pulse.
- Use floor light pools under objects (radial gradient ellipses) for grounding: tools, cards, columns, screens.

### C11. Projection safety

```js
const ok = p => p && p[2] > 0.4;                               // stricter than cam3's 0.05 near-plane
function path3(cm, pts, col, lw, a, glow) {                    // split a world polyline at bad points
  let run = []; const flush = () => { if (run.length > 1) glowLine(run, col, lw, a, glow); run = []; };
  for (const w of pts) { const p = cm.P(w); if (ok(p) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000) run.push(p); else flush(); }
  flush();
}
if (!poly(q)) return;                                          // poly() refuses quads with a null corner
```

### C12. Text and marks on 3D planes

```js
// exact for small things near the origin: an affine from three projected points
function onPlane(cm, o, ux, vy, s, fn) {
  const O = cm.P(o), U = cm.P(add(o, mul(ux, s))), V = cm.P(add(o, mul(vy, s)));
  if (!O || !U || !V) return; c.save(); planeXf(O, U, V); fn(); c.restore();   // fn draws in plane px with 2D helpers
}
onPlane(cm, [x, 0, z], [1, 0, 0], [0, 0, -1], 1 / 76, () => tchip('Host isolated', 0, 32, {...}));  // floor label
// per-run local affine inside a projected panel (short runs only)
const at = (lx, ly, fn) => { const o = P(lx, ly), ou = P(lx + 1, ly), ov = P(lx, ly + 1); if (!o || !ou || !ov) return;
  c.save(); planeXf(o, ou, ov); fn(); c.restore(); };
// whole 1600×900 frames on a screen: clip to the projected quad, affine about the centre
actFace(cm, k, () => drawWholeFrame(), true);
```

Keep labels on planes short: the affine is fitted at one point. Gate them by projected size and obliqueness (C7).

### C13. Cylinders, boxes and glass in 3D

```js
// cylinder: hull of the two projected rims; shade across the axis normal
const H = hull(bot.concat(top)), ax = sub(ct, cb), n = perp(normalize(ax));
const ds = H.map(p => dot2(sub(p, cb), n)), g = c.createLinearGradient(cb + n*min(ds), cb + n*max(ds));
g.addColorStop(0, '#0A1722'); g.addColorStop(0.3, '#2A3848'); g.addColorStop(0.5, '#354556'); g.addColorStop(1, '#081520');
poly(H); c.fill();
// rims: front arc solid, back arc only for glass (split ring points by sin(t) <= 0)
```

- Use `box()` for lit extrusions (top lighter, side darker, cool rims), `glassPoly(q)` for projected glass panels, and
  `glass()` for 2D cards (top-lit gradient, hairline rim, top highlight, optional hue tint pooling top-left).

### C14. Motion blur and speed cues

```js
// sub-frame accumulation (whip pans): n cameras across a shutter
c.save(); c.globalCompositeOperation = 'lighter'; const g0 = GA; GA = g0 / n;
for (let i = 0; i < n; i++) scene(u, camAt(u - (1 / 30) * i / n)); GA = g0; c.restore();
// ghost rims (fast turns of a big set): draw only outlines from earlier cameras
const sp_ = Math.abs(camK(u + 0.02).y - camK(u - 0.02).y) / 0.04;
const ghosts = sp_ > 0.25 ? [1, 2, 3, 4].map(i => [orbitCam(camK(u - 0.018 * i)), 0.16 * cl((sp_ - 0.25) / 0.6) * (1 - i / 5)]) : null;
// speed streak: a wide faint segment behind a fast mover
if (fast) glowLine([pointAt(s - 1.6), pointAt(s)], COL.orange, 6, a * 0.35, 2);
// comet trail: sample the past path through the current camera
for (let i = 0; i <= 12; i++) pts.push(cm.P(pathAt(u - 0.022 * i)));
```

The deck disables smear under reduced motion. Keep blur cues additive so the scene still reads without them.

### C15. Cached offscreen renders (rack focus, static sets)

```js
let BC = null;
function cache() {
  const cv = c.canvas; if (BC && BC.w === cv.width && BC.h === cv.height) return BC;   // key on canvas size (DPI)
  const sharp = mk(), blur = mk(), main = c, q = cv.width / SW, g0 = GA;
  const sc = sharp.getContext('2d'); sc.setTransform(q, 0, 0, q, 0, 0); c = sc; GA = 1;
  try { drawStaticSet(SETTLED + 1); } finally { c = main; GA = g0; }                    // always restore
  const bc = blur.getContext('2d'); bc.filter = `blur(${2.4 * q}px)`; bc.drawImage(sharp, 0, 0);
  return (BC = { w: cv.width, h: cv.height, sharp, blur });
}
// per frame: crossfade sharp/blurred by a focus envelope; draw animated parts on top, unblurred
ga(1 - f); c.drawImage(B.sharp, 0, 0, SW, SH); if (f > 0) { ga(0.62 * f); c.drawImage(B.blur, 0, 0, SW, SH); }
```

Use this only once the set has stopped changing. For depth of field on dynamic content, use `layer(fn, 'blur(…)')`.
Font-metric caches are cleared on `document.fonts` `loadingdone` (`WM.clear()`); offscreen caches rendered before
fonts load must be invalidated the same way.

### C16. Text that moves

```js
title(kick, head, u, t0, t1, { y });                 // kicker + ≤7-word headline; word rise 0.7 s, exit 0.38 s upward
mtext(s, x, y, { t0, t1, st: 0.055 }, u);            // sequential headlines at one spot: chain t1 of one to t0 of the next
decode(s, u, t0, 0.3, seed);                         // scrambled telemetry that locks left to right (also: '?' readouts)
num(fmtN(v), x, y, { align: 'right' });              // odometer-safe: digits in fixed cells, no jitter
n.ans.slice(0, Math.floor((u - t0) * 5.5));          // typing; cursor: Math.floor(u * 3.2) % 2
```

- Use `decode` to **change meaning in place**: the version bump, the failed action becoming a question, the user
  name normalising, the readouts becoming '?'.
- Use the `CODE` face (true monospace) only for fixed cells (split-flap). Labels use tracked sans (`MONO` is a role
  name, not a monospace face).

### C17. Determinism and precomputation

- Use `hs(i, j)` for all pseudo-random choices. Precompute geometry and schedules at module load: rows, spikes,
  cone nodes, agents, pieces, segments, threads, records.
- **Solve layouts backwards from the hero moment** (`TH0` in `open`: place the protagonist where the camera will want
  it when the event fires).
- Precompute arc-length tables for any path an object travels at a controlled speed (`LC`, `SEG`, `TH[].C`). Invert
  speed curves analytically where an event must coincide with a position (`tAtS`).
- Simulate queues and other stateful-looking behaviour as pure functions of `u` (`ripple.packet`).

### C18. Colour grammar helpers (meaning always has a shape)

| meaning | helper | shape cue |
|---------|--------|-----------|
| the attack | `attackDot(x, y, r, a, T, period)` | orange + radial glow + expanding pulse ring |
| a break | `cross`, `dashed`, a gap in a line, the break colour | an X, a dash or a gap |
| manual work | amber `glowLine`, avatar with glyph, typed text, cursor | a person's mark |
| works, contained | mint check, mint gauge sweep, green bar | a closed ring, a tick |
| automation / AI (part 2) | teal gate, lens, power-on sweep, callout accent | light, rings, sweeps |
| identity of tools | `iconTile(key)` + name (tools have no hue: `toolHue` → soft) | the icon |

Vendor hues (`VENDOR[]`) are used only where different products sit side by side (consoles, support desks), and never
for the attack.

### C19. QA hooks

- Export `probe(u, pts)`, `probeK(k, pts)`, `anchors()` and `T` (the derived timeline) so tooling can project world
  anchors and check framing, label collisions and HUD overlap without rendering.
- Run three automated passes per build:
  - a **seam check**: diff scene A at L against scene B at 0 (expect ~0 px);
  - a **hold check**: motion around each mark;
  - a **small-text and contrast audit** at holds.
- Keep header comments in sync with code: stale ones (`threads`: "camera tilts up"; `layers`: `PUSH`) mislead the
  next designer.

### C20. A checklist for a new scene

1. One sentence it proves, one ≤7-word headline, one device never used before in the film.
2. Name every event time as a constant. Derive the rest (`GRP = RISE + 2.05`), and schedule idle motion on a
   `restClock`.
3. Write `camK(u)` as eased segments, one motivation comment per move. End on the slowest move.
4. Decide the hand-off in (portal, push, tilt, continuation, carried object) and export what the next scene needs, in
   screen space at L.
5. A wind-up before every snap; exits faster than entrances; facts only in holds ≥ 3 s.
6. Gate every appearance with a ramp. Gate floating labels by edges and the HUD zone, and labels on planes by size
   and obliqueness.
7. Z-sort per frame. Fog by depth. Clamp projected sizes. Use `path3` / `ok` for anything near the lens.
8. Verify: seam diff ≈ 0, holds at rest, held text ≥ 12 px, no names that could identify the customer.
