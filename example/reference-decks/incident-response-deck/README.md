# Anatomy of a contained incident (reference deck)

The built deck is `../incident-response-deck.html`, a self-contained file: open it in a browser. This folder holds
everything it is built from. It is the skill's working example of three devices, each carried across several items:
**the estate map**, **the four-storey building** and **UI screenshots as window cards**. Read `treatment.md` first.
It holds the design (the story, every scene's camera, tempo and words, the hand-overs, the fact-to-hold map) and the
kits' rules.

- Theme `emerald`. 11 items, 15 holds, 137.4 s.
- Two parts: "The intrusion" and "The response", with the engine's gallery part switch between them.
- Everything in it is fictional: no company, person, product or vendor is named. Every time, count, host, account and
  address is illustrative, and the speaker notes say so at every hold. The console in the window cards is invented.
  Its three screens are rendered from small HTML pages in `shots/src/`.

## What the deck shows

| # | Item | Holds (film s) | What happens | Device |
|---|---|---|---|---|
| 1 | `welcome` | 7.5 | The arch, "Contained in time" (`LIB.welcome`) | library |
| 2 | `estate` | 17.5 | 02:10: the estate boots up under a crane down, eleven sites, two analysts | map |
| 3 | `breach` | 28.5 | A red dot falls onto headquarters, and the camera dives through the HQ card into floor 4 | map, then building |
| 4 | `descent` | 46.0 | Down the lifts floor by floor, faster and faster, then the x-ray of the whole route, a band per storey | building |
| 5 | `spread` | 58.0 | Out through the roof back to the map; the stolen key reaches three more sites | building, then map |
| 6 | `act2` | 63.4 | The gallery switch. The night rewinds to 02:29 on the old screen, and the dot leads the turn | engine `makeAct` |
| 7 | `triage` | 72.0, 79.8 | 214 alerts land on security operations; the incident card rises out of it | map, then cards |
| 8 | `isolate` | 86.8, 96.1 | "First, cut the laptop off.": it still calls out; on the host card its call-outs stop at 02:38 and the map's thread is cut | map, then cards |
| 9 | `revoke` | 103.2, 113.8 | "Then revoke the key everywhere.": the key's three sites; on the identity card every session flips to Revoked | map, then cards |
| 10 | `contain` | 123.4 | Pulses from the approval; the slowest pull-back to the estate's own framing, fenced and calm, and the dot stops | map |
| 11 | `outcome` | 130.1, 137.4 | 37 minutes, then 0 records (`LIB.number`, given 3 s of reading per hold) | library |

## Where each device lives

| File | What it is |
|---|---|
| `src/05_map.js` | `MAP`, **the estate map** (the Atlas recipe). The node map and its camera (face-on holds; tilt and yaw that rise and fall in flight; the van Wijk–Nuij zoom and pan; the portal dive into the HQ card). It also has the state (red spokes, the call-out thread, cuts, fences, pulses, ghosting, keep-clear boxes) and the boot. It adds three icons to `ICON_D`. |
| `src/06_building.js` | `BLDG`, **the four-storey building**: four storeys on `LIB.factory`'s isometric kit, sliced by a script with asserted cuts. It has two lifts, cutaways, the open laptop the attack lands on, the x-ray cross-section (seen low, a band per storey) with its storey labels and floor numbers, and the still cache. |
| `src/07_cards.js` | `CARDS`, **the window cards**. Graphite cards that show the screenshots: one exact `drawImage` face-on (every hold), in perspective in flight (16 strips under affine transforms, the image carried at 55 % until lit). A push into a region of the image, a ring and three payoffs: a rise, a chart revealed live and table rows flipping. It also registers the `starfield` look (the constellation stage without its finish), so a lit screenshot gets no bloom or grain. |
| `shots/*.png`, `shots/src/` | The three console screens (`incident`, `host`, `identity`), 1600 x 1000, rendered from `shots/src/*.html` by `shots/src/render.cjs`. They are embedded by name through `meta.json` `"images"`. |
| `src/08_rest.js` | `ATREST`: brings every hold to rest with no pixel moving. A clock that reads restClock's value at each hold but stops 0.15 s early. It is used for the welcome, the part switch and the dot's pulse in Part 2. `ATREST.stretch` holds a scene's still frame longer (the outcome's first hold). |
| `src/20_estate.js` … `src/50_spread.js` | Part 1, one scene per file. |
| `src/60_act2.js` … `src/95_contain.js` | The part switch and Part 2. `60_act2.js` also sets `ACT_NAMES`. |
| `src/99_main.js` | The film in order: `LIB.welcome`, the nine scenes, then `LIB.number` as `outcome`. |
| `meta.json` | The theme, the images, and each item's section, caption, beats (on-screen strings per hold) and speaker notes. |
| `sheet.png` | Key frames: every hold, plus the first frame after the part switch's hold. |

