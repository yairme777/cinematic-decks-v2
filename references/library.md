# The animation library: ready-made scenes, picked by name

The library turns the approved scenes of the SOC reference deck (`example/reference-decks/soc-platform-deck.html`) into
reusable, parameterised modules, each keeping its original camera, tempo and holds; the organic modules (`path`,
`number` and the twins) are new. The words come in through options (the defaults are generic, story-ready words), and
the colours follow the colour theme. Browse them playing in any theme: open `library/gallery.html` (rebuild it with
`python3 -I scripts/build_gallery.py` after adding a module).

## The modules

| Call | Name | Category | Look | Length, holds | Boxy | Proves |
|---|---|---|---|---|---|---|
| `LIB.welcome` | The arch | opener | studio | 7.5 s, 1 | 0.63 | Welcome: through a corridor of arches to the title and the presenter (and your logo, if one is embedded) |
| `LIB.open` | The command centre | opener | studio | 13.6 s, 2 | 0.50 | One alert among thousands is where the story starts; the agenda of the problem |
| `LIB.threat` | Machine speed | problem | studio | 22.1 s, 3 | 0.51 | AI-driven attacks run from discovery to exfiltration at machine speed |
| `LIB.path` | The attack path | problem | constellation | 12.6 s, 1 | 0.02 | An attack path crosses tools: each tool saw one hop, no one saw the whole path |
| `LIB.estate` | The estate | problem | studio | 11.8 s, 1 | 0.90 | Today’s SOC is a set of silos: separate tools, data, analytics and automation |
| `LIB.islands` | The archipelago | problem | constellation · twin of estate | 13.6 s, 1 | 0.02 | Today’s SOC is a set of silos: every tool an island, nothing joins, correlation by hand |
| `LIB.wall` | The wraparound wall | problem | studio | 20.78 s, 1 | 0.56 | One attack, nine consoles: investigation is manual and disconnected |
| `LIB.machine` | The machine that waits | problem | studio | 14.2 s, 1 | 0.91 | Automation fetches at machine speed, then waits on a person at every junction |
| `LIB.board` | The split-flap board | problem | studio | 10.8 s, 1 | 0.94 | No common language: every tool names the same user, host and time differently |
| `LIB.aliases` | Five names | problem | editorial · twin of board | 11.6 s, 1 | 0.09 | No common language: every tool names the same user differently, so nothing joins |
| `LIB.prism` | The burst | problem | studio | 8.8 s, 1 | 0.67 | One attack, many investigations: every tool opens its own case |
| `LIB.spectrum` | The spectrum | problem | aurora · twin of prism | 10.2 s, 1 | 0.13 | One attack, many investigations: every tool opens its own case |
| `LIB.plan` | The containment map | problem | studio | 12.8 s, 2 | 0.37 | Partial containment: each console closes its own piece, and the attacker walks out through the gap |
| `LIB.mirror` | The kaleidoscope | problem | studio | 10.6 s, 1 | 0.43 | Data duplication: one source, collected, stored and paid for once per tool |
| `LIB.fog` | Into the fog | problem | studio | 11.8 s, 1 | 0.81 | Different retention per tool: the trail is gone when you need it |
| `LIB.haze` | Into the haze | problem | terrain · twin of fog | 12.2 s, 1 | 0.19 | Different retention per tool: the trail is gone when you need it |
| `LIB.layers` | The exploded view | problem | studio | 12.2 s, 1 | 0.97 | ML starved of connected data: each model sees only its slice |
| `LIB.cap` | The cap | problem | studio | 11.6 s, 1 | 0.75 | Visibility capped by licence: the sources that matter are never onboarded |
| `LIB.ripple` | The ripple | problem | studio | 14.4 s, 1 | 0.86 | Collection upkeep: one format change breaks every parser, fixed by hand one tool at a time |
| `LIB.plugs` | The plugs | problem | studio | 9.8 s, 1 | 0.68 | Action upkeep: one API change and every integration that acts through it breaks |
| `LIB.tree` | The call tree | problem | studio | 12.6 s, 1 | 0.53 | Agentic AI waste: one question fans out into dozens of tool calls for an uncertain answer |
| `LIB.calendar` | The renewal calendar | problem | studio | 13.2 s, 1 | 0.96 | Licence and contract sprawl: there is always a renewal in negotiation |
| `LIB.orbits` | The orbits | problem | constellation · twin of calendar | 13.2 s, 1 | 0.20 | Licence and contract sprawl: there is always a renewal in negotiation |
| `LIB.threads` | The threads | problem | studio | 11.2 s, 1 | 0.99 | One issue, many support channels: five cases, no single owner |
| `LIB.tangle` | The tangle | problem | aurora · twin of threads | 11.2 s, 1 | 0.01 | One issue, many support channels: five cases, no single owner |
| `LIB.onboard` | The long onboarding | problem | studio | 13.6 s, 1 | 0.71 | Months to productivity, and knowledge held by a few people |
| `LIB.dossier` | The dossier | problem | studio | 9.8 s, 1 | 0.97 | One audit question, many tools: evidence assembled by hand, some of it gone |
| `LIB.gather` | The gathering | problem | aurora · twin of dossier | 10.6 s, 1 | 0.01 | One audit question, many tools: evidence assembled by hand, some of it gone |
| `LIB.act` | The gallery | switch | studio | 5.4 s, 1 | 0.57 | Where we are in the story: one part ends, the next begins |
| `LIB.tower` | The tower | platform | studio | 46 s, 4 | 0.48 | Every source in, one data model, dozens of engines, ending as action |
| `LIB.soc` | One fabric | platform | studio | 30.147 s, 3 | 0.42 | All data in one model; alerts become a few ranked incidents; AI proposes, people approve |
| `LIB.river` | The river | platform | aurora · twin of soc | 18.2 s, 2 | 0.03 | Many alerts become one story: normalised, correlated, ranked first, answered |
| `LIB.hive` | The hive | platform | studio | 63.15 s, 8 | 0.75 | A modular platform: dozens of use cases switch on, one by one, on one data lake |
| `LIB.garden` | The garden | platform | aurora · twin of hive | 34.8 s, 4 | 0.01 | A modular platform: use cases bloom, family by family, on one data lake |
| `LIB.factory` | The factory | platform | studio | 101.8 s, 17 | 0.83 | An AI agent secured at every layer: each floor of control has its gates, and every verdict lands in one SOC |
| `LIB.membrane` | The membranes | platform | constellation · twin of factory | 41.57 s, 5 | 0.01 | An AI agent secured at every layer: each layer has its gate, and every verdict lands in one SOC |
| `LIB.results` | The ceiling | proof | studio | 18.7 s, 3 | 0.48 | The sum of the problems: burden rises, maturity hits a ceiling, nothing is measured |
| `LIB.number` | The statement | proof | editorial | 11.6 s, 2 | 0.00 | One big number and what it means: a count that collapses to the one that matters |
| `LIB.wip` | Work in progress | closer | studio | 7 s, 1 | 0.84 | The story goes on: the platform is still being built |

