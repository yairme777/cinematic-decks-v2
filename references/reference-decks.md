# The reference decks: study them before every new animation

Two finished, reviewer-approved decks ship with this skill in `example/reference-decks/`. They set the quality bar and
hold most of the devices that have worked. **Always open them before writing a treatment for a new film or part, and
name in the treatment which devices you are borrowing and from where.** Don't start a new style from a blank page.

| File | What it is | Sources | Engine and harness |
|---|---|---|---|
| `soc-platform-deck.html` | A three-part SOC story for a security-operations audience: a welcome, the problem, the modern SOC, a modular platform, and "Securing AI" as an isometric software factory, then a closing work-in-progress item. 56 items | None: a built artefact | This skill's engine and harness (`window.deck`) |
| `incident-response-deck.html` | A post-incident review in two parts, the intrusion and the response: one night's attack down a headquarters building and out to three more sites, then its containment. 11 items, 15 holds, about 2 min 17 s, theme `emerald`. The working example of the estate map, the four-storey building and UI screenshots in window cards | `incident-response-deck/`: `treatment.md`, `src/`, `meta.json`, `shots/`, `README.md`, `sheet.png` | This skill's engine and harness (`window.deck`), with `LIB.welcome`, the gallery switch and `LIB.number` |

`soc-platform-deck.html` is a built artefact (a single self-contained HTML file), not source: study its look, tempo,
structure and devices, and lift code only by reading it. `incident-response-deck.html` is built from the sources beside
it, by the commands in that folder's `README.md`: read the sources, never the bundle. Copy no text from either deck into
a new one. Neither carries a customer's or vendor's name or logo: the SOC deck was anonymised before it joined the
skill, and everything in the incident deck is fictional (the company, its people and sites, every number, and the
console in its screenshots).

Devices that passed review in earlier decks, which no longer ship with the skill, are kept at the end as recipes for
this engine. One of those decks left code behind: the isometric investigation factory's kit (its renderer, gate
builders and bot) runs inside `LIB.factory` (`library/04_m_factory.js`) and the SOC deck's Part 3, which tell a
different story (an AI agent secured at every layer), and a sliced copy of it draws the incident deck's building. The
investigation film itself is not shipped.

## How to study them without burning tokens

1. Open the file in a browser, or in Playwright with `channel='chrome'`. `window.deck.items()` lists the items and
   their holds, and you can seek by item id.
2. Shoot the holds (`scripts/deckshots.cjs DECK OUTDIR holds`) and tile them into one sheet (`scripts/tile.py`).
3. Look at the sheet, then at two or three frames at full size. Don't step through every frame.
4. To see motion, play an item in the browser, or take stills at 4 Hz over one transition.
5. Read code only for a device you will port (search the inline script by its function name).

The incident deck is cheaper still: its sources say where everything is. Read them in this order and stop once you have
what you need (paths from `example/reference-decks/incident-response-deck/`):
1. `sheet.png`: every hold on one sheet, so there is nothing to shoot.
2. `README.md`: the items, their holds, what happens in each and which device it shows; the file of each device; the
   commands that rebuild and check the deck.
3. `treatment.md` §4, "The worlds": each device's layout, camera, states and rules. §5 gives each scene's camera, tempo
   and words, and §12, "For the builders", the kits' API in one screen and what to watch out for.
4. The API block at the end of the kit you need, then the scene file of a move you will port: each scene file opens
   with its treatment and its timing.

Its HTML bundles the engine, the library, the harness and the three screenshots (about 2.5 MB): read the sources
instead. For stills of its card scenes, build the film page with the images (`film_page.py --meta`, as its `README.md`
does), or every card is missing.

## What to take from them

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

### `incident-response-deck.html`: one incident across three worlds, with its sources
Its files (`src/`, `shots/`, `meta.json`, `treatment.md`, `README.md`) are in
`example/reference-decks/incident-response-deck/`.

- **The story:** one night at a fictional company. An intrusion comes in through a laptop on the top floor of its
  headquarters, works its way down the building floor by floor, and signs in at three more sites with a stolen
  administrator key. Part 2 replays the night from the response team's chair: many alerts become one incident, the
  laptop is cut off, every session of the key is revoked (suggested by an assistant, approved by a person), and every
  site it touched is fenced.
