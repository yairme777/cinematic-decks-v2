# The reference deck: study it before every new animation

One finished, reviewer-approved deck ships with this skill in `example/reference-decks/`. It sets the quality bar and
holds most of the devices that have worked. **Always open it before writing a treatment for a new film or part, and
name in the treatment which devices you are borrowing and from where.** Don't start a new style from a blank page.

It is a built artefact (a single self-contained HTML file), not source: study its look, tempo, structure and devices,
and lift code only by reading it. Copy no text from it into a new deck. It carries no customer's or vendor's name or
logo: it was anonymised before it joined the skill.

| File | What it is | Engine and harness |
|---|---|---|
| `soc-platform-deck.html` | A three-part SOC story for a security-operations audience: a welcome, the problem, the modern SOC, a modular platform, and "Securing AI" as an isometric software factory, then a closing work-in-progress item. 56 items | This skill's engine and harness (`window.deck`) |

Devices that passed review in earlier decks, which no longer ship with the skill, are kept at the end as recipes for
this engine: the functions, camera keys, sizes and timings to build them from. One of those decks left code behind:
the isometric investigation factory's kit (its renderer, gate builders and bot) runs inside `LIB.factory`
(`library/04_m_factory.js`) and the deck's Part 3, which tell a different story (an AI agent secured at every layer).
The investigation film itself is not shipped.

## How to study it without burning tokens

1. Open the file in a browser, or in Playwright with `channel='chrome'`. `window.deck.items()` lists the items and
   their holds, and you can seek by item id.
2. Shoot the holds (`scripts/deckshots.cjs DECK OUTDIR holds`) and tile them into one sheet (`scripts/tile.py`).
3. Look at the sheet, then at two or three frames at full size. Don't step through every frame.
4. To see motion, play an item in the browser, or take stills at 4 Hz over one transition.
5. Read code only for a device you will port (search the inline script by its function name).

## What to take from it

### `soc-platform-deck.html`: the house style at its most complete
- **Welcome:** the title and a presenter line, white with no plates, on the navy floor (`LIB.welcome` adds a logo row
  when a deck is built with `build_deck.py --logo FILE`).
- **Problem part:** a SOC's tool estate (tools by domain and category) as a map that lifts into the orbiting command
  centre, a morning in the SOC, and "why now". It is one continuous world with motivated camera moves; facts land in
  holds.
- **Part switches:** the standard gallery (`makeAct`), where the previous part's face sits on the old screen and the
  camera pushes into the new screen.
- **The data-pipeline tower:** one continuous shot cut into deck items. The protagonist record is parsed and renamed
  field by field, with a crane that follows it (see also `example/tower`).
- **The hive:** a modular platform as 53 use-case cells on one data lake, with graded hues per family, icons on every
  cell, the families in focus lit, and the rest ghosted.
- **"Securing AI" as a software factory:**
  - **The world:** three raised terraced floors (cognitive, integration and runtime layers) plus a SOC room, joined by
    lit ramps.
  - **The protagonist:** an AI-agent bot that passes gates which open for it or don't: Refused (red, a cross), Parked
    (amber, a pause) or allowed (white-blue, a check).
  - **Labels:** one capability plate per station, a 24 px name with its market term under it.
  - **The opening, "the world boots up":** a top-down view in which lanes trace themselves as light, then a crane down
    while the floors extrude, the equipment drops in, and the bot scans into existence.
  - **Performance:** stills are cached on a CPU canvas (failure-log V19).
  - **Use it for:** any process story (pipelines, playbooks, agent guardrails, supply chains).
- **The closing "work in progress" item** (`fwip`): the camera pulls back from the finished factory while lanes run on into the dark. New floors draft themselves as thin lit outlines with a scan line, unplaced equipment hovers, and one "In progress" plate appears. Use it to end a deck that is part of a longer series without implying the story is complete.

## Recipes from decks that no longer ship

These devices passed review in earlier decks that are not bundled any more. Nothing here is playable in the skill:
write each on this engine, as a new scene or as a library module (the contract is in `references/library.md`). Times
are seconds of film time; world sizes matter only as proportions.

### The isometric investigation factory ("From alert to verdict")
- A 293 s film with 67 holds from a deck that no longer ships; Part 3 of the reference deck and `LIB.factory` are now
  the factory references.
  - **The world:** an orthographic isometric slate world on a near-black ground, with cyan floor lanes.
  - **The protagonist:** a white robot with a blue visor glides from station to station.
  - **The gates:** turnstile, arch, breaker, firewall, vault, selector, gauge, register and locker. Each has open,
    closed and parked states.
  - **The rest:** outcome bays, verdict plates, long camera moves, and a wide overview of every zone.
