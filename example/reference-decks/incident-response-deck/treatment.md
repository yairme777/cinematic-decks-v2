# Anatomy of a contained incident: treatment

Deck id `incident-response-deck` · theme `emerald` · 11 items · 15 holds · 137.4 s (2 min 17 s) · status: built. The deck is
`../incident-response-deck.html`; `README.md` lists the files and the commands that rebuild and check it, and each scene file
opens with its treatment block and its departures from this design.

A reference deck that replaces the dropped one as the skill's working example of three devices, each carried across two
or three items at the quality bar of `soc-platform-deck.html`:

1. **The estate map** (the Atlas recipe): one node map of the company's sites, flown by a camera that tilts and turns in
   flight and squares up face-on at every hold. Items `estate`, `spread`, `contain`, and the ground of the card items.
2. **The four-storey building** (the building recipe): the headquarters as four storeys with two lifts, a following
   crane camera and an x-ray cross-section. Items `breach`, `descent`.
3. **UI screenshots as window cards** (the screenshot-card recipe): three console screens of the response team, each in a
   graphite window card on the map, each with its own beat: the incident card rises out of the security-operations card
   on a crane (`triage`), the host card's chart drops to zero live as the map's call-out thread is cut (`isolate`), the
   identity card's sessions flip to Revoked one by one (`revoke`).

Everything is fictional. The company is never named (on screen, in the notes or in the screenshots: an invented name
may match a real firm), so it is "the company" or a role. Its hosts, accounts, addresses and times are invented, the
console is invented (rendered from small HTML pages in `shots/src/`, titled "Response console"), and every number is
illustrative. Nothing comes from any vendor, product, customer or person. No person is named: people are roles (the
night dispatcher, the night analyst, the shift lead).

Built as designed below, with the departures each scene file records in its opening comment. The integration added:
`src/08_rest.js` (every hold exactly at rest: the welcome, the part switch and the dot's pulse in Part 2 reach their hold
0.15 s early), the laptop's contained ring drawn tight round its marker (it crossed floor 4's number and HQ's name), and a
headline on `outcome`'s second hold (see its block).

The director's review (17 numbered fixes) changed, in this design and in the code: the welcome's words fade with it under
the estate's dissolve; the x-ray cross-section is seen low (yaw 22°, pitch 20°), a band per storey; the contain hold is calm
(the sites' red quietens once fenced); isolate and revoke say what they will do ("First, cut the laptop off.", "Then revoke
the key everywhere."); the window cards carry their image in perspective through their flights; the screenshots' secondary
text is white enough; the estate steps back round the triage holds; the alert stream runs into its card; the dot rests
over the laptop's desk with the only light pool; the building is richer and the breach hold closer; the overview's cards
centre their words and the portal moved off its stub of road; the outcome's words get 3 s; the frame cost of the x-ray
went down (its still window is cached); the HQ card's digits are 15 px and its badges sit off the red. Each scene file
says what changed in its opening comment.

The verification that followed changed: every outgoing headline leaves upward out of its slot (the faded exits, a
workaround for an engine that dropped `mtext`'s slot clip under a finish, are gone; `contain`'s words leave the same way
as `outcome` dissolves in, so its kicker rises into an empty slot); the breach hold's view sits 42 px lower, so the back
wall's top corner stays below the headline; the part switch's clock rolls a full cell per digit, with no cross-fade, and
its tag is set at weight 500; the laptop's contained ring sits on a disc of the card's fill, its marker without a glow;
the isolate and revoke captions name the action ("06 Cutting the laptop off", "07 Revoking the key everywhere"); the
console screens' footer lines are set at weight 500 (at the revoke card hold their strokes measured L* 70 to 72 at p90,
now 76 to 77), and `CARDS.SPEC.identity.applied` was re-measured for the wider line (0.1279 to 0.1295).

---

## 0. The story in one paragraph

A post-incident review for security leaders. At 02:14 a night dispatcher on the top floor of a freight company's
headquarters clicks a link in a booking confirmation. The intrusion works its way **down** the building, floor by
floor: a laptop, an administrator's key lifted on the IT floor, the finance share, the backup console in the server
room, in nineteen minutes. With the stolen key it no longer needs the laptop: it signs in at three more sites. Part 2
replays the night from the response team's chair, from 02:29: 214 alerts become one incident whose next steps wait for
an analyst, the laptop is cut off in one step, and every session of the stolen key is revoked, suggested by the
assistant and approved by the shift lead. Contained at 02:51, before the first shift. The message: **seeing the whole
path at once, and acting on the identity as well as the laptop, is what contained it in time** (AI-assisted, with
analysts in control).

Why the attack goes down, not up: the director's rules say burdens fall from above and only resolution rises
(`director-rules.md` §2). "Deeper into the network" is a descent, the camera's crane down means weight and detail, and
the crown jewels (finance, backups) sit low in the building. The containment is the rise: fences that close and a dot
that stops pulsing.

## 1. Grounding: what this deck borrows, and from where

| Device | Borrowed from | What changes here |
|---|---|---|
| The welcome arch | `LIB.welcome` (the reference deck's welcome) | words only |
| The gallery part switch | engine `makeAct` / `enterPart` (`section-switch.md`) | the dot is carried, so `makeAct` is called directly with a face that leaves the dot out; the face rewinds the night (spokes retract, the clock rolls back to 02:29) |
| The closing statement | `LIB.number` | 37 minutes collapsing to 0 records |
| The estate map | the Atlas recipe (`reference-decks.md`): face-on still holds, tilt and yaw that rise and fall in flight, the van Wijk–Nuij zoom and pan, solid cards and thick ribbons, silhouettes, nested dives; `LIB.path` (ribbons) and `LIB.islands` (an estate on the floor framed from above) | built as the kit `MAP` (`src/05_map.js`): 11 sites, red spread spokes, the call-out thread, fences, pulses |
| The building | the four-storey building recipe, on `LIB.factory`'s kit (solids, depth-sorted flush, lanes, decals, `fitView`, the still cache V19), sliced by a script with asserted cuts (V16); the reference factory's plates and leaders (V13) | built as the kit `BLDG` (`src/06_building.js`): four storeys stacked straight up, two lifts, the engine's attack dot instead of the bot, an x-ray cross-section |
| The window cards | the screenshot-card recipe, images embedded by name (`meta.json "images"`) | built as the kit `CARDS` (`src/07_cards.js`): exact face-on at the holds, in perspective in flight (strips under affine transforms), three different payoffs (a rise, a live chart, rows flipping) |
| The following crane | `LIB.tower`'s `riseK(u)` follows `heroY(u)` | `BLDG.follow(p)`: the camera's height follows the dot down the lifts; the incident card's rise is the same idea on the map (`CARDS.riseKey`) |
| Cause, then effect | `visual-language.md` §7 (a pulse from the approval to every action it releases) | in the identity card (a pulse to each session row as it flips) and on the map (pulses from the identity card to each site) |
| The tower's reveal | `LIB.tower` (the whole tower, one callout per level on alternating sides) | the x-ray cross-section: the building at full height right of the headline, one callout per storey |

Copied text: none. Copied code: the factory kit, sliced by a script (see the header of `src/06_building.js`).

## 2. The angles (content first)

| # | Angle | What actually happens | What it hurts |
|---|---|---|---|
| 1 | The estate at night | Eleven sites, one headquarters, two analysts on the night shift | the stage: scale against a small team |
| 2 | In through the top floor | A booking link clicked on a dispatch laptop at 02:14; an unsigned viewer calls out every 30 s | initial access, unseen by the user |
| 3 | Four floors down | 02:27 an admin session lifted on the IT floor, 02:31 the finance share read, 02:33 the backup console reached | dwell time, privilege, the crown jewels |
| 4 ★ | One stolen key, three more sites | The key signs in at Warehouse north, the cold store and the cloud tenant (02:36–02:41) | blast radius: identity is the way across |
| 5 | Many alerts, one incident | 214 alerts from one attack grouped into one incident; the assistant drafts the next steps and nothing runs until an analyst approves | analyst load, time to understand, control |
| 6 | The laptop cut off | Isolated at 02:38 in one step; its call-outs drop to zero | containment speed |
| 7 ★ | The key revoked everywhere | Isolation alone was not enough: every session of the key revoked, suggested by the assistant, approved by the shift lead (02:44) | identity containment, people in control |
| 8 | Contained before the first shift | Every touched site checked and fenced by 02:51 | outcome |
| 9 | The outcome | 37 minutes from the click to contained; no records left the network | the board's question |

★ = additions to the brief. Part 1 (angles 1–4) is problem-only: no console, no product. The console appears only after
the part switch.

## 3. The film at a glance

| # | Id | Device | Library or new | Look | Length | Holds (scene time) | Starts at (film) |
|---|---|---|---|---|---|---|---|
| 1 | `welcome` | the arch | library: `LIB.welcome` | studio | 7.5 s | 7.5 | 0.0 |
| 2 | `estate` | map | new, on `MAP` | constellation | 10.0 s | 10.0 | 7.5 |
| 3 | `breach` | map, then building (a dive through the HQ card) | new, on `MAP` + `BLDG` | studio | 11.0 s | 11.0 | 17.5 |
| 4 | `descent` | building | new, on `BLDG` | studio | 17.5 s | 17.5 | 28.5 |
| 5 | `spread` | building, then map (out through the roof) | new, on `BLDG` + `MAP` | constellation | 12.0 s | 12.0 | 46.0 |
| 6 | `act2` | the gallery switch, with the rewind | engine `makeAct` | constellation | 5.4 s | 5.4 | 58.0 |
| 7 | `triage` | map, then the incident card rising | new, on `MAP` + `CARDS` | starfield (`CARDS.LOOK`) | 16.4 s | 8.6, 16.4 | 63.4 |
| 8 | `isolate` | map, then the host card | new, on `MAP` + `CARDS` | constellation | 16.3 s | 7.0, 16.3 | 79.8 |
| 9 | `revoke` | map, then the identity card | new, on `MAP` + `CARDS` | starfield (`CARDS.LOOK`) | 17.7 s | 7.1, 17.7 | 96.1 |
| 10 | `contain` | map | new, on `MAP` | constellation | 9.6 s | 9.6 | 113.8 |
| 11 | `outcome` | the statement | library: `LIB.number` (`extraHold` 0.7; held 1.7 s at 4.0 s: `ATREST.stretch`) | editorial | 14.0 s | 6.7, 14.0 | 123.4 |

End: 137.4 s. Holds in film time: 7.5, 17.5, 28.5, 46.0, 58.0, 63.4, 72.0, 79.8, 86.8, 96.1, 103.2, 113.8, 123.4,
130.1, 137.4 (15). Devices per item: map 3 (`estate`, `spread`, `contain`), building 2 (`breach`, `descent`), window
cards 3 (`triage`, `isolate`, `revoke`; each also holds once on the map, which keeps boxy holds apart: §11).

Each device is one continuous world shared by several items, like the reference deck's factory and tower: the map is one
world drawn by one function (`MAP.draw`) in eight items, the building one world (`BLDG.draw`) in three. "One device per
scene, never repeated" holds at the level of metaphor: every item has its own beat, camera move and tempo, and the three
card beats differ in move and payoff.

**Looks and the finish.** `starfield` is the constellation look's stage with no finish (`CARDS.LOOK`, registered by
`07_cards.js`). The film driver blends a scene's finish from the previous scene's look to its own by `entryMix(u)` and
evaluates it on every frame, so the map scenes of Part 2 alternate the two looks (act2 constellation, triage starfield,
isolate constellation, revoke starfield, contain constellation) and fade the bloom, grain and vignette out while a card
is lit and back in for the flights: `entryMix: u => CARDS.mix(ownLook, f(u))`, with `f` 1 when no card is lit and 0
while one is. The stage is the same in both looks, so only the finish changes, and each seam matches because each
scene's `f(0)` equals the previous scene's `f(L)`. Measured in the kit test: forcing the finish back at a card hold
would change 130k to 187k of the card's 396k pixels; as built, the screenshot gets none.

