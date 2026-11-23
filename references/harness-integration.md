# The deck harness and the build

The presenter shell is the deck harness bundled with this skill, `harness/deck-harness.html` (pass `--harness` to `build_deck.py` to use another copy): one self-contained HTML file with
a canvas stage (1600 × 900), a right rail of items and sections, keyboard navigation, play/pause with holds, full
screen, a presenter window with speaker notes, and seams between items. Films are built **inside it** (a first build
outside it was rejected: "that's the HTML… check the harness first"). Never edit the harness itself; the build patches
a copy.

## What the harness provides

- Globals the film uses: `SW`, `SH`, `R` (`R.ctx`), `spring(t, f, z)`, `setWorld(cam)`, `setHud()`. Inside the engine
  IIFE they are `const`s, not `window` properties.
- A slide (item) contract: `{id, title, footer, shots, beats: [{name, device, labels}], marks: [hold times],
  cam(t) → {x, y, z, r}, draw(tq, t), hud(), smear, noGrain, noVignette, breath}`. Film items set `cam` to a still
  identity camera, `draw` to `FILM.drawFilm(t0 + t)`, and turn off smear, grain, vignette and breathing.
- Flow metadata in the first script: `window.__FLOW = {order, plan, planEnd, meta: {id: {sec, kind, style, title}}}`,
  `__BOARDS`, `__SHOTS`, `__SHOTDIM`, `__BUILD`, `__DECKTITLE`. `meta.style` picks the seam between items
  (`seamKind`); `meta.sec` groups the rail and names the chapter strip.
- Speaker notes as hidden sections: `<section class="slide" data-id data-t data-note><p data-b="k">…</p></section>`, one
  `p` per hold (beat).
- A test handle, `window.deck`: `items()`, `seek(si, t)`, `marks(si)`, `seamKind(a, b)`, `seamFrame(a, b, u)`,
  `hudRects(si)`; `?nowarm` skips the warm-up pre-render; `window.__ready` when booted. `si` is the item index while the
  deck has only film items.
- Its chrome: the chapter strip (top left), the caption plate with title and footer (bottom left), beat dots (bottom
  right, wider with more beats), the rail (right edge). Films keep important things out of these rectangles.

## What `scripts/build_deck.py` does

Reads the timeline from the film (in Node), checks the contract, then patches a copy of the harness:

| Patch | Why |
|---|---|
| Empties `window.__WALLS` and replaces whatever lies between the `H01 · Cold open` and `Deck: stage fit` banners (a placeholder item in the bundled harness; the slides of another copy, passed with `--harness`) | The deck holds only film items |
| Splices in the film module and pushes one item per scene | Each item is a window on the one film timeline; marks become item-local |
| Adds a `'dot'` seam for film-to-film items (a crossfade on black) | The frames either side are identical, so the crossfade reads as a cut. Without it, items dip through the ground colour |
| Writes `__FLOW` (order, sections, style D, titles), the build id and the deck title; empties boards and shots | Rail, strip, presenter window |
| Replaces the notes sections | One `data-note` per item and one paragraph per hold |
| Adds a style block after the harness's first `</style>`: world tokens (`--c-*`) and UI tokens (`--acc`, `--surface`, `--bg`, `--ink*`) in the film's colour theme (`engine/00_brand.js`) | The chrome must match the film (it was blue once, then warm, then navy; now it follows the theme) |
| Patches the engine's frozen `PAL` (ground, panel, rule, text, text2, data, ok, deny, panel2, rule2) | The chapter strip, caption plate and beat dots are drawn from `PAL`, not from CSS |
| Embeds Manrope as a base64 `@font-face` and moves `window.__ready` behind `document.fonts.load(...)` for the weights used, with a repaint | One offline file; no shots or audits against fallback metrics |
| With `--logo FILE` only: embeds the mark (PNG, SVG, JPEG or WebP) at the top of the page's head as `window.__LG.logo`; `window.__ready` waits for it to decode | `LIB.welcome` draws it. No logo is built in. The only mark a deck may carry is the presenter's own organisation's, and only when the user supplies it; never a customer's or a third party's |
| Removes `toUpperCase()` from the chapter strip, sets the footer in the label face, and sets the caption and labels to weight 500 | No all caps, nothing bold, in the chrome too |

Every patch asserts its anchor occurs exactly once and stops with a clear message if the harness has changed. The film's
body face (Inter) is not embedded; it resolves where Inter is installed and falls back to the system sans elsewhere.

## The contract the build enforces

1. One `meta.json` scene entry per film scene (ids must match `TIMELINE`). Item ids are at most 8 characters: the
   collapsed rail prints the current id in a narrow column (`pipeEngines` overflowed it; `engines` fits). The build
   stops on a longer id. Renaming ids makes a saved `hud.json` stale: re-run `hudrects.cjs` (the text audit warns).
2. As many beats and notes as the scene has holds.
3. Each item's last hold equals the next item's start.

## Speaker notes

- Written for the presenter: what to say at that hold, in full sentences. The screen carries one headline; the
  narrative lives here.
- Flag illustrative numbers ("the counts and scores are illustrative"); keep a source slide's figures and ask the
  presenter to keep its citations; customer-specific facts to confirm stay out of the notes (they are inside the file
  the customer may receive).
- No all caps; "AI-assisted", never "autonomous".

## Presenting

- The deck autoplays to each hold and waits; arrow keys step; the presenter window shows the notes.
- Items are deck-level navigation: a long continuous shot can be cut into several items at its holds (`splitScene`) so
  each idea gets its own caption, without changing a frame.
- Keep each version's deck file (`…-v4.9-….html`, `…-v4.10-….html`); the user may want to compare or go back.

## Embedding a scene in a film that runs on another engine copy

An older film carries its own copy of the engine (often edited in place), so a scene written against this skill's
engine may need names the host lacks (`callout`, `planeLabel`, `path3`, new icons) or find host functions with the same
name and a different behaviour. Don't merge the engines and don't shim names one by one: embed the scene.

```bash
python3 -I $K/scripts/embed_scene.py HOST/src/62_x.js $P/src/30_x.js --export S_X --as S_X_EMB
```

Here `$P/src/30_x.js` is a scene you wrote by hand on this engine (`const S_X = (() => { ... })();`), and `S_X_EMB` is
the name the host's `99_main.js` uses for it. It writes one host source file: the scene and this skill's
`00_core`–`02_rig` in their own function scope, drawing on the host's canvas with the host's layer alpha; the host's
previous scene (passed as `prev`) fades at the embedded engine's alpha. In the host's `99_main.js`, cut it with the
host's own `splitScene` and append the pieces to its scene list. `--sub "'OLD'=>'NEW'"` replaces a per-film string in
the scene's own source (each must occur exactly once), such as its title kicker, without forking the scene. Regenerate
the file after every change to the scene; never edit it. Then run the whole gate on the host film, with the previous
version's `pop.tsv` as the baseline, so the old scenes are compared with themselves and the new seam must read 0.

The scene must start exactly on `prev` at u = 0 (a cross-dissolve of its world from alpha 0 if nothing carries over),
or the new seam pops. Check its item ids against the host's for clashes; the builder's id list is the place to look.
