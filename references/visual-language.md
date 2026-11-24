# Visual language: palette, light, type, icons, people

The look was converged on over many review rounds against a product recording the audience already knows (a security
product's command-centre dashboards). It replaced a warm near-black palette that the reviewer called dim, and a multi-colour
palette the reviewer called "too much colours". The palette has since been re-themed to a dark green on black (the default `emerald` theme, below). Treat these values as the house
style; measure before changing.

## 1. Palette (`COL`, resolved from the colour theme in `engine/00_brand.js`; the values below are the default `emerald` theme)

| Key | Hex | Role |
|---|---|---|
| `bg` | `#0F1410` | The floor: a near-black with a faint green whisper (L* ≈ 6). Reads as black; never `#000000` |
| `fg` | `#F4F7FC` | Text and the brightest neutral |
| `soft` | `#E0E3E1` | Secondary text (`#D6ECD8`, the palest brand green, also works here) |
| `grey` | `#C1C5C2` | The darkest colour text may ever use on the floor (L* ≈ 80) |
| `dim` | `#79807A` | Inactive marks, never text |
| `rule`, `line`, `edge` | `#3A433C`, `#5C675E`, `#58615A` | Grids and hairlines, graphite (lift them if a check says dim) |
| `panel`, `panel2` | `#161B17`, `#1D231E` | Flat panels |
| `orange` | `#F24A5E` | **The attack** (threat red). Always glows and pulses |
| `red` | `#EFA21B` | **A break** (warning amber). Always a gap, a dash, a cross or a lock |
| `amber` | `#8DB8EC` | **People doing it by hand** (a soft steel blue). Always with a person or cursor |
| `green` | `#ADD8B1` | **What works** (pale brand green). Always with a check, so it never reads as the platform |
| `teal` | `#00CC66` | **Brand green**: light (haze, rims, power-on) in a problem part; **the platform/AI** in a solution part |
| `haze` | `#0B2E1C` | The ambient green haze from the top of the frame |

**The brand greens** (the `emerald` theme) and where they go:

| Hex | Use |
|---|---|
| `#00CC66` | The platform/AI (`COL.teal`): glows, protagonist light in a solution part, power-on edges |
| `#238A4D` | Deep fills: icon tiles (`#1A6B3B` → `#0C2A19`), lit platform surfaces, the haze's source |
| `#40A557` | Secondary lines and rims, gallery rims, the deck chrome accent (`--acc`) |
| `#ADD8B1` | What works (`COL.green`), with a check |
| `#D6ECD8` | Highlights on green (power-on cores, the brightest glints), soft text |

Neutrals are graphite with a faint green tint (OKLCH hue ≈ 152), never navy or blue slate (other themes move that tint: §1a). The SOC reference deck,
`example/reference-decks/soc-platform-deck.html`, is still in the older navy palette: borrow its devices, tempo and
finish, never its colours. The incident-response reference deck is drawn in `emerald`.

The key names are historical (they kept their role names when the hues changed): `orange` is red, `red` is amber,
`amber` is blue. Use the role, not the name.

**Rules the reviewer enforced:**
- **No grey text on a dark background.** Text is `grey` or lighter (L* ≥ 72 after blending with the floor). The
  contrast check flags anything darker. Dark text is only acceptable on light surfaces (paper, bars).
- **Bright lines.** Borders, cables, paths and grid lines that read as "dim dark grey" were rejected repeatedly. Strokes
  should be L* ≥ 38 after blending; important paths get a glow underlay plus a bright core (e.g. `#6F93BA` at 0.22
  alpha, 8 px, under `#A9BFD8` at 2 px).
- **No purple, no neon blue** as meaning colours or large areas. A restrained palette: near-black, white, the brand greens, and
  red and amber only for the attack and a break. (Violet and magenta were accepted only as one-of-nine vendor identity hues in a header
  bar; the bundled engine's default `VENDOR` list avoids them.)
- **"Too much colour" is a failure too.** Neutrals carry the frame; accents cover a small share and each means one thing.
- **Within the palette, differentiate.** When things sit side by side (consoles from different vendors, support desks,
  SOC vs support messages), give each its own hue on a header bar or bubble, not just a different label.
- Red–green safety: every meaning has a shape cue, so it survives deuteranopia/protanopia simulation (`scripts/cvd.py`).

## 1a. Colour themes (`engine/00_brand.js`)

Every film is drawn in one colour theme. `emerald` is the default and renders exactly as described above. A theme is a
near-black floor, a brand column (main, deep, line, pale, hi: one hue from bright to pale), up to two more colour
families, and the meaning colours, moved only where the brand would collide with them.

| Theme | For | Brand column: main, deep, line, pale, hi | Other families | Floor |
|---|---|---|---|---|
| `emerald` | Any story (the default) | Green `#00CC66` `#238A4D` `#40A557` `#ADD8B1` `#D6ECD8` | none | green-black `#0F1410` |
| `ember` | Corporate, executive and board stories | Bronze gold `#C58908` `#986111` `#B37B23` `#ECC692` `#F8DEC1` | deep petrol (`COL.sec`) | warm graphite `#13100E` |
| `magma` | Warm, energetic stories (a saffron lead) | Saffron `#FE9A3A` `#AE6928` `#D37F2F` `#F9C8A3` `#FEE0C5` | teal (`COL.sec`) | warm graphite `#140F0E` |
| `glacier` | Cool, calm stories (a turquoise lead) | Turquoise `#39CABF` `#35867F` `#3EA29A` `#ADDAD5` `#C8E9E4` | sapphire (`COL.sec`), also the backdrop's glow | cool graphite `#0F1215` (not navy) |
| `triad` | Multi-part stories: three colour families in one film | Green, as in `emerald` | bronze gold (`COL.sec`) and sapphire (`COL.ter`) as graded families | neutral graphite `#111213` |

The other families (main, line, pale): deep petrol `#127379` `#1B838A` `#98CDCD`; teal `#0FAAA2` `#15968E` `#AADED9`;
sapphire `#0F79BF` `#2E81C4` `#B6CEED`; bronze gold `#C58908` `#B37B23` `#ECC692` (the triad's `COL.sec`, from ember's
brand column). The three second colours differ so that each theme's factory (lanes, bot, in-progress floors) and its
aurora and constellation nebulae look its own: petrol in `ember`, teal in `magma`, sapphire in `glacier`. `triad`
differs from `emerald` only where a module draws `COL.sec` or `COL.ter` (those places, and the hive's and garden's
spare hues); elsewhere it is `emerald` on a neutral floor. The meaning colours keep the `emerald` values of §1 in every
theme, with one move: in `ember`, `magma` and `triad` a break is a caution yellow `#FAED6E` instead of amber (below).

Products of one brand share one theme: one look per brand, never a colour per product. Use
`COL.sec` only where a theme defines a secondary family.

**How a theme recolours a film without touching its design**
- `COL` roles keep their meanings in every theme: `orange` = the attack, `red` = a break, `amber` = manual work,
  `green` = what works, `teal` = the brand (the platform/AI). New keys: `brand`, `brandDeep`, `brandLine`, `brandPale`,
  `brandHi` (the brand column), `sec`/`secLine`/`secPale` and `ter`/`terLine`/`terPale` (other families),
  `glow`/`glow2` (the backdrop light).
- Neutrals are written as `emerald` literals wrapped in `NEU('#...')`: the green whisper turns to the theme floor's tint,
  lightness unchanged (so every L* rule still holds). Shades of the brand green are wrapped in `BRH('#...')`: they move to
  the brand hue. Under `emerald` both return their input, so the default renders to the pixel as before.
  `scripts/themeify.py FILE.js` wraps a scene's literals for you; re-render under `emerald` and `pixdiff.py` to confirm 0 px.
- `DE00(a, b)` (`00_brand.js`) measures how far apart two colours look (CIEDE2000, the measure `theme_check.py` uses).
  A module that picks a colour by its distance from the brand uses it: the hive and garden move a family hue that sits
  within 20 degrees of the brand's to the spare (a lime, a teal, a coral) reading farthest from the core and from its
  neighbours (at least 25 from the core), and the welcome's arrival arch turns platinum where its gold reads under 20
  from the brand. `emerald` is frozen to the pixel, so its rule is the original one: there no spare fits, and its Data
  security family keeps its green beside the green core.
- **When a brand hue collides with a meaning, the meaning moves, never the brand.** Gold and saffron sit on the break's
  amber, so in `ember`, `magma` and `triad` a break is a caution yellow `#FAED6E` (LCh hue 100, L* 92): a caution colour
  on its gap, dash or cross, and light enough for the labels some modules write in the break colour. A greener lemon
  (hue 106) read as lime or highlighter. The attack `#F24A5E`, manual work `#8DB8EC` and what works `#ADD8B1` keep their
  values in every shipped theme.
- **Colour blindness.** For red-green colour-blind viewers (deuteranopia, protanopia) the attack's red and the warm
  brands (gold, saffron, and the default green too) turn into similar yellow-olive tones that separate mainly by
  brightness and shape. Under deuteranopia the attack sits CIEDE2000 7 to 15 from a brand main (emerald 7.1, ember 9.9,
  magma 14.8) and 3 to 8 from a brand line (emerald's own line 3.0), where normal vision sees 28 to 80. The attack's
  shape cue (the pulse and the double ring of `attackDot`) carries it: keep that cue strong at every hold, in every
  theme, and never mark the attack by colour alone.
- The deck chrome (`build_deck.py`) is recoloured from the film's theme: page, surfaces, ink, the accent (`--acc`, the
  theme's `chromeAcc`) and the HUD palette.

**Choosing and checking a theme**
- Build: `cat_film.py OUT.js ENGINE PROJECT/src --theme ember`; put `"theme": "ember"` in meta.json and
  `build_deck.py` refuses a film built in another theme. A bare film page also takes `?theme=ID` without a rebuild.
- `python3 -I scripts/theme_check.py` measures every theme: floor L* 3–12 and never pure black; text L* ≥ 72; lines L* ≥ 38;
  every colour family the theme defines against every meaning colour CIEDE2000 ≥ 20 (normal vision) and ≥ 7 under
  deuteranopia and protanopia (the approved default look's own floor); only the brand family may sit near what works;
  chrome ink ≥ 7:1, accent ≥ 3:1. It fails loudly.
- `node scripts/theme_sheet.cjs FILM.html OUT "t,t"` renders the same frames in every theme; tile them with `tile.py`.
- Add a theme: one entry in `THEMES` (brand column, optional secondary, floor, role moves, chrome accent, glow), then
  `theme_check.py`, then a theme sheet and `lib_check.sh` on a few modules in the new theme.
- Tuning notes, measured on the library:
  - Warm brands have little room: the attack's red and the break's amber flank them. A gold or saffron brand moves the
    break (to the caution yellow). A coral brand would move the attack to rose instead, but a rose attack beside a coral
    brand stops standing out even where CIEDE2000 passes, so no shipped theme does that.
  - Keep a moved role light: a deeper amber break left break-coloured labels below L* 72 (stamps, tags, renewal counts).
  - Keep the brand main at L* ≥ 72, or dark enough that modules lift it for text (`soc` lifts a brand whose luma is
    under 150): a saffron at L* 71 left one grey glyph. Ember's gold sits at L* 61.5 (luma 140); a brighter gold crowds
    saffron (it is CIEDE2000 13.5 from it now) or reaches luma 150.
  - `BRH` keeps HSL lightness and scales saturation by the brand's: a warm brand with low HSL saturation turns every
    `BRH` shade muddy (a gold at 0.51 gave an olive haze; ember's gold is 0.92), and shades moved to an orange hue lose
    L* (in `magma` the neutral icon-tile rim, `BRH('#96D9A7')` at 0.48, counts as a dim line, as in earlier warm themes).
  - A gold also turns olive or mustard when it is dark (its dark shades sit near LCh hue 85). A theme's `brh` field
    gives `BRH`'s darkest shades their own HSL hue, easing back to the brand's own by mid lightness: `ember` uses 31, so
    its haze, icon tiles and deep fills read as bronze (LCh hue about 70) while its lit tops stay gold. `orb()` shades
    from the main colour itself, so the main is a warm, saturated gold (LCh hue 78, chroma 67), not a yellow one.

## 1b. Looks and the organic vocabulary (`engine/02d_look.js`, `engine/02c_organic.js`)

A theme is colour; a **look** is form and light: the stage (backdrop), and a finish over the whole frame (bloom, grain,
vignette). Each scene picks one (`look: 'aurora'` on the scene, or `opts.look` on a library module), so a film can
change looks between parts. The film driver blends the backdrop and the finish across each scene's entry, so seams
stay at 0 px.

| Look | Stage | Finish | Use for |
|---|---|---|---|
| `glass` | graphite floor, soft top light | none | hand-written scenes that need the plain house look |
| `studio` (library default) | the glass stage in a lit room: light shafts from above, a key light on the floor, floor haze | gentle bloom, grain, vignette | panels, consoles, isometric worlds |
| `aurora` | deep floor, slow nebulae in the brand and secondary colours | bloom, grain, vignette | swarms, orbs, ribbons, light |
| `terrain` | a night horizon with a low glow band | light bloom, haze, vignette | landscapes, ridge lines, maps, depth as time |
| `constellation` | a static star field, a faint nebula | strong bloom | networks, nodes, points of light |
| `editorial` | a flat, quiet ground | grain only | big type, numbers, full-frame statements |

**The organic vocabulary** (use it to get away from boxes; every function is pure, so holds stay still):
- `noise2`, `noise3`, `fbm2`, `curl2`: smooth hashed noise and curl drift (smoke-like motion, terrain).
- `catmull`, `polyPart`, `polyAt`: splines through a few points, drawn on by length, positions along them.
- `ribbonPath(pts, w, col, a, { tube, glow, fade })`: lit ribbons and tubes with tapering width.
- `orb(x, y, r, col, a, { light, halo, rim })`: a lit sphere with a key light, a rim and a halo.
- `shapePts(kind, n, o)` + `swarm(A, B, k, T)` + `drawSwarm`: particles that gather from one shape into another
  (ring, disc, spiral, cloud, grid, arc, wave, sphere) on a curl swirl.
- `ridges(cm, o)`: terrain as ridge lines, far to near, each hiding the ones behind, with glowing stretches.
- `forceLayout(n, edges)` + `curvePts`: a network laid out once, with soft curved edges.
- `lightCone`, `lightPool`: beams and pools of light (additive).
- `stillClock(u, holds)`: a rest clock that is exactly still around each hold. Use it for crowds and clocks: plain
  `restClock` leaves sub-pixel drift that adds up to thousands of changed pixels at a hold, and can flip a counter digit
  on the last frame (a seam pop).

**Variety rules** (measured, not by eye):
- `node scripts/shapes.cjs FILM.html` counts what each hold draws: box (panels, cards, faces), line, curve and point,
  by ink size. A hold is boxy at 0.55 or more. A film flags when more than half its holds are boxy, or when three in a
  row are. Calibration: the glass modules score 0.6–0.99 (board, estate, calendar, threads, factory, hive); `soc`,
  `wall` and `welcome` sit in between; the organic modules score under 0.2.
- `python3 -I scripts/variety.py HOLDS_DIR` compares consecutive holds (layout, edge directions, the colour of what
  is drawn). Two holds above 0.90 read as the same picture with different words.
- Use at least three looks or form families per film. Alternate boxy and organic scenes; never more than two boxy
  holds in a row.
- Type stays crisp in every look: with a finish, the film driver holds text back and draws it after the bloom, grain
  and vignette (same transform, alpha and font), so words never glow or blur.
- `library/forms.json` (from `scripts/lib_forms.py`) records each module's measured boxiness; `new_film.py` warns about
  3+ boxy scenes in a row or too few looks, and names organic twins to swap in (`twin:` in a module's catalogue entry).

## 2. Why a dark film looks dim (and how to measure it)

A dark film was called "very dim" while the product recording, measured, was about as dark overall (mean L* 8.1 against
7.2). The difference was what the dark was made of:

| Metric (CIE L*) | Dim version | Product recording | After the fix |
|---|---|---|---|
| Mean L* | 7.2 | 8.1 | 11.6 |
| Frame below L* 8 ("pure black") | 83 % | ≈ 30 % | 30 % |
| Lit area that is solid shapes, not hairlines | ≈ 0 % | high | much higher |

Causes, in order: a true-black floor with no colour; warm brown-greys (warm darks look underexposed); hairlines and small
text instead of lit surfaces; accents that covered a tiny share of the frame; no glows or haze. Fixes: a near-black floor with a
centre lift and a green top haze (`backdrop()`); graphite glass lit from the top; filled icon tiles; glows under lines;
floor pools of light; brighter accents covering more of the frame.

`scripts/dimstats.py` reports meanL, black %, lit %, bright %, colour %, chroma and fill % (lit pixels that survive a
5 × 5 erosion, i.e. solid shapes). Run it on deck hold screenshots and on the reference, and compare medians.

## 3. Light

- **Backdrop**: near-black floor, a radial lift behind the middle of the frame (`#1F2821` → transparent) and a faint
  green haze from above. Every scene sits on it; a part switch's hall is darker (`#0A0E0B`) so lit screens read as the light.
- **Glows**: lines that matter are drawn twice, a wide faint stroke and a thin bright core (`glowLine`). Dots that matter
  have a radial glow (`dot(..., glow)`).
- **Floor pools and reflections**: a soft ellipse of light under lit objects; a mirrored, fading wash for screens.
  Reflections must be soft (gradient to nothing by ~55 %) or they read as slabs.
- **Rim light on people and objects** from the thing they face, warmed by the key colour of the moment (the attack's red
  before, the brand green after).
- **Haze and fog by depth**: alpha falls with distance (`fog = Z => cl((far - Z) / span)`) and the far edge of a field
  fades into a horizon band; a hard far edge looks cheap.

## 4. Surfaces and marks

- **Glass** (`glass`, `glassPoly`): slate gradient lit from the top (`#1B2836` → `#0E1824`), a cool hairline rim
  (`rgba(150,185,225,0.42)`), a top highlight, optional tint pooling in the top-left corner. Gradient fills on large
  translucent polygons are slow in software rendering: use flat fills for big 3D panes.
- **Rounded corners** on consoles and cards (the reviewer asked for "curved a little"): r ≈ 18 px at full size, projected
  as a polygon with 6 segments per corner.
- **Icon tiles** (`iconTile`): a filled rounded square (deep teal `#11404B` → `#0B2632`, lit from the top) with a white
  line glyph; a role hue tints the tile. Inactive icons stay white, not grey: motion already highlights the active one.
- **Chips** (`tchip`): icon + label in a glass pill, tinted by a hue. Measure with `tchipW` before placing neighbours.
- **Header bars per vendor**: `mix(VENDOR[k], '#0B1724', 0.40)` with a white glyph and white text; the console's own
  sparkline in the same hue.
- **Devices from the reference dashboards**: dotted polar rings (`dotRings`), a particle ring in two bands with a clear gap
  at the line (`particleRing`; particles on the line read as noise), gauges with a glowing head (`gauge`), a lit sector
  (`sectorGlow`), tick scales (`ticks`), streams/ribbons into and out of a core, tinted cards.
- **The attack** (`attackDot`): bright, glowing, pulsing ring. **A break** (`cross`, `dashed`, gaps): amber shape (a
  caution yellow in `ember`, `magma` and `triad`).

## 5. Type

- **Display**: Manrope (variable 200–800), embedded as base64 `@font-face` so the deck works offline; weight 500 for
  headlines (600 was "too thick" on dark), 300 for big numbers. **Labels**: Inter (falls back to system sans).
  **Code cells** (fixed-width tables): a true monospace, or per-character cells overlap.
- **No all caps anywhere**: not on screen, not in the deck chrome (the harness upper-cases its chapter strip; the build
  patches that), not in the notes. `scripts/sentcase.py` converts string literals, keeping acronyms (EDR, SIEM, SOC…).
- **Not bold**: captions and chrome at 500, not 700–800.
- **Sizes at 1600 × 900**: headline 46 px (auto-fit down if it would clip), kicker 14 px, callout name 18 px, callout
  facts 14 px, chips 13–14 px, node labels 14 px. Under ~12 px is texture only (the text audit flags it).
- **Sentence case**, short words, no full stops in labels; headlines may end with a full stop.
- Wait for fonts before the first frame (`document.fonts.load(...)` in the ready hook) and clear any text-width cache on
  `loadingdone`, or widths measured with the fallback font misplace text.

## 6. Icons

One family: a 24-unit grid, strokes of one weight with round caps (`ICON_D`), built lazily as `Path2D` on first use (the
build reads the timeline in Node, where `Path2D` does not exist). Tools are told apart by icon, not colour. Every tool,
chapter, counter and clock gets an icon; text-only tool names were rejected.

The keys, by use (`icon(key, …)`, `iconTile(key, …)`, `tchip(…, {key})`):

| Use | Keys |
|---|---|
| Security tools and data | `edr siem ndr identity vuln intel cloud casb email ueba soar exposure firewall datalake vpn dlp waf pam mdm` |
| Platform engines and services | `rule brain branch shield file radar route query model gauge case forensic chat agent` |
| Infrastructure | `server cube code plug lock` |
| Work, time and people | `person support contract audit itsm wrench clock calendar coin bolt alert check` |

Missing an icon? Add it to `ICON_D` in the same 24-unit style (one stroke weight, round caps, no fills) rather than
using text; a test build added twelve for a platform story (rules, analytics, causality, prevention, file integrity,
attack surface, attack paths, cases, forensics, collaboration, servers, workloads).

## 7. People

- **The analyst** (`analystFigure`): seen from behind at a desk, lit like a film figure: rim light from the scene in
  front (warmed by the key colour), a cool fill that rounds the back, darker flanks, shoulder blades, a collar, the neck,
  hair with a sheen, a headset with a status light, a mesh chair. Options: `turn` (head follows the action), `lean`
  (leans in to decide), `breath` (a clock that rests at holds). A flat dark silhouette was called "too basic" and "flat".
- **Avatars** (`avatar`): hue gradient, glossy top, ring, initials or glyph, for owners of cases and desks.
- Show the person's agency visibly: when a person approves, a pulse travels from them to every action it releases, and
  each action closes as the pulse arrives (cause, then effect).

## 8. Things the reviewer called out by name

| Feedback | What fixed it |
|---|---|
| "Too dim" | Near-black (not pure black) floor, lit surfaces, glows, haze, brighter accents (section 2) |
| "Gray text on a dark background" | Contrast rule, check, raise every label to `grey` or lighter |
| "Lines very dim, brighten them a lot" | Glow underlay plus bright core on every path |
| "I hate all caps" | Sentence case everywhere, including chrome |
| "Bold too thick" | Weight 500 |
| "Icons gray → white" | Inactive icons white; motion marks the active one |
| "Each product a different colour" | Vendor hue on header bar and sparkline |
| "Text box horizontal while the device is tilted" | Labels drawn on the device's plane (`onPlane`) |
| "Border too close to the plugs" | Padding on both sides; measure, don't eyeball |
| "3D looks garbage" | Correct visibility (hull cylinders), a level camera with lens shift |
| "Dots too close to the line, like noise" | Two particle bands with a gap at the line |
| "Opening weak, unused real estate" | A full-frame opening (an orbit of every tool streaming alerts), then narrow to one |
| "Human too basic" | The lit, living analyst figure |
| "Boxy" | Replace boxes with a spatial metaphor (a radial map with fences sweeping shut) |