## 4. The worlds

### 4.1 The estate map (`MAP`, `src/05_map.js`)

**Units and camera.** World units on the floor (y = 0); seen from above with yaw 0, x runs right and z up the screen.
One focal length for every map frame: `MAP.F = 1700`. The overview `MAP.K_OV = { t: [0, 0, 0], d: 17, p: π/2 − 0.001, y:
0, f: 1700 }` shows 16 × 9 units at 100 px per unit, HQ at (800, 450). Holds are face-on and still; in flight the map
tilts back and turns, never rolls: `MAP.fly(A, B, e, { T, Y })` (tilt `T · sin(πe)^1.4`, yaw `Y · sin(πe)²`, distance
and target on the van Wijk–Nuij path), `MAP.flight(u, t0, t1, A, B, o)` on the Atlas ease (`0.85 · q(x) + 0.15 ·
eo2(x)`). Every move ends ≥ 0.3 s before its hold. `MAP.frame(box)` gives the face-on key that frames a world box under
the headline.

**The layout** (card centres and sizes in world units; screen positions at `K_OV`). Every card's top edge is at y ≥ 225
at `K_OV`, so the longest headline of a map hold (`spread`, 682 px, to x 778) clears every card; the box over the
headline (x 80 to its end + 40, y 60–215) holds only stars.

| Card | Icon | Centre (x, z) | Size | At `K_OV` (px) | Words (name · detail) |
|---|---|---|---|---|---|
| `hq` | `building` (new) | (0, 0) | 2.4 × 1.5 | (800, 450) | Headquarters; four floor bars on its right (floor 4 at the top), their digits 15 px (no detail line: the bars say four floors); the dot's place is the card's centre, kept clear of words |
| `sec` | `shield` | (3.7, 2.05) | 2.1 × 1.15 | (1170, 245) | Security operations · 2 on the night shift; two steel-blue avatars; in Part 2 the counter replaces the detail (`countA`: the detail fades out, then the counter fades in) |
| `portal` | `intel` | (6.15, 2.05) | 1.6 × 1.0 | (1415, 245) | Booking portal (0.6 units right of `sec`: at 5.85 its piece of ring road was a 12 px stub) |
| `cloud` | `cloud` | (5.4, 0.2) | 1.6 × 1.0 | (1340, 430) | Cloud tenant |
| `north` | `cube` | (4.2, −1.9) | 1.8 × 1.0 | (1220, 640) | Warehouse north |
| `cold` | `snow` (new) | (1.6, −2.7) | 1.6 × 1.0 | (960, 720) | Cold store |
| `fleet` | `route` | (−1.6, −2.7) | 1.6 × 1.0 | (640, 720) | Fleet yard |
| `port` | `anchor` (new) | (−4.2, −1.9) | 1.7 × 1.0 | (380, 640) | Port terminal |
| `south` | `cube` | (−5.1, 0) | 1.8 × 1.0 | (290, 450) | Warehouse south |
| `support` | `support` | (−3.7, 1.6) | 1.8 × 1.0 | (430, 290) | Customer service |
| `office` | `email` | (1.0, 1.75) | 1.6 × 1.0 | (900, 275) | Office apps |

- **Roads:** a ring road through the ten sites (office, sec, portal, cloud, north, cold, fleet, port, south, support),
  bowed away from HQ (a trunk: 10 px at least, `COL.line`, a `COL.brandDeep` glow under it), and spokes from HQ to every
  site but the portal (8 px at least, between `COL.rule` and `COL.line`), each a soft floor curve clipped at the cards,
  drawn with `ribbonPath`, its width a world width that narrows with depth.
