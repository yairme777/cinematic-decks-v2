---
name: cinematic-decks-v2
description: >
  Design, build, check and review premium animated presentation films: camera-driven 3D canvas animation inside the
  HTML deck harness bundled with this skill, for executive and customer audiences (CISOs, SOC leaders, boards,
  customer workshops, welcome and title slides, any topic). Vendor-neutral: no company logo, brand theme or product
  names built in. A global skill: use it in any project. Use whenever the user asks for animated slides, an animated
  problem statement or solution story, "premium" or "cinematic" motion, a section switch between parts of a deck, a
  storyboard or key frames, a review of an animation or slide design, or says a deck "looks like slides", "is dim",
  "is one speed" or "isn't impressive". Covers the director's rules (camera, tempo, holds, text motion, colour
  meaning) researched from motion-design and perception experts and tested over many review rounds; the house visual
  language; a bundled engine (pinhole 3D camera, rest clocks, callouts, labels on planes, glass, icons, a lit analyst
  figure, the reusable "gallery" part switch); the deck build; and an automated QA gate (seams, holds, text overlaps,
  contrast, dimness, colour blindness, performance) plus a reviewer checklist. Films are drawn in one of five colour
  themes (emerald, ember, magma, glacier, triad) and assembled from a library of ready-made, parameterised animations
  with a live gallery. Ships two finished reference decks that must be studied before every new animation: a SOC
  platform story with an isometric software factory, and an incident-response story with full sources (an estate map,
  a four-storey building, UI screenshots in window cards).
---

# Cinematic decks

Build animated presentation films that a demanding executive reviewer calls premium: one 3D world filmed by a camera
that moves for a reason, tempo that follows the message, text that rises and leaves, facts that land in still holds,
and frames that hand over without a visible cut. The deck harness supplies the presenter shell (rail, navigation, play,
full screen, speaker notes); the film supplies every pixel inside it.

This skill was distilled from a long engagement that took a problem-statement film from "it's like slides" to "amazing"
across ~17 review rounds. Its rules are the reviewer's rules. Don't re-derive them; apply them, and read the reference
that matches the task:

| Task | Read |
|---|---|
| **Starting any new film, part or scene (always first)** | `references/reference-decks.md` and the decks in `example/reference-decks/` |
| **Picking ready-made animations** (a scene per story beat) | `references/library.md`, then open `library/gallery.html` |
| **Choosing a colour theme** (emerald, ember, magma, glacier, triad) | `references/visual-language.md` §1a |
| **Making it less boxy / less alike** (looks, organic forms, light, variety checks) | `references/visual-language.md` §1b |
| Designing scenes, choosing camera moves and tempo | `references/director-rules.md`, `references/scene-catalogue.md` |
| Colours, light, type, icons, people | `references/visual-language.md` |
| Writing code against the engine | `references/engine-api.md`, `references/camera-3d-cookbook.md`, `references/timing-and-continuity.md` |
| A switch between big parts (problem → solution) | `references/section-switch.md` |
| Building the deck, notes, chrome | `references/harness-integration.md` |
| Checking a build | `references/qa-toolkit.md`, then `references/reviewer-checklist.md` |
| Something broke / looks wrong | `references/failure-log.md` |
| Calibrating taste, the reviewer's history | `references/feedback-history.md` |
| A reference video from the user | `references/reference-analysis.md` |
| Writing a treatment, scene header, notes, delivery message | `references/treatment-template.md` |
| A product or capability scene (engines, features, editions; an outdated source slide) | `references/content-research.md` |
| Adding a scene to a film that runs on another copy of the engine | `references/harness-integration.md` (embedding) |
| Replicating another deck's style or porting its renderer (e.g. the isometric factory) | `references/reference-decks.md`, `references/failure-log.md` §12 (V5, V16–V21) |

## Always start from the reference decks

`example/reference-decks/` holds two finished decks the reviewer approved. They are the quality bar, and they hold most
of the devices that have worked. **Before writing any treatment for a new animation, open them and study them**
(`references/reference-decks.md` says how to do that cheaply, which part fits which story, and keeps the recipes of
devices from earlier decks). Then name in the treatment which devices you borrow and from where.

- `soc-platform-deck.html`: the house style at its most complete (built HTML, no sources).
  - A welcome, a problem part, gallery part switches, the data-pipeline tower, and "the hive" modular platform.
  - "Securing AI" as an isometric software factory: three floors and a SOC, an agent bot through gates, a world that
    boots up.