Each kit lists its API in a comment block at its end. Each scene file opens with its treatment, and with where it departs
from `treatment.md` and why. Each scene's first frame is the previous scene's last frame, pixel for pixel: it draws the
same kit function with the previous scene's exported camera, state and clocks.

## Rebuild it

Run from anywhere. `K` is the skill folder and `B` any scratch folder outside it. The tools need python3 with Pillow and
numpy, and node with Playwright (`NODE_PATH`).

```bash
K=~/.claude/skills/cinematic-decks-v2
D=$K/example/reference-decks/incident-response-deck
B=/tmp/incident-response-build; mkdir -p $B

# the film, then the deck (the three screenshots come from meta.json "images")
python3 -I $K/scripts/cat_film.py $B/film.js $K/engine $D/src --theme emerald
python3 -I $K/scripts/build_deck.py --film $B/film.js --meta $D/meta.json \
        --out $K/example/reference-decks/incident-response-deck.html
```

The build is deterministic: from the same sources it writes the same bytes.

**The key-frame sheet:** every hold, plus the part switch's hold + 0.1 s, rendered on the bare film page at 1600 px and
tiled 3 across at 520 px (the recipe of the other examples' sheets). The page must be built with the images: without
`--meta` every card is simply missing.

```bash
python3 -I $K/scripts/film_page.py $B/film.js $B/film.html --meta $D/meta.json
node $K/scripts/stills.cjs $B/film.html $B/q "7.5,17.5,28.5,46,58,63.4,63.5,72,79.8,86.8,96.1,103.2,113.8,123.4,130.1,137.4"
python3 -I $K/scripts/tile.py $D/sheet.png 3 520 $B/q/t*.png
```

**The checks** (`references/qa-toolkit.md`), on that same page and on the deck:

```bash
node $K/scripts/probe.cjs $B/film.js                         # 11 items, 15 holds, END 137.4
bash $K/scripts/check_all.sh $B/film.html $B/checks          # pops (every seam 0), text audit, contrast, perf
node $K/scripts/deckshots.cjs $K/example/reference-decks/incident-response-deck.html $B/holds holds   # errors: none, seams dot
node $K/scripts/shapes.cjs $B/film.html                      # never more than two boxy holds in a row
python3 -I $K/scripts/variety.py $B/holds                    # holds that look alike
```

**To change a screen**, edit its HTML in `shots/src/` and re-render with
`NODE_PATH=<node_modules with playwright> node $D/shots/src/render.cjs`. The script prints every element's box in 0..1
image coordinates. If a layout moves, re-measure `CARDS.SPEC` in `src/07_cards.js` from those boxes. The three icons
the map adds (`building`, `snow`, `anchor`) are also in `shots/src/icons.js`: keep the two copies the same.

## Known limits

- Under a look with a finish (bloom, grain, vignette: studio, constellation and editorial (the outcome) here) the film driver holds every word
  back and draws it after the finish, inside the clips that were on it, and fades it with any full-frame cover drawn
  later in the frame (`engine/03_film.js`). So outgoing headlines just leave upward out of their slots, and `prev`'s
  words fade with a dissolve that draws its new floor after `prev` (the outcome's library entry). A scene that draws its
  new floor before `prev` still fades `prev` itself: `estate` draws it under `withAlpha(1 - k)`, or the welcome's words
  would stay on top of the estate until the dissolve ends.
- The two card holds in each of `triage`, `isolate` and `revoke` read as boxes to the eye. `shapes.cjs` scores them as
  organic because it does not count `drawImage`. Each card hold therefore follows an organic map hold.
- The building scenes cost about as much per frame as `LIB.factory` (0.93 to 0.98 times, measured in one run). The
  x-ray's still window (`descent` 14.3 to 17.5) is drawn from the building's still cache (`BLDG.drawBuffered`): nothing
  in the building moves there, the dot is drawn live on top, and its first cached frame equals a live render to 0 px.
  The part switch (`act2`, the engine's `makeAct`) measures about 1.07 times the factory; its own face is about 1.5 ms of
  that. The library welcome measures about the same.
