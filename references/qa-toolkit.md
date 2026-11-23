# The QA toolkit

Every check below exists because a defect reached the reviewer once. Run them on every build; keep each version's
outputs next to its deck so the next version can be compared with it (old scenes are compared with themselves, new
scenes with zero).

Environment: Node with Playwright and Chromium (the tools find a global Playwright by themselves; otherwise set
`NODE_PATH`), Python 3 with PIL and numpy, ffmpeg for reference videos. Pass any paths; the tools resolve them. Run
Python tools with `-I`. Browser tools are CommonJS (`.cjs`): ES modules ignore `NODE_PATH`.

## The tools

| Tool | What it does | Read it like this |
|---|---|---|
| `cat_film.py OUT DIR...` | Concatenates engine + project sources into one builder function | Errors on duplicate file names; the film's top levels must be DOM-free |
| `film_page.py FILM OUT` | The bare film page: `window.seek(T)`, `__ready` after fonts | Open it without `?t` to watch the film loop |
| `quick.sh PROJECT NAME "t,t"` | Rebuild + stills into a fresh `PROJECT/q/NAME` | Render every beat boundary and hold of the scene you changed; tile them |
| `stills.cjs FILM OUTDIR "t,t" [w]` | Stills at film times; prints file names and page errors | Read the printed names back; never rebuild them |
| `probe.cjs FILM [--key K --pts P]` | The timeline, or where world points land through a camera key | Frame keys numerically: safe area, chrome, behind-the-lens flags |
| `popcheck.cjs FILM` | Seams (frame before vs at each cut) and holds (1/15 s before vs at) | Seams must be **0**. Holds: a few hundred px of sub-pixel drift is fine; thousands means something still moves; look before accepting |
| `pairshot.cjs FILM OUTDIR "a:b"` | Frame a, frame b, and a red mask of the difference | Use on every flagged seam or hold to see *what* moved |
| `textaudit.cjs FILM OUT.json [step] [--hud HUD.json]` | Overlap, chrome, edge-cut and small-text issues, sampled through the film and at every hold | Fix `HOLD` rows; motion-only overlaps are usually fine. It warns when `HUD.json` lacks an item id (ids renamed: re-run `hudrects.cjs`) |
| `contrast.cjs FILM OUT.txt [--bg r,g,b]` | Text darker than L* 72 and lines darker than L* 38, at every hold; glow halos counted apart | Grey text is a real finding. Dim lines are a decision: the lines that carry the hold's message must be bright; back halves of rings, ghosted structure and fog may stay faint |
| `perf.cjs FILM` | ms per frame per scene, with a raster read-back | Headless floor ≈ 19 ms; flags over 50 ms |
| `tempo.cjs FILM OUT.csv` | Motion energy per frame; per scene: still % and fast % | "ONE SPEED?" when a scene has neither stillness nor speed. Read it against the treatment's tempo column: an accelerating crane or a crowd scene is mostly fast by design (the tower's engines item read 78% fast, 8% still); what matters is a still hold after it and a slow move somewhere in the scene |
| `check_all.sh FILM OUTDIR [BASELINE] [--hud HUD.json]` | popcheck + textaudit + contrast + perf (alone), headlines, pop values diffed against the last version | The default gate. Its contrast lines show grey text and holds where most lines are dim. Don't run other renders while it measures perf: contention inflates frame cost |
| `build_deck.py --harness --film --meta --out` | The presenter deck | Stops on any contract break, and on item ids over 8 characters or duplicated |
| `embed_scene.py OUT.js SCENE.js --export S --as S2 [--sub 'a=>b']` | One host-film source file: a skill-engine scene in its own scope, sharing the host's canvas | Then gate the whole host film against its previous `pop.tsv`: old rows unchanged, the new seam 0 |
| `deckshots.cjs DECK OUTDIR holds` | Every hold in the deck, chrome on; items, seam kinds, page errors | Film items are style `D` and cross with `dot`; no errors |
| `hudrects.cjs DECK [OUT.json]` | The chrome rectangles of every item | Feed to `textaudit.cjs --hud` for exact chrome checks |
| `tile.py OUT COLS W IMG...` | Labelled contact sheets | Key-frame sheet of all holds; storyboards |
| `cvd.py SRC OUT deut|prot FILES` | Colour-blindness simulation beside the original | Every meaning must survive by shape, motion or label |
| `dimstats.py VIDEO|IMAGES` | meanL, black %, lit %, colour %, fill % | Compare hold medians with the reference |
| `sentcase.py SRC [--apply]` | ALL-CAPS string literals → sentence case, acronyms kept | Dry run first; review the diff |
| `refscan.py`, `refsample.py`, `refcrop.py`, `palfine.py` | Reference video analysis | See `reference-analysis.md` |