- **Cards:** solid rounded cards sampled on the floor (6 segments per corner), flat `COL.panel` fill, a `COL.brandLine`
  rim (red when compromised). Words lie on the card's plane (`planeLabel`): an icon tile, the name (17 px; HQ's 20 px in
  Manrope), the detail (15 px). A card with no detail line centres its icon and name (15 label px lower); as a detail
  line fades in they rise to make room for it. A card shows words only while lit, wholly inside the safe area and not
  under a keep-clear box; otherwise a silhouette (a bar 0.34 × the text size tall, 94 % of each line's width). A lit line
  under 12 px on screen is left out. Cards fade out as they slide under the caption plate or the rail.
- **Calm** (`calm[id]`, 0..1): a site the response has fenced quietens: its red rim, floor bars, key glyph and icon tile
  ease to a muted red (`COL.orange` mixed 55 % toward `COL.panel`) with no glow, its 'key used' line to soft white. The
  shapes stay: they record what was hit. Glow and pulse mean an attack in progress, so a contained site has neither.
- **Focus:** `focus` is a list of ids, or `{ id: k }` (k 0..1: how far a card is lifted out of the ghost), the rest at
  22 % (`ghost`), words fading with them.
- **Motes:** 160 brand-light points drifting along the roads on the scene's idle clock (put it on `stillClock`), so the
  night is alive and every hold still. In Part 1 the brand green is light, nothing more.
- **The call-out thread** (Part 2; in Part 1 it lives in the building): a red glowing line from HQ's floor-4 bar up and to
  the right off the map, passing between the office and security-operations cards and beside the host window card,
  with a pulse running out along it every 1.2 s (`glowT`, on a rest clock). Cut, it shows an amber cross beside the host
  card (`MAP.CUTF`) and the part beyond fades.
- **Window cards** (`CARDS`, §4.3) are drawn after the map: the incident card rises out of `sec`; the host card lies at
  (1.2, 6.85), above HQ and outside the overview; the identity card at (11.4, −0.2), right of the cloud tenant (far
  enough that the booking portal stays out of its hold's frame).
- **The headline box is sacred:** pass the box as `state.head` at map holds; any card under it steps back to 0.3 and
  loses its words. A window card's box (`CARDS.box`) passed in `state.keep` does the same for the map under it.

**Map state per item** (`MAP.state(o)`, a pure function of each scene's `u`; seams match because each scene starts from
the previous scene's end state):

| Item | Map state |
|---|---|
| `estate` | `MAP.boot(u)`: HQ at 0.6, spokes 1.0–2.0, sites as their spokes reach them, the ring road 1.8–2.8, words HQ outward 3.8–4.4, the analysts 4.2–4.6; motes |
| `breach` (to 2.9 s) | the booted estate; the dot falls onto HQ (`hqRed`, `floors[3]` red); the dive (`portal` 0 → 1) |
| `spread` (from 2.1 s) | the reverse dive (`portal` 1 → 0); `hqRed`, `floors` [1, 1, 1, 1]; `red` spokes to north, cold, cloud; at each arrival `ripple`, `siteRed`, `keys`, then `detail` 'key used 02:36 / 02:39 / 02:41' (`detailA` fades it in) |
| `act2` face | spread's last state, rewinding: `red`, `keys`, `siteRed`, `detail` back to none, `floors` [0, 0, 1, 1] (02:29: floors 4 and 3 taken) |
| `triage` | 02:29: `hqRed` 1, `floors` [0, 0, 1, 1], `thread` 1, `sparks` with `sparkWin` (neutral white, never red: red is the dot; only trips that leave HQ in the window, so the stream runs into its card and is gone by the hold), `count` 0 → 214 with `countA` and `countLabel` 'alerts by 02:33'; `focus` { hq, sec } + `ghost` round hold 1, every card ghosted during the push |
| `isolate` | as `triage` at rest, the ghost carried on and HQ lifted out of it; `marker` (the laptop on floor 4); `cut` 0 → 1 at the moment the host chart's cursor reaches 02:38 |
| `revoke` | `cut` 1; `contained` 0 → 1 (a pale-green ring with a check on the laptop marker); the key's three `red` spokes grow fast (02:36–02:41), `keys`, `detail` |
| `contain` | `pulses` from the approval chip on the identity card to HQ and the three sites; as each lands: `cuts[id]` (amber cross, the spoke fades), `fences[id]` (pale green, a check) and `calm[id]`; the dot stops pulsing inside a pale-green ring and HQ calms |

### 4.2 The building (`BLDG`, `src/06_building.js`)

Built on `LIB.factory`'s kit, sliced by a script with asserted cuts and patches (V16): solids carry their storey, and
the flush takes a filter, so the building draws one storey at a time, bottom to top. A view is `{ yaw, pitch, tx, ty, tz,
s }` in degrees; the kit's sort needs a yaw strictly between 0 and 90° and a pitch above 0.

- **Geometry (kit units):** storey height 760; storey f stands at f · 760, f = 0 (floor 1, ground) to 3 (floor 4, top);
  slabs 34 thick, a roof slab 44 thick (its top at 3084, in `MAP.ROOF`, the HQ card's colour at the end of the dive);
  footprint x −650…1820, y −362 (back) … 520 (front); walls 470 high at the back and the far end (a cutaway: the camera
  sees into every storey), corner posts at the front.
- **Stations** (built once and reused through the kit's static cache), in the order the attack passes them:

| Storey | Name | Stations | Built from |
|---|---|---|---|
| f = 3 | Floor 4 · Dispatch | two dispatch desks with empty chairs; **the night dispatcher's laptop** (`laptop`: an open laptop, a thin base and a lid tilted back 16°, on its desk; the dispatcher seated at it); the route board on the back wall; filing cabinets; night windows | the kit's monitor and desk, `mcAnalyst`, `mcVideoWall`, `mcCabinets` |
| f = 2 | Floor 3 · IT | three identity servers; **the admin console** (`console`: the key is taken here); the key cabinet; a technician's desk; chairs | `mcServerRack` (and a light rack), desk and monitor, `mcLocker` |
| f = 1 | Floor 2 · Finance | the ledger wall (`ledger`); archive cabinets (`cabinets`); **the finance database terminal** (`finance`); two more desks, chairs, a printer; night windows | a wall screen with `mcPnLedger`, `mcCabinets`, desk and monitor |
| f = 0 | Floor 1 · Server room | a full row of nine racks; **the backup vault** at the far left (`vault`); a cooling unit | `mcServerRack` (and light racks), `mcVault` |

  What is not a station (chairs, extra racks, desks, windows) is built once with the storey's walls (`EXTRA`), kept to
  the back wall and the floor's left end, clear of the lane the attack travels and of the lifts. The storey in view has
  a lit brand-line floor edge with a soft glow and a lane at 0.55 (the reference factory's coloured edges and lit lanes).

- **The route:** floor 4 runs left to right to the right lift (XR = 1500, y 720, in front); floor 3 right to left to the
  left lift (XL = −330); floor 2 left to right to the right lift; floor 1 right to left to the vault. The waypoints:
  `roof desk aside laptop r4 liftR4 liftR3 r3 server console keys l3 liftL3 liftL2 l2 ledger cabinets finance r2 liftR2
  liftR1 r1 rackA rackB vault` (`BLDG.way(name)`, `BLDG.along(a, b, e)`: straight segments, lifts included). `desk` is
  where the dot rests over the laptop's desk (beside its lid, under the callout's anchor, `DESK_UP` 50 above its hover
  height); `aside` steps it off past the desk's right end (clear of the dispatcher) onto the lane at `laptop`, where the
  red route starts.
- **Lifts:** a shaft (four slim corner posts and a frame) and a car (a platform with a lit sill). Shafts show only in the
  cross-section (both, full height) and while a lift runs: then only that lift's shaft (`shafts: { L, R }`), as tall as
  the ride's two storeys (`shaftZ`), in from 0.9 s before a ride, out from 0.2 s after (0.6 s each); both shafts at full
  height across every close view were tall bars that dominated the frame. Cars at `cars: { L, R }` (floor heights): a
  car follows the dot while it rides, waits where it left it, and sets off for its next ride about 1.5 s ahead (a 1.1 s
  move).
- **The protagonist in the building** is the engine's `attackDot`, the same mark as on the map, so the dive hands over
  exactly; the kit adds a light pool and a pulse ring on the floor under it (`poolOf`: full at its hover height up to desk
  height, fading in as it sinks through the roof and in and out within 200 units of a lift's landing; no ring in the
  x-ray), and, once the key is taken (`key`), a second ring and the red key glyph (22 px) orbiting it, which lifts with a
  red burst (`flare`). Only the dot has a pool: a compromised station shows its red screen and a red flare on it while
  it is taken (`hot` above its rest of 0.55), never a floor glow of its own (two pools read as a red smear), except in the
  x-ray, where the compromised stations away from the dot get a soft glow. It is the brightest thing in every frame and
  the only mover at holds.
- **Cutaway:** `storeys` alphas, `BLDG.cutaway(f)` for storey f in view (above it gone, below it dark at 0.38, for depth)
  and `BLDG.cutawayAt(fr)` while the dot rides (the storey it leaves fades as it goes, the one it reaches is in when it
  arrives). A fading storey is drawn into one offscreen layer, so its solids never show through each other.
- **The x-ray cross-section** (`xray` 0 → 1): slabs turn to glass (brand-line edges, a faint lit fill, 11 %
  `COL.brandDeep`), walls and stations ghost to 22 % except the compromised ones (`hot`, red screens and a red glow), the
  route lights as one red ribbon along each storey's lane and down the shafts (`route`, by length, in the order of
  events), the shafts join, and a small plate with the floor's number stands just right of each slab's front right corner
  (in the frame's plane: no text on the slab). Its view, `view.xray()`, is low and turned (yaw 22°, pitch 20°): a slab's
  footprint projects 1744 × sin 20° = 596 units tall, inside the storey spacing of 760 × cos 20° = 714, so the storeys
  stack as four bands, each storey's route is one run and each lift one vertical drop. (At yaw 55° and the isometric pitch
  the slabs overlapped 2.3 times their spacing: the route read as a lightning bolt and the labels could not be matched to
  floors.)
- **Plates:** the engine's `callout` with screen anchors (`BLDG.at(view, station)`); for the cross-section,
  `BLDG.xrayLabels(view, labels)` places one callout per storey on alternating sides (floor 4 right), level with its
  compromised station, which sits in its own band, at least 34 px clear of the building's silhouette (no nudge). No text
  on slanted faces.
- **Performance:** `BLDG.drawBuffered(view, state, key)` is the factory's still cache (V19): with a key for a hold's
  still window it composes the building once on a CPU canvas, starting from a copy of the frame's stage (so additive
  glows blend as they do live), and copies it; the dot's mark and the floor numbers (text) are drawn live on top. Its
  cost: no idle motion in the building during a cached window (V20). `descent` uses it for the x-ray's still window
  (14.3–17.5: nothing in the building moves); its first cached frame equals a live render of the same time to 0 px.
  Darkened storeys under the one in view skip parts under 10 px. Measured in one run with `LIB.factory` (medians of five
  interleaved rounds, load average 2.4–5.4): `breach` 0.96, `descent` 0.98, `spread` 0.93 times the factory's frame.

### 4.3 The window cards (`CARDS`, `src/07_cards.js`)

**The images** (all 1600 × 1000, PNG, in `shots/`, rendered from `shots/src/*.html` by `shots/src/render.cjs`; the
console is titled "Response console" and names no company; host ids are lower case like the account names):

| Name (`window.__LG[NAME]`) | File | The screen |
|---|---|---|
| `incident` | `shots/incident.png` | Incident view, 02:33: "Admin key used from a dispatch laptop", 214 alerts grouped into 1 incident, the attack path, the assistant's summary with two suggested steps waiting for review, and "Nothing runs until an analyst approves it" |
| `host` | `shots/host.png` | Host view, 02:38: dsp-lt-0417 isolated, its process tree with the call-out cut, outbound connections per minute (other traffic in grey, the call-out twice a minute in red) dropping to zero at 02:38, host facts |
| `identity` | `shots/identity.png` | Identity view, 02:47: adm-0093, the assistant's suggestion and the shift lead's approval, the six sessions with their status, follow-up |

**The card:** graphite glass in the film's materials (no paper, no tape): a projected rounded rectangle 4.3 × 2.69 world
units, flat `COL.panel` fill, a `COL.brandLine` rim, the image inset by 0.06 units with rounded corners, clipped. The
caption is a card of its own above the window's top-left corner (Manrope 500, 24 px at the hold): "Incident view ·
02:33", "Host view · 02:38", "Identity view · 02:47". The image is read inside `draw` (`window.__LG[NAME]`, drawn only
once decoded); a missing image draws nothing, not even the card.

**Exact at the holds, in perspective in flight.** While the card's projected window is an axis-aligned rectangle (the
camera straight down with yaw 0: every hold, and the incident card's vertical rise) the image is one exact `drawImage`,
snapped to device pixels. Canvas 2D has no perspective `drawImage`, so in a tilted flight the kit draws the window (the
image with its push and overlays, on a cached texture) as 16 horizontal strips, each a `drawImage` under the affine
transform of its own projected quad, composed at full alpha on an offscreen canvas the size of the window (the strips'
overlaps never show) and copied at the card's alpha. An unlit card carries its image at 55 % (`CARDS.CARRY`) under the
finish; as it lights (after its flight has ended) the image comes up to full and the scene turns the finish off. So no
card is ever an empty dark window. The caption's words show only while its box is wholly inside the safe area and clear
of the chrome (a bar otherwise), and a card whose box lies wholly outside the frame is not drawn at all.

**Choreography** (0..1 image coordinates `[x, y, w, h]`, measured from the HTML by `render.cjs` and checked on renders;
each push rectangle has w = h, the images' own 16:10, so nothing stretches, and stops short of the next column):

| Card | Push rectangle | Payoff (in 0..1 image coordinates) | Magnification at the hold (card 800 px wide) |
|---|---|---|---|
| `incident` | [0.15625, 0.5696, 0.4225, 0.4225]: the assistant summary, its two steps waiting for review | the ring on [0.1806, 0.8806, 0.2158, 0.036]: "Nothing runs until an analyst approves it" | 1.18× (its 15–16 px text reads at 18 px) |
| `host` | [0.570625, 0.1696, 0.42, 0.42]: the outbound-connections chart | the live reveal: the plot after 02:36 ([0.8744, 0.2506, 0.0912, 0.28]) is covered and a cursor sweeps right, revealing the last call-outs, the isolation at 02:38 (x 0.8944) and the flat line after it; `CARDS.cutAt('host')` = 0.219 of the sweep | 1.19× |
| `identity` | [0.1563, 0.17, 0.4912, 0.4912]: the suggestion, the approval and the sessions table | the rows flip: every status reads Active (a red dot) until a brand pulse from "Approved by the shift lead · 02:44" reaches it; then it folds shut and the screenshot's own "Revoked 02:44" unfolds; after the sixth, "6 of 6 sessions revoked" and "Applied to 6 sessions in 4 s" appear | 1.02× (its table text is 15 px) |

At the end of each payoff nothing is left over the image, so every card hold shows the screenshot's own pixels, crisp
(no finish over it: §3). The screens' secondary text (column heads, meta lines, footers, the chart's ticks and legend) is
`#E0E3E1` at 14 px or more: in `#C1C5C2` at 12–13 px its thin strokes measured L* 61–70 at the holds; now 74–80 (the rule
is 72 or more), measured on the deck's frames.

### 4.4 The protagonist across the worlds

One attack dot, red, glowing, pulsing (`attackDot`, its phase carried from scene to scene: export the clock, `pingT`): it
falls from above onto the HQ card (`breach`), rides the dive into the roof and sinks into the top storey, rides the lifts
down (`descent`), rises with the crane out through the roof onto the HQ card (`spread`), is carried across the gallery
(`act2`), sits at HQ through Part 2 while the response works round it, and stops pulsing inside a pale-green ring when it
is contained (`contain`). Never two dots in a frame. Its radius matches across every hand-over: on the map
`MAP.dotAt(cm)` (7 px at `K_OV`, growing with the square root of the zoom; `MAP.PORTAL_R` = 18.07 px at the end of the
dive), and the building takes it at that size and eases it to about 9 px.

## 5. Scene by scene

Times are seconds of scene time. A headline is done at t0 + 0.1 + 0.7 + 0.055 × words; a callout's words at t0 + about
1.1 s. Every fact's words land at least 3 s before its hold (the welcome and the part switch keep their library timing:
§12).

**1 · `welcome` · "The arch"** (library, 7.5 s, 1 hold)
- `LIB.welcome({ headline: 'Contained in time', subline: 'A post-incident review, floor by floor', presenter: 'Presenter
  name', role: 'Role · Team' })`. Measured at the module's 78 px: 624 px wide, about 42 px inside the arch's inner gold
  lines on each side ("Anatomy of a contained incident" is the deck title, in the chrome). No logo unless the presenter
  supplies their own (`--logo`).
- Hand-over: the next scene cross-dissolves in over its last frame (a chapter break), the welcome's words fading with it.

**2 · `estate` · "The estate at night"** (new, `MAP`, 10.0 s, 1 hold)
- Idea: the stage, at scale. The company is eleven sites and two analysts at 02:10; the map is the film's table of
  contents and comes back in every part.
- Camera: a crane down from a tilted high key (`{ t: [0.3, 0, −0.2], d: 26 }`, tilt 42°, yaw 10° in flight) to `K_OV`
  over 4.2 s on the Atlas ease (crane down = entering a world of detail): `MAP.fly(K_HIGH, MAP.K_OV,
  MAP.ease(pr(u, 0, 4.2)), { T: 42, Y: 10 })`; then a lock-off.
- Tempo: the world boots up briskly while the camera is slow (`MAP.boot(u)`: 0.6 HQ; 1.0–2.0 spokes; sites as their
  spokes reach them; 1.8–2.8 the ring road; 3.8–4.4 words HQ outward; 4.2 the analysts); 0–1.0 a dissolve from the
  welcome; motes on `stillClock`; headline 4.6 (done 5.7).
- Hero shot: the whole estate face-on, every card named, brand-green motes still, HQ at the centre.
- Words: kicker "02:10 · The estate"; headline "A quiet night across the estate." (6 words, 648 px); card words as §4.1.
- Hand-over: its last frame is `breach`'s first (`breach` calls `MAP.draw` with the same key, state and clock).
- Build with: `MAP.fly`, `MAP.boot`, `MAP.draw(cm, state, T)` with `state.head` at the hold, `title`. Look
  `constellation`, `entryMix(u) = eio2(pr(u, 0, 1))`. The dissolve: the new floor in at k, then `prev` under
  `withAlpha(1 − k)`, then the new world at k. Under a finish the film driver holds every word back and draws it after the
  finish, faded only by covers drawn after it; the new floor is drawn before `prev` here, so `prev` drawn at full strength
  kept the welcome's whole title block on top of the estate until the dissolve ended (then it vanished in one frame);
  under `withAlpha(1 − k)` its words fade with it. At u = 0, k = 0: the seam is unchanged (0 px).

**3 · `breach` · "In through the top floor"** (new, `MAP` then `BLDG`, 11.0 s, 1 hold)
- Idea: the burden falls from above. The attack arrives as a red dot falling onto headquarters; the camera dives after
  it into the HQ card, which turns out to be the building's roof, and tilts down into the top storey.
- Camera: 0–0.5 wind-up (the map camera eases back 3 %); 1.2–2.8 the dive: `MAP.fly(K_OV', MAP.portalKey('hq'), e, {
  T: 26, Y: 8 })` (the card's width fills the frame; its depth covers 1000 of the 900 px); `state.portal` 0 → 1 over
  1.9–2.8 (corners square off, words and bars fade, the fill turns to `MAP.ROOF`, opaque); 2.8–2.9 the frame rests, one
  flat colour plus the dot (end the dive before the switch: a camera still arriving on the switch frame leaves a seam
  along the card's edge; and keep the dot's pulse from wrapping on that frame). 2.9: switch to `BLDG.draw(BLDG.view.top(), { roof: 1, dot })`: the roof covers the frame in the
  same colour (the kit skips everything under a covering roof). 2.9–5.3 tilt down into floor 4:
  `BLDG.mixView(BLDG.view.top(), BLDG.view.storey(3), eio3(pr(u, 2.9, 5.3)))`, the roof fading 3.0–4.0, storeys
  `BLDG.cutaway(3)`; 5.3–6.7 a slow push in, 1.25× about the laptop (look closer), `eio2` into rest, so the hold is close
  on the dispatch cluster (the two desks, the laptop, the route board); the hold's view also sits 42 px lower than the
  push alone (a lens shift: the target raised by 42 / (s cos pitch)), because at 1.25× the back wall's top corner rose
  into the headline, behind "through" (y 130; the descenders end at 151): it now sits at y 172. `descent` starts from this
  view, so the seam stays exact.
- Tempo: a fast fall (0.4–1.2, `ei3`), a calm dive and tilt, a fast flare (5.0–5.6: `hot.laptop`, a red flare on the
  laptop's screen, and `thread`: the call-out shoots up out of the frame), then still.
- The dot: lands on the HQ card at 1.2 (a red ripple, `hqRed`, `floors[3]`); `MAP.dotAt(cm)` during the dive; in the
  building `{ p: BLDG.way('roof'), r: MAP.PORTAL_R }` at 2.9, sinking through the roof 3.2–5.0 to rest over the laptop's
  desk, beside its lid and under the callout's anchor (`BLDG.along('roof', 'desk', e)`), its radius easing to 9 px, its
  light pool fading in on the floor as it comes down.
- Hero shot: floor 4 at yaw 40°, pitch 32°, 1.25× on the dispatch cluster: the dispatch desks with their empty chairs, the
  dispatcher at the open laptop, the red dot over the desk and its pool on the floor (the only one: the station keeps its
  red screen, no glow of its own), the laptop's red screen, the route board, the filing cabinets, night windows, the
  call-out thread, the lit floor edge and lane; the storeys below dark under it, for depth; the back wall's top corner
  about 20 px below the headline.
- Words: kicker "02:14 · Floor 4, dispatch"; headline "It came in through the top floor." (7 words) at 6.6 (done 7.8);
  callout on the laptop at 6.8: `callout(null, [[...BLDG.at(view, 'laptop'), 10]], [[0, 70, −90]], 'Dispatch laptop', ['a
  booking link, clicked at 02:14'], 6.8, u, 1, COL.orange)` (its words done about 7.95). HOLD at 11.0.
- Hand-over: from `estate`'s last frame; out to `descent` on its hold.
- Look `studio`, `entryMix(u) = eio2(pr(u, 1.2, 2.8))`: the finish blends during the dive and the backdrop switches under
  the covered frame.

**4 · `descent` · "Four floors down"** (new, `BLDG`, 17.5 s, 1 hold)
- Idea: weight and depth. The attack goes down the building faster and faster as it gains privilege, then the slowest
  pull-back of the film shows the whole route at once, like an x-ray.
- Camera: a following crane, `BLDG.follow(dotP(u))` (its height follows the dot's, its yaw blends between the storeys'
  36°, 44° and 38°, pitch 32°); 8.1–8.4 a 2 % push in (wind-up); 8.4–12.4 the slowest move of the film (4.0 s, `eio3`):
  `BLDG.mixView(BLDG.follow(BLDG.way('vault')), BLDG.view.xray(), e)`: the camera pulls back, turns to yaw 22° and lowers
  to pitch 20° (§4.2: a band per storey), the building at full height right of the headline column (its roof's left
  corner at x 780, clear of the headline's box, which ends at 771), room for callouts on both sides (the right ones end
  37 px from the rail).
- Tempo: an accelerating series, then the slowest move, then still. Storeys `BLDG.cutawayAt(BLDG.storeyAt(p))`.
  - 0–0.5 wind-up (a 3 % dip toward the laptop); `breach`'s headline leaves upward at 0.1, its callout fades 0–0.3.
  - 0.5–2.1 the dot glides along floor 4 into the right car (`laptop` → `liftR4`); 2.1–3.5 rides down to floor 3 (1.4 s,
    the car with it).
  - 3.5–4.1 crosses floor 3 to the admin console; 4.05–4.6 the key lifts with a red burst (`dot.flare` 4.05–4.35) and
    locks into orbit, a 22 px glyph (`dot.key`, `hot.console`, its screen flaring: a slow beat in the series, the camera
    still, as the dot has stopped); 4.6–5.4 on into the left car; 5.4–6.3 rides down to floor 2 (0.9 s; the right car
    sets off for floor 2 at 5.4).
  - 6.3–6.9 sweeps past the ledger wall and the cabinets, which flicker red as it passes (`hot.ledger`, `hot.cabinets`
    up and back), to the finance terminal (`hot.finance`) and the right car; 6.9–7.5 rides down to floor 1 (0.6 s, the
    fastest).
  - 7.5–8.1 reaches the backup vault, which flares red (`hot.vault`).
  - Only the lift about to run shows its shaft, two storeys tall, in from 0.9 s before each ride and out from 0.2 s after.
  - 8.4–12.4 the pull-back: `xray` 0 → 1 (8.8–11.2), the storeys back in bottom up (0.9 s each), shafts in, the route
    lighting 9.6–12.0 in the order of events (`route`).
- Hero shot: the x-ray cross-section, four storeys and the roof in glass, a floor number on each slab, the lifts at the
  front corners, the red route along each storey and down each lift, four lit stations, the dot pulsing at the vault with
  the key in orbit. From 14.3 the building is drawn from its still cache (frame cost; nothing in it moves).
- Words: kicker "02:14 to 02:33"; headline "Four floors down in 19 minutes." (6 words, 635 px) at 12.2 (done 13.3); four
  callouts from `BLDG.xrayLabels(BLDG.view.xray(), labels)` at 12.4, 12.65, 12.9, 13.15 (done by 14.3), accent
  `COL.orange` (the attack's events): "Floor 4 · Dispatch" / "02:14 · booking link clicked" (right); "Floor 3 · IT" /
  "02:27 · admin key lifted" (left); "Floor 2 · Finance" / "02:31 · invoices read" (right); "Floor 1 · Server room" /
  "02:33 · backups reached" (left), each level with its own station in its own band. HOLD at 17.5.
- Hand-over: from `breach`'s hold; out to `spread` on the cross-section.

**5 · `spread` · "One key, three more sites"** (new, `BLDG` then `MAP`, 12.0 s, 1 hold)
- Idea: pull back = the context you were missing. Headquarters was one site of eleven, and the stolen key opens the
  rest.
- Camera: 0–0.3 the headline and callouts leave (exits faster); 0.3–2.0 the building cranes up to top-down and pushes in
  until the roof covers the frame (`BLDG.mixView(BLDG.view.xray(), BLDG.view.top(), eio3(pr(u, 0.3, 2.0)))`: a push in
  before a pull back is the wind-up); `xray` 1 → 0, `roof` 0 → 1, `route`, `shafts` and `thread` out; the dot rises from
  the vault to the roof centre, its radius growing to `MAP.PORTAL_R`. 2.1 the switch: `MAP.draw` at
  `MAP.portalKey('hq')` with `portal` 1 (covered, the same flat colour). 2.1–4.4 the reverse dive: `MAP.flight(u, 2.1,
  4.4, MAP.portalKey('hq'), MAP.K_OV, { T: 26, Y: −8 })`, `portal` 1 → 0 (2.1–3.2): the corners round off and the words
  return; then a lock-off.
- Tempo: calm crane and pull; 4.4–4.8 a wind-up (the dot swells, a scale dip before the burst); 4.8–6.8 the spread, an
  accelerating series: red spokes to Warehouse north (4.8–5.9), the cold store (5.6–6.4) and the cloud tenant
  (6.2–6.8); at each arrival a red ripple, the rim turns red, a red key glyph lands; then still.
- Hero shot: the overview again, HQ red with its four floor bars red, three red spokes with a travelling glow at rest,
  three red sites, everything else calm.
- Words: kicker "02:36 to 02:41"; headline "One stolen key. Three more sites." (6 words, 682 px) at 7.0 (done 8.1); the
  sites' detail lines 'key used 02:36 / 02:39 / 02:41' fade in 7.4–8.0 (`detail`, `detailA`). HOLD at 12.0.
- The dot at the hold: `MAP.dotAt(MAP.cam(MAP.K_OV))` = (800, 450), r 7, its clock exported (`pingT`): that is where and
  how `makeAct` picks it up.
- Hand-over: from `descent`'s hold; out to `act2`. Look `constellation`, `entryMix(u) = eio2(pr(u, 0.3, 2.1))`. Export
  `faceAt(rw)`: the last frame without the dot, rewound by rw (0 = exactly the last frame) for `act2`.

**6 · `act2` · "The gallery, rewinding"** (engine `makeAct`, 5.4 s, 1 hold)
- `ACT_NAMES.push('The intrusion', 'The response')`; `const A = makeAct(1, { face: u => SPREAD.faceAt(rw(u)), carry: (x, y,
  r, a, T) => attackDot(x, y, r, a, T + SPREAD.pingT, 1.2) })`, id `act2`, look `constellation` (the same as `spread`, so
  there is no blend; the finish chain of §3 starts here).
- The rewind (shown, so the reset does not read as an early fix): with `rw = eio2(pr(u, 0.6, 2.2))` the face's headline
  leaves upward out of its slot (t1 0.25, gone by 0.8) and a clock rises into the same slot from 0.55, from below, as the
  headline's last words leave it at the top (64 px Manrope 300 in digit cells, with a clock icon): "02:41", rolling back
  minute by minute to "02:29" (0.9–2.2, eased), then still; the three red spokes retract
  into HQ (`red` 1 → 0, far ends first), the keys, ripples, red rims and 'key used' lines go, and floors 2 and 1 lose
  their red (`floors` [0, 0, 1, 1]). The dot stays at HQ. The old screen then dims as the gallery turns, showing 02:29.
- The tag "Night shift · 02:29": leave `A.tag` unset (so `enterPart` draws none) and draw it yourself with a plain fade at
  weight 500 (`tagAt(cm, a)`: `actFace(cm, 1, () => line(...))`), on the new screen in the switch (alpha
  `pr(u, 3.6, 4.1)`) and again in `triage`'s entry (alpha `1 − pr(u, 0.1, 0.45)`, as `enterPart` fades its own):
  `makeAct`'s own tag decodes through capital letters (V23), and the engine sets its tags at weight 600, which reads bold.
- The clock rises out of its slot and each rolling digit is cut at its cell's edges and slides a full cell, both digits at
  full strength, like a mechanical counter: no digit shows through another (a short slide with a cross-fade left ghost
  digits).
- Keep the switch otherwise identical to the standard.

**7 · `triage` · "214 alerts, one incident"** (new, `MAP` + `CARDS`, 16.4 s, holds 8.6 and 16.4)
- Idea: the same night, from the response team's chair, from 02:29. Many alerts pour into two analysts' room; the
  console turns them into one story whose next steps wait for a person.
- Camera: 0–1.6 `enterPart(S_ACT2, u, 1.6, world)`: the push into the new screen, the Part 2 map coming up inside it at
  `K_OV`, the carried dot gliding from the title card to `MAP.dotAt(K_OV)`; 2.0–4.2 a flight to frame HQ and security
  operations: `MAP.flight(u, 2.0, 4.2, MAP.K_OV, K_HS, { T: 30, Y: 10 })`, `K_HS = MAP.frame([−1.6, −1.1, 6.95, 2.9])`
  (the booking portal whole at the right, clear of the rail); as it arrives (3.6–4.6) the rest of the estate steps back
  to 22 % (`focus` { hq, sec }: cards cut by the frame's edges would read as empty boxes);
  HOLD 1; 8.6–9.0 wind-up (a 2 % dip); 9.0–11.4 **the rise on a crane**: the incident card lifts out of the
  security-operations card to 4 units above the map and the camera rises with it, straight down all the way
  (`CARDS.riseKey(K_HS, eio3(pr(u, 9.0, 11.4)))`): the card grows toward the lens while the estate drops away beneath it;
  it is face-on throughout, so the image fades up as it rises (`lit` 9.3–9.9); 11.7–12.9 the push into the assistant
  summary, HQ and security operations stepping back to 22 % with the rest (no empty card boxes round the card at hold 2;
  the unlit host and identity cards fade out during the rise); 12.8–13.35 the ring lands on "Nothing runs until an analyst
  approves it"; HOLD 2 at 16.4.
- Tempo: the alert stream is the fast part (neutral sparks leave HQ 2.0–3.4, about a second each along their road,
  and vanish into security operations' card: the last are in by 4.7, so the road is clean at hold 1 and the card visibly
  absorbed them); the counter rolls 0 → 214 (`count`, 3.0–4.4, landing before the headline; the card's detail line fades
  out and the counter fades in as it starts: `countA` 2.8–3.4); a slow rise; the ring snaps; still holds.
- Hero shots: (1) HQ red, the call-out thread, security operations lit with "214" and its two avatars, the road clean,
  the rest of the estate at 22 %; (2) the incident card pushed into the assistant's summary, its two steps waiting for review, the ring on the
  approval line.
- Words: kicker "02:31 to 02:33"; headline "214 alerts. One incident." (4 words) at 4.4 (done 5.4), kept through both
  holds; on the security-operations card "214" (38 px) / "alerts by 02:33"; the caption "Incident view · 02:33".
- Build with: `MAP.draw(cm, MAP.state({ hqRed: 1, floors: [0, 0, 1, 1], thread: 1, glowT, sparks, sparkWin, sparkSpeed,
  count, countA, countLabel, focus, ghost, keep: [CARDS.box(cm, 'incident', rise)] }), T)`, `CARDS.drawAll(cm, { incident: { rise, lit, push, ring, a } })`, the
  dot from `MAP.dotAt`. Look `CARDS.LOOK`, `entryMix(u) = CARDS.mix(CARDS.LOOK, 1 − lit(u))`.
- Hand-over: from `act2`'s hold via `enterPart`; out to `isolate` on the card hold.

**8 · `isolate` · "First, cut the laptop off"** (new, `MAP` + `CARDS`, 16.3 s, holds 7.0 and 16.3)
- Idea: first contain the machine. The laptop is still calling out; one step cuts it off, and you see it stop.
- Camera: 0–0.35 the incident card unlights (the finish comes back; its image steps back to 55 %) and its ring goes;
  0.4–1.4 it sinks back into security operations, in perspective, and fades (keep its box in `state.keep` while it
  shows); the estate stays at 22 % from triage's push and HQ lifts out of it as the camera arrives (1.8–2.6); the host
  card, faded out in triage, comes back while off frame (3.0–3.5); 0.4–2.7 a flight from the
  card to HQ (a section-to-section flight: 2.3 s, T 44°, Y 14°) to `K_HQ = MAP.key(−1.6, 0.25, 8.5)` (200 px per unit,
  HQ right of centre at (1120, 500), the headline's corner empty map, the thread leaving the top of the frame); HOLD 1;
  7.0–7.4 wind-up; 7.4–9.5 a flight along the thread to the host card (`MAP.flight(u, 7.4, 9.5, K_HQ, CARDS.key('host'),
  { T: 32, Y: −10 })`: following the call-out); `lit` 9.6–10.05; push 10.2–11.4 into the chart; 11.6–13.2 **the live
  reveal**: the cursor sweeps from 02:36, the last red call-outs appear, at 02:38 the dashed isolation line and the flat
  zero line; at the same moment (`u = 11.6 + 1.6 × CARDS.cutAt('host')`, 11.95) the map's thread, visible right of the
  card, is cut with an amber cross (`cut` 0 → 1 over 0.5 s) and fades beyond it; HOLD 2 at 16.3.
- Tempo: the beacon pulse travels the thread every 1.2 s on the rest clock (still at the holds); calm flights; the
  cursor's sweep is the snap; still holds.
- Hero shots: (1) the HQ card filling the right half, the red laptop marker on floor 4 and the red thread rising from it
  out of the top of the frame; (2) the host card pushed into the chart: red call-outs until 02:38, then nothing; beside
  it the thread, cut.
- Words: kicker "02:38 · Floor 4, dispatch"; headline "First, cut the laptop off." (5 words) at 2.5 (done 3.6): the
  plan, true at both holds (hold 1 shows the laptop still calling out, hold 2 the cut; the result as a headline over
  'still calling out every 30 s' read as a contradiction);
  callout on the laptop marker at 2.8 (`MAP.MARK()`): "dsp-lt-0417" / "still calling out every 30 s" (done 3.95); caption
  "Host view · 02:38".
- Look `constellation`, `entryMix(u) = CARDS.mix('constellation', Math.min(pr(u, 0, 0.35), 1 − lit(u)))`.
- Hand-over: from `triage`'s card hold; out to `revoke` on the card hold.

**9 · `revoke` · "Then revoke the key everywhere"** (new, `MAP` + `CARDS`, 17.7 s, holds 7.1 and 17.7)
- Idea: isolating the laptop was not enough. The key is already out; the decisive act is on the identity, a person
  makes it, and the actions follow it one by one.
- Camera: 0–0.35 the host card unlights; 0.4–2.8 a flight from the host card to frame HQ and the three sites
  (`MAP.frame([−1.6, −3.4, 6.4, 1.1])`, T 40°, Y −12°); HOLD 1; 7.1–7.5 wind-up; 7.5–9.6 the flight to the identity card
  (T 32°, Y 10°); `lit` 9.7–10.15; push 10.3–11.5; 11.7–14.6 **the rows flip**: a brand pulse leaves "Approved by the
  shift lead · 02:44" for each session in turn, and as it arrives the row's Active (red) folds shut and the screenshot's
  own "Revoked 02:44" unfolds, faster and faster (`rows` 0 → 6.5, accelerating); then "6 of 6 sessions revoked"; HOLD 2
  at 17.7.
- Tempo: during the first flight two things, one after the other: 0.8–1.6 the isolation's effect (`contained`: a
  pale-green ring with a check closes on the laptop marker; the thread stays cut), then 1.4–2.6 the key's three red spokes
  grow, fast (02:36–02:41), with ripples, red rims, key glyphs and 'key used' lines; then still; then the card beat.
- Hero shots: (1) HQ with its green ring on the laptop and the check just right of floor 4's bar (off the red), its rim
  still red, three red spokes, three red sites; the ring sits on a disc of the card's own fill and the marker has lost its
  glow (contained), so the pale green is not laid on the red bar (it read as khaki); (2) the
  identity card pushed into the suggestion, the approval and the six sessions, all revoked.
- Words: kicker "02:44 · Admin account adm-0093"; headline "Then revoke the key everywhere." (5 words: the plan, true at
  both holds: hold 1 shows the key still live at three sites, Part 2's tension peak, hold 2 every session revoked) at 2.6 (done
  3.7); callout on HQ's top edge at 2.9: "adm-0093" / "signed in at 6 places tonight" (done 4.05); the sites keep their
  'key used' lines; caption "Identity view · 02:47".
- Look `CARDS.LOOK`, `entryMix(u) = CARDS.mix(CARDS.LOOK, Math.min(pr(u, 0, 0.35), 1 − lit(u)))`.
- Hand-over: from `isolate`'s card hold; out to `contain` on the card hold.

**10 · `contain` · "Before the first shift"** (new, `MAP`, 9.6 s, 1 hold)
- Idea: cause, then effect, then the callback. The approval releases the revocation across the estate, and the frame
  comes home to the opening image, quiet again, now fenced.
- Camera: 0–0.35 the identity card unlights; 0–0.4 a 2 % push in on the card (wind-up); 0.4–4.4 the slowest move of
  Part 2: the pull-back from the identity card to `K_OV` (4.0 s, `MAP.flight`, T 38°, Y −12°), wide enough in flight to
  show the cards round the estate; then a lock-off.
- Tempo: 0.9–1.3 the approval chip on the identity card ("Approved by the shift lead · 02:44", its image carried at 55 %)
  lights with a brand ring; 1.2–3.6 brand pulses leave that chip, run across the card (drawn over it) and out over the
  estate to HQ and each of the three sites (`pulses`, staggered 0.25 s: cause, then effect); as each arrives, its red
  spoke is cut (`cuts[id]`, an amber cross: the attacker's path broken, a break) and fades, a pale-green fence with a
  check closes round the site (`fences[id]`, 0.4 s; what works), and the site calms (`calm[id]`, 0.6 s: no more glow or
  pulse, a muted red that records what was hit, soft white words); 3.8–4.4 a pale-green ring closes round the dot, its
  pulse stops and HQ calms (the scene draws the ring and a 16 px `MAP.checkBadge`); then still.
- Hero shot: the `estate` framing exactly, every card named, four pale-green fences with checks (HQ, Warehouse north, the
  cold store, the cloud tenant) round sites whose red has gone quiet, the dot dark-red and still inside its ring, the
  motes calm: the same quiet estate, now fenced. (Before, every attack mark kept its full red and glow after the fences
  closed: the frame read as an attack in progress, and under deuteranopia the fence and the red rim merged.)
- Words: kicker "02:51 · All sites checked"; headline "Contained before the first shift." (5 words, 654 px) at 4.6 (done
  5.7). HOLD at 9.6. As `outcome` dissolves in, these words leave upward out of their slots from the seam on (gone by
  0.5 s), so the outcome's kicker, rising at 0.5 in the same slot, never shares it with this one.
- Look `constellation`, `entryMix(u) = CARDS.mix('constellation', pr(u, 0, 0.35))` (ends at 1: the constellation finish,
  which `outcome`'s entry starts from).
- Hand-over: from `revoke`'s card hold; out to `outcome` (a dissolve: the coda), which draws this last frame through
  `S_CONTAIN.leave(t)`: the frame at `L` with the words leaving `t` s after it (at t = 0, the last frame to the pixel).

**11 · `outcome` · "The statement"** (library, 14.0 s here, holds 6.7 and 14.0)
- `LIB.number({ from: 37, fromLabel: 'minutes from the click to contained', to: 0, toLabel: 'records left the network',
  kicker: 'The outcome', accent: 'brand', headline: 'Seen in full. Contained in time.' })`. The number is the headline of
  the first hold. The second hold carries the module's own headline, a callback to the welcome's title: without it the
  two holds read as one picture with another number (`variety.py` 0.90, the limit; 0.83 with it). `to: 0` collapses to
  a single "0" with the brand orb as its full stop.
- Every fact gets 3 s of reading in a still frame: the module's first label lands 3.7 s in (1.3 s before its hold at
  5.0), so its frame is held 1.7 s longer at 4.0 s, where nothing in it moves (`ATREST.stretch`: hold 1 at 6.7, every
  frame the module's own); its headline lands 9.3 s in, so the last hold gets `extraHold: 0.7` (the module's option).
- Its 0.8 s entry dissolves over `contain`'s last frame drawn with `contain`'s words leaving upward (`99_main.js`: the
  module's draw gets `S_CONTAIN.leave(u)` as its `prev` while u < 0.8), so its kicker "The outcome" rises at 0.5 into an
  empty slot; before, the old kicker was still fading there (0.2 s of two kickers in one slot).

## 6. Hand-over table

| From | To | Transition | How it stays seamless |
|---|---|---|---|
| `welcome` | `estate` | cross-dissolve with the camera already craning (a chapter break) | `estate` draws `prev` at u = 0, under `withAlpha(1 − k)` so its words fade with it |
| `estate` | `breach` | continuation: the dot falls, the camera dives into the HQ card | `breach` calls `MAP.draw` with `estate`'s last key, state and clock |
| (inside `breach`) | map → building | portal: the HQ card fills the frame in `MAP.ROOF`; the roof covers it in the same colour | identical flat colour plus the same dot; the look blended during the dive |
| `breach` | `descent` | continuation (the same building, the same view at u = 0); the headline leaves upward | `BLDG.draw` with the same view and state |
| `descent` | `spread` | continuation: crane up, push into the roof | `spread` draws the building at u = 0 |
| (inside `spread`) | building → map | portal reversed: the roof covers the frame, the map pulls back out of the HQ card | the same flat colour; the dot at the same place and radius (`MAP.PORTAL_R`) |
| `spread` | `act2` | the gallery: the map is a screen on the wall, the night rewinds on it; the dot leads the turn | face = `spread.faceAt(0)` at u = 0; carried dot r 7 at (800, 450), same phase |
| `act2` | `triage` | push into the new screen (`enterPart`) | the standard; the tag is the deck's own on both sides (`S_ACT2.tagAt`) |
| `triage` | `isolate` | continuation: the card sinks back, a flight across the map | one map world and one card kit; `f(0)` = the previous `f(L)` = 0; the ghost (1) and the cards' alphas carried on |
| `isolate` | `revoke` | continuation: a flight across the map | as above |
| `revoke` | `contain` | continuation: the slowest pull-back | as above |
| `contain` | `outcome` | cross-dissolve (the coda); `contain`'s words leave upward | `LIB.number`'s entry draws `prev`, here `S_CONTAIN.leave(u)` (exact at u = 0); its finish starts from constellation |

## 7. Chapter device, peak, ending, running time

- **Chapter device:** the estate overview (`K_OV`) is the table of contents: it opens Part 1 (`estate`), closes it
  (`spread`), rewinds on the gallery's old screen, opens Part 2 inside the new screen, and ends it (`contain`).
- **Peaks:** Part 1's is the x-ray cross-section at 46.0 s (the deepest point and the slowest move); Part 2's is the
  `revoke` map hold at 103.2 s (the key out at three sites, the tension), released by the approval and the flipping rows
  at 113.8 s.
- **Ending callback:** `contain` is `estate`'s exact framing, 02:10 → 02:51: the same quiet estate, now with four
  pale-green fences and a dot that no longer pulses. `outcome` is the coda.
- **Running time:** 137.4 s (2 min 17 s), 15 holds.

## 8. Fact → hold map

| Fact | Hold (film time) | On screen as |
|---|---|---|
| The estate: HQ and ten other sites | `estate` (17.5) | headline + every card named |
| Two analysts on the night shift | `estate` (17.5); again `triage` 1 | detail line + two steel-blue avatars on security operations |
| A booking link clicked on the dispatch laptop at 02:14 | `breach` (28.5) | headline + callout on the laptop |
| The route and its times: 02:14 dispatch, 02:27 admin key, 02:31 finance, 02:33 backups | `descent` (46.0) | four storey callouts on the x-ray + the red route (the key, the finance share and the vault were seen in motion: they land here) |
| Nineteen minutes to the backups | `descent` (46.0) | headline |
| One key, three more sites, 02:36–02:41 | `spread` (58.0) | headline + red spokes + 'key used' lines on the three sites |
| Part 2: the response, from 02:29 | `act2` (63.4) | the clock rolled back to 02:29 on the old screen, the part title, the tag |
| 214 alerts from one attack | `triage` 1 (72.0) | headline + the counter on security operations + the stream at rest |
| Nothing runs until an analyst approves it | `triage` 2 (79.8) | the ring on the approval line in the pushed summary, its two steps waiting for review |
| The laptop still calling out | `isolate` 1 (86.8) | callout on the laptop marker + the red thread, under the plan "First, cut the laptop off." |
| Isolated at 02:38; its call-outs drop to zero | `isolate` 2 (96.1) | the chart after the live reveal + the thread cut beside it |
| The key at six places, three more sites | `revoke` 1 (103.2) | callout on HQ + red spokes, key glyphs and times, under the plan "Then revoke the key everywhere." |
| Every session revoked, suggested by the assistant, approved by the shift lead at 02:44 | `revoke` 2 (113.8) | the six rows revoked + the approval + the suggestion, in the pushed view |
| Contained at 02:51 | `contain` (123.4) | kicker + headline + four fences with checks round calm sites + the still dot |
| 37 minutes, click to contained | `outcome` 1 (130.1) | the number |
| No records left the network | `outcome` 2 (137.4) | the number + the headline "Seen in full. Contained in time." |

Facts that stay in the notes only: the unsigned viewer, the evidence collection, the password reset and hardware key,
22 minutes from the first alert.

## 9. Words and notes per hold (drafts for `meta.json` "scenes")

Paste into `meta.json` once the scenes exist (one beat and one note per hold; the builder asserts it). Sections:
`welcome` → "Welcome"; `estate` … `spread` → "The intrusion"; `act2` … `outcome` → "The response".

```json
{
  "welcome": { "sec": "Welcome", "title": "Welcome",
    "beats": [["Welcome", ["Contained in time", "A post-incident review, floor by floor", "Presenter name", "Role · Team"]]],
    "note": "The title and the presenter, through the arches.",
    "notes": ["Thank you for the time. This is a post-incident review of one night at a freight company: how an intrusion moved down through its headquarters and out to three sites, and how the response team contained it before the first shift. The company, its people and every name, time and number in this deck are illustrative."] },
  "estate": { "sec": "The intrusion", "title": "01 The estate at 02:10",
    "beats": [["The estate", ["02:10 · The estate", "A quiet night across the estate.", "Headquarters", "Security operations", "2 on the night shift"]]],
    "note": "The company's eleven sites at night, two analysts on shift.",
    "notes": ["Ten past two in the morning. This is the company's estate: headquarters in the middle, two warehouses, a cold store, the fleet yard, the port terminal, customer service, and the cloud and office services everyone uses. Two analysts are on the night shift. Keep your eye on headquarters. The time and the counts are illustrative."] },
  "breach": { "sec": "The intrusion", "title": "02 In through the top floor",
    "beats": [["In through the top floor", ["02:14 · Floor 4, dispatch", "It came in through the top floor.", "Dispatch laptop", "a booking link, clicked at 02:14"]]],
    "note": "A booking link clicked on a dispatch laptop on the top floor.",
    "notes": ["At 02:14 a night dispatcher on the fourth floor opened a booking confirmation and clicked its link. It installed an unsigned viewer that began calling out to the attacker every thirty seconds. Nothing looked unusual to the dispatcher. The times are illustrative."] },
  "descent": { "sec": "The intrusion", "title": "03 Four floors down",
    "beats": [["Four floors down", ["02:14 to 02:33", "Four floors down in 19 minutes.", "Floor 4 · Dispatch", "Floor 3 · IT", "Floor 2 · Finance", "Floor 1 · Server room"]]],
    "note": "Down the building in nineteen minutes: the admin key, finance, the backups.",
    "notes": ["From there it went down, one floor at a time. At 02:27 it lifted an administrator's session on the IT floor. At 02:31 it read the finance team's invoices. At 02:33 it reached the backup console in the server room. Four floors in nineteen minutes, carried by one administrator's key. The times are illustrative."] },
  "spread": { "sec": "The intrusion", "title": "04 One key, three more sites",
    "beats": [["One key, three more sites", ["02:36 to 02:41", "One stolen key. Three more sites.", "key used 02:36", "key used 02:39", "key used 02:41"]]],
    "note": "With the stolen key it signs in at three more sites.",
    "notes": ["With that key it no longer needed the laptop. Between 02:36 and 02:41 it signed in at the north warehouse, the cold store and the cloud tenant. This is the part that keeps leaders awake: one stolen key, and the rest of the estate opens. The times are illustrative."] },
  "act2": { "sec": "The response", "title": "Part 2: The response",
    "beats": [["Part 2", ["02:29", "Part 1", "The intrusion", "Part 2", "The response", "Night shift · 02:29"]]],
    "note": "From the intrusion to the response: the night rewinds to 02:29.",
    "notes": ["That was the intrusion, as the attacker saw it. Now the same night again, from the response team's chair: we go back to 02:29, when the first alert that mattered arrived. The time is illustrative."] },
  "triage": { "sec": "The response", "title": "05 Many alerts, one incident",
    "beats": [["214 alerts", ["02:31 to 02:33", "214 alerts. One incident.", "214", "alerts by 02:33"]],
              ["One incident", ["Incident view · 02:33", "Nothing runs until an analyst approves it"]]],
    "note": "214 alerts from one attack, grouped into one incident that waits for an analyst.",
    "notes": ["By 02:33 that one attack had produced 214 alerts across mail, endpoint, network, identity and server, all from headquarters. Two analysts cannot read 214 alerts in time. The count and the times are illustrative.",
              "The console grouped them into one incident: one user, one administrator key, four floors. The assistant drafted a summary and suggested the first two steps, and nothing runs until an analyst approves it. AI-assisted, with analysts in control. This console is fictional, drawn for this deck."] },
  "isolate": { "sec": "The response", "title": "06 Cutting the laptop off",
    "beats": [["Still calling out", ["02:38 · Floor 4, dispatch", "First, cut the laptop off.", "dsp-lt-0417", "still calling out every 30 s"]],
              ["Isolated", ["Host view · 02:38"]]],
    "note": "The laptop is isolated in one step; its call-outs drop to zero.",
    "notes": ["First, the laptop. At 02:36 it was still calling out to the attacker every thirty seconds. The times are illustrative.",
              "At 02:38 the night analyst isolated it in one step: the network is blocked, the analyst's console session is kept for the investigation, and the call-outs stop. You can see the line drop to zero, and on the map the call-out is cut. The times and the counts are illustrative."] },
  "revoke": { "sec": "The response", "title": "07 Revoking the key everywhere",
    "beats": [["The key is out", ["02:44 · Admin account adm-0093", "Then revoke the key everywhere.", "adm-0093", "signed in at 6 places tonight"]],
              ["Revoked", ["Identity view · 02:47"]]],
    "note": "Every session of the stolen key revoked, approved by the shift lead.",
    "notes": ["But isolating the laptop was not enough. The administrator's key was already out: by 02:41 it was signed in at the north warehouse, the cold store and the cloud tenant, six sessions in all. The times and the count are illustrative.",
              "The assistant suggested revoking every session of that account and requiring a hardware key to sign in again. The shift lead approved it at 02:44, and the six sessions were revoked one after another, within seconds. A person decided; the console did the work. AI-assisted, with analysts in control. The times are illustrative."] },
  "contain": { "sec": "The response", "title": "08 Contained before the first shift",
    "beats": [["Contained", ["02:51 · All sites checked", "Contained before the first shift."]]],
    "note": "Every touched site fenced by 02:51: the estate quiet again.",
    "notes": ["By 02:51 every site the key had touched was checked and fenced, and the incident was contained, before the first shift arrived. Thirty-seven minutes from the click; twenty-two from the first alert that mattered. The times are illustrative."] },
  "outcome": { "sec": "The response", "title": "09 The outcome",
    "beats": [["37 minutes", ["The outcome", "37", "minutes from the click to contained"]],
              ["0 records", ["0", "records left the network"]]],
    "note": "37 minutes from the click to contained; no records left.",
    "notes": ["Thirty-seven minutes from a single click to a contained incident. The figure is illustrative.",
              "And no records left the network. What made the difference was seeing the whole path at once, and acting on the identity as well as the laptop. The figure is illustrative."] }
}
```

## 10. Illustrative numbers (all of them)

Every time (02:10 to 02:51), the 214 alerts and their split (endpoint 71, network 54, server 42, identity 38, mail 9),
the alerts per minute, the outbound connections per minute (other traffic, and the call-out twice a minute), 2
analysts, 11 sites, 19 minutes, 3 sites, 6 sessions, 37 and 22 minutes, 0 records, 38 KB of call-outs, 62 % of
evidence collected, every host, account and address (dsp-lt-0417, fin-db-01, bkp-01, wms-app-02, cs-ctrl-01,
it-ws-0093, adm-0093, dsp-night01, incident 2291, 203.0.113.47, a documentation address). The notes flag them at every
hold that shows one.

## 11. Variety and colour plan

**Boxiness per hold** (`shapes.cjs` on the built film; boxy ≥ 0.55), in order: `welcome` 0.63 boxy (library) · `estate`
0.05 · `breach` 0.91 boxy · `descent` 0.93 boxy · `spread` 0.11 · `act2` 0.61 boxy · `triage` 0.12 and 0.09 · `isolate`
0.17 and 0.06 · `revoke` 0.11 and 0.10 · `contain` 0.05 · `outcome` 0.00 and 0.00; mean 0.26 (the classifier does not
count the screenshot, which reads as a box: treat each card hold as boxy-ish when you look, and keep its map hold before
it organic). The longest boxy run is two (`breach`, `descent`). If a map hold measures ≥ 0.55, add motes and glow, never
remove cards.

**Looks:** studio (`welcome`, `breach`, `descent`), constellation (`estate`, `spread`, `act2`, `isolate`, `contain`),
starfield (the constellation stage with no finish: `triage`, `revoke`), editorial (`outcome`): three families.
**Variety:** consecutive holds differ in kind (map, card, building, type); `variety.py` should show no pair above 0.90 (the
three overview holds are never adjacent).

**Colour, by meaning** (emerald `COL` roles; never a literal in a scene):

| Meaning | Role | Shape cue | Where |
|---|---|---|---|
| The attack | `COL.orange` (red) | glows and pulses | the dot, the route, the spread spokes, key glyphs, the call-out thread, compromised stations and floor bars, the attack's callout bars |
| A break | `COL.red` (amber) | a cross | the call-out cut, each spoke cut by the revocation (the attacker's path broken; the success itself is shown by the pale-green fence and check) |
| People doing it by hand | `COL.amber` (steel blue) | a person | the two analysts' avatars on security operations; in the screenshots, the review and approval |
| What works | `COL.green` (pale green) | a check | the fences, the laptop's contained ring, the contained dot's ring |
| Light (Part 1) / the platform and AI (Part 2) | `COL.teal` (brand green) | a power-on edge, a pulse | Part 1: rims, lanes, motes, haze; Part 2: the cards' ring, the chart's cursor, the approval's pulses, the revocation pulses |

The alert stream is neutral white (texture, never red: red is the dot). The screenshots follow the same grammar (red the
attack, amber the cut, steel blue a person's decision, pale green with a check what works, brand green the assistant).
No purple, no neon blue.

## 12. For the builders

**The kits are built and tested** (in a scratch film, never in the skill folder): `src/05_map.js` (`MAP`),
`src/06_building.js` (`BLDG`), `src/07_cards.js` (`CARDS`), each a single top-level const with a DOM-free top level, every
painter a pure function of its camera, state and clock, randomness hashed. Use them without changing them; each file
lists its API at its end. The test film showed each kit in the moves above (the boot crane and a tilted flight; the fall,
the dive through the HQ card, floor 4, the descent crane down the lifts, the x-ray with its callouts; the reverse dive and
the spread; the incident card's rise with its push and ring; the host chart's live reveal with the thread cut; the
identity rows flipping) with 0 px at every seam and at both in-scene portal switches, every hold at rest (33 px at
most), no grey text at any hold, no hold text issue, and the finish off at every card hold.

**Files:** one file per scene, `src/20_estate.js` … `src/95_contain.js` (see `README.md`), and `src/99_main.js`
(`LIB.welcome`, the scenes, `LIB.number`, `makeFilm`). The three new icons (`building`, `snow`, `anchor`) are added to
`ICON_D` by `05_map.js`. `meta.json` already names the theme and the images; fill in "scenes" from §9.

**The kits in one screen** (the full lists are at the end of each file):
- `MAP`: `F`, `FACE`, `K_OV`, `key(x, z, d, ty)`, `frame(box, region)`, `ease`, `fly(A, B, e, { T, Y })`,
  `flight(u, t0, t1, A, B, o)`, `cam(key)`, `portalKey('hq')`, `PORTAL_R`, `ROOF`; `state(o)` and `boot(t, o)`;
  `draw(cm, state, T)`; `dotAt(cm)` → `{ x, y, r }`; `at(cm, id, lx, ly)`, `W3(id, lx, ly)`, `C3(id)`, `MARK()`, `F4()`,
  `N` (the cards), `CUTF`; `checkBadge(x, y, r, a)`. State fields: `a`, `cardIn`, `lit`, `spokes`, `ring`, `roads`,
  `avatars`, `motes`, `hqRed`, `floors` [floor 1..4], `portal`, `red`, `siteRed`, `ripple`, `keys`, `detail`, `detailA`,
  `thread`, `threadA`, `glowT`, `cut`, `marker`, `contained`, `sparks`, `sparkWin`, `sparkSpeed`, `count`, `countA`,
  `countLabel`, `cuts`, `fences`, `calm`, `pulses` [{ from, to, p, bend, tail, w, a }], `focus` (ids, or { id: k }) +
  `ghost`, `head`, `keep`; `clearance(bb)`.
- `BLDG`: views `view.top()`, `view.storey(f)`, `view.xray()`, `follow(p, o)`, `mixView(A, B, e)`, `fitView(yaw, pitch,
  pts, fx, fy, cx, cy, smax, tz)` with `pts(...stations)`; `cutaway(f)`, `cutawayAt(fr)`, `storeyAt(p)`; `way(name)`,
  `along(a, b, e)`, `WAY`, `ZF(f)`, `H`, `HOVER`, `XL`, `XR`, `YL`, `TOP`, `ROOF`; `draw(view, state)`,
  `drawBuffered(view, state, key)`; `at(view, name)`, `toScreen(view, p)`, `xrayLabels(view, labels)`, `hullOf(view)`.
  State fields: `a`, `storeys`, `roof`, `xray`, `hot` { laptop, console, finance, vault, ledger, cabinets }, `route`,
  `routeA`, `shafts` (or { L, R }), `shaftZ` { L, R }, `cars` { L, R }, `dot` { p, r, T, period, a, key, flare, pool },
  `thread`, `dispatcher`, `lanes`, `ground`.
- `CARDS`: `LOOK`, `mix(ownLook, f)`, `key(name, rise)`, `riseKey(A, e)`, `draw(cm, name, st)`, `drawAll(cm, { incident,
  host, identity })`, `box(cm, name, rise)`, `cutAt('host')`, `imgPt(name, u, v, st)` (an image point on the card, in
  the world), `CARRY`, `geom`, `SPEC`, `AT`, `RISE`. Card state: `a`, `rise` (incident), `lit`, `push`, `ring`, `arrow`,
  `reveal` (host), `rows` (identity), `caption`.

**Watch out for:**
1. Images: `incident`, `host`, `identity` from `meta.json "images"`; build the stills and checks with `film_page.py
   --meta` (or `quick.sh`), or every card is simply absent and every check passes on the wrong frame.
2. Seams: each scene's u = 0 must reproduce the previous scene's last frame with the same function, state, clock and
   camera (pitfall 1): the same `MAP.state` fields (including `keep` boxes and the window cards through `drawAll`), the
   same idle clock (`T` carried on: `T0 + stillClock(u, ...)`), the same dot clock. The two portals hand over on a covered
   flat frame (`MAP.ROOF` on both sides) plus the same dot (`MAP.PORTAL_R`).
3. The finish chain of §3: the looks alternate in Part 2 and each `entryMix` uses `CARDS.mix`; `contain` must end at the
   constellation finish for `outcome`'s entry.
4. The carried dot: `makeAct` directly, the face without the dot, r 7 at (800, 450), the same phase (`pingT`). Two dots in
   any frame is a failure (V8). The act's tag: a plain fade at weight 500, never `makeAct`'s decode (V23), drawn by the
   deck on both sides of the `act2` → `triage` seam (`S_ACT2.tagAt`).
5. Cards: light only face-on (after the flight ends) and unlight before the next tilt (in flight the image is carried at
   55 % in perspective, under the finish); keep the incident card's box in `state.keep` while it shows; draw every
   Part 2 frame's cards with `CARDS.drawAll`; fade a card out (`a`) rather than leave it cut by the frame's edge at a hold.
6. Holds at rest: motes and sparks on `stillClock`; the beacon (`glowT`) and the dot's pulse on a rest clock; the camera
   arrived ≥ 0.3 s before the hold.
7. Labels: no text on slanted faces; callouts with screen anchors (`BLDG.at`, `MAP.at`), ≥ 31 px from every object with
   the dot, the lifts and the leaders in the obstacle list (V10); `BLDG.xrayLabels` keeps 34 px from the building.
8. Map rules from the recipe: the kit enforces no shape under 4 px, ribbons ≥ 8 px (trunk 10 px), silhouettes when unlit
   or not in the safe area, no roll; the scenes keep tilt ≤ 55° and end every move ≥ 0.3 s before its hold.
9. Library timing: `LIB.welcome`'s words finish 0.6 s before its hold (its own timing; `extraHold` would not help: the
   module exits its words at its own length) and the gallery's title lands 0.8 s before its hold (the standard switch).
   Both are the library's approved devices; flagged here, not changed. `LIB.number`'s two labels are given their 3 s
   here (`outcome`'s block: `ATREST.stretch` and `extraHold`).
10. Ids ≤ 8 characters (they are); one beat and one note per hold; reset canvas state every frame and every offscreen
    compose (the kits do inside their own calls).
11. Screens: to change one, edit its HTML and re-run `node shots/src/render.cjs` (with Playwright on `NODE_PATH`); it
    prints the element boxes; re-measure `CARDS.SPEC` if a layout moves.

**Checks to run** (in a private test tree, not in the skill folder): `probe.cjs` (timeline: 11 items, 15 holds,
137.4 s), `check_all.sh` (pops at seams and holds, text, contrast, perf), `deckshots.cjs … holds` with no page errors,
`shapes.cjs` (§11), `variety.py`, `dimstats.py` against the reference deck's holds, `cvd.py` on the map's red, amber and
pale-green holds, `perf.cjs` for the building scenes against `LIB.factory` measured in the same run.

## 13. The director's ten questions, answered

1. **One sentence per scene, proved by motion:** each block's idea line; the motion carries it (the fall, the dive, the
   accelerating descent, the spread, the rewind, the rise, the cut chart, the flipping rows, the pulses, the fences).
2. **Mine, not a slide's:** a building the attack goes down through, an estate it spreads across, and a console seen as
   screens on that same estate; no diagram is redrawn.
3. **Why this view and move:** every move has its reason in its block (crane down to enter, dive to look closer, a
   following crane for scale, the slowest pull-back for the payoff, pull-outs for context, a rising crane to lift the
   incident out of the estate, flights to move between places on one map).
4. **Protagonist and the eye at the cuts:** the dot, carried through every world; at every hand-over the eye is on it or
   on the flat colour of a portal.
5. **Fast, slow, still:** listed per scene; wind-ups before every snap (the fall, the dive, the burst of the spread, each
   card beat).
6. **Holds readable in 3 s, nothing moving:** one headline and at most four callouts per hold; every headline and
   callout lands at least 3 s before its hold (§5).
7. **Entrances mean something:** the attack falls from above; the route goes down; the spread leaves HQ outward; the
   incident rises out of the team's own site; the pulses come from the approval; the fences close round what they
   protect.
8. **Colour has a second cue:** §11 (pulse, cross, person, check, power-on).
9. **What a senior motion designer would cut:** the dispatcher figure if it competes with the dot; any second callout on
   the map holds; any mote near the headline.
10. **The reviewer's first complaint, pre-empted:** "slides" (one camera in two worlds, no static builds); "dim" (lit
    cards and glows on a starry ground, measure with `dimstats.py`); "boxy" (§11); "grey text" (none at any hold in the
    kit test); "one speed" (the accelerating series against the slowest pull-back); "the same move three times" (the
    three card beats differ: a rise, a live chart, rows flipping).