- **The structure:** `LIB.welcome`; Part 1 (`estate`, `breach`, `descent`, `spread`); the gallery switch (`act2`);
  Part 2 (`triage`, `isolate`, `revoke`, `contain`); `LIB.number` as the closing statement (`outcome`). One scene file
  per item (`src/20_estate.js` … `src/95_contain.js`), put in order by `src/99_main.js`.
- **One protagonist across every world:** a red attack dot (the engine's `attackDot`) falls onto the map, rides the dive
  into the building and the lifts down, comes back out onto the map and is carried through the part switch, at the same
  place, size and pulse phase at every hand-over.
- **Each device is one world shared by several items,** drawn by one kit function from a state object, so a seam
  between two items is the same function with the same state (pitfall 1). Each kit is a single top-level const with a
  DOM-free top level, and lists its API in a comment block at its end. `CARDS` places its cards on `MAP`, and `BLDG`
  takes its roof colour from it: copy `src/05_map.js` with either.

#### The estate map (`MAP`, `src/05_map.js`)
- **What it is:** the Atlas node map, built. The company's eleven sites are solid cards on the floor, joined by a ring
  road and spokes drawn as thick ribbons, and flown by a perspective camera: face-on and still at every hold, tilting
  back and turning in flight (never rolling), on the van Wijk–Nuij zoom and pan. The map is the film's table of
  contents: it opens Part 1 and closes it, rewinds on the gallery's old screen, then opens Part 2 and ends it.
- **Where:** `estate` (the estate boots up under a crane down), `spread` (the stolen key's spokes reach three sites),
  `contain` (Part 2's slowest move, a pull-back home to the opening's framing), and the ground of `triage`, `isolate`
  and `revoke`. `breach` dives through the HQ card into the building, a portal push that hands over on a covered frame
  of one flat colour, and `spread` comes back out through the roof the same way.
- **Take from it:** the camera (`MAP.fly`, `MAP.flight`, `MAP.frame`, `MAP.ease`, `MAP.zoomPan`, `MAP.portalKey`); the
  rules the kit enforces (a card shows its words only while it is lit and wholly inside the safe area, otherwise a
  silhouette with a bar per line; no shape under 4 px; ribbons at least 8 px wide); the state, a pure function of each
  scene's time (red spokes, a call-out thread and its cut, fences, pulses, ghosting, keep-clear boxes for the headline
  and the cards); the boot (`MAP.boot`).
- **Use it for:** architecture and components, a "what it is" story, sites or systems on one map, anything that
  spreads from place to place.

#### The four-storey building (`BLDG`, `src/06_building.js`)
- **What it is:** the four-storey building, built on `LIB.factory`'s isometric kit (sliced from
  `library/04_m_factory.js` by a script with asserted cuts: failure-log V16). Four storeys stacked straight up and drawn
  one at a time from the bottom, two lifts at the front corners, cutaways that clear the storeys above the one in view,
  a crane camera that follows the protagonist down the lifts (`BLDG.follow`), and an x-ray cross-section of the whole
  building with one callout per storey on alternating sides (`BLDG.xrayLabels`).
- **Where:** `breach` (out of the dive onto the roof, then a tilt down into the top storey), `descent` (down the lifts
  floor by floor, faster each time, then Part 1's slowest move, a pull-back to the cross-section), `spread` (a crane up
  and out through the roof).
- **Take from it:** the views (`BLDG.view.top()`, `view.storey(f)`, `view.xray()`, `follow`, `mixView`, `fitView`), the
  route of named waypoints (`BLDG.way`, `BLDG.along`), the cutaways (`cutaway`, `cutawayAt`), the lifts' shafts and
  cars, and the still cache (`BLDG.drawBuffered`, failure-log V19).
- **Use it for:** stacked stages or layers, a descent (deeper into a network, down a stack) or a climb.

#### UI screenshots as window cards (`CARDS`, `src/07_cards.js`)
- **What it is:** the animated screenshot cards, built. Three screens of an invented response console (`shots/*.png`,
  rendered from small HTML pages in `shots/src/`), each in a graphite window card that lives on the map. The camera
  flies to a card, the image pushes into its key region, and each card has its own payoff: the incident card rises out
  of the security-operations card on a crane and a ring lands on its key line (`triage`); the host card's chart is
  revealed live as the map's call-out thread is cut (`isolate`); the identity card's sessions flip to revoked one by one
  (`revoke`).