- **Its kit ships inside `LIB.factory`** (ported once, failure-log V16), in the module's `KIT` closure: the orthographic
  renderer with its depth-sorted solids flush (`mcFlush`), the gate builders (`MCB_GATE`: the nine gates above, plus an
  approval desk and an endpoint; `MCB_GSTATE` sets most of them from a progress, 0 to 1) and the bot (`mcBot`).
- **To build an investigation film,** copy `library/04_m_factory.js` to a new `library/04_m_<id>.js`. The module is one
  closure, so nothing clashes at the top level, but register it under its own id and drop its `wip` registration (a
  second `libModule` call with an id that exists silently replaces the first). Keep the kit, the terrace extras and the
  still cache (V19); rewrite the journey (`JV`), the gate at each station, the holds, the views and the plates.
- **Avoid its weak points:**
  - 4–6 text plates per hold;
  - a small persona;
  - plates clipping as they animate in;
  - bold capitals;
  - the cream paper plan at its opening, which is off-style in a dark film (failure-log V5).

### The Atlas node map
One node map shared by every section, flown through by a perspective camera: the map is the table of contents and the
camera moves through it from section to section. **Use it for:** architecture, components and "what it is" stories.
Start from `LIB.path` (a network laid out once with `forceLayout`, its edges `curvePts` curves, its lit path a
`ribbonPath` ribbon) and `LIB.islands` (an estate on the floor, framed by orbit keys from above).

- **One world, one scene.** Write the map as one long scene and cut it into deck items at its holds with `splitScene`,
  as `LIB.tower` is cut. Each section only picks camera keys for its holds; every move between two sections is a flight
  through the same map. What is revealed, lit and active is a pure function of `u`.
- **The map lies on the floor** (y = 0). Seen from above with yaw 0, x runs right and z runs up the screen. Lay it out
  once, when the scene is built: by hand (a root card in the middle, the sections round it in story order, joined by a
  ring road) or with `forceLayout(n, edges)` scaled to world units.
  - **Nodes are solid cards:** a rounded rectangle sampled on the floor (6 segments per corner), projected with `cm.P`
    and filled with `glassPoly`. A big card (one the camera dives into) takes a flat fill: gradient glass on large
    polygons is slow (failure-log P2).
  - **Links are thick ribbons:** sample a soft curve on the floor between two card centres (the quadratic that
    `curvePts` makes on screen, with a bend of about 0.1), project the points, and draw them with `ribbonPath`. Give it
    a width function from each point's depth (the world width × f / Z), so a ribbon narrows with distance.
  - **Words go on the cards' plane** through `planeLabel`, so they lie in the map and fade before they shear.