- `incident-response-deck.html`: a post-incident review in two parts (11 items, about 2 min 17 s, `emerald`), with its
  full sources in `example/reference-decks/incident-response-deck/` (treatment, scenes, kits, meta.json, screenshots).
  It is the working example of three devices, each a kit to start from:
  - the node map flown by a tilting camera (`src/05_map.js`; `estate`, `spread`, `contain`, and under the cards);
  - the four-storey building with lifts, a crane camera and a cross-section (`src/06_building.js`; `breach`, `descent`);
  - UI screenshots as window cards (`src/07_cards.js`; `triage`, `isolate`, `revoke`; the images embedded with
    `--image NAME=FILE` or meta.json `"images"`).
- The isometric investigation factory from an earlier deck that no longer ships is a recipe in
  `references/reference-decks.md`. Its kit (the isometric renderer and its depth-sorted flush, the gate builders, the
  bot) runs inside `LIB.factory` (`library/04_m_factory.js`), which tells the Securing-AI story above, and a sliced copy
  draws the incident deck's building; the investigation film itself is not shipped.

Borrow devices, tempo and finish (not the SOC deck's navy palette: films are drawn in a colour theme, `emerald` (green on black) by default); copy no text; never start a new style from a blank page. Neither deck carries a
customer's name, and nothing added to this skill ever may.

## Non-negotiables

**Content and conduct**
- **Never name a customer** in anything that reaches the repository (code, comments, docs, commits, file names). Work
  for a named customer lives outside git (the session scratchpad), and nothing customer-specific is committed.
- Problem parts stay problem-only: no product, no comparison, no vendor criticism (frame issues as multi-tool problems).
- Say "AI-assisted, with analysts in control", never "autonomous".
- Flag every illustrative number in the speaker notes; keep a source slide's figures and citations as given.
- **Don't ask design questions.** Decide, build, and explain the reasons. Ask only about facts (names, numbers, scope).
- **HTML only.** Don't render videos unless asked; offer them in one line.
- Answer small side requests first; report rough points honestly; never claim a check you didn't run.
- **Use market terms on screen by default.** Product names appear only where the user asks for product positioning,
  each with its market term under it, at most 3 plates per hold. No logo is built in. The only mark a deck may carry is
  the presenter's own organisation's, and only when the user supplies it (`build_deck.py --logo FILE`, drawn by
  `LIB.welcome`); never a customer's or a third party's.
- **Follow the user's framing.** When they bring diagrams or a taxonomy (layers, stages), the film's structure is
  theirs. A rejected concept gets a new concept, not polish.
- **The skill and any deck bundled with it never carry a customer's name or logo.** Anonymise any deck before it joins
  `example/`.

**Visual** (details in `visual-language.md`)
- **One colour theme per film** (`engine/00_brand.js`, `--theme ID`; default `emerald`): dark green on black is the
  default: near-black floor `#0F1410` (never pure `#000000`: true black reads dim); graphite glass; white text; brand
  greens `#00CC66` (platform/AI), `#238A4D` (deep fills), `#40A557` (lines, rims, chrome), `#ADD8B1` (what works),
  `#D6ECD8` (highlights). The other themes (ember, magma, glacier, triad)
  pass `scripts/theme_check.py`. Never hard-code a colour in a scene: use `COL` roles, `NEU()` and `BRH()`
  (`scripts/themeify.py`). No navy or blue slate. No grey text on dark (text L* ≥ 72); bright lines
  (L* ≥ 38) with glows on paths that matter.
- Accents have one meaning each, in every theme, and a shape cue: the attack (red, glows and pulses), a break (amber gap, dash or cross; a caution yellow in ember, magma and triad),
  manual work (steel blue, with a person), what works (pale green `#ADD8B1`, with a check), the brand colour (`#00CC66` in `emerald`) = light in a
  problem part and the platform/AI in a solution part. No purple, no neon blue, not too many colours. The one exception that passed review
  is a thin, muted violet edge used as a layer hue (the cognitive floor in the reference factory), never as a fill or
  an accent.
- Manrope display at weight 500, Inter labels; **no all caps anywhere** (chrome and notes included); nothing bold.
- Icons on every tool, counter and chapter; glass, rounded corners, labels on their object's plane; people lit and alive.
- **One visual world.** Nothing flat, paper-like, ink-drawn or on a light ground inside a dark 3D film, even when a
  reference had it: re-skin it in the film's own materials.
- **A colour the user dislikes is banned by measurement** (a hue-band pixel count over time, host chrome included), not
  by eye. Graded multi-hue palettes, never one colour family everywhere.
- **No text on slanted 3D faces.** Use plates with leaders, laid out per hold, at least 31 px clear of every object.

**Motion** (details in `director-rules.md`)
- Not slides: one world, a camera that moves with a reason, things that come from somewhere, never a diagram laid flat.
  If a scene could be made in a slide tool, redesign it.
- Every camera move has a reason (push = look closer, pull = context, crane = structure, whip = fragmentation,
  chase = urgency). A wind-up before every snap; exits faster than entrances.
- Fast against slow against still, inside every scene. Fast motion carries feeling, never facts.
- Every fact lands in a still hold of ≥ 3 s; one headline of ≤ 7 words per scene; labels attached to objects.
- One protagonist, carried through the film; one or two movers at a time; crowds are texture. Never two protagonists
  in a frame; light only what the hold is about and ghost the rest (about 22%).
- Time and the protagonist move left to right; burdens fall from above; a fade only at a chapter or part break.
- One device per scene, never repeated in a film.
- Vary the vocabulary: at least three looks or form families per film, never more than two boxy holds in a row
  (`scripts/shapes.cjs`).

**Engineering** (details in `timing-and-continuity.md`)
- Every painter is a pure function of time; all randomness is hashed (`hs`). No state between frames.
- Each scene's first frame equals the previous scene's last frame, to the pixel (pop check: 0 at every seam).
- Holds are complete and at rest: idle motion on `restClock`, camera arrived, text finished.
- Film module top levels are DOM-free (the builder evaluates the film in Node to read the timeline).

## The workflow that worked

1. **Ground yourself.** Study the reference decks and their devices (`reference-decks.md`). Read the harness's contract
   (`harness-integration.md`) and the user's source material (slides, documents, diagrams, a reference recording). If
   the user names an existing artifact, build inside it.
2. **Content first.** List the angles (problems, capabilities, proof points) grouped into chapters that read as a story;
   add a few of your own (marked ★). When the user hands over the content and asks for the build, proceed and show the
   list in the delivery; stop for agreement only when they ask for options or a treatment first. In a problem part, no
   solution. Product facts come from current official sources, cited per item (`content-research.md`).
3. **Treatment.** One block per scene: the idea and why it proves the angle, the camera moves and their reasons, the
   tempo (fast, slow, still, wind-ups), the hero shot at the hold, the words, the hand-over. Plus the chapter device, the
   peak, the ending callback, the hand-over table and the running time (`treatment-template.md`). Ask yourself the ten
   director's questions (`director-rules.md` §9). If the user has asked you to check expert sources, cite them.
   Map every fact to the hold where it lands: a fact seen only in motion is lost (`treatment-template.md`).
4. **Key frames before animation.** Build enough of each scene to render its hero frame in the harness; show a sheet.
5. **Build scene by scene** on the bundled engine (`engine/`), in a project folder outside git when the work is
   customer-named. Start from the animation library where a module fits the beat (`references/library.md`;
   `scripts/new_film.py` scaffolds the film and its meta.json); write a new scene only where none does. Each scene file opens with its treatment as a comment and keeps its timing constants at the top.
6. **Check on every build** (`qa-toolkit.md`): stills at beat boundaries; seams and holds (pops); text audit; contrast;
   deck shots of every hold with no page errors; dimness and colour-blindness when colours change; perf per scene.
7. **Be the reviewer** (`reviewer-checklist.md`) on full-size frames inside the deck chrome. Fix what you find, then walk
   the fact-to-hold map again on the deck shots.
8. **Deliver**: the deck HTML, a storyboard of the new scenes, a key-frame sheet of every hold (send them as files), and
   a short message: what changed and why, shot by shot for new scenes; each note → its fix; your reviewer catches; the
   check numbers; what is still rough; illustrative numbers flagged; what was (not) committed. Then stop and wait.

Keep each delivered version's HTML and its check outputs side by side (`v4.9`, `v4.10`…) and back up the sources
before a big change; the user may ask to keep an older version or compare.

**With builder agents.** Stage the work:
1. Key frames and checks, then the builder stops.
2. The director reviews full-size frames and sends numbered fixes.
3. Motion and the full gate.

Rules for running builders:
- Builders never send files to the user; only reviewed work reaches them.
- One owner per output folder.
- When the user asks to "see both", build the variants in parallel lanes, each with its own files.
- Record the md5 of every delivered HTML before a builder runs, and check it after.
- Ask builders to put the full report in their final message, since their tool may refuse to write it.
- Before delivery, read every non-zero number in the check outputs.

## Quick start

```bash
K=~/.claude/skills/cinematic-decks-v2    # this skill (global: works from any project)
P=/path/to/scratchpad/my-film            # the project, outside git if customer-named: P/src/*.js, P/meta.json
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"   # global Playwright (CommonJS tools only; ESM ignores NODE_PATH)

python3 -I $K/scripts/new_film.py --out $P --pick estate,fog,act,tower \
        --theme ember --title "My film"                                    # scaffold from the library (optional)
python3 -I $K/scripts/cat_film.py $P/build/film.js $K/engine $P/src \
        --theme ember                                                       # engine (+ library if LIB. is used) + scenes
python3 -I $K/scripts/film_page.py $P/build/film.js $P/build/film.html      # bare page: window.seek(T)
node $K/scripts/probe.cjs $P/build/film.js                                  # the timeline (ids, starts, holds)
bash $K/scripts/quick.sh $P stills-a "0.5,3.2,6.4"                          # rebuild + stills into $P/q/stills-a
python3 -I $K/scripts/build_deck.py \
        --film $P/build/film.js --meta $P/meta.json --out $P/Deck-v1.html  # the presenter deck (--logo FILE: your mark)
#   images for scenes: meta.json "images": {"NAME": "FILE"} or --image NAME=FILE (film_page.py too, with --meta)
bash $K/scripts/check_all.sh $P/build/film.html $P/checks-v1                # pops, text, contrast in parallel
node $K/scripts/deckshots.cjs $P/Deck-v1.html $P/holds-v1 holds             # every hold, chrome on, errors listed
python3 -I $K/scripts/theme_check.py                                         # every colour theme against the colour rules
bash $K/scripts/lib_check.sh fog ember                                      # gate one library module in a theme
node $K/scripts/shapes.cjs $P/build/film.html                               # boxy vs organic, per hold
python3 -I $K/scripts/variety.py $P/holds-v1                                # holds that look alike
python3 -I $K/scripts/build_gallery.py                                      # library/gallery.html: every module, live
python3 -I $K/scripts/embed_scene.py HOST/src/62_x.js $P/src/30_x.js \
        --export S_X --as S_X_EMB                                         # a scene into a film on another engine copy
```

Study the finished decks in `example/reference-decks/` first (see above). Then start the code from an editable
example rather than from scratch; both pass every check:
- `example/src`: a two-part story with a pull-back reveal, callouts, holds, the gallery switch and an entry into part 2.
- `example/tower`: one continuous 46 s shot cut into three deck items (a platform's data pipeline as a tower): a
  macro open, a crane that follows the protagonist, an accelerating series, a slow reveal, a record that is parsed and
  renamed field by field, a query beam, alternating callouts, ghosting what is not the subject, a cross-dissolve entry.

## The engine in one screen

- Scene: `const S_X = (() => { ...; return { id, L, marks, draw(u, prev), /* exports for neighbours */ }; })();`
- Film: `99_main.js` ends with `return makeFilm([S_A, S_B, ...]);` (`splitScene` cuts a long shot into deck items).
- Camera: orbit keys `{t, d, p, y, f}` → `orbitCam`; schedule with `camPath([[t, key, ease], ...], u)`; `dK` drifts;
  `wind()` wind-ups. World y points down; the floor is y = 0.
- Clocks: story events on `u`; idle motion on `restClock(u, holds, w)`; `settle` slows the whole world into a hold.
- Text: `title(kicker, headline, u, t0, t1)`, `mtext` (rise from a slot, leave upward), `callout(cm, P, offs, name,
  facts, t0, u, a)`, `planeLabel` (labels on surfaces), `num` (odometer cells), `decode` (telemetry).
- Marks: `glowLine`, `dot`, `attackDot`, `cross`, `dashed`, `glass`, `glassPoly`, `iconTile`, `tchip`, `gauge`,
  `particleRing`, `dotRings`, `sectorGlow`, `analystFigure`, `avatar`, `backdrop`.
- Part switch: `ACT_NAMES.push(...)`, `makeAct(k, {face, carry, tag})`, then `enterPart(S_ACT, u, ENT, world)`; or `LIB.act`.
- Library: `LIB.<id>(opts)` returns a ready scene (`library/04_m_<id>.js`; catalogue in `LIB_INFO`); `libScene(raw, opts,
  ENTRY)` wraps a new one (entry 'dissolve' or 'push', `extraHold`). Camera moves by name: `MOVE.push/pull/crane/whip/orbit/chase`.
- Theme: `COL` comes from `THEME_COL`; `NEU('#...')` for neutrals, `BRH('#...')` for brand shades (`00_brand.js`).
- Looks and organic forms: `look: 'aurora' | 'terrain' | 'constellation' | 'editorial' | 'glass'` per scene; `ribbonPath`,
  `orb`, `swarm`/`shapePts`, `ridges`, `forceLayout`, `lightCone`/`lightPool`, `stillClock` (`02c_organic.js`, `02d_look.js`).
- Images (UI screenshots): `window.__LG[NAME]`, embedded with `--image NAME=FILE` or meta.json `"images"`; look it up
  inside `draw()`, never at a top level, and draw nothing while it is missing (`harness-integration.md`).

## Pitfalls that cost the most (full list in `failure-log.md`)

1. A seam belongs to the incoming scene: whatever is visible at an item's last hold must be drawn by the next scene at
   u = 0, with the same function, parameters and clock. Shared objects share one draw function.
2. Labels on 3D planes near the lens shear into giant wedges: always `planeLabel` (size and obliqueness guard).
3. Never hard-code which faces of a solid are visible; cylinders are the hull of their projected rims; keep verticals
   upright with a level camera and a lens shift.
4. `fillStyle` ignores invalid colours silently; only `addColorStop` throws. Colour helpers must parse each other's
   output (`hex` reads `rgb()`).
5. Large translucent gradient polygons and per-frame `ctx.filter` blurs are 50–80 ms per frame in headless Chromium:
   flat fills, cached layers.
6. Fonts: gate `__ready` on `document.fonts.load` for every weight; clear width caches on `loadingdone`.
7. Tooling: absolute paths in every command (the shell's working directory resets); set variables and `cd` in the
   parent before `( … ) &` jobs; never `pkill -f` a pattern that appears in your own command; chain with `&&`; one fresh
   output directory per render; read the real output file names back instead of rebuilding them.
8. Measure before changing colour or brightness (`dimstats.py`); "dim" is coverage and chroma, not mean brightness.
9. When the reviewer says "not impressive", the fix is a new concept with a moving camera, not more polish.
10. When given a reference, borrow devices as well as colours, and say which ones.
11. A predicate handed to `every`/`filter`/`map` gets the index as its second argument: give it one parameter only
    (`ok3(p)`; `okNear(p, near)` is separate). A defaulted `near` once silently dropped every ring past index 0.
12. Write every scene to start exactly on `prev` at u = 0 (carry something over, or cross-dissolve its world in from
    alpha 0), even a scene that opens a film: then it can be moved or inserted anywhere without a pop.
13. Canvas state leaks between frames, on the main canvas and on reused offscreen canvases (`globalAlpha`, `lineJoin`,
    composite, shadow, filter): reset all of it at the start of every frame and every compose. A leaked alpha once
    made a navy fill translucent and caused a 313k px pop.
14. Heavy isometric scenes: cache each still window by composing the frame once on a CPU canvas, and send live frames
    through the same canvas so cached equals live to 0 px. Say that this freezes idle motion at holds.
15. Draw time on a busy machine is a ratio to a known scene measured in the same run (report the load average), never
    an absolute number.
16. A collision check is only as good as its obstacle list: put the protagonist, equipment, lit bays, plates, leaders
    and the headline in it.

## Global install notes

- This skill lives in `~/.claude/skills/cinematic-decks-v2` and works from any project. Nothing needs copying into a repo.
- Harness: bundled at `harness/deck-harness.html`; `build_deck.py` uses it by default (no `--harness` needed). Pass
  `--harness` only to use another copy.
- Finished reference decks: `example/reference-decks/` (see `references/reference-decks.md`). They carry no customer
  names. Keep it that way: anonymise any deck before adding it, and work for a named customer stays in that
  customer's project folder.
- Runtime: python3, node 18+, global Playwright with Chromium (`export NODE_PATH=<global node_modules>`).
- Work for a named customer lives in that customer's project folder (or the session scratchpad), never in the skill folder.
