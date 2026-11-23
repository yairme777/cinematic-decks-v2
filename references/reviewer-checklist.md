# The reviewer pass

The audience reviewer asked for "the reviewer touch: the UI animation reviewer who looks at the final product and gives
notes: this needs adjusting, this colour should differ from that one, this font should change". Do this pass yourself on
every hold and every new scene before delivering, from the rendered frames (deck hold screenshots and a storyboard of
in-between moments), not from the code. Then fix what you find; report the catches.

## How to look

1. Render every hold in the deck (`deckshots.cjs … holds`) and tile them into one sheet; render a storyboard of 8–18
   moments across each new or changed scene (`quick.sh`). View the sheets, then crop to full resolution anything small
   (labels, people, icons, edges): a 400 px tile hides most defects.
2. Run the automated checks first (text, pops, contrast) so the eye is free for what they can't see.
3. Read each frame three times: at a glance (does it read in 3 s?), as a designer (hierarchy, colour, type, spacing,
   light), as a pedant (every edge, every label, every overlap).

## The checklist

**Story and motion**
- [ ] One sentence per scene; the motion proves it. Nothing on screen is only decoration.
- [ ] Not slide-like: the camera moves with a reason; things come from somewhere; no boxes in rows; not one speed.
- [ ] A fast part, a slow part and a still part; wind-ups before snaps; exits faster than entrances.
- [ ] One protagonist, brightest and moving; crowds are texture.
- [ ] The hold frame is complete and still: titles finished, camera arrived, callouts settled.
- [ ] Every fact on the treatment's fact → hold map is readable at its hold; none is shown only while the camera moves.
- [ ] Hand-overs are invisible (pop check 0 at seams) and the eye is where the next scene starts.
- [ ] Problem and solution don't mix; no vendor criticism; "AI-assisted", never "autonomous".

**Frame**
- [ ] Fills the frame at openings and holds; no large dead areas; the subject is not tiny.
- [ ] Nothing under the caption plate, the chapter strip or the right rail; nothing cut by the frame edge at a hold.
- [ ] Headline top-left, ≤ 7 words, clear of the content; nothing rises into it, and no line crosses it (ghost the
      structure behind it to ≤ 0.3 alpha while it isn't the subject).
- [ ] The rail's id column shows the whole item id (ids ≤ 8 characters).
- [ ] Faint leftovers: things from an earlier beat that linger at low alpha behind the current subject (fade them out
      fully or move them off).

**Colour and light**
- [ ] No grey text on dark (L* ≥ 72); dark text only on light surfaces.
- [ ] Lines, borders, cables, paths bright enough (L* ≥ 38 blended); important paths glow. The lines that carry the
      hold's message (the streams, the beams, the path of the action) are bright; only depth cues stay faint.
- [ ] Each accent means one thing, with a shape cue; no purple, no neon blue, not too many colours.
- [ ] Neighbouring items of different kinds differ in hue (vendors, SOC vs support), not only in label.
- [ ] Inactive icons white, not grey.
- [ ] The frame isn't dim: lit surfaces, glows, haze; compare `dimstats.py` medians with the reference if in doubt.

**Type**
- [ ] No all caps anywhere (screen, chrome, notes). Sentence case.
- [ ] Not bold: 500 for headlines and captions.
- [ ] Labels ≥ 13 px at holds; under 12 px only as texture.
- [ ] Labels aligned with their objects: on the device's plane if it is tilted, attached by a leader if floating.
- [ ] Text fits its box with padding on both sides; borders not touching contents (measure).
- [ ] Code cells in a monospace; prose in the sans.

**Objects**
- [ ] 3D reads as 3D: correct visibility, cylinders as hulls, verticals vertical, shading across the form.
- [ ] People are lit and alive (rim light, a little motion), not flat silhouettes.
- [ ] Icons on every tool, counter and chapter; the same family everywhere.
- [ ] Rounded corners where panels are UI.
- [ ] Particles don't sit on the line they decorate (a gap reads as designed; on the line it reads as noise).

**Notes and numbers**
- [ ] One note paragraph per hold, written for the presenter (what to say, not what is on screen).
- [ ] Every illustrative number is flagged in the notes; source figures keep their citations.
- [ ] Notes read as the audience would read them: no internal to-dos ("confirm with…"); licence caveats phrased for
      the presenter ("depends on the licence and add-ons").
- [ ] Product facts and on-screen technical strings (queries, field names, commands) match current official
      documentation (`content-research.md`).
- [ ] No customer names in anything that reaches the repository.

## What to report

A short list of the catches you fixed ("red text on a red band was unreadable; made it white"), the checks with their
numbers, and the rough points you chose not to fix and why. The reviewer trusts a report that names its own weak spots.
