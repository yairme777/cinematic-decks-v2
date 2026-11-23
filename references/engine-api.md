# Engine API (the bundled `engine/`)

Plain Canvas 2D, no libraries. Files are concatenated in name order into one builder function (`scripts/cat_film.py`):
the engine owns `00`–`04`, a project owns `05`–`98` and `99_main.js` (which ends with `return makeFilm([...])`). The host
page (the bare film page or the deck harness) provides `SW = 1600`, `SH = 900`, `R.ctx`, `spring`, `setWorld`, `setHud`.
All drawing goes through the module-level context `c`, assigned in `drawFilm`. Coordinates are frame pixels
(1600 × 900) unless a function says world.

## 00_core.js: palette, maths, type, marks, 3D

**Palette and fonts.** `COL` (see `visual-language.md`), `DISP` (Manrope first: headlines, big numbers), `SANS` (Inter:
labels), `CODE` (true monospace: fixed cells), `MONO` (historical name for the label role; sans, tracking scaled down).

**Maths.**
| Function | Meaning |
|---|---|
| `cl(x, a=0, b=1)` | clamp |
| `lp(a, b, u)` | lerp |
| `pr(T, a, b)` | progress of T through [a, b], clamped 0..1 (the workhorse of every timeline) |
| `eo2, eo3` / `ei2, ei3` / `eio2, eio3` | ease out / in / in-out, quadratic and cubic |
| `xo, xi, xio` | exponential out / in / in-out (text slot reveals use `xo`, exits `xi`) |
| `ieio3(v)` | inverse of `eio3` (find when an eased move reaches a value) |
| `wind(u, k=0.12)` | a wind-up: dips by `k` against the direction in the first quarter, then `eio3` to 1 |
| `hs(i, j)` | deterministic hash 0..1 (all "randomness" must be hashed so frames are reproducible) |
| `sp(t, f, z)` | the harness's closed-form spring, for physical objects only |
| `mix(a, b, u)` | colour mix (hex or `rgb()` in, `rgb()` out) · `rgba(h, a)` · `hex(h)` |
| `fmtN(v)` thousands separators · `hms(s)` clock text |

**Alpha and transforms.** `ga(a)` sets globalAlpha × the layer alpha `GA`; `withAlpha(a, fn)` multiplies `GA` for
everything `fn` draws (fade a whole group); `xf({dx, dy, s, ox, oy, r, a}, fn)` draws in a transformed frame;
`layer(fn, filter, alpha)` draws into an offscreen canvas then composites it with a CSS filter (rack focus, blur).