Each module's options are listed in the header of `library/04_m_<id>.js` and in the gallery card ("Options").
The modules are listed in a typical story order (the gallery uses the same order). `tower`, `soc`, `hive` and
`factory` are platform stories with generic capabilities in their default words (change them through opts). The problem
modules are vendor-neutral: their default words name market categories, never a customer. `estate` and `open` list
example tools; replace them with the customer's own.

`tower` also puts technical strings on screen: the query typed at its second hold (`query`: one line of about 45
characters; it types at 46 a second) and the record parsed field by field (`record`: its rows from top to bottom,
`{ n, v, x }` for a field that stays and is renamed to its data-model name `x`, `{ n, v, cut: 1 }` for one that parsing
drops; keep four kept rows, the renaming is timed for them). The defaults (`events | filter model.source.ip = …` and the
`model.*` field names) are an illustrative placeholder, not any product's syntax: replace them with the presented
product's documented query language and data-model fields (`content-research.md`), or keep them and say in the notes
that they are illustrative.

## Picking by story beat

Every story beat has a glass module and (most) an organic twin; mix the two families so no more than two boxy holds run
in a row (Boxy above: 0.55+ is boxy, measured by `scripts/shapes.cjs` and stored in `library/forms.json`).

- **Open the meeting:** `welcome` (the arch: the title and the presenter, plus your own mark with `build_deck.py --logo FILE`; set
  `presenter`/`role`, or `new_film.py --presenter "Name|Role"`), or `open` (the command centre and the chapter ring).
- **Why now / urgency:** `threat` (machine-speed attacks), `path` (an attack hopping across a constellation: five hops,
  five tools, no one saw it).
- **The customer's world as it is:** `estate` or `islands` (the estate as an archipelago of silos).
- **The analyst's pain:** `wall` (one attack, nine consoles), `machine` (automation fetches, people stitch), `board` or
  `aliases` (one user, five names, as big type), `prism` or `spectrum` (one attack, seven investigations), `plan`
  (contained in one console, open in another).
- **The data problem:** `mirror` (one source paid for three times), `fog` or `haze` (retention), `layers` (models that
  each see a slice), `cap` (visibility capped by licence).
- **The upkeep problem:** `ripple` (one format change, fixed in every tool), `plugs` (one API change, every connector
  breaks), `tree` (agentic AI: one question, dozens of tool calls).
- **The commercial and people problem:** `calendar` or `orbits` (renewals as moons crossing a line), `threads` or
  `tangle` (support cases as knotted ribbons), `onboard` (months to productivity), `dossier` or `gather` (one audit
  question, eight tools).
- **Part change:** `act` (the gallery). The only device that may repeat: once per part change.
- **The platform:** `tower` (every source in, one data model, engines, action), `soc` or `river` (alerts to incidents
  to an approved response), `hive` or `garden` (a modular platform growing from one data lake), `factory` or `membrane`
  (securing AI). Cut the long ones into deck items with `splitScene` (each header says how).
