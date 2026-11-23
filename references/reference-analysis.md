# Analysing a reference recording without burning tokens

When the user shares a reference (a product's dashboards, a competitor-free brand film, a recording of an earlier deck),
the goal is the full concept, the palette and the reusable ideas, while viewing as few images as possible. A 3-minute,
190 MB screen recording was analysed by viewing 8 images in total.

## Getting the file

- Large files can't be uploaded into the chat. The user puts them in cloud storage and shares a link.
- In a Claude Code cloud session, outbound hosts are governed by the **environment's network access** setting, not by
  the chat app's capabilities page. The default level allows package registries, GitHub and cloud SDKs only. To fetch
  from Google Drive the user sets the environment to Custom and adds `drive.google.com` and
  `drive.usercontent.google.com` (or Full). Read the environment documentation tool for the current steps before
  explaining them; never answer this from memory.
- The Drive file must be shared as "Anyone with the link"; a restricted file returns a sign-in page, not the video.
  Ask the user to restrict it again afterwards.
- A Drive connector may only download files under a size cap (10 MB at the time); it can read metadata.
- A proxy 403 is a policy decision: report the blocked host; never route around it.
- Download once to a working folder outside git and keep it; containers are reclaimed, so say so.

## The pipeline (scripts in `scripts/`)

1. **Scan** (`refscan.py VIDEO OUTDIR [fps=2] [cut=0.10]`): decodes frames at a low rate and small size through ffmpeg,
   measures motion per frame (mean absolute difference) and detects cuts, records shots with in/peak/out times, measures
   the neutrals (median colour per lightness band) and the accents (k-means on saturated pixels), and writes:
   `palette.png` (swatches with hex and share), contact sheets of 16 timestamped frames (`sheet_NN.png`), full-resolution
   stills of each shot (not viewed unless needed) and `report.json`.
2. **Sample by motion** (`refsample.py VIDEO report.json OUTDIR [tile] [cols]`): contact sheets whose frames are spaced
   by motion, so fast passages get more frames than holds.
3. **Crop details** (`refcrop.py VIDEO OUT.png t:x0,y0,x1,y1[:label] ...`): full-resolution crops of chosen moments (the
   circle chart, the icons, a card) tiled into one image.
4. **Palette in Lab** (`palfine.py`): surfaces, text and accent hue sectors measured in CIE Lab, to set exact hex values.
5. **Dimness** (`dimstats.py VIDEO|IMAGES [--fps 1] [--json out.json]`): meanL, black %, lit %, bright %, colour %,
   chroma, fill %; run it on the reference and on your deck's hold screenshots and compare medians.

View in this order and stop as soon as the concept is clear: `palette.png` → one or two contact sheets → crops of the
two or three devices worth borrowing. Everything else stays numeric.

## What to extract

- **Palette by role**: the floor, surfaces, rims, text levels, and each accent with what it means in the product.
- **Why it looks the way it does**: lit surfaces, glows, haze, fill share; compare numerically with your own frames.
- **Devices worth borrowing** (the reviewer wants ideas, not only colours): e.g. tool logos on dotted orbits streaming
  alerts into a counter (became a new opening); streams from a core branching to tinted cards (replaced a rejected prism
  concept); a particle ring with a gap at the line; gauges with a glowing head; tinted corner light on cards.
- **What the reference lacks** that your film already does better (3D, camera, tempo, text motion), so you keep it.

## Reporting back

Say how many images you viewed and that the rest was measured; give the palette with roles; explain any "why" question
with numbers (e.g. "theirs is as dark as ours overall; the difference is that 83 % of our frame is pure black against
30 % of theirs"); list the ideas you will borrow and where they go.