- **The images are embedded by name.** The deck's `meta.json` lists them (`"images": { "incident":
  "shots/incident.png", … }`, paths relative to its folder), and `--image NAME=FILE` on `build_deck.py` or
  `film_page.py` replaces an entry. Build the film page for stills and checks with them (`film_page.py --meta`), or
  every card is simply absent and every check still passes. The details are in `harness-integration.md` ("Images in a
  film").
- **Take from it:** the table per screen in 0..1 image coordinates (`CARDS.SPEC`: the push rectangle, the ring, each
  payoff's regions); the push as a moving `drawImage` source rectangle, so the card stays whole; the image read from
  `window.__LG[NAME]` inside `draw()`, with nothing drawn, not even the card, while it is missing; and the finish
  turned off at a card's hold (`CARDS.LOOK`, `CARDS.mix`), so the screenshot gets no bloom, grain or vignette there.
- **Rules that passed review:** the card is graphite glass in the film's own materials (no paper, no tape), following
  the image's aspect inside a 16:10 slot (a landscape image fills its width, a squarer one its height); its caption is a
  card of its own above the window's top-left corner, never on the image; the push region keeps errors, empty fields and
  redactions out of frame, in the image's own aspect; never paste a screenshot statically. Don't use the harness's own
  screenshot code (`loadShots`, `shotCard`; the build leaves `window.__SHOTS` empty): it draws a taped paper card
  (failure-log V5), and the bare film page that the checks run on doesn't have it.
- **To use your own screenshots,** measure their regions into `CARDS.SPEC`, and crop each image to 16:10 or size the
  window from its `naturalWidth` and `naturalHeight`: the kit's window is 16:10, like its three screens, and would
  stretch anything else.
- **Use it for:** proof in the real product UI, with the user's own screenshots in place of the invented ones.

#### Also worth borrowing
- **A protagonist carried through the part switch** (`src/60_act2.js`): `makeAct` called directly, with a face that
  leaves the dot out and a `carry` that draws it, so there are never two dots; the night rewinds on the old screen
  before the gallery turns, so the reset doesn't read as an early fix.
- **Holds exactly at rest** (`ATREST`, `src/08_rest.js`): a scene's time reaches each hold's own time 0.15 s early and
  waits there, so nothing moves at a hold; `ATREST.scene` does it for a library module.
- **Two worlds, one hand-over:** the portal between the map and the building lands on a covered frame of one flat colour
  plus the same dot, on both sides.

Its `README.md` lists what is still rough ("Known limits").

## Recipes from decks that no longer ship

These devices passed review in earlier decks that are not bundled any more. Nothing here is playable in the skill:
write each on this engine, as a new scene or as a library module (the contract is in `references/library.md`). Times
are seconds of film time; world sizes matter only as proportions.

The Atlas node map, the four-storey building and the animated screenshot cards were recipes here; they now ship as
working code in `incident-response-deck` (above): its estate map (`src/05_map.js`), its building (`src/06_building.js`)
and its window cards (`src/07_cards.js`). Start from those kits, from the deck's `treatment.md` §4, which carries their
rules, sizes and timings, and from its scene files, which show each move.

### The isometric investigation factory ("From alert to verdict")
- A 293 s film with 67 holds from a deck that no longer ships; Part 3 of `soc-platform-deck` and `LIB.factory` are now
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
  still cache (V19); rewrite the journey (`JV`), the gate at each station, the holds, the views and the plates. The
  incident deck's `src/06_building.js` shows the other way to reuse the kit: sliced into a film's own file by a script
  with asserted cuts.
- **Avoid its weak points:**
  - 4–6 text plates per hold;
  - a small persona;
  - plates clipping as they animate in;
  - bold capitals;
  - the cream paper plan at its opening, which is off-style in a dark film (failure-log V5).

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
| Architecture, components, what a product is; sites or systems on one map | `incident-response-deck`: the estate map (`src/05_map.js`) |
| Stacked stages or layers; a descent or a climb | `soc-platform-deck`: the terraced floors; `incident-response-deck`: the four-storey building (`src/06_building.js`) |
| Proof in the real product UI | `incident-response-deck`: the window cards (`src/07_cards.js`), with the user's own screenshots (embedded with `--image` or meta.json `"images"`) |
| An incident or an attack, end to end: its path, its spread, the response | `incident-response-deck`: the whole deck |
| A switch between big parts | `soc-platform-deck`: the gallery (`references/section-switch.md`); `incident-response-deck`: `act2`, with the protagonist carried through it |
