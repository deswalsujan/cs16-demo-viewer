# Draft: the README's new top

Built into `README.md` and `CONTRIBUTING.md` on 26 Dec 2026, with Sujan's later choices (`DECISIONS.md`, the README
entry of that day). Where the two differ, those files count, and this draft stays as it was proposed.

Proposed 21 Dec 2026, for Sujan's brief of the same day (the launch video and README GIFs;
`docs/launch-video-storyboard.md`). Kept out of the pull request until he approves it (Sujan, 21 Dec 2026). The part
between the two lines replaces the README from its title down to "## How to use it"; what happens to the rest is
listed after it.

---

# CS 1.6 Demo Viewer

Watch Counter-Strike 1.6 demos in your browser, without opening the game. HLTV and POV demos play in 2D or in 3D with
the maps, player models and sounds of your own game, with easier controls and more on screen than the game's own demo
player: a kill timeline, round and player stats, the Tab scoreboard, and a wallbang finder. Admins can check a
suspected cheater with **See through walls**.

![Na`Vi vs FX, Dust2, SEC 2011 final, in 3D: round 21's last kill, Zeus on Loord near the A site, then Counter-Terrorists Win!](docs/media/main.gif)

**[Watch the video](https://deswalsujan.github.io/cs16-demo-viewer/docs/media/launch.mp4)** (MP4, about 80 seconds:
opening a demo, the cameras, a wallbang through a container and **See through walls**)

## What you need

- Counter-Strike 1.6 from [Steam](https://store.steampowered.com/app/10/CounterStrike/), on Windows or Mac.
  The viewer uses the maps, textures, player models and sounds in your own Half-Life folder. It doesn't include,
  download or share any of the game's files, and it isn't meant for copies of the game obtained any other way.
- Chrome or Edge.

Nothing is uploaded. The page reads your Half-Life folder inside the browser, and your demos and game files stay on
your computer.

## Open it

**https://deswalsujan.github.io/cs16-demo-viewer/**

## Start in 3 steps

1. Open the link above in Chrome or Edge.
2. Click **Choose folder** and pick your `Half-Life` folder, the one with `cstrike` in it. The start screen shows
   where Steam puts it. Your browser may say "upload": that's its word for letting the page read the folder, and
   nothing leaves your computer.
3. Pick a demo from the list, or type part of its name in the search box, for example "navi dust2".

## How it was built

_Sujan writes this part._

---

## What happens to the rest of today's README

Nothing is taken out; each part stays, moves down or moves into another doc:

- The **IMPORTANT** box and the paragraph after it ("Everything runs locally..."): what they say is now in **What you
  need**. Their last sentence (the fingerprints of the stock models) and the paragraph "This is an unofficial fan
  project..." stay word for word, under a new heading **Your files and Valve's** after **Start in 3 steps**.
- **How to use it** becomes **More on using it**, word for word: the details the 3 steps leave out (the search,
  **Help**, **Full screen** and T, **Choose again**, a deleted demo, **Open .dem**, **Delete saved files**, custom
  maps). Its first three numbered steps repeat the 3 steps, so they could become one line pointing up; Sujan's call.
- **Features**, **Project layout**, **Reporting a bug**, **Building** and **Credits** stay, in that order, with
  **Project layout** as the tree below (Sujan, 22 Dec 2026).
  The wallbang GIF (`docs/media/wallbang.gif`) goes under the **Wallbang finder** line of **Features**, and the
  opening-a-demo GIF (`docs/media/open-a-demo.gif`) under its **Search your demos** line, further down, so the README
  shows the round from above first, then the wallbang, then opening a demo (Sujan, 22 Dec 2026).
- An option for Sujan: **Project layout** and **Building** are for people changing the code, so they could move into
  a new `CONTRIBUTING.md`, with a link from the README.

## Project layout, as a tree

Every file and folder of today's list, plus the repo root's `README.md`, `.github/`, `.claude/`, `.gitattributes`,
`.gitignore` and `.nojekyll`, and the three files added to `src/` since the list was written (`light.js`, `hud.js`,
`shotfx.js`). Every line is under 90 characters. Today's line for `CLAUDE.md` says it also loads `LIMITS.md`; it
hasn't since 26 Nov 2026 (`AGENTS.md`), so the tree leaves that out. The `.claude/` and `CLAUDE.md` lines name Claude Code to say what the files are, and stay
(Sujan, 22 Dec 2026). `start_disabled.png` in the root is a screenshot
committed by mistake (IDEAS.md), so it isn't listed; `dist/` is ignored by git.

```
cs16-demo-viewer/
├── index.html              The built page, served by GitHub Pages from each push to main
├── build.py                Combines everything into one self-contained page
├── VERSION                 Current version, shown in the viewer
├── LICENSE                 MIT license
├── README.md               This page
├── .github/                The pull request check (workflows/check.yml), issue forms
├── .claude/                Claude Code settings: attribution in commits and PRs
├── .gitattributes          Marks index.html as built, src/vendor/ as code from others
├── .gitignore              Kept out of git: dist/, test pages, test screenshots, logs
├── .nojekyll               GitHub Pages serves the files as they are, no Jekyll
├── src/                    The source, combined by build.py
│   ├── template.html       The page's layout; an /*INLINE name*/ line places each file
│   ├── app.css             The page's styles
│   ├── demo.js             GoldSrc demo (.dem) parser. Runs in a Web Worker.
│   ├── bsp.js              Map (.bsp) and texture (.wad) reader, line-of-sight checks
│   ├── view3d.part.js      3D view (three.js)
│   ├── mdl.js              Studio model (.mdl) reader and skeletal animation
│   ├── players3d.js        Players in 3D: gait, aim, deaths, corpses, first-person guns
│   ├── light.js            The game's light on the map and on the models
│   ├── audio.js            Sound: .wav decoding, positional playback, radio lines
│   ├── hud.js              The HUD in the game's look: kill feed, spectator bars, chat
│   ├── shotfx.js           Shots in 3D: gun flash, shells, blood puffs
│   ├── stock.js            Fingerprints of the stock CS 1.6 models, to spot custom ones
│   ├── ui/                 The page's code, a file per part (AGENTS.md: a line for each)
│   │   ├── radar.js        The 2D radar
│   │   ├── timeline.js     The timeline
│   │   ├── sidebar.js      The sidebar
│   │   ├── join.js         The Join card
│   │   ├── wallbangs.js    The wallbang finder
│   │   ├── theatre.js      Theatre mode
│   │   ├── summary.js      The load summary
│   │   └── ...             and the rest, 16 files
│   └── vendor/             Code from others, built into the page
│       └── three.min.js    three.js r128 (MIT): nothing loads from another site
├── docs/                   Design images, a line each in docs/README.md: scope styles,
│   │                       the approved side panel designs (0.13.0), Count them, split
│   │                       maps, demo search, the Zalando Sans screens, crosshair kill
│   │                       markers (0.17.0), the start screen once the folder is chosen
│   │                       (0.18.0), skips in the recording (0.19.0), the skip tags in
│   │                       the Kills list (0.21.0)
│   ├── README.md           One line per file in docs/ and docs/proposed/
│   ├── review-answers.md   Sujan's answers on the claude.ai review pages
│   ├── agent-brief-2026-10-29.md  The agent brief that numbered work items 6.1 to 6.7
│   ├── proposed/           Mockups waiting for approval
│   └── media/              The launch video and the README's GIFs
├── tests/                  Browser checks, Theatre mode checks, demo data probes
│   ├── README.md           How to run the tests, and which run on every release
│   ├── DEMOS.md            Every test demo, its event and which machine has it
│   ├── logs/               Full test logs since 0.26.0; CHANGELOG.md: a summary, a link
│   └── media/              Scripts that render the launch video and the README's GIFs
├── CHANGELOG.md            What changed, newest first
├── LIMITS.md               What the viewer can't do yet, or does only roughly
├── IDEAS.md                Parked ideas, open decisions and the discussion behind them
├── IDEAS-ARCHIVE.md        Done items and open ones in full, from IDEAS.md word for word
├── STATE.md                What is open, one line each
├── DECISIONS.md            Sujan's decisions, newest first, and what each one replaced
├── AGENTS.md               For agents: workflow, checking facts, where test files are
└── CLAUDE.md               Loads AGENTS.md and STATE.md into each Claude Code session
```

Windows and Mac only, no Linux (Sujan, 22 Dec 2026).

One thing to check before this goes in:
- **The video's link** is the GitHub Pages address, so it plays in the browser once the MP4 is on main; until the
  merge it gives a 404. GitHub can also show a player in the README itself if the MP4 is dragged into the README
  while editing it on github.com, which stores it on GitHub's own servers (a `user-attachments` link).
