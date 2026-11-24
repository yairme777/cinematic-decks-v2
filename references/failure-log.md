# Failure log: what broke, why, and the check that catches it

A reference mined from one long working session that built a premium, camera-driven canvas film inside an HTML deck
harness. The film was a problem statement for a security-leadership audience: about 20 scenes, versions v1 to v4.10,
with presenter holds, speaker notes and a section switch into a solution part. Every row below happened in that
session. The aim is to turn each failure into a check or rule that would have caught it sooner.

**Source and method**
- The session's transcript (about 70 user turns and 8 context compactions of animation work), mined with streaming Python:
  - every `tool_result` with `is_error: true` (10);
  - every Bash output containing Error, Traceback, TypeError, ReferenceError, SyntaxError, NaN, timeout or `Exit code` (42 hits; 17 were false positives from reading tool source code that contains those words);
  - all 330 assistant text and thinking passages, scanned for visual-bug vocabulary;
  - every user message, including the ones queued mid-turn;
  - the "Errors and fixes" sections of all 8 compaction summaries.

**Conventions**
- "Film" is the pure-function-of-time painter. "Deck" or "harness" is the HTML presenter shell that plays the film as
  items with holds, chrome (sidebar, caption box, chapter strip) and notes.
- "Hold" is a presenter pause mark. "Seam" is the boundary between two deck items.
- The customer and the vendor products are never named; tool categories (EDR, SIEM, …) are used instead.

