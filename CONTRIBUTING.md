# Contributing

For anyone changing the code. What the viewer does and how to use it: [README.md](README.md).

## Building

To rebuild after editing anything in `src/`:

```
python3 build.py
```

Commit the rebuilt `index.html` with your change. Every pull request is checked on GitHub, on Linux, Windows and macOS (`.github/workflows/check.yml`): it fails if `index.html` doesn't match `src/` or if one of the three browser checks that need no Half-Life folder fails.

## Project layout

```
cs16-demo-viewer/
├── index.html              The built page, served by GitHub Pages from each push to main
├── build.py                Combines everything into one self-contained page
├── VERSION                 Current version, shown in the viewer
├── LICENSE                 MIT license
├── README.md               What the viewer is, what you need, how to use it
├── CONTRIBUTING.md         This page
├── .github/                The pull request check (workflows/check.yml), issue forms
├── .claude/                Claude Code settings: attribution in commits and PRs
├── .gitattributes          Marks index.html as built, src/vendor/ as code from others
├── .gitignore              Kept out of git: dist/, test pages, test screenshots, logs
├── .nojekyll               GitHub Pages serves the files as they are, no Jekyll
├── src/                    The source, combined by build.py
│   ├── template.html       The page's layout; an /*INLINE name*/ line places each file
│   ├── app.css             The page's styles
│   ├── icon.svg            The browser tab's icon, built into the page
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
│   │   └── ...             and the rest, 17 files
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
│   └── media/              The launch video, its thumbnail and the README's GIFs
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