- **Proof and close:** `results` (the ceiling on maturity), `number` (one big number collapsing to the one that matters),
  `wip` (the work-in-progress pull-back: the story goes on).

A problem part stays problem-only: put `act` between the problem modules and the platform ones.

**Looks.** Glass modules default to `studio` (lit glass); the organic ones bring their own (`aurora`, `terrain`,
`constellation`, `editorial`; see `visual-language.md` §1b). Any module takes `look:` to change its stage and finish.

## Using them

```js
// src/99_main.js of a film project
return makeFilm([
  LIB.estate({ headline: 'Twenty tools. Each one a silo.' }),
  LIB.fog({ tracks: [{ n: 'EDR', r: 30 }, { n: 'SIEM', r: 90 }, { n: 'NDR', r: 7 }, { n: 'Identity', r: 30 }, { n: 'Cloud', r: 365 }] }),
  LIB.act({ parts: ['The problem', 'The answer'], to: 1 }),
  LIB.tower(),
]);
```

Or scaffold it: `python3 -I scripts/new_film.py --out PROJECT --pick estate,fog,act,tower --theme ember` (it warns when 3+
boxy scenes run in a row or the film uses too few looks, and suggests organic twins; `--strict` makes that an error). This writes
`src/99_main.js` and a `meta.json` with one beat and one note stub per hold, so `build_deck.py` passes on the first
build. Then fill in the beats, the notes and the words. `cat_film.py` adds the library by itself whenever a project file
uses `LIB.`; mix library modules freely with hand-written scenes (`S_X`) in the same `makeFilm` list.

Options every module takes:
- `id`: at most 8 characters (the deck rail);
- `extraHold`: seconds added to its final hold;
- `entry`: `'dissolve'`, the default, cross-dissolves in over the previous frame; `'push'` flies into a point of it
  first, set by `from: [x, y]`, default the centre. `wall` and `mirror` default to `'push'`. Modules with their own entry (`tower`,
  `act`) ignore it.

Every module starts exactly on the previous scene's last frame, so any order has a 0 px seam, including as the first scene.

## The contract (for a new module)

- One file, `library/04_m_<id>.js`: `libModule(id, info, factory)`. The `info` fields are `name`, `category`
  (opener | problem | switch | platform | proof | closer), `proves`, `best`, `opts` (name → description), optional
  `demo` (opts the gallery needs) and `entry: 'own'`. The factory takes `opts` and returns `libScene(raw, o, ENTRY)`.
- `raw` is a normal scene `{ id, L, marks, draw(u) }` that never uses `prev`. ENTRY is the hand-off window the
  original scene used (its bespoke hand-off is removed). `ENTRY = null`: the scene draws its own entry from `prev`.
- **No top-level names**: every helper and constant lives inside the factory. All modules are concatenated into one
  scope, and a clash breaks every build.
- **Content in, design kept:** lift words, counts and names into `opts` with the original as defaults; keep camera,
  timing and holds.
- **Theme it:** `python3 -I scripts/themeify.py library/04_m_<id>.js`, then map by hand what it leaves:
  - old navy literals → `NEU()` of the default (`emerald`) neutral at the same lightness;
  - meaning colours → `COL` roles.
- **Holds at rest:** idle motion runs on `restClock(u, holds, 0.8)`. Anything indexed from a clock must interpolate,
  never `floor()` to the nearest point. A rest clock lands on round values at a hold, and a floored index then hops
  in the last frame. That cost a 1340 px seam pop in `prism`.
- **A demo:** `library/demos/<id>/src/99_main.js` with `return makeFilm([LIB.<id>()]);`.
- **The gate:** `bash scripts/lib_check.sh <id> emerald` and `... <id> ember` (timeline, pops, text audit, contrast,
  hold stills in `q/lib/`). Then a pair test with another module before and after it (seams 0 px). Then rebuild the
  gallery, and add the module to the table above.

## Not in the library: kits in a reference deck, and a recipe

The Atlas node map, the UI screenshot window cards and the four-storey building are not modules: they ship as kits in
the incident-response reference deck, with the scenes that use them (`05_map.js`, `07_cards.js` and `06_building.js` in
`example/reference-decks/incident-response-deck/src/`; `references/reference-decks.md` says what each does and where
the deck uses it). Copy a kit into a film's `src/` and write the scenes on it, as the deck does (the building and the
cards need `05_map.js` too), or make a module of it following the contract above. The isometric investigation film
("From alert to verdict") came from a deck that no longer ships; `references/reference-decks.md` keeps it as a recipe.
Its kit (the isometric renderer and its depth-sorted flush, the gate builders, the bot) already runs inside `factory`,
which tells a different story (securing an AI agent); the recipe says how to copy the module and reuse it. The
screenshot cards embed their images with `--image NAME=FILE` or a meta.json `"images"` map (the deck's `meta.json` is
the worked example), and the scene draws `window.__LG[NAME]` (`harness-integration.md`, "Images in a film").
`build_gallery.py` embeds only a logo, so a module that draws screenshots shows its cards in a film, not in the gallery.
