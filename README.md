# cinematic-decks-v2

**Describe the story you want to tell, and Claude builds an animated, cinematic deck you present from a browser.**
You get one HTML file with a 3D camera, motion and speaker notes, drawn in one of five colour themes and checked for
quality before it's handed to you. It is vendor-neutral: no company logo, brand or product names are built in.

- **Install:** put this folder at `~/.claude/skills/cinematic-decks-v2`, then start a new Claude Code session.
- **First prompt to try:** *"Use the cinematic-decks-v2 skill to build a 2-minute deck for a CISO: the problem with too
  many security tools, then the platform answer. Emerald theme. Save it in ~/decks/demo."*
- **Result:** a `Deck-*.html` file you open in Chrome and present with the arrow keys.

---

## Install

1. **Get the skill.** Link or copy this folder into your skills folder, or clone it from wherever you host it:
   ```bash
   ln -s /path/to/cinematic-decks-v2 ~/.claude/skills/cinematic-decks-v2     # a local folder
   git clone <your-repo-url> ~/.claude/skills/cinematic-decks-v2             # or your own git remote
   ```
2. **Install the tools it uses to build and check decks** (once per machine):
   ```bash
   # Node 18 or later and Python 3 (macOS: brew install node python)
   python3 -m pip install Pillow numpy
   npm install -g playwright
   npx playwright install chromium
   echo 'export NODE_PATH="$(npm root -g)"' >> ~/.zshrc   # lets the check scripts find Playwright
   ```
   If the Chromium download fails behind a company proxy, tell Claude: *"The Playwright Chromium download fails. Set
   up the deck checks to use my installed Chrome."*
3. **Start a new Claude Code session** (the skill loads at start-up).
4. **Check it's there:** type `/cinematic-decks-v2`. Claude should answer as the deck skill. You can also just ask for
   "animated slides" or a "cinematic deck" and it switches on by itself. If another deck skill with a similar
   description is installed, name this one in your prompt ("Use the cinematic-decks-v2 skill").

## How it works

1. **You describe the deck**: who it's for, what they should take away, and the story beats.
2. **Claude plans it**: it picks scenes from the animation library (39 ready-made scenes), a theme, and writes the
   on-screen words and speaker notes. Ask for a treatment first if you want to approve the plan before it builds.
3. **Claude builds it** into the folder you name: `Deck-<name>.html` plus its sources (`src/`, `meta.json`).
4. **Claude checks it**: smooth hand-offs between scenes, every fact landing in a still hold, no overlapping or
   unreadable text, enough contrast. It tells you what it checked and anything it couldn't fix.
5. **You present it**: open the HTML file in Chrome. The arrow keys (or a clicker) step forward and back, `F` goes
   full screen, `N` shows the speaker notes, `P` opens a presenter window with notes and a timer, and `R` replays
   the current item.
6. **You ask for changes** in plain words ("slower here", "different scene for retention", "use our tool names").

## The ideal prompt

The more of these you give, the less Claude has to guess. Copy this and fill it in:

```text
Use the cinematic-decks-v2 skill.

Audience:        <who is in the room, e.g. CISO and SOC leads of a bank>
Goal:            <the one thing they should believe afterwards>
Story:           <the beats in order, e.g. 1. the problem ... 2. the answer ... 3. the proof ...>
Their tools:     <tools and numbers to show, or "use illustrative ones">
Length:          <e.g. about 2 minutes>
Theme:           <emerald | ember | magma | glacier | triad>
Welcome slide:   <title, presenter name and role, or "none">
Product names:   <"market terms only" or the products to name>
Save to:         <a folder outside the skill, e.g. ~/decks/<customer>/<film>>
Avoid:           <anything to leave out>
Show me:         <"a treatment first" or "just build it">
```

A filled-in example:

```text
Use the cinematic-decks-v2 skill.

Audience:        The CISO and two SOC managers of a regional insurer
Goal:            Their tool sprawl is the reason investigations are slow, and one platform fixes that
Story:           1. One attack crosses five tools and nobody sees the whole path
                 2. Every tool opens its own case, and the trail has expired by the time they look
                 3. Part switch to the answer
                 4. All alerts flow into one data model and become one ranked story
                 5. Close on 11,000 alerts collapsing to the one that matters
Their tools:     Use illustrative ones and flag them in the notes
Length:          About 90 seconds
Theme:           emerald
Welcome slide:   "Seeing the whole attack", presenter Alex Kim, Solutions Engineer
Product names:   Market terms only
Save to:         ~/decks/insurer/seeing-the-attack
Avoid:           Any vendor criticism
Show me:         Just build it
```

