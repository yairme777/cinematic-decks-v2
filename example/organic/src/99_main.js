/* ---------- example: the organic SOC story (theme emerald) ----------
   A full problem-to-answer film made only from library modules, built to show the organic twins and the looks:
   constellation (path, islands), aurora (spectrum, river), terrain (haze), editorial (number), studio (welcome, act, wip).
   Boxiness never runs above one boxy hold in a row (welcome, act and wip are the only glass scenes).
   The thread: one attack crosses five tools (path), the estate is islands (islands), every tool opens its own case
   (spectrum), the trail has expired (haze); then the same alert count flows into one story (river) and collapses to
   the one that matters (number: 11,482 is river's own count, so the figure carries across the cut). */
return makeFilm([
  LIB.welcome({ headline: 'One attack, seen by no one', subline: 'An example film from the animation library',
                presenter: 'Presenter name', role: 'Role · Team' }),
  LIB.path(),
  LIB.islands(),
  LIB.spectrum(),
  LIB.haze(),
  LIB.act({ parts: ['The problem', 'The answer'], to: 1 }),
  LIB.river({ entry: 'push' }),
  LIB.number({ headline: 'Found first. Answered first.' }),
  LIB.wip({ wipHeadline: 'The story goes on.' }),
]);
