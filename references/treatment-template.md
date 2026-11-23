# Treatment and scene templates

Write a treatment before building anything. The reviewer approved work faster when the treatment explained *why* each
angle, move and tempo was chosen, and rejected work that skipped this step.

## 1. The angle list (content first)

```
## <Part name>: the angles
Group into chapters that read as a story (e.g. what the analyst lives through → the data underneath → the upkeep →
the commercial side → the results).

| # | Angle | What actually happens | What it hurts |
|---|---|---|---|
| 1 | <short name> | <the concrete mechanism, in the audience's words> | <the metric: MTTD, MTTR, effort, cost, risk> |
...
Additions of your own are marked ★. No solution and no comparison in a problem part.
```
When the user asked for options or a treatment first, agree the list before designing devices. When they handed over
the content and asked for the build, proceed and show the list in the delivery. For product content, give each item's
source and mark licence-dependent items (`content-research.md`).

## 2. The treatment (one block per scene)

```
**<n> · <Angle>: "<device name>"** (~<seconds> s)
- Idea: <the visual metaphor, and why it proves the angle>
- Camera: <moves in order, each with its reason: push = look closer, pull = context, crane, whip, chase, lock-off>
- Tempo: <where it is fast, slow and still; the wind-ups; accelerating or decelerating>
- Hero shot (the hold): <exactly what is on screen at the hold, readable in 3 s>
- Words: "<headline, ≤ 7 words>" (+ labels on objects; second sentences go to the notes)
- Hand-over: <how it comes from the previous scene and becomes the next>
```

Then a **hand-over table** (from → to → transition type), the chapter device (e.g. a ring that spins to the chapter),
the peak, the ending callback, and the running time. Then: "Next step: key frames in the harness for approval."

Then the **fact → hold map**: every fact the scene shows, the hold where it lands and how it reads there. A fact that
only appears in motion (a label during a crane, a card that shrinks before the hold) is lost: give it a hold, a
callout at the next hold, or move it to the notes. Walk this map again on the deck shots before delivering.

```
| Fact | Hold | On screen as |
|---|---|---|
| Three ways in: agent, agentless, collector | 1 | headline + three district callouts |
| Seven engine families and their engines | 3 | one callout per floor, alternating sides |
| The automation services | 4 | one callout on the crown (they lit one by one in motion: not enough) |
```

## 3. Scene source header

Every scene file opens with its treatment as a comment, so the code and the intent stay together:

```js
/* ===== <NN> · <Angle>: "<device name>" (<L> s, <n> holds) =====
   Message:   <the one sentence>.
   <Beat 1>:  <what happens>; <camera move> (<reason>).
   <Beat 2>:  ... wind-up ... HOLD 1: <what is on screen>.
   ...
   Illustrative: <numbers that are not real data>. */
```

## 4. Deck metadata per scene (`meta.json` for `scripts/build_deck.py`)

```json
"<scene id>": {
  "sec": "<chapter/section name shown in the rail>",
  "title": "<deck caption: '07 Different retention per tool'>",
  "beats": [["<beat name>", ["<on-screen strings, for search and the beat list>"]]],
  "note": "<one-line summary of the item>",
  "notes": ["<one presenter paragraph per hold: what to say; flag illustrative numbers here>"]
}
```
The number of beats and notes must equal the scene's number of marks; the builder asserts it.

## 5. The delivery message

```
<What changed, in one sentence>.
## <New thing 1> (how it works, shot by shot, with the holds)
## Content (product scenes: the researched list, each item with its source link; what is new since the source slide)
## <Fixes> (each note the user gave → what changed)
## Reviewer catches (what you found yourself)
## Checks (seams, pops at holds, text, contrast, deck shots: numbers)
## Still rough (honest list)
Files: <deck html>, <storyboard>, <key-frames sheet>. Illustrative numbers are flagged in the notes. Nothing committed
(if customer-named).
```