## Example prompts

Copy any of these as they are:

- *"Use the cinematic-decks-v2 skill to build a 2-minute problem-then-answer SOC deck for a CISO, emerald theme, saved in
  ~/decks/demo."*
- *"Make a 60-second film on securing AI agents: how an agent gets turned, then a control at every layer. Glacier
  theme."*
- *"Just a welcome slide: title 'Modernising the SOC', presenter Jo Lee, Senior Consultant."*
- *"Here are my slides (attached PDF). Turn them into a cinematic deck. Keep my structure and my numbers."*
- *"Show me the animation library and suggest scenes for a story about data retention and log cost."*
- *"Add a scene about different retention per tool after the second item of ~/decks/demo."*
- *"This deck looks boxy and every scene feels the same. Fix it."*
- *"Review ~/decks/demo/Deck-v1.html as a demanding executive would, then fix what you find."*
- *"Rebuild ~/decks/demo in the ember theme."*
- *"Write the speaker notes as a script I can rehearse from, one paragraph per hold."*

## What it does for you without being asked

- Never puts a customer's name in this repo. Customer work lives in your own folder, outside the skill.
- Uses market terms on screen ("EDR", "SIEM") unless you ask for product names.
- Flags every illustrative number in the speaker notes and keeps your source figures as given.
- Keeps a problem section free of products, and never says "autonomous" (it says "AI-assisted").
- Ships with no logo. The only mark a deck may carry is your own organisation's, on the welcome slide, and only if you
  supply it; never a customer's or a third party's.

## See what it can make

- **`library/gallery.html`**: every scene in the library, playing, in any theme. Open it in Chrome.
- **`example/organic/`, `example/commercial/`, `example/securing-ai/`**: three finished example decks (open the
  `Deck-*.html` file in each), with the sources that made them.
- **`example/reference-decks/`**: two longer finished decks that set the quality bar: a SOC platform story, and an
  incident-response story (about 2 min 17 s) that ships with its full sources and shows an estate map flown by a
  tilting camera, a four-storey building with lifts, and UI screenshots in window cards.

## Keep it up to date and share it

- **Get the latest version:** if you installed it with `git clone`, run `git -C ~/.claude/skills/cinematic-decks-v2 pull`;
  if you linked a local folder, update that folder. Then start a new Claude session.
- **Give someone access** (repo owner): share the repository where you host it. On GitHub: open the repo → Settings →
  Collaborators → Add people, or run `gh api -X PUT repos/OWNER/REPO/collaborators/THEIR_USERNAME -f permission=pull`.
- **Suggest a change:** create a branch, commit, and open a pull request.

---

## What's inside

| Path | Contents |
|---|---|
| `SKILL.md` | The skill's entry point: the rules, the workflow and the pitfalls. Claude reads it automatically |
| `references/` | Director's rules, visual language, engine API, QA toolkit, reviewer checklist, failure log, review history |
| `engine/` | The film engine (3D camera, clocks, text motion, glass, icons, organic forms, looks) and the colour themes |
| `library/` | The animation library: ready-made scenes (`04_m_<id>.js`), their demos, and `gallery.html` |
| `scripts/` | Build and check tools (build a film and a deck, stills, seam, text and contrast checks, performance) |
| `harness/` | The HTML presenter shell that every deck is built into |
| `example/` | Worked examples and the two reference decks (one with its full sources) |

## Building by hand (optional)

Claude runs these for you; they're here if you want to drive the build yourself.

```bash
K=~/.claude/skills/cinematic-decks-v2
python3 -I $K/scripts/new_film.py --out ~/decks/demo --pick welcome,path,islands,act,river --theme emerald
python3 -I $K/scripts/cat_film.py ~/decks/demo/build/film.js $K/engine ~/decks/demo/src --theme emerald
python3 -I $K/scripts/build_deck.py --film ~/decks/demo/build/film.js --meta ~/decks/demo/meta.json --out ~/decks/demo/Deck-v1.html
```

- **Themes:** `emerald` (default), `ember`, `magma`, `glacier`, `triad`. See `references/visual-language.md` §1a.
- **Library:** the scenes, their options and how to pick them are in `references/library.md`.
- **Checks:** `references/qa-toolkit.md`.