## Contents
1. [Raw error inventory (grouped)](#1-raw-error-inventory-grouped)
2. [Rendering and 3D projection](#2-rendering-and-3d-projection)
3. [Text and typography](#3-text-and-typography)
4. [Timing, seams and holds](#4-timing-seams-and-holds)
5. [Performance](#5-performance)
6. [Colour and contrast](#6-colour-and-contrast)
7. [Tooling and environment](#7-tooling-and-environment)
8. [Harness integration](#8-harness-integration)
9. [Process and communication with the user](#9-process-and-communication-with-the-user)
10. [The automated gate that grew out of these failures](#10-the-automated-gate-that-grew-out-of-these-failures)
11. [The 15 most important rules](#11-the-15-most-important-rules)

---

## 1. Raw error inventory (grouped)

Every hard error, with duplicates grouped. Visual bugs that raised no error are in sections 2 to 6.

| Group | Count | Error as seen | Root cause | Fix applied |
|---|---|---|---|---|
| Missing Python modules | 3 | `ModuleNotFoundError`: `playwright`, `imageio_ffmpeg`, `matplotlib` | The container has Node Playwright installed globally, system `ffmpeg` and PIL/numpy. These Python packages aren't there. | Drove the browser from Node, called `/usr/bin/ffmpeg` directly, and drew charts with PIL. |
| ESM ignores `NODE_PATH` | 1 | `ERR_MODULE_NOT_FOUND: Cannot find package 'playwright' imported from …stills.mjs` | ESM resolution ignores `NODE_PATH`, and Playwright is only installed globally (`/opt/node22/lib/node_modules`). | Rewrote every tool as CommonJS `.cjs` run with `NODE_PATH=/opt/node22/lib/node_modules`. |
| Foreground command limit | 1 | `Command did not complete within its 120s timeout` | A loop of Chromium CLI `--screenshot --virtual-time-budget=9000` calls, about 15–20 s each. | Moved to the background. Later replaced by Playwright with an explicit `seek(t)`. |
| `pkill` killed its own shell | 2 | `Exit code 144`, with nothing else run | `pkill -f "tools/render.cjs"` matched the `bash -c` command line that contained the pattern, so the shell killed itself. | Use `pgrep -fa` first, then kill by PID, or a `[r]ender2` bracket pattern. The rest of the command was silently lost. |
| Stale or partial Python substitution | 2 | `AssertionError: (anchor, 0)` | The anchor text had changed since it was last read. In one case the helper wrote the file after each `sub()`, so the earlier edits stuck and the later ones didn't. | Re-read the source, then applied only the remaining edits. The safe pattern is read once, assert every anchor, then write once. |
| Bad colour string reaches canvas | 1 | `SyntaxError: Failed to execute 'addColorStop' … 'rgba(NaN,NaN,85,0.45)'` | `mix()` returned `rgb(r,g,b)`. `rgba(h, a)` called `hex(h)`, which only parsed `#rrggbb`, giving NaN. | `hex` now parses `rgb()` too. Note: `fillStyle` silently ignores bad colours and only `addColorStop` throws, so most such bugs are invisible. |
| Page never ready | 4 | `page.waitForFunction: Timeout 30000ms` (and later 120000ms) exceeded | The film-file argument was left out, so the output directory was taken as the HTML file. Chromium showed a directory listing (`pageerror: onHasParentDirectory is not defined`), and `window.__ready` never became true. | Passed the file argument. It was first misdiagnosed as slowness: timeouts were raised from 30 s to 120 s and it was retried three times. The tool now prints page state and errors when the page isn't ready. |
| Safety check refused `rm` | 1 | `Dangerous rm operation detected … relative glob target cannot be statically resolved` | `cd $S && rm -f film-dir/pop/*`: a glob after a `cd` can't be resolved before the command runs. | Rendered into a fresh output directory instead. `rm -rf <explicit dir>` without a glob passed later. |
| Film evaluated in Node | 1 | `subprocess.CalledProcessError … node -e … buildCaseFilm()`, then a follow-on `FileNotFoundError: …/seam41/out_0.png` | The deck builder evaluates the film in Node to read `TIMELINE`, and top-level `new Path2D(...)` doesn't exist in Node. The next step still ran because the steps were chained with `;`. | Made icon paths lazy (`iconPath()`). Chain dependent steps with `&&` or use `set -e`. |
| Network: proxy policy | 1 | `403` CONNECT to the cloud drive's download hosts | The environment's network level only allowed package registries. | Reported and not routed around. The user widened the environment's network access. |
| Network: connector cap | 1 | `File too large for download, over limit of 10 MB` | The drive connector has a hard 10 MB download limit. | No workaround. Needed direct network access instead. |
| Network: sign-in page saved as the "video" | 1 | A download of the right size class came back as HTML, `<title>…: Sign-in</title>` | The file's sharing was "Restricted". | The user set it to "anyone with the link" for a minute. Check `file`/magic bytes and size after every download. |
| NaN in the analysis script | 1 | `ValueError: cannot convert float NaN to integer` with `Mean of empty slice` | A `<` threshold selected nothing on an all-black frame. | Changed it to `<=` and guarded empty selections. |
| Relative `file://` URL | 1 | `page.goto: net::ERR_INVALID_URL at file://film-dir/…/film4.html?t=0` | The tool built `'file://' + relpath`. | Pass absolute paths. Better: `path.resolve()` inside the tool. |
| Duplicate top-level identifier | 1 | `pageerror: Identifier 'flight' has already been declared` (page not ready) | `cat_film.py` concatenates all scene files into one script, so a new top-level `function flight` collided with an existing one. | Renamed it to `flyIn`. Wrap each scene in an IIFE and lint for duplicate top-level names at build time. |
| Output-name collisions | 3 | `ValueError: not enough values to unpack (expected 2, got 1)`; `FileNotFoundError: …/t33.90.png` | Stills are named `t${t.toFixed(2)}` and zero-padded (`t033.90.png`). 11.799 and 11.8 map to the same file, and `pair_${tb}` collided when two pairs shared a boundary. The script also guessed the padding wrong. | Include both times in pair names (`pair_<tb>_<ta>`), and glob the real files instead of rebuilding names. |
| Background-job scope | 2 | `film-dir/render2.log: No such file`; `can't open file '/home/user/deck-harness/tools/sheet.py'`; `FileNotFoundError: audit47.json` | In `cd X && (job1) & (job2) &`, the `&` applies to the whole `cd X && (job1)` list, so the `cd`, and `S=$PWD` at , only happen in that background subshell. The parent stays in the repo root with `S` unset. | Set `S=` and `cd` in the parent shell first (`S=/abs; cd "$S"; (job) & (job) & wait`). |
| Write after a shell edit | 1 | `File has been modified since read` | The file had been changed by a Python heredoc after the last `Read`. | Re-read it, then wrote it. |

**False positives.** Keyword miners over a transcript must skip outputs that merely print tool source containing `timeout`, `Error` or `waitForFunction` (17 of 42 hits here).

---

## 2. Rendering and 3D projection

The film used a hand-written pinhole camera, `cam3(pos, yaw, pitch, f, cx, cy, roll)`, where `P()` returns
`[x, y, depth]` or null behind the lens. Labels go onto 3D planes through an affine, `planeXf(o, ou, ov)`. Most visual
failures came from treating projected 3D like 2D.

| # | Symptom (where) | Root cause | Fix | How to detect it earlier |
|---|---|---|---|---|
| R1 | The results columns looked like "garbage" and "not 3D at all", the translucent maturity column worst | Box columns always drew their +x side face and their top face whatever the camera position: the wrong side for columns right of the camera, and a top face even with the camera below | Rebuilt as cylinders: the silhouette is the **convex hull of both projected rims** (monotone chain), with front-arc shading and rims drawn only where visible | **4-view sanity sheet**: render every new 3D primitive from camera left, right, above and below before it goes into a scene. Never hard-code which faces are visible; compute it from the face normal and the camera direction. |
| R2 | Silo cylinders broke when seen off-axis, with the body band and lid misaligned | Left and right bands were drawn on their own, not derived from the projected lid ellipse | Same hull-silhouette method as R1 | The same 4-view sheet. One shared primitive per shape, not one per scene. |
| R3 | Columns leaned (keystoning) at a low angle; once levelled, they ran into the title | Pitching the camera makes verticals converge | Kept the camera level and used a **lens shift** (moved the principal point `cy`) to reframe | For "upright" objects, check that the projected top and bottom x of each vertical edge differ by less than 1 px. |
| R4 | A giant white wedge filled the frame at 11.6 s (why-now scene) | Gate-name text was laid on a plane with `onPlane` as the camera passed close. The projected basis became nearly collinear, a degenerate shear, so the glyphs exploded | `planeLabel` guard: alpha = f(projected glyph size 9–70 px) × f(obliqueness `sn > 0.3`, where `sn = |u × v| / (|u||v|)`), and skip if any projected point is null | Probe every plane label per frame and log its projected size and `sn`. The text audit should flag any glyph over 200 px or with `sn < 0.3`. |
| R5 | Desk and floor text drawn 100× too large (prism monitors, blueprint floor) | A unit fudge in the plane transform: `c.transform((ou-o)*100, …)` with "1 local px = 0.01 world" | Removed the ×100 and used `planeXf` with world-unit basis vectors | Same probe. The text audit's "huge" bound would have caught it on the first render. |
| R6 | Text laid on planes ignored the outer scene transform, so a 3D scene couldn't be moved, scaled or faded as a whole | `planeXf` used `c.setTransform(q*…)`, which is absolute and throws away the current matrix | `planeXf` now composes with **`c.transform(...)`** | Test: wrap a scene in `translate`/`scale` and diff it against the expected frame. |
| R7 | Panel text on the curved console wall was distorted | The text affine was anchored at the row's start rather than each string's own origin, and panel rectangles were approximated | Exact projected polygons for the panels; each text anchored at its own start | A test card of text on a plane at yaw ±60°. |
| R8 | Labels stayed flat while their device was tilted (the user: "the device is tilted and the text box is horizontal") | Labels were drawn in screen space next to 3D objects | Names lie on the device's top face and on cylinder lids via `planeXf`. Applied across the scene, and to layer names and calendar tags in other scenes | Reviewer checklist: every label attached to a 3D object either lies in that object's plane or is a deliberate leader-line callout. |
| R9 | Torn hole edge looked jagged, and a giant amber outline swept the frame as the camera flew through the shields | Strokes kept full width and alpha as depth approached the near plane; the hole polygon edge was noisy | Smoothed the edge; geometry fades within N units of the lens | Stills at every fly-through frame. Rule: geometry fades out before it reaches the lens. |
| R10 | The code field had a hard far edge | A finite grid of rows that just stopped | Row fade with depth plus a horizon haze band | A wide-shot still. Any finite field needs a depth fade. |
| R11 | Fog showed as a hard box on the warm backdrop | A rectangular fog with straight alpha edges, which shows once the floor isn't pure black | Banded, soft edges | Re-check soft effects after every backdrop change. |
| R12 | Mirror discs built up into garish blobs | Many overlapping translucent discs add up their alpha | Lowered the disc alpha | A full-size still at the scene's busiest frame. |
| R13 | The core read as a flat pink ball | A big radial-gradient disc with no structure | A small hot core with dial arcs and ticks | Review each hero object at full size. |
| R14 | Floor reflections read as flat teal slabs | Reflections drawn as solid alpha quads | Softer, fading reflections | Same. |
| R15 | The merged plane showed seams (v2 last act) | Tiles drawn as adjacent anti-aliased fills leave hairline gaps | One single fill for the merged plane | A zoomed crop at 2×. Adjacent anti-aliased fills always seam. |
| R16 | Stray dashes appeared at the top of frames (v2) | Descenders of exiting words peeked out of the text mask | Exit travel raised to 1.45 × font size, and the odometer drop to 1.1 × | Stills at mid-exit. The mask slot needs descender clearance. |
| R17 | Whip-pan motion blur didn't appear (v2) | The harness `whipSmear` is driven only by the slide's `cam(t)` | Hand the real camera to the harness only inside the whip windows, and a still camera elsewhere | Read the harness's effect inputs before assuming an effect applies. |
| R18 | The background grid jumped at the portal cuts (v2) | The grid is tied to world coordinates, which change at a portal hand-over | Grid fades within ±1.2 s of each hand-over, and hand-overs happen on fully covered frames | Seam pixel diff (section 4). |
| R19 | v1 alert field collapsed into a hollow rectangle; v3 had a "white block" on expansion, then diagonal streaks | Streaks drawn from a stale rect or direction during a formation change | Streaks drawn from the current rect, horizontal only (`hOnly`) | Stills at every transition, not only holds. |
| R20 | Attack members drawn twice (modern-SOC scene) | Two draw paths owned the same object over overlapping time windows | One owner per object per time window | Debug overlay: count draws per object id per frame. |
| R21 | A sliver of an earlier object (stopwatch) sat in the corner at a hold; hole edges crossed the frame (left as "rough" in v4.8) | Objects leaving the shot weren't culled or faded | Edge fade (noted, partly open) | Extend the text audit's "cut at the edge" check to shapes: flag any shape partly in frame at a hold. |
| R22 | A stack of dataset discs never drew; nothing errored (the tower, a test build of the skill) | `ok3(p, near = 0.4)` was passed straight to `points.every(ok3)`, which calls it with the element's **index** as the second argument: every point past index 0 was rejected as "too close to the lens" | `ok3(p)` takes one argument; `okNear(p, near)` is separate | An instrumented frame (count the points each guard rejects). Rule: a predicate handed to `every`/`filter`/`map` has exactly one parameter. |

---

## 3. Text and typography

| # | Symptom (where) | Root cause | Fix | How to detect it earlier |
|---|---|---|---|---|
| T1 | Overlaps at holds: notes tray under the deck caption (01), cable label under the headline (10), a line colliding with the "Month 1" label (14), avatars over badges (04), layer names piling up (08), a "No match" tag on board text (03), a chat message overflowing its bubble (13) | Layout by eye, at holds only, with no knowledge of the harness chrome rectangles | Built **`textaudit.cjs`**: it hooks `fillText` on the film page, records boxes per frame, and tests overlap, edge cut, HUD-rect collision and small text, using the harness's own `hudRects()` | Run the text audit on every build. Only issues **at holds** block; transient mid-motion overlaps are reviewed, not fixed. |
| T2 | The chapter-hub title was clipped after the font change | The new display face is wider than the old one | Auto-fit the title size to its box | The text audit's edge-cut check, re-run after **any** font change. |
| T3 | Characters overlapped in the split-flap board after the switch from mono to sans | The board lays text out in per-character cells sized for monospace | A dedicated code (mono) font just for per-character cells | Same audit (8 new overlap groups appeared). |
| T4 | The user hates all caps | ALL-CAPS literals throughout the film and the chrome | `sentcase.py` converter (179 strings), dry run first. It had its own bugs: it converted hex colours and font stacks; a double-escaped regex failed to skip the tool-key rule table; single-letter checks compared match objects by identity ("Support desk a"); template literals ("Chapter ${} Of 4"); digit-led segments ("7 Days"); hyphenated acronyms ("Data-CENTRE") | A lint: no text drawn with more than 3 consecutive capitals unless it's in an acronym allowlist. Hook it into the `fillText` audit so drawn strings are checked, not source literals. |
| T5 | Capitals and mono came back in the deck chrome | The harness calls `toUpperCase()` on section labels, sets the footer in mono, and draws the bottom-left caption at weight 800 (user: "I don't want bold") | Patched in the built copy: no `toUpperCase`, label face, regular weight | Audit the **harness chrome**, not just the film: shoot deck holds with chrome on. |
| T6 | Attack fragments on the consoles were unreadable: red text on a red band | Same hue for text and background | White text on a stronger red band | Contrast audit (section 6) with the true background under each string. |
| T7 | Text too small: stat labels (v2), station text at the zoomed-out hold, tiny source labels during the entry push-in | Sizes set in world units with no screen-size floor | 15 px labels with 48 px numbers; a minimum on-screen size; labels fade in only once large enough | The text audit's small-text flag (under 10 px at holds), plus the plane-label size gate (R4). |
| T8 | Labels hidden or shown too early: a date label hidden by the window, cost words overlapping and appearing early, stray callouts in corners | Gating on time alone, not on the camera or layout state | Gated on state (`k ≥ 0.45`), offsets measured with small probes, and an edge fade for callouts (70 px margin) | Probe the screen positions of anchors before placing callouts. |
| T9 | A callout was hidden at the final hold by the caption-avoidance logic | The avoidance rule moved the label into another object | Explicit offset plus a narrower avoidance rule | Check the final hold inside the deck chrome, not just the bare film. |
| T10 | Titles sat under the harness's bottom HUD (v4) | The film didn't know the chrome rectangles | Titles at y = 750; later the text audit uses `hudRects()` | The text audit's HUD collision flag. |
| T11 | Embedded font missing on the first frames; width caches stale | The deck marks itself ready before the web font loads; measured widths were cached with the fallback font | Ready is gated on `document.fonts.load(...)` for every weight used; the measure cache clears on `loadingdone`; set the harness `D.dirty = true` | The render tools wait for `__ready`. Compare one still against a known-good still. |
| T12 | "96" score collided with its callout at hold 2; source labels overlapped at the final hold | Labels placed relative to moving objects without testing the hold frame | Scores moved to the left of each incident; sources fade after hold 1 | Text audit at holds. |
| T13 | The user disliked bold bottom-left captions ("too thick") | Chrome caption weight 800 | Regular weight, and every big headline one step lighter | Typography spec: captions regular, headlines semibold at most. |
| T14 | A headline was crossed by a faint ring at a hold (the tower, hold 2) | The structure above the subject (the tower's floors) kept its alpha while the camera was down at the data | `ghost(u)`: what is not the subject drops to 0.3 alpha while the camera is elsewhere | Deck shots of every hold: look for any line through the headline's box. |
| T15 | Under every look with a finish (bloom, grain, vignette), in every library module and film since looks were added: rising words hung below their line in a staircase, a part title left as two halves over the next map, the hive's odometer digits showed outside their cells, a caption leaked out of a gallery screen; and at each dissolve the old scene's words stayed at full white over the new one for the whole entry, then vanished in one frame (the incident-response deck at 8.50 s and 124.2 s) | The film driver holds every `fillText` back under a finish and draws it after the finish, so type stays crisp, but replayed only transform, alpha and font: the clip in force (mtext's slot, a screen, a card) and every cover drawn later in the frame (the new floor in `prev(); backdrop(k)`, the gallery's dimmed old screen) were lost. The pop check reads only seams and holds, where words sit at rest inside their slots, so it read 0 | The queue (`textQueue`, `engine/03_film.js`) keeps the clip chain with each word (each clip's path calls since `beginPath`, its rule and transform, pushed and popped with save and restore) and redraws it round the word; a later fill of the whole frame in a solid colour or an `opaque` gradient (the looks' floors) at alpha a leaves the words under it, inside its clip, at 1 − a. No module changed. 135 of 139 holds (39 library demos, five examples, the incident-response deck) kept every pixel; the other four are `LIB.act`'s part-switch holds, where the old screen's labels now dim with it and stop at its rim (1,082 to 1,310 px) | Rule: whatever draws later must reproduce everything that acted on what it held back (clips, covers), or the frame is a different picture. Scrub every text entrance and every entry window at 0.05 s with the finish on: a word appears only inside its slot, and old words fade with whatever covers them. |

---

## 4. Timing, seams and holds

The film is one timeline, and the deck items are windows onto it. **Each item's last hold mark equals the next item's
`t0`, and at that exact instant the incoming scene paints the frame** (`sceneAt(T)` uses `T < t0 + L`). Most of the
failures below come from forgetting this.

| # | Symptom (where) | Root cause | Fix | How to detect it earlier |
|---|---|---|---|---|
| S1 | Six cuts popped: doubled labels, dots and a stray chip appeared all at once (board, prism to plan, fog, layers, tree, threads; ) | The incoming scene's u = 0 frame didn't match the outgoing scene's last frame. New elements started at full alpha; hand-over anchors were recomputed differently; the wrong pan length was used | Exact shared hand-over anchors (exported from the outgoing scene, e.g. `S_PRISM.world`), fades for new elements, correct `pan(L)` | **Seam check**: diff `t0 − 0.0005` against `t0` at every boundary with the harness chrome masked. It must be 0. |
| S2 | A headline vanished at its hold (prism scene) | The hold sat on the seam, so the next scene drew the frame at u = 0, and it drew the shared world without the title | The next scene draws the title too, over a short window around u = 0 | Rule: whatever must be visible at an item's last hold must also be drawn by the next scene at u = 0. The deck-holds shot shows it at once. |
| S3 | The results title froze half-typed at its hold; after a fix, the hold caught the camera mid pull-back | The hold mark sat inside the type-on animation, and the camera move started before the hold | Moved the mark after the typing; the pull-back starts after the hold | **Hold check**: diff `m − 1/15 s` against `m` at every hold. Anything above noise means something is still moving. |
| S4 | Camera drifts stopped dead at holds (4 scenes) | Linear drifts were cut off by the pause | Drifts ease to rest at the hold, with the same end values so the seams still match | Hold check. |
| S5 | Idle motion was still spinning when the deck froze (core spin, 8,497 px diff; agent) | Ambient clocks ran on raw time | `restClock(u, holds, w)`: idle time eases to a stop at each hold and resumes after (global helper) | Hold check (pops fell to 6,033, then 3,106). |
| S6 | Text was still rising at holds 1 and 2 | Callout entrances finished after their hold marks | Retimed the holds (8.2 to 8.7, then 15.1, 22.1); the bloom callout moved to BLOOM + 0.3 | Rule: every entrance finishes at least 0.3 s before its hold, checked by the hold diff. |
| S7 | A pop at the cut into the opening: the orbit's dotted rings were faintly visible on the first frame | The ring alpha didn't include the scene's own `draw` progress | `ringAlpha = 0.55 * draw` | Seam check. |
| S8 | A residual pop of sub-pixel text after S7 | The outgoing map drew tool labels at scaled sizes and the incoming orbit at computed sizes, so the rasters differed slightly | The map draws each tool with the **same function** (`toolOnMap`) until lift-off, so the cut is pixel-exact | Seam check plus a crop of the diff clusters. Shared elements across a cut share one draw function and one set of parameters. |
| S9 | The camera jumped at ENT + 0.2 (modern SOC) | One branch of the piecewise camera key (`camK`) started its mix from a non-zero point | Mixed from ENT − 0.4 for every `u < H1` | **Camera continuity probe**: sample the camera parameters at ±1 ms around every branch boundary and assert equality. |
| S10 | The hero pulse didn't match at a hand-off | The two scenes used different clocks for the same pulse | Both sides use `heroT` with period 1.2 | Shared clocks for shared elements (same rule as S8). |
| S11 | Hold "pops" of 9,729 / 7,730 / 4,577 px that weren't visible | Sub-pixel drift of tiny particles | Paired crops confirmed it's invisible; rest window `RW = 1.2` brought them to 7,422 / 6,557 / 3,058; accepted | The hold check needs a threshold (per-pixel difference over 12) and clustering. Raw changed-pixel counts give false alarms. |
| S12 | The approval happened before the analyst was on screen | The cause happened before its actor was visible | The pull-back starts earlier, and the actions are proposed during it | Storyboard check: every effect's cause is on screen when it fires. |
| S13 | Gates and the cone showed too early, in the wide shot and at hold 1 | Elements faded in on scene time, not on their own beat | Fades tied to their own beats (WIND, GO) | Shoot the wide shot and every hold; ask "should this exist yet?" |
| S14 | A blank scrim showed before the text rose | The scrim's alpha ran ahead of the text timing | Scrim alpha follows the text timing | Stills 0.2 s before each text entrance. |
| S15 | v1: a hold hid the cursor's connector, which had faded out too early | The fade-out came before the hold boundary | Moved the boundary to 38.8 | Hold stills. |
| S16 | The user: "it's one speed… not varying based on the message" (v2) | Timing was designed per element, never as a tempo curve | v3 designed tempo first. Measured motion energy from frame differences: v2 was near-still 71% of the time and never fast; v3 was near-still 34% and fast 12% | **Tempo chart** (motion energy per second) for every cut. The mean and the spread both matter. |
| S17 | The v3 "crescendo" act actually slowed down | The flow speed eased down while the alerts sped up, so net energy fell | Pressure built with a power curve into a hard cut to black | Same tempo chart. Label every act's intended tempo and test it. |
| S18 | The seam check reported differences after the palette change | The harness chrome changes per item by design (caption, sidebar counter, progress dot) | Masked the chrome rectangles; the film area was 0 at all 19 seams | Always mask chrome in seam diffs. |
| S19 | A scene written as a film's opening could not be inserted after another scene without a pop (the tower into a longer film) | Its world drew at full alpha at u = 0; as an opener nothing showed it | The world cross-dissolves in from alpha 0 while `prev` fades out, so u = 0 is exactly the previous frame | Write every scene to start on `prev`, opener or not. The seam check on the host film reads 0. |

---

## 5. Performance

The budget is 60 fps on a presenter laptop, so about 16 ms per frame. Headless Chromium was used as the measurement
proxy.

| # | Symptom (where) | Root cause | Fix | How to detect it earlier |
|---|---|---|---|---|
| P1 | The focus-pull blur cost about 80 ms per frame (split-flap board) | `ctx.filter = 'blur(...)'` re-rasterised the whole board every frame | Cached a sharp and a blurred off-screen canvas once (the settled board), then cross-faded them | Per-scene ms/frame. Never run `ctx.filter` or `shadowBlur` over large areas per frame. |
| P2 | 60–77 ms per frame in the layers scene | One translucent gradient per pane (`glassPoly`) | Flat translucent fills with a lit edge, visually almost the same; 1.6 ms per frame | Profile ranges with a frame-time sampler, not guesses (the assistant profiled first, which found it immediately). |
| P3 | 60–95 ms per frame around film t ≈ 70 from v4.7 on, still 60 ms in v4.10 | Not root-caused. It was logged as "the machine scene, pre-existing, shifted in time". The sampler measured **fixed absolute film times** (20, 46, 70, 88, 107 s), so each inserted scene moved which scene got sampled and hid when the regression started | Open | Sample perf **per scene id** (start, middle, end and every hold), keep a per-version table, and fail the build on any scene over 16 ms. |
| P4 | Screenshot-per-frame video rendering took about 50 min per video | `page.screenshot` per frame is slow | `render2.cjs`: paint in the page, `canvas.toDataURL('image/jpeg')` in batches of 15, piped to `ffmpeg`, about 10× faster | Time a 4 s test render before starting a full one. |
| P5 | A 120 s foreground limit was hit by a loop of Chromium CLI screenshots | `--virtual-time-budget` waits for real budgets, about 15–20 s each | Playwright with `seek(t)` and screenshots, or background jobs | Estimate per-call cost × count before running in the foreground. |
| P6 | MP4s over the 30 MB upload cap (56 MB, 32.6 MB; ) | High-CRF masters | 2-pass encode at about 1000 kbit/s; re-rendered one 12 s segment and spliced it on the frame grid instead of a full re-render | The user later said videos weren't wanted (section 9, C6). Check whether a deliverable is wanted before optimising it. |

---

## 6. Colour and contrast

| # | Symptom (where) | Root cause | Fix | How to detect it earlier |
|---|---|---|---|---|
| K1 | "A little bit dim", then "still very dim", then "lines dark grey, very dim" | Measured late: 83% of a typical hold was pure black, 2% lit surfaces, 0.6% bright, 0.13% any colour, about 0% solid fills. Everything was hairlines and small text on a colourless black, with glass panels at about L\*14. The reference product recording was **just as dark on average** (mean L\* 8.1 against our 7.2), but its dark was **navy, not black**: cool slate neutrals, brighter accents covering twice the area, and soft glows and top haze | Navy floor that never reaches black, cool slate greys, brighter accents, solid tinted tiles, and a haze. Mean L\* 11.6, and pure-black area from 83% to 30% | **Dim stats** per hold (near-black %, lit %, colour %, solid-fill share) from the first render, held against the reference. "Dim" is about chroma and coverage, not mean brightness. |
| K2 | The first answer to "dim" went "too far in the colours"; the user hates purple and neon blue | Jewel-tone accents, one per tool, without asking what the brand allows | A restrained palette: near-black, off-white, and grades of red, orange and green, each colour with one meaning | Ask for or research the palette once, write it as tokens, and lint for banned hues (hue ranges for purple and cyan). |
| K3 | Grey and dark-grey text on dark ("we should use white or lighter grey") | Muted greys used for secondary text | **`contrast.cjs`**: hooks `fillText` and `stroke`, blends over the floor, and flags text under L\* 72 and lines under L\* 38. Grey text went from 108 to 16 (13 of those are dark text on white paper, which is fine) | Run the contrast audit every build. Dark text only on light paper. |
| K4 | Inactive chapter icons grey; console header bars and sparklines all dark grey; SOC and support messages hard to tell apart; ripple paths dim | Inactive and secondary states defaulted to grey, so things were differentiated by brightness only | Inactive icons white (the motion already marks the active one); a hue per console header and sparkline; SOC messages filled teal, each support desk in its own colour; paths as a glow underlay plus a bright core | Reviewer checklist: "same-kind items are told apart by hue and icon, not only by lightness". The contrast audit catches the lines. |
| K5 | `rgba(NaN,NaN,85,…)` threw in `addColorStop` | The colour helpers didn't parse each other's output | `hex()` parses `rgb()` | Colour lint at runtime: wrap `fillStyle`/`strokeStyle`/`addColorStop` in debug builds and assert the value parses. `fillStyle` fails **silently**. |
| K6 | A removed token (`COL.blue`) was still used by the blueprint scene | A palette change without a usage scan | Replaced it with a literal of the new palette | Grep for removed tokens; ideally freeze the palette so `undefined` throws. |
| K7 | Chip plates showed as black pills on the backdrop | Plates filled with pure black instead of the backdrop tone | Backdrop-tone plates | Dim stats near-black clusters, or full-size review. |
| K8 | Contained rooms had a heavy mint wash, and the failed room looked muddy brown | Large fills used the accent at full chroma, and amber was blended into red | Big areas get a light tint plus an edge; accents stay on lines, glyphs, borders and chips. The failed room uses the attack red | Rule: accents on lines and small marks, tints on areas. |
| K9 | The harness chrome stayed blue: sidebar rail, chapter dot, caption box, progress dot | The harness paints chrome from a **frozen** `PAL` object plus CSS variables | An override style block after the harness's own, and `PAL` patched in the **built copy only** | Shoot deck holds with chrome on after every palette change. |
| K10 | Red reads as dark under protanopia; orange and red can merge for colour-blind viewers | About 8% of men have some red–green colour-vision deficiency | Every red also has a shape (cross, dashed outline, stamp) and a word | **CVD simulation** (Machado 2009 matrices) of hero frames each round. |
| K11 | Matching a reference palette silently changed what each colour means (attack orange became red, and so on; ) | The role mapping moved with the palette | Raised to the user as an explicit decision | When a palette swap changes colour meanings, say so up front. |
| K12 | The contrast pass reported most lines at a hold as dim (the tower: 88 of 140) | Half were glow halos (wide, faint strokes under a bright core), half were depth cues (back halves of rings, a ghosted structure) and the three ingest streams, which carried hold 1's message, at 0.3 alpha | Streams raised to 0.7 alpha with a glow; halos counted apart (`glows` in the report); depth cues kept faint | `check_all.sh` now prints holds where most lines are dim. Decide per line: a line that carries the hold's message is bright; a depth cue may stay faint. |

---

## 7. Tooling and environment

| # | Symptom | Root cause | Fix | Rule |
|---|---|---|---|---|
| E1 | Python `playwright` missing; `import` of the global Node Playwright from `.mjs` failed | Only Node Playwright, installed globally; ESM ignores `NODE_PATH` | All browser tools are `.cjs` run with `NODE_PATH=/opt/node22/lib/node_modules`; browsers live in `/opt/pw-browsers` | Probe the environment once (`node -e "require('playwright')"`, `which ffmpeg`, `python3 -c "import PIL, numpy"`) and write the results down. |
| E2 | `pkill -f pattern` returned exit 144 and killed the rest of the command (twice) | The pattern matched the invoking shell's own command line | `pgrep -fa` first, then kill by PID or with a `[x]yz` bracket pattern | Never `pkill -f` a string that appears in the same command. |
| E3 | `rm` of a glob after `cd` was refused by the safety check | The target can't be resolved before the command runs | Fresh output directories per run (`q/<name>`, `pop2/`) | Render into new, explicitly named directories; delete whole explicit directories, never globs after `cd`. |
| E4 | Background jobs ran in the wrong directory or with empty variables | `cd X && S=$PWD && (a) & (b) &`: only the first list got the `cd` and `S` | Set the variables and `cd` in the parent first, then `( … ) & ( … ) & wait` | Every background job uses absolute paths. |
| E5 | Relative paths broke between calls ("Shell cwd was reset to /home/user/deck-harness" after every command) | The tool environment resets the working directory per call | `S=/abs/scratch; cd "$S" && …` in **every** command | Absolute paths everywhere; tools call `path.resolve()` on their arguments. |
| E6 | `ERR_INVALID_URL` from `'file://' + relpath` | A relative path in a `file://` URL | Absolute path | Tools validate arguments (exists, ends in `.html`) and resolve them. |
| E7 | `waitForFunction` timeouts, misread as slowness, cost four retries and higher timeouts | A missing positional argument: the output directory was opened as the page | Fixed the call; the tool now prints `typeof window.seek`, `__ready`, `readyState` and the collected page errors when the page isn't ready | On any not-ready timeout, print page state and errors **before** raising the timeout. |
| E8 | Output files overwritten or not found | Names built from `toFixed(2)` collide for nearby times, and the padding format (`t033.90`) was guessed | Include all distinguishing parameters in names; glob the actual files | Never rebuild output names in another language; read them back. |
| E9 | Old stills were tiled with new ones | Output directories were reused | `rm -rf <explicit dir>` before rendering, or a new directory | One directory per render run. |
| E10 | A literal `'*.png'` reached Python (`FileNotFoundError`) | An unmatched shell glob is passed through literally | Glob inside Python | Use `shopt -s nullglob`, or glob in the script. |
| E11 | A later step ran on missing input after a failed build | Steps chained with `;` | `&&` or `set -e` | Chain dependent steps with `&&`. |
| E12 | Partial source edits | A substitution helper that writes the file after each replacement | Read once, assert every anchor (count == 1), write once | Edits must be atomic per file. |
| E13 | `Write` refused: "modified since read" | The file was edited by shell or Python after the last `Read` | Re-read, then write | After any shell edit, re-read before using the edit tools. |
| E14 | `Identifier 'flight' has already been declared` | Scene files are concatenated into one script and share the top-level scope | Renamed | Wrap each scene in `const S_X = (() => { … })()` and lint for duplicate top-level names in `cat_film.py`. |
| E15 | `Path2D is not defined` in the deck build | The builder evaluates the film in Node (`new Function(…)`) to read the timeline, and a top-level DOM call breaks that | Lazy `iconPath()` | Film modules have side-effect-free, DOM-free top levels. The Node evaluation runs in every build. |
| E16 | `cannot convert float NaN to integer` in the frame scanner | An empty selection on an all-black frame | Inclusive threshold plus empty guards | Self-test analysis tools on an all-black and an all-white frame. |
| E17 | Python `-I` | No failures came from it. The scanner that read the downloaded recording ran as `python3 -I tools/refscan.py`, per the environment rule for untrusted downloads | Not needed | `-I` drops the script's directory and `PYTHONPATH` from `sys.path`, so keep each tool single-file with no sibling imports (all 15 Python tools already are). Pass untrusted files as arguments, never run code from their directory. |
| E18 | The cloud-drive download went proxy 403, then hit the 10 MB connector cap, then saved a sign-in page as the "video" | Environment network level; connector limit; restricted sharing | The user widened network access and briefly shared the link; the download was verified as a 192 MB .mov video | After a download, check the magic bytes and size. Never route around a policy denial; report the blocked host. |
| E19 | 12 near-identical deck-builder copies (`build_*deck*.py`, one per version) | Versioning by copying the builder | Each copy carried forward the chrome patches | One builder with a version argument and a config. Save each version's audit outputs as a **baseline**: once there was no saved baseline for an earlier version, so it had to be rebuilt from backups to compare. |
| E20 | The text audit's chrome findings changed after renaming deck items | `hud.json` was keyed by the old ids, so every item fell back to estimated chrome rectangles, silently | Re-ran `hudrects.cjs`; `textaudit.cjs` now warns when the HUD file lacks an item id | Regenerate `hud.json` whenever ids change. |
| E21 | The pop diff against a baseline listed every row as changed | The baseline came from an older `popcheck` without the flag column | `check_all.sh` compares kind, scene, time and pixels only | Keep each version's `pop.tsv`; compare values, not formatting. |

---

## 8. Harness integration

| # | Symptom | Root cause | Fix | Rule |
|---|---|---|---|---|
| H1 | The first build was a standalone HTML player plus an MP4; the user: "that's the HTML… check the harness slides" | The request referred to the existing deck harness, but the build started from scratch | Rebuilt inside the harness engine as a new style "D", with the harness's original slides removed by header markers, `__WALLS` emptied, and notes swapped in | When the user names an existing artifact, read its engine contract first and build inside it. |
| H2 | The default seam dipped through grey between items | The harness picks a seam by style pair (`seamKind`) | Added a `'dot'` crossfade seam for D-to-D in `seamPaint`. With matching frames it's invisible | Know the seam table. Matching frames plus a crossfade looks like a cut. |
| H3 | Builds failed or notes went out of step | Contract: one `META` entry per scene, one note per hold mark, and each item's last mark equal to the next item's `t0` | The builder asserts all three | The builder validates the contract and fails loudly. |
| H4 | Elements vanished at the last hold of an item | The incoming scene paints the boundary frame (S2) | The next scene draws the shared elements at u = 0 | Hold-at-seam rule, checked by deck-holds shots. |
| H5 | Chrome in the wrong colours, case and weight | Frozen `PAL`, CSS variables, `toUpperCase()`, mono footer, weight-800 caption | Patched **only the built copy**: an override `<style>` after the harness's own, plus string patches | Never edit the source harness; patch the build output and verify with chrome-on shots. |
| H6 | Fonts not applied on the first frames | The harness redraws only when `D.dirty`, and `__ready` was set before the fonts loaded | Ready gate on `document.fonts.load` for each weight, then `D.dirty = true; window.__ready = true` | Every external asset gates `__ready`. |
| H7 | Builder crash in Node | Film evaluated in Node (E15) | Lazy DOM objects | Same as E15. |
| H8 | The text audit missed collisions with the chrome | The film doesn't know the HUD layout | Used the harness's `hudRects(si)` API, and masked chrome in seam diffs | Use the harness's own test handles: `deck.seek(si, t)`, `items()`, `marks(si)`, `seamFrame(a, b, u)`, `hudRects(si)`, `?nowarm`, `window.__ready`. |
| H9 | One scene was about 30 s with three holds, long for a single deck item | One continuous shot | `splitScene` cuts a continuous shot into deck items at its holds without changing a frame (seam 0) | Split long shots at holds, never by re-timing. |
| H10 | Notes risked leaking internal remarks | Speaker notes travel inside the HTML file | Internal "confirm with…" items stayed out of notes; illustrative numbers are flagged in the notes | Notes are customer-facing text. |
| H11 | Removing the original slides risked breaking shared code | Unknown dependencies | Checked that nothing outside the removed slides referenced their definitions (names were block-local) before removing | Grep for cross-references before stripping harness content. |
| H12 | The rail's id column showed `pipeEngin`, cut (a deck item id of 11 characters) | The collapsed rail prints the current item's id in a narrow monospace column | Ids of at most 8 characters (`engines`); `build_deck.py` stops on longer or duplicate ids | The build checks it; deck shots show the rail. |
| H13 | A new scene needed engine helpers an older film's engine copy lacked, and the film's copy had diverged | Each film carries its own engine copy | `scripts/embed_scene.py`: the scene and the skill's engine in their own scope, sharing the host's canvas and layer alpha; the host's `prev` fades at the embedded alpha | Don't merge engines or shim names one by one; embed, then gate the host film against its previous `pop.tsv`. |

---

## 9. Process and communication with the user

### 9a. Every user push-back after line 1747 and what changed

| What the user said (paraphrased) | What concretely changed |
|---|---|
| The three existing animation styles (paper, pipeline, console) don't suit executives; ideas only, build nothing | A critique and 8 concepts in text only. |
| "I like it but we need dark theme with black background" | All 9 image-model prompts rewritten on black, with "no glow" added. |
| "No, no, that's the HTML… check the harness slides… check the HTML first" | The standalone player and MP4 were dropped; rebuilt inside the deck harness (H1). |
| "It's like slides. I don't want slides": wants zoom in and out, entries and exits from all sides, a premium designer's thinking for a CISO audience; think first | v2 treatment: one world, one camera, where the camera move **is** the argument (whips for fragmentation, one calm pull-back for unity), direction has meaning, text rises from a slot and never bounces, depth layers. Key frames for approval before animating. |
| "Recommendation for both" (length and ending) | Built the 2-minute cut with the short resolution act. |
| "Still not impressive… it's one speed… keep a copy… completely different design… dark" | v2 frozen as a copy; v3 "Signal" designed **tempo first**, with tempo measured (S16, S17). |
| "Don't ask me about design inputs. Use your freedom of imagination." | From then on every design decision was made without asking. |
| A new direction: list every problem angle first, then a different, best-fit animation per angle, no repeated concept, a director's view (zoom, speed, entry and exit), forget earlier builds but keep the harness controls, notes, ring and v2 text motion | 15 angles in 4 chapters plus results; one device, camera move and tempo per scene; typed hand-overs table. |
| "Check online from expertise… rules for such audience and content" | A research table (multimedia learning, animation-comprehension studies, staged transitions, object-tracking limits, reading time, timing contrast, motion systems, editing rules, camera motivation, screen direction, peak-end, glance test, CVD) and 10 changes to the treatment: words halved, a hold for every fact, one mover at a time, colour plus a second cue, a wind-up before every snap, exits faster than entrances, one peak, the ending calls back to the opening. |
| "A little bit dim… more colours… icons… the human analyst is too basic… text overlapping… more glossy… I don't need videos, HTML only" | Design layer: icons for every tool, glass, avatars and a drawn analyst figure; text audit built; video work stopped. |
| "We went too far in the colours… I hate purple… not the neon blue… research a premium dark palette" | Restrained palette (near-black, off-white, red, orange, amber, green), each colour with one meaning; chrome retinted. |
| Match the reference product recording's palette and take ideas from it; don't burn tokens on frames; don't touch the solution part | A frugal scan: 4 contact sheets of 64 moments plus 2 close-ups (8 images in total), with colours measured numerically from all frames. |
| "Still very dim… why isn't the product recording dim?" | Dimness quantified (K1) and explained: chroma and coverage, not brightness. |
| "You give me instructions based on outdated information. Check online." | Current environment docs fetched; the earlier instructions were corrected (where the setting lives, and that no new session is needed). |
| Only polish, no new ideas from the recording; ring dots hug the line ("like noise"); no grey text; round the console corners; icons in a distinct colour; the opening is weak (one dot, unused space); lines too dim; firewall box padding; act as a detail-oriented reviewer; 3D is "garbage"; better font; no all caps; replace the prism concept | v4.3: a new orbit opening and a "streams from a core" scene taken from the recording; ring particles in two bands off the line; contrast audit; rounded projected panels; tinted icon tiles; brighter lines; padding fix; cylinders rebuilt (R1); embedded display face; sentence case everywhere (T4, T5). |
| "Give me the UI-generator prompt now" | The side request was delivered immediately, mid-task. |
| Inactive hub icons white; a colour per console header bar and sparkline; redesign the boxy containment plan (keep the escape line); align labels with tilted devices; no bold captions; brighter ripple paths; a colour per support-case header, and SOC vs support messages clearly told apart; the ceiling "sheet" is "very stupid", so redesign it | v4.4: a radial attack map with 3D fences replacing the rooms; a maturity gauge with a hard bar replacing the sheet; per-hue headers and sparklines; labels on planes (R8); regular-weight captions. |
| Add the customer's own architecture slide, animated, near the start | v4.5: an animated estate map whose tools then fly into the opening orbit (pixel-exact seam). |
| Check that the customer's challenges slide is covered; add or adjust only where needed | A coverage table; one new scene for the uncovered column; small changes to five loosely covered points. |
| Add the AI-threat slide's content; the animation can be completely different | v4.7: a "Why now" staircase. |
| "Not impressive… you did not apply the research… it looks like a slide. I could have done this with [a slide tool]." | v4.8: rebuilt as one continuous 3D camera shot with motivated moves, wind-ups, fast against slow, one protagonist, labels on objects, and easing to rest at holds. |
| A standard section switch, reusable later, plus a review of the platform slide and the best design for the first solution scene | v4.9: a "gallery" switch (calm pull-back, fast turn, arrive, enter); slide review with 7 changes; a single-camera modern-SOC scene. |
| Fix the three rough points, then write a detailed skill from everything learned | v4.10: lit analyst figure (rim, fill, turn, lean, breath); lower-ranked incidents fully fade; long scene split at its hold (H9). |

### 9b. Process failures as patterns

| # | Symptom | Root cause | Fix | How to detect it earlier |
|---|---|---|---|---|
| C1 | Three "it looks like slides / not impressive" rejections (v1, v2, then v4.7) | Content-first layouts: build in place, hold, replace. The camera barely moved, the text entrances were uniform, there was no shared world, and in v4.7 the research rules were simply not applied | A world-and-camera treatment per scene; every move motivated; tempo contrast; hand-overs between scenes | Before building, write the **shot list**: camera move and reason, entry and exit direction, tempo and wind-up per beat. Test: "could this be built in a slide tool?" If yes, redesign. |
| C2 | Built in the wrong container (H1) | Assumed a new player | Rebuilt | Confirm the target engine and format in one line before starting. |
| C3 | Asked the user design questions after they wanted autonomy | Defaulting to "say go" and "which option?" | Decided, then explained | Once told to decide, ask only about facts (numbers, names, scope), never taste. |
| C4 | Overcorrected on colour (dim, then too colourful, then restrained, then reference-matched) | Changed by feel, not measurement | Dim stats and the reference palette | Measure first, change one variable, and show before and after. |
| C5 | "We just polished… I don't see new animation ideas" | The reference recording was used for the palette only | Two new devices taken from it | When given a reference, list the devices it uses and say which ones are being adopted. |
| C6 | Time and tokens spent on MP4s nobody asked for (renders of about 50 min, 2-pass encodes, segment splices) | Assumed a video export was useful | Stopped at "HTML only" | Don't produce heavy unrequested deliverables; offer them in one line. |
| C7 | The user found many details first: borders, padding, tilted-label alignment, bold captions, grey icons, a "stupid" sheet | No reviewer pass before delivery | Contrast audit, text audit, and a full-size review of every hold | Run a **reviewer checklist** before every delivery (section 10). |
| C8 | Network instructions were outdated or wrong | Answered from memory about a fast-changing product setting | Fetched the current docs | Check current docs before giving product or settings steps. |
| C9 | The user had to chase a small side request ("give me the UI-generator prompt now") | The side request was queued behind long work | Delivered immediately | Answer small side requests first. |
| C10 | Content constraints risked being broken | Customer naming, vendor criticism, "autonomous" wording, unverified numbers | Work kept out of the repo; "AI-assisted" only; illustrative numbers flagged in notes; no vendor blamed; categories instead of vendor names | A pre-delivery lint for banned words and customer names across notes, on-screen strings and file names. |
| C11 | Token burn on the 190 MB reference | A risk, avoided | Numeric scans (lightness, chroma, motion curve) over every frame; only 8 images viewed | Measure numerically; look only at contact sheets and targeted crops. |
| C12 | A product scene's on-screen query used a form the query language's documentation doesn't show | Written from memory | Replaced with the documented shape, on a field the record shows | On-screen technical strings copy documented syntax (`content-research.md`). A library default is not documented syntax: `LIB.tower`'s query and record field names are an illustrative placeholder. In a film that presents a product, pass that product's documented forms through `opts.query` and `opts.record`; otherwise keep them and say in the notes that they are illustrative. |
| C13 | A capability list was only named while the camera moved (the crown's services during the crane) | The scene's last hold showed icons without names | A callout at the last hold | A fact → hold map in the treatment, walked again on the deck shots. |
| C14 | A speaker note ended with an internal to-do ("confirm the list with the account team") | Licence caveats written as reminders to self | Phrased for the audience: "depends on the licence tier and add-ons" | Notes are audience-facing (H10); read them as the customer would. |

---

## 10. The automated gate that grew out of these failures

None of these checks existed at the start, and each was added after a failure the user or a still exposed. Running all
of them on every build from day one would have caught most of the rows above.

| Check | What it does | Catches | Added after |
|---|---|---|---|
| `deckshots` | Shoots every deck hold with chrome on and collects page and console errors | H4, H5, K9, T5, broken builds | v1 |
| `seamcheck` / `popcheck` (seams) | Pixel diff of `t0 − 0.0005` against `t0` at every item boundary, chrome masked; must be 0 | S1, S2, S7, S8, R18 | v4 |
| `popcheck` (holds) | Diff of `m − 1/15 s` against `m` at every hold, thresholded and clustered, with `pairshot` crops for review | S3–S6, S11 | v4 |
| `textaudit` | `fillText` hook: overlap, edge cut, HUD-rect collision, small text; only hold issues block | T1–T3, T7, T10, T12 | v4.1 |
| `contrast` | `fillText` and `stroke` hook, blended over the floor: text under L\* 72 and lines under L\* 38 | K3, K4, T6 | v4.3 |
| `dimstats` | Near-black %, lit %, colour %, solid-fill share per hold, held against a reference | K1 | v4.1 |
| `cvd` | Deuteranopia and protanopia simulation of hero frames | K10 | v4 |
| `tempo` | Motion energy per second from frame differences, per act | S16, S17 | v3 |
| `perf` | ms/frame. Should be **per scene**, not per absolute time (P3) | P1–P3 | v3 |
| Node eval in the builder | Evaluates the film in Node to read `TIMELINE` | E14, E15 (if top levels are DOM-free) | v4 |
| Missing: 4-view 3D sheet | Every 3D primitive rendered from 4 camera positions | R1–R3 | never added |
| Missing: plane-label probe | Projected size and obliqueness per plane label | R4, R5 | partly (`planeLabel` guard) |
| Missing: camera continuity probe | Camera parameters at ±1 ms around every piecewise branch | S9 | never added |
| Missing: colour lint | Assert that every colour string parses, and ban hues by range | K2, K5, K6 | never added |

---

## 11. The 15 most important rules

1. **Build inside the target engine from the first frame.** When the user names an existing artifact (a harness, a
   deck), read its contract first: slide schema, seam table, test handles, chrome. Confirm the deliverable format in one
   line. Never produce heavy unrequested deliverables such as video renders. *(H1, C2, C6)*
2. **Every frame is a pure function of time, and a cut belongs to the incoming scene.** Each item's last hold equals
   the next item's `t0`, and the next scene paints that frame. Draw shared elements across a cut with the **same
   function, parameters and clock** on both sides; whatever must be visible at a hold must also exist at the next scene's
   u = 0. *(S1, S2, S7, S8, S10, H4)*
3. **Holds are sacred.** Every entrance, type-on, camera drift and idle loop settles at least 0.3 s before its hold:
   ease drifts to rest and run ambient motion on a `restClock` that stops at holds. Prove it with the thresholded hold
   diff, not by eye. *(S3–S6, S11)*
4. **Run the whole automated gate on every build and keep each version's results as a baseline.** That means errors,
   seams (chrome masked, must be 0), holds, text, contrast, dim stats, CVD, tempo, and per-scene perf. No delivery
   without it. *(section 10, E19)*
5. **Never hard-code which faces of a 3D solid are visible.** Derive visibility from the camera, or draw the silhouette
   as the convex hull of the projected rims. Keep verticals upright with a level camera plus a lens shift, not a pitch.
   Check every new primitive from four camera positions. *(R1–R3)*
6. **Labels on 3D objects lie in the object's plane, and are guarded.** Use `planeXf` composed with `c.transform`, never
   `setTransform`, and never a unit fudge factor. Fade a label out when its projected size leaves 9–70 px, when it
   turns edge-on (`sn < 0.3`), or when any corner projects behind the lens. Geometry also fades out before it reaches
   the lens. *(R4–R9)*
7. **Design the tempo before the pixels.** Fast against slow inside every scene; facts land in holds and fast moves
   carry feeling; one mover at a time; a wind-up before every snap; exits faster than entrances. Measure motion energy
   per act and check each act does what its label says ("crescendo" must rise). *(S16, S17, C1)*
8. **Every camera move has a reason, and the test is "could a slide tool do this?"** A pull-back reveals context, a
   push-in says "look closer", a chase follows the action. Write a shot list (move, reason, entry and exit direction,
   tempo) per beat before coding. If the answer is yes, redesign before building. *(C1, and the three "like slides" rejections)*
9. **Dimness is chroma and coverage, so measure it.** Keep a tinted floor that never reaches pure black, cool neutrals,
   solid tinted tiles and real accent coverage. No grey text on dark: text L\* at least 72, lines L\* at least 38, dark
   text only on light paper. Tell same-kind items apart by hue and icon, not lightness. *(K1, K3, K4)*
10. **Palette changes are token changes, and colours must validate.** One frozen token source; grep for removed
    tokens; colour helpers parse every format they produce. `fillStyle` ignores bad colours **silently**, so assert in
    debug builds. Agree banned hues once and lint for them. When a palette swap changes colour meanings, say so.
    *(K2, K5, K6, K11)*
11. **Keep 16 ms per frame per scene.** No per-frame `ctx.filter` blur or `shadowBlur` over large areas, and no
    per-polygon gradients in hot paths. Cache static layers in off-screen canvases and cross-fade them. Profile by scene
    id so inserted scenes don't hide regressions. *(P1–P3)*
12. **Typography is part of the gate.** Sentence case everywhere, chrome included (`toUpperCase` lives in harnesses).
    Regular-weight captions. Embedded fonts gate `__ready`, and width caches clear when the fonts load. Auto-fit titles
    after any font change. Use a code font only for per-character grids. Labels have a minimum on-screen size.
    *(T2–T5, T7, T11, T13)*
13. **Tooling hygiene.** Use absolute paths in every command and inside tools, because the shell's working directory
    resets between calls.
    - Validate positional arguments, and print page state and errors when the page isn't ready, before raising any
      timeout.
    - Name outputs uniquely, glob the real files back, and use one fresh directory per run.
    - Never `pkill -f` a pattern from your own command line.
    - Set variables and `cd` in the parent shell before starting background jobs.
    - Chain dependent steps with `&&`; read once, assert every anchor, write once.
    - Use CommonJS with `NODE_PATH` for global Playwright, and keep film modules free of DOM calls at the top level.
    - Re-read a file after any shell edit. *(section 7)*
14. **Be the reviewer before the user is.** Look at every hold at full size, inside the chrome, against a checklist:
    - alignment with tilted objects, and padding inside boxes;
    - borders and line brightness, and differentiation within the palette;
    - edge clearance, nothing half-typed or half-faded, nothing appearing early;
    - "does this hero object read at a glance?"
    Report what is still rough, plainly. *(C7, R8, K4)*
15. **Communicate like a studio, not a ticket queue.**
    - Once told "use your imagination", make the taste calls yourself and ask only about facts.
    - Answer small side requests at once.
    - Check product and settings instructions against current docs.
    - Respect the token budget: numeric scans and contact sheets, not frame dumps.
    - Keep content rules on every surface (notes, on-screen text, file names): no customer names in anything shared,
      no vendor criticism, "AI-assisted" never "autonomous", and illustrative numbers flagged in the notes.
    *(C3, C8–C11)*

---

## 12. The platform, hive and agentic-security rounds (2026-10)

The second engagement added these parts to a finished two-part deck:
- a welcome;
- a modular-platform part, "the hive" of 53 use-case cells on one data lake;
- a "Securing AI" part, built twice and then rebuilt as an isometric software factory ported from another deck.

The rows below are numbered V1–V30.

### 12a. Concept, content and the user

| # | Symptom | Root cause | Fix | Rule |
|---|---|---|---|---|
| V1 | A whole part (a laptop fleet and a cloud-deck world) was rejected: "I don't like the concept, I don't like the animation" | The concept was invented, not built from the user's own framing; the user's mental model was a layered architecture | Rebuilt from the user's two reference diagrams: a layered problem statement (cognitive, integration, runtime), then products per layer | When the user owns a framing (diagrams, layers, a taxonomy), the film's structure follows it. A rejected concept gets a new concept, never polish. |
| V2 | The user wanted to compare two styles ("I actually need to see both") | — | Two builders in parallel, each limited to its own source, patch script, output folder and HTML; the director reviews both | Build variants side by side in separate lanes; never two workers in one folder. |
| V3 | A product-positioning part needed product names, against the deck's market-terms-only rule | The default rule is for capability scenes | Product name at about 24 px with its market term under it, at most 3 plates per hold, no logos | Market terms are the default. Product names appear only where the user asks for positioning, and always with the market term. |
| V4 | An acquisition the user half-remembered | — | Checked online with sources, mapped to where it is relevant (the response side, with the orchestration product), price kept out | Check every remembered fact online, place it where it adds meaning, and keep deal terms out of decks. |
| V5 | A faithful copy of a reference's opening (a cream paper floor plan in black ink with dashed boxes) was called "very weak, nothing to do with the rest of the style" | Replicated too literally: the reference had one off-style element | Replaced by "the world boots up": the same 3D world from straight above, lane traces of light, a crane down while the floors extrude, equipment dropping in, the protagonist materialising | One visual world: re-skin any off-style element of a reference (paper, light grounds, ink diagrams) in the film's own materials. |
| V6 | The user hated one colour (the teal-green platform light) in the new part | A palette carried over from the problem part's meaning | Banned in that part; cyan-blue `#46C8F0` became the platform light; verified by a hue-band pixel check over time | Ask once which colour the user hates, then ban it by measurement, including the host chrome's own effects (see V22). |
| V7 | "Software factory, not a physical or hardware factory" | Reference factories use turnstiles, cabinets and furniture | Gates as slim frames of light with a beam; stations as UI-like panes (registry cards, scanner, terminal, SOC console); a floor with a dim code texture | Make each metaphor's material match the subject: software reads as light, panes and traces. |

### 12b. Composition in pipeline and factory scenes

| # | Symptom | Root cause | Fix | Rule |
|---|---|---|---|---|
| V8 | Two bots in one frame (the floor above showed the protagonist's twin) | Every floor drew its own props at full strength | Only the protagonist is visible, plus a planted antagonist only at its own hold | One protagonist per frame, checked at every hold. |
| V9 | 4–6 lit red and amber rings per hold; the eye couldn't find the verdict | Every station's outcome bays drawn lit | Ghost all other stations' bays at about 22%; at most 2 lit bays per hold, each with a plate | Light only what the hold is about; ghost the rest of the world to context brightness. |
| V10 | Leader lines ran through the protagonist's body, but the crossing check reported 0 | The checker's obstacle set left out the bot | Obstacles: the bot hull, equipment hulls (gate legs included), props, current bays, other plates, other leaders, the headline box | A check is only as good as its obstacle list. Put the protagonist in every collision set. |
| V11 | The headline sat over equipment in 11 of 16 holds | Cameras chosen for the subject only | Search the camera per hold within the protagonist-size and yaw bands, keeping the headline's quadrant clear. Lane direction matters: a west-to-east lane always puts the previous gate up-left, behind the headline | Frame for the text too; prefer the camera over a scrim. |
| V12 | Overviews felt distant: the building filled about 45% of the frame | The default isometric angle | Push in to 60–70% of the width; flatten the angle a little (26°/26° against the reference's 40°/36°) | An overview fills the frame; the protagonist is at least 140 px at close holds. |
| V13 | Plate text on slanted 3D faces broke the no-slant rule | Labels painted on iso faces | Plates (a dark fill and a coloured left border) with a leader to a ring dot; layout searched per hold and baked into the scene, with at least 31 px clearance to every object | No text on slanted faces; leaders and plates, with baked layouts. |
| V14 | Crossfades and a teleport between items felt cheap | Easy transitions | Real ones: a layer slab unfolds into the floor; the protagonist walks one continuous path across items; a lift to the overview, then a fold back into the stack (a callback) | Every hand-over is a motivated move; fades only at part breaks. |
| V15 | Floors (later the hive's ribbons) too green or too uniform | One hue family | Graded hues per family, icons on everything, a graded palette in a command-center dashboard style | Multi-hue graded palettes, not all one colour. |

### 12c. Engineering

| # | Symptom | Root cause | Fix | Rule |
|---|---|---|---|---|
| V16 | Porting a whole renderer from another deck (an orthographic isometric kit with a depth-sorted solids flush, gate builders and a bot) | The kit runs on its own engine | Copy its sources verbatim into `kit/orig/`; an `adapt.py` slices and patches them with replacements that each assert their match count; a small `shim.js` for the few foreign engine names; one closure `KIT` that draws on the film's `c` with no `setTransform`; embed with `embed_scene.py` | Port renderers faithfully and reproducibly. Never edit the source project; make the adaptation a rerunnable script. |
| V17 | Platform rims differed by 1 px between items (found by the seam check) | A leaked `lineJoin` from an earlier draw | Every frame starts from a fixed context state | Reset the canvas state at the start of every frame. |
| V18 | A 313k px pop of up to 38 levels at the start of a still window | A reused offscreen canvas kept `globalAlpha` < 1 from the last plate, so the next frame's navy fill was translucent and the backdrop showed through | `composeOn` resets alpha, composite, shadow, filter, line and text state before every compose | Offscreen canvases carry state between frames too: reset everything, every time. |
| V19 | Draw time 29 ms against a 25 ms limit in an isometric scene (the solids flush took 8–17 ms) | Every solid sorted and filled every frame | During each still window (3.0 s before the hold, 0.3 s after) compose the whole frame once on a CPU canvas and copy it 1:1. Live frames go through the same CPU canvas, so cached and live match to 0 px. Moving frames skip off-screen stations, use a constant bot unit, and a zoom-only level of detail (skip parts under 8 px; fill parts under 26 px without an outline) | Cache stills on the same path that renders live frames. A GPU-canvas copy was slower than drawing live, and copying a main-canvas frame differed by antialiasing. |
| V20 | The cache froze the world at every hold (65% still, against 6–10% for a live scene) | No idle motion in cached frames | Accepted, and reported as rough; the fix would be a cheap idle overlay (light along the lanes) drawn over the cached frame | Say what a performance trick costs the tempo. |
| V21 | The screen-to-full-frame hand-over in a part switch differed by antialiasing at u = 1.6 s | The part-switch screen draws on the main canvas and the world on the CPU canvas; a carried glyph sat on a plane 0.06 in front of the screen | Close the glyph's plane offset to 0 over the last 0.4 s; the rest is sub-visible (one scanline) | Carried elements must reach their target pose before a renderer hand-over. |
| V22 | The host gallery's power-on sweep drew 1,370 px of the banned teal | The host's part-switch effect has its own colours | Force `sweep: 1` for that screen; give the lit screen rim a neutral grey-blue | Banned-colour checks include the host's chrome and effects. |
| V23 | The engine's `decode` scramble drew capital letters | Random glyphs from an uppercase set | A plain fade for the tag | Lint every effect for capitals, not just your own strings. |
| V24 | Every version is a patch over the previous built HTML (no source tree) | The base deck exists only as a built file | One patch script per version, earlier versions never overwritten, and an md5 of every protected HTML recorded before a run and verified after | Make protected files checkable: record md5s before builders run. |

### 12d. Checks, measurement and process

| # | Symptom | Root cause | Fix | Rule |
|---|---|---|---|---|
| V25 | Draw time swung between 21.8 and 37 ms for the same build | Machine load (the builder's own Chrome and Playwright, a media-analysis daemon, a remote-desktop session using a full core) | Measure against a reference scene in the same run, and report the ratio and the load average (1.02–1.06 here) | Draw time is a ratio to a known scene, never an absolute number on a busy machine. Don't blame other sessions without `ps`. |
| V26 | A non-zero line in a check's JSON (a still-window pop) sat unnoticed for a round | The director read the summaries, not every number | Grep every check output for non-zero values before delivery | Read every non-zero in the check outputs before declaring done. |
| V27 | A builder's Write tool refused `report.md` twice | Tool permissions inside the builder | The director wrote the report from the builder's final message | Have builders put the full report in their final message as well. |
| V28 | Two workers on one output folder (a forked session resumed a copy of the builder) | Two sessions resuming the same agent | Split into lanes, then one builder owned both; the other was retired | One owner per output folder; check before resuming in parallel. |
| V29 | Stage discipline worked | — | Stage 1: key frames, checks, then STOP. The director reviews full-size frames and sends numbered fixes. Stage 2: motion and the full gate. Builders never send files to the user | Key frames, then the director's review, then motion. The user sees only reviewed work. |
| V30 | Reference decks bundled with the skill came from customer work | Built decks carry names in titles, notes, build ids and logo data | Anonymise reference decks: no customer name or logo anywhere (titles, notes, build ids, comments, base64 logo data); report other identifiers | The skill and its reference decks carry no customer names. |
