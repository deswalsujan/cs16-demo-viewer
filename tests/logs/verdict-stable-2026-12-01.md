# Tezz on zet read two ways on one build: the cause (1 Dec 2026)

Sujan's ask of 1 Dec 2026 (`DECISIONS.md`; IDEAS.md, **A known gap read differently once in a full ground-truth run**): why Tezz on zet (SK vs eSTRO, Dust2, WCG 2008, the 5-minute file with SK only, `SK_vs_e-STRO_WCG2008-0811081854-de_dust2.dem`, R1 1:35; Sujan: partial, a known gap) read not listed in one full `ground_truth_check.py` run on 0.28.7 and **Wallbang** in others. His rule: a wallbang verdict must be the same on every run. The cause reported before any fix. On `wip/verdict-stable`, stacked on #80; the 0.28.7 build; the Mac, `HALF_LIFE_DIR=~/code/cs16-data/Half-Life`, `DEMO_DIRS=~/code/cs16-data/test-demos`.

## 1. The 46 runs (Sujan's go)

Each run opened the demo as `ground_truth_check.py` does (`harness.py`, `MAP_NEEDED=0`, `regress_summary.js` then `ground_truth_kills.js`), then a probe recorded the kill's whole state. 2 minutes in all.

| Step | Runs | Not listed |
|---|---|---|
| The demo alone, one after another | 10 | 0 |
| Six copies at once | 30 | 5 |
| Beside five other test demos at once | 6 | 2 |

In the 7 runs that read not listed, the kill's state was the same as in the 39 others (its moment 41.099 s, not moved; the same `wb`, 0 pixels in the picture check), except that the picture check was still marked as running (`M.seenPending` 3) when the probe read the page, and the run was about 0.4 s shorter.

## 2. The order of events (30 more runs, six at once, 46 s)

A copy of the page (outside the repo) timed four things from page start: the wallbang pass (`computeWallbangs`), the 3D map built (`build3d`), the picture check's start and end (`checkSeen`), and when `regress_summary.js` found the map ready and stopped waiting; a second reading of the kill came 3 s after the test's. 3 of the 30 read not listed.

| ms from page start | Read **Wallbang** (run s00) | Read not listed (run s02) |
|---|---|---|
| Wallbang pass | 3,673 to 3,741 | 3,694 to 3,761 |
| 3D map built | 4,448 | 4,580 |
| Next | picture check starts, 4,449 | the test finds the map ready, nothing waiting, and stops waiting, 4,581 |
| Then | the test finds the map ready with 3 pictures pending (4,769) and waits | picture check starts, 4,585 |
| Picture check ends | 4,851 | 4,936 |
| The test reads the list | 5,270: **Wallbang** | 4,581: not listed |
| 3 s after the test | **Wallbang** | **Wallbang** |

All 3 runs that read not listed have this order; all 27 others have the picture check starting first. 3 s later every one of the 30 lists the kill as **Wallbang**.

## 3. The cause

- The wallbang pass schedules the picture check with `setTimeout(…, 0)` (`src/ui/wallbangs.js`, the end of `computeWallbangs`), then `loadMap` builds the 3D map in the same step (`src/ui/map.js`), which takes about 0.7 s here.
- `regress_summary.js` polls every 500 ms for the map ready (`view3.map`), then waits while the picture check is running (`M.seenPending`) or a listed wallbang has no pixel count yet.
- When its poll comes due during the wallbang pass, before the picture check is scheduled, the browser runs the poll first once the 3D build ends. It finds the map ready, `M.seenPending` not yet set, and no listed wallbang waiting, so it stops waiting.
- In most demos some listed wallbang has no pixel count yet, and the test waits anyway. In this file Tezz on zet is the only one, and it's a sliver kill: part of zet is seen by the finder's points, so it isn't listed until the picture check counts 0 pixels of him. So the test reads the list before the picture check has run.

The viewer's verdict is the same on every run: **Wallbang**, from 0 pixels, about 0.4 s after the 3D map is built. It's the test that reads an unfinished list.

## 4. What it touches

- `ground_truth_check.py`, `wallbang_diff.py` and `holdout_score.py` read through `regress_summary.js`. Only a demo whose picture-check candidates are all sliver kills can read differently, so far this one.
- 13 other page scripts in `tests/page/` wait on `M.seenPending` too, and so do `demo_search_check.py` and `panel_click_check.py`; not looked at yet.

## 5. The fix proposed

- `regress_summary.js`: also wait while any picture-check candidate, the twins included, has no pixel count yet: `D.kills.concat(M.twins || []).some((k) => seenCand(k) && k.seenPx == null)`, so a sliver kill keeps the test waiting until it's checked.
- The same in the other scripts and checks that read wallbang labels, after looking at each.
- Checked with the same 30 runs at six at once (under a minute, all must read **Wallbang**), then one `ground_truth_check.py` run (about 2 minutes).

## 6. The fix and its two checks (Sujan's go, 1 Dec 2026)

Tests only; the viewer unchanged (still the 0.28.7 build). On `wip/verdict-stable`, brought up to date with main after #80 merged.

- The wait: while any picture-check candidate, the copies judged at a second moment included, has no pixel count yet, `D.kills.concat(M.twins || []).some((k) => seenCand(k) && k.seenPx == null)` (a build without `seenCand` keeps the old condition, a listed wallbang with no pixel count). In `regress_summary.js` and the 12 other page scripts that waited on `M.seenPending`, and in `demo_search_check.py`'s five waits, which read wallbang labels and **Wall damage** rows after them (three waited on `M.seenPending` alone). `panel_click_check.py` left as it is: it reads no labels, and already aims again if a picture check starts late.
- The 30 runs, six at once, on Tezz on zet's file: 30 of 30 **Wallbang**, the picture check finished at every reading, no page errors (30 s).
- `ground_truth_check.py`: PASS, 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, the same 10 known gaps, Tezz on zet **Wallbang** (2 min 8 s, no slower).
- Not run: `demo_search_check.py` itself (about 200 s); its new wait is the same expression as `regress_summary.js`'s, checked above, and it runs with the next release's checks.