- **Rules that passed review:**
  - A card shows its words only while it is lit (inside its own section) and wholly inside the safe area (8 px in from
    the frame, clear of the deck chrome in `CHROME`). Otherwise it is a silhouette: the card shape, with a rounded bar
    where each line would be (0.34 × the text size tall, 94 % of the line's width). A lit line too small to read (under
    about 15 px on screen) is left out, never drawn as a bar that reads as missing content.
  - No thin geometry: no shape under 4 px in either direction is drawn; ribbons are at least 8 px wide (trunk roads
    10 px) and fully opaque from that width. Check it at the holds and in flight frames.
  - The whole map appears early, as silhouettes (when the root's branches grow, in the first section), so every flight
    shows where it is going. Cards scale up from 0.92 as they fade in (0.7 s); ribbons grow from their start (about 1 s).
  - The map fades into the floor colour under the deck's chrome; no card runs behind it.
- **The camera:** orbit keys with the target on the floor, and one focal length for the whole scene (a long lens: the
  reference used 1700 px).
  - **Holds are face-on and still:** `p: Math.PI / 2 - 0.001, y: 0` (straight down; the 0.001 keeps the camera's basis
    defined, as in `calendar` and `plan`). The map is then an exact uniform scale, and nothing shears. A face-on key
    frames a set of cards whose box is w × h world units at `d = f · max(w / 1480, h / 760)`.
  - **In flight the map tilts and turns, never rolls:** tilt back from face-on (`p = Math.PI / 2 - 0.001 - tilt`) and
    turn the yaw about the target, both exactly 0 at the ends of the move and largest in its middle:
    `tilt = T · sin(π e)^1.4`, `yaw = Y · sin(π e)²`. Moves inside a section took 2.1–3.8 s, with T 26–42° (steeper for
    longer moves) and Y 6–12° on alternating sides. A flight from one section to the next took 2.3 s, with T 44° and
    Y 14°. Never more than 55°, and no smear. Every move ends at least 0.3 s before its hold; holds came 2.5–5 s apart.
  - **Zoom and pan on one curve.** At the least, move the distance in log space, `d = Math.exp(lp(Math.log(d0),
    Math.log(d1), e))` (as `mirror` and `calendar` do), and the target with `lp3`. The reference flew the van Wijk–Nuij
    path (below), which zooms out while it travels and back in as it arrives. Ease `e` with a quintic in-out and a small
    lead, so a move starts at once and never overshoots: `e = 0.85 · q(x) + 0.15 · eo2(x)`, with
    `q(x) = x < 0.5 ? 16 x⁵ : 1 − (2 − 2x)⁵ / 2`.
  - **Nested dives** are a portal push into a card (`references/camera-3d-cookbook.md`): fly to its centre and close in
    until it fills the frame (`d = f · W / 1600` for a card W wide). On the way its corners square off, its fill turns to
    the next scene's ground and its words fade, so the hand-over lands on a fully covered frame. Coming back out is the
    same move reversed. The reference took 1.5 s for a dive, 2.1 s for a dive that also crosses the map, 1.3 s back.

```js
// van Wijk–Nuij zoom and pan (rho 1.25) between two face-on views A and B, each { x, z, w }: the target on the floor
// and the visible world width (w = 1600 · d / f). Returns e => view; its key is { t: [x, 0, z], d: f · w / 1600, ... }.
function zoomPan(A, B, rho = 1.25) {
  const r2 = rho * rho, dx = B.x - A.x, dz = B.z - A.z, D = Math.hypot(dx, dz);
  if (D < 1e-6) { const S = Math.log(B.w / A.w) / rho; return e => ({ x: A.x, z: A.z, w: A.w * Math.exp(rho * e * S) }); }
  const b = (w, k) => (B.w * B.w - A.w * A.w + k * r2 * r2 * D * D) / (2 * w * r2 * D), r = v => Math.log(Math.sqrt(v * v + 1) - v);
  const r0 = r(b(A.w, 1)), S = (r(b(B.w, -1)) - r0) / rho;
  return e => { const s = e * S, u = A.w / (r2 * D) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0));
    return { x: A.x + u * dx, z: A.z + u * dz, w: A.w * Math.cosh(r0) / Math.cosh(rho * s + r0) }; };
}
```

### The four-storey building
Stacked stages as the storeys of one building, with the protagonist riding lifts from storey to storey. **Use it
for:** stacked stages (generate, deliver, ingest, detect and respond). Start from `LIB.factory`'s kit, copied as
described above: its solids (`mcBox`), its depth-sorted flush, the terrace extras (the ground pass `mcFloorDraw`, and
lanes and decals that carry a height: `mcLane`, `mcGlow`, `mcRingArc`), the gates and the bot. The camera is the kit's
view (`{ yaw, pitch, tx, ty, tz, s }`), fitted per hold with the module's `fitView`.

- **The building:** one storey per stage, stacked straight up: storey f stands at height f · H (the reference used
  H = 760 world units, stations 560 apart along a storey, slabs 34 thick under a roof slab 44 thick). Each storey is a
  slab with a back wall and a far end wall, its stations spaced across its width.
- **The flow:** the lane runs left to right on one storey and right to left on the next, so each storey ends at the
  corner where the lift up stands. On each storey the lane comes in from the lift below, passes every station and goes
  out to the lift up.
- **The lifts:** two, at the front corners: a shaft (four corner posts and a frame on top) and a car (a platform with a
  lit sill on the side it opens to). A car follows the bot while it rides, waits at the storey where it left it, and
  sets off for the next ride about 1.5 s ahead of it (a 1.1 s move).
- **Layers, drawn bottom to top.** The camera always looks down, so a higher storey may cover a lower one, never the
  reverse. Each storey is drawn as its slab, its lanes, then its solids: tag every solid with its storey while you build
  it, and give `mcFlush` a filter so it draws one storey at a time (the factory sorts all its solids in one pass). The
  bot belongs to the storey it stands on, and to a front layer while it rides a lift; the front layer (the lifts and a
  riding bot) is drawn last. The shafts are a layer of their own that shows only in the cross-section and while a lift
  runs (fading in from about 0.9 s before a ride and out from 0.2 s after it, over 0.6 s each), never as bars across a
  close view.
- **The cutaway:** the storeys above the one in view fade out, so its back wall stays in sight. Draw a fading storey
  whole into an offscreen layer and lay it down at its alpha (`layer(fn, null, alpha)`: the kit draws on `c`, so its
  solids land in the layer), so its solids never show through each other. A storey that arrives fades in over 0.75 s and
  is in before the bot steps off the lift; one that leaves fades out over 1 s.
- **The camera cranes with the bot.** At each hold the view aims at the storey in view (its target height `tz` a little
  below the mean height of the tops of the stations in focus). While the bot rides, derive the key from the bot's own
  height, as `LIB.tower`'s `riseK(u)` follows `heroY(u)`, so the camera and the protagonist can never drift apart.
  Vary the yaw from hold to hold (33–46°, on either side of 40°) at a pitch of 31–34°; the kit's sort needs a yaw
  between 0 and 90° and a pitch above 0. A move took 2 s at the start of its beat, and a beat about 4.4 s.
- **The cross-section:** a hold with no station in focus shows the whole building, every storey and the roof, with the
  shafts joined: fitted to 90 % of the frame's width or 78 % of its height, at yaw 45° and the isometric pitch
  (`MC_ISO`, atan(1/√2), about 35.3°). A closing overview sat at yaw 38°, pitch 36°, 12 % closer. Make it the slowest
  pull-back of the film, and label it the way `LIB.tower` labels its reveal (one callout per storey, on alternating
  sides), with every plate clear of every station.

### Real UI screenshots, animated (window cards)
The user's own product screenshots, each in a graphite window card on the map: the camera flies to the card, and the
image pushes into its key region. **Use it for:** proof in the real product UI.

**The bundled tools cannot embed a screenshot today.** `build_deck.py` writes the harness's screenshot store empty
(`window.__SHOTS = {}`, `window.__SHOTDIM = {}`), and its only image option, `--logo FILE`, embeds one image under the
key `logo` (`window.__LG.logo`) for `LIB.welcome`. The harness's own screenshot code (`loadShots`, `shotCard`) draws a
taped paper card, which is off-style (failure-log V5), and the bare film page that the checks run on doesn't have it.
To use the device, a builder would first have to add to `build_deck.py` and `film_page.py` (and to `build_gallery.py`,
for a library module):
- a way to embed more images, the way `logo_script()` embeds the logo: each one a data URI decoded into
  `window.__LG[KEY]`, with `window.__LGP` resolving only once every image has decoded (both pages already hold
  `window.__ready` until it resolves, so no hold is shot before its image is in: failure-log H6);
- each image's pixel size, written at build time (as `__SHOTDIM` was), so a card can size itself before its image has
  decoded.

The scene then reads `window.__LG[KEY]` inside `draw()`, never at the top level (the build evaluates the film in Node:
failure-log E15), the way `LIB.welcome` reads its logo (`library/04_m_welcome.js`: guarded by `typeof window`, drawn only
once the image is `complete` with a `naturalWidth`). A missing image draws nothing at all: no stand-in box, and the film
is composed without that card.

The rules that passed review:
- **The card:** graphite glass in the film's own materials (no paper, no tape), following the image's aspect inside a
  16:10 slot: a landscape image fills the slot's width, a squarer one its height. The caption is a card of its own above
  the window's top-left corner, never on the image.
- **A table per screenshot,** in 0..1 image coordinates: the push rectangle (the region the camera pushes into, chosen
  to keep errors, empty fields and redactions out of frame, in the image's own aspect so nothing stretches), the ring
  rectangle (the key element) and, optionally, an arrow origin.
- **The beat:** the camera flies to the card and frames it with its caption. About 2.3 s into the beat, inside the card,
  the image pushes from the whole screen into the push rectangle: animate the source rectangle of `drawImage` from
  [0, 0, 1, 1] to the push rectangle over 1.2 s, so the card stays whole in the frame. Then a ring lands on the key
  element (a band at least 6 px thick that closes in from 1.35× to 1× as it fades up, 0.55 s), and, where the table
  gives an origin, an arrow draws to the ring's edge (shaft and head one filled polygon, 0.5 s). The hold is still; the
  next flight pulls out.
- **Framing a region** w × h with a margin `pad` (a fraction of the region): the zoom is
  `z = min(SW / (w (1 + 2 pad)), SH / (h (1 + 2 pad)))` px per world unit; with a face-on orbit key, `d = f / z`.
- Never paste a screenshot statically.

### Styles
- **A console style** suits deep dives: the story seen through the instrument the audience works in (an event as a log
  line, the checks as a pipeline of modules it passes, a person answering a prompt, the record as an append-only log),
  dark and precise, with an "enhance" zoom in a few quick snaps of equal ratio (distance in log space) and no roll.
- A paper style was rejected as cartoonish; don't bring it back.

## Choosing a device for a new story

| The story is about | Start from |
|---|---|
| A problem with many parts, an estate, "why now" | `soc-platform-deck`: the problem part |
| A platform, its modules, licences or capabilities | `soc-platform-deck`: the hive; `example/tower` |
| A process with checks: pipeline, playbook, guardrails, supply chain | `soc-platform-deck`: Securing AI; `LIB.factory`; the investigation factory recipe |
| Architecture, components, what a product is | the Atlas map recipe above |
| Stacked stages or layers | `soc-platform-deck`: the terraced floors; the four-storey building recipe |
| Proof in the real product UI | the screenshot-card recipe, with the user's own screenshots (it needs image embedding added to the tools first) |
| A switch between big parts | `soc-platform-deck`: the gallery (`references/section-switch.md`) |