**Type.** `font(size, weight, fam, ls)`; `mw(s)` cached measure (cache cleared when fonts finish loading);
`tw(str, o)` measure with options; `line(str, x, y, o)` one line (`size, weight, fam, color, align, ls, alpha, dx, dy,
scale`) returns its width; `mono(size, color, ls, weight)` label style preset; **`mtext(str, x, y, o, T)`** the
signature text motion: words rise out of a clipped slot (`t0`, stagger `st`, ~0.7 s per word) and leave upward faster
(`t1`, ~0.38 s); **`title(kick, head, T, t0, t1, o)`** a kicker and one or more headline lines (default top-left at
x 96, y 140, 46 px, weight 500); `num(str, x, y, o)` digits in fixed cells (counting numbers don't jitter);
`typeOn(s, T, t0, cps)`; `decode(s, T, t0, d, seed)` scrambled telemetry that locks left to right.

**Marks.** `rrect`, `plate` (a dark plate), `chip(str, x, y, o)` (label on a plate, returns width),
`glowLine(pts, col, lw, a, glow)` (wide faint + thin bright), `dot(x, y, r, col, a, glow)`, `ringAt(x, y, r, col, a, lw)`,
`attackDot(x, y, r, a, T, period)` (the protagonist: glow + pulse ring), `cross(x, y, s, a)` (a break),
`dashed(pts, col, lw, a, dash)`, `vignette(a)`.

**3D.** `cam3(pos, yaw, pitch, f, cx, cy, roll)` returns `{P, pos, yaw, pitch, f}`; `P([x, y, z])` →
`[sx, sy, depth]` or `null` behind the lens. World axes: x right, **y down**, z forward; yaw turns about y, positive
pitch looks down. `cx, cy` is the principal point (shift `cy` for a lens shift that keeps verticals vertical).
`poly(pts)` path from projected points (false if any is null); `planeXf(O, U, V)` composes an affine that maps a plane's
local unit steps to the screen; `onPlane(cm, origin, ux, vy, scale, fn)` draws `fn` lying on a world plane (unguarded:
prefer `planeLabel`); `hull(P)` convex hull (a cylinder's silhouette is the hull of its two projected rims).

## 01_design.js: the design layer

| Function | Use |
|---|---|
| `ICON_D` / `iconPath(k)` / `icon(name, x, y, size, color, o)` | the icon family (24-unit stroke paths, lazy `Path2D`) |
| `toolKey(label)` | a tool label → icon key (EDR, SIEM, NDR, identity, cloud, email, firewall, VPN, SOAR, …) |
| `iconTile(name, x, y, size, hue, a)` | product-style tile: teal fill lit from the top, white glyph; a role hue tints it |
| `badge(name, x, y, r, hue, a)` | a round tinted badge |
| `glass(x, y, w, h, r, o)` / `glassPoly(q, o)` | slate glass panel (2D / projected quad); `o.tint`, `o.shadow`, `o.stroke` |
| `tchip(str, x, y, o)` / `tchipW(str, o)` | icon + label glass pill (`o.hue`, `o.key`, `o.size`, `o.align`) / its width |
| `avatar(x, y, r, label, hue, o)` | a person's avatar (initials or glyph) |
| `analystFigure(x, y, s, a, o)` | the analyst from behind at a desk, at floor point (x, y), `s` px per world unit; `o.rim`, `o.key`, `o.turn`, `o.lean`, `o.breath` |
| `backdrop(a)` | the navy floor with centre lift and teal haze (drawn by `makeFilm` every frame) |
| `dotRings`, `particleRing`, `gauge`, `sectorGlow`, `ticks` | product chart devices (polar dot grid, loading ring with a gap at the line, gauge with glowing head, lit wedge, tick scale) |
| `VENDOR`, `WARM` | nine distinct vendor identity hues (no purple); grades of the attack red |

## 02_rig.js: cameras, clocks, labels

| Function | Use |
|---|---|
| `orbitCam(k)` | camera from an orbit key `{t, d, p, y, f}` (target, distance, pitch, yaw, focal) |
| `mixK(A, B, e)` / `dK(k, d)` | blend two keys / same key at another distance (a drift) |
| `camPath(seq, u)` | a schedule `[[t, key, ease], ...]`: holds before the first and after the last entry |
| `restClock(u, holds, w)` | idle clock that eases to rest at each hold; drive every idle motion from it |
| `restInv(w, holds, rw)` | the scene time at which the rest clock reads `w` |
| `settle(u, L, w)` | warp the whole world's clock to rest over the last `w` seconds |
| `add3, lp3, bez3, ok3, okNear, fogAt` | vector helpers; `ok3(p)` = projected and not too close (one argument: safe in `every`/`filter`); `okNear(p, near)` with a custom near limit; `fogAt(near, far)` alpha by depth |
| `path3(cm, pts, col, lw, a, glow)` | a projected 3D polyline, broken at the lens |
| `planeLabel(cm, o, ux, vy, s, size, fn)` / `onFloor(...)` | a label on a world plane with the degenerate-projection guard |
| `callout(cm, P, offs, name, facts, t0, u, a, acc)` | a label attached to an object, edge- and caption-aware |
| `CHROME` | where the deck's caption plate and rail sit (callouts fade before them) |
| `motionBlur(u, span, n, frame)` | sub-frame accumulation for whips |

## 03_film.js: the film

`makeFilm(SCENES)` → `{drawFilm(T), harnessCam(), TIMELINE, END, SCENES}`. `TIMELINE` is
`[{id, t0, L, marks}]` in film time; the deck builder reads it. `splitScene(S, cuts, ids)` cuts one continuous shot into
several deck items at its holds.

## 04_gallery.js: the part switch

`ACT`, `ACT_NAMES` (push the part names), `actPhi`, `actC`, `actPt(k, lx, ly, n)`, `hallK(phi, d, p)`,
`actFace(cm, k, fn, clip)`, `actHall(cm, st, T, o)`, `actScreen(...)`, **`makeAct(k, {face, carry, tag})`** (the switch
scene into part k, 0-based), **`enterPart(Sact, u, ENT, world)`** (the next scene's entry; returns the hall camera).
See `section-switch.md`.

## A scene, in full

```js
/* ===== 30_example: "<the device's name>" (<L> s, <n> holds) =====
   Message: <the one sentence this scene proves>.
   <beat>:  <what happens>, <camera move and its reason>
   ... HOLD 1: <what is on screen>
*/
const S_EXAMPLE = (() => {
  const H1 = 6.4, L = 11.2, HOLDS = [H1, L];               // holds are the deck's beats; the last is L
  const flow = u => restClock(u, HOLDS, 0.9);              // idle motion rests at holds
  const K = { a: { t: [0, -1, 6], d: 12, p: 0.4, y: 0.1, f: 1150 }, b: { ... } };
  const CAM = [[0, K.a], [3.6, K.b] /* pull back: context */, [H1, dK(K.b, 11.6), eo2] /* drift to rest */];
  function world(u, cm, a) { /* draw everything from u and cm only: no state between frames */ }
  return {
    id: 'example', L, marks: HOLDS,
    draw(u, prev) {
      if (u < 0.6) withAlpha(1 - eio2(pr(u, 0, 0.6)), prev);   // a fade-through hand-over, only at a chapter break
      const cm = orbitCam(camPath(CAM, Math.min(u, L)));
      world(u, cm, 1);
      title('07 · Kicker', 'Seven words or fewer.', u, 2.4);
    },
    // export what neighbours need to reproduce your frames exactly
    world, pingT: flow(L),
  };
})();
```

## Embedding in another film

A scene written against this engine can run inside a film that carries an older or edited engine copy:
`scripts/embed_scene.py` wraps the scene and `00_core`–`02_rig` in their own scope and shares the host's canvas and
layer alpha (`harness-integration.md`, "Embedding"). The scene file stays the single source; the embedded file is
generated.