## The gate, in order

1. `quick.sh` stills of the changed scenes (beat boundaries, holds, a few in-betweens) → look at them.
2. `check_all.sh build/film.html checks-vN checks-v(N-1)`.
3. `pairshot.cjs` on anything flagged; fix or accept with a reason.
4. `build_deck.py`, then `deckshots.cjs … holds` → no errors, seams `dot`.
5. `tile.py` the holds into the key-frame sheet; render a storyboard of new scenes.
6. When colours changed: `cvd.py` on hero frames, `dimstats.py` on the holds.
7. The reviewer pass (`reviewer-checklist.md`) on full-size frames.

## Known false positives

- **The part switch's hold** shows the previous part's last frame in miniature on the old screen: its small text and the
  screens cut by the frame edge are flagged by the text audit as `small` and `cut`. Expected.
- Text audit: stacked copies of a label crossfading; text clipped by an opaque shape; labels sliding in from off frame;
  the part title on the screen at a switch.
- Contrast: dark ink on light paper or light chips (blended over the floor, not the chip); wide faint glow strokes under a
  bright core; text still fading in 0.02 s before the hold.
- Pops: holds of scenes with many tiny particles show a few thousand px of sub-pixel drift that is invisible; confirm with
  `pairshot` once, then compare against the baseline.
- Perf: a scene measured while another browser job runs reads 10–20 ms slower; re-run `perf.cjs` alone before calling
  a scene slow.

## Lessons about the tools themselves

- A page that never becomes ready usually means a wrong path (a directory listing never sets `__ready`); the tools print
  the page state instead of timing out silently.
- Shell working directories reset between tool calls: use absolute paths, set variables in the parent shell before
  starting background jobs, chain dependent steps with `&&`, and never `pkill -f` a pattern that appears in your own
  command (it kills its own shell).
- One fresh output directory per render; old stills get tiled with new ones otherwise.
- The deck builder evaluates the film in Node: a `Path2D`, `document` or canvas call at a top level breaks the build
  (build `Path2D`s lazily).
- Don't render videos unless asked; when asked, render in the page (`canvas.toDataURL` batches piped to ffmpeg), not by
  screenshotting every frame, and test a 4 s segment first.

## Checks added in the 2026-10 rounds (rebuild per project; definitions are exact)

These checks were written per project and are not yet bundled scripts. Each caught a real defect (failure-log §12).

| Check | Definition | Pass |
|---|---|---|
| Banned hue | HSV pixel count over the film area in a banned band: for teal-green, hue 140–185°, saturation > 0.35, value ≥ 0.25. Run at every hold, then at 5 Hz across the whole part, entry included. Count the chrome separately and mask any legitimately old screen (for example, a previous part's face inside the part switch) | 0 at holds; at most a few stray antialiased pixels in any frame |
| Slant and lint | Hook `fillText` and record the transform: any text whose baseline isn't horizontal is slanted. Also flag capitals (apart from real names) and weight ≥ 600. Sample at 4 Hz over the part, and at 20 Hz over entries | 0 slanted; capitals only in names |
| Fit against the real chrome | Read `deck.hudRects` (chapter strip, caption, beat dot) from the built deck, then measure every plate, leader and headline against them. The caption grows with the title, so use its widest rectangle | ≥ 24 px to chrome (aim for 30+) |
| Leader crossings | Segment-against-hull tests for every leader against: the protagonist's hull, equipment hulls, props, lit bays, other plates, other leaders and the headline box | 0 at every hold |
| Still window | Where frames are cached (failure-log V19), compare cached and live at S+0.01, at mid-window and at H+0.29; also compare the world at S with the world at H+0.29 | 0 px at 0 levels everywhere |
| Rest | Frame H against H−0.1, counting pixels that differ by more than 12 levels | 0 at every hold |
| Draw time ratio | Seek with a 1 px read-back, interleaving the new part's items (2 Hz) with a known reference part (4 Hz) over 3 rounds. Report means, p95, the ratio and the load average | ratio ≤ 1.05, and absolute ≤ 25 ms on a quiet machine |
| Protected files | Record the md5 of every delivered HTML before a builder runs, and verify it after | unchanged |
| Regression | Shoot the items before the new part in both the new and the previous deck | 0 px outside chrome |
| Customer names | Case-insensitive grep for the customer's name, short forms and lowercase keys, outside base64 data, in every file that leaves the project | 0 |

**Read every non-zero.** Before delivery, grep every check output for non-zero values and explain each one. A 313k px pop once sat unread in a JSON file for a whole round.
