# Changelog

What changed in the viewer, newest first. The version shows in the viewer's **Help** (press ?; the shortcuts panel up to 0.26.31) and on the start screen. Code locations in entries up to 0.25.1 are as they were before the `src/ui/` split of 29 Oct 2026 (pull request #10); the current map is in AGENTS.md, "Where the code is". The index below has one line per version; from 0.26.0 on, each release's full test log is in `tests/logs/<version>.md`.

## Versions

- [0.28.16](#02816-2026-12-30) 2026-12-30: Demo video's new address
- [0.28.15](#02815-2026-12-29) 2026-12-29: Cut-off demos, 2D without WebGL
- [0.28.14](#02814-2026-12-26) 2026-12-26: Demo video, Windows only, icon
- [0.28.13](#02813-2026-12-26) 2026-12-26: Top bar's second line, clock
- [0.28.12](#02812-2026-12-22) 2026-12-22: Kill marks when 3D draws
- [0.28.11](#02811-2026-12-02) 2026-12-02: Tags, doors, time-outs, orange icon
- [0.28.10](#02810-2026-12-02) 2026-12-02: Lists, search, rename, joined header
- [0.28.9](#0289-2026-12-02) 2026-12-02: Wheel, shortcuts, clicks, kill marks
- [0.28.8](#0288-2026-12-01) 2026-12-01: Menus close only, copy icon
- [0.28.7](#0287-2026-12-01) 2026-12-01: Shooter by mark, damage cap
- [0.28.6](#0286-2026-12-01) 2026-12-01: Kills timed by death animation
- [0.28.5](#0285-2026-12-01) 2026-12-01: Pistol hits, crouch, C4, sparks
- [0.28.4](#0284-2026-12-01) 2026-12-01: File name copies on click
- [0.28.3](#0283-2026-11-28) 2026-11-28: Scope, POV gun sounds, scores
- [0.28.2](#0282-2026-11-28) 2026-11-28: Sharp HUD text, spectator count
- [0.28.1](#0281-2026-11-28) 2026-11-28: Chat and radio, strip moved
- [0.28.0](#0280-2026-11-28) 2026-11-28: Game-look kill feed, spectator bars
- [0.27.7](#0277-2026-11-28) 2026-11-28: Glock bursts, radar dots, spectators
- [0.27.6](#0276-2026-11-26) 2026-11-26: The Glock's sound, the legs
- [0.27.5](#0275-2026-11-23) 2026-11-23: Recoil, first half, AWP shots
- [0.27.4](#0274-2026-11-20) 2026-11-20: New demos' fixes, team names, dates
- [0.27.3](#0273-2026-11-20) 2026-11-20: Several demos picked, 0:0 warning
- [0.27.2](#0272-2026-11-20) 2026-11-20: POV radar, C4, sky, light
- [0.27.1](#0271-2026-11-20) 2026-11-20: One person on one slot
- [0.27.0](#0270-2026-11-20) 2026-11-20: The UI review's 14 items
- [0.26.31](#02631-2026-11-12) 2026-11-12: The game's light and contrast
- [0.26.30](#02630-2026-11-11) 2026-11-11: POV signed off, radar, flashbangs
- [0.26.29](#02629-2026-11-11) 2026-11-11: POV demos shaped like POV
- [0.26.28](#02628-2026-11-10) 2026-11-10: POV crashes, teams, names
- [0.26.27](#02627-2026-11-09) 2026-11-09: Gun flash, shells, blood puffs
- [0.26.26](#02626-2026-11-09) 2026-11-09: AWP and Scout, one bullet
- [0.26.25](#02625-2026-11-08) 2026-11-08: Skip into freeze, feed, names
- [0.26.24](#02624-2026-11-08) 2026-11-08: Leg hits on five heights
- [0.26.23](#02623-2026-11-08) 2026-11-08: Dialogs and cards reworked
- [0.26.22](#02622-2026-11-08) 2026-11-08: Teamkills, leg hits, open hits
- [0.26.21](#02621-2026-11-08) 2026-11-08: When a match starts and ends
- [0.26.20](#02620-2026-11-08) 2026-11-08: Arrow keys pick players
- [0.26.19](#02619-2026-11-07) 2026-11-07: Replayed and carried halves joined
- [0.26.18](#02618-2026-11-07) 2026-11-07: One error can't freeze it
- [0.26.17](#02617-2026-11-07) 2026-11-07: Damage numbers no longer freeze
- [0.26.16](#02616-2026-11-03) 2026-11-03: Kill details, damage numbers, Vanilla
- [0.26.15](#02615-2026-11-03) 2026-11-03: Game's 4:3 view, wide screens
- [0.26.14](#02614-2026-11-03) 2026-11-03: 2D map above its controls
- [0.26.13](#02613-2026-11-03) 2026-11-03: Interface size for big screens
- [0.26.12](#02612-2026-11-03) 2026-11-03: Start screen message line cleared
- [0.26.11](#02611-2026-11-02) 2026-11-02: One folder pick, every browser
- [0.26.10](#02610-2026-11-02) 2026-11-02: Steam's default folder in Chrome
- [0.26.9](#0269-2026-11-02) 2026-11-02: Fonts from your own computer
- [0.26.8](#0268-2026-11-02) 2026-11-02: POV crosshair, ammo icons in Chrome
- [0.26.7](#0267-2026-11-02) 2026-11-02: Each wall's own material
- [0.26.6](#0266-2026-11-02) 2026-11-02: Wallbangs seen through fences
- [0.26.5](#0265-2026-11-02) 2026-11-02: Round keys, timers through pauses
- [0.26.4](#0264-2026-11-01) 2026-11-01: Numbers on every wallbang kill
- [0.26.3](#0263-2026-11-01) 2026-11-01: Damage numbers with the kill feed
- [0.26.2](#0262-2026-10-30) 2026-10-30: three.js built into the page
- [0.26.1](#0261-2026-10-30) 2026-10-30: Loose wallbang rounding fix
- [0.26.0](#0260-2026-10-30) 2026-10-30: Sliver kills; railings aren't cover
- [0.25.1](#0251-2026-10-29) 2026-10-29: Source on GitHub link
- [0.25.0](#0250-2026-10-29) 2026-10-29: POV mode setting in main
- [0.24.0](#0240-2026-10-28) 2026-10-28: Wallbang damage, loose from damage
- [0.23.0](#0230-2026-10-25) 2026-10-25: Strict and LOOSE wallbangs
- [0.22.2](#0222-2026-10-24) 2026-10-24: Two kills at one moment
- [0.22.1](#0221-2026-10-23) 2026-10-23: Lamp posts and fence holes
- [0.22.0](#0220-2026-10-23) 2026-10-23: Wallbang and skip fixes
- [0.21.1](#0211-2026-10-15) 2026-10-15: Wallbangs list times line up
- [0.21.0](#0210-2026-10-15) 2026-10-15: C4 countdown, skip tags
- [0.20.0](#0200-2026-10-14) 2026-10-14: Skips found more reliably
- [0.19.1](#0191-2026-10-14) 2026-10-14: Skip note before the skip
- [0.19.0](#0190-2026-10-14) 2026-10-14: Skips in the recording marked
- [0.18.1](#0181-2026-10-14) 2026-10-14: A shorter 3D bar
- [0.18.0](#0180-2026-10-14) 2026-10-14: Panel clicks, slow motion, timers
- [0.17.0](#0170-2026-10-05) 2026-10-05: Round announcements, C4 and kits
- [0.16.0](#0160-2026-10-03) 2026-10-03: Broken demos play, camera fixes
- [0.15.5](#0155-2026-10-02) 2026-10-02: Wallbang damage rule, kill timing
- [0.15.4](#0154-2026-10-02) 2026-10-02: Debug info names demo kind
- [0.15.3](#0153-2026-10-02) 2026-10-02: Zalando Sans font
- [0.15.2](#0152-2026-10-02) 2026-10-02: Search your demos
- [0.15.1](#0151-2026-10-02) 2026-10-02: Round counting fixes
- [0.15.0](#0150-2026-10-02) 2026-10-02: Join a map's parts
- [0.14.3](#0143-2026-10-02) 2026-10-02: Players no longer drawn late
- [0.14.2](#0142-2026-10-02) 2026-10-02: Round counting and player stats
- [0.14.1](#0141-2026-10-02) 2026-10-02: FX vs SK score, names
- [0.14.0](#0140-2026-10-02) 2026-10-02: Smokes and cameras, Tuscan feedback
- [0.13.1](#0131-2026-10-02) 2026-10-02: Plainer wallbang crosshair marker
- [0.13.0](#0130-2026-10-02) 2026-10-02: Wallbang fixes, POV demos open
- [0.12.4](#0124-2026-10-01) 2026-10-01: Start screen: needs CS 1.6
- [0.12.3](#0123-2026-10-01) 2026-10-01: Viewing settings remembered
- [0.12.2](#0122-2026-10-01) 2026-10-01: Reset view in 3D
- [0.12.1](#0121-2026-10-01) 2026-10-01: Folder row after first test
- [0.12.0](#0120-2026-10-01) 2026-10-01: Half-Life folder remembered
- [0.11.1](#0111-2026-10-01) 2026-10-01: Protocol 47 demos note
- [0.11.0](#0110-2026-10-01) 2026-10-01: See through walls, Team colours
- [0.10.1](#0101-2026-10-01) 2026-10-01: Scope like the game's
- [0.10.0](#0100-2026-10-01) 2026-10-01: Sniper scope in Player's eyes
- [0.9.3](#093-2026-10-01) 2026-10-01: Theatre off on start screen
- [0.9.2](#092-2026-10-01) 2026-10-01: Theatre mode bars and score
- [0.9.1](#091-2026-10-01) 2026-10-01: Theatre mode side panel fix
- [0.9.0](#090-2026-10-01) 2026-10-01: Theatre mode and full screen
- [0.8.0](#080-2026-10-01) 2026-10-01: Smoother playback
- [0.7.1](#071-2026-10-01) 2026-10-01: Scores, deaths, Inferno props fixed
- [0.7.0](#070-2026-10-01) 2026-10-01: Doors, right-handed guns, start screen
- [0.6.0](#060-2026-10-01) 2026-10-01: Load summary card
- [0.5.0](#050-2026-09-30) 2026-09-30: Version, debug info, summary
- [0.4.0](#040-2026-09-30) 2026-09-30: Player models, heatmap, full screen
- [0.3.0](#030-2026-09-30) 2026-09-30: First-person weapons
- [0.2.0](#020-2026-09-30) 2026-09-30: Real models and sound
- [0.1.0](#010-before-2026-09-30) before 2026-09-30: First version: radar, 3D, kills

## 0.28.16 (2026-12-30)

The demo video has a plainer file name, and the notes describe the work only (Sujan, 30 Dec 2026; `DECISIONS.md`). On `wip/notes-tidy` from main.

### Changed
- The demo video is `docs/media/demo.mp4` and its thumbnail `docs/media/demo-thumb.jpg`, on the start screen and in the README (`src/ui/video.js`, `src/template.html`). The video itself is the same file. A link saved to its old address no longer works.
- Its storyboard, its thumbnail options and the start screen's two mockups are renamed to match (`docs/README.md`).
- GitHub checks each pull request on Linux and Windows, without macOS, whose jobs were cancelled before they started (`.github/workflows/check.yml`; `tests/logs/0.28.15.md`).

### How it was tested
- The eleven release checks pass on `2821652`, on the Mac with all 97 test demos: 0 mismatches and 10 known gaps, people 103 of 103, HUD 34 of 34, search 179 of 179 on its own; `start_screen_check.py` reads the thumbnail and the video from their new addresses. Full log: `tests/logs/0.28.16.md`.

### Discussed, not changed
- The `noindex` tag is in place until Sujan asks for its removal.

## 0.28.15 (2026-12-29)

Two bugs and the README's requirements (Sujan, 29 Dec 2026; `DECISIONS.md`). On its own branch from `notes/after-0.28.14`, which it carries.

### Fixed
- A demo cut off before any player moved froze the page in 2D: with no positions the map's scale came out below zero, and the grid drawn without an overview never ended. The card "This demo can't be played" now shows and the page goes on (`derive`, `src/ui/match.js`; `draw`, `src/ui/radar.js`).
- In a browser without WebGL the load card offered 3D, and **3D** opened an empty view; a POV demo opened in that empty view with no way to 2D. Now every demo opens in 2D, POV demos too, the load card says "2D only, 3D isn't available in this browser" with the reason under **Details**, and **3D** is dimmed, its click saying why. Nothing else opens 3D either, and a 3D view saved before is kept (`view3.none`, `init3` and `setView`, `src/view3d.part.js`).

### Changed
- Without WebGL the load card leaves out what only 3D uses (missing textures, the models, the anti-wallhack line), and a POV demo's **View settings** its **Crosshair** and flashbang rows.
- The README says what the viewer needs (**What you need**), and that POV demos play in 3D through the player's own eyes.

### How it was tested
- `folder_row_test.py` (31 of 31; new: a 544-byte demo cut off before anyone moved) and `pov_reopen_check.py` (new: a POV demo and two HLTV demos with WebGL off) pass, and both fail on 0.28.14.
- The eleven release checks pass on `ae34047`, on the Mac with all 97 test demos: 0 mismatches and 10 known gaps, people 103 of 103, HUD 34 of 34, search 179 of 179 on its own. Full log: `tests/logs/0.28.15.md`.

### Discussed, not changed
- A cut-off HLTV demo's header says "POV demo" (IDEAS.md, **Seen while building 0.28.15**).
- The `noindex` tag is in place until Sujan asks for its removal.

## 0.28.14 (2026-12-26)

The start screen for visitors (Sujan, 26 Dec 2026; `DECISIONS.md`; mockups `docs/start-screen-desktop-mock.jpg`, `docs/start-screen-phone-mock.jpg` and `docs/tab-icon-mock.png`). On its own branch from main, with a notes branch folded in.

### Added
- A demo video for visitors without the game: a row above step 1, "Don't have CS 1.6?" and "See what it does · 1:15" beside a thumbnail, plays `docs/media/demo.mp4` over the page (`src/ui/video.js`). It comes from the viewer's own site and loads only on the click; Close, Escape or a click outside closes it. Once a Half-Life folder is chosen, a **Demo video** link in the footer takes the row's place.
- A tab icon, a dark play sign on the viewer's sand colour, built into the page (`src/icon.svg`): the browser no longer asks the site for `/favicon.ico`, which gave a 404.

### Changed
- The viewer is made for Windows, and says so: on a Mac or Linux step 1 shows "Made for Windows, with CS 1.6 installed from Steam." where the folder's path was, with no Mac path or Cmd+Shift+G tip. No system is blocked: **Choose folder** works as before. The README says the same, with no Mac line.
- On a phone the start screen reads from top to bottom, the headline, the video, the intro and the steps, and in any window up to 860 px wide it's as long as it needs; up to 0.28.13 it was cut off after the first lines, in a box to scroll inside.

### How it was tested
- `start_screen_check.py` (new items for step 1 on each system, the video, the icon and the phone layout), `folder_row_test.py` (29 of 29; the Mac path's copy item is gone with the path) and `prefs_check.py` pass on the Mac, `start_screen_check.py` also with a browser that says Windows. In Chrome the video plays, pauses and jumps from the row and the footer.
- The eleven release checks pass on the Mac with all 97 test demos: 0 mismatches and 10 known gaps, people 103 of 103, HUD 34 of 34, search 179 of 179 on its own (4 failed in a first run beside other checks). Full log: `tests/logs/0.28.14.md`.

### Discussed, not changed
- The video playing in place, in the row (Sujan's pick is the overlay).
- The demo video itself shows the start screen of 0.28.12, without the row.
- The `noindex` tag is in place until Sujan asks for its removal.

## 0.28.13 (2026-12-26)

Seen when `hud_check.py` first ran on Sujan's Windows PC; his go of 26 Dec 2026 in `DECISIONS.md`. On `wip/top-bar-rows` from main, with `notes/after-0.28.11` folded in.

### Fixed
- The spectator bars' top bar drew the **Terrorists** line and the round clock one game pixel too low: at 800x600 both start at row 36, in the game at 35 (all 12 of his 800x600 shots, and the game's own `Spectator.res`). Both are at 35 now, so the clock is level with its icon as in the game; the first line, the icon and the divider haven't moved (`drawGameBars`, `src/hud.js`).

### Changed
- `tests/hud_check.py` measures the top of the capital T in both lines, at exactly 20 and 35, and the clock's digits at 35. It took the first ink row of each line, which is the dot of the i in "Terrorists": level with the capitals on a Mac, a row above them on Windows, as in the game, so it failed on Windows.
- `tests/demo_search_check.py` waits for the joined map's own load card, where it could read the previous demo's (failed in 0.28.3's and 0.28.12's runs too), and until the **Join parts…** picker is open, 30 s at most, where it gave it 1.5 s. What it wants to read is the same.

### How it was tested
- `hud_check.py` on Windows: 34 of 34; on 0.28.12's build the new measure fails on exactly the T at 36 and the clock at 36. The same measure on a Mac picture of 0.28.0 reads as on Windows.
- The eleven release checks on Windows, all 97 test demos: all pass (`ground_truth_check.py`: 0 mismatches, 10 known gaps; `people_check.py`: 103 of 103; `demo_search_check.py`: 179 of 179 once its two waits were fixed). Full log: `tests/logs/0.28.13.md`.

### Discussed, not changed
- The demo video isn't rendered again for this (Sujan, 26 Dec 2026).
- The clock icon starts a row higher than in the game (31 against 32; both end at 45).

## 0.28.12 (2026-12-22)

Seen in the demo video's shot 4 (RobbaN on ari, SK vs eSTRO, Nuke, WCG 2008, R7 1:26, at **Speed** 0.25x); Sujan's go of 22 Dec 2026 in `DECISIONS.md`: a pull request and release of its own, before the video's render, display timing only. On `wip/kill-marker-timing` from main.

### Fixed
- In 3D, the crosshair's kill marker, the kill feed's line, the damage numbers with the killing bullet's red skull, **Glow on hits** and the kill rings came on the moment itself, 0.1 s of the demo before the 3D view drew the kill (it draws `LAG3` behind). They now start in the frame the 3D view draws it, in every camera and in **POV mode**. The 2D view's own kill feed and kill rings, the timers, the sounds, the radar and the health in the 3D labels stay on the moment itself (`flashes3`, `killFlashes3`, `drawHitNumbers`, the `drawGameFeed` call; `src/view3d.part.js`).
- The kill marker lasted 450 ms of the clock at any speed, so at **Speed** 0.25x it showed 0.4 s before the victim fell and was gone as he fell. Below 1x it now lasts 450 ms of demo time, 1.8 s at 0.25x; at 1x and faster, 450 ms of the clock as before. Paused below 1x, it stays until play goes on.

### Changed
- `tests/page/hit_numbers_timing.js` checks the new timing: the red skull, the kill feed's line and the marker in the first frame the 3D view has drawn the kill, and the marker's length at 0.25x and at 1x. It looked for the ✕, which the red skull replaced in 0.26.16, and compared with the 2D view's kill feed.
- `tests/demo_search_check.py`'s **Damage numbers** items **Wallbangs** and **Both** look at 0.03 s after the kill as the 3D view draws it (the kill + 0.03 s + `LAG3`), and **Direct hits**' "no skull" half too; the rest keep the kill + 0.03 s (Sujan, 22 Dec 2026).

### How it was tested
- `tests/page/hit_numbers_timing.js` on k1ck vs eq, Nuke, DreamHack Winter 2011 and SK vs eSTRO, Nuke, WCG 2008, six wallbang kills each: passes on this build; on 0.28.11 the skull, the line and the marker came 0.08 to 0.10 s before the kill was drawn, and at 0.25x the marker was gone before it.
- The eleven release checks: ten pass as on 0.28.11 (`ground_truth_check.py`: 0 mismatches, 10 known gaps); `demo_search_check.py` failed its two damage number items, which looked 0.03 s after a kill, before the 3D view draws it now, and once the load card item seen in 0.28.3; with its damage number moment moved, run again whole: all passed. Full log: `tests/logs/0.28.12.md`.

### Discussed, not changed
- How wallbangs are found, the picture check and the kills' times (Sujan, 22 Dec 2026: display timing only).

## 0.28.11 (2026-12-02)

Sujan's feedback on five new demos (`tests/logs/new-demos-feedback-2026-12-02.md`; his go of 2 Dec 2026 in `DECISIONS.md`): team names, doors, the GP Tourney final's rounds, the kill feed's icon, in one pull request. On `wip/new-demos-batch` from main, with `notes/after-0.28.10` folded in. No mockup, on his word.

### Fixed
- TyLoo.raw's players wrote their tag in a bracket around tag and name, "[TYLOORAW.VIRGO]" (Global Challenge Shanghai 2010), and the header read "misscyx" (a note each of them added at the end) in TyLoo.raw vs wNv, Nuke, and Team 2 in TyLoo vs TyLoo.raw, Nuke. Such a bracket now goes and the tag inside is read, and a tag the names share at their end counts only when it's a known team ("@mymTw.com" reads mTw): in every other team of the test demos the shared end is a sponsor or a note. Both read TyLoo.raw; no test demo's header changes by the rule (`tagName`, `src/ui/match.js`).
- Short names kept the bracket the tag cut left: "VIRGO]", and "cArn]" in fnatic vs Moscow Five, Nuke, DreamHack Summer 2011. A bracket left without its pair now goes; a name whose own brackets don't pair keeps them ("bAiL:))") (`shortNames`, `src/ui/names.js`).
- Doors, lifts, fans and trains in 3D stepped at the demo's snapshot rate (about 9 a second on HLTV demos of 2009 to 2011: Nuke's doors in TyLoo.raw vs wNv) while players moved smoothly. They're now blended between snapshots as players are, the angles the short way round; not across a skip, or a jump of more than 64 units or 45° in one snapshot. The wallbang finder and its picture check keep the poses as recorded (`posesAt`, `src/ui/lookups.js`).
- The GP Tourney 2026 Phase #2 final (Team Suspicious People vs Team Grimm ReaperZ, three HLTV demos) counted 8 or 9 rounds a map: the plugin restarts the round after each time-out, and once its match config is loaded its restarts come with no round marker. A lone restart 90 s or more into a round, before any kill, now ends a time-out without cutting the half; any other restart before a round's first kill starts that round from 0:0, its sides read after the restart (`derive`, `src/ui/match.js`); a restart after a round's result, with 3 or more kills and a second result after it, starts a round of its own (`src/demo.js`). Map 1, Inferno, reads 15:6 in 21 (its file stops in round 22); map 2, Mirage, 18:15 in 33 with the first half of overtime (its file stops in the second); map 3, Cache, 16:12 in 28.
- A team kill's icon in the 3D kill feed was green (0.28.0, read from Half-Life's death.cpp). In CS 1.6 it stays orange: the green is only for the weapon "d_teammate", which Half-Life's teamplay sends and CS 1.6's server never does (ReGameDLL's DeathNotice sends the real weapon; cs16-client the same). Orange for every kill; the Kills list's TK tag stays (`src/hud.js`).

### Changed
- The five new demos are test demos (97), and the GP Tourney final's map 3 is in `tests/expected/` as SuS 16:12 (Sujan's result, 2 Dec 2026).
- Known teams: tyloo reads TyLoo and tylooraw TyLoo.raw (Sujan, 2 Dec 2026: TyLoo as EsportsEarnings writes it, .raw as EsportsEarnings and HLTV.org's news write it). tyloo vs mTw, Nuke, e-Stars Seoul 2009 reads TyLoo where it read tyloo.

### How it was tested
- Page scripts on this build and 0.28.10: the three finals' scores and rounds, the TyLoo headers and Kills lists, Nuke's door at a third and two thirds of a snapshot (−22.25, −24.04, −25.83 against 0.28.10's −22.25 throughout), the team kill's icon. Every header and short name of the 92 test demos, the 5 new ones and the 6 joined maps against 0.28.10: 3 headers and 10 short names change, all listed in `tests/logs/0.28.11.md`.
- Conditions A and B match no test demo, HLTV or POV, by the reader. The eleven release checks pass, the five new demos among the test demos (97) and map 3 in `tests/expected/` (`ground_truth_check.py`: 0 mismatches, 10 known gaps); `compare_all.sh` against 0.28.10: 90 of 97 identical, the 7 others only as listed in the log.

### Discussed, not changed
- The GP plugin's join lines name the teams in full ("connected from Team Grimm ReaperZ"); the header keeps the tags, SuS and g'RpZ (Sujan, 2 Dec 2026).
- A round a restart starts keeps its marker's start in the Rounds tab, before the restarts (`LIMITS.md`).

## 0.28.10 (2026-12-02)

Pull request B of Sujan's picks from the quality-of-life review (`tests/logs/qol-review-2026-12-01.md`; his picks of 2 Dec 2026 in `DECISIONS.md`): lists and screens, and the joined-demo top bar he decided in the review's brief. On `wip/qol-lists`, stacked on `wip/qol-input` (pull request A, 0.28.9). No mockup, on his word.

### Fixed
- A click on a kill in the Kills list, below a kill whose details were open, closed those details and the list moved up under the mouse, so the next click hit something else. The clicked row now keeps its place, in the Wallbangs list too; near the list's top, where the list can't scroll up, it still moves, and a double-click's second press is ignored there so it doesn't watch the next kill or pause on a hit line (item 2).
- The Rounds list went back to the round playing at each new round and each jump, even after it was scrolled by hand. It's now left alone while the mouse is over it and for 10 s after a scroll by hand (item 6).
- **Open another demo** left the focus on its own button, by then **Back to the demo**, so Space or Enter went straight back and typing went nowhere. The search now has the focus with its words selected, so typing replaces them; Escape clears it, and a second Escape goes back to the demo (item 7).
- Enter in the demo search opened nothing. It now opens the first demo listed; ↓ and ↑ mark a row and Enter opens it (item 8).
- A click on a team name selected it, so the next key pressed for playback replaced it, and a click outside saved that. The caret now goes after the name, a click outside keeps the old name as Escape does, and Enter or Tab saves (item 10).
- Play at the end of a demo started again from the file's start, often the warmup; it now starts from the first round in the Rounds list (item 12).
- The Theatre mode note ("T leaves it") stayed up after Theatre mode ended; it now goes with it, and the full screen note with full screen (item 13).
- The Join card listed the parts in the order it was given while it read them, then moved them into recording order (Na`Vi vs SK, Inferno, ESWC 2011: 1609, 1740, 1724, then 1609, 1724, 1740). It now lists them in recording order from the start when every name has a time (item 15).

### Changed
- A joined map's top bar (Sujan, 1 Dec 2026): the "3 files" chip by the score went; "and N more files" after the first file's name lists every name on hover and opens the Rounds tab at its top, where **Split them** is, on a click (what the chip did); the copy icon comes after it and copies every name with `.dem`, one per line, in join order, a tick for 1.5 s. The first name's hover keeps its folder. A single file's line is as in 0.28.8.

### How it was tested
- `tests/qol_lists_check.py` (new, not a release check) passes on SK vs Na`Vi, Train, DreamHack Winter 2011 and Na`Vi vs SK, Inferno, ESWC 2011 joined; `popup_click_check.py` and `qol_input_check.py` pass. The eleven release checks pass (`ground_truth_check.py`: 0 mismatches, 10 known gaps). The page scripts changed for the chip, and the full log: `tests/logs/0.28.10.md`. Screenshots on `screenshots/0.28.10`.

### Discussed, not changed
- The Kills tab still brings a new round's heading to the top during playback (Sujan, 11 Nov 2026); the 10 s hold is the Rounds list's only, as picked.
- A native tooltip lists the names on "and N more files", as the file name's own hover does; headless screenshots don't show native tooltips, so the hover screenshot shows the underline only.

## 0.28.9 (2026-12-02)

Pull request A of Sujan's picks from the quality-of-life review (`tests/logs/qol-review-2026-12-01.md`; his picks of 2 Dec 2026 in `DECISIONS.md`): the input fixes, on `wip/qol-input` from main after #82, with `notes/after-0.28.8` folded in. No mockup, on his word.

### Fixed
- A wheel or touchpad scroll over the 3D view left **Player's eyes** or **Behind player** for the free camera, even a sideways two-finger swipe. The wheel now does nothing there and still flies the free camera; Help says "(free camera)" (item 1).
- Keys held with Cmd or Ctrl also worked the viewer's own keys: Cmd/Ctrl+1 to 9 followed a player, Cmd/Ctrl+F went full screen, Cmd/Ctrl+Z went back a round, Cmd/Ctrl+H switched **See through walls**, Cmd+M muted. They're the browser's now, and so is Alt on Windows and Linux; AltGr and a Mac's Option still type the keys that need them, such as [ and ] (item 4).
- A right-click on the timeline acted as a click (on a kill mark it watched the kill, opened the Kills tab and played), and on the 2D map it followed the player under it, each with the browser's menu on top. Both now act on the left button only; a right-click there does nothing and no menu opens (item 5).
- A double-click on a demo row opened the demo twice; a click on a row while that same demo is opening is now ignored (item 9).
- Enter after a mouse click on a button pressed it again (**Next round** went a round further, **Names** flipped back). A button clicked with the mouse now gives up the focus; one reached from the keyboard keeps Enter (item 11).
- A double-click on **Delete saved files** deleted at once. The second click now counts only after about 0.5 s.

### Changed
- In **Match** a click on the timeline watches a kill only when it lands on the kill mark itself (its line, or a wallbang's diamond); a click beside it moves the playhead. 68% of the Match timeline was within the 6 px of 19 Nov 2026, so most clicks to seek watched a kill. **Round** keeps 6 px, and the tooltip 6 px in both (Sujan, 2 Dec 2026).

### How it was tested
- `tests/qol_input_check.py` (new, not a release check) passes on SK vs Na`Vi, Train, DreamHack Winter 2011; `popup_click_check.py` passes, updated for the 2D right-click; `folder_row_test.py` clicks **Delete saved files** twice 600 ms apart.
- The eleven release checks pass: nine on this build, `ground_truth_check.py` and `people_check.py` on 0.28.10, which holds its code (Sujan's plan; 0 mismatches, 10 known gaps). Full log: `tests/logs/0.28.9.md`; screenshots on `screenshots/0.28.9`.

### Discussed, not changed
- Item 3, a click on a player in the free camera, parked (IDEAS.md); item 14, the wheel over the volume slider, not built (too easy to trigger by accident).

## 0.28.8 (2026-12-01)

Sujan's brief of 1 Dec 2026 (`DECISIONS.md`; word for word in IDEAS-ARCHIVE.md, **Outside clicks only close a menu; a copy icon after the file name**), on `wip/popups-copy-icon` from main after #81. Quick checks only, on his word.

### Fixed
- A click outside an open menu or pop-up also acted on what was under it: on the 3D view a click went to the next player and a right-click to the previous, on the 2D view it let go of the followed player, on the side panel it sought. Now that click only closes it, for **View settings**, the speed list, Help, a team name being renamed and every select's list (the Wallbangs tab's filter, the heatmap's, the ones in **View settings** and the Join card): the press, its release and its click or right-click go nowhere else, and the next click works as usual (`src/ui/popups.js`). Escape closes each; on a team name being renamed it keeps the name it had (up to 0.28.7 Escape did nothing there).

### Changed
- The header's file name is plain text with a copy icon right after it, in the line's grey and the size of its text (Sujan, 1 Dec 2026): a click on the icon copies the name with `.dem`, and the icon is a green tick for 1.5 s; up to 0.28.7 a click on the name copied it and the name read "Copied". The name's hover text gives it with its folder ("In Half-Life/cstrike"). Where the header is narrow the line is cut with "…" and the icon stays right after it, in the line's own room, so the score and the buttons don't move; where the line is thinner than the icon (900 px with long team names), no part of it shows.

### How it was tested
- `tests/popup_click_check.py` (new, not a release check) on SK vs Na`Vi, Train, DreamHack Winter 2011 with its map: 69 checks pass, on five runs; every pop-up above with a left and a right click on the 3D and the 2D view, Escape, the clipboard read back, the top bar at 1440, 1100, 900 and 800 px. Screenshots on `screenshots/0.28.8`.
- `demo_search_check.py` passes on Sujan's go, after its first two runs caught a press in the page's first 150 ms being swallowed, fixed here; `start_screen_check.py`, `prefs_check.py`, `folder_row_test.py` pass; the other seven release checks not run (Sujan's brief). The top bar at 900 px against 0.28.7: the same. Full log: `tests/logs/0.28.8.md`.

### Discussed, not changed
- The load card and the Join card: their backdrop covers the view, so a click on it closes them and never reached the view; a click on the side panel, the header or the bottom bar while one is open acts as before.
- A select's list on a Mac is the system's menu, which takes a click outside it itself; Chromium passes it to the page (seen in the headless checks; Chrome and Edge on Windows do the same), where it's now swallowed. The page knows a list is open from Chrome and Edge's `:open` (133 and later).

## 0.28.7 (2026-12-01)

Pull request C of Sujan's answers of 1 Dec 2026 on his feedback batch (`tests/logs/feedback-2026-12-01.md`, items 6 and 7; `DECISIONS.md`), on `wip/attacker-damage` from main after #79 (0.28.6). Its rules were measured on test builds first (`tests/logs/pr-c-before-building-2026-12-01.md`), and every wallbang and **Wall damage** row it changes was listed for Sujan and accepted before the pull request (`tests/logs/0.28.7.md`).

### Fixed
- A hit could go to the wrong enemy when the real shooter died in the same snapshot: the game empties a dying player's gun model, so he wasn't a candidate. Zeus's hits on DsN (fnatic vs Na`Vi, Dust2, Global Challenge Shanghai 2010, R19 0:42) read as ceh9's **Wall damage**, 42 HP. A dying shooter now keeps the gun he held a snapshot before, and the row reads 52 HP by Zeus (Sujan confirmed Zeus in his game).
- Where the demo has the server's own mark of the bullet (the blood, or a helmet's sparks), the shooter is picked by his aim at that mark, from his eye at the hit and a snapshot before, instead of at an estimate of the victim's head or middle: Zeus's crosshair passes 0.8 units from the sparks on DsN, ceh9's 31.9. At the mark, two shooters within 8 units of each other, or a lone shooter more than 64 units from it, leave the hit's source unknown (Sujan, 1 Dec 2026).
- A hit doing an open hit's damage could read as **Wall damage** when the shooter's line clipped a wall's edge: sadliGENO's 75 on NEO's helmet (FX vs eSahara, Dust2, DreamHack Winter 2010, R25 0:48) is exactly a silenced M4A1 in the open at 1,660 units. The most a hit through cover can do now counts the range, the M4A1's silencer and the armour the hit sound shows (Sujan, 1 Dec 2026: the cap with armour); 212 hits on the test demos move to the open.

### Changed
- 11 wallbangs on the test demos change label with the new pick, none of them in Sujan's confirmed answers (`tests/logs/0.28.7.md`, 3): DECE on fox (k1ck vs eq, Nuke, DreamHack Winter 2011, R21 1:13) from **Partial wallbang** to **Wallbang**, since the bullet in the open just before the kill was his teammate Darky's (in the By-eye round); five kills not listed before are partial by damage, two partial by damage are no longer listed, two sliver kills read partial by damage.

### How it was tested
- `tests/wallbang_diff.py` against 0.28.6 on every test demo (now also every health drop whose shooter or cover changes, and saved results reused): 11 kills, 135 **Wall damage** rows, 1,339 health drops; the list accepted by Sujan.
- Measured first on test builds: the 16 and 8-unit margins, the ratio rule, the cap with and without armour, and a sample of the hits over the cap for two wall hits lumped together, none found (`tests/logs/pr-c-before-building-2026-12-01.md`).
- The eleven release checks pass on Sujan's go (`ground_truth_check.py` 0 mismatches, 10 known gaps). Full log: `tests/logs/0.28.7.md`.

### Discussed, not changed
- The cap without armour (Sujan chose the cap with armour): HLTV demos don't carry a player's armour, so a kevlar hit that used his last 3 armour points or fewer can do more than the cap and reads as in the open (174 such hits on the test demos, 103 with armour proven left after).
- The ratio rule at the mark (the nearer wins under half the other's distance): counted, not built; its own picks are mostly two crosshairs within a few units of the mark.
- Tezz on zet (SK vs eSTRO, Dust2, WCG 2008, the 5-minute file with SK only, R1 1:35) read not listed in one full ground-truth run and **Wallbang** in every other run of this build; looked into next (Sujan, 1 Dec 2026).

## 0.28.6 (2026-12-01)

Pull request B of Sujan's answers of 1 Dec 2026 on his feedback batch (`tests/logs/feedback-2026-12-01.md`, items 3, 4 and 5; `DECISIONS.md`), on `wip/kill-timing`, brought up to date with main after #77 (0.28.4) and #78 (0.28.5). Every wallbang it changes was listed for Sujan and accepted before the pull request (`tests/logs/0.28.6.md`, 5).

### Fixed
- A kill whose message comes late with no death sound to move it was judged where everyone stood when the message arrived: cArn on starix (fnatic vs Na`Vi, Train, Global Challenge Shanghai 2010, R29), 0.6 s of server time after starix died, with cArn turned away by then. The viewer now reads the moment of a death from the victim's death animation (how far into it the first snapshot after shows him) and places such a kill there; starix stays a **Wallbang**, judged on the line to his head, and the kill reads 0:58, not 0:57.
- A death inside a snapshot the demo skipped was judged at the next snapshot: Edward on f0rest (same demo, R11 1:16) read **Wallbang**, but f0rest was in full view when he died, 0.156 s of server time earlier; such a kill is now placed at the death too, and is no longer listed.
- A late kill was moved back to the killer's last shot even when that shot's own snapshot already held a hit on the victim, so that shot fired an earlier bullet: Sunde on Go (tyloo vs mTw, Nuke, e-Stars Seoul 2009, R5 0:52) read **Wallbang** from the −9 shot through the wall. It's now judged at the death sound, and is no longer listed.
- A full wallbang judged at a death sound with no fire event reads **Partial wallbang** when the server's mark of the killing bullet (its blood or a helmet's sparks) was in view from the killer's eye: pita on LuRppIS (fnatic vs WinFakt, Mirage, e-Stars 2011, R19 C4 0:15), the top of his head over the crate.

### Changed
- A kill moved for a skipped snapshot or off a shot that had already hit can only get a weaker label than where 0.28.5 judged it (Sujan, 1 Dec 2026): alleN on tacky (Sweden vs Norway, Dust2, ASUS ENC 2010, R20 1:18) stays **Partial wallbang**, Spinach on pr (WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010, R22 0:58) partial by damage.

### How it was tested
- The reader alone on the 92 test demos: 52 kills placed at the death for a late message, 378 for a skipped snapshot, 119 off a shot that had already hit; 20,565 of the 20,890 death starts fall inside their snapshot step.
- `tests/wallbang_diff.py` against 0.28.5 on every test demo: 9 kills change, no **Wall damage** row; the list accepted by Sujan. Screenshots of pLASTe on Xizt and Spinach on pr on `screenshots/0.28.6`.
- The eleven release checks pass on Sujan's go (`ground_truth_check.py` 0 mismatches, 10 known gaps; `late_kill_timing_check.py` after its count of moved kills was kept to the death sound's). Full log: `tests/logs/0.28.6.md`.

### Discussed, not changed
- Judging every kill at its death: Edward on Gux (fnatic vs Na`Vi, Train, Global Challenge Shanghai 2010, R6 0:57), in an ordinary snapshot step, stays **Wallbang**, a known case for then (Sujan, 1 Dec 2026).
- Judging both snapshots around a shot of unknown time (4b): measured, not built; seven kills would get a weaker label, pita on LuRppIS among them, against what Sujan saw (IDEAS.md).
- The server's mark on kills that arrive on time: it carries lag compensation, where the shooter saw the victim about 0.1 s back, so there it turned 8 full wallbangs partial, PASHA on gob b among them (mousesports vs AGAiN, Inferno, ESWC 2011 final, R18 1:09; Sujan: hidden). Kept to kills placed at a death sound.
- REAL on alleN (Sweden vs Norway, Dust2, ASUS ENC 2010, R25 0:46): Sujan said partial; 0.28.6 doesn't list it (`tests/logs/0.28.6.md`, 6). Not changed.

## 0.28.5 (2026-12-01)

Pull request A of Sujan's answers of 1 Dec 2026 on his feedback batch (`tests/logs/feedback-2026-12-01.md`, "Sujan's answers"; `DECISIONS.md`), on `wip/hits-crouch-c4`, stacked on `wip/copy-file-name` (#77, 0.28.4). Screenshots approved, the sparks against his recording (Sujan, 1 Dec 2026).

### Fixed
- Pistol, SMG and shotgun hits had no shooter in demos that keep their fire events, so kill details, **Damage numbers** and "Earlier:" left them out (Diodel's −15 and −60 on NTEP, Burning vs FairFrag, Inferno, ESWC 2010, R2 0:38, read "source unknown"). A hit left with no shooter now goes to the enemy who fired such a gun in the 0.2 s before, by the same aim rule, in the open; this runs after every wallbang decision, so none changes.
- The eye during a crouch: the game lowers it over 0.4 s before the player shows as ducked (ReGameDLL's `PM_Duck`); up to 0.28.4 the viewer kept it at standing height to that snapshot. **Player's eyes**, the wallbang finder and the hit finder now follow the game's curve (mal on tK, Lunatic-Hai vs wNv, Inferno, 2006, R12 0:55: his eye 190 at the kill, not 213; the −10 before it now through the crate).
- In **Player's eyes** the gun could still be in its draw animation when it fired or hit, which the game doesn't allow (Sunde's −86 on Go, tyloo vs mTw, Nuke, e-Stars Seoul 2009, R5 0:52). The draw now starts early enough to end at his first shot, hit or kill with that gun.

### Added
- The dropped C4 in 3D: the backpack the game drops (`w_backpack.mdl`) lies where it fell, from the drop or the carrier's death until it's picked up, along its flight while thrown. Up to 0.28.4 only the 2D radar showed it.
- Helmet sparks in 3D: a headshot on a helmet now shows the yellow-orange sparks the server sends (`TE_STREAK_SPLASH`), where there was nothing (Go's −86): short soft streaks bursting in every direction and falling, gone within half a second, matched to Sujan's CS 1.6 recordings of that very hit.

### Changed
- Kill details: "N HP lost before this fight" reads "N HP lost before ceh9's first hit", with the killer's name, and in a crossfire says apart what others took after it: "33 HP lost before edzie's first hit, 42 HP to others after it" (Sujan, 1 Dec 2026).

### How it was tested
- In Chromium on the Mac: the C4 on Na`Vi vs FX, Dust2, SEC 2011 final (a drop at R1 freeze 0:06, a death at R4 1:06), the sparks and the draw on tyloo vs mTw (R5 0:52), kill details on Burning vs FairFrag (R2) and SK vs Na`Vi, Train, DreamHack Winter 2011, mal's eye on Lunatic-Hai vs wNv; screenshots on `screenshots/0.28.5`.
- Measured on the 92 test demos (the reader alone): the crouches on the ground, and how often a draw runs past the first shot. The sparks against Sujan's recording of Go's −86 (`screenshots/0.28.5`).
- The eleven release checks pass on Sujan's go (`ground_truth_check.py` 0 mismatches, `people_check.py` 98 of 98). Full log: `tests/logs/0.28.5.md`.

### Discussed, not changed
- A hit or kill with no fire event still plays no shot animation in **Player's eyes**; the draw only ends by it.
- Xash3D adds one random number to all three axes of each spark's speed, which sends them along one line; Sujan's recording shows them spraying every way, so each axis gets its own.
- Blood and helmet sparks are drawn with the models, 0.1 s after the game draws them (Sujan, 1 Dec 2026: keep). The white glow beside the sparks at Go's −86 is Go's own gun flash: he fired in the same frame.

## 0.28.4 (2026-12-01)

Phase 2 of Sujan's feedback batch of 1 Dec 2026, built at once with his go ("can build now, small"; a screenshot before the pull request), on `wip/copy-file-name` from origin/main (0.28.3, #76). Phase 1, the report on his eight items, is `tests/logs/feedback-2026-12-01.md`; nothing in it is built.

### Added
- A click on the demo's file name in the header copies it, `.dem` included, and the name reads "Copied" in green for a moment, as **Copy list** does (Sujan, 1 Dec 2026). Enter does the same once Tab has reached it. Its hover text gives the name in full, the folder it came from ("In Half-Life/cstrike", with backslashes on Windows) and "Click to copy the file name". For a map joined from several files, the first file's name is the one shown and copied; the line's hover text lists them all, as before.

### How it was tested
- Chromium at 1440x900 on SK vs Na`Vi, Train, DreamHack Winter 2011: the click put `sk-vs-navi-dhwinter2011-1111261019-de_train.dem` on the clipboard (read back), "Copied" for 1.5 s, then the name again; the header at 1100 and 1200 px the same as 0.28.3's. Screenshots on `screenshots/0.28.4`.
- The eleven release checks pass on Sujan's go, on the 92 test demos (the four of his feedback batch of 1 Dec 2026 added): `ground_truth_check.py` 0 mismatches, `people_check.py` 98 of 98. Full log: `tests/logs/0.28.4.md`.

### Discussed, not changed
- A web page can't open Finder or Explorer, so there's no button that shows the file in its folder. The browser doesn't give a page the full path either, only the picked folder's own name and the folders under it, so the hover text starts at "Half-Life". A demo opened with **Open .dem from elsewhere** or dropped on the page comes with no folder, so its hover text names none.
- The name as a button of its own was tried first: a button is a box, so the line couldn't end in "…" where it's cut (at 1100 px "103:25…s…"). It stays text in the line, cut as before.

## 0.28.3 (2026-11-28)

Sujan's answers of 28 Nov 2026 on `tests/logs/scope-reload-scores-2026-11-28.md` (`DECISIONS.md`), built on `wip/scope-sounds-scores` from origin/main (0.28.2, #75) with `notes/after-0.28.2` merged in.

### Fixed
- The AWP scope stayed open after a quick-switch the demo doesn't show: SK vs Na`Vi, Train, DreamHack Winter 2011, R25 0:44 to 0:27, markeloff in **Player's eyes** had his 2x scope back by itself after his 0:46 shot and kept it to his death, where in the game he switched weapon and back to skip the rechamber and his scope stayed closed (Sujan, from markeloff's POV). The switch fell between two snapshots, so the demo has no trace of it. The scope that comes back by itself after the bolt (the game's own rule, and players fire from it) now counts as never back once he moves faster on the ground than his gun allows scoped (AWP, G3SG1 and SG550 150 units/s, Scout 220; ReGameDLL's `GetMaxSpeed`), over half a second, from a quarter second after it came back. Slopes and stairs count as ground, jumps and position jumps in the recording don't; a scope he clicked open stays. The next click then opens 1x, as in the game (R25 0:56 read 2x up to 0.28.2).
- In **POV mode** his own gun made no sound for reloads, draws or the silencer, for any gun (Sujan: the Glock's reload, in a POV demo of his). The server never sends a player these; his game plays them from the gun model's animation, and when it plays the demo back, from the animations it wrote into it. The viewer now does the same: each animation his game wrote plays its model's sounds at their frames (the Glock's reload: `clipout1`, `clipin1`, `sliderelease1`), while he's alive and in his own view, until his next animation or another gun cuts it off.

### Changed
- The top spectator bar and the Tab scoreboard show the score as the game showed it at that moment: each side's TeamScore, which starts again from 0 : 0 at halftime and at each overtime half (Sujan, 28 Nov 2026). SK vs Na`Vi, Train: R16 1:35 reads CT 0 : T 0 (10 : 5 up to 0.28.2), R31 1:34 CT 0 : T 0 (15 : 15), R32 1:41 CT 1 : T 0 (16 : 15). The Tab scoreboard puts the side ahead on top by that score, the match's breaking a tie.
- The header always shows the match's score, also while the spectator bars are up (0.28.0 to 0.28.2 hid it then).
- The reader keeps every TeamScore message with its time, and the model reader each sequence's sound events.

### How it was tested
- The scope on all 88 test demos, on the AWP shots whose spread proves them scoped: HLTV demos 2,727 shown scoped in 0.28.2, 2,732 now, 1 lost (kHRYSTAL, SK vs AGAiN, Train, Arbalet Cup Europe 2009, R9 0:30, where his clicks don't add up under either rule) and 6 gained; POV demos 905 and 905. The first build, the rule on clicked scopes too, lost 17 (warm-ups, scoped-in players still slowing down, position jumps) and was narrowed. markeloff's R25 1:02 and 0:44 fixed.
- `hud_check.py` (34 of 34; three new checks of the score at R16 1:35, R31 1:34 and R32 1:41 of SK vs Na`Vi, Train; "no header score" while following became "the header's score"). His Glock reloads: 4 in Match 2's T file and 3 in Match 5, each `clipout1`, `clipin1` and `sliderelease1` once at the model's frames; every gun's sound found in the picked folder.
- Screenshots of the header, top bar and Tab at R16 1:35, R31 1:34 and R32 1:41, and of R25 0:44 on markeloff, 0.28.2 against 0.28.3 at 1512x982 (`screenshots/0.28.3`).
- The eleven release checks, 588 s: ten pass; `demo_search_check.py` failed one item on the load card in the full run and passed in full alone on the same commit (`ground_truth_check.py`: 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94). Full log: `tests/logs/0.28.3.md`.

### Discussed, not changed
- Sujan's first rule for the scope (every shot closes it, only a click opens it) would show 74 of 482 proven-scoped AWP shots unscoped in 11 test demos, since players fire from the scope that comes back by itself; he chose the speed rule (`tests/logs/scope-reload-scores-2026-11-28.md`).
- A quick-switch followed by standing still has no speed to show it, so the scope still comes back there until his next click, shot or a switch the snapshots show.
- The Glock's burst keeps one shot sound per burst (Sujan, 28 Nov 2026, as decided for 0.27.7).
- Other players' reloads near the recorder (ReloadSound) aren't played (IDEAS.md, for later).

## 0.28.2 (2026-11-28)

Sujan's brief of 28 Nov 2026, after #74 merged (`DECISIONS.md`), built on `wip/hud-sharp-text` from origin/main (0.28.1).

### Fixed
- The top spectator bar's right column ran off the view with a long count: Sweden vs Poland, Nuke, 8 Apr 2009, R1 C4 0:30, read "Spectators 264", its fourth digit (2646) past the right edge, full screen on a Mac; in a 960x1440 window it touched the side panel (since 0.28.0). The column (Spectators n or his money, and the clock) now keeps the kill feed's right margin, 16 units, for counts up to 4 digits: where a count would run past it, the top bar's text moves left as a whole; a one-digit count stays where his 800x600 shot has it.

### Changed
- The kill feed's, chat's and spectator bars' text is drawn at the view's own screen size, as sharp as the rest of the viewer at any window size; up to 0.28.1 it was made at 800x600 and enlarged, which looked blurry and blocky (Sujan, 28 Nov 2026). The same 800x600 layout, font, colours and shadow; the smear is one unit wide at every size, so the bars weigh within 4% of 0.28.1's and the feed and chat 4 to 7% lighter. At 800x600 on a 1x screen nothing changes. The weapon, headshot and clock icons are drawn as before.

### How it was tested
- `hud_check.py` (31 of 31: the letters made at the view's scale with the same weight; "Spectators 2646" and 9999 at 800x600 and 1512x982) and `chat_check.py` (26 of 26) pass.
- Screenshots old and new at full screen on the Mac (1512x982 at 2x) and 800x600 at 2x, Sweden vs Poland, Nuke, R1 C4 0:30 (`screenshots/0.28.2`).
- The eleven release checks pass (`ground_truth_check.py`: 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94); 553 s. Full log: `tests/logs/0.28.2.md`.

### Discussed, not changed
- The demo has no moment with 264 spectators (its counts run from 114 to 2,735, with 2640 to 2649 among them), so the "Spectators 264" Sujan saw was a four-digit count missing its last digit.

## 0.28.1 (2026-11-28)

PR 3 of 3 of the plan Sujan approved on 28 Nov 2026 (`tests/logs/kill-feed-spectating-2026-11-27.md`, "The build plan"; `DECISIONS.md`), built on `wip/chat-radio` from origin/main (0.28.0, #73).

### Added
- Chat and radio lines in 3D, in the game's look, at the bottom left, in every camera, HLTV and POV demos alike: the players' chat and the radio's words, no server or plugin lines (Sujan, 27 Nov 2026). Kept as the game keeps them: up to 5 lines, the newest at the bottom, the top one leaving after 5 seconds, a sixth pushing the oldest out, a line too wide for the screen wrapped at a space. The words are the player's own `cstrike_english.txt` ("(Terrorist) name :  text", "*DEAD* name :  text", "name (RADIO): Fire in the hole!"), the names in their team's colours, a living player's all-chat name too (Sujan, 28 Nov 2026), radio lines yellow throughout. Laid out on Sujan's 800x600 shot: from 24 units in, the top line's capitals at 437 while spectating and at 430 while he plays in **POV mode**, lines 16 apart. Readable over a full flashbang white.
- What the demos carry: an HLTV demo only dead players' all-chat (the HLTV hears no living player and no team chat) and no radio words; a POV demo what the recorder's game got, his team's chat and radio among it.

### Changed
- While the spectator bars are up, the strip at the bottom left (**Names** to **View settings**) sits inside the bottom bar, above the followed player's name (Sujan, 28 Nov 2026); 0.28.0 had it just above the bar, where it now would cover the chat's 4th and 5th lines. It never covers the name: where the whole strip can't fit, it goes icons only, beside the name if need be, each tooltip starting with the button's name; **See through walls**' keeps the anti-wallhack warning while its ! shows (Sujan, 28 Nov 2026).
- In Theatre mode the kill feed keeps left of the side panel while it's out, as 0.27.7's did, moving with it as it slides (Sujan, 28 Nov 2026: the game holds the feed to the visible right edge, and the panel mustn't hide kills); 0.28.0 left it under the panel.
- The reader keeps the radio's words (TextMsg to the radio) and each chat line's sender name and team at that moment.

### How it was tested
- `tests/chat_check.py` (new) on SK vs Na`Vi, Train, DreamHack Winter 2011, the GP Tourney POV (Team Guardians vs Lanka Dahan, Mirage, 25 Oct 2026) and Sujan's Korfez POV: 26 of 26 pass, fails on 0.28.0; the strip measured clear of the name at 800x600, 1000x700 and 900x560.
- `reader_compare.mjs` on 13 demos (9 POV, 4 HLTV): identical but for the new radio list and the chat lines' name and team. `hud_check.py` (the strip line updated, Theatre mode's side panel added; 27 of 27) and `pov_mockup_round_check.py` pass.
- The nine release checks and `chat_check.py` pass (`ground_truth_check.py`: 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94); 544 s. Full log: `tests/logs/0.28.1.md`.

### Discussed, not changed
- Server and plugin lines, and the game's own "changed name to" line, stay out (Sujan's answer (d) of 27 Nov 2026).
- The 2D view shows no chat: the game's look is the 3D view's (Sujan, 28 Nov 2026, for the kill feed).
- The chat's height while he plays (430 of 600) and its line spacing (16), from his YouTube POV of an older build, stay (Sujan, 28 Nov 2026); his Korfez POV in a review zip will check them later (IDEAS.md).
- As Valve's code places them, the lines start where they were when the newest one came in, so lines that came in while he was alive stay at 430 after he dies, until the next one.

## 0.28.0 (2026-11-28)

PR 2 of 3 of the plan Sujan approved on 28 Nov 2026 (`tests/logs/kill-feed-spectating-2026-11-27.md`, "The build plan"; `DECISIONS.md`), built on `wip/hud-kill-feed-bars` from origin/main (0.27.7, #72).

### Changed
- The kill feed in 3D, in the game's look, in every camera, HLTV and POV demos alike: up to 4 rows (5 up to 0.27.7), no box, the names in the game's team colours and its Verdana with a 1-px shadow, the player's own gun and headshot icons at their size, tinted orange (green for a team kill) and added onto the picture; laid out as Sujan's 800x600 shot of SK vs Na`Vi, Train, DreamHack Winter 2011 has it: rows 20 apart just under the top bar (from near the top while he plays in **POV mode**), each ending whole near the right edge. The 2D view keeps the viewer's own feed.
- The spectator bars, while following a player in an HLTV demo (**Player's eyes**, **Behind player**; not the free camera) and while he spectates in a POV demo: 64 of 480 lines each (40 up to 0.27.7), the score on the Counter-Terrorists and Terrorists lines, a divider, Spectators n (his money in a POV demo), the clock with the player's own timer icon (with **Vanilla**, "C4" alone after the plant, as the round pill said it), the followed player's name and health at the bottom. While they're up, the name box and the header's score go (the header keeps it in Theatre mode), the round pill shows "Round N" alone, the camera buttons sit under the top bar, and the strip at the bottom left and the notes above the bottom bar.
- The kill feed's names stay readable over a full flashbang white; its icons go, as the game's do.
- **POV mode**'s HUD, plant bar and radar on the same basis: 28% larger, unsmoothed.
- The text of the feed and the bars (Sujan, 28 Nov 2026): the browser's own smoothed Verdana, 1 px between letters, a 0.75 smear (each pixel takes three quarters of its left neighbour's ink), the setting closest to the game's weight; the feed at 12.34 px, the size the game's scheme gives, the bars at 11 px. Against his 800x600 shot the feed's names are 0.7% narrower and the bars' text 2.3%. Not checked on Windows Chrome yet.
- The kill feed and the bars follow the view's height, not **Interface size**, which still sizes the viewer's own controls and the Tab scoreboard: laid out in the game's 800x600 units, drawn at the next whole scale with no smoothing and shrunk to the view with smoothing, so every game pixel keeps one width.

### Fixed
- **POV mode**'s spectator bars took the score by team, not by side: the Counter-Terrorists line showed the second team's score whichever side it played.

### How it was tested
- `tests/hud_check.py` (new) on SK vs Na`Vi, Train and the GP Tourney POV (Team Guardians vs Lanka Dahan, Mirage, 25 Oct 2026): all 26 pass, 24 fail on 0.27.7; at 800x600 the bars, rows, right edge and top bar within 1 px of his shot; even strokes at 1.5x and 2.4x.
- The text chosen from 250 ways of drawing it, measured against his shot after his JPEG's own compression, and a character sheet (`tests/text_variants/`; `tests/logs/hud-text-variants-2026-11-28.md`).
- `pov_feedback_check.py` and `pov_mockup_round_check.py` updated for the new layer; both pass (one timing-bound item of the first failed 2 of 8 runs, `tests/logs/0.28.0.md`).
- The nine release checks pass (`ground_truth_check.py`: 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94); 540 s, `demo_search_check.py` again after a fix to the bars' clock with **Vanilla**. Full log: `tests/logs/0.28.0.md`.

### Discussed, not changed
- The game's own letters through FreeType with the player's Verdana: kept for later (IDEAS.md, **The game's letters through FreeType, as an opt-in**).
- Hard-edged text (R6: each letter on a whole pixel, every pixel fully on or off): dropped on 28 Nov 2026, since its I and J merged into a box, the $ lost its bar, and the # and the ! broke (its code: `tests/text_variants/r6.js`).
- The kill feed's icons and the HUD's colours (Sujan, 28 Nov 2026): unchanged. His icons turn white over the bright sky, as ours do added onto the same background; through his JPEG the colours match his shot once the text is as light as the game's.
- In Theatre mode the side panel covers the feed when it slides in: a question for Sujan (IDEAS.md, **The kill feed and the spectating screen in the game's look**).
- Chat and radio lines: 0.28.1.

## 0.27.7 (2026-11-28)

PR 1 of 3 of the plan Sujan approved on 28 Nov 2026 (`tests/logs/kill-feed-spectating-2026-11-27.md`, "The build plan"; `DECISIONS.md`), built on `wip/glock-radar-spectators` from origin/main (0.27.6, with #71).

### Fixed
- The Glock's gun in **Player's eyes**: the burst animation (`shoot`, what the shooter's own game plays in burst mode) only where three of one player's Glock rounds come within 0.12 s, played from the burst's first shot; the single-shot animation (`shoot3`, what the game's demo player shows) for every other Glock shot. Up to 0.27.6 the Glock took a burst look and a single look by turns, so every burst flipped the next (starix, R1 0:29, 0:27, 0:26 of SK vs Na`Vi, Train, DreamHack Winter 2011). Single fire is 0.15 s apart at the fastest (ReGameDLL's `GLOCK18Fire`), so three single shots can't pass. In **POV mode** his own bursts are told by his clip losing 3 rounds within 0.12 s. The sound is unchanged.

### Changed
- **POV mode**'s radar: the dots half the size, 2 of the radar's 128 units (1/64; about 1/68 in Sujan's YouTube POV), and the marks above and below him and the bomb's cross halved with them.
- The Tab scoreboard: the spectators one per line under an orange line, as the game lists them; up to 0.27.6 on one line with dots between.

### How it was tested
- `tests/page/glock_radar_specs.js` on SK vs Na`Vi, Train and the GP Tourney POV (Team Guardians vs Lanka Dahan, Mirage, 25 Oct 2026), failing on 0.27.6: 67 Glock frames in three-shot groups all show the burst, the 213 others the single shot; starix's 29 R1 frames as expected (only 0:29 to 0:26 confirmed against markeloff's POV, the rest from the rule); dots 2x2 at 768 lines (4x4 before); 4 spectators on 4 lines.
- The nine release checks pass (`ground_truth_check.py`: 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94); 515 s. Full log: `tests/logs/0.27.7.md`.

### Discussed, not changed
- The gun's empty animation on a clip's last shot, which the game plays: for later (IDEAS.md, **The last shot of a clip in Player's eyes**).
- The other guns' shot animations still take turns where the game picks them in its own way.

## 0.27.6 (2026-11-26)

Sujan's go of 26 Nov 2026 on his brief of the same day (`tests/logs/refinements-2026-11-26.md`; `DECISIONS.md`; IDEAS-ARCHIVE.md, **Sujan's refinements of 26 Nov 2026**), built on `wip/glock-legs` from origin/main (0.27.5), with `notes/after-0.27.5` and `notes/load-limits-on-demand` merged in.

### Fixed
- The Glock's sound: every Glock shot plays glock18-2, as the game plays it for someone watching a demo (cs16-client picks glock18-1 only while the listener's own Glock is in burst mode). Up to 0.27.5 the two sounds took turns. The shots' timing was right and stays: a burst's three shots come within a few milliseconds of each other, in one frame of the demo, and each cuts the one before, as in the game.
- The legs: as cs16-client moves them (`StudioEstimateGait`, `CalculateYawBlend`): straight along the move from 5 units/s, turned around with the run in reverse only past 120° from the view, so moving sideways keeps the legs forward with the upper body turned; standing, turning toward the view at the game's rate; a flip in one step. Up to 0.27.5 the flip was at 90°, so moving sideways swapped the run's direction back and forth (Na`Vi ceh9, SK vs Na`Vi, Train, DreamHack Winter 2011, R1 1:14 to 1:11: 9 swaps in 2.4 s, none now).

### How it was tested
- The nine release checks pass (`ground_truth_check.py`: 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94); 951 s with the comparison.
- Against main on the 88 test demos: 87 identical; one kill no longer a wallbang, in the GP Tourney POV of Team Guardians vs Lanka Dahan, Mirage (R14 0:33, malaiiiiiiiiiiii on gussioN., in no list in **POV mode**), from the victim's new legs.
- The Glock and the legs on SK vs Na`Vi, Train, DreamHack Winter 2011, main against this build; full log: `tests/logs/0.27.6.md`.

### Discussed, not changed
- glock18-1 for bursts, which the demo can tell by three shots in one frame: the game plays glock18-2 for a spectator either way. Whether it plays glock18-1 for the recorder's own bursts in a POV demo isn't checked (IDEAS.md, **The Glock's sound for his own bursts in a POV demo**).
- The other guns' two sounds still take turns where the game picks at random.
- The kill feed and the spectating screen in the game's look: after 0.27.6, one mockup first (IDEAS.md, **The kill feed and the spectating screen in the game's look**).

## 0.27.5 (2026-11-23)

Sujan's go of 23 Nov 2026 on the report of his feedback on five new demos (`tests/logs/new-demos-feedback-2026-11-23.md`; `DECISIONS.md`; IDEAS-ARCHIVE.md, **Sujan's feedback of 23 Nov 2026 on five new demos**): F4′, F5 and C1 built together on `wip/recoil-halves-awp` from origin/main (0.27.4) with `notes/after-0.27.4` merged in. Nothing new on screen.

### Fixed
- F4′, the wallbang finder (part 1): a clear recorded aim at the shot is checked again on the bullet's line, the killing shot's recoil from its fire event added (the demo records the view with the recoil in it once, and the gun fires with it twice: ReHLDS SV_FinishPMove, ReGameDLL's `v_angle + punchangle`); through cover there, that line is the aim. RobbaN on whiMp (SK Gaming vs mTw, Tuscan, WCG 2008 final, R30 1:22) reads **Partial wallbang**, no tag up to 0.27.4. A recorded aim through cover stays as it is, and there's no limit on the recoil's size (1° and 8 units would drop alleN on tacky, Sujan's check a).
- F4′ (part 2): the top row of sight points at 24 units over a standing victim's origin (30 up to 0.27.4), under the posed model's head top (24.5 to 26.6), so lines that passed over his head no longer count him in view. pasha on Tentpole (Sweden vs Poland, Dust2, 8 Apr 2009, R15 1:09) reads **Wallbang**, **Partial wallbang** up to 0.27.4.
- F4′ (part 3): a kill whose aim, the recoil added, ends more than 24 units from the part the kill hit, with part of the victim in view and the line to that part through cover, goes to the damage rule as F1b's kills do. PeRRy on REAL (Norway vs Romania, Tuscan, 12 Feb 2009, R14 1:31) reads **Partial wallbang**, no tag up to 0.27.4.
- F5, the rounds: a file whose first announced start comes after its first round, on a server whose plugin never announces a half's end, counts the stretch before that start as a half when it begins at 0:0, has 15 rounds played (12 for MR12) and the teams swap sides after it. Sweden vs Poland, Nuke, 8 Apr 2009: 23 rounds, Sweden 16 : 7 (8 rounds, POLSKA 1 : 7 SWEDEN up to 0.27.4); no other test demo changes.
- C1: the AWP and Scout shots a demo has no fire event for come from the shooter's body animation (`ref_shoot_rifle`), with their gunshot, rechamber, the scope's drop and return, gun flash and shell; the wallbang finder still reads fire events only. emuLate vs Amazing Gaming, Dust2, WCG 2007: 120 shots added to its 18 AWP fire events. In the game's demo player these shots are silent (Sujan's check e).
- The gunshot sounds load first when a demo opens, so the first shots of a visit play (the footsteps came first in the list, and a sound not loaded yet isn't played).

### Changed
- `tests/expected/`: Sujan's answers of 23 Nov 2026 (PeRRy on REAL, RobbaN on whiMp, pasha on Tentpole, and checks a, b and d) without their known gaps; GeT_RiGhT on KORN (Sweden vs Norway, Dust2, ASUS ENC 2010, R7 1:12; 15 pixels) a known gap, hidden to the sight points with the top row at 24, since no pixel line for hidden kills keeps both him and 742 on gob b (49 pixels, a wallbang), so 50 stays (Sujan, 23 Nov 2026); face on nsutOtO's answer "partial", which keeps Sujan's "loose" now that the top row finds it by its pixels.

### How it was tested
- The nine release checks pass on `2cacaeb` (`ground_truth_check.py`: 246 kills and 51 scores and K-D on 63 demos, 0 mismatches, 10 known gaps; `people_check.py` 94 of 94). The first run stopped on the load card, which this build's sound preload had broken; fixed in the same pull request.
- Against main on the 88 test demos: 82 kills change label on 44 demos (F4′'s 67, Sweden vs Poland, Nuke's 15), 13 **Wall damage** rows join their kills; only Sweden vs Poland, Nuke changes rounds and score.
- Full log: `tests/logs/0.27.5.md`; each fix's measurement before the build: `tests/logs/new-demos-feedback-2026-11-23.md`.

### Discussed, not changed
- The victim drawn at the unlag moment (the shooter's ping plus 0.1 s before the shot): rejected, the labels keep judging the moment of the shot (Sujan, 23 Nov 2026; the report, D1: 9 of his answers broken).
- Hidden kills **Partial** from 1 pixel: measured (the report, D2), no line between his answers fits them all; 50 stays.
- The recoil added to every aim (F4): 33 of Sujan's confirmed answers broken; the recoil's size doesn't separate them (the report, D3).

## 0.27.4 (2026-11-20)

Sujan's answers of 20 Nov 2026 on the new-demos report (`tests/logs/new-demos-feedback-2026-11-20.md`; `DECISIONS.md`; IDEAS-ARCHIVE.md, **Sujan's feedback of 20 Nov 2026 on four new demos**), built on `wip/new-demos-fixes` from origin/main (0.27.3) with `notes/new-demos-feedback` folded in, with screenshots instead of a mockup.

### Fixed
- F1b: a kill whose recorded aim at the shot is clear, with part of the victim in view and the line to his middle through cover, goes to the damage rule when the aim one snapshot before (0.16 s or less) went through cover with its end within 24 units of his middle; a bullet of the killer's that only a surface explains, 0.5 s or less before, makes it **Partial wallbang**. bartZi on Edward (Na`Vi vs WinFakt, Train, ESWC 2011, R8 1:29) and 17 more kills on the test demos, three of which Sujan checked in his game, all partial.
- F2: the full-damage-in-the-open rule of 0.26.22 leaves out a hit the hit finder pinned on another shooter. shad on prophe7 (BIH vs SLOVENIA, Nuke, 18 Jan 2009, R9 1:24) reads **Wallbang**, where his teammate snaroGOD's hit 0.09 s before made it partial; so does zonic on dennis (mTw vs Lions, Nuke, DreamHack Summer 2011, R8 1:07).
- F3b: in a demo that loses fire events, an enemy aiming at the victim with a pistol, SMG or shotgun competes for a hit, and a hit pinned on him is in the open. bAiL's **Wall damage** row of 46 (WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010, R20 1:14) goes, its six hits WUZZ's USP's. On the test demos 3 Wall damage rows go and two wallbang kills lose earlier hits, as measured; the MP5, which the measured version left out by its model's name (p_mp5), competes too, measured on its own on the 83 demos at Sujan's request: no label and no Wall damage row changes, and one kill's details gain the killer's own two MP5 hits (Storm on cArn, fnatic vs EG, Dust2, EM3 Global Finals 2009, R17 1:33: 20, 20, then the killing 10, where the killing bullet stood alone).
- Kill details' **Jump to this kill** and each bullet's jump pause 0.1 s later in 3D, so the paused picture is the shot itself (the 3D view runs 0.1 s behind the kill feed): at FLEX0R's kill on R!Go- (Team Belgium vs France, Tuscan, ClanBase NationsCup XII, R21 0:39) R!Go- is behind the crate's edge, where up to 0.27.3 the jump showed him in the open 0.07 s before the shot. In 2D, 0.03 s after it as before.
- The name bar, the 3D labels and **POV mode**'s spectator bar read health at the moment itself, with the kill feed and the radar: FLEX0R (88) at that kill, as in Sujan's game (100 up to 0.27.3, the 3D view's time).
- The recording time in the POV demos' auto-record names (`fileTime`): "…_27-03-2025_15.10.23", "…_00-23-35_28-07-2022" and "…_D-[08_24_2021]_T-[00_44]" read, none up to 0.27.3; every HLTV name reads as before, so no HLTV map's Join card order changes. The Join card's order from the names and its 6-hour window for other parts now apply to those POV demos.

### Changed
- Team names (Sujan's rule of 20 Nov 2026): the tag a team's players share first, through the known teams (the whole tag, any part of it, or a known team's name of 4 letters or more it starts with), then the file name's team, the admin's text, Team 1 and Team 2; a tag up to 20 letters (12 before), losing a short bracketed bit at its end and never keeping an unpaired bracket; mymtw, skweden and aegaming added to the known teams; a tag holding a web address (a part ending in .se, .com, .net and the like) isn't a team's name unless it's a known team's, the file name's team taking its place. 8 of the 90 headers of the test demos and joined maps change: Na`Vi vs WinFakt's Winfast reads WinFakt, BIH vs SLOVENIA's "SLOVENIA [o" SLOVENIA, WeMadeFox vs ATE Gaming's ATE Beatit ATE Gaming, fnatic vs mousesports, Forge, IEM6 Guangzhou's fnaticMSI fnatic (both files and the joined map), Burning vs FairFrag's FAIRFRAG and Burning FAiRFRAG and BURNING, k1ck vs eq's K1ck and EQ (the file name's) K1CK and Eq (the players' "K1CK" and "-Eq-"). SK vs dAT team keeps Dateam, its tag "dt.REASPEL.se" being a web address.
- The demo list: each row shows the date from its name, or the file's date in grey with the tooltip "The file's date: its name has no recording time" (the file's date on every row up to 0.27.3); the heading reads "YOUR DEMOS · newest added first"; the search matches the date too ("2011", "oct 2011", "23 oct 2011"), its box's example "oct 2011", and its no-match line says "names or dates".

### Added
- The four new demos are test demos (Sujan, 20 Nov 2026): Na`Vi vs WinFakt, Train, ESWC 2011; BIH vs SLOVENIA, Nuke, probably ClanBase NationsCup XII; WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010; Team Belgium vs France, Tuscan, ClanBase NationsCup XII. Their four kills and the three F1b kills Sujan checked are in `tests/expected/`, with the four headers; `ground_truth_check.py` takes `partial` (either loose) and **Wall damage** rows (`rows`).

### How it was tested
- `ground_truth_check.py` on the 7 changed expected files: all pass; on 0.27.3, 6 fail (the kills, bAiL's row, three headers). `demo_search_check.py`'s 18 new steps (the dates, the search by date, the jump, the name bar): all pass, 13 failing on 0.27.3.
- Every team header worked out by the built code from the measurement's rosters, and `fileTime` on all 83 demo names, before and after.
- The nine release checks pass on the release commit (`ground_truth_check.py`: 240 kills and 51 scores and K-D on 60 demos, 0 mismatches; `people_check.py` 89 of 89).
- Full log: `tests/logs/0.27.4.md`; screenshots on `screenshots/0.27.4`.

### Discussed, not changed
- F1 without the snapshot before (74 kills added) and F3 in demos that keep fire events (two of Sujan's confirmed answers changed): not built (`tests/logs/new-demos-feedback-2026-11-20.md`).
- The 3D view still runs 0.1 s behind the kill feed while playing, and the labels judge the moment of the shot only (Sujan, 20 Nov 2026).
- A spreadsheet of the players' settings, made on Sujan's go (`tests/logs/player-settings-2026-11-20.md`; the file outside the repo): nothing in the viewer until he decides.

## 0.27.3 (2026-11-20)

The Join batch (IDEAS.md, **The Join batch after wip/ui-simpler**; Sujan's decisions of 19 and 20 Nov 2026 and his answers of 20 Nov 2026 on the report, `DECISIONS.md`), items 1 and 3, built on `wip/join-batch` from origin/main (0.27.2), with no mockup (Sujan, 20 Nov 2026). Item 2, the parts ordered from inside the files, measured and not built (`tests/logs/join-order-from-files-2026-11-20.md`).

### Added
- Item 1: up to 5 demos picked at once, in **Open .dem from elsewhere** and in the Join card's **Demos from elsewhere…**. One opens as before. Two to five open the Join card, in the order of the recording times in their names (then the card's own suggestion, as for any parts), each checked as a part added to the card is: another map, other players, the same recording twice. With several picked at once from **Open .dem from elsewhere**, the part the others are checked against is the one most of them match, so a stray demo among them is the one refused, and each refused part gets its card in turn. More than 5 open or add nothing, with one line: "Pick up to 5 demos at once. You picked 6." (the real number). Up to 0.27.2 both took one file.
- Item 3: a warning on the Join card when a part starts from 0:0 after earlier parts played rounds that count: "Part 2 starts from 0:0, but part 1 already played 30 rounds.", and with more earlier parts "but parts 1 and 2 already played 36 rounds.". The number is each earlier part's own count, as its line says (WeMadeFox vs Ravens' part 1: 4, not its 13 replayed), with the rounds no file holds. Only a warning: **Join parts** stays on, and the verdict has no green tick beside it. Not on a part the card reads as carrying on the half (WeMadeFox vs Ravens, Nuke, EM4 finals), nor on one it already names as the same recording as an earlier part, nor on one that starts a new half or overtime from 0:0: at a half's end, the teams on other sides (either way at an overtime's start), changing sides only where the map's halves end, no stretch on one side across round 15, none over 6 rounds after round 30 (Sujan, 20 Nov 2026). It catches the first part of Na`Vi vs SK, Inferno, ESWC 2011 recorded twice in files that aren't byte for byte the same, which joined counts 47 rounds at 22:25, not 41 at 19:22.

### Changed
- The Join card's **A file from elsewhere…** reads **Demos from elsewhere…** (Sujan, 20 Nov 2026), its list of the folder's demos starting narrower so the button stays on its row.
- The Join card tries every order of the parts only up to 8 parts; with more it suggests no order from the rounds. Two picks of 5 could reach 10 parts, 3.6 million orders, which would stop the page.

### How it was tested
- `demo_search_check.py`'s new steps (several picked at once, 6 picked, a stray demo, the warning on a copy of Na`Vi vs SK's first part without its last 4 KB in three places, none on WeMadeFox vs Ravens or on FX vs mTw, Nuke, Forge and Tuscan in their right order): 13 of 13. On 0.27.2 the first step fails (the pick takes one file).
- A copy of Tuscan's part 2 right after it: no warning, as `LIMITS.md` says.
- The nine release checks pass on the release commit.
- Full log: `tests/logs/0.27.3.md`; screenshots on `screenshots/0.27.3`.

### Discussed, not changed
- The warning as first built showed on 3 of the 7 joined maps in their right order, where a new half or overtime restarted from 0:0 (FX vs mTw, Nuke, Xperia Play 2011; fnatic vs mousesports, Forge, IEM6 Guangzhou; mTw vs Na`Vi, Tuscan, ESWC 2010): the narrower rule above, Sujan's answer of 20 Nov 2026, drops it there.
- Item 2: not built (Sujan, 20 Nov 2026), since every split test map has recording times in its names and a server restart can make spawn counts look consecutive in the wrong order; kept for later, measured.
- **Open .dem from elsewhere** keeps its words (Sujan, 20 Nov 2026).
- WeMadeFox vs Ravens' notes: part 1 ends with "Retrying HLTV connection ..." from 32:17, both files have spawn count 7, so the game server didn't load the map again, and the admin applied his crash rule ("4-0 score stays"); `tests/DEMOS.md` said "the server crashed" (Sujan, 20 Nov 2026).
- Several .dem files dropped on the page: only the first opens, as before (IDEAS.md, **Seen while building 0.27.3**).

## 0.27.2 (2026-11-20)

The 3D batch (IDEAS-ARCHIVE.md, **The 3D batch after wip/ui-simpler**; Sujan's decisions of 19 and 20 Nov 2026, `DECISIONS.md`), built on `wip/3d-batch` from origin/main (0.27.1), one commit per item (`3d: item N, …`), each followed by its changes after Sujan's answers, judged by Sujan live on the branch with no mockup.

### Changed
- Item 1: **POV mode**'s radar is the game's solid one for everyone (cl_radartype 1, cs16-client's radar.cpp): `radaropaque640.spr` tinted 200 200 200, drawn with holes, staying over a flashbang's white like the spectator bars; its dots as before. Up to 0.27.1 the see-through `radar640.spr`, added onto the picture.
- Item 2: the planted C4 is the game's `models/w_c4.mdl` where the demo's bomb entity is, lit like the players, falling to the floor about 0.2 s after the plant and gone at the defuse or the explosion. With no entity at that moment (a POV demo, the bomb out of his view), the model where the demo last had it in that round, or where it first has it later in the round; the orange ball only for a bomb the demo never has in that round, at BombDrop's spot moved down to the floor (ReGameDLL's REGAMEDLL_FIXES trace), and without the model file. Up to 0.27.1 an orange ball 4 units over the planter's origin, about 20 units in the air, until the round ended.
- Item 3: where the map's sky is, its own sky pictures (worldspawn's skyname, `gfx/env`, the box as Xash3D draws it) in place of the flat grey-blue, through texgamma as Sujan's game (steam_legacy) draws them; a missing sky falls back to desert, as the game does, and the grey-blue shows only without desert.
- Item 4: the light at gamma 3, brightness 2 and no overbright, Sujan's own settings (his game has `gl_overbright` 0), still one curve for everyone: the lightmap built at the game's scale for no overbright (338) and drawn times the texture, so a fully lit surface is its texture's colour. Up to 0.27.1 Valve's defaults with `gl_overbright` 1: the Korfez sand read 255 255 170, flat; now 248 230 186 with its texture, within the game's.

### Added
- Item 2: the planted C4's blink, the server's TE_GLOWSPRITE every 2 s drawn as the game draws it (`ledglow.spr`, 19.2 units, full for 0.1 s then fading over 2 s, seen through players, left out when the map is more than 8 units in front of it), in every view; **Hide all overlays** keeps the C4 and its blink, as the game's demo player shows them.
- Item 5: **Fixed light** in **View settings**, off by default: every model (players, their guns, the gun in first person, the C4) lit the same everywhere, as up to 0.26.30, the map keeping the game's light; **Hide all overlays** turns it off and gives it back.
- The reader keeps the server's glow sprites (`glows`) and the planted bomb's entity (`c4ents`); joined maps carry both.

### How it was tested
- Train's first plant, SK vs Na`Vi, DreamHack Winter 2011: the bomb on the floor, the first blink 2.02 s after the plant, the bomb gone at the defuse; the 9 POV test demos: the model 1,521.8 s of the 1,575.3 s planted, the marker 53.5 s.
- Against Sujan's game: his five steam_legacy de_train screenshots (the same moments and camera, the sky facing the same way, its colour within 6 levels) and his Korfez sand (`gl_overbright` 0 numbers).
- The nine release checks pass; `pov_feedback_check.py` looks for the solid radar on its new layer and passes.
- Full log: `tests/logs/0.27.2.md`; screenshots on `screenshots/0.27.2`.

### Discussed, not changed
- A **Solid** choice in **POV mode**'s **Crosshair** row, since the game's translucent crosshair almost disappears on bright sand: for later (IDEAS.md, **POV demos**).
- In Sujan's train-2 screenshot the game's spectator timer read 0:00 where the viewer's freeze clock reads 0:03 or earlier: for later (IDEAS.md, **Seen while building 0.27.2**).
- The blink's wall test skips a free camera's first solid stretch when it's outside the map, as the name labels do (Sujan, 20 Nov 2026).
- The planted C4's code guards a round with no end time, which the reader never leaves (it sets the last round's end when the file ends, `src/demo.js`), so a match's last round draws its bomb as before; claimed as a fix on the branch by mistake, not one.

## 0.27.1 (2026-11-20)

One person never holds two slots at once: Sujan's rule of 17 Nov 2026 (`DECISIONS.md`, **One person never holds two slots at once**), for the bug found on wip/ui-simpler (IDEAS-ARCHIVE.md, **Bug: walle and GeT_RiGhT joined into one person, mousesports vs SK, Nuke, Extreme Masters II**). On `wip/one-person-one-slot`, from origin/main (0.27.0).

### Fixed
- Two connections on the server at the same time are never one person, whatever name they shared, and by Steam ID too; it's checked on every connection already joined to each side. Up to 0.27.0 a name used only before the live rounds, such as the ESL server's "ESL Pro Series Player" or the game's "Player", could join two players who played the match side by side. mousesports vs SK, Nuke, Extreme Masters II: walle and GeT_RiGhT are two players again (12-18 and 21-21, where GeT_RiGhT read 33-39 and SK had 4 players), each with his own name in the view (both read GeT_RiGhT, at T spawn in R4 among other moments). Burning vs FairFrag, Inferno, ESWC 2010: Rara, MAJ3R and NTEP are three players (24-10, 27-9 and 28-8, where Rara read 79-27 and Burning had 3 players), which also fixes Burning's two players in no team (IDEAS-ARCHIVE.md).

### Changed
- In mousesports vs SK, Nuke, Extreme Masters II, the header, the Players tab and the score list SK first and mousesports second ("SK Gaming 14 : 16 mousesports" at the end of the match; "mousesports 16 : 14 SK Gaming" up to 0.27.0). The team with more players is listed first; with 5 players each now, the tie goes to the team whose player comes first among the demo's connections, SK's. No other test demo's order changed.

### Added
- `tests/people_check.py`: every demo in `DEMO_DIRS` and every joined map of `tests/expected/` fails on a player with more deaths than the match has live rounds, or on two slots on a team with the same name at the same moment; it prints the joins the viewer refused (`tests/README.md`).

### How it was tested
- `people_check.py` (79 demos, 6 joined maps): on 0.27.0, 83 of 85 passed, failing on exactly these two demos; on 0.27.1, 85 of 85; the 4 refused joins are all in them. K-D the same on every other demo and joined map.
- `ground_truth_check.py`: 233 kills and 46 scores and K-D on 56 demos, 0 mismatches, the same 9 known gaps, after Sujan's go to credit 4 of Burning vs FairFrag's kills to MAJ3R and NTEP (`tests/expected/`). Its file for mousesports vs SK holds 3 kills and no score or K-D, so nothing there checks the team order.
- The eight release checks and `people_check.py` on the release commit.
- Full log: `tests/logs/0.27.1.md`; screenshots on `screenshots/0.27.1`.

### Discussed, not changed
- In Burning vs FairFrag a connection on slot 6 from 3:48 to 7:03, under "Player" alone and before the match, now goes with Rara: the demo's "Player" connections are joined to the first of them, and Rara's is the first the rule lets it join. Nothing in the demo says whose it was; it holds no live round, so no K-D moves.
- Whether `people_check.py` is a ninth release check: Sujan decides (`STATE.md`).

## 0.27.0 (2026-11-20)

The UI made simpler: the UI review's final list (`docs/reviews/ui-review-final-2026-11-12.md`), 14 items merged from three reviews of 0.26.30 and checked in the review chat, built on `wip/ui-simpler` for Sujan to judge live in the browser instead of mockup rounds (Sujan, 12 Nov 2026; his go, 17 Nov 2026). He kept all 14 (19 Nov 2026); his fixups of 19 and 20 Nov 2026, and the fixes found while judging them, are built with them. Each item is its own commit (`ui: item N, …`) with its fixups after it, merged with a merge commit, so any item can still be reverted on its own.

### Changed
- Item 1: the start screen shows only the start steps: no view switch, Theatre, Full screen, side panel or bottom bar while it's up, before a demo is open and when it comes back over one.
- Item 2: the load card: its first line says the demo type, "You are viewing an HLTV demo (2D and 3D available)" or "You are viewing a POV demo (3D only)" ("You are viewing a POV demo without the player's view (2D and 3D available)" for a POV file without the record of the player's view); one line at the top of the view ("Ready: HLTV demo, 48 rounds (2D and 3D)", "Ready: POV demo, 23 rounds", **Details** for the list), closing itself after 6 s, when everything loaded with nothing to say, a note that needs nothing done (custom models, extra bytes after the end, a joined map) as a short tail on the line ("Ready: HLTV demo, 27 rounds (2D and 3D) · custom models") and its row under **Details**; with a button, a warning, a map switch whose other maps played a minute or more in all (under **Details** below a minute; every map but the one shown, added up) or a POV demo's anti-wallhack note ("It seems the server used an anti-wallhack plugin. Click ! on the **See through walls** button below to know more."), only those rows, staying until closed, the rest under **Details**; the split-map note whenever a file ends before anyone won or starts late, with **Join parts…**: on the card, kept open, when another part is in the folder, and only under **Details** when none is, its **Join parts…** opening the Join card's picker (Sujan, 19 Nov 2026; up to then the map switch always kept the card, the split-map note showed only with another part in the folder, and a POV demo had "His view only, in 3D" and the anti-wallhack note as one short line); with no other part found, the note in neutral words ("This recording ends at 15:15 with no winner. It may have been a draw, or the recording may have stopped early. If the rest of the map is in another file, **Join parts…** adds it, …", "This recording starts partway through the map.", or both; Sujan, 20 Nov 2026), and a joined map's note with each part on its own line (Sujan, 20 Nov 2026); the can't-play card in plain words, the file's detail in **Copy debug info**, its one button and its closing going back to the start screen.
- Item 3: one set of wallbang words and one time format: **Wallbang**, **Partial wallbang** and **Wall damage** (STRICT WB or WALLBANG, LOOSE WB and DAMAGE before) in both lists' tags, the filters (All, Wallbang, Partial, Wall damage), the tooltips, the kill markers and their legend, the death banner and **Copy list**; times as "R23 1:18" ("R23 C4 0:16" after the plant) in the Kills and Wallbangs lists and the timeline's tooltip, the demo time on hover and in **Copy list**; the "Times: …" line is gone. In the Wallbangs tab the filters are one dropdown with each count in it ("Wallbang (17)"; a filter with nothing in it can't be picked), with **Copy list** on the same row, copying what the filter shows (the file name line, then the rows shown, in the list's order), and "Checking N from the shooter's eye…" on a line under that row while the check runs (Sujan, 17 Nov 2026; four buttons up to then, and **Copy list** copied every wallbang and every wall damage row whatever the filter).
- Item 4: the view's options in one place: one strip at the bottom left in 2D, 3D and POV (**Names**, **Grenades**, **Kill lines**, **See through walls** but not in 2D, **Reset view** but not in POV, then **View settings**, opening upward, with only the rows the view uses, so **Interface size** is in 2D too); **Vanilla** is **Hide all overlays**, with the same behaviour; the camera bar at the top left keeps the cameras and the player arrows, and isn't there in POV.
- Item 5: a **Radar** row replaces **3D + radar**: the header's switch is 2D | 3D; **Radar**, in **View settings** in 3D for HLTV demos, puts the 2D map in the corner, saved with the view's settings; a saved 3D + radar opens as 3D with **Radar** on. A radar label that would run off the right edge goes to the left of the dot.
- Item 6: the Kills tab lists the whole match in HLTV demos too, by round, with the round bands of POV demos: the rounds the Rounds tab shows (with **Show N uncounted rounds**, the ones that don't count on "Not counted" bands), and the round playing now always, its band highlighted, even when it doesn't count; at a new round its band comes to the top, and a click on a row leaves the list where it is. The round playing now is shown by its band alone, in POV mode too: its rows have no tint of their own, so the clicked kill (strong tint and bar) and a kill playback is passing (the light tint) are the only states a row shows (Sujan, 17 Nov 2026: a row both in the round playing and passing took the lighter style, and read less highlighted than its neighbours).
- Item 7: one **Full screen** button: it uses Theatre mode as before (F), shows its on state instead of renaming itself to "Exit full screen"; Theatre mode's own button is gone, T still fills the window without full screen.
- Item 8: the bottom bar: one group of controls centred in it (previous round, back, play, forward, next round, the time, **Match** | **Round**, the volume, the speed), with **Help** alone at its right edge, in Full screen too (Sujan, 19 Nov 2026; the speed button at the right edge up to then); one speed button showing the speed ("Speed 1×", Sujan, 17 Nov 2026; "1×" before), one width at every speed, opening the six above it, [ and ] as before; the timeline's range as a two-part switch, **Match** | **Round**; the **Heatmap** control's side and range only while it's on, the 2D map still ending above the controls; "Press ? for keyboard shortcuts" in the view for the first three demos only.
- Item 9: **Shortcuts** is **Help** (**Help ?** in the bottom bar, the ? key, and a **Help** link in the start screen's footer): three parts, Keys; Colours and marks (the kill markers and the timeline's rounds, kill bars, diamonds, triangles, gaps, pauses and playhead); About (the version, What's new, Source on GitHub, Report a bug, **Copy debug info**). F and T, and the **Full screen** tooltip, each said on their own.
- Item 10: a quieter Join: the Rounds tab asks "Is this map split over two or more demo files?" only when the demo looks unfinished (no winner at the end, or the load card offered to join), otherwise a small **Join parts…** link ends the list; in the Join card one verdict line ("In the order they were recorded: 16:09, 17:24, 17:40. The rounds agree."), the checks that pass and the notes folded behind it, opening with a link at its right, "Show N checks" / "Hide checks" (Sujan, 20 Nov 2026; a ▸ up to then), warnings always in full, and an order that differs from the recording times in the file names a warning with **Use the recorded order**, the only button for that order when it's also the one the rounds support (Sujan, 19 Nov 2026), the gold one, in the "This order doesn't add up" box beside **Keep my order** when that box shows (Sujan, 20 Nov 2026), the verdict then without its green tick (Sujan, 19 Nov 2026: the "2 checks pass" line of 17 Nov misled him, the wrong order of Na`Vi vs SK, Inferno, ESWC 2011 showing 3 passes and the right one 2); one name for the action, **Join parts**, on the load card's button, the Rounds tab's question and link, and the card's own.
- Item 11: kill details lead with the summary line, then one row per hit (damage, body part, through a wall or in the open); "Earlier:" is one line, "75 HP lost before this fight", that opens the list on a click; the time column says "0.51 s before"; the * note is hover text on the starred word.
- Item 12: the start screen's words and demo list: the headline "Play CS 1.6 demos in your browser" and the tagline say HLTV and POV demos; step 2 in one sentence, then its protocol line, "HLTV or POV demos both play (Protocol 47 & 48 supported).", with no **More** (Sujan, 19 Nov 2026; behind **More** up to then); the no-demos message ends "…or open one from anywhere with the option below.", the headline full size there, shrinking to one line only with a demo list to make room for, and the protocol line's bracket, "(Protocol 47 & 48 supported).", never broken across lines, moving whole to the next line when it doesn't fit beside the button (Sujan, 20 Nov 2026); step 1's text as wide as step 2's description, the two lined up on the right, and each path in a box like a code block, in the computer's own fixed-width font, with a copy icon at its top right that shows "Copied" for a moment (Sujan, 20 Nov 2026; a **Copy** link after the path up to then); the drop line is about .dem files, the overview pair in Help; the long "Found 38 maps, …" line is gone (the folder row says how many demos); once a folder is picked the heading is one line and the list takes the room; each demo row has its name and the file's date, the size on hover; **Clear saved files** is **Delete saved files**, its tooltip saying the folder closes until it's picked again, its second click stating the size.
- Item 13: the Players and Rounds tabs: the Players tab's digits under a **Key** heading, a dead player's skull beside his name, the note one line ("Kills and deaths from the kill feed, live rounds only."), the rest in Help; the Rounds tab with a heading row (Round, Won by, Score and Length) and the switch for the rounds that don't count at the top of the list, **Show N uncounted rounds**, only when there are some (Sujan, 19 Nov 2026; **Show warmup, restarts and idle rounds** at the end of the list up to then), and under it, small and grey, "(warmup, restarts and idle rounds, like time-outs)", the tooltip and Help saying the same (Sujan, 20 Nov 2026).
- Item 14: a thinner header: the demo type first, "HLTV demo" or "POV demo", always in view (Sujan, 19 Nov 2026), then the map and the demo's length, then the file name, not cut at 1512 px and in full on hover; the spectator count is only in the Tab scoreboard's footer.
- Gender-neutral words for every player: victims and killers in the **Wallbang**, **Partial wallbang** and **Wall damage** tooltips, kill details ("the health the victim had left"), **Copy list** ("part of the victim in view") and the **Glow on hits** tooltip; and the player whose demo it is everywhere the viewer talks about them: "The player's kills and deaths" in a POV demo's Kills tab, "The player held Tab here" on the Tab scoreboard, the flashbang and Crosshair rows of **View settings**, the **Wall damage** tooltip in **POV mode** and the load card's line for a POV demo without the player's view ("His kills and deaths", "He held Tab here" up to then); the **!** note: "To stop wallhacks, the server shows the player (whose POV you're watching) an enemy only when that enemy is about to come into view. So **See through walls** won't work as intended until the player is dead."
- Every demo opens on the Rounds tab; up to then the last tab used carried over.
- The **Wall damage** tooltip: "Wall damage: hits through cover that didn't kill".

### Fixed
- A click on a kill with no player killer (a fall or a drowning, killed by the world) or a suicide (a player's own grenade) follows the victim; it followed no one up to then (Delpan's fall at R48 of SK vs Na`Vi, Train, DreamHack Winter 2011).
- No Tab scoreboard over the start screen: a POV demo's recorded one ("The player held Tab here") stayed there after **Open another demo** while paused on a Tab hold, and so did one held by hand in any demo; it goes whenever the start screen shows and comes back with the demo.
- A remembered join keeps each part's size: opening a part with another part missing or of another size opens the file on its own, forgets the join and says so on the load card ("This file was joined with <other names> before. <name> has changed, so it opened on its own.", or "<name> isn't in your Half-Life folder, …"); up to then the names alone decided, so different files with the same names were joined.
- The Join card warns when a part is byte for byte another part under another name ("Part 2 is the same recording as part 1, under another name"), with **Remove part 2**, and **Join parts** stays off until it's removed; up to then the copy joined, its rounds counted again.

### Added
- A click on a kill mark in the timeline does what a click on that kill in the Kills tab does: a few seconds before it, the killer followed in **Player's eyes** (the victim with no player killer), playing, the kill marked; and the side panel goes to the Kills tab, the kill's row and its details in view; in **POV mode** it only jumps a few seconds before the kill and plays; the tooltip's test, the nearest kill within 6 px; a drag still moves the playhead, and a click on empty space moves it alone, as before. Help's line on the timeline's kills says so.

### How it was tested
- The full test run on a3f987c (17 Nov 2026): the eight checks, `pov_feedback_check.py`, `pov_mockup_round_check.py`, `light_check.py` and `theatre_test.py` at five window sizes pass (three checks and two Theatre sizes after a rerun alone: timing under load); `ground_truth_check.py` 233 kills and 46 scores and K-D, 0 mismatches.
- The ten checks the changes of 19 and 20 Nov 2026 touch, on 475dba0 (20 Nov 2026): pass, `theatre_test.py` 42 of 42 at all five sizes; `pov_mockup_round_check.py` after its own step count was fixed (13 steps since 19 Nov).
- On the release's last commit (5b03efc, 20 Nov 2026): `ground_truth_check.py` 233 kills and 46 scores and K-D on 56 demos, 0 mismatches, the same 9 known gaps; `late_kill_timing_check.py` passes.
- Every change looked at in the headless page on Sujan's demos, and judged by Sujan in Chrome on the Mac on 19 and 20 Nov 2026.
- Full log: `tests/logs/0.27.0.md`; screenshots on `screenshots/0.27.0`.

### Discussed, not changed
- The round box at the top left covers a player's name label in **POV mode** (BAJRANG || ROULETTE in the GP Tourney POV, R1 freeze): the same on 0.26.31, for later (IDEAS.md, **The round box covers a player's name in POV mode**).
- For after this release, each on its own branch from main: the 3D batch (the POV radar solid for everyone, the planted C4 as the game's model, the sky, the light at gamma 3 and brightness 2, **Fixed light** for models), the Join batch (up to 5 demos picked at once, parts ordered from inside the files, a warning for a part that starts from 0:0 after one that already played rounds) and walle and GeT_RiGhT read as one person (IDEAS.md).
- When the recorded order itself doesn't add up, the "This order doesn't add up" box keeps the rounds' order as its gold button, with **Use the recorded order** a plain one beside it (not met in the test demos).
- A byte-for-byte copy of the open demo in `cstrike` under another name is still offered as its other part on the load card; the Join card then warns, and **Join parts** stays off.
- `theatre_test.py` still exits 0 when a step fails; its "N of M passed" line is what counts (IDEAS.md, **theatre_test.py exits 0 when a step fails**).

## Known limits
Moved to [LIMITS.md](LIMITS.md) on 30 Oct 2026; release entries below still say "Known limits" for that list.

## 0.26.31 (2026-11-12)

The 3D picture's contrast, item 11 of Sujan's POV mode feedback of 11 Nov 2026, as in `docs/contrast-curve-mock.jpg`'s middle column (Valve's defaults), with the two things the mockup left out, from Xash3D's R_EntityDynamicLight: the sky light and the light's direction (Sujan's decisions and his go, 12 Nov 2026, `DECISIONS.md`). Built as Xash3D FWGS builds it (commit 707596f): the tables (`engine/client/gamma.c`), the lightmaps (`ref/gl/gl_rsurf.c`), the light on models (`ref/common/ref_light.c`, `ref/gl/gl_studio.c`); the sky from ReGameDLL's light_environment (`regamedll/dlls/lights.cpp`). On feat/contrast, from origin/main (0.26.30) with notes/ui-review folded in.

### Changed
- The 3D picture uses Valve's defaults for everyone, with no setting: gamma 2.5, brightness 1, texgamma 2, lightgamma 2.5 and `gl_overbright` 1. Each texture goes through texgamma as the game loads it (not the masked ones, fences and grates), each lightmap through the game's light table, drawn at 4/3; water is its texture alone, as in the game. Up to 0.26.30 the map was each texture times twice its lightmap, at most 1.8, then to the power 0.85, which made darks darker and brights brighter than the game (SAS skins, Korfez's walls).
- Players, their guns, bodies, shells and his gun in **Player's eyes** and **POV mode** are lit as the game lights them: by the lightmap under them, from the direction its brightness slopes away, or by the sky's colour from the sun's direction when the line from them toward the sun reaches the sky; 90% from that direction, the rest all round, through the same light table, per vertex. So a model in a dark corner is dark, as in the game (Sujan, 12 Nov 2026). Up to 0.26.30 every model had the same light everywhere. Model skins go through texgamma too.
- **Team colours** keeps that even light, so its red and blue stay clear in the dark: it isn't in the game.

### Added
- The reader keeps the sky's colour and direction from the server's movevars (`sky`); without them the map's light_environment gives them, as ReGameDLL sets them.

### How it was tested
- The light tables against Xash3D's own test tables for BuildGammaTable (two sets of settings): every entry the same; the shader's curve the same as the table at every entry. The sky from movevars on 8 test demos against their maps' light_environment: within 2 a channel, the directions the same.
- The six moments of the mockup drawn by the build: the map within 0.1 to 0.4 of 255 on average of the mockup's middle column (the SAS model in light 16.8, the camera a few units off); no page errors. 2 µs a model for the light, on de_train, de_dust2 and de_korfez32.
- `light_check.py` (new, 12 s): fails on 0.26.30, passes.
- The full test run passed (7 minutes): the eight checks, `light_check.py`, `pov_feedback_check.py`, `pov_mockup_round_check.py`; `ground_truth_check.py` 233 kills and 46 scores and K-D, 0 mismatches; the wallbang picture count the same as 0.26.30 for every kill drawn (41 on SK vs Na`Vi, Train, 19 on the GP Tourney POV); the reader the same on all 79 demos but for the new `sky`.
- Full log: `tests/logs/0.26.31.md`; screenshots on `screenshots/0.26.31`.

### Discussed, not changed
- Xash3D also takes a model's light from doors and other brush entities, and from the ceiling when the floor gives none (`r_lighting_extended`, its own setting, on by default); the viewer reads the world under the model only, as the game does.
- The gun flash's light on models and walls (dynamic lights) stays out, as before (`LIMITS.md`).

## 0.26.30 (2026-11-11)

Sujan's POV mode feedback of 11 Nov 2026, items 1 to 10 in one batch, as in `docs/pov-scoreboard-radar-flashbang-mock.jpg`, approved by Sujan the same day with his answers (`STATE.md`, Decisions). Sujan signed **POV mode** off the same day. Drawn and tested on the GP Tourney POV of Team Guardians vs Lanka Dahan, Mirage, Match 8, 25 Oct 2026, recorded by BAJRANG || forgotteN_.

### Added
- The game's radar in **POV mode**, top left, from `cstrike/sprites/radar640.spr`: the see-through one (cs16-client's default) for everyone, sized like his HUD, turning with his view; his living teammates from his snapshots and the server's Radar messages, the bomb carrier red, the dropped or planted bomb flashing on a T's radar; no enemies. The round pill and **View settings** sit under it.
- Flashbangs in POV demos: **Flashbang dot** (a white dot under the crosshair, 18 px, with a thin dark ring) and **Flashbang whiteout** in **View settings**, both off by default, fading as his screen did, from the white ScreenFades the server sent him or a teammate he watched in first person. The whiteout covers the 3D view and the kill feed; his HUD and radar are added over it, so they vanish at full white and show faintly as it fades, and the spectator bars and the plant and defuse bar's background are laid over it at 60% black, so at full white they show grey, the bar's orange frame and fill added onto them, as cs16-client draws them (Sujan's checks in POV videos, 11 Nov 2026, and his answer of 12 Nov 2026). A fade ends where the server cleared it.
- Latency in the Tab scoreboard, per player and each team's average, from the server's ping messages; in a POV demo the values from his last Tab hold, none before his first.
- His **Crosshair** row in **POV mode**: From config.cfg (the default), Small, Medium, Large; the colour always from config.cfg.

### Changed
- **POV mode** signed off: POV demos always open in it; the setting, its load summary line and its **Turn on POV mode** button are gone.
- The Tab scoreboard in the game's look, for every demo type: one panel at 60% black with a thin tan border, the server's name and orange headings, the leading team on top, team rows with players, score and average latency, Dead, Bomb or Kit in the game's word column, his row lit in **POV mode**, Spectators under an orange heading; the # column only in an HLTV demo with 10 players or fewer listed.
- His HUD and crosshair are added onto the picture, on their own layer (`mix-blend-mode: plus-lighter`), as the game draws them, so bright floors no longer swallow the faint digits.
- A POV demo's Kills tab: each round a band set apart from the rows, with his side that round; no kill details, a click only jumps to the kill. The anti-wallhack note's new text, in the load summary's line too.

### Fixed
- A POV demo's Kills tab no longer goes back to its top at every round change or after a click on a kill in another round: a new round's band comes to the top, and the list stays where it is for a round with no kill or death of his and after a click.
- The reader reads the server's ping messages as 5, 12 and 7 bits per entry, as ReHLDS writes them (8, 8 and 8 up to 0.26.29: the same 25 bits, thrown away).

### How it was tested
- `pov_feedback_check.py` (new, 25 s) fails on 0.26.29 and passes (the spectator bars' item also fails on the first build, ecd7cf0, and the plant bar's on 5079ff9); `pov_reopen_check.py`, now a POV demo, an HLTV demo and the POV demo again, fails on 0.26.29 and passes; `pov_mockup_round_check.py`, `demo_search_check.py` and `prefs_check.py` updated and pass.
- The full test run passed (10 minutes): the eight checks, `pov_feedback_check.py`, `pov_mockup_round_check.py`; `ground_truth_check.py` 233 kills and 46 scores and K-D, 0 mismatches; `compare_all.sh` 78 of 78 identical against 0.26.29, and the reader identical on the 70 HLTV demos but for the new latency.
- Full log: `tests/logs/0.26.30.md`; screenshots on `screenshots/0.26.30`.

### Discussed, not changed
- The ScreenFades that aren't white in the POV test demos are the server's clears (black, alpha 0, 0.001 s; ReGameDLL observer.cpp and player.cpp), not the fade to black at death, as Claude reported before the mockup: they end 42 of the GP Tourney POV's 70 white fades early, so the viewer keeps their times as ends and draws nothing black.
- The 3D picture's contrast (item 11): for later, separate from this batch (Sujan, 11 Nov 2026).
- The scoreboard may cover the kill feed, as in the game (Sujan, 11 Nov 2026). The plant and defuse bar, first built wholly under the whiteout (approved 11 Nov 2026), has its background laid over it since Sujan's answer of 12 Nov 2026.

## 0.26.29 (2026-11-11)

The POV mockup round, all six items in one batch, as in `docs/pov-mockup-round-mock.jpg`, approved by Sujan on 11 Nov 2026 with his answers and his checks in the game (`STATE.md`, Decisions). Drawn and tested on the GP Tourney POV of Team Guardians vs Lanka Dahan, Mirage, Match 8, 25 Oct 2026, recorded by BAJRANG || forgotteN_.

### Added
- **POV mode**'s HUD as the game draws it, from cs16-client: every number rests faint (100 of 255) and lights up on a change; health and armour dim back over 5 s, health red at 25 or less and always bright at 15 or less; a change of money shows the game's own + or − with the amount over the balance, green or red, fading over 5 s; the ammo lights up on each shot; the round timer flashes red at 20 s or less.
- The red arcs round the crosshair that show where a hit came from (`valve/sprites/640_pain.spr`), from the server's Damage messages, which the reader keeps now: front, right, rear or left, all four within 50 units, gone within 0.3 s.
- The plant and defuse bar, from BarTime and BarTime2, over his HUD and over the spectator view while he watches the planter or defuser in first person: the server sends it to both. A spectator who starts watching partway gets it at the percent the message gives (Sujan, 11 Nov 2026).
- His Tab scoreboard: the scoreboard opens by itself while he held Tab in his game (his "+showscores" and "-showscores"), short taps included, with "He held Tab here" (confirmed in the game by Sujan: a POV demo shows it, an HLTV demo doesn't).
- A ! on **See through walls** on a server that held enemies back: a click shows the anti-wallhack note at the top middle, under the other notices, until its × or another click; the load summary says it once.

### Changed
- What each kind of demo offers, as one list (`demoOffers`): a POV demo in **POV mode** opens in 3D, with no 2D, 3D and 3D + radar switch and no **Reset view**, and the 2D or 3D picked for HLTV demos stays as it was; the load summary says "Only his own view, in 3D". **View settings** has no **POV mode** row with an HLTV demo open.
- The Kills tab of a POV demo lists his own kills and deaths for the whole match, by round, the round playing now highlighted; its Wallbangs tab is gone on a server that held enemies back, and lists only his own wallbangs otherwise (Sujan, 9 Nov 2026).
- In **POV mode** notices such as "Stopping at 16" sit at the top middle, stepping down below the kill feed while one of its rows would reach them (Sujan, 11 Nov 2026: the widest rows reach past the middle at 1280x720), and "Press ? for keyboard shortcuts" is hidden, as in 2D and Theatre mode, so it doesn't jump with the feed (Sujan, 11 Nov 2026; **Shortcuts ?** stays in the bottom bar). The anti-wallhack note no longer shows over his health and armour when **See through walls** is switched on.

### How it was tested
- `pov_mockup_round_check.py` (new, 20 s) fails on 0.26.28 (8 of 11) and passes; it includes the notices against the kill feed at its widest, at 1512x982 (Auto and 115%) and 1280x720, and the shortcuts line staying put while kills come in.
- The eight checks pass (5.1 minutes); `demo_search_check.py`'s POV kill details now open his own death, since the Kills tab lists only his. `ground_truth_check.py`: 233 kills and 46 scores and K-D on 56 demos, 0 mismatches, the same 9 known gaps.
- 78 demos against 0.26.28: `compare_all.sh` all identical (3.9 minutes); the reader (`reader_compare.mjs`) identical on the 70 HLTV demos, the POV demos only adding the hits on him, the bars and his Tab presses.
- Full log: `tests/logs/0.26.29.md`; screenshots on `screenshots/0.26.29`.

### Discussed, not changed
- cs16-client's `MsgFunc_BarTime2` sets the bar to duration × percent / 100 (3 × 59 = 1.77), which its drawing turns off as over 1, or starts empty below 1; the viewer follows the message's meaning (Sujan, 11 Nov 2026), not seen in the game, since the one demo that would show it longest, Match 5, can't be played there.
- The 20 HP and 58 armour at R8 1:29 of the GP Tourney POV are real: four hits from R8 1:38 to 1:31 after the reset to 100 at the round's start, not a value left over from R7.
- The GP Tourney POV holds 687 Tab presses, 684 of them on de_mirage_32; the other 3 are in its last 18 s on de_train32, which the viewer doesn't play.

## 0.26.28 (2026-11-10)

The POV bug batch, from Sujan's POV mode feedback of 3 Nov 2026 and his go of 10 Nov 2026 on Claude's report of that day (`STATE.md`, Decisions; no mockup). A new test demo: the GP Tourney POV of Team Guardians vs Lanka Dahan, Mirage, 25 Oct 2026 (`forgotten-de_mirage-2026.dem`, `tests/DEMOS.md`).

### Fixed
- Turning **POV mode** on or off with a POV demo playing, or opening another demo after a POV demo, no longer throws in the 3D view: POV mode's state went with the new demo for the moment between it replacing the old one and the overview loading. On 0.26.16 that froze the 3D view for good, its HUD's round timer with it, which is the 0:50 against 0:58 Sujan saw: the two clocks agree at every second.
- The teams of a POV demo: two groups of players join only when, over all their pairs, rounds on the same side outnumber rounds apart, the same answer for any order the players come in; each pair is counted under one key. On 5 of the 8 POV test demos everyone was in one team; on the GP Tourney demo the teams read BAJRANG and Guardians, 14 each, and the clan tags come off the names. HLTV demos read exactly as before.
- In a POV demo a restart starts a new round, so a run of restarts is no longer one round with its sides from before the last one (the GP Tourney demo gave a team a win on T and on CT in one half).
- In a POV demo, the rounds before the first stretch between restarts with 4 or more real rounds don't count: they were played before the match (Sujan, 10 Nov 2026). The GP Tourney demo reads 16:7 for Team Guardians in 23 rounds, halves 12-3 and 4-4, as the fixtures page has it; the Rounds tab says "before the match" on the others.
- Names, chat and the admin's text are read as UTF-8 when they are ("Sτriкy~", no longer "SÏriÐºy~"); a name the server cut partway through a letter keeps its whole letters and drops the cut one; bytes that aren't UTF-8 otherwise read as before.
- The Tab scoreboard in **POV mode**: his own HP from his HUD; no HP column on a server that sends no teammate's health; the players his game didn't receive no longer read dead; no opponent's HP.

### Changed
- The Tab scoreboard lists everyone under the side he's on at that moment, as the game's does, in every demo; each side headed by the team with most of its people on it at that moment, with that team's score, the round's team only on a tie (Sujan, 11 Nov 2026). A team's player the demo gives no side stays under his team's side, dead or alive from the kill feed; Spectators are people never on a team. On HLTV demos that differs from 0.26.27 only for a few seconds at a half's team swap or a reconnect, and on 3 demos: two players never in a team (an older bug), a slot with no player, and a player the demo has on the other side for one round (`tests/logs/0.26.28.md`). A slot's stand-in person no longer doubles the player in it, and a slot with no player isn't listed.

### How it was tested
- `pov_reopen_check.py` (new, the eighth release check, 16 s) and `pov_teams_check.py` (new) fail on 0.26.27 and pass. The GP Tourney demo in `tests/expected/` (16:7 in 23, halves, team names; `ground_truth_check.py` reads `pov` and `teams` now).
- The eight checks pass (5.5 minutes); `ground_truth_check.py`: 233 kills and 46 scores and K-D on 56 demos, 0 mismatches, the same 9 known gaps.
- 78 demos against 0.26.27 (`compare_all.sh`, 3.6 and 4.9 minutes): the 70 HLTV demos the same score, rounds, team names, K-D, wallbangs and damage rows; the POV demos' changes checked against the server's round-end messages and TeamScore; the Tab scoreboard by side, every second of every demo; every non-ASCII name.
- Full log: `tests/logs/0.26.28.md`; screenshots on `screenshots/0.26.28`.

### Discussed, not changed
- The round pill and the POV HUD's timer: no clock was wrong (the frozen view above).
- The GP Tourney's match start ("Tourney War Config Has Been Loaded") isn't read: the first-stretch rule above covers it (Sujan, 10 Nov 2026), and reading it would make 0.26.19's same-sides restart rule drop rounds at its two one-round restarts.
- Voice, report only: Speex in all 8 POV demos, and no voice message from the recorder's slot in any, empty or not; Xiph's libspeex (3-clause BSD) would be the decoder. "Player only" dropped for now (Sujan, 10 Nov 2026).

## 0.26.27 (2026-11-09)

Batch A, the shot feedback, from Sujan's answers of 8 and 9 Nov 2026 on Claude's plan and the mockup (`tests/logs/gun-flash-report-2026-11-09.md`, `docs/gun-flash-shells-blood-mock.jpg`; no second mockup).

### Added
- The gun flash, from the game's own sprites in the Half-Life folder, for one frame at each shot, as each gun's shoot animation names it. From behind and on every other player it sits at the gun model's muzzle, or, for the M4A1, the Scout and the M3, whose gun models have no muzzle point, mid-gun at the hand, as Sujan saw the silenced M4A1 do in the game. In **Player's eyes** it's the gun in hand's own: the silenced M4A1 and USP and the TMP keep their small one at the silencer, and a sniper shot from the scope has none. The Scout has one like every gun (Sujan, in the game).
- Shells in **Player's eyes** and **POV mode**, from the gun's right side thrown to the left, as the game ejects them: falling, bouncing on the map, gone after 2.5 s, each with its landing sound. The AWP's, Scout's and M3's come from the server's own message, a moment after the shot. None from behind (Sujan, 9 Nov 2026).
- Blood puffs where the server marked a bullet's hit (its blood sprite, at the exact point), drawn as the game draws them: a red puff over a quarter second and drops thrown out. A body hit through armour has none, as in the game.
- **Vanilla** keeps all three, the game's own look (Sujan, 8 and 9 Nov 2026).

### How it was tested
- `demo_search_check.py`, 10 new checks on SK vs Na`Vi, Train, DreamHack Winter 2011 (the gun flash from behind for the AK-47, AWP and silenced M4A1, one frame, with **Vanilla**; in **Player's eyes** the silenced M4A1's, none from the scope; shells to the left in **Player's eyes** only; a puff at every blood point of a round; no error), failing on 0.26.26.
- 77 demos against 0.26.26: the same scores, K-D and wallbangs. `ground_truth_check.py` and the seven checks pass. **POV mode** on Match 1 CT. Full log: `tests/logs/0.26.27.md`; screenshots on `screenshots/0.26.27`.

### Discussed, not changed
- Left out, parked (IDEAS.md, "Kept for later", **The rest of the shot feedback**): a helmet headshot's sparks and the blood stream on a bare headshot, which the demo has; the gun flash's short light; shells from behind, until Sujan sees one in the game.
- The client rebuild reads the server shell's offset with `fabs` of the yaw (cs16-client `MsgFunc_Brass`); the viewer takes its sine and cosine, which put the shell 9 units to the player's right and throw it left, as every other shell in first person.

## 0.26.26 (2026-11-09)

From Sujan's answers of 8 and 9 Nov 2026 on SK vs EYESports, Inferno, Arbalet Cup Europe 2009, and his go on Claude's measurement (`tests/logs/awp-one-bullet-2026-11-09.md`).

### Fixed
- An AWP or Scout kill with no shot recorded counts one bullet in the wallbang finder's damage rule (Sujan, 9 Nov 2026): neither gun fires twice in the rule's 0.6 s, and a demo can lose the fire event when the killer switches weapons right after the shot. ED1KASDDSA's AWP kill on face (R24 1:22, a switch to the flashbang) read STRICT WB on 100 HP, where one AWP body hit through that concrete wall does at most 71; it's a normal kill now. The rule leaves a kill alone when the recording skips there, or when the server marked a hit on the victim earlier in the 0.6 s before the kill: for that the reader now keeps where the server marked each bullet's hit on a player (a blood sprite, or a helmet headshot's sparks). On the 77 test demos two more listed wallbangs become normal kills: hee on Tentpole (SK vs eSTRO, Train, WCG 2008, R15 1:30) and Sunde on NEO (mTw vs MYM, Dust2, EM3 Global Finals 2009, R14 0:55), both AWP body hits on 100 HP.

### How it was tested
- Measured before building on a copy of 0.26.25, the rule on and off in one page: on the 77 demos 3 listed wallbangs leave the list and no damage row changes; this build gives exactly the same on all 77.
- `demo_search_check.py`, 3 new checks on SK vs EYESports (the kill on face, walle on XEK and RobbaN on ED1KASDDSA still strict, the hit points read), 2 failing on 0.26.25. `ground_truth_check.py`: 0 mismatches, the same 9 known gaps. The seven checks pass. Full log: `tests/logs/0.26.26.md`.

### Discussed, not changed
- walle on XEK (R26 1:33) and RobbaN on ED1KASDDSA (R28 1:04), AK-47 sprays from banana, stay STRICT WB: `FireBullets3` jumps the bullet forward by its penetration power after each surface with no thickness check, so a wall's thickness doesn't stop it (Sujan, 9 Nov 2026). Their 903 and 606 units are the crosshair line without the recoil, running into the ground; on the bullet's line each crosses one wall, 212 and 162 units along it.
- The thickness shown measured on the bullet's line (the recorded aim plus the recoil and spread each fire event carries) stays out: parked with letting the bullet's line decide wallbangs, the two settled together (Sujan, 9 Nov 2026; IDEAS.md, "Kept for later").

## 0.26.25 (2026-11-08)

From Sujan's batch of 8 Nov 2026 on SK vs AGAiN, Train, Arbalet Cup Europe 2009, and his answers the same day to Claude's report (`tests/logs/sk-again-report-2026-11-08.md`).

### Fixed
- A skip across a round restart with only 1 or 2 players alive is found (Sujan, 8 Nov 2026): at a round start, a kill arriving in the snapshot where everyone appears at the spawns is the sign of it. SK vs AGAiN jumps from R3 0:14 into R4's freeze time at demo 14:10; the timeline marks it, "Recording skips here" shows, and face's kill on taz, judged from R4's spawns, is no longer STRICT WB at "R3 freeze 0:10": it reads R3 0:14 and leaves the Wallbangs tab. 13 more skips on 12 test demos, all across a restart; 4 listed wallbangs leave the list.
- Kill details on a skip across a restart count the health that arrives with the skip in the round before it, with no source, and the killing bullet says the recording skips here (Sujan, 8 Nov 2026): taz reads "−27 at 0:14, source unknown" in place of "−95 at freeze 0:10". With it, a player who ended a round low or dead on such a skip starts the next round from 100, so his first hit there is found (3 kills' numbers change).
- The kill feed is wiped when a new round starts, as in the game (Sujan, 8 Nov 2026, checked in the game): Jimmy's kill on kubenB at R4 1:15 no longer shows at R5 freeze 0:09.

### Changed
- A team whose part of the file name runs on past the clan tag all its players share reads the tag: "SK_vs_AGAiN_ArbaletEU" read "AGAiN ArbaletEU", now AGAiN (Sujan, 8 Nov 2026). Known teams keep their full names (Natus Vincere, SK Gaming); no other test demo's names change.

### How it was tested
- `demo_search_check.py`, 5 new checks on SK vs AGAiN (the header, the skip and its note, the kill, its kill details, the kill feed), all failing on 0.26.24.
- 76 demos with their maps, 0.26.24 against this build: every name, skip, listed wallbang and burst that changes is in the log. `ground_truth_check.py`: SK vs AGAiN added (walle on Neo, a known gap). The seven checks pass. Full log: `tests/logs/0.26.25.md`.

### Discussed, not changed
- walle on Neo (SK vs AGAiN, R18 1:06) stays STRICT WB, a known gap like THREAT on LoordB: hidden at the shot, in view 0.1 s back, as walle's eye moved 5 units (Sujan, 8 Nov 2026).

## 0.26.24 (2026-11-08)

From Sujan's report of 8 Nov 2026 on 0.26.23 and his answer to Claude's report of the same day (`tests/logs/leg-heights-2026-11-08.md`).

### Fixed
- A damage hit whose damage points to a leg is judged on lines to five heights on him, from his feet to his hips, in place of one at the knee; it's in the open when any of them is clear (Sujan, 8 Nov 2026). dsn's AWP hit on Edward-FoCuS (Na`Vi vs fnatic, Train, IEM4 final, R14 1:31) took 82, exactly a leg in the open at 1782 units, with him mid-jump and only his feet and shins in view under the train car; the knee line ran 2 units inside the car's underside, and the hit was a DAMAGE row. It's in the open now, leg* in kill details, white in **Damage numbers**.

### How it was tested
- `demo_search_check.py`, 1 new check on Na`Vi vs fnatic, Train, IEM4 final (dsn's 82), failing on 0.26.23.
- 75 demos with their maps, the change on and off in one page: 8 hits move to the open, DAMAGE rows 620 to 617, one wallbang kill's numbers lose a hit, no wallbang kill changes.
- `ground_truth_check.py`: Na`Vi vs fnatic, Train, IEM4 final added (16:13, navi.gg); 232 kills and 44 scores and K-D on 54 demos, 0 mismatches, the same 8 known gaps. The seven checks pass. Full log: `tests/logs/0.26.24.md`.

### Discussed, not changed
- THREAT's two M4A1 hits of 21 at R2 of the same demo, on Edward-FoCuS (1:31) and cehe4ka (1:32), move to the open too: their damage is a leg's in the open, and his feet were in view; on a player without armour it could also be a body hit through a wall, which the damage can't tell apart. Sujan checks them in the game (IDEAS.md, **By-eye round**).
- At the snapshot 0.1 s before the hit, where the 3D view draws him, Edward-FoCuS was 14 units lower and the knee line was clear; the finder keeps judging at the shot (Sujan, 1 Nov 2026).

## 0.26.23 (2026-11-08)

Built from the approved mockup, `docs/dialogs-mock.jpg` (Sujan, 8 Nov 2026), with his two changes.

### Changed
- Every dialog and card has one structure (Sujan, 8 Nov 2026): a header with the title, one line and the close button; the body; a footer with any note on the left and the buttons on the right, the main one last. Spacing in steps of 4, 8, 12, 16 and 24, corners of 10, one rule above the footer and none between the sections. The coloured bar on a header gives way to an icon beside the coloured title (✓, !, ✕), and the line under the title is quieter.
- The Join card: the parts in one bordered list; "This order doesn't add up" a rounded box inside the card with its two buttons, no longer running into the footer (Sujan's point 3); the folder row its own dashed box; **Add another part…** on the footer's left, **Cancel** and **Join them** on the right.
- The can't-play card ends in **Close** and **Open another demo**, the main button, which goes back to the demo list (Sujan, 8 Nov 2026), in place of "Stays open until you close it".
- The shortcuts list closes with its × like the other dialogs; the version, What's new and Report a bug, **Copy debug info** and **Close** are in a footer that stays in view while the list scrolls.
- **View settings** in three groups, On the view, Picture and Demos recorded by a player, with today's row height (Sujan, 8 Nov 2026) and the lists and buttons in one column: 371 px tall at a 1512x982 window (336 before), 440 at the largest **Interface size**, inside the window.

### How it was tested
- `demo_search_check.py`, 5 new checks: the can't-play card's buttons and **Open another demo**, the shortcuts list's ×, the Join card's footer and its folder row inside the card, **View settings** at the largest **Interface size** on a 1512x982 window. The seven checks pass. Full log: `tests/logs/0.26.23.md`.

### Discussed, not changed
- The check shows the can't-play card through `showFailCard`, the function the reader's failure path calls: opening some damaged files made for the test left the page stuck before the card, on main at 0.26.20 too (IDEAS.md, **A damaged demo can leave the page stuck**, for later).

## 0.26.22 (2026-11-08)

From Sujan's answers of 8 Nov 2026 on Claude's reports (`tests/logs/iem4-reports-2026-11-08.md`): the wallbang finder's three fixes.

### Fixed
- A wallbang that kills a teammate leaves the Wallbangs tab, its counts, **Copy list** and the timeline's diamonds; in the Kills list it keeps WALLBANG and, like every teamkill there, gets a TK tag (Sujan, 8 Nov 2026; glow on his teammate solo, compLexity vs WeMadeFox, Nuke, IEM4).
- A strict wallbang reads LOOSE when the killer's bullet on him 0.15 s or less before the kill did the full damage of a hit in the open (Sujan, 8 Nov 2026). Edward-FoCuS on Gux, SK vs Na`Vi, Dust2, IEM4, R11 0:52, read STRICT WB: Gux took 21 0.04 s before the kill, what an M4A1 does to an armoured chest in the open, while the recorded positions have him crouched behind the wall's top; the game hit him where Edward saw him, a moment back. It reads LOOSE WB, the tooltip saying why. No confirmed strict wallbang changes.
- A damage hit is also judged on the line to the body part its damage points to (Sujan, 8 Nov 2026): RobbaN's AWP hits on Zeus (SK vs Na`Vi, Dust2, IEM4, R30 1:30, 83), cArn (84) and face (82) (SK vs fnatic, Train, IEM4) are what an AWP does to a leg in the open at those distances, with the legs in view and the body behind a wall; they were wallbang damage. The 0.6 cap for damage hits stays (2 Nov 2026).

### How it was tested
- `ground_truth_check.py`: Edward-FoCuS on Gux added as loose; 232 kills and 43 scores and K-D on 53 demos, 0 mismatches, the same 8 known gaps.
- `demo_search_check.py`, 3 new checks on SK vs Na`Vi, Dust2, IEM4 (Gux, the 83 on Zeus, a teamkill), failing on 0.26.21.
- 67 demos with their maps, the rules on and off in one page: 13 strict wallbangs turn LOOSE (Gux and 12 no answer covers), damage rows 624 to 611; every one in the log. The seven checks pass. Full log: `tests/logs/0.26.22.md`.

### Discussed, not changed
- Claude's choice while building, for Sujan: the line to his middle still counts beside the line to the part the damage points to, so a hit is in the open when either is clear. Judged on the part's line alone, 5 damage rows appeared on the test demos, hits with the damage of one in the open where a low wall covered the legs.
- No test demo has a teamkill through a wall in a live round (glow on solo is in the warmup that 0.26.21 stopped counting), so the check sets a listed wallbang's teams the same.

## 0.26.21 (2026-11-08)

From Sujan's answers of 8 Nov 2026 on Claude's reports (`tests/logs/iem4-reports-2026-11-08.md`): when a match starts, when the rounds after 16 count, and where the team names come from.

### Fixed
- A match can't start before both teams are full (Sujan, 8 Nov 2026): rounds played before the first round of a file with 5 players on each side, 5 s into it, don't count. compLexity vs WeMadeFox, Nuke, IEM4 read WeMadeFox 16:6 in 22, the warmup before the knife round counted as the first half; it reads 15:15 in 30 (HLTV.org: WeMade FOX 15-15 compLexity). SK vs fnatic, Train, IEM4 read SK 16:2, counting the rounds GeT_RiGhT and f0rest missed, with SK's face on fnatic's side; it reads fnatic 16:6 in 22 from 21:30 (fnatic won, Fragbite).
- The rounds after 16 count by themselves when the teams played on to round 30, with at least 4 rounds after the 16th win, each with a winner and 3 or more kills (Sujan, 8 Nov 2026: IEM4's group stage played all 30). mousesports vs mTw, Inferno, IEM4, joined, 16:8 in 24, reads 19:11 in 30 (Fragbite: 19-11); SK vs Na`Vi, Dust2, IEM4 reads SK 18:12 (HLTV.org: 18-12); Burning vs FairFrag, Inferno, ESWC 2010, 2:16 in 18, reads 5:25 in 30, the admin's own "Finale score: 5 25"; EG vs eXecutors, Train, IEM4, 16:10 in 26, reads 18:12 in 30 (HLTV.org: Frag eXecutors 12-18 Evil Geniuses; confirmed after the build, Sujan, 8 Nov 2026). **Stop at 16** turns it off for a demo, and is kept now (up to 0.26.20 only **Count them** was).
- Three names in the known teams: "MEET" reads MeetYourMakers (Wikipedia's spelling), "SWIIIIIDEEEN" Sweden (Liquipedia's ENC 2010 page), "Esahara" eSahara (EsportsEarnings, GosuGamers).

### Changed
- Team names come from the file name, then the admin's text, then the clan tag a team's players share (Sujan, 8 Nov 2026). The admin's text is ESWC's AdminBot, "1st Warmup - FAIRFRAG(CT) vs Burning!(T)": the team on CT then gets the CT name. Burning vs FairFrag reads FAIRFRAG and Burning (the tags read FAiRFRAG and BURNING).
- The Rounds tab, with **Show warmup, restarts and idle rounds** on: a round before both teams were full reads "teams not full yet". The note after 16 and the load summary say when the rounds after 16 count because the teams played on to round 30.

### How it was tested
- `ground_truth_check.py`: 4 new expected files and a score for Burning vs FairFrag (compLexity vs WeMadeFox 15:15, SK vs Na`Vi 18:12, SK vs compLexity 16:3, mousesports vs mTw joined 19:11, Burning vs FairFrag 5:25); 8 mismatches on 0.26.20, none here. After the build (Sujan, 8 Nov 2026): EG vs eXecutors 18:12 added from HLTV.org, and SK vs compLexity taken out until he checks it on HLTV.org.
- `demo_search_check.py`, 6 new checks on those demos: the Rounds tab's words, **Stop at 16** kept after reopening, **Count them**, the admin's names.
- Every test demo and joined map against 0.26.20: 9 of 81 change, every one listed in the log; no confirmed score or K-D changes. The seven checks pass. Full log: `tests/logs/0.26.21.md`.

### Discussed, not changed
- Claude's choices while building, for Sujan: the match starts at the first round of the file with both teams full, ever, not at the first live round with both full, as approved: the approved version dropped the first counted round of mousesports vs mTw, part 2 (2 against 5 while players reconnected after the crash, one of the 30 of the 19-11), and with it the joined map read 14:10 in 24. And 4 rounds after the 16th win before they count by themselves: 3 would also count fnatic vs EG, Dust2, EM3 Global Finals 2009 (its confirmed reading is 11:16, stopping at 16; the code's note says that event counted all 30, 17-13), and 1 or 2 would break iFNG FX vs fnatic's confirmed 16:13.
- No folder name and no tags from other demos for the names (Sujan, 8 Nov 2026): SK vs Na`Vi, Dust2 and fnatic vs SK, Inferno and Train, IEM4, still read Team 1 and Team 2.

## 0.26.20 (2026-11-08)

From Sujan's feedback of 8 Nov 2026 on the IEM4 World Championship demos (CeBIT, March 2010), the two points he asked to have built at once, with no mockup.

### Changed
- ↑ and ↓ pick the next and previous player, as a click and a right-click on the view do; Z and X go to the previous and next round, the keys that picked players up to 0.26.19 (Sujan, 8 Nov 2026). Rounds still move one per press when Z or X is held, and 1 to 0 still jump to a player. The shortcuts list (?), the tooltips of the round buttons and the player arrows, and the name bar's "press ↑ for the next player" say so.

### Fixed
- The Join card's **Add another part…** showed a list holding only "Pick a demo…" when the Half-Life folder had no other demo. It now says "There are no other demos in your Half-Life folder." beside **A file from elsewhere…** (Sujan, 8 Nov 2026).

### How it was tested
- `demo_search_check.py`, 17 new checks on SK vs Na`Vi, Train, DreamHack Winter 2011 (the keys in 2D, 3D and split, a focused side panel, slider and list, the shortcuts list and tooltips) and on a folder holding only that demo (the Join card); 12 fail on 0.26.19, the other 5 guard what both versions do.
- The seven checks pass on Sujan's Mac; `ground_truth_check.py` gives the same counts as on 0.26.19. Full log: `tests/logs/0.26.20.md`.

### Discussed, not changed
- ↑ and ↓ do what X and Z did, so in Free view ↑ also goes to the next player's eyes, while a click on the view in Free view picks no one, as before. The free camera itself moves only with W, A, S, D, Q and E.
- The seven demos of the batch joined the test demos (`tests/DEMOS.md`). The other points of the batch (the match rules, the wallbang finder, the dialogs) wait for Sujan's answers on Claude's reports and one mockup round (IDEAS.md, **Sujan's feedback of 8 Nov 2026**).

## 0.26.19 (2026-11-07)

Built from the approved mockup, `docs/join-replay-carry-mock.png` (Sujan, 7 Nov 2026), with his one wording change for part 2's line.

### Fixed
- WeMadeFox vs Ravens, Nuke, EM4 finals, joined from its two files, read Ravens 16-9; it reads WeMadeFox 16-13, and 17-13 in 30 rounds with **Count them**, 9-6 at half time (Sujan, 7 Nov 2026: the result is WeMadeFox 17-13). Inside a match the admin's plugin announced, three rules (Sujan, 7 Nov 2026): a restart in one file with the teams on the same sides, before the half's 15 rounds (3 in overtime), replays the half, so part 1's 12 rounds to 6:6, replayed after a player rebooted, no longer count; a later file that picks up on the same sides partway through a half carries it on, so WeMadeFox's 4-0 before the server crashed counts ("4-0 score stays"); and carried rounds that would make the half too long count as replayed. Part 1 opened alone reads WeMadeFox 4:0 in 4 rounds.
- SIA, bail and BERRY counted as one person in part 1 of that map. Two Steam accounts are now one person by a name only when both used it during the live rounds and it isn't a placeholder such as Player or (1)Player (Sujan, 7 Nov 2026). MAHE, on two accounts under one name in FX vs eSahara, Dust2, DreamHack Winter 2010, stays one person; public servers' IDs, which aren't Steam accounts, are left as they were.
- The Join card suggested 1609, 1740, 1724 for Na`Vi vs SK, Inferno, ESWC 2011, with "the rounds agree": it read the recording time from "2011-10-24_16h08", which starts all three names. HLTV's own time in a name comes first now, so it suggests 1609, 1724, 1740 (Sujan, 7 Nov 2026; the "freeze 0:17" part of that item stays open).

### Changed
- The Join card says what the rules count: the first part's line gives the rounds that count and the rounds replayed ("4 rounds count, ending at WeMadeFox 4 : 0 Ravens, no winner. 13 earlier rounds were replayed: restarted from 0:0 on the same sides."); a part that carries on the previous part's half says where the map stands ("Carries on at WeMadeFox 4 : 0 Ravens, 26 rounds, no winner."); and **Part 2 carries on part 1's half**, with the half's numbers, takes the place of "Teams on the same sides between the parts".
- The Join card refuses two more wrong orders (Sujan, 7 Nov 2026): a first part whose teams change sides before a whole half (check A), and parts where the teams are on other sides partway through a half, or on the same sides at half time (check B). Where B fails, the sides line is a warning, not a green tick; and the file names' recording times are named whenever the player's order differs from them.
- The Rounds tab, with **Show warmup, restarts and idle rounds** on: a replayed round reads "replayed from 0:0" before its result. So do the short false starts the viewer already left out where the teams kept their sides, in 7 other test demos and the Forge parts of fnatic vs mousesports joined (8 rounds in FX vs SK, Inferno, IEM5).

### How it was tested
- `demo_search_check.py`, 11 new checks on WeMadeFox vs Ravens and Na`Vi vs SK, Inferno, ESWC 2011: the Join card in the suggested order and with part 2 first, the joined score, players and Rounds tab, the suggested order; all 11 fail on 0.26.18.
- `ground_truth_check.py`, which now reads **Count them** on a joined map and a score's halves: a new expected file for this map (17:13 in 30 rounds, halves 9:6 and 8:7, the 10 players' K-D); it fails on 0.26.18 with 12 mismatches.
- Score, rounds round by round and K-D of the 67 test demos alone and the joined maps, against 0.26.18: only WeMadeFox vs Ravens changes. The seven checks pass on Sujan's Mac (3 minutes 15 seconds); `ground_truth_check.py`: 231 kills and 38 scores and K-D on 49 demos, 0 mismatches, 8 known gaps, 0 skipped.
- Full log: `tests/logs/0.26.19.md`; the measurements before the build: `tests/logs/join-replay-carry-2026-11-07.md`.

### Discussed, not changed
- Claude's choices while building, approved by Sujan before the merge (7 Nov 2026): check B refuses the same sides at 15 rounds only, not at 12 as measured, since in MR15 a file can stop after the 12th round of a half and the next carry it on; the words of checks A and B, and "carry on the half of 15" in place of "complete the half of 15" for a carrying part that ends before the half does; "replayed from 0:0" also on the false starts the old rule left out on the same sides. The carry line said "after the crash" as first built, Sujan's words for this map; he dropped them before the merge (7 Nov 2026), since the viewer can't tell a server crash from a recording that stopped.
- The Join card works the carry out by joining the parts on a copy, once per order of the parts.
- Two kinds of wrong order the rounds still can't refuse in the test maps: the Forge parts of fnatic vs mousesports, IEM6 Guangzhou swapped (part 2 holds 12 rounds, a whole MR12 half), and the three overtime files of mTw vs Na`Vi, Tuscan, ESWC 2010 among themselves. The recording times are named for both.

## 0.26.18 (2026-11-07)

Built from the approved mockup, `docs/frame-error-toast-mock.png` (Sujan, 7 Nov 2026).

### Changed
- An error while drawing no longer freezes the viewer (Sujan, 7 Nov 2026). Up to 0.26.17, any error in the frame loop stopped it for good, as 0.26.16's **Damage numbers** bug did. Now the next frame is asked for first, and each part of a frame (playback, the 3D view, the radar, the kill feed, the timeline, the HUD) runs on its own, so an error in one leaves playback and the others drawing.
- Each different error caught there goes into **Copy debug info**'s list and the browser's console once per page, with where it was thrown, so an error that comes back every frame doesn't push the others out of the list's 20 places.
- The first error caught in a page shows a note at the view's bottom left, once, for 9 seconds: "Something went wrong drawing this moment, so part of the view may be missing. Press ? and click Copy debug info to report it."
- A 3D map whose build fails partway is no longer built again every frame (Sujan, 7 Nov 2026, before the merge): nothing half-built stays, the 3D view says "de_train couldn't be drawn in 3D. The 2D view still works. Press ? and click Copy debug info to report it.", and it's tried again only when another demo or map is opened.
- The label layer over the 3D view starts each frame at full opacity, centred (Sujan, 7 Nov 2026, before the merge): an error partway through the damage numbers left it faded, so the next frame drew the names and the crosshair faded.

### How it was tested
- `demo_search_check.py`, 3 new checks on EG vs eXecutors, Train, EM4 finals: `drawHitNumbers` made to throw every frame for 3 s of playback, then `updateCentre` another error for 1 s; playback keeps moving (2.97 s of demo in the 3 s), the note shows once with its words, and each error is listed once. On 0.26.17 all three fail: playback stops after 0.04 s and no note shows.
- 4 more, for the two fixes: a 3D build made to throw runs once in 2 s (99 times on this branch as first pushed), leaves nothing, says so, and is built again after a new demo; a fade left by an error is gone the next frame (21 of 22 frames faded as first pushed).
- The seven checks pass on Sujan's Mac (2 minutes 58 seconds, after the two fixes); `ground_truth_check.py` gives the same counts as on 0.26.17: 231 kills, 27 scores and K-D on 48 demos, 0 mismatches, 8 known gaps, 0 skipped.
- Full log: `tests/logs/0.26.18.md`.

### Discussed, not changed
- The note covers the left half of the name bar under the view in **Player's eyes** at a 1512x982 window, as every note there does: left for later (Sujan, 7 Nov 2026; IDEAS.md, **Toasts cover the name bar in Player's eyes**).
- Each part of a frame in its own try/catch, where the decision said "the rest of the frame inside try/catch": one around the whole rest would stop everything after the failing part each frame, so an error in the kill feed would still freeze the radar, the 3D view and the HUD. Claude's choice while building, approved by Sujan before the merge (7 Nov 2026).

## 0.26.17 (2026-11-07)

### Fixed
- **Damage numbers** on Direct hits or Both froze the viewer at a kill whose victim was never in a snapshot before he died, as happens on a skip in the recording (Sujan, 7 Nov 2026): EG vs eXecutors, Train, EM4 finals, R21 1:30, demo 36:18, where Loord on Storm[A]_, n0thing on neo and gfn on Loord land in one snapshot. The killing bullet's number is drawn where the victim died; with no death spot, the 3D view read the missing spot ("Cannot read properties of null (reading '0') at drawHitNumbers") and the error stopped the frame loop for good. Such a kill now shows no number, the same check **Glow on hits** already had; nothing else changes. Wallbangs, the default, was never hit: every wallbang kill has a death spot, since the wallbang finder needs one.

### How it was tested
- `demo_search_check.py`, 5 new checks on EG vs eXecutors, Train, EM4 finals (`fx.eg.em4finals-1003021929-de_train.dem`, a new test demo): the three kills have no death spot, and **Damage numbers** on Both and on Direct hits, in **Player's eyes** on gfn and in Free view, play from 36:17 to 36:20 with no page error. On 0.26.16 each of the four freezes at about 36:18.7, each in a page of its own.
- The seven checks pass on Sujan's Mac (2 minutes 50 seconds); `ground_truth_check.py` gives the same counts as on 0.26.16: 231 kills, 27 scores and K-D on 48 demos, 0 mismatches, 8 known gaps, 0 skipped.
- Full log: `tests/logs/0.26.17.md`.

### Discussed, not changed
- Any error inside the frame loop stops it for good, since it asks for the next frame on its last line, so one bad frame can freeze the whole viewer. Whether the loop should keep running after an error is for Sujan to decide (IDEAS.md, **One error stops the frame loop for good**); not built.

## 0.26.16 (2026-11-03)

Built as one batch from the approved mockup, `docs/kill-details-damage-vanilla-mock.jpg` (Sujan, 3 Nov 2026).

### Added
- **Kill details**: click a kill in the Kills or Wallbangs list and it opens to one line per bullet that hit: its damage, where it hit, through a wall or in the open, and how long before the kill, then the killing bullet with the health he had left and a red skull. Above them, the count and total ("5 hits · 4 through a wall · 93 HP in 0.30 s"), and when part of his health that round went to anything but those bullets, before them or between them as in a crossfire, "Earlier:" with each health drop's source and time, oldest first ("Earlier: −7 from a grenade at 0:45."), "source unknown" when the viewer can't tell, never a guess. Where a bullet hit: head from the hit sound; chest or arm, stomach or leg estimated from the damage, marked *; body through a wall. Click a line to jump to that bullet, paused, through the killer's eyes. In **POV mode** it says there's nothing to list, since the recorder's demo has only his teammates' health.
- **Damage numbers** in **View settings**, next to **Glow on hits**: Wallbangs (the default, the numbers as before), Direct hits, Both or Off. Direct hits in white, hits through a wall orange. Hidden in **POV mode**, which shows no damage, as **Glow on hits** and **Crosshair** are.
- **Vanilla** at the top of **View settings**: one switch for every overlay the game's own demo player doesn't have. It turns off **Names**, **Grenades**, **Kill lines**, **See through walls**, **Glow on hits** and the damage numbers, which still work one by one after, and hides the kill markers and the ring, the death cam's red wash and banner, and the C4 countdown. The kill feed, round timer, score, crosshair, Tab scoreboard, "Recording skips here" and the name bar under the view stay. Off, it brings back what it turned off. Kept in this browser.

### Changed
- The killing bullet's number ends in a red skull, the same for strict and loose wallbangs, in place of the pink or light purple ✕.
- Two hits in one frame read in the demo's order, in the floating numbers and in kill details alike (−30 above −17 on Delpan, SK vs Na`Vi, Train, DreamHack Winter 2011, R24 0:35).

### How it was tested
- `prefs_check.py`: **Vanilla** and **Damage numbers** on a first visit, kept after a reload, a single switch working with **Vanilla** on, and everything back with it off. `demo_search_check.py`, 12 new checks on SK vs Na`Vi, Train, DreamHack Winter 2011, R24 0:35 (ceh9 on Delpan) and R23 1:18 (edzie on face, a crossfire: starix's −21 between edzie's bullets), and on Match 1 CT (de_barcelona) with **POV mode** on. Both fail on 0.26.15; the crossfire check also fails on this branch as first pushed (Sujan's catch before the merge).
- Screenshots of 0.26.15 and 0.26.16 at 1512x982 and 2560x1440, on `screenshots/0.26.16`; the **POV mode** pair retaken at R2 1:07 of Match 1 CT, where none of the public server's crude player names is on screen.
- The seven checks pass on Sujan's Mac (2 minutes 34 seconds, after the crossfire fix; 2 minutes 33 seconds before it); `ground_truth_check.py` gives the same counts as on 0.26.15: 231 kills, 27 scores and K-D on 48 demos, 0 mismatches, 8 known gaps, 0 skipped.
- Full log: `tests/logs/0.26.16.md`.

### Discussed, not changed
- **Glow on hits** stays for hits through walls only, whatever **Damage numbers** says.
- In **POV mode**, a teammate's death has his health in the demo, but the hit finder hasn't been checked on POV demos, so kill details say "No hit details in POV mode." there too.
- The demo doesn't say who threw a grenade, so "Earlier:" says "from a grenade" without a name.

## 0.26.15 (2026-11-03)

### Fixed
- **Player's eyes** and **POV mode** keep the game's 4:3 picture whole (Sujan, 3 Nov 2026, no mockup): on a 27-inch 2560x1440 screen, guns and players looked much bigger than in the game. The view kept 90 degrees across its width, so a wide view showed less top to bottom: 61 degrees at 2560x1440 against the game's 73.74 (90 degrees across a 4:3 picture), everything drawn 27% too big; at a MacBook window (1512x982), 5%. Now a wider view adds room at the sides, as the game does in 4:3 stretched, 4:3 with black bars and 16:9 with "Allow widescreen Field of View"; a narrower one (a 5:4 monitor at 1280x1024, a 1024x768 window, half of a 1920x1080 screen) keeps 90 degrees across and adds room top and bottom, as before. Sniper zooms follow the same rule, and so do the gun in hand and the death cam. Free view and **Behind player** keep their own view; the wallbang picture check doesn't change.
- **POV mode**'s crosshair and the kill marker's ticks around it are sized from the view's height times 4/3 on a view wider than 4:3, and from its width on a narrower one (Sujan, 3 Nov 2026): sized from the width, they'd have been 27% too big against the scene at 2560x1440 once the scene kept the 4:3 height.

### How it was tested
- `demo_search_check.py`, 3 new checks on SK vs Na`Vi, Train, DreamHack Winter 2011, R23 1:22 (markeloff's AWP): 73.74 degrees top to bottom unzoomed and 30.54 at the first zoom at 1512x982 and 2560x1440, 90 across at 880x1300 (the two wide sizes fail on 0.26.14). **POV mode** on Match 1 CT and Ts (de_barcelona): 73.74 unzoomed, 7.51 at zoom 10.
- Screenshots of 0.26.14 and 0.26.15 at 1512x982 and 2560x1440: **Player's eyes** and the AWP's scope (SK vs Na`Vi), the POV crosshair (Match 1 CT, R1 0:49) and a POV scope (Match 1 Ts, R6 0:40), on `screenshots/0.26.15`.
- The seven checks pass on Sujan's Mac (2 minutes 23 seconds; `ground_truth_check.py` 231 kills, 27 scores and K-D, 0 mismatches, 8 known gaps, the same counts as on 0.26.14); phone width dropped from `start_screen_check.py` and `folder_row_test.py` (Sujan, 3 Nov 2026).
- Full log: `tests/logs/0.26.15.md`.

### Discussed, not changed
- A 4:3 view option (black bars or stretched, as in the game) for POV and admin checks: parked (Sujan, 3 Nov 2026).
- The crosshair in **Player's eyes** on HLTV demos keeps the fixed sizes of the **Crosshair** setting.
- No AUG or SG552 zoom, the only zoom that keeps a crosshair, is in the POV test demos, and the recorder never zooms himself in them; the scoped POV picture is a teammate's AWP scope, which has no crosshair, as in the game. The kill marker's ticks show only while playback runs through a kill, so a paused picture doesn't have them.
- Phone width is no longer checked or pictured (Sujan, 3 Nov 2026: no phone has a Half-Life folder): `start_screen_check.py` drops the phone layout and footer at 375 px, `folder_row_test.py` drops B14.

## 0.26.14 (2026-11-03)

### Fixed
- **The 2D map ends above the controls along the bottom of the view** (Sujan, 3 Nov 2026, no mockup): **Heatmap**, **Both sides** and **Whole match** on the right, **Names** to **Reset view** on the left. On SK vs Na`Vi, Train, DreamHack Winter 2011, R1 freeze 0:12, GeT_RiGhT's and f0rest's labels at CT spawn were under **Heatmap** at 2560x1440 since 0.26.13 (bigger controls, smaller map area) and at 1366x768 before that. The map now fits the space above the controls where it opens, after **Reset view** and when the window changes, at every window size and **Interface size**. A map the player drags or zooms can still go under them. Theatre mode keeps the whole view, since its controls come in only with the bottom bar.

### How it was tested
- `demo_search_check.py`, 4 new checks on SK vs Na`Vi, Train, DreamHack Winter 2011, R1 freeze 0:12: nothing drawn under the controls at 1366x768, 2560x1440 (130%) and 880x1300, and **Reset view** after zooming in (fails at 1366x768, 2560x1440 and after **Reset view** on 0.26.13).
- Measured and pictured at 1366x768 and 2560x1440 against 0.26.13, and measured at 2560x1440 from 100% to 200%, 1920x1080 from 100% to 150%, 1280x720, 900x700 and 390x844: the map ends above the controls at every one.
- The seven checks pass on Sujan's Mac (2 minutes 15 seconds; `ground_truth_check.py` 231 kills, 0 mismatches).
- Full log: `tests/logs/0.26.14.md`.

### Discussed, not changed
- A map the player drags or zooms can still go under the controls (Sujan, 3 Nov 2026: this is about where the map sits when it opens or resets).
- At phone width (390x844), the **Heatmap** and **Both sides** lists sit over the buttons beside them, and the round pill sits on the map's top left corner; the same on 0.26.13 (IDEAS.md, **Seen while building 0.26.13**).

## 0.26.13 (2026-11-03)

### Added
- **Interface size**: text, buttons, menus, notes and the labels in the view grow on big screens (Sujan, 3 Nov 2026, no mockup: on a 27-inch 2560x1440 screen they were too small, since every size was fixed in pixels). One scale covers the page: the header, the side panel and its width, the bottom bar and the timeline, the kill feed and its gun icons, the round pill and the C4 countdown, the Tab scoreboard, the load summary, the Join card, the ? panel, **View settings**, the death cam's name bar, "Recording skips here", toasts and **POV mode**'s hidden-enemies note; and the labels drawn on the radar and in the 3D view: names, HP and gun, damage numbers, HS and ✕, the kill marker's label, the kill ring, the radar's dots, view cones and C4 tags, and the text in **POV mode**'s spectator bars.
- **Auto**, the default: 100% up to a 1920x1080 window, so on a laptop the page is exactly as in 0.26.12; above that the smaller of width / 1920 and height / 1000, rounded down to 5%, at most 150%. A 2560x1440 window gets 130%. It follows the window when it's resized or moved to another screen, with no reload.
- **Interface size** in **View settings** ("text, buttons and labels"): **Auto**, 100%, 125%, 150%, 175% or 200%, kept in this browser like Quality. A size too big for the window is lowered so the page keeps at least 1280x640 of room (200% reads 105% at 1366x768), so the phone layout stays as it was.
- Left at their own sizes: the crosshair in **Player's eyes** (it has its own **Crosshair** setting) and the kill marker's ticks around it; **POV mode**'s crosshair, sniper scope, HUD and the height of its spectator bars, which follow the view as the game's do; the round announcements (sized by the view's height, as in the game); the wallbang picture check (640x400, so strict and LOOSE never depend on the screen); the map, smokes, trails and kill lines; 1px lines. The browser's own tooltips, open lists and scrollbars keep the system's size (`LIMITS.md`).

### How it was tested
- `start_screen_check.py`, 11 new checks: Auto at 1366x768, 1920x1080 and 2560x1440, a resize and a move between a 1x and a 2x screen with no reload, 150% kept after a reload, 200% lowered at 1366x768, the phone layout at 375 px (fails on 0.26.12, passes on 0.26.13).
- Screenshots of 0.26.12 and 0.26.13 in Chromium at 1366x768, 1920x1080 and 2560x1440, at 2x and at 390x844, and in Playwright's WebKit (Safari's engine), on SK vs Na`Vi, Train, DreamHack Winter 2011, FX vs Lions, Nuke, DreamHack Winter 2010, Na`Vi vs SK, Inferno, ESWC 2011 and Match 1 CT (de_barcelona): at 100% the same pixels, apart from the version, the new row in **View settings** and timing.
- The seven checks pass on Sujan's Mac (2 minutes 14 seconds; `ground_truth_check.py` 231 kills, 0 mismatches).
- Full log: `tests/logs/0.26.13.md`.

### Discussed, not changed
- CSS `zoom` on the whole page: it changes the sizes and mouse positions the radar, the timeline and the 3D view read, and Chrome changed how zoom works in 2024 (Chrome 128), so Chrome and Safari could differ.
- The setting is in **View settings**, in the 3D bar, so it can't be reached from the start screen or the 2D view; kept there (Sujan, 3 Nov 2026), and Auto covers the start screen.
- The round announcements keep the game's rule (14, 20 or 24 px by the view's height), which already grows on big screens.
- Seen in the screenshots, the same on 0.26.12, and left for later (Sujan, 3 Nov 2026): the Join card's suggested order for Na`Vi vs SK, Inferno, ESWC 2011, looked at with **A file that starts during a round**; **POV mode**'s hidden-enemies note over the HUD's health and armour, part of **The hidden-enemies note is easy to miss**; "Press ? for keyboard shortcuts" over the HUD's ammo (IDEAS.md).

## 0.26.12 (2026-11-03)

### Fixed
- **The start screen's message line no longer says "Reading *name*…" after a demo** (Sujan, 3 Nov 2026, no mockup). After opening a demo whose map has no overview in the Half-Life folder, going back to the start screen still said "Reading *name*…", since the line was cleared only once an overview loaded; 0.26.10 and 0.26.11 did the same. Now the line is cleared each time the start screen comes back, whether or not an overview loaded. The note on a demo deleted since the pick still shows there.

### How it was tested
- `demo_search_check.py` has three new checks, on SK vs Na`Vi, Train, DreamHack Winter 2011: back to the start screen after a demo with its overview, and after the same demo from a temporary folder with no overview (fails on 0.26.11, passes on 0.26.12); a demo deleted while another was open still gets its note.
- The seven checks pass on Sujan's Mac (2 minutes 8 seconds; `ground_truth_check.py` 231 kills, 0 mismatches).
- Full log: `tests/logs/0.26.12.md`.

### Discussed, not changed
- Clearing the line when the demo opens rather than when the start screen comes back: Sujan asked for the start screen (3 Nov 2026), and the line is on the start screen only, so it's the same to the player.

## 0.26.11 (2026-11-02)

### Changed
- **One way to choose the Half-Life folder, in every browser, on every visit** (Sujan, 2 Nov 2026, after 0.26.10 passed on Windows: two ways to choose the folder would confuse players). **Choose folder** opens the browser's ordinary folder pick, 0.26.10's **Choose it this way**; the row says "Your browser may call it an upload, but nothing leaves your computer." Chrome and Edge no longer keep the folder between visits: **Allow on every visit**, **Reconnect**, 0.26.10's "No folder chosen." state and the **Choose it this way** line are gone, and the folder's name and file list are no longer kept in the browser (what 0.26.10 kept is deleted on the first visit). Steam's default folder needs nothing of its own any more: the ordinary pick opens it in every browser.
- The folder row shows only the player's own path: Windows, or the Mac with its Cmd+Shift+G tip, from what the browser says about the system (read in the page, sent nowhere), and both on other systems such as Linux. After picking: "64 demos found." with no dot, since "Up to date." is gone, and **Choose again**, whose tooltip says "New demos show up when you choose the folder again." As in `docs/folder-one-pick-mock.png`, approved by Sujan with those changes.
- The page sees the folder as it was at the pick. A demo added while the page is open shows up after **Choose again**. A demo deleted or changed after the pick is found when it's clicked, or when the player comes back to the page (the window gets focus or the tab shows again) with the start screen showing, now also when going back to the start screen from a demo; it's taken off the list with a note, and the folder row's count follows.
- "Refresh Half-Life folder" in the 3D view and the load summary is now "Choose Half-Life folder". **Clear saved files** deletes the maps, models, sounds and overviews saved from the folder and starts over; with no folder access left to forget, its **Remove access** note is gone.

### How it was tested
- `folder_row_test.py` rewritten: 24 of 24 (the row on Windows, Mac and Linux, deleted and changed demos, the next visit). `tests/pov_folder_check.py` removed: it guarded the folder access's file filter (0.26.8), which is gone.
- The seven checks pass on Sujan's Mac (2 minutes 2 seconds; `ground_truth_check.py` 231 kills, 0 mismatches), run on main after Sujan merged pull request #38.
- Sujan's deleted-demo test on copies of Na`Vi vs SK, Inferno, ESWC 2011 (the second and third files): 7 of 7; the note shows when the deleted demo is clicked and when the player comes back to the page.
- Not tried in a real Chrome, Edge, Firefox or Safari: Sujan checks it by eye on Windows and the Mac (`STATE.md`).
- Full log: `tests/logs/0.26.11.md`.

### Discussed, not changed
- The upload line says "may": Chrome and Edge call it an upload (Sujan saw it on Windows); Sujan checks what Firefox shows on the Mac when he tests the build.
- A second line under the folder row for new demos: its text went into **Choose again**'s tooltip instead (Sujan, 2 Nov 2026).

## 0.26.10 (2026-11-02)

### Fixed
- **Steam's default Half-Life folder can be chosen in Chrome and Edge** (Sujan, 2 Nov 2026: reproduced on Windows with a screen recording, checked on the Mac). Chrome's folder access refuses anything in Program Files on Windows or in Library on a Mac, where Steam installs the game, with "can't open this folder because it contains system files", and the page saw nothing; the start screen's own help even gave that Windows path. Now the folder row says where Steam puts the folder on Windows and Mac (with the Mac's Cmd+Shift+G tip), and a line under it offers **Choose it this way**: the ordinary folder pick, as in Firefox, which opens it. Chrome calls that an upload, but nothing leaves your computer. After the picker closes with no folder, which is all the page sees of Chrome's refusal, the row says "No folder chosen." and points to it. The choice is kept in that browser, so the folder is chosen once per visit until **Clear saved files**. As in `docs/folder-steam-default-mock.png`, approved by Sujan with two text fixes.

### How it was tested
- `folder_row_test.py` (29 of 29, new part D: Chrome's refusal stood in by the folder access giving an AbortError, **Choose it this way**, the next visit, **Clear saved files**); the row at 1280 and 375 px wide, nothing past its edge.
- The seven checks pass on Sujan's Mac. Not tried in a real Chrome: Sujan checks it by eye on Windows and the Mac (`STATE.md`).
- Full log: `tests/logs/0.26.10.md`.

### Discussed, not changed
- A phone-width design: nobody has a Half-Life folder on a phone (Sujan, 2 Nov 2026); at 375 px the row stacks and stays readable.
- Telling Chrome's refusal from a closed picker: the page gets the same AbortError for both, so "No folder chosen." covers both, and only when no folder is in use.

## 0.26.9 (2026-11-02)

### Changed
- **The page uses fonts already on your computer, and loads nothing from another site** (Sujan, 2 Nov 2026: the viewer collects no user data). Zalando Sans and IBM Plex Mono came from Google Fonts, so every visit sent the visitor's IP address and browser details to Google. Now: Tahoma for interface text, numbers and file names, Verdana Bold for headings, round announcements Verdana as before; Liberation Sans, Arial and DejaVu Sans where they're missing, as on most Linux machines. No fixed-width font: numbers use tabular figures, so the stats columns still line up. As in `docs/fonts-tahoma-verdana-mock.png`, approved by Sujan the same day.

### How it was tested
- The start screen, the Players tab and the Wallbangs list (Na`Vi vs FX, Train, SEC 2011 final) are pixel for pixel the approved screenshots; every stats column of the Players tab and the Tab scoreboard lines up; no request to another site with a demo open.
- The seven checks pass on Sujan's Mac; `start_screen_check.py` now fails on any request to another site, Google Fonts included.
- Full log: `tests/logs/0.26.9.md`.

### Discussed, not changed
- Building Zalando Sans and IBM Plex Mono into the page (both under the SIL Open Font License, Zalando's confirmed in its own repo): Sujan chose the player's own fonts the same day, before anything was built.

## 0.26.8 (2026-11-02)

### Fixed
- **POV mode reads your crosshair settings and the guns' ammo icons in Chrome and Edge** (Sujan's go, 2 Nov 2026). Chrome and Edge read the Half-Life folder through the browser's folder access, and the viewer kept only the files on its list (`HL_WANT` in `src/ui/folder.js`). `cstrike/config.cfg` and `cstrike/sprites/weapon_*.txt` weren't on it, so there **POV mode** drew the game's default crosshair (green, medium) and no ammo icon next to the ammo count. Firefox and Safari, which get every file of the folder, found them. Both are on the list now.
- With them: a `config.cfg` that changed since (Chrome and Edge read the folder again when you come back after playing) is read again, and a folder without one goes back to the defaults; it was read once a visit. A second POV demo in the same visit gets the ammo icons for the guns the first one didn't use.

### How it was tested
- `tests/pov_folder_check.py` (new): Sujan's Half-Life folder through a stand-in for Chrome's folder handle, a stand-in `config.cfg`, Match 1 CT (public server, de_barcelona, 27 Mar 2025) with **POV mode** on: 7 of 7 passed; on 0.26.7, 3 of 7 (no `config.cfg`, no weapon files, no ammo icons).
- The seven checks pass on Sujan's Mac: `folder_row_test.py` (21 of 21, its new A2b fails on 0.26.7), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py`, `panel_click_check.py`, `ground_truth_check.py` (231 kills on 48 demos, 0 mismatches, 8 known gaps).
- Full log: `tests/logs/0.26.8.md`.
### Discussed, not changed
- Adding `pov_folder_check.py` to the checks run on every release: `folder_row_test.py`'s A2b already fails when a file the viewer reads is left off the list, and it runs on GitHub on every pull request.
- Chrome refusing a Half-Life folder under Program Files (Sujan, 2 Nov 2026): a separate fix, proposed to Sujan first (`STATE.md`, Open now).

## 0.26.7 (2026-11-02)

### Fixed
- **A kill with more damage than the wall lets through is a normal kill**, now judged by the wall's own material (Sujan, 2 Nov 2026). The wallbang finder rules out a hidden kill that needed more damage than a bullet keeps after a wall (0.15.5); it took wood's 0.6 for every wall. It now reads the texture where the killer's crosshair line enters each surface, looks it up in the game's materials list (`cstrike/sound/materials.txt` in your Half-Life folder) and takes what the game's code keeps for that material: metal 0.2, grate 0.4, vent and computer 0.45, tile 0.3, wood 0.6, concrete and anything not listed 0.5. Of the surfaces on the line it counts one, the one that lets the most through. On the 64 test demos two strict wallbangs become normal kills, both AWP body hits through one concrete wall on more health than it leaves (at most 72), and Sujan checked both: Delpan on markeloff (SK vs Na`Vi, Train, DreamHack Winter 2011, R23 1:21, 77 HP) and Fox on Zeus (Na`Vi vs Moscow 5, Inferno, DreamHack Winter 2011, R5 0:17, 74 HP; his own AWP through that wall does about 53).

### How it was tested
- `compare_all.sh` with `regress_summary.js` on the 64 demos against 0.26.6: only these two wallbangs change (and the two bursts that were only their killing bullets), the same as the measurement of 2 Nov 2026 (`tests/logs/wall-material-2026-11-02.md`, variant C).
- `ground_truth_check.py` (231 kills, 0 mismatches, 8 known gaps; both kills added as none, each failing on 0.26.6) and the other six checks pass on Sujan's Mac.
- Full log: `tests/logs/0.26.7.md`.
### Discussed, not changed
- Multiplying every surface on the crosshair line, as the game does: the line can cross more surfaces than the bullet did, and it broke a confirmed answer, Delpan's AWP headshot on RashiE (Sweden vs Norway, Dust2, ASUS ENC 2010, R24 1:40).
- Damage bursts keep wood's 0.6 for every wall (Sujan, 2 Nov 2026).

## 0.26.6 (2026-11-02)

### Fixed
- **A victim seen through a fence, grate or invisible wall reads LOOSE** (Sujan, 2 Nov 2026). Such a surface (a brush drawn see-through, render mode 4) stays cover, so a kill through it is still a wallbang, but the picture check now draws it as the game does, with its holes open; since 0.22.0 it filled them in, so a victim in plain view behind one read strict. Sujan's three, now LOOSE: Delpan on markeloff (Na`Vi vs SK, Inferno, ESWC 2011, the third file, `-1110241740-`, R31 as Sujan joined it, AWP, through two chain-link fences, 446 pixels), KUBEN on EdwardwOw~ (AGAiN vs Na`Vi, Train, recorded 24 Oct 2011, R7 0:17, M4A1, through an invisible wall beside the train's wheels, 2,064 pixels) and Loord on minet (FX vs mTw, Inferno, Xperia Play 2011, part 1, R12 1:15, M4A1, 565 pixels, checked by eye by Sujan first).

### How it was tested
- `compare_all.sh` with `regress_summary.js` on the 64 demos against 0.26.5: only these three wallbangs change, strict to LOOSE; scores, K-D, every other wallbang and every burst the same.
- `ground_truth_check.py` (229 kills, 0 mismatches, 8 known gaps; the three added as loose, each failing on 0.26.5) and the other six checks pass on Sujan's Mac.
- Full log: `tests/logs/0.26.6.md`.
### Discussed, not changed
- Making fences, grates and invisible walls no longer cover, which would turn these kills into normal kills: they stay cover for the finder's sight points (Sujan, 23 Oct 2026, kept on 2 Nov 2026).

## 0.26.5 (2026-11-02)

### Fixed
- **↑ and ↓ go to the previous and next round** from anywhere in a round, as the shortcuts list says (Sujan, 2 Nov 2026). More than 3 s into a round, ↑ went to the start of that round, so while playing at 2x or faster a second press went back to the same start: ↑ seemed to jump back a little or do nothing. A held key now moves one round, and the keys work with the volume slider, a checkbox or a list in **View settings** focused, which kept them before (the slider moved instead).
- **The round and C4 timers stand still through a pause**, as the game's do. In AGAiN vs Na`Vi, Train, recorded 24 Oct 2011, R7, the server stopped for 40 s and the timer counted on, so every kill after 66:09 read 0:00 (Sujan finds moments in the game and in Copy list by round and timer). The reader now notes where the server's own clock stands still while the demo's runs on; the timers and the round lengths in the Rounds tab leave those stretches out. R7's kills read 0:42 to 0:10; on the 64 test demos 128 kill timers change, all in rounds with a pause, 41 of them 0:00 before.
- **The Kills tab opens at its heading**: it kept the Rounds list's scroll, so "Round 23" was out of sight. The Kills, Players and Wallbangs tabs open at the top, and the Kills tab goes back to the top at each new round.

### Added
- **// in the Wallbangs list** under the demo time of a wallbang inside a skip in the recording, as in the Kills list (Sujan, 2 Nov 2026, no mockup).

### How it was tested
- `page/v0265_keys_timer.js` (new) on AGAiN vs Na`Vi, Train: 300 presses of ↑ and ↓ in every view, paused and at 1x, 2x and 8x, none wrong (160 of 400 wrong on 0.26.4, all ↑ from 10 s into a round); R7's timers; focus, held keys, the Kills tab. `compare_all.sh` on the 64 demos against 0.26.4: scores, K-D and wallbangs unchanged; only timers differ (`page/kill_timers.js`, new). `reader_compare.mjs`: the reader's only new field is the pause list.
- `ground_truth_check.py` (226 kills, 0 mismatches, 8 known gaps; two expected timers updated for the pause, EdwardwOw~ on Delpan added) and the other six checks pass on Sujan's Mac.
- Full log: `tests/logs/0.26.5.md`.
### Discussed, not changed
- ↑ to go back to the start of the round playing: gone; a click on the round in the Rounds tab does that (Sujan, 2 Nov 2026: ↑ always goes to the previous round). The shortcuts list already said "Previous or next round", so its text stays.
- Playback through a pause still runs at the demo's pace: 40 s of everyone standing still in that R7 (`LIMITS.md`).

## 0.26.4 (2026-11-01)

### Fixed
- **Damage numbers on every wallbang kill**: 115 of the 634 wallbang kills on the 64 test demos showed no numbers in the 3D view (62 strict, 52 loose from damage, 1 loose). Their hits through cover came to under 35 HP, and the 35 HP minimum dropped them after the kill had been tied to them, so the killing bullet's own number and ✕ were skipped too: starix on RobbaN (Na`Vi vs SK, Inferno, recorded 24 Oct 2011, event not known, R14 0:26), 12 HP through cover and the 7 he had left, was one (Sujan, 31 Oct 2026). The 35 HP minimum now holds only for damage that didn't kill, so the DAMAGE rows, the **Damage** filter and the timeline's damage marks are as before (Sujan, 1 Nov 2026).

### How it was tested
- `regress_summary.js` (with `compare_all.sh`) on the 64 demos, 0.26.2's build against this one: the 115 bursts added, each ending in its wallbang kill; no wallbang, score or K-D changed. `page/wb_no_numbers.js` (new): 115 kills with no numbers before, 0 now.
- `ground_truth_check.py` (0 mismatches, 7 known gaps) and the other six checks pass on Sujan's Mac.
- Full log: `tests/logs/0.26.4.md`.
### Discussed, not changed
- Showing only the killing bullet on such kills: it would hide the hit through cover that makes 52 of them loose from damage (Sujan, 1 Nov 2026, approving the plan).

## 0.26.3 (2026-11-01)

### Fixed
- **Damage numbers on time**: the numbers, the killing bullet's ✕ and **Glow on hits** come at the moment itself, with the kill feed and the hit sounds, in place of 0.1 s later with the rest of the 3D view (Sujan, 31 Oct 2026). They still sit on the player as the 3D view draws him, so at a kill the ✕ shows beside the victim for a tenth of a second before he falls.
- **The kill feed** is brought up to date every frame, not every 0.1 s with the rest of the HUD, so a kill shows in it in the same frame as its ✕ (Sujan, 1 Nov 2026); before, it could come up to 0.1 s late.

### How it was tested
- `page/hit_numbers_timing.js` (new) on k1ck vs eq, Nuke, DreamHack Winter 2011 and Na`Vi vs FX, Dust2, SEC 2011: on every kill played, the ✕ comes in the same frame as the kill feed; on 0.26.2's build it came 0.1 s after the kill on every one.
- `ground_truth_check.py` (0 mismatches, 7 known gaps) and the other six checks pass on Sujan's Mac.
- Full log: `tests/logs/0.26.3.md`.
### Discussed, not changed
- Kill rings and kill lines in the 3D view stay on the 3D view's time, 0.1 s behind (Sujan asked for the numbers and the ✕).

## 0.26.2 (2026-10-30)

### Changed
- **three.js is built into the page**: r128, from `src/vendor/three.min.js` (the same file as cdnjs's and npm's `three@0.128.0`, by SHA-256), in place of the script from cdnjs, so the viewer keeps working if cdnjs changes or goes down, and a saved copy of `index.html` opens without internet. The fonts still come from Google Fonts (self-hosting stays parked until the move to sujandeswal.com). The page is about 600 KB larger.
- The tests serve that file to older builds (`THREE_JS` defaults to it), and the Python packages are pinned in `tests/requirements.txt`, which `check.yml` installs (Playwright 1.60.0, the Mac's; GitHub had 1.64.1).

### How it was tested
- `start_screen_check.py` (in `check.yml`) now refuses every outside request but Google Fonts: it fails on 0.26.1's build and passes on this one.
- `ground_truth_check.py` (0 mismatches, 6 known gaps) and the other six checks pass on Sujan's Mac; `check.yml` passes with the pinned packages.
- Full log: `tests/logs/0.26.2.md`.
### Discussed, not changed
- Serving three.js as its own file beside `index.html` (the brief's other choice): a saved copy of `index.html` would then need the file next to it, so it's built in. With nothing loaded from cdnjs, `integrity` and `crossorigin` aren't needed.

## 0.26.1 (2026-10-30)

### Fixed
- **Loose wallbangs from damage**: the 0.5 s window allows a millisecond more, since the demo's times are 32-bit floats. Darky's kill on n0rx (k1ck vs eq, Nuke, DreamHack Winter 2011, R15 C4 0:10), with his hit through cover 0.500244 s before, now reads LOOSE WB, as Sujan answered (30 Oct 2026). One more kill changed with it: starix on RobbaN (Na`Vi vs SK, Inferno, recorded 24 Oct 2011, event not known), R14 0:26, AK, now loose from damage.

### How it was tested
- `regress_summary.js` (with `compare_all.sh`) on 64 demos, 0.26.0 against this build: the two kills above changed, nothing else.
- `ground_truth_check.py`: 0 mismatches, 6 known gaps, PASS. The other six checks pass on Sujan's Mac, `panel_click_check.py` after a fix to the test itself.
- Full log: `tests/logs/0.26.1.md`.
### Discussed, not changed
- Kills the sight points call hidden read strict under 50 pixels, sliver kills only at 0 (0.26.0); whether 0 should be the line for both is in IDEAS.md for later, to be checked against Sujan's answers (Sujan, 30 Oct 2026).

## 0.26.0 (2026-10-30)

The sliver kills (Sujan, 30 Oct 2026; the measurements are in IDEAS-ARCHIVE.md, "Sliver kills", and his answers in `docs/review-answers.md`, "Wallbang sliver check").

### Changed
- **Wallbangs**: a kill where some of the finder's 15 sight points see the victim, but the crosshair line goes through cover, now also gets the picture check from the killer's eye, and with under 50 pixels of him in view it's listed: strict at 0 pixels, LOOSE from 1 to 49 (Sujan's split, 30 Oct 2026, in place of option A's LOOSE for all, which he picked first). The points can see a sliver that isn't there: on markeloff's AWP kill on Delpan (SK vs Na`Vi, Train, DreamHack Winter 2011, R40 1:25), which markeloff's own POV video shows was through cover, the 4 clear points sit 3 to 6 units off Delpan's body. Two guards (Sujan, 30 Oct 2026): the kill's positions within 32 units of the snapshots the picture is drawn from, and the damage rule hidden kills already have. A kill already loose from damage stays so. Hovering a LOOSE one's tag says some of the finder's sight lines reach him and how many pixels show. On the 50 test demos this adds 19 wallbangs, 13 strict and 6 LOOSE (M4A1 6, AK 6, Deagle 3, AWP 3, FAMAS 1), each with its numbers.
- **Railings aren't cover** in the picture check: what the map draws but bullets pass at full damage (a `func_illusionary` in a see-through render mode: de_train's and Inferno's railings, Inferno's vines, Nuke's wires) is left out of the picture, as the sight lines already left it out (Sujan, 30 Oct 2026). GeT_RiGhT's kill on markeloff through the highway slope's railing (SK vs Na`Vi, Train, DreamHack Winter 2011, R31 C4 0:09) shows 2,054 pixels of markeloff and stays a normal kill. No wallbang on the 50 test demos changed with it.

### How it was tested
- `regress_summary.js` (with `compare_all.sh`) on the 50 test demos, 0.25.1 against this build: 19 wallbangs added (13 strict, 6 LOOSE), none removed or changed; scores, live rounds, kills and K-D identical.
- `ground_truth_check.py`: 223 kills and 27 scores and K-D on 45 demos, 0 mismatches, 7 known gaps, PASS; 11 of Sujan's 13 answers on these kills pass.
- The other six checks pass on Sujan's Mac; `index.html` matches a fresh build.
- Full log: `tests/logs/0.26.0.md`.
### Discussed, not changed
- **Option A** (every sliver kill under 50 pixels LOOSE) fit 5 of Sujan's 13 answers; the split fits 11. Options B (the same kills, read strict) and C (only where the killing bullet is the killer's only hit, 12 kills) weren't picked.
- **A Nuke vent as cover for the first bullet through it** (Sujan's note on the sliver check, 30 Oct 2026) was withdrawn the same day: breakable surfaces (vents, glass, shutters) are never cover, even for the bullet that breaks them, as since 0.22.0; an unbreakable one, such as the semi-glass door at Nuke's lower site, stays cover even where the player shows through it (Sujan, 30 Oct 2026). Nothing in `tests/expected/` relied on the exception.

## 0.25.1 (2026-10-29)

### Added
- **Source on GitHub** on the start screen, after the version in its footer ("Version 0.25.1 · Source on GitHub"), linking to https://github.com/deswalsujan/cs16-demo-viewer in a new tab, in the link colour of the shortcuts panel's **What's new** and **Report a bug**. **Clear saved files** stays where it was. No mockup: one link in an existing line (Sujan, 29 Oct 2026).

### How it was tested
- The footer measured and screenshotted in the headless browser at 1440, 375 and 320 px wide: on one line with the button at 1440 px; at 375 and 320 px the button wraps under the version and the link, which stay on one line; nothing overlaps and the page doesn't scroll sideways. Screenshots checked by eye.
- `start_screen_check.py` now also checks the link (address, new tab, `rel="noopener"`, its words) and the footer at 375 px; it fails on the 0.25.0 build and passes on this one. `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass on Sujan's Mac; `python3 build.py && git diff --exit-code -- index.html` is clean.

## 0.25.0 (2026-10-29)

POV mode comes into main behind a **POV mode** setting, off by default (Sujan, 29 Oct 2026; work item 6.5). It was built on `wip/pov-mode` from 3 Oct 2026 in its own copy of the viewer (IDEAS-ARCHIVE.md, "In progress: POV mode", has every part and how it was tested there) and is ported onto main's code by hand, without merging or rebasing that branch, which stays until Sujan deletes it (deleted by Sujan, 30 Oct 2026). With the setting off, every demo plays exactly as in 0.24.0, a POV demo's recording player at the map's zero point included (Sujan, 29 Oct 2026). It turns on by default for POV demos once Sujan signs it off.

### Added
- **POV mode** in **View settings** ("for demos recorded by a player"), a checkbox saved like the others, off on a first visit. A POV demo's load summary says whether it's on, and while it's off has a **Turn on POV mode** button. Changing it with a POV demo open opens that demo again at the same moment. No mockup (Sujan, 29 Oct 2026).
- With it on, a POV demo plays as the branch built it: the recording player where he really was (from his own state; the snapshots never carry it), his own view about 80 times a second with his recoil and zoom, locked to what his game showed (his eyes, the death camera behind his body, then whoever he watched), his crosshair opening with his shots at 70% of the game's size in his `config.cfg` colour, his gun's own recorded animations, his HUD in the game's sprites, the spectator bars, shot sounds from where they were fired and his own shots, teammates' HP, no player numbers, and the note when the server held enemies back.
- Kills by or on him get his position before the late-kill retiming, the wallbang finder and the picture check read them (52 of 52 on Match 1 joined, CT and T).
- Joining the parts of a POV map keeps all of it, each part's recording player on his own stretch.

### Changed, in POV mode only
- What POV mode gets of the HLTV viewer's changes since 0.16.0 (Sujan, 29 Oct 2026: all of them, except where the plan said otherwise): round announcements, kits and the carried bomb in 3D, on the Tab scoreboard and on the radar (when his game had them), kill feed icons, short names, the C4 countdown above the view and in the spectator bars, the 0.22.0 rules for cover, strict and LOOSE wallbangs, light purple for loose.
- The exceptions: his own crosshair, so **View settings** hides the Crosshair size there; no wallbang damage, and so no loose wallbang from damage (the server sends a player only his teammates' health), so **View settings** hides **Glow on hits** there too (Sujan, 29 Oct 2026) and the Wallbangs list's **Damage** filter says why on hover; the kill marker's ticks start past his crosshair's arms as it opens and closes; no ring around the victim while the view is in someone's eyes. His view, gun, crosshair and HUD stay on the moment itself, and the other players are drawn 0.1 s behind it as in the HLTV viewer, Sujan's pick of 29 Oct 2026 (measurements below).
- The HUD's round timer follows the timer messages (Sujan, 29 Oct 2026): hidden from the plant's BombDrop message, as the game's client hides it, and back with the next RoundTime message, which a ReGameDLL server with `mp_show_bomb_timer 1` sends right after the plant with the C4's time left (ReGameDLL `wpn_c4.cpp`, `ggrenade.cpp` and `player.cpp`, read 29 Oct 2026). Before, the branch hid it at every plant.
- The hidden-enemies note writes **See through walls** in bold, where it had single quotes.

### How it was tested
- **The reader**, `tests/demo-probes/reader_compare.mjs` (new): 0.24.0's reader (`0de2f7f`) and this one on 61 demos, every field compared value by value. The 54 HLTV demos (the 38 in the Mac's Half-Life folder and 16 from `~/Downloads/test demos` and `~/Downloads/test-demos-2`, listed in `tests/README.md`) are identical. The 7 POV demos are identical in every field 0.24.0 returns; the new reader adds `povData` and the recorder's position on kills by or on him (Match 1 T, public server, de_barcelona, 27 Mar 2025: 55,960 view frames, 8 kills by him and 2,582 shots with a spot, as the branch measured, and 6 kills on him). None of the 7 POV demos has a slow-motion stretch.
- **With POV mode off**, `tests/compare_all.sh` (now runs on macOS) with `tests/page/regress_summary.js` (new: score, live rounds, kills, every player's K-D, every wallbang with its tag once the picture check is done, every damage burst with its shooters) on the 0.24.0 build and this one, the same 61 demos (the 7 POV demos too, with the setting off): 61 of 61 identical (45 from the Half-Life folder, 16 from the two test folders, through an APFS clone of the folder with those 16 demos in it, which takes no disk space). Every run loaded its map and finished the picture check. Compared: 15,855 kills, 820 players' K-D, 610 wallbangs (410 strict, 200 loose, 177 of those from damage) and 1,016 damage bursts. A first run differed only in a timing field the script returned, since dropped.
- **With POV mode on** (`harness.py` has a `POV_MODE` setting now), the branch's scripts, copied to `tests/page/`, on Match 1 CT and T and Match 3 (public server, css_cache, 28 Jul 2022), with screenshots checked by eye. They give the branch's results: view about 82 frames a second; at his gun kills his aim a median of 0.86° (Match 1 T, 8 kills), 1.98° (Match 1 CT, 23) and 2.27° (Match 3, 33) from the victim's head; the view on him in every sample while alive (752, 1,602 and 4,097); shot sounds 2,582 from the message's spot, 847 from the shooter and 11 skipped (Match 1 T), his own 361 shots; the crosshair through his 30-shot spray on Match 1 CT at 0:28 gap 4, 12.1 after 4 shots, 15 at the last, 4.9 half a second later; the death camera then first person on shizznit after 4.4 s (T) and 5.2 s (CT); the HUD at 0:30 on Match 1 CT health 41, armor 70 with helmet, M4A1 16 | 90; the spectator bars and the note (50 enemy sightings against 5,266 for teammates). One count differs by a few samples: after his deaths the view is in a player's eyes in 493 of 611 samples on Match 1 T (the branch had 490) and 937 of 1,089 on Match 1 CT (919). The Mac's folder has no `cstrike/config.cfg`, so his crosshair's colour was checked only with the defaults.
- `tests/page/pov_setting.js` (new) on Match 1 T: the load summary's line and **Turn on POV mode** with the setting off; the button opens it again in POV mode at the same moment, the camera buttons and arrows gone, **View settings** down to Team colours, Quality and **POV mode**. Screenshot checked.
- Match 1's CT and T files joined in POV mode: 167,586 view frames (both files), his track real in both parts and never at the zero point while alive, 52 kills by or on him, all with a position.
- **The 0.1 s question**, `tests/page/pov_lag_compare.js` (new): at his gun kills, his aim against the victim drawn at the moment and 0.1 s before it, on the kills where the victim has a position at both moments (129 kills on the 7 POV demos). Median off at 0 and 0.1 s: Match 1 CT 1.49° and 1.56° (18 kills), Match 1 T 1.49° and 1.45° (6), Match 2 CT (public server, de_mirage_32, 27 Mar 2025) 2.40° and 2.20° (14), Match 2 T 1.53° and 1.35° (8), Match 3 1.47° and 1.48° (23), Match 4 (public server, de_nuke32, 24 Aug 2021) 2.23° and 2.53° (35), Match 5 (public server, de_nuke32, 25 Aug 2021) 2.97° and 3.28° (25). Kill by kill, 47 are closer at 0 s, 55 at 0.1 s, 27 the same. Neither lines up clearly better; Sujan picked 0.1 s (29 Oct 2026).
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py` (now also: **POV mode** off on a first visit), `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass on the 0.25.0 build, on Sujan's Mac (Playwright in a virtual environment outside the repo, 29 Oct 2026); `python3 build.py && git diff --exit-code -- index.html` is clean.

### Discussed, not changed
- **The 0.1 s delay in POV mode**: the other players stay 0.1 s behind, as in the HLTV viewer, Sujan's pick of 29 Oct 2026; measurements under "How it was tested".
- **His exact aim for the wallbang finder**: his kills are judged with the snapshots' aim, as on the branch. The aim in his own frames, about 100 times a second, could judge them more precisely ("POV demos" in the archive); not done.

## 0.24.0 (2026-10-28)

Wallbang damage, Sujan's level 3 of wallbang, and loose wallbangs found from the demo's damage. Built and checked as a trial on branch `wip/wallbang-hits` (26 to 28 Oct 2026, its own page https://claude.ai/artifact/APnX9iobz6AAEDFsGaAe9L), then merged.

### Added and changed
- **Wallbang damage found in the viewer** (`computeHits` in `src/template.html`, grown from the prototype `tests/page/wb_hits.js`, which it now supersedes): hits through cover that didn't kill, grouped in bursts (each hit within 2 s of the last), listed from 35 HP with every shooter's share; a burst ending in a wallbang kill joins it. Each health drop is paired with its hit sound, the earliest unused one up to 0.4 s before it (in some demos the health follows the sound by 0.1 to 0.33 s, several readings at once: tyloo vs mTw, Nuke, e-Stars Seoul 2009, R15, zonic; NoA vs Pentagram, Train 2006, R10, neo), and judged at the sound's time; a death reading takes its own sound, so the kill's headshot sound isn't given to the hit before it. Enemies whose fire events the demo left out compete when they aim within 32 units (Go's spray on zonic, R15 27:45, has one fire event in two seconds: GoodRifle, 76 units off, had taken his headshot; now Go has all of it, 42 HS, 10, 10, and the kill for 38). Falls (a drop on landing after 100 units or more) and grenade blasts are left out, and so is damage a wall can't let through.
- **Wallbangs list**: filters **All · Strict wb · Loose wb · Damage**, each with a tooltip; rows tagged STRICT WB, LOOSE WB or DAMAGE; under the gun the health taken and the hits it took ("88 HP (1 HS, 4 hits)"), on every wallbang kill too (Sujan, 26 Oct 2026), a kill with no hit through cover before it showing the killing bullet alone ("5 HP (1 hit)"), and teammates' share on a line of its own (Sujan, 26 Oct 2026: "Xi '2q' Wang 49 before" was cut off at "War"). "Hits" are the bullets other than headshots (Sujan, 26 Oct 2026). A damage row opens the burst 3 s early through the main shooter's eyes. Copy list adds the damage rows. In the Kills list a loose kill reads LOOSE WB, a strict one keeps WALLBANG.
- **Timeline**: damage as hollow diamonds in the damage colour.
- **On the player hit, in 3D** (option C, chosen by Sujan 26 Oct 2026; A, his label, and B, a chip, dropped): each hit's damage floats up beside his head and fades in 0.9 s ("−49 HS", "−12"), above the crosshair's arms when it would touch them. **Glow on hits** in **View settings**, a checkbox, on by default: a short pink glow at each hit through a wall, the killing bullet too (Sujan, 26 Oct 2026). Through a player's eyes or from behind him, only his own hits show their numbers and glow (Sujan, 26 Oct 2026: in whimp's view at R23 1:10, tyloo vs mTw, Nuke, e-Stars Seoul 2009, four other players' hits showed); in Free view everyone's.
- **3D timing like the game** (Sujan, 26 Oct 2026, no switch): the 3D view runs 0.1 s behind the kill feed, timers, sounds and radar, as the game's demo player seems to (Dosia's kill on cArn, fnatic vs Moscow Five, Nuke, DreamHack Summer 2011, R2 1:13: the game shows cArn in the doorway at the kill feed). The wallbang finder and the picture check still judge at the killing shot.
- **Crosshair sizes moved down a step** (Sujan, 26 Oct 2026: large was too big): large is the old medium, medium the old small, small is new (arms 3 to 8 px). A size saved before keeps its look (old small reads medium, old medium and large read large); with none saved it's large, the old default look.
- **Loose wallbangs found from damage** (Sujan, 28 Oct 2026, from his check of 165 kills on the check page https://claude.ai/artifact/AijsuFRmrrp6CDMcoNFoqH: 156 loose, 9 not sure, none no). A kill the 15 points see, with the killer's crosshair line through cover, is a loose wallbang when a bullet of the killer's landed 0.5 s or less before the kill with less damage than his gun does in the open at that distance for that hit sound (`openLow`, the game's numbers from ReGameDLL; only a surface explains it). Not counted: an unsure shooter, a teammate of the victim who fired at him then, or another player on the line (a bullet through a player isn't a wallbang, Sujan 28 Oct 2026; cArNaGe on STRIKE, Sweden vs Ukraine, Train, ClanBase NationsCup XI). A hit matched by the killer's aim alone (demos that lose fire events) counts, since the kill confirms he was shooting at him (Sujan's yes, 28 Oct 2026). Kills where the bullet through cover came earlier, or the killing bullet was in the open, stay normal kills (Sujan: same spray only). Those hits join the kill's burst, so it shows its numbers; the hover on LOOSE WB gives the bullet ("12 HP where his gun does at least 27 in the open").
- **Loose wallbangs in light purple** wherever they're marked (Sujan, 28 Oct 2026: easier to tell from a strict one): the crosshair marker in Player's eyes, now labelled LOOSE WB, the ring around the victim, the kill line, the timeline diamond, the kill mark on the floating numbers, the death banner ("loose wallbang") and the shortcuts panel, which explains LOOSE WB. Strict wallbangs stay pink.
- **Kill mark on the killing bullet** (option A, Sujan 27 Oct 2026): its floating number is the health he had left, so it ends in a pink ✕ ("−8 HS ✕"); whimp's "−8 HS" on Go (tyloo vs mTw, Nuke, e-Stars Seoul 2009, R23 1:09) read like an 8-damage headshot. Option B (✕ with no number) was the other one shown.
- **Enemies with no fire event at a hit only compete in demos that lose fire events** (27 Oct 2026, from Sujan's b11 "not sure" and his catch on EneRyYyYy). The finder counts, per demo, how many gun kills have the killer's fire event at the kill: 94 to 100% in the 2010 and 2011 Nuke demos (k1ck vs eq, DreamHack Winter 2011: 193 of 193), 47 to 71% in the 2008 and 2009 ones (tyloo vs mTw: 114 of 235; mousesports vs SK, Extreme Masters II: 125 of 266; SK vs eSTRO, WCG 2008: 155 of 217). At 90% or more, an enemy merely aiming at him can't take a hit; below, he can as before (Go on zonic still has his 42 HS). Fixed in k1ck vs eq, Nuke, DreamHack Winter 2011: szrtech's burst (R25 1:24) is back, 63 HP (coachi 9, 9, spekz 9, mUtcb 36 HS; n0rx, aiming 9 units off, hadn't fired: his first shot came 0.09 s later); EneRyYyYy's "78 HP (1 HS)" from coachi (R26 1:30) is gone: fox's FAMAS fired it (from 708 units a FAMAS headshot on a helmet does exactly 78; coachi's M4 from 799 would do 84, and coachi's first shot came 0.6 s later), and it was in the open (more than a FAMAS does through a wall); fox's own 9 and 9 through the wall make 18, under 35. Other bursts it changes are under "How it was tested".

### How it was tested
- Level 2 measured, 27 Oct 2026 (Sujan's GO, after cArn's bullets): `seen_through_cover.js` (new) on the 50 demos, run on the Linux VM on Sujan's Mac (`compare`-style, 3 at a time, a few minutes). 799 kills where the 15 points see the victim and the crosshair line goes through cover. A bullet of the killer's that only a surface explains (less than the gun does in the open at that distance, for that hit sound; shooters unsure, grenade blasts, falls and possible teammate hits left out): 167 within 0.5 s of the kill, 47 earlier, 11 more where the killing bullet itself was in the open (he had more health left than a surface lets through). No proof: 474. Killing bullet in the open: 100. The model checked against 2,171 hits on 6 demos (`__calib`): clear-line hits peak where the game code says, cover-line hits at about half. Listed on the check page https://claude.ai/artifact/AijsuFRmrrp6CDMcoNFoqH (every bullet per kill; Sujan's answers in its store, collection `answers`).
- Loose wallbangs from damage, 28 Oct 2026, on the Linux VM on Sujan's Mac: `v024_dmgloose.js` (new) on the 50 demos: 168 loose wallbangs from damage (566 wallbangs: 393 strict, 173 loose), every one with its numbers; 166 of them are the kills `seen_through_cover.js` puts in the same spray (2 more where computeHits finds the shooter and the probe doesn't; 2 of the probe's left out, where the shooter aimed more than 64 units off). Of Sujan's answers, 128 he called loose are listed, and 3 of his 9 not sure (NIKO on LoordB, FX vs Lions, Nuke, R10 0:22; hool on fR11, Fnatic vs ALTERNATE, Nuke, R20 0:40; markeloff on NEO, Na`Vi vs FX, Dust2, SEC 2011, R4 0:47). k1ck vs eq, Nuke, DreamHack Winter 2011: 8, among them spekz on DECE (R2 1:18, 16 HP at -0.09 s where the AK does 25 in the open, numbers 65 HP). `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass; no page errors on the 50 demos.
- Light purple for loose, 28 Oct 2026: `loose_colours.js` (new) on k1ck vs eq, Nuke, DreamHack Winter 2011, R2 1:18, spekz on DECE: the LOOSE WB tag reads rgb(201, 163, 232) and the kill mark on the numbers is light purple (screenshot); strict kills unchanged.
- Wallbang damage, 26 Oct 2026: `v024_hits.js` on FX vs Lions, Nuke, DreamHack Winter 2010: 27 bursts (14 with a kill, 8 of them the killing bullet alone), 13 damage rows; filters 28, 14, 1, 13; every kill row with its numbers; Xizt's burst (R18 0:55) 88 HP, 49 HS, 12, 12, 12 and the kill for 3, "(1 HS, 4 hits)"; screenshot of the numbers in Player's eyes. `burst_dump.js` (new): zonic, tyloo vs mTw, R15: Go 42 HS, 10, 10 and the kill; neo, NoA vs Pentagram, R10: no damage burst (Paddy's five hits were in the open, see IDEAS.md). `hit_probe.js` (new, 26 Oct 2026): every health reading, hit sound and fire event around a kill, for checking numbers by hand: tyloo vs mTw, R23 1:09, whimp on Go: 9 by zonic, then two helmet sounds on Go from whimp (47 to 8, the kill), so 39 HS and the kill for 8; R25 1:22, whimp on 2q: 2q at 20 HP from 8 s before, then 9, 9 and the headshot for the last 2. `hits_view.js` (new): whimp's eyes at R23 1:09, only his numbers and the glow on the killing bullet; the Wallbangs row for Go on zonic with "Xi '2q' Wang 49 before" on its own line. `v024_lag.js`: at the kill message the camera reads Dosia's aim from 0.1 s before (179.00) with the kill feed showing. `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.
- Kill mark and fire-event rule, 27 Oct 2026, on the Linux VM on Sujan's Mac (`CHROME` set to a Chromium from GitHub): `bursts_all.js` (new) on the 8 Nuke demos before and after the change. Unchanged: the three that lose fire events (tyloo vs mTw; mousesports vs SK; SK vs eSTRO `-0811082043-`), mTw vs Lions, DreamHack Summer 2011, and FX vs mTw, Xperia Play 2011 (`-1104240212-`). Changed: k1ck vs eq, as above, plus fox's 72 HP from DECE (R5 1:28, 58 HS and 14) gone (DECE's nearest fire event was 77 s before), fox's burst from SeDaN (R15 1:11, b12, which Sujan answered real at 77 HP) back to 77 from 44, and fox's 40 HP with the kill (R26 1:29) now the killing bullet alone (SeDaN's 9 had no fire event); fnatic vs Moscow Five, Nuke, DreamHack Summer 2011: Fox's 46 HP (R5 1:29) now 36, one 12 given to Gux^pingu, who fired, in place of Xizt, who didn't; FX vs Lions, Nuke, DreamHack Winter 2010: kHRYSTAL's burst from NEO (R18 0:46) 63 HP from 51 (a hit that tied with an aiming enemy now goes to NEO). Of the 24 bursts Sujan checked, only b11 and b12 change, both toward his answers. `fire_check.js` (new) gives the fire-event counts above (and NoA vs Pentagram, Train 2006: 147 of 213). `round_hits.js` (new) for szrtech, EneRyYyYy and cArn. Screenshots: whimp's eyes at R23 1:09 with "−8 HS ✕"; mUtcb's eyes at R25 1:24, k1ck vs eq, with "−36 HS" on szrtech. `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.
- Before the merge, 28 Oct 2026: `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass on the 0.24.0 build.

### Discussed, not changed
- **Dosia on cArn** (fnatic vs Moscow Five, Nuke, DreamHack Summer 2011, R2 1:13) stays a normal kill: his four bullets were 30, 22, 37 and the kill; 30 and 37 are more than an M4 does after a surface at 757 units, and 22 fits a leg in the open. No bullet that must have gone through, as Sujan saw in the game's demo player.
- **Kills where the bullet through cover came earlier** than 0.5 s before the kill, or where the killing bullet itself was in the open, stay normal kills (Sujan, 28 Oct 2026: the same spray only). On the 50 demos about 40 and 10.
- **A bullet through another player** isn't a wallbang (Sujan, 28 Oct 2026). A hit with a player on the line is left out of the proof.
- **NEO on Edward** (Na`Vi vs FX, Dust2, SEC 2011 final, R23 1:09): Sujan saw NEO reloading at a hit the first probe gave him; the demo has no shot of NEO's there (that demo loses fire events) and no reload sounds, so it can't say. Outside the same spray, so not a loose wallbang either way.
- Found while checking: the short names leave a bracket, "[fnaticMSI.cArn]" reads "cArn]" (fnatic vs Moscow Five, Nuke, DreamHack Summer 2011). In IDEAS.md, not fixed yet.

## 0.23.0 (2026-10-25)

Sujan's three levels of wallbang (24 Oct 2026), the first two: a kill by a bullet through cover is a wallbang whether or not part of the victim was in view. Line decided from a pixel count, as Sujan asked (25 Oct 2026: "do a pixel count first and based on the results accordingly make a recommendation and apply it").

### Changed
- **Wallbangs where part of the victim was in view are listed again, tagged LOOSE.** 0.22.0 dropped a wallbang when 100 or more pixels of the victim showed from the shooter's eye at the killing shot. The count now splits instead: under 50 pixels it's a strict wallbang (nothing of him in view), 50 or more a loose one, kept in the Wallbangs list with a LOOSE tag (in the Kills list beside WALLBANG), the pixel count on hover, and "LOOSE: part of him in view" in Copy list. The heading says how many of each. Example: FX vs Lions, Nuke, DreamHack Winter 2010, R13 1:19 NIKO on LoordB (124 pixels) is back as LOOSE; R22 0:47 THREAT on LoordB (38) is strict.
- **Why 50.** The count on 50 demos (the 34 in Sujan's Half-Life folder and 16 HLTV demos from his two test folders): of 398 kills the finder's 15 points call wallbangs, 364 show 0 pixels, 13 show 1 to 49, 5 show 50 to 99, 16 show 100 or more. Sujan's answers of 24 Oct 2026 had 742 on gob b (49) hidden, and Xizt on ED1K (53), pita on zonixx (67), minet on ceh9 (69) and Edward on 742 (98) in view, so 50 fits 5 of his 7 close calls. It misses NEO on ArcadioN (FX vs mTw, Nuke, Xperia Play 2011, R11 0:41, 74), which he finds hidden, and gob b on Xizt (fnatic vs mousesports, Forge, IEM6 Guangzhou, R14 1:05, 223). A line at 1 (strict only at 0) would miss 742 on gob b as well. The 12 kills at 100 or more that Sujan checked were all in view, so they read LOOSE.
- The shortcuts list explains LOOSE beside WALLBANG · HS.

### How it was tested
- `v022_seen.js` on 0.22.2 over the 50 demos for the count above (`compare_all.sh`, now with `JOBS` and `TIMEOUT` settings for a small machine: 2 at a time, about 14 s a demo).
- `v023_levels.js` (new) on the same 50: 398 wallbangs listed (382 in 0.22.2: the 16 at 100 pixels or more come back), 377 strict and 21 LOOSE; every LOOSE kill tagged in the Wallbangs list and in its Kills list row, no strict one tagged, none at 50 pixels or more left strict. Screenshot of the Wallbangs list on FX vs Lions checked.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

### Discussed, not changed
- **Sujan's question on the kill feed: no delay** (`tests/demo-probes/kill_moments.mjs`). In these demos the killing shot, the last hit, health 0, the death sound and the kill message share one snapshot, and the viewer starts the kill feed, the death animation and the picture check there. Details in IDEAS.md, "Three levels of wallbang".
- The level 3, wallbang damage that didn't kill, is next: mockups first (IDEAS.md).

## 0.22.2 (2026-10-24)

### Fixed
- **Clicking one of two kills that happened at the same moment picked the other one.** The Kills list found the clicked kill by its time, and kills that arrive in one snapshot share it, so the first of them won: FX vs Lions, Nuke, DreamHack Winter 2010, R20 C4 0:05, NEO's wallbang on NIKO showed KUB3N's view, as KUB3N killed Xizt in the same snapshot (Sujan, 24 Oct 2026, with a screenshot). Rows now carry the kill's place in the list. The Wallbangs list had the same code, and only looked right because one of the two was a wallbang.

### How it was tested
- `v022_same_time.js` (new) on FX vs Lions, R20: clicking KUB3N's row and NEO's row in the Kills list picks each kill and follows its own killer; NEO's row in the Wallbangs list follows NEO.
- `v021_skip_tags.js` and `v021_time_cells.js` as before; `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

### Discussed, not changed
- **Sujan's check of 0.22.0 and 0.22.1, 24 Oct 2026** (34 cases on the review page https://claude.ai/artifact/Y4V77jgiF3SEb79HJfLVKu; full results in IDEAS.md): the lamp posts (3), the window (1), the skips across a round restart (5) and the small fixes (6) all right. Of the 13 wallbangs the picture check dropped, 12 right; gob b on Xizt (fnatic vs mousesports, Forge, IEM6 Guangzhou, R14 1:05, 223 pixels) he finds hidden at the moment of the kill. Of the 6 closest calls it kept, 4 had the victim in view (53 to 98 pixels), so the 100-pixel line is too high. Left as it is for now: Sujan proposes three levels of wallbang instead (IDEAS.md), which would turn the line into a split rather than a cut.

## 0.22.1 (2026-10-23)

### Fixed
- **Wallbangs through Inferno's lamp posts.** The post you see is a func_illusionary, which bullets pass through; around it sits an invisible func_wall of the same size, which bullets hit. 0.22.0 stopped the invisible box counting as cover anywhere, so a victim fully hidden behind a post and shot through it lost his wallbang: ave on PASHA, FX vs mTw, Inferno, Xperia Play 2011, R9 0:53. The finder now judges sight and bullets separately: the lines to the victim's body count what's drawn (the post hides him, the invisible box doesn't), and the crosshair line counts what a bullet hits (the box stops it, the post doesn't). mooN on Zeus (ALTERNATE aTTaX vs Virtus.pro, Inferno, Extreme Masters II, R8 0:48) stays dropped: Zeus stood beside the post, in view. See through walls also treats the posts as hiding a player now.
- In the picture check, the holes of a fence, grate or ladder are filled only when bullets hit it (Sujan: fences count as cover). Railings and vines that bullets pass through (func_illusionary) stay see-through, as in the game. ALTERNATE aTTaX vs Virtus.pro, Inferno, Extreme Masters II, R10 1:02, paN's AK headshot on Edward: Edward's head shows through the balcony railing above the plank floor paN shot through (856 pixels), so it's no longer listed.

### How it was tested
- Wallbang lists with the maps, 0.22.0 against 0.22.1, on the 29 Dust2, Inferno, Mirage and Tuscan demos of Sujan's Half-Life folder and test folders (the maps with drawn-only brushes; Nuke, Train and Forge have none and are unaffected): 27 identical; ave on PASHA back; paN on Edward removed. Both pictures checked by eye.
- 0.22.0 against main (0.21.1) on more demos, the same day: SK vs WinFakt, Mirage, IEM6 New York, now that Sujan added de_mirage to his Mac: wallbangs unchanged (2 and 2). The 19 demos of his two test folders (`~/Downloads/test-demos-2` and `~/Downloads/test demos`, not counting the copy of the regression set and the POV folder): scores, rounds and K-D identical on all 19; wallbangs 132 to 118, every one removed either reported by Sujan, a kill on a skip across a round restart, or the picture check (also mousesports vs SK, Nuke, Extreme Masters II, R5 1:35 Kapi O on Tentpole, 163 pixels).
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

## 0.22.0 (2026-10-23)

From Sujan's feedback of 23 Oct 2026, on the WCG 2008, Extreme Masters II, EM3 2009, e-Stars Seoul 2009, ESWC 2010 and DreamHack Summer 2011 demos he added (events in `tests/README.md`). The rule for bodies in view was decided by Sujan the same day.

### Fixed
- **Wallbangs where part of the victim was in view.** The finder tests 15 points on the victim's body, and they missed a head or shoulder showing over cover: SK vs eSTRO, Nuke, WCG 2008, R15 C4 0:23 hee on walle; roccat vs fnatic, Inferno, Extreme Masters II, R13 1:37 Torgersen on Niko; MYM vs mTw, Dust2, EM3 2009, R28 1:21 LoordB on MJE (Sujan, with screenshots). Every wallbang the points leave is now also drawn from the killer's eye at the killing shot, with the map as it was at that moment and the victim's body posed for it. If 100 or more pixels of his body show past the walls, it's not a wallbang. The picture is always the same size around the victim (640 x 400, 220 units high at his distance), so the count doesn't depend on the screen: 100 pixels is a patch about 5 by 6 units, a piece of a head. Only the body counts: a gun barrel past the corner doesn't (paN on Edward, ALTERNATE aTTaX vs Virtus.pro, Inferno, Extreme Masters II, R10 1:02, stays). This is the check parked on 5 Oct 2026 as not conclusive; at the killing shot itself, with a 100 pixel line, it fits all three of Sujan's cases (210, 371 and 907 pixels).
- **The boxes around Inferno's lamp posts counted as walls.** They are invisible brushes, there for players to bump into. ALTERNATE aTTaX vs Virtus.pro, Inferno, Extreme Masters II, R8 0:48 mooN on Zeus was listed with Zeus in full view (Sujan's guess was right). Invisible brushes (a see-through render mode with no amount) are now never cover: not for the finder, See through walls or the camera.
- **Kills through what bullets break.** Nuke's vents and upper-site windows and Inferno's shutters (a func_breakable not flagged "only trigger") aren't cover for the finder any more (Sujan: a kill through them isn't a wallbang). SK vs eSTRO, Nuke, R22 C4 0:13 zet on solo through the vent; tyloo vs mTw, Nuke, e-Stars Seoul 2009, R4 1:03 Xuefeng on ave and R22 1:11 Sunde on Xuefeng through the windows. RobbaN on hee, SK vs eSTRO, Nuke, R26 1:21, stays, as Sujan wanted: the vent was already gone, and his line passes only through its frame. Dust2's crates (only the bomb breaks them) and Nuke's sliding glass doors at the lower site still count as cover, and so do fences, grates and ladders (Sujan).
- **Skips across a round restart weren't found.** HLTV sometimes leaves out the end of a round and the restart together, so the kills that ended the round arrive in the snapshot where everyone is back at the spawns. The skip finder ignored every jump near a round start, since that is normally the respawn; it now counts one when kills arrive in that same snapshot. Sujan's cases: roccat vs fnatic, Inferno, Extreme Masters II, R18, R21 and R26 (he took it for slow motion); fnatic vs Moscow Five, Nuke, DreamHack Summer 2011, R4 1:22 ED1K and Dosia; mTw vs Lions, Nuke, DreamHack Summer 2011, R23 minet on dennis; Burning vs FairFrag, Inferno, ESWC 2010, R17 Rara on HaRts. These kills get // in the Kills list and the skip note, and leave the Wallbangs list: the finder had judged them from the next round's spawns, thousands of units apart (Orwall's AWP on coNTE, roccat vs fnatic, R21: "4,023 units" of wall). Their timer is now the round's own as last recorded (minet on dennis read "freeze 0:15", the next round's freeze time; now 1:20).
- **A 13-second HLTV file read as a POV demo** (SK vs eSTRO, Train, WCG 2008, `-0811081859-`): it has no round marker, which was taken to mean a demo recorded by a player. A demo is now POV only when it also has no HLTV audience updates, which only HLTV recordings carry. Sujan's POV demos still read as POV (checked on Match 1, T side).
- **The timeline's hover note ran off the window** at the left and right ends (the skip note at round 3). It's measured after it's filled and kept whole inside the window.
- **"Freeze 0:15" ran into the gun icon** in the Kills and Wallbangs lists. It now reads on two lines, "freeze" and the time.

### Changed
- **Full screen has its own first note:** "Full screen. Move the mouse to the top, right or bottom edge for the controls. F or Esc leaves it." Choosing Full screen first showed Theatre mode's note, which says T leaves it.
- **Back on the Rounds tab, the list opens at the round playing** (it opened at the top, so at round 23 it had to be scrolled by hand).
- **"Add another part…" is greyed out while the picker row is open** in the Join card. Clicking it there only closed the empty "Pick a demo…" row.

### How it was tested
- Every demo in Sujan's Half-Life folder (34: the 31 of the regression set and the three he added: fnatic vs Moscow Five; tyloo vs mTw; Burning vs FairFrag), brought over from his Mac, main's build against 0.22.0:
  - Scores, every round's winner and every player's K-D overall, on T and on CT (`match_detail.js`): identical on all 34.
  - Wallbang lists with the maps (`wallbang_list.js`, which now waits for the picture check): 287 to 262 on 33 demos (no de_mirage.bsp in the Mac's folder, so SK vs WinFakt, Mirage, IEM6 New York has no list there); 17 identical. Every one removed, with why:
    - picture check (pixels of the body in view at the shot): f0cus on ave, mTw vs Na`Vi, Tuscan, ESWC 2010, R24 1:31 (240); markeloff on minet, same match, file `-1007031645-`, R4 0:36 (172); gob b on Xizt, fnatic vs mousesports, Forge, IEM6 Guangzhou, R14 1:05 (223); NEO's AWP on markeloff, Na`Vi vs FX, Train, SEC 2011, R23 C4 0:01 (561); B1ad3 on RobbaN, R9 0:59 (165) and cArNaGe on edzie, R23 1:25 (743), Sweden vs Ukraine, Train, ClanBase NationsCup XI; NIKO on LoordB, FX vs Lions, Nuke, DreamHack Winter 2010, R13 1:19 (124); starix on f0rest, R12 C4 0:04 (138) and markeloff's AWP on Xizt, R20 0:36 (410), fnatic vs Na`Vi, Dust2, GameGune 2012; ceh9 on XEK, Na`Vi vs Moscow 5, Inferno, DreamHack Winter 2011, R25 0:54 (872). Not yet seen by Sujan (IDEAS.md).
    - lamp post boxes: KUBEN on gob b, mousesports vs AGAiN, Inferno, ESWC 2011 final, R21 0:51; ave on PASHA, FX vs mTw, Inferno, Xperia Play 2011, R9 0:53; XEK on ceh9, Na`Vi vs Moscow 5, Inferno, DreamHack Winter 2011, R7 1:15. (ave on PASHA is back since 0.22.1: PASHA was hidden behind the post.)
    - Nuke's upper windows: tyloo vs mTw R4 1:03 and R22 1:11.
    - on a skip across a round restart: FX vs SK, Inferno, IEM5, R27 (2); fnatic vs Moscow Five R4 (2); k1ck vs eq, Nuke, DreamHack Winter 2011, R4; mTw vs Lions R19 and R23; tyloo vs mTw R28; fnatic vs EG, Dust2, EM3 2009, R19 (killer and victim 3,514 units apart); Burning vs FairFrag R17.
  - Skips across a round restart (`restart_skips.js`): none in the 7 SK vs eSTRO files, Na`Vi vs FX, Dust2, FX vs Lions, GameGune 2012 or NoA vs Pentagram; each one found has kills in the respawn snapshot.
- Sujan's demos in `~/Downloads/test-demos-2`: the picture check (`v022_seen.js`) drops hee on walle (210), Torgersen on Niko (371), LoordB on MJE (907) and ave on TAZ, MYM vs mTw, R29 C4 0:13 (210); paN on Edward stays (0 for the body). mooN on Zeus, zet on solo (R22) and the restart-skip kills leave the lists (`wb_detail.js` names what blocked each).
- `v022_ui.js` (new) on mTw vs Lions, Nuke: minet on dennis in R23 at 1:20 with //, not a wallbang; a freeze cell on two lines; the Rounds tab scrolled to R23 from the Kills tab; the hover note inside the window at the left end, round 3's skip, the last skip and the right end; "Add another part…" disabled with the picker open; Full screen's note.
- `v019_skips.js`, `v021_skip_tags.js`, `v021_c4_countdown.js` and `v021_time_cells.js` give the same results as on 0.21.1. `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py` (34 demos), `late_kill_timing_check.py` and `panel_click_check.py` pass.

### Discussed, not changed
- **SK vs eSTRO, Dust2 and Nuke, WCG 2008, don't join** (Sujan): the small files aren't parts. `-0811081854-` (Dust2, 5 minutes, 1:6) holds only the five SK players, and `-0811081945-` (Nuke, one round) only the five eSTRO players. The maps are whole in `-0811081950-` (Dust2, SK 16:11) and `-0811082043-` (Nuke, SK 16:12), and Train in `-0811081900-` (eSTRO 16:12), as [fragbite's write-up](https://fragbite.se/cs/blog/9/thorins-take/post/10362/estro-2008-the-year-that-could-have-been) has them.
- **zet on solo, SK vs eSTRO, Nuke, R10 1:22** (Sujan asked whether two smokes made it a wallbang): the finder doesn't look at smokes. From zet's eye solo is fully behind the doorway, and the crosshair line passes through 2 units of the frame's corner, 94 units from zet. It stays, as a close call: aim is recorded about ten times a second.
- Kills on a skip across a round restart stay in the round they ended, with its timer; when exactly they happened inside the skip isn't in the file.

## 0.21.1 (2026-10-15)

### Fixed
- **The time in the Wallbangs list reads the same on every row**: the round ("R2 ·"), then the round timer in one piece ("C4 0:16"), then the demo time, each on its own line (Sujan, 15 Oct 2026, on FX vs Lions, Nuke, DreamHack Winter 2010). It used to wrap wherever the narrow column ran out, so an unclicked row read "R2 · C4" with "0:16" below, and a clicked one, with its bookmark, read "R2 ·" with "C4 0:16" below. The Kills list keeps "C4 0:16" in one piece too: clicked, it used to split after "C4".

### How it was tested
- `v021_time_cells.js` (new) on FX vs Lions, R2, 742 on Xizt: Wallbangs list "R2 ·", "C4 0:16", "11:17" and Kills list "C4 0:16", "//", clicked and not, with nothing running into the kill beside it; every time cell in R2's Kills list fits its column (clicked). Screenshot of both lists checked.
- `v021_c4_countdown.js` and `v021_skip_tags.js` as in 0.21.0; `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

## 0.21.0 (2026-10-15)

Two fixes from Sujan's feedback of 14 and 15 Oct 2026, decided 15 Oct 2026, in one release.

### Changed
- **The C4 timer above the view counts down**, as the game's does: 0:35 at the plant, down to 0:00, and it stays at 0:00 from the explosion until the next round. When the bomb is defused it stops where it was (mTw vs Lions, Nuke, DreamHack Summer 2011: plant at 20:00, defused at C4 0:26). It counted up before, from 0:00 at the plant, and ran on past 0:35 until the new round (0:40 at R24, plant at 38:22). It counts game time, so HLTV slow motion doesn't stretch it (0.18.0). The times in the Kills and Wallbangs lists, Copy list and the timeline's hover stay as they were: "C4 0:15" is 15 seconds after the plant, which places a kill in the bomb's 35 s.
- **Skip tags in the Kills list**, from the approved mockup ([docs/skip-tags-mock.png](docs/skip-tags-mock.png)): WALLBANG and UNSURE sit on their own line under the gun, so they always fit the panel (UNSURE used to be cut off after WALLBANG, "UNSUF" in Sujan's screenshot), and the // by the time now shows on every kill that lands on a skip, wallbangs included; a wallbang there keeps UNSURE as well (FX vs Lions, Nuke, DreamHack Winter 2010, R2: 742's Deagle wallbang on Xizt at C4 0:16). The Wallbangs list puts the tags on their own line too, since it draws kills the same way.

### How it was tested
- `v021_c4_countdown.js` (new) on mTw vs Lions, Nuke, DreamHack Summer 2011, all 13 plants: 0:35 at every plant; 10 s of game time later 0:24 on the timer and C4 0:10 in the lists; the four bombs that went off (7:13, 9:37, 13:10, 38:22; fuse 35.11 to 35.25 s of game time) read 0:00 just before the explosion, at it and up to the next round, which then shows freeze time; the defused bomb (20:00) holds 0:26 after the defuse. The timer itself at R24 (plant at 38:22): "C4 0:34" just after the plant, "C4 0:21" 15 s of demo time later (slow motion), "C4 0:00" after the explosion; the lists there still read C4 0:00, 0:05, 0:29 and 0:38.
- `v021_skip_tags.js` (new) on FX vs Lions, Nuke, DreamHack Winter 2010, with the map: in R2, 742 on Xizt (C4 0:16) shows // with WALLBANG and UNSURE on the line under the gun, both inside the panel and not cut; the other five kills show neither. 6 kills land on a skip in the live rounds, 2 of them wallbangs, all with //. Screenshot of the panel checked against the mockup.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py` (on the names of the 31 demos in the Mac's folder), `late_kill_timing_check.py` and `panel_click_check.py` pass.
- Run on a copy of Sujan's Mac folder (`~/Downloads/Half-Life`), brought over through the linked desktop app; the temporary `_claude_transfer` folder was deleted from the Mac at once, with his permission.

### Discussed, not changed
- The countdown assumes a 35 s fuse. Every bomb measured in 47 demos took 35.1 to 35.5 s of game time unless a skip cut it short (0.20.0), so 35 fits the tournament servers in the folder. The game's own default (`mp_c4timer` in ReGameDLL `game.cpp`) is 45, so a demo from a server left on the default would count down too fast. Reading the fuse from the demo isn't possible: the server's settings aren't in an HLTV recording.
- The timer drops whole seconds as the game's round timer does, so it reads 0:34 a moment after the plant and 0:00 for the last part of a second before the explosion.
- A bomb that is still ticking when the round ends (the Terrorists killed every CT) keeps counting down until the next round, as it does in the game.
- The // stays out of the Wallbangs list, where UNSURE already says the same, as in the mockup.

## 0.20.0 (2026-10-14)

Skips in the recording, found more reliably, and marked on every kill that lands on one (Sujan, 14 Oct 2026: build both).

### Changed
- **How a skip is found.** A player counts as moving too fast when he moved over 60 units and over 400 units a second, measured over the actual time since the snapshot before and over the last two snapshots (the game caps running at 260 a second, ReGameDLL `weapons.h`; 400 allows for bunny hopping). 0.19.0 assumed snapshots 0.1 s apart, so a gap in the snapshots (0.34 s at mym vs fnatic, Train, 2006, 45:10.9; 0.6 s at roccat vs fnatic, Inferno, Extreme Masters II, 25:52.6, followed by a stale snapshot) looked like a skip. A skip needs at least 3 living players, and 60% of them, too fast at once, as before.

### Added
- **Skips with only 1 or 2 alive**: all of them too fast, and silent damage at the same moment: health down 20 or more with no hit, pain, death or fall sound and no grenade blast (742 went from 100 to 36 HP at FX vs Lions 11:17.9 with no hit). 9 in the 47 demos checked.
- **Skips with players standing still**: silent damage to 3 or more players at once. 1 in the 47 demos (SK vs Dateam, Dust2, IOL Final4 2011, 9:36.8).
- **// in the Kills list** by the time of any kill that lands on a skip ("Happened inside a skip in the recording: you won't see it happen"). A wallbang there keeps UNSURE instead. 141 kills in the 47 demos (fnatic vs Na`Vi, Dust2, GameGune 2012: MODDII's three MAC-10 kills at 12:44 all land in one snapshot).

### How it was tested
- **The bomb's fuse**, 47 demos (the 31 regression demos and 16 from Sujan's `test-demos-2` and `test demos` folders, listed in `tests/README.md`): the fuse is a fixed 35 s in game time, so a skip between plant and explosion makes the bomb go off early. 7 bombs went off early (25.1 to 30.1 s against each demo's usual 35.1 to 35.4) and every one has a skip in its fuse; none of the 118 bombs that took the full time has one. With 0.19.0's rule, 1 of the 118 had a false skip (roccat vs fnatic 25:52.6).
- The file has no marker of its own: packet numbers, update numbering and full snapshots run on without a gap through every skip (checked on FX vs Lions and fnatic vs EG).
- 121 skips in the 47 demos (111 by the jump rule, 9 with 1 or 2 alive, 1 standing still); none in 19 of them.
- `v019_skips.js` in the viewer: FX vs Lions 7 skips, Sweden vs Norway 3, SK vs Dateam 5 (including 9:36 and 24:54), k1ck vs eq none; players held at the snapshot before just ahead of a skip.
- Wallbang lists with the maps, 0.19.1 against 0.20.0, 31 regression demos: identical.
- The Kills list on fnatic vs Na`Vi, GameGune 2012, round of 12:44: // on the three kills in the skip, not on the others.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

### Discussed, not changed
- Why HLTV skips is still not known. The bomb's fuse shows how much is missing: 5 to 10 s of game each time.
- 2 lone cases of silent damage (one player, nothing else) aren't treated as skips: one signal on one player is too little.

## 0.19.1 (2026-10-14)

### Changed
- **"// Recording skips here" now comes before the skip**: from 2 seconds of game time before it to 1 second after, so there's time to read it and then watch the jump happen (Sujan, 14 Oct 2026). In 0.19.0 it showed only after the skip, for 2 seconds, when the jump had already gone by.

### How it was tested
- `v019_skips.js` on FX vs Lions, Nuke, DreamHack Winter 2010 and Na`Vi vs FX, Dust2, SEC 2011: the note is off 3 s before the first skip, on 1.5 s before and 0.5 s after, off 1.5 s after. The skip times and UNSURE kills are as in 0.19.0.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py` and `late_kill_timing_check.py` pass.

## 0.19.0 (2026-10-14)

Skips in the recording, from the approved mockup ([docs/recording-skip-mock.png](docs/recording-skip-mock.png); Sujan, 14 Oct 2026: build it and judge it by eye in the viewer).

### Added
- **The viewer finds skips in the recording**: snapshots where at least 3 living players, and at least 60% of them, moved over 60 units from the snapshot before (running covers at most about 25), away from round starts. HLTV left that stretch of game out of the file (see 0.18.0, "Discussed, not changed"). FX vs Lions, Nuke, DreamHack Winter 2010: 7 (5:46, 11:17, 16:15, 21:05, 26:54, 31:33, 37:26); Sweden vs Norway, Dust2, ASUS ENC 2010: 3; mTw vs Lions, Nuke, DreamHack Summer 2011: 3; Na`Vi vs FX, Dust2, SEC 2011: 1 (45:46); k1ck vs eq, Nuke, DreamHack Winter 2011: none. The same counts as the measurement of 14 Oct.
- **"// Recording skips here"** above the name bar for 2 seconds after a skip (from 2 s before to 1 s after since 0.19.1), in 2D and 3D, and a // break mark on the timeline at each skip. Hovering the mark says what it means.
- **UNSURE** on a wallbang that lands within 0.3 s of a skip, in the Wallbangs and Kills lists (hover: the recording skips at this kill, so the wallbang was judged from where everyone stood after the skip) and at the end of its line in Copy list. Three in the test demos: 742 on Xizt (R2) and kHRYSTAL on PASHA (R8), FX vs Lions; ArcadioN on SNAJDINHO (R15), mTw vs Lions.

### Changed
- **Players snap across a skip** instead of sliding to the new spot over 0.1 s, often through walls.

### How it was tested
- `v019_skips.js` on the five demos above: the skip times; just before the first skip every player checked is still exactly where the snapshot before put him (3 of 3, 3 of 3, 10 of 10, 10 of 10); the note shows 0.5 s after a skip and is gone 3 s after; the UNSURE kills.
- Wallbang lists with the maps, 0.18.1 against 0.19.0, all 31 demos: identical, so snapping changes no verdict.
- In the test browser on FX vs Lions, R2 11:17.9 in Player's eyes: the note above the name bar, the // marks, the hover on the R8 mark, UNSURE on R2 and R8 in the Wallbangs list.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

## 0.18.1 (2026-10-14)

### Changed
- **A shorter 3D bar**, so the kill feed at the top right doesn't run into it (Sujan, 14 Oct 2026: with two or more kills, long names reached the bar). The three cameras are one control (Free, Eyes, Behind; the full names are on hover), Prev and Next player are arrows, and Team colours, Quality and Crosshair sit in one "View settings" panel that opens under its button and closes with a click elsewhere or Esc. At 1,512 px wide the bar now ends at 348 px; it used to run to about 850 px. No button to hide it: Theatre and Full screen already hide it until the mouse reaches the top edge, and an open View settings panel keeps it showing there, as an open menu did. The "smaller row" Sujan chose over stacking the options down the left side.

### Fixed
- A sound whose position, or the listener's, was not a number for a frame (as while the view is resized) set its volume to NaN, which the browser reports as a page error. Such a sound is now skipped. Found by `theatre_test.py`.

### How it was tested
- `theatre_test.py` at the 14-inch MacBook size (1512 x 982 at 2x): 39 of 39, with its menu check now opening View settings (before: focusing the Quality menu, which is inside the panel now). The first run failed only on the sound error above.
- In the test browser on FX vs Lions, Nuke, DreamHack Winter 2010, R8 at 21:06 in Player's eyes with two kills in the feed: the bar ends at 348 px, the feed's longest line starts at 615 px. View settings opens with Team colours Off, Quality Auto, Crosshair Medium, and Esc closes it.
- `modes_and_toggles.js` (every view and camera, Quality), `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py`, `late_kill_timing_check.py` and `panel_click_check.py` pass.

## 0.18.0 (2026-10-14)

From Sujan's feedback of 14 Oct 2026, on FX vs Lions, Nuke, DreamHack Winter 2010, Sweden vs Norway, Dust2, ASUS ENC 2010, and mym vs fnatic, Train, 2006. Built without a mockup at his request, except the start screen (option A of [docs/start-screen-step2-mock.png](docs/start-screen-step2-mock.png)).

### Fixed
- **Clicks on the side panel needing two or three tries.** While a demo played, the Kills and Wallbangs lists were rebuilt every half second (every frame at 8x), the Players tab on every death and every list at each new round. A click is a press and a release on the same row, so a row replaced in between lost it. Now the "playback is passing" tint moves in place without a rebuild, and a rebuild that comes while a mouse button is held on the panel waits until the click has gone through. The demo list on the start screen redraws only when demos change, so it didn't have the problem.
- **HLTV slow motion.** Some HLTV broadcasts slowed to half speed for a few seconds around a kill (svc_timescale 0.5): 15 of the 31 test demos do it, 6 to 62 times each. Inside those stretches the demo's clock runs twice as fast as the game's (a snapshot every 0.2 s of demo time for 0.1 s of game, checked against the demo's own game clock in every stretch of 7 demos, all within 0.12 s). Playback now runs through them at double speed, so the match plays at real speed. The timeline and "demo time" stay on the demo's clock.
- **Round and C4 timers counted slow motion as game time.** They count game time now, as the game's do. A kill after a slow stretch in the same round showed a timer 1 to 5 seconds off from the game (Sweden vs Ukraine, Train, ClanBase NationsCup XI, R19: 0:49, now 0:54), which matters when finding a wallbang in the game's demo player. The C4 timer now reads 0:35 at every explosion (mTw vs Lions, Nuke, DreamHack Summer 2011, plant at 38:22: 0:36 before, 36.94 s on the demo's clock and 35.19 s in game time).
- **The load summary kept counting down behind the start screen** after "Open another demo". It closes at once.
- **Behind player showed the followed player's name twice**: over the player and in the name bar under the view. The label over the player is gone in Behind player, as in Player's eyes.
- In-between movement no longer averages snapshot times across the start or end of a slow-motion stretch, where the gaps between snapshots double or halve.

### Changed
- **Names without clan tags** over the players in 2D and 3D and in the Kills and Wallbangs lists, as the Players tab has had since 0.14.0, worked out once over each whole team so a name reads the same everywhere. Two more things go: a web address as a word of its own ("MYM|REAL www.steelseries.com" reads "REAL", mym vs fnatic, Train, 2006) and a sponsor after a separator most of the team uses ("LIONS Xizt * MAXFPS" reads "Xizt", FX vs Lions). A note only one player has stays ("fnatic.Archi *Bday 19!"). Hovering a name in the lists shows the full one. The kill feed, the name bar under the view, the Tab scoreboard and Copy list keep the full names, as the game shows them.
- **Kill feed icons.** The kill feed at the top right shows the weapon's kill feed icon and the headshot icon from your own `cstrike/sprites`, in orange as in the game, in place of the words "ak47" and "HS". Without those files it shows the words.
- **Round announcements in the game's look.** Drawn in the game's own "Default" font from `cstrike/resource/ClientScheme.res` (Verdana, weight 600, 12 to 24 px tall by screen height: 14 px from 768 to 1023 lines), orange (about rgb 250, 188, 80) with a one-pixel dark shadow, the top of the text 35% of the way down, all measured from Sujan's two in-game screenshots (FX vs ALTERNATE aTTaX, Nuke, 1024 x 768: text at 271 of 768). 0.17.0 had them centred at 25%, from Xash3D's code, in the viewer's own font. Shown for 2.5 seconds of game time.
- **The hold-Tab scoreboard is wider**: up to 1,080 px (was 760), so long names fit.
- **The start screen, once the Half-Life folder is fine:** the folder step shrinks to one quiet line (folder name, status, Change), and "Open a demo" becomes the outlined card holding the search box and your demos. Its button reads "Open .dem from elsewhere". Before the folder is fine (first visit, wrong folder, Reconnect) both steps look as before. Option A of the mockup, chosen by Sujan.

### Added
- **Crosshair size**: "Crosshair: small / medium / large" in the 3D bar, shown in Player's eyes. Small is the crosshair before 0.18.0; medium (the default) and large are longer and thicker. The kill markers keep their size and move out with the arms, so they still start just past them. Remembered in this browser.
- **The C4 on the radar**: a "C4" tag on the carrier's dot, and the dropped bomb where it lies, from the moment it falls until it's picked up or the round resets. The game sends a bomb lying still only when it changes, so the reader keeps it from its last update until the object goes (Na`Vi vs FX, Dust2, SEC 2011: 59 drops; FX vs Lions: 57; Fnatic vs mousesports, Tuscan, ESWC 2011: 5; the ESWC 2010 Tuscan files: none). The planted bomb was there already. The game's radar shows neither to spectators; this changes the decision of 5 Oct 2026, at Sujan's request.

### How it was tested
- On Sujan's Mac files (`~/Downloads/Half-Life` with the `cstrike/resource` and `cstrike/sprites` folders he added on 14 Oct 2026, 31 demos), copied into the test machine.
- Scores, every round's winner and every player's K-D overall, on T and on CT, 0.17.0 against 0.18.0 (`compare_all.sh` with `match_detail.js`): identical on all 31.
- Wallbang lists with the maps loaded, 0.17.0 against 0.18.0 (`wallbang_list.js`): the same kills on all 31; 20 identical, and on 11 slow-motion demos only the round timers of kills after a slow stretch changed (by 1 to 5 seconds).
- Game time: `v018_c4_game_time.js` on mTw vs Lions, Nuke: 35.25, 35.11, 35.16 and 35.22 s from plant to explosion, the C4 timer at 0:35 for all four. Each slow stretch's lost time against the demo's own game clock (svc_time) on 7 demos: within 0.12 s.
- New `tests/panel_click_check.py`: at 8x, aim at a row, press, play on while it's held 0.3 s, release; three times on the Kills tab, once on the Players tab across deaths. 0.18.0 passes 4 of 4 in 5 runs out of 5; 0.17.0 fails 4 of 4 every time.
- Names (`v018_basics.js`): FX vs Lions reads 742, KUB3N, NEO, PASHA, LoordB and THREAT, NIKO DA PANDA, kHRYSTAL, FYRR73, Xizt. Copy list's text is unchanged apart from the timers.
- Screens in the test browser on FX vs Lions: the kill feed's icons, "Terrorists Win!" at 35% in 14 px orange, the three crosshairs, Behind player without the label, the carrier's tag (THREAT, R2) and a dropped bomb on the radar, the Tab scoreboard with full names, the Wallbangs list, the start screen. No page errors.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py` and `late_kill_timing_check.py` pass.

### Discussed, not changed
- **Players teleporting in FX vs Lions** (742 on Xizt, R2 11:17.9; kHRYSTAL on PASHA, R8 21:05.7). Rendered frame by frame following 742: at 11:17.82 he's on the roof with 100 HP, one snapshot later on another rooftop with 36 HP, and every other living player jumps at the same moment (3,329 units in total against about 40 normally). The file has every frame and its game clock runs on in steady steps, so HLTV left that stretch out of the recording; no viewer can show it. 7 such jumps in FX vs Lions, 3 in Sweden vs Norway, 3 in mTw vs Lions, 1 in Na`Vi vs FX, Dust2; none in three demos without slow motion. Correction (14 Oct 2026, later the same day): not every bomb took 35 s, as first written here. Across all 31 demos, 77 bombs went off with no jump around them, after 35.1 to 35.5 s of game time; the three that went off early (28.8, 29.5 and 30.1 s) were all planted at a skip (FX vs Lions 16:15.8; mousesports vs AGAiN, Inferno, ESWC 2011 final, 56:41.6; Fnatic vs mousesports, Tuscan, ESWC 2011, 56:47.9). So those skips left out about 5 to 6 s of game each, measured by the game's own fuse, and none was found away from a jump. Why HLTV does it isn't known (no source found). How the viewer should show them is open in IDEAS.md.
- The kill feed keeps full names, as in the game (Sujan). So do the name bar under the view and Copy list, so a pasted list matches the game's names.
- The round announcement stays above the middle of the screen: in Player's eyes the middle is the crosshair, and the game puts it at 35%.
- The heatmap's "where players stand" samples on the demo's clock, so a slow-motion stretch counts its few seconds twice. Small next to a whole match; left as it is.

## 0.17.0 (2026-10-05)

Round announcements, the C4 and defusal kits, and quieter kill markers. All three asked for by Sujan on 5 Oct 2026.

### Added
- **Round announcements on screen.** "Terrorists Win!", "Counter-Terrorists Win!", "Round Draw!", "The bomb has been planted!", "The bomb has been defused!", "Target Successfully Bombed!", "Target has been saved!", "Game Commencing!", "The game will restart in 1 SECOND" and the hostage and VIP ones, in the middle of the view a quarter of the way down, for 2.5 seconds of demo time, in 2D, 3D, 3D + radar and Theatre mode. The voices already played; the text didn't. The demo records each one as the game's centre-screen message (TextMsg sent to the centre of the screen) at the moment it happened: 60 in Na`Vi vs FX, Dust2, SEC 2011 final. The words come from your own `cstrike/resource/cstrike_english.txt`, like everything else from the game, with the same English lines when that file isn't there.
- **The C4 and defusal kits on the players.** The game marks a Terrorist carrying the bomb and a Counter-Terrorist with a kit with one value on the player (`body` 1; ReGameDLL `GiveDefuser` and the C4 pickup in `player.cpp`), and every stock player model carries the pack as a second piece of its "backpack" part: a C4 backpack on the T models, a kit pouch on the CT models. The viewer now reads that value and draws the pack, as the game does. The hold-Tab scoreboard tags the carrier "C4" and each kit holder "Kit". Not on the radar: the game's radar doesn't show them either (Sujan, 5 Oct 2026).

### Changed
- **Kill markers around the crosshair are quieter** (option A of the mockup, [docs/crosshair-markers-mock.png](docs/crosshair-markers-mock.png)). Four thin ticks now start just past the crosshair's arms instead of sitting on them, the label underneath is smaller, and the marker lasts 0.45 s instead of 0.75 s. In Player's eyes the ring that bursts from the victim is gone: the victim is usually at the crosshair there, so it covered it too. Other views keep the ring.

### How it was tested
- In the test browser on Sujan's Windows files (30 HLTV demos, the maps, player and weapon models), on Na`Vi vs FX, Dust2, SEC 2011 final: the "Counter-Terrorists Win!" at R6 in 3D and 2D, "The bomb has been planted!" in Player's eyes, each in the middle a quarter of the way down; 320 lines read from the game's `cstrike_english.txt`. One Terrorist with the C4 20 seconds into each live round checked, never two in any round; the C4 backpack on markeloff and the kit pouch on KUBEN in 3D (R6); the Tab scoreboard with "C4" on markeloff and "Kit" on 742, PASHA and KUBEN.
- Scores, every round's winner and every player's K-D on all 30 demos, 0.16.0 against 0.17.0 (`compare_all.sh` with `match_detail.js`): identical on all 30.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `demo_search_check.py` and `late_kill_timing_check.py` pass.

### Discussed, not changed
- Where the game puts the round text: a quarter of the way down and 2.5 seconds are from Xash3D, a reimplementation of the GoldSrc engine (`CL_CenterPrint` with 0.25, `scr_centertime` 2.5). Sujan compared it with the game on 5 Oct 2026: it matches.
- The kit pouch on the CT models is small (a pouch at the waist), as the stock models draw it. The scoreboard tag is the easier place to read it.
- A denser check for "fully hidden" in the wallbang finder (a point every 2 units over the body). Sujan checked its 14 changes on 5 Oct 2026: the 4 removals were right, but 6 of the 10 additions showed an arm, elbow or gloved hand. Tracing to the player model's own points got 12 of 14, and drawing the killer's view and counting the victim's pixels got all 14 only at one moment before the shot and not at others, and called face on JiGetus (SK vs WinFakt, Mirage, IEM6 New York, R4 0:37) hidden, which Sujan ruled out in game. Not conclusive, so the finder stays as it is (Sujan, 5 Oct 2026). The branch was deleted unmerged. Details in IDEAS.md.

## 0.16.0 (2026-10-03)

Broken demos, the camera when nobody is picked, and health under far names. All three asked for by Sujan on 2 Oct 2026 (IDEAS.md), built with no mockup at his request.

### Added
- **Cut-off and unfinished demos play up to where they stop.** A GoldSrc demo ends with an index of its segments that the recorder writes only when the recording stops properly. Without it the viewer refused the file. It now reads the frames one by one from the start instead and plays everything up to where the file stops. The same happens for a file damaged partway through: it plays up to the damage.
- **The load summary says exactly why.** Each line comes from the file's own structure, never a guess:
  - "This recording was never finished": the header's pointer to the index is 0, so the recorder never wrote it (HLTV or the game stopped without closing the file, or it was copied or downloaded while still being written).
  - "This file was cut short": the recording was finished, but the index it points to is past the end of the file, or only partly in it.
  - "This file has N extra bytes after its end": something was added after the index. Nothing is missing, so it plays in full.
  - "This file's index is damaged" and "Part of this file is damaged": the index doesn't fit the file, or the frames stop being readable partway.
  - Each also says when the file stops partway through its last frame, and how much recording is readable ("It plays up to where the file stops: 35:42 of recording."). When the only problem is the file stopping early, the card's title says so: "The demo will play up to where the file stops".
  - A file that stops before anyone moved still can't be played, and now says why with the same line instead of a list of likely reasons. In a joined map each part gets its own line ("Part 2: This file was cut short").
  - "Copy debug info" has a "File:" line with the same facts in bytes.

### Changed
- **Free camera to Player's eyes or Behind player, with nobody picked**, now follows the living player nearest the middle of the free camera's view, so the view stays where it was. Before, it was the first living player in the list, wherever the camera was. The button, the V key and both cameras work this way; a player already picked stays picked.
- **The "HP · weapon" line under names shows at any distance**, scoped or not. It stopped at 2,500 units before, so through a scope at long range only the names showed (the Dust2 kills in 0.15.5 were 2,700 to 3,300 units away).
- The can't-play message for a file that isn't a demo at all, or is damaged before the match begins, no longer ends with "check that it was recorded in Counter-Strike 1.6" unless the file isn't a Half-Life demo.

### Tests
- New `tests/late_kill_timing_check.py` (with `page/late_kill_timing.js`): fails if late kills in NoA vs Pentagram, Train 2006, stop being shown at the victim's death sound (0.15.5), so the fix can't be undone by accident. It re-reads the death sounds from the demo itself and checks all 135 late kills, then the kill Sujan confirmed (R22 0:55, neo's M4 on ave): shown 0.22 s before the message, positions 0.22 s before that, round timer 0:55, the kill feed empty at the shot and just before the death sound and showing the kill at it, ave on 9 HP just before. Run on a build with the fix undone (kills put back at the shot), 4 of its 11 checks fail.
- New `page/free_cam_nearest.js` and `page/hp_line_far.js` for the two changes above.

### How it was tested
- On Sujan's Mac files (`~/Downloads/Half-Life`, 31 demos), copied into the test machine on 3 Oct 2026.
- The file checks on all 31 demos: every index ends exactly at the last byte of its file, and reading the frames from the start ends exactly where the index begins, so the frame-by-frame reading finds the same segments as the index. Every demo reads exactly as in 0.15.5 (kills, rounds, snapshots, shots, health, map, errors: 31 of 31 identical, compared in Node).
- Five damaged copies of Na`Vi vs FX, Dust2, SEC 2011 final, opened in the test browser: cut at 60% (no index in the file, stops 600 bytes into a frame): "This file was cut short", 16 rounds, 35:42 of recording; the same with the pointer set to 0: "This recording was never finished"; 100 bytes added: "100 extra bytes", 27 rounds, plays in full; cut at 20 KB, in the loading part: can't be played, with the cut-short line; a damaged frame halfway: "Part of this file is damaged", 13 rounds, 29:56. A whole file with the pointer set to 0 (NoA vs Pentagram, Train 2006) reads identically to the original.
- Xperia Play 2011 FX vs mTw, Inferno, joined from its two files: mTw 19:17 in R36, as before.
- Free camera: on Na`Vi vs FX, Dust2, with the camera aimed at the last and the middle player of the list, Player's eyes, Behind player and V followed that player (0.15.5 followed the first in the list, starix, in all five). A picked player stays picked.
- HP line: with the camera over 2,500 units from all 10 players, every name drawn had its HP line (0.15.5: 0 of 10).
- `late_kill_timing_check.py` passes. `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py` and `demo_search_check.py` pass.

### Discussed, not changed
- No real broken demo is in either folder now (mousesports vs Virus, ESWC 2011, was deleted 2 Oct 2026), so the cases above were tested on copies damaged by hand. The "never finished" case matches what was read from mousesports vs Virus on 2 Oct 2026 (pointer 0, stops 199 bytes into its last frame).
- "Say when a recording stops partway through its last round" (IDEAS.md) is separate and still needs a mockup.
- At long range many HP lines can overlap each other; nothing is hidden to make room.

## 0.15.5 (2026-10-02)

Two wallbang and kill timing fixes from Sujan's checks on Sweden vs Norway, Dust2 (ASUS ENC 2010) and NoA vs Pentagram, Train 2006.

### Fixed
- **Wallbangs that the damage rules out.** Sweden vs Norway, Dust2, ASUS ENC 2010 listed three AWP kills as wallbangs that Sujan saw were clear shots: R9 1:40 RashiE on Delpan, R9 1:34 RashiE on f0rest, R30 1:41 Delpan on kalle. All three were body shots (no headshot) on players at 100 HP. From the game code (ReGameDLL): after a bullet goes through a wall, what's left of its damage is multiplied by at most 0.6 (wood; 0.5 for concrete and most walls, 0.2 for metal; `FireBullets3` in `cbase.cpp`), and a hit short of the head by at most 1.25 (stomach; `CBasePlayer::TraceAttack` in `player.cpp`); range and armour only take more off. So an AWP (115 damage) body shot through any wall does at most 86, which can't kill a player on 100 HP. The finder now drops a kill when every shot the killer fired just before it, each at that best case through a wall, couldn't have done the damage the victim took. The health comes from the demo (HLTV sends it whenever it changes); the shots counted are the killer's from the victim's last health reading, and at most 0.6 s before the kill. Each gun's damage is from ReGameDLL `weapons.h` (AK 36, M4A1 33, AWP 115, Scout 75, Deagle 54, and the rest). When the demo has no shot from the killer around the kill (a jump in the recording), the kill is left as it was. Delpan's AWP headshot on RashiE (R24 1:40), which Sujan confirmed as a real wallbang, stays: a headshot through a wall can do up to 115 x 0.6 x 4 = 276.
- **The kill feed ahead of the death in the 2006 NoA vs Pentagram Train demo.** At R22 0:55 the kill feed said neo had killed ave while ave was still running on 9 HP. That demo's kill messages arrive late (0.13.0), and 0.13.0 moved each late kill back to the killer's last shot. But in that demo the gun's fire events come about 0.2 s ahead of the hits they cause: neo's last shot is at 27:43.99, ave's last hit and death sound at 27:44.21 (his death animation starts then too), the message at 27:44.43. A late kill is now shown (kill feed, kill markers, death cam, timeline) at the victim's death sound, and the wallbang check still uses where everyone was at the shot, as before. Only kills whose message trails the death sound are moved: 135 in that demo, none of the 2011 demos' wallbangs.

### How it was tested
- Wallbang lists on all 31 demos, 0.15.4 against 0.15.5, with the maps loaded: 29 identical. Sweden vs Norway, Dust2, ASUS ENC 2010: the three above removed, the other 9 unchanged. SK vs Na`Vi, Train, DreamHack Winter 2011: two removed, both AWP body shots on players at 100 HP (R46 C4 0:01 markeloff on RobbaN, R47 1:37 Delpan on edzie). Not yet checked by eye.
- A first version also removed 7 kills in four other demos that sit at a jump in the recording (kills shown in "freeze" time, the dead player's health and his respawn arriving at the same instant, no shot from the killer); requiring the killer's shots put them back.
- NoA vs Pentagram, Train 2006: score, every round and every player's K-D identical (`match_detail.js`); wallbang list identical; neo's kill on ave now shown at 27:44.21, positions from 27:43.99.
- `demo_search_check.py`, `folder_row_test.py` (20 of 20), `start_screen_check.py` and `prefs_check.py` pass.

### Discussed, not changed
- Health under the names in 3D is shown only for players within 2500 units of the camera, so through a scope at long range (the Dust2 kills above were 2,700 to 3,300 units) only the names show. Scaling that distance with the zoom was offered to Sujan; not changed yet.
- A denser check of the victim's body (every 2 units instead of 15 points) finds Delpan and f0rest partly visible in the two R9 kills above, which the current check misses (the damage rule catches them anyway). It would change other demos' lists too, so it's parked in IDEAS.md for Sujan.
- Sujan asked whether this was a demo quirk. Partly: the late kill messages and the fire events coming early are how that 2006 demo was recorded (protocol 47; the 2011 demos don't do it). The wrong wallbangs on the Dust2 demo were the viewer's own limit: at 3,000 units the aim, read from snapshots about ten times a second, is too rough to tell a gap between doors from the doors themselves.

## 0.15.4 (2026-10-02)

### Changed
- "Copy debug info" now says which kind of demo is open: its protocol (47 for demos recorded before the 23 October 2008 update, 48 after) and whether HLTV or a player recorded it (POV). Old demos and POV demos each have known quirks (late kill messages in the 2006 NoA vs Pentagram demo, players dropping in and out of view in POV demos), so a bug report can be read with that in mind. Agreed by Sujan, 2 Oct 2026.

### How it was tested
- The debug text on NoA vs Pentagram, Train 2006 ("protocol 47, HLTV") and Na`Vi vs FX, Dust2, SEC 2011 final ("protocol 48, HLTV").
- `demo_search_check.py`, `folder_row_test.py` (20 of 20), `start_screen_check.py` and `prefs_check.py` pass.

## 0.15.3 (2026-10-02)

The viewer's font, and spacing on the demo search.

### Changed
- **Zalando Sans** for headings and text (Sujan, 2 Oct 2026). It replaces Chakra Petch (the start screen title, team names, score, card titles) and IBM Plex Sans (everything else). IBM Plex Mono stays for file names, timers, numbers and stats tables, where letters of equal width keep columns lined up. Served from Google Fonts like the fonts before it; the page now asks for two font families instead of three. Built screens: [start](docs/zalando-sans-start.png), [a demo open](docs/zalando-sans-demo.png).
- The "Your demos" heading and the count beside it now sit close to the list, with more room above them, so they read as the list's heading rather than part of the search box.

### How it was tested
- Screenshots in the headless browser with the real font files (from Fontsource on npm, since the test machine can't reach Google): the start screen with a search, a demo open in 2D, and the Tab scoreboard. Nothing cut off or overlapping.
- `demo_search_check.py`, `folder_row_test.py` (20 of 20), `start_screen_check.py` and `prefs_check.py` pass.

### Discussed, not changed
- Hosting the font files with the viewer instead of loading them from Google, as sujandeswal.com does since 29 Sept 2026. Left for the move to sujandeswal.com: the claude.ai copy is one file and can only load fonts from Google, and on GitHub Pages the gain is small. It stays in IDEAS.md under privacy hardening.
- Zalando Sans for the mono text too: offered, not taken.

## 0.15.2 (2026-10-02)

A search box for the demo list on the start screen, asked for by Sujan once the folder held 31 demos.

### Added
- **Search your demos.** Once the Half-Life folder is chosen, a search box sits between "Open a demo" and the list. Typing narrows the list to the demos whose file names contain every word typed, in any order and any case: "tu" finds the Tuscan demos, "sk train" finds SK vs Na`Vi, Train (DreamHack Winter 2011), "eswc2010 tuscan" the five ESWC 2010 Tuscan files. The matched letters are lit in the names, and the line above the list says how many are shown ("1 of 31"). Esc or the Clear button empties the box. With no match the list says so, naming the words.
- The box is a darker field with a sand outline and a search icon, and the list has its own "Your demos" heading, so the box doesn't read as one more demo row (Sujan's feedback on the first mockup). Approved mockup: [docs/demo-search-mock.png](docs/demo-search-mock.png); built: [docs/demo-search-built.png](docs/demo-search-built.png).

### How it was tested
- New `tests/demo_search_check.py`, on Sujan's 31 Windows demos: no box before a folder is chosen; the full list and count once it is; for "tu", "TU", "sk train", "eswc2010 tuscan" and "dhwinter", exactly the demos whose names hold every word, the right "N of 31", and every word lit in every row; the no-match line; Esc clears without opening the shortcuts list; Clear; a filtered row opens its demo. All passed.
- `folder_row_test.py` (20 of 20), `start_screen_check.py` and `prefs_check.py` pass.

### Discussed, not changed
- It searches file names only. A demo whose name doesn't say the teams or map (`auto_ifng-...`, say) is found by scrolling, as before (Sujan: fine).
- Also matching the map read from each demo's header, so "train" would find a Train demo with no map in its name, was offered and not taken: plain search was chosen.

## 0.15.1 (2026-10-02)

Round counting, from the accuracy check on a fresh batch of demos (IDEAS.md). The 15 new demos were compared with real results from HLTV.org; two overtime matches were counted wrong.

### Fixed
- **SK vs Na`Vi, Train, DreamHack Winter 2011 quarter-final** read SK 19:16. It now reads Na`Vi 25:23 after three overtimes, as HLTV.org reports. Two rounds were played at 15:15 on the overtime sides before the admin's "MR3 overtime is live", and they were counted as overtime; the viewer then ended the match in the first overtime. A stretch that ran past the end of a half is now cut there when the server announces a new start before the next stretch, as long as what was played past it is short of a whole new half.
- **mTw vs Na`Vi, Tuscan, ESWC 2010 semi-final** (5 files) read Na`Vi 16:8, from file 2 alone. It now reads mTw 25:23 after three overtimes. This server's plugin starts a half with "3 restart and go !" and "Fight !!!", which weren't read as live, so rounds played between halves and before each start counted. Both now open the live window; it already closed on "End of 1st set" and "End of fight". Not confirmed online; it's what the server's own "Finale score" messages add up to (15 15, 3 3, 3 3, 2 4).
- In a joined map, a later part that starts partway through a half now counts its rounds up to its first "End of 1st set" (only the first file did this before). The OT2 file of that Tuscan starts in the first half of the second overtime.
- A round a recording starts partway into, before any player's side is recorded, now takes its sides from the next round of the same half. The OT2 file's first round went to mTw; Na`Vi won it on CT.
- mTw vs Na`Vi, Train, ESWC 2010: still 16:1, but the round played between halves (27:47) no longer counts, and the real last round (29:37) does.

### How it was tested
- Every demo on Sujan's Windows PC (31), 0.15.0 against 0.15.1 (`compare_all.sh` with `match_detail.js`): 25 identical; the 6 that changed are the ESWC 2010 Tuscan and Train files and SK vs Na`Vi, as above. The warmup-only first Tuscan file (`-1007031520-`) still reads 1 round when opened alone (no live announcement in it); joined, it counts none.
- Against real results (HLTV.org, and the demos' own end-of-match messages):

  | Demo | 0.15.0 | 0.15.1 | Real |
  |---|---|---|---|
  | SK vs Na`Vi, Train, DreamHack Winter 2011 | SK 19:16; markeloff 32-23 | Na`Vi 25:23; markeloff 50-29 (T 16-18, CT 34-11, OT 20-11) | Na`Vi 25-23 ([HLTV.org](https://www.hltv.org/news/7849/navi-in-triple-overtime-sk-win)); markeloff 50-29 (Sujan) |
  | mTw vs Na`Vi, Tuscan, ESWC 2010, 5 files joined | Na`Vi 16:8; markeloff 16-10 | mTw 25:23 in round 48; markeloff 44-29 (T 21-16, CT 23-13, OT 17-12) | markeloff 44-29 ([HLTV.org](https://www.hltv.org/news/6001/top-20-players-of-2010-markeloff-1)); score not found online |
  | mTw vs Na`Vi, Train, ESWC 2010 | 16:1 | 16:1 | "Finale score: 16 1" in the demo |

- Joined maps unchanged: Xperia Play 2011 FX vs mTw Inferno (mTw 19:17 in R36, NEO 33-28) and Nuke (FX 22:19 in R41, NEO 42-25); fnatic vs mousesports, Forge, IEM6 Global Challenge Guangzhou final (16:11, zonixx 32-17).
- K-D against numbers Sujan has (2 Oct 2026), all matching except the last two: zonixx 32-17 (Forge, IEM6 GC Guangzhou), markeloff 50-29 (Train, DreamHack Winter 2011) and 44-29 (Tuscan, ESWC 2010), edzie 29-16 (Inferno, Moscow 5 vs Na`Vi, DreamHack Winter 2011; Sujan's list says "edward"), SeDaN 28-11 (Nuke, k1ck vs Earthquake, DreamHack Winter 2011), SpawN 28-16 (Train, Sweden vs Ukraine, ClanBase NationsCup XI), Delpan 38-16 (Dust2, Sweden vs Norway, ASUS ENC 2010), markeloff 20-6 (Tuscan, Adepto BH Open 2011 final); markeloff on the ESWC 2010 Train and karrigan on the GameGune 2012 Dust2 (see below).
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py` pass.

### Discussed, not changed
- markeloff, Train, ESWC 2010 semi-final: the viewer reads 22-4, Sujan's number (HLTV.org's 2010 article) is 21-4. All 22 kills are ordinary kills in live rounds (no team kills, none between rounds). Left as the demo shows it.
- "kArRiG4N" (fnaticRC), Dust2, fnatic vs Na`Vi, GameGune 2012 final: the viewer reads 20-14, Sujan's number is 21-13. Every kill and death involving him in the 23 live rounds was listed; no choice of rounds gives 21-13. Left as the demo shows it.

## 0.15.0 (2026-10-02)

A map recorded in two or more demo files can be joined and counted as one map. Approved design: [docs/split-map-mock.png](docs/split-map-mock.png); built screens next to it: [docs/split-map-built.png](docs/split-map-built.png). Background and decisions: IDEAS.md, "Join a map split over several demo files".

### Added
- **Join the parts of a map.** HLTV often splits one map into two or more files (Xperia Play 2011 FX vs mTw: Inferno and Nuke, two files each). Joined, the parts are one map: one timeline (playback runs straight on from one part to the next, with a 3 second gap), the rounds numbered straight through and counted once (halves, overtime, stop at 16), player stats over all parts. Players are matched across files by Steam ID.
- **The load summary names another part** when one is in the folder: another demo with the same map in its header and at least 8 of the same Steam IDs (read from the first 4 MB of each file; within 6 hours of this one when both file names carry a recording time), while this one starts partway into a round, starts with rounds already on the game's scoreboard, or ends before anyone won. It offers **Join the parts**.
- **The Join card**: the parts in order with arrows to change it, a line for each part counted on its own, how the order was found (the recording times in the file names, else the only order the rounds allow, else the person sets it), and the checks: same map and server, the same players, teams swapped sides, a part that starts partway into a round (its kills count), rounds in no file, parts with no rounds. **Add another part…** takes a demo from the folder or a file from elsewhere. Another map, or fewer than 8 of the same players, is refused with a card of its own. An order the rounds don't allow (the first part must start from 0:0; only the last can have a winner) is explained, with **Keep my order** and **Use the suggested order**; Join stays off until one is chosen.
- **After joining**: a "2 files" chip in the header, "One map, joined from 2 files" in the load summary, a marker in the Rounds tab where the file changes with the part's full file name (it wraps only after a - _ or .), and a hatched row for a round in no file. **Split them** (top of the Rounds tab) undoes it. **Join with another demo…** (bottom of the Rounds tab) is there for every demo. Remembered per file: opening any part opens the joined map while every part is in the folder. Team names and Count them are kept per set of files.
- **Rounds in no file** (played between two recordings): counted in the score from the game's scoreboard at the later part's first live round, with the side that won each; not in player stats.

### Fixed
- Players joined by name only on names used in the live rounds (Sujan, 2 Oct 2026). Any name a connection ever used joined it with another, so two players who both sat on a placeholder nick ("Player") in the warmup became one person. Now a name joins two connections when one of them used it in the live rounds; a name used only outside them joins connections only when at most one of them played live (Edward on Na`Vi vs FX, Dust2, SEC 2011 final, reconnected in the warmup as "Na`Vi Edward /A/" and played as "EdwardwOw~": still one person).
- A stretch running past the end of a half is cut at the first half end after which the teams stayed on the same sides (it was the last half end it crossed). Some servers swap sides with no restart, so a half end where the sides swapped is passed over. Single demos read as before; joined, the Xperia parts' 15:15 rounds played on the same sides were being counted as overtime.

### How it was tested
- Against the numbers Sujan confirmed, joined (`tests/page/join_detail.js`, `join_rounds.js`):

  | Map | Joined | Sujan's confirmed | Before the half-end fix |
  |---|---|---|---|
  | Xperia Play 2011, FX vs mTw, Inferno (`-1104240025` then `-1104240112`) | mTw 19 : 17 Frag eXecutors, won in round 36 (second overtime); NEO 33-28 (regulation 31-24, overtime 2-4) | NEO 33-28, second half 16-11 | mTw 21 : 18, no winner; NEO 34-29 |
  | Xperia Play 2011, FX vs mTw, Nuke (`-1104240212` then `-1104240242`) | Frag eXecutors 22 : 19 mTw, won in round 41 (fourth overtime); NEO 42-25 | NEO 42-25 | mTw 15 : 19, "won" in round 34; NEO 31-19 |

- Every demo on Sujan's Mac (25; mousesports vs Virus left out, as before), 0.14.3 against 0.15.0 (`match_summary.js`): scores, live rounds, first live round, starting sides and every player's K-D identical on all 25. On the way it caught a regression in the Steam ID matching, fixed before shipping: on Na`Vi vs FX, Train and Dust2 (SEC 2011 final) every player's Steam ID is "0", which merged all ten into one. A Steam ID now counts only when it's a number other than 0 and no two connections hold it at the same time.
- The load summary line shows on exactly the four Xperia files, each naming its other half (`summary_text.js` on all 25).
- The screens in the test browser (maps and models, no sounds): Inferno part 2 opened alone, Join the parts, the order from the file names (24 Apr 2011 at 00:25 and at 01:12), part 1 moved down ("This order doesn't add up", Join off), Use the suggested order, Join them, the Rounds tab marker; the Nuke part added to the Inferno parts ("This demo is from another map"); Nuke joined from part 2, reopened from part 1, then Split them (opens part 2 alone, set forgotten) (`split_*.js`).
- A round in no file, made for the test by removing Inferno part 2's 5 kills before its first marker (`split_missing.js`): the card says "1 round isn't in any file … mTw won it"; joined, R16 is "not in any file", mTw, 7:9; still mTw 19:17 in round 36; NEO 33-27. Writing this test found that a later part starting with rounds already on the scoreboard was dropped whole; the stretch where a later part starts now counts as starting fresh.
- Two players given the warmup name "Player" on Na`Vi vs FX, Train, SEC 2011 (`placeholder_names.js`): one person on 0.14.3 (12 people, Na`Vi with 4), two on 0.15.0.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py` pass.

### Discussed, not changed
- Differences from the approved mockup: the card says playback runs straight on (it does, so there's no file switch to describe); the wrong order is explained inside the Join card rather than in a card of its own; Split them sits at the top of the Rounds tab and Join with another demo… at the bottom. Mockup correction agreed before building: Inferno part 2 starts partway into the second half's pistol round, so that round's kills are in the file and count; "1 round isn't in any file" shows only for a round with no kills in any file.
- "This recording ends before anyone won" with no other part in the folder (in the mockup) was dropped (Sujan, 2 Oct 2026). It showed on four demos and was wrong on all four: Fnatic vs mousesports, Tuscan, ESWC 2011 ended 15:15 ("End of fight - Finale score: 15 15"); mousesports vs SK, Mirage and ALTERNATE vs AGAiN, Inferno, both ESWC 2011, stop partway into their last round (at 15:5 and 15:8); Anexis vs fnatic, Tuscan, DreamHack Bucuresti 2012 holds only the overtime ("The match has been ended."). A found part is strong evidence; that line alone isn't.
- The order of 3 or more parts whose file names carry no recording time: the rounds pin only the first and last part, so the viewer makes no suggestion (Sujan's question, 2 Oct 2026). How it could chain them is parked in IDEAS.md.

## 0.14.3 (2026-10-02)

### Fixed
- Every player was drawn one snapshot behind the demo's timeline, since the first version: about a tenth of a second on HLTV demos (0.107 s between snapshots on Na`Vi vs FX, Dust2, SEC 2011; 0.063 s on FX vs mTw, Nuke, Xperia Play 2011). Movement, aim, Player's eyes, the scoreboard's health and weapons, and the positions used to re-time late kill messages (0.13.0) all read the snapshot before. Cause: when a player was first recorded, the demo reader padded their track for every snapshot so far, including the one it was about to add, so each track held one snapshot more than the timeline and everything in it sat one place late. Found while joining the two parts of the Xperia Play 2011 Inferno demo, whose tracks didn't fit the joined timeline.

### How it was tested
- The demo stores where the killer stood at every kill. Compared with the killer's track at the kill's own snapshot: before the fix it matched only when the killer stood still (112 of 212 kills on the Dust2 demo, 37 of 55 on Nuke) and matched one snapshot later every time (212 of 212, 55 of 55); after the fix it matches at the kill's own snapshot every time (212 of 212, 55 of 55). Each track is now exactly as long as the timeline.
- Every demo on Sujan's Mac (25; mousesports vs Virus left out, see 0.14.2's checklist), 0.14.2 against 0.14.3 (`tests/page/match_summary.js`): scores, live rounds, starting sides and every player's K-D identical on all 25.
- Wallbang lists, 0.14.2 against 0.14.3, with the maps loaded: identical on Na`Vi vs FX Dust2 and Train (SEC 2011 final; 10 and 13), SK vs WinFakt Mirage (IEM6 Global Challenge New York final; 2, with 86 kills re-timed) and mTw vs Lions Nuke (DreamHack Summer 2011; 17). Not re-checked: NoA vs Pentagram Train (2006), whose list depends most on re-timed kills, since that demo is only on Sujan's Windows PC.
- The crosshair at headshot kills from 300 units or more, as Player's eyes shows it (`tests/page/aim_shown_at_kills.js`, new): median distance to the victim's head before and after, Dust2 1.49° and 1.50°, Train 1.23° and 1.09°, Mirage 0.93° and 0.95°, Nuke 1.18° and 1.10°. So the offset described in 0.10.0 ("Discussed, not changed") comes from the demo, as said there, and not from this.
- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `modes_and_toggles.js` and `players_names_dead.js` pass.

## 0.14.2 (2026-10-02)

Round counting and player stats, from Sujan's checks of K-D numbers he knows from the real matches.

### Fixed
- Kills before the first round marker didn't count (the NEO Inferno numbers were short because of it). They now count as a round 0 put in front of round 1. Its winner comes from round 1's score (the side on 1) or from all five of one side dying.
- Team swap suicides counted as deaths. When teams switch sides, every player who changes team dies by "world" within a few seconds. Three or more self-kills within 5 seconds are now a swap, looked for across round markers (fnatic vs EG Dust2, 39:44: two land in the ended round and the third a second later in the next). A swap round with no real round before it is dropped; a real round that ended before the swap still counts.
- Rounds played past the end of a half counted when a restart and more play followed. Half ends: 15, 30, then every 3 rounds of overtime. Both Xperia Play FX vs mTw matches played on at 15:15 on the same sides (5 rounds on Inferno, 6 on Nuke), then restarted and played overtime.
- The IOL false start (SK vs Dateam Dust2): a stretch is now thrown away only when the next stretch is in the same announced window or its window wasn't closed by an end-of-half message. Two rounds in a row with no kills also end a stretch (an idle server).
- Overtime after a restart, with no admin messages: after the last live stretch, new stretches of 1 to 3 real rounds count as overtime.
- Rounds played after the match was won counted. The match now ends when a team reaches 16 with the other on 14 or less, or in overtime (MR3) at 19, 22 and so on with a 2-round lead. Rounds played after that are listed in the Rounds tab faded, tagged "after the match", with no number and no score, and don't count anywhere.

### Added
- **Count them**, per demo. Some events played all 30 rounds and counted them. A note in the Rounds tab and a line in the load summary say how many rounds were played after the match ended, with a "Count them" button (then "Stop at 16"). Counting goes up to round 30 at most and never changes overtime. The choice is remembered per demo file. While the extra rounds aren't counted, the load summary's first line gives both numbers ("Demo read: 30 rounds, 27 counted"). Approved design: [docs/count-after-16-mock.png](docs/count-after-16-mock.png).

### Changed
- Team names read as the plain team name. File names with "_vs_" or ".vs." are read as well as "-vs-" (fnatic vs EG is `fnatic_vs_EG_...`). A shared clan tag is looked up in the list of known teams, whole and then by its first part, so "SK.SWE.AMD" and "SK Gaming |" read as SK Gaming, "fnatic.MSI" and "fnaticRC" as fnatic, "mYm." as MeetYourMakers. An unknown tag stays as written, and a name typed in the header still wins. EG reads as Evil Geniuses, its full name in the list.

### How it was tested
- Against the numbers Sujan confirmed, in the test browser on his Mac files (`tests/page/match_detail.js`):

  | Demo | Viewer | Sujan's number |
  |---|---|---|
  | IOL Final4 2011, SK vs Dateam, Dust2 (`sk-vs-dateam-iolfinal4-1106181158`) | 16:4, f0rest 25-11 (T 8-3, CT 17-8) | f0rest correct |
  | Xperia Play 2011, FX vs mTw Inferno, two files (`-1104240025`, then `-1104240112`) | file 1: 6:9, NEO 15-13; file 2: 13:8, NEO 18-15 (16-11 + overtime 2-4) | NEO 33-28, second half 16-11 |
  | Xperia Play 2011, FX vs mTw Nuke, two files (`-1104240212`, `-1104240242`) | file 1: 8:7, NEO 19-9; file 2: 11:15, NEO 23-16 (12-9 + 4-4 + 7-3) | 42-25 |
  | fnatic vs EG, Dust2, EM3 Global Finals 2009 (`fnatic_vs_EG_EM3Global-0903061800`) | 11:16, f0rest (shows as iZnoGouD) 29-17 (T 15-9, CT 14-8); with Count them: 13:17, 32-19 (T 15-9, CT 17-10) | 32-19 (T 15-9, CT 17-10), all 30 rounds played |
  | iFNG FX vs fnatic, Dust2, Intel Extreme Masters, March 2011 (`auto_ifng-1103030950`) | 16:13, NEO 30-17 (T 12-9, CT 18-8) | 30-17 (CT 18-8, T 12-9) |

- The load summary, team names, Rounds note and faded rows, Count them on and off again, on the EG demo (`tests/page/summary_and_teams.js`): "Demo read: 30 rounds, 27 counted", then "30 rounds" and 13:17 with Count them, then back to 11:16 with 3 faded rows.
- Every demo on Sujan's Mac (25; the 102 MB mousesports vs Virus demo is left out, it doesn't load in the test browser), 0.14.1 against 0.14.2 (`tests/page/match_summary.js`):

  | Demo | 0.14.1 | 0.14.2 | Checked against |
  |---|---|---|---|
  | fnatic vs EG, Dust2, EM3 Global Finals 2009 | 13:17 | 11:16 (13:17 with Count them) | Sujan |
  | Xperia Play 2011, FX vs mTw, Inferno, file 1 / file 2 | 7:9 / 10:8 | 6:9 / 13:8 | Sujan |
  | Xperia Play 2011, FX vs mTw, Nuke, file 2 | 9:11 | 11:15 | Sujan |
  | iFNG FX vs fnatic, Dust2, Intel Extreme Masters, March 2011 | 17:15 | 16:13 | Sujan |
  | IOL Final4 2011, SK vs Dateam, Dust2 | 16:5, from 11:48 | 16:4, from 17:23 | Sujan |
  | Na`Vi vs FX, Dust2, SEC 2011 | 12:16 | 11:16 | the official 16-11 (known since 0.7.1) |
  | SK vs WinFakt, Mirage, IEM6 New York | 17:9 | 16:8 | HLTV.org's report of the final: 10-5 at half, then 6 rounds to 3 ([HLTV.org](https://www.hltv.org/news/7636/sk-win-iem6-gc-new-york)) |
  | Na`Vi vs FX, Train, SEC 2011 | 12:19 | 11:16 | Sujan (2 Oct 2026); not found online |
  | mTw vs Lions, Nuke, DreamHack Summer 2011 | 11:17 | 10:16 | Sujan (2 Oct 2026); not found online |
  | ESWC 2011: Moscow 5 vs Na`Vi Mirage, mouz vs SK Mirage, AGAiN vs ALTERNATE Nuke, Fnatic vs ALTERNATE Nuke | | same score, 1 to 3 players with one death less (team swap suicides) | |
  | Anexis vs fnatic Tuscan (DreamHack Bucuresti 2012), MYM vs SK Inferno (Kode5 2008) | | team names only: fnatic, MeetYourMakers, SK Gaming | |
  | The other 6 | | unchanged | |

- `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, and on Na`Vi vs FX Dust2 in 3D `modes_and_toggles.js`, `players_names_dead.js` and `reset_view.js` pass. `reset_view.js` fails when run straight after the other two (they leave the view changed) and passes on its own, on 0.14.1 too.
- Fixed in the tests: `summary_open.js` no longer reopened the load summary since 0.14.0 (a closed card stays closed for that demo); it now clears that first.

### Discussed, not changed
- Count them mockup, Sujan's changes (2 Oct 2026): the load summary's first line reads "Demo read: 30 rounds, 27 counted", so the line under it ("3 rounds were played after…") has its context; the note uses the same team name as the header and the rows. Sujan asked for the plain team name ("SK Gaming", whether players wear "SK", "SK.SWE.AMD" or "SK Gaming |"), which became the team name change above.
- Rounds after the match stay faded in the Rounds tab with no round number and no running score (agreed 2 Oct 2026). Their numbers and scores show once Count them is clicked, so showing them before would only add clutter. The round time stays, so the rows can still be clicked and watched.
- Stop at 16 or play all 30: most demos Sujan has stop at 16, some events played all 30. Detecting it from the demo isn't reliable, so stopping at 16 is the default with a per-demo switch (agreed 2 Oct 2026). Sujan confirmed overtime must stay MR3 and never be treated as "play to 30".
- A match split over two files: reading the second file's starting score from the game's scoreboard doesn't work, since the scoreboard counts by side and resets at every restart (checked on the four Xperia files). Details and what could work instead in [IDEAS.md](IDEAS.md).

## 0.14.1 (2026-10-02)

Fixes from Sujan's feedback on FX vs SK Gaming on Inferno (IEM5, January 2011, `FX-vs-sk-iem5-inf.dem`).

### Fixed
- Wrong score, start and sides on that demo: it read 14:7, with the match starting at 56:54 and Frag eXecutors on CT. It now reads 16:13 to Frag eXecutors, starting at 29:15 with them on T, as Sujan knows the match. Three causes:
  - The admin announced the start as "lo3", which the viewer didn't recognise as a live announcement, so it only saw the later "live" at 56:54 (the second half). "lo3", "l03" and "live on 3" now count.
  - That second half was started, 7 rounds played, then restarted with "live now, sorry, hlsw". Before the first half, two "lo3" starts were restarted after 0 and 1 rounds. A restart puts the score back to 0:0, so inside an announced match, a stretch ended by a restart before a half is complete (under 12 rounds, or 3 in overtime) is now thrown away. Only when the next stretch starts in the same announced window: a stretch the server closed itself (end of half, or the warmup before another overtime) is kept.
  - Restarts less than 60 seconds apart were treated as one, which joined the two "lo3" starts (59 seconds apart). Any restart between two rounds now starts a new stretch.
- KUBEN listed twice. His connection drops at the start of the last round while he plays on, and the viewer started a second player for that slot. A slot whose connection has ended but is still in play now stays with its last occupant.
- "BobbaN" for RobbaN, and "iZnoGouD" for f0rest. Both renamed for fun for a few seconds in the warmup and renamed back, but the viewer kept each player's list of names without repeats and showed the last new one. A player's name is now the one they used for most of the live rounds (the demo reader records when each name was taken).
- "Frag eXecutors" still in front of every name in the Players tab: the two KUBENs would have read the same once shortened, and that turned shortening off for the whole team. Now only the players who would clash keep their full names.
- The PGL plugin's "Neither team has a 6 point lead. The overtime process will now repeat." ends the live stretch. In the Anexis vs fnatic demo a warmup round started before the "Warmup is commencing" line and was counted.

### How it was tested
- Every demo on Sujan's Mac (19) was read by the previous version and this one in the test browser, comparing the score, number of live rounds, first live round and starting sides (`tests/page/match_summary.js`).

  | Demo | Before | After |
  |---|---|---|
  | FX vs SK, Inferno, IEM5 2011 | 14:7, 21 rounds, from 56:54, FX started CT | 16:13, 29 rounds, from 29:15, FX started T |
  | Anexis vs fnatic, Tuscan, 2012 | 11:9, 20 rounds | 11:8, 19 rounds (the warmup round after the overtime message) |
  | The other 16 | | unchanged |

  The 102 MB mousesports vs Virus Inferno demo didn't finish loading in the test browser in either version (it waits 4 minutes), so it isn't compared.
- Names changed only where a player used another name during the match than the one last picked up: "f0restwOw~" is "f0rest" on mousesports vs SK, "minet" is "mTw } minet" on mTw vs Lions, "Edward" is "Edward4[a]" on Na`Vi vs FX Train.
- On FX vs SK: Frag eXecutors NEO, PASHA, taz, Loord, KUBEN; SK f0rest, RobbaN, allen, face, GeT_RiGhT. `folder_row_test.py` (20 of 20), `start_screen_check.py`, `prefs_check.py`, `players_names_dead.js` and `modes_and_toggles.js` pass.

### Discussed, not changed
- The match's online records: HLTV.org's report of FX beating SK in the IEM5 semi-final lists Train, Nuke and Dust2, not Inferno ([HLTV.org](https://www.hltv.org/news/6330/fx-beat-sk-to-move-to-iem5-final)), so this Inferno map is from another IEM5 meeting. 16:13 rests on Sujan's word and the demo's own rounds, which add up to it.

## 0.14.0 (2026-10-02)

Changes from Sujan's feedback on two de_tuscan demos (Anexis vs fnatic, DreamHack Bucharest 2012, and Lions vs mousesports, 2011) and on the free camera.

### Fixed
- Smokes that never appeared, though you could hear them (Anexis vs fnatic at 10:39, Lions vs mousesports at about 15:16). Neither demo has the grenade objects at all: of 86 smokes thrown in Lions vs mousesports, the file has 1 smoke grenade object; Anexis vs fnatic has none of its 116, and no flashbangs, HE grenades or dropped guns either. The cause is the old engine's limit of 256 objects per snapshot ([the same limit hitting HLTV demos of another game](https://github.com/ccoventry/dod-studio/issues/207)). On de_tuscan the map's own objects fill it: every snapshot of the Anexis demo lists exactly 256, the Lions demo 254 on most, against about 50 on Dust2 (65 at most) and at most 127 on Mirage. The viewer reads every object each snapshot lists (checked: the count each packet states matches what's read, in all four demos), so the grenades aren't in the file.
  - What every demo does have is the game's own smoke event, `createsmoke`. Per ReGameDLL (`CGrenade::SG_Detonate` and `SG_Smoke` in `ggrenade.cpp`) the server sends one when the smoke pops, with the cloud's centre, then one a second, 21 more, each with the same centre. That's what the game draws the cloud from. Every smoke now comes from these events: 116 of 116 on the Anexis demo, 87 on Lions vs mousesports.
  - The recorder drops some of them (they're sent unreliably), so the moment a smoke pops comes from its pop sound (`weapons/sg_explode.wav`, which carries the place) when the first event is missing. The cloud lasts 21 seconds from the pop, or until the round restarts.
  - Where the demo does have the grenade object, its flight path is drawn as before and the cloud now comes from the events: 105 of 106 smokes on Dust2 and 91 of 92 on Mirage (M5 vs Na`Vi) matched their events. On Mirage, 5 more smokes now show that were left out before because they were thrown less than 64 units.
  - HE grenades and flashbangs the demo has no object for show as a burst where they went off: HEs from the explosion effect (the game sends two per HE, the second up to 64 units off, so they're merged; the C4's is left out), flashbangs from their pop sound. No flight path, since the file doesn't have one.
- Smoke clouds were in the wrong place and sometimes started too early. The viewer put the cloud where the grenade came to rest, but after a smoke pops the game throws the can up and sideways (a random speed in `SG_Detonate`), so it lands 100 to 250 units from the cloud. On Dust2 the "came to rest" test also often fired at the moment of the throw. The cloud now sits where the smoke popped and starts when it popped.
- Free camera chosen from Player's eyes or Behind player (the button or V) jumped back to wherever the free camera was last left. It now starts at the player: from Behind player it keeps the view exactly, from Player's eyes it steps back behind their shoulder (where Behind player would be) so the player is in view. Picking the player you follow again to let go does the same. Dragging, the mouse wheel and W A S D already carried on from the view on screen and still do.
- A free camera inside a player's head (dragging out of Player's eyes) showed the inside of the model's face. A player the free camera sits inside is now hidden, as in Player's eyes.
- The load summary card came back after being closed. Closing it while it still said "Checking your files…" (×, Esc, or pressing play) lasted only until the check finished. It now stays closed for that demo. A demo that can't be played still says so.

### Changed
- Smokes are light green, in 3D, on the radar and for the flight path, so they read apart from flashbangs (white) and HE grenades (orange).
- Players tab: the clan tag most of a team shares is left off, since the team heading above already names the team. "fnaticRC kArRiG4N@$tY@" shows as "kArRiG4N@$tY@", "NoA.hpx" as "hpx", and a tag on both sides such as "Meet Neo, Your Maker" as "Neo". A tag counts when at least 3 in 5 players have it (so a stand-in doesn't stop it), and it's only cut where a space or symbol separates it from the name ("mouz|ninja" loses "mouz|", never part of the name). Players without the tag, and teams where two players would end up reading the same, keep their full names. The Kills and Wallbangs lists keep full names, since they mix both teams.
- Players tab: hovering a row shows the player's full name.
- Players tab: a dead player shows a red skull in place of their 1 to 0 key number (they can't be followed until the next round anyway), and the "dead" tag, which got cut off on long names, is gone. Hovering says "dead until the next round". Approved design: [docs/players-panel-designs.png](docs/players-panel-designs.png).

### How it was tested
- Demo data, outside the page (`tests/demo-probes`): objects per snapshot, stated against read, on the Anexis, Lions, Dust2 and M5 Mirage demos; createsmoke events, smoke pop sounds and explosion effects counted on each.

  | Demo | Smoke objects | Smokes shown | From events only | HE / flash shown, from events only |
  |---|---|---|---|---|
  | Anexis vs fnatic, Tuscan, 2012 | 0 | 116 | 116 | 117 / 235 |
  | Lions vs mousesports, Tuscan, 2011 | 1 (thrown under 64 units, so never drawn) | 87 | 87 | 109 / 261 |
  | Na`Vi vs FX, Dust2, 2011 | 106 | 107 | 1 | 0 / 0 |
  | M5 vs Na`Vi, Mirage, 2011 | 92 | 97 | 5 | 0 / 1 |

- In the page, on Sujan's files (Tuscan and Dust2 maps, player models; no weapon models or sounds, which aren't needed for these checks): the smoke at 10:39 on the Anexis demo shows in 3D, light green, popping at 10:39.4 and lasting to 11:00.5 (`tests/page/smoke_from_events.js`); on Dust2 106 smokes take their cloud from the events. The Players tab on both demos: shortened names, full names on hover, skulls for exactly the dead players, nothing cut off (`players_names_dead.js`). Free camera from Player's eyes, Behind player and V, after leaving the free camera in a far corner: starts 115 units from the player, facing their way; dragging still takes over the exact view (`free_cam_start.js`). The summary card stays closed (`summary_stays_closed.js`). `modes_and_toggles.js` and `reset_view.js` pass. `folder_row_test.py` (20 of 20), `start_screen_check.py` and `prefs_check.py` pass.
- Name shortening checked on made-up teams too: "Meet X, Your Maker" (MYM), "mousesports | x", "mouz|x" with a stand-in, "LIONS x * QPAD" with one "* KASPERSKY", and a team without tags.

### Discussed, not changed
- Flight paths for grenades the demo has no object for: not possible, the file doesn't have them. Fine by Sujan ("if the smoke does not appear in the demo then I'm fine with it not appearing").
- Strike-through for dead players' names: the skull won, since a line through names full of symbols is hard to read.

## 0.13.1 (2026-10-02)

### Changed
- The wallbang marker on the crosshair no longer has a square frame around it, here and in the shortcuts panel. Sujan asked whether there was a reason to keep it: it was a second cue besides the colour, but the marker already says WALLBANG underneath, so the frame added nothing.

## 0.13.0 (2026-10-02)

Changes from Sujan's feedback on the 2006 NoA vs Pentagram Train demo and on a POV demo he recorded.

### Fixed
- Wrong wallbangs in the 2006 NoA vs Pentagram Train demo (R4 0:50 through a smoke, R15 1:31 hpx on kubenB in plain sight, R21 1:03 with a USP, R28 1:26 LUq on zonic from the front). Cause: in that demo the kill message arrives after the kill, by 0.11 seconds on average and up to 0.33. The viewer checked walls when the message arrived, and by then a peeking AWPer was back behind cover (zonic had moved 48 units, neo 105). The victim's death sound is recorded at the real moment, so a kill whose message trails it by more than 0.05 seconds is now moved back to the killing shot (the killer's last shot up to 0.3 seconds before the death sound), or to the death sound when the demo has no such shot (LUq's AWP shot at R28 isn't in the file). Kills that arrive on time are left exactly as they were.
  - The kill feed, the crosshair marker, the timeline and the death cam use the corrected moment too. Sujan had noticed the marker lagging behind the death sound and death animation (R22 0:54).
  - How often the message is late, measured as the gap between the death sound and the kill message:

    | Demo | Average | Longest |
    |---|---|---|
    | NoA vs Pentagram, Train, 2006 (protocol 47) | 0.11 s | 0.33 s |
    | SK vs WinFakt, Mirage, 2011 | 0.00 s | 0.42 s (a few kills) |
    | Na`Vi vs FX, Train, 2011 | 0.00 s | 0.15 s |
    | Na`Vi vs FX, Dust2, 2011 | 0.00 s | 0.00 s |
    | mTw vs Lions, Nuke, 2011 | 0.00 s | 0.00 s |

    So it's the 2006 recording, not the Train map: the 2011 Train demo is on time.
- Guns that can't wallbang are never listed as wallbangs: USP, Glock, P228, Five-SeveN, Dual Elites, MAC-10, TMP, MP5, UMP45, P90, M3 and XM1014. From the game code (ReGameDLL, a reverse-engineered copy of CS 1.6's): these fire with a penetration count of 1, and the bullet code stops after the first surface (`wpn_<gun>.cpp`, `FireBullets3` in `cbase.cpp`). The Dual Elites pass the bullet type where the count goes, which works out to 1. The shotguns use `FireBullets`, which traces each pellet once with no penetration. Sujan also confirmed in the game that neo's USP kill (R21) wasn't possible.
- Copy list in the Wallbangs tab showed "?" for every victim's name.
- A demo recorded by a player (POV) was refused with "there are no player movements or rounds in it". Two causes, neither the file's fault: the viewer found rounds only through a marker that HLTV recordings carry, and it took the map from the last map the recording saw (Sujan's de_zovine demo ran 37:54 on de_zovine, then 0:04 on de_barcelona after the server changed map, so it opened as de_barcelona). Now rounds come from the round timer when there's no HLTV marker, and a recording that ran on into the next map plays the map it spent longest on. On a POV demo, every round played to a result counts (a public server has no "live on 3" to find).
- Clear saved files with a demo open left the header, side panel and timeline showing the old match. It now closes the demo too, back to a first visit.
- The countdown bar on the load summary moved in steps, 10 a second. It's now animated by the browser, smoothly.

### Changed
- Kills and Wallbangs lists: each kill on three lines, killer, then the gun, then the victim, so long clan tags are no longer cut off. The gun line has the kill feed icon from your own game files (`cstrike/sprites/hud.txt` and the `640hud*.spr` sheets it points to, read like maps and models, nothing bundled), the weapon's name, and the game's headshot icon. Without those files the row shows the name only.
- Highlights you can see. The kill you clicked in Kills or Wallbangs keeps a sand tint, a thick bar and a bookmark until you click another or open another demo; a kill playback is passing gets a lighter tint. The round playing (Rounds) and the player you follow (Players) get the strong tint. Before, all of these were a 3-pixel bar on a background two shades from the panel's, which Sujan didn't notice at all.
- The wall thickness ("Through 42 units of wall or crate") is gone from the Wallbangs rows and from the crosshair marker. It shows on hover over a row and in Copy list. Most viewers don't know what a unit is, and the number isn't something to trust on its own.
- Error messages: a demo that can't be played says what was found and lists the likely reasons, the likeliest first. A demo that changed after the folder was read (for example one still being recorded) says so, instead of "no longer in your folder".
- The load summary notes when a demo was recorded by a player, and when a recording switched maps.

### How it was tested
- The wallbang check was rebuilt outside the page and gives exactly the viewer's 12 results on the 2006 Train demo before the change. Wallbangs listed, before and after:

  | Demo | Before | After | Changed |
  |---|---|---|---|
  | NoA vs Pentagram, Train, 2006 | 12 | 9 | Removed: R4 0:51 zonic AWP on neo, R12 1:01 Paddy M4 on kubenB, R15 1:31 hpx AWP on kubenB, R21 1:04 neo USP on MJE, R28 1:27 LUq AWP on zonic. Added: R18 1:22 MJE AK on kubenB (96 units), R21 1:09 neo M4 on zonic (50 units) |
  | Na`Vi vs FX, Train, 2011 | 14 | 13 | Removed: R9 1:21 Zeus AK on PASHA (160 units) |
  | SK vs WinFakt, Mirage, 2011 | 6 | 3 | Removed: R4 0:37 face M4 on JiGetus, R9 0:50 RobbaN M4 on JiGetus, R19 1:26 i'M(BA-SiC)K FAMAS on Delpan (one added in a warmup round, not listed) |
  | Na`Vi vs FX, Dust2, 2011 | 10 | 10 | none |
  | mTw vs Lions, Nuke, 2011 | 19 | 19 | none |

  None of these is checked in the game yet; they're on the list in [IDEAS.md](IDEAS.md).
- In the page, on Sujan's files: the 2006 Train demo gives the same 9 (135 kills moved earlier, none later), all 30 kill feed icons load, the clicked row keeps its bookmark (`tests/page/kill_timing_and_lists.js`). Dust2: no kills moved, the same 10 wallbangs; `modes_and_toggles.js` and `reset_view.js` pass. The POV demo opens on de_zovine with 27 rounds and both notes in the summary, and the summary bar runs as a browser animation (`tests/page/pov_demo.js`, `summary_open.js`, `summary_read.js`). Clear saved files with Dust2 open: no demo, empty header, panel and timeline, no "Back to the demo", no page errors (`clear_saved_open.js`, `clear_saved_check.js`; it first showed a sound loader still reading the closed demo, fixed). `folder_row_test.py` (20 of 20), `start_screen_check.py` and `prefs_check.py` pass.

### Discussed, not changed
- A wall thickness limit per gun (how far a bullet can travel inside a wall) was proposed and withdrawn: the numbers first given (15, 35, 39, 45 units) are how far a bullet skips ahead after a hit, not the thickest wall it gets through, which also depends on how the engine traces from inside a wall. Not used until that's checked.
- Is it Train, the old demo or protocol 47? The late kill message is in the 2006 demo only; the 2011 Train demo is on time. Whether every protocol 47 demo does this needs a second old demo.

## 0.12.4 (2026-10-01)

### Added
- A line on the start screen, under "Everything stays on your computer": "Needs your own copy of Counter-Strike 1.6, installed through Steam." It matches the box at the top of the README.

### Checked
- Sujan confirmed the line on the live page (1 Oct 2026). His Windows screenshot from the same day also shows the 0.12.1 folder row working on his Windows game folder: "Folder selected: Half-Life, Up to date, 13 demos found" (159 maps, 56 overviews, 58 player models, 3,191 sounds).

## 0.12.3 (2026-10-01)

### Changed
- Opening another demo keeps your viewing settings and starts playback fresh. Kept: the view (2D, 3D or 3D + radar), Names, Grenades, Kill lines, See through walls, Team colours, Quality, sound and volume, and the timeline's match or round setting. Reset: speed goes back to 1x and the demo opens paused. Before, the speed carried over too (a new demo could start at 0.25x).
- Those settings are also remembered between visits, in this browser (Team colours, Quality and sound already were). "Clear saved files" leaves them alone, since they're preferences rather than files from your folder.

### How it was tested
On Sujan's files: Dust2 switched to 3D at 0.25x, playing, with Names and Grenades off, See through walls on and the timeline on round; then the 2006 Train demo opened in 3D at 1x, paused, with all of those kept (`tests/page/new_demo_settings.js`). `tests/prefs_check.py`: the defaults on a first visit, saved settings restored after a reload, and damaged saved settings falling back to the defaults. The folder and start screen checks still pass.

### Discussed, not changed
- Bullet marks: checked and parked. The demo stores each shot's spread and recoil exactly, but not where the player was aiming at the moment of the shot, so marks on walls would land 1 to 2 degrees off (a rebuilt killing bullet passes a median of about 17 units from the head on 71 headshot kills). Details, the numbers and the options considered are in [IDEAS.md](IDEAS.md) under "Kept for later"; the scripts are `tests/demo-probes/bullets*.mjs`.
- Open loose ends from this round of work (hand checks, untested demos, small decisions) are now listed in one checklist at the top of [IDEAS.md](IDEAS.md).

## 0.12.2 (2026-10-01)

### Fixed
- Reset view now works in 3D. It used to reset only the 2D radar's zoom and pan, so in 3D it did nothing. Now it goes back to the starting view everywhere: the whole radar in 2D, and in 3D the overview camera the demo opens with, as a free camera (it stops riding along in Player's eyes or Behind player; the player you were following stays highlighted). In split view both reset. Checked on Dust2 from Player's eyes, Behind player and a moved free camera, in 2D, 3D and split view (`tests/page/reset_view.js`).

## 0.12.1 (2026-10-01)

Changes from Sujan's first hands-on test of 0.12.0.

### Changed
- Changes in the folder are now picked up by themselves. Every time you come back to the page or to the start screen (at most once every 2 seconds), the viewer reads the folder again and the demo list updates. The "Changes found: 10 demos removed. Refresh to use them." note and its Refresh button are gone. Why: the note and the list disagreed (it said 10 demos were removed while all 16 were still listed), and the viewer only looked again after 30 seconds, so a second change made soon after the first wasn't seen and the note looked stuck.
- The row says "Folder selected: <name>" instead of "Half-Life folder: <name>", so it doesn't claim the folder is right before it's checked. Before a folder is chosen it explains what's expected, with an example: the Half-Life folder from your Steam install, which contains cstrike and valve, usually `C:\Program Files (x86)\Steam\steamapps\common\Half-Life` on Windows (the default install path, as given in [this CS 1.6 setup guide](https://djdallmann.github.io/GamingPCSetup/CONTENT/DOCS/GAMECONFIGS/CS16/SETUPCONFIG.html)). The same text is the row title's tooltip.
- A demo can only be opened once the folder is chosen. "Open .dem" is greyed out until then, and dropping a demo on the page asks for the folder first. Without the folder there's no map, overview, models or sound, so a demo showed players as dots on an empty grid.
- "Clear saved files" now also forgets the folder, and the start screen goes straight back to how it looks on a first visit, without a reload. Its confirm click says so ("Click again to forget the folder and delete … of saved files"). Chrome's own permission to read the folder stays until you remove it (the icon left of the address bar, then Remove access); the note after clearing says so.

### Added
- Checks on the chosen folder:
  - **Not the Half-Life folder** (red), when it has no cstrike folder inside, with what to choose instead and the example path. Nothing from it is loaded.
  - The same when the cstrike, cstrike_downloads or valve folder itself was chosen, asking for the folder one level up.
  - **No demos found** (orange), when it's the right folder but has no .dem files. Open .dem still works for demos kept elsewhere.
  - **Up to date. 16 demos found.** (green) otherwise.

### How it was tested
`tests/folder_row_test.py`, now 20 checks, all passed: first visit with the example path and Open .dem greyed out; picking; changes applied by themselves, including a second change right after the first; Reconnect; opening by itself on the next visit; a wrong folder, the cstrike folder itself and a Half-Life folder without demos; Clear saved files back to the first-visit state, also after a reload; dropping a demo with no folder; the ordinary folder pick, including a wrong folder; and the page inside a frame from another site. Also run on Sujan's real files (Dust2): the demo, map and models load through the reworked folder code.

### Discussed, not changed
- Bundling the competitive maps' radar overviews so a demo could play in 2D without the folder: ruled out. The overviews are Valve's game files (`cstrike/overviews`, about 770 KB each as .bmp), and the project doesn't host Valve's files. Even with them, it would only be dots on a flat radar, with no 3D, models or sound.
- Putting "Open a demo" first: no, the folder comes first and is now required, since everything but the demo itself comes from it.
- A downloaded index.html opened from disk keeps the folder too (checked by Sujan).

## 0.12.0 (2026-10-01)

### Added
- The viewer remembers your Half-Life folder between visits. In Chrome and Edge (122 or later) on an https page, pick it once; on the next visit Chrome asks once more, and choosing "Allow on every visit" means it opens by itself from then on ([Chrome's announcement](https://developer.chrome.com/blog/persistent-permissions-for-the-file-system-access-api)). The viewer only keeps the browser's permission to read the folder, plus the folder's name and its list of files (names, sizes and dates, never contents), in this browser.
- A permanent "Half-Life folder" row on the start screen, in place of the old step 1. It shows the folder's name and its state:
  - **Up to date.** When the page opens, anything that changed since your last visit is picked up straight away and listed ("Picked up since last time: 3 new demos, 1 removed").
  - **Changes found** (replaced in 0.12.1: changes are now applied by themselves). Coming back to the page (at most every 30 seconds) or to the start screen (at most every 5 seconds), the viewer reads the folder again. If demos, maps, models, sounds, overviews or texture files were added, removed or replaced, it lists them and offers **Refresh**. While a demo is open, a short note says so too. Refreshing reloads any changed model, sound or the current map.
  - **Reconnect,** when Chrome wants your OK again (you chose "Allow this time" last visit).
  - Elsewhere (Firefox, Safari, the claude.ai copy), the row keeps the folder's name and asks you to choose it again for this visit; once chosen, it still says what changed since last time.
- The "Choose Half-Life folder" buttons in the 3D view and the load summary become "Refresh Half-Life folder" when the folder is remembered.

### Changed
- Choosing or refreshing the folder now reads it afresh, so files deleted since the last pick drop out of the lists. Before, maps, models and sounds from an earlier pick stayed listed.

### How it was tested
`tests/folder_row_test.py`, 13 checks, all passed: first visit, picking the folder, changes found while the page is open (3 new demos, 1 removed, 1 model replaced) and Refresh, Reconnect on the next visit, the folder opening by itself on the visit after with its changes applied, the ordinary folder pick with its "since last time" summary, the name remembered for the next visit, and the page inside a frame from another site (like the claude.ai copy) falling back to the ordinary pick. Chrome's real folder picker and its prompts can't be operated in the headless test browser, so those checks use a stand-in for Chrome's folder access. Checked by hand by Sujan (1 Oct 2026): on GitHub Pages Chrome's prompt says "view files", and a downloaded index.html opened from disk keeps the folder across reloads. Still to check by hand: Reconnect and "Allow on every visit", which only appear after every tab of the site was closed (a reload keeps Chrome's access: it lasts "until you close the last tab of the origin", per Chrome's announcement).

Also run on Sujan's real files (Dust2, Na`Vi vs FX): the demo, map, textures, overview and models load through the new folder code with no page errors (`tests/page/modes_and_toggles.js`, which no longer clicks the Smooth aim button removed in 0.10.0). And the 2006 Team3D vs Fnatic demo on Train, for 0.11.1: the file says protocol 47, it reads with zero errors, 30 live rounds.

### Discussed, not changed
- Changes found when the page opens are applied without a click (it's a fresh start anyway); changes found while it's open wait for Refresh, so the list doesn't shift under you. Agreed 1 Oct 2026.
- GitHub Pages (https://deswalsujan.github.io/cs16-demo-viewer/) is live since 1 Oct 2026 and updates on every push, so the folder can be remembered without waiting for sujandeswal.com.

## 0.11.1 (2026-10-01)

### Added
- A note on the start screen and in the README that the viewer plays old protocol 47 demos, which the Steam version of CS 1.6 won't open. Sujan confirmed it with a 2006 demo.
  - CS 1.6 recorded demos as protocol 47 until the update of 23 October 2008, which moved the game to protocol 48. HLTV.org warned beforehand that all older demos would stop playing ([22 Oct 2008](https://www.hltv.org/news/1779/cs-16-update-coming-soon)), then reported on release day that a 47 demo can be converted by editing the protocol number in the file, and that it would convert its archive ([23 Oct 2008](https://www.hltv.org/news/1787/cs-16-update-live)). So "protocol 47" means anything recorded before late October 2008, not only 2005-2006 as first thought.
  - That today's Steam version still refuses them rests on those posts and Sujan's own test; no recent source says so directly.
  - The viewer reads the protocol number from the file header but doesn't check it, so it reads both kinds the same way.

### Fixed
- `tests/start_screen_check.py` had a broken first line and didn't run.

## 0.11.0 (2026-10-01)

### Added
- "See through walls" (H), replacing "Names through walls". Players behind walls are drawn on top of the walls as see-through bodies in their team colour (red for Terrorists, blue for Counter-Terrorists), with their names. Players in plain sight look as usual. Made for admins checking suspected wallhackers: follow the suspect in Player's eyes with it on, and watch whether their crosshair tracks enemies they can't see. It works whether or not names are shown. There's no distance limit: far-away players are small on screen anyway, and a wallhacker can track people anywhere.
  - "Behind a wall" uses the same line-of-sight check as the names: from the camera to the player's head and feet, through the map and its doors and breakables. Each player is re-checked about 10 times a second, so a body can take up to a tenth of a second to switch when someone steps out of cover.
  - Checked on Dust2 (round 4, Player's eyes): 7 players were behind walls, and those 7, and only those, were drawn through the walls.
- "Team colours", replacing the "Player models" button. It draws the real player models in flat red (Terrorists) and blue (Counter-Terrorists), with their shading kept, so the sides read at a glance. Weapons keep their normal look. Off by default; the choice is remembered.

### Changed
- The simple figures (the capsule shapes) are no longer a choice. They're used automatically for any player whose model file is missing or can't be read, as before. Checked by removing the model files: all 10 players switched to figures.

### Discussed, not changed
- What "units" are: the game's measure of distance, roughly an inch each. A standing player is 72 units tall and 32 wide, a crouching one 36 tall. "Through 16 units of wall" in the Wallbangs tab means about 16 inches of cover.
- Measuring wallhacks automatically (how long a player's crosshair stays on enemies hidden behind walls) is parked in [IDEAS.md](IDEAS.md).

## 0.10.1 (2026-10-01)

### Changed
- The sniper scope now looks like the game's: thin black lines, six mil-dots along each half of both lines, and a red dot in the middle. Two other styles stay in the code, unused, so either can be switched on later without a menu option: "clean" (lines and red dot, no mil-dots, so dots never cover a dark player model) and "lines" (lines only, as in 0.10.0). They're shown side by side in [docs/scope-designs.png](docs/scope-designs.png); the switch is `SCOPE_STYLE` in `src/view3d.part.js`.

### Removed
- The no-scope and quick-scope labels on sniper kills, added in 0.10.0. An HLTV demo stamps the zoom click and the shot to its snapshots, about a tenth of a second apart, so it can't tell a real quick-scope (right-click immediately followed by left-click) from a scope that was just a little quicker than usual. Karrigan's two "quick-scopes" on Tuscan (round 12) are a case in point: the zoom click and the shot landed in the same snapshot. A search for an established cut-off turned up nothing measured: no AMX Mod X plugin found that detects quick-scopes in CS 1.6 (the AlliedModders threads on quick-scope plugins are for CS:S and CS:GO and couldn't be opened), only config scripts and memes. Viewers judge for themselves by watching the scope come up before the shot.

### Discussed, not changed
- Accuracy over looks, for both the crosshair and the scope: the viewer shows what the demo recorded and what the game shows, even where a tidier version would read better (no snapping the crosshair onto the victim at a kill, and the game's own scope with mil-dots).
- A choice of scope styles in the menu: decided against for now, as it would clutter the menu for little gain.

## 0.10.0 (2026-10-01)

### Added
- Sniper scope in Player's eyes. When the player you follow zooms in with an AWP, Scout, G3SG1 or SG550, the view narrows to the game's zoom (AWP: 1x and 2x) and shows the scope: black around a round lens with crosshair lines across it, and no gun in hand.
  - HLTV demos don't record zoom: the only zoom messages in the file are for the HLTV recorder itself, and none of the player fields the demo stores changes when someone zooms (checked on Tuscan: of the 766 zoom clicks, the closest-matching field lines up with just 1). What the demo does record is the zoom click sound the game plays on every right-click with a sniper rifle, with the time and the player. The scope is rebuilt from those clicks.
  - The rules, as the game applies them and confirmed in the demos: each click steps the zoom (none, 1x, 2x, none). An AWP or Scout shot drops the zoom while the bolt cycles, and it comes back by itself at the same level: between consecutive AWP shots on Tuscan, 27 of 28 times there was no click and no weapon switch. Switching weapons drops the zoom: 18 of 19 single clicks between shots followed a weapon switch (the knife quick-switch). Dying and a new round drop it too.
  - Checked against kills: 20 of 24 sniper kills on Dust2 and 48 of 60 on Tuscan have a zoom click by the killer in the 3 seconds before; the rest were zoomed in earlier than that.
- No-scope and quick-scope labels on sniper kills (removed in 0.10.1, see there), in the Kills list and on the crosshair kill marker. No-scope: not zoomed in when the shot was fired. Quick-scope: zoomed in at most 0.3 seconds before the shot (a first guess, open in [IDEAS.md](IDEAS.md) until checked against real kills). Clicks and shots are stamped to the demo's snapshots, about a tenth of a second apart, so a zoom-in and its shot can land in the same snapshot; the scope then shows for 0.1 seconds before the shot, so a quick-scope is visible instead of lasting zero frames, and the kill still counts as a quick-scope.

### Removed
- "Smooth aim". The whole story:
  - **The problem.** HLTV demos store about ten snapshots a second (every 107 ms on the Na`Vi vs FX Dust2 demo). Up to 0.7.1 the viewer joined them with straight lines and didn't fill in up and down aim at all, so Player's eyes stuttered.
  - **What 0.8.0 did.** Two things. First, movement and aim follow smooth curves that pass exactly through every recorded snapshot, up and down aim included, using evened-out snapshot times. Second, "Smooth aim" (on by default): the camera trailed the recorded aim by about 30 ms (an exponential lag with a 30 ms time constant), snapping straight to the aim after a jump of more than 0.3 seconds, a new player or a camera switch.
  - **What each part was worth.** Over six 10-second stretches at 60 frames a second, aim jolts went from 691 (0.7.1) to 487 with the curves alone, and 465 with Smooth aim on top. The biggest jolt went from 15.1° to 6.4° with the curves, and 4.0° with Smooth aim. Up and down aim stopped freezing (3,124 frozen frames down to 80). So the curves did almost all the work, and Smooth aim only softened fast flicks. Sujan saw no difference at normal speed.
  - **Why it was removed.** It's artificial: it shows the aim where it was about 30 ms ago, not where it was. During a fast flick of 300° a second, the crosshair sits about 9° behind the player's real aim, exactly at the moments that matter most here: judging a flick, a quick-scope or a suspicious lock-on through a wall. The curves stay, because they pass through every recorded snapshot exactly and only fill the gaps, which the old straight lines also had to guess. An accurate view beats a slightly smoother one, and the 3D bar has one button less.

### Discussed, not changed
- Crosshair not on the victim at the moment of a kill (Sujan spotted it on PASHA's kills on EdwardwOw~ and Zeus, and markeloff's on 742, Dust2 round 25). Checked on Dust2:
  - **Not a viewer bug in camera height or aim.** Across 63 headshots from more than 300 units away, the aim at the kill landed on average 0.5° below a guessed head centre and 0.3° to the side, with misses scattered both ways (half within about -1.8° to +0.7° up and down). A wrong eye height or pitch would push every miss the same way by a similar amount.
  - **It's how HLTV records.** The demo stores aim and positions about ten times a second, and a shot falls between two of those snapshots, so the kill shows up at the next one. A victim moving at 140 units a second moves 14 units, half a body width, in a tenth of a second. On top of that, the shooter's game draws enemies about 0.1 seconds in the past (ex_interp), and the server checks the hit against that older position, while HLTV stores the server's current one. Moving victims back in time didn't close the gap consistently, so that isn't the whole story either.
  - **The viewer adds a little.** Its in-between curve can shift the aim at the kill moment slightly either way (for example markeloff's AWP kill on PASHA in round 10: on target in the stored snapshot, 1.2° off in the viewer; other kills move the other way). Neither is the true moment of the shot, which the demo doesn't contain.
  - **Why it looks big through a scope.** At the AWP's 1x zoom, 1° is about 40 pixels on a laptop-sized view, against about 17 without the scope.
  - Left as it is. Worth checking one of these kills in the game's own demo player, which is expected to show the same offset.

## 0.9.3 (2026-10-01)

### Fixed
- Theatre and Full screen could be clicked on the start screen before any demo was open. They're now greyed out until a demo is open, like the other controls.

## 0.9.2 (2026-10-01)

### Changed
- Theatre mode: the header, side panel and bottom bar now come in and go out together. Moving the mouse to the top, right or bottom edge brings back the normal layout; moving back to the middle hides it again. Before, each edge brought in only its own panel, which made the panels overlap and was one more thing to learn. Dragging to look around or pan the radar still never brings them in.
- The score in the round pill is hidden while the header is showing, so it doesn't appear twice.

### Discussed, not changed
- Showing each panel on its own edge versus all together: all together matches what video players do and what Normal mode looks like, so it's one thing to learn and nothing can overlap. The trigger stays at the edges rather than any mouse movement (as YouTube does), because dragging to look around is the main thing the mouse does here.

## 0.9.1 (2026-10-01)

### Fixed
- Theatre mode: reaching for the side panel's tabs (Rounds, Kills, Players, Wallbangs) also brought in the header, and the panel covered it. While the mouse is on the side panel, header or bottom bar, the other edges no longer pull theirs in. The side panel now sits between the header and the bottom bar, as in the normal layout, so all three can be open together without covering each other (the header's Theatre, Full screen and Open another demo buttons stay reachable).

## 0.9.0 (2026-10-01)

### Added
- Theatre mode (T, or the Theatre button in the header): the view fills the whole window, with no header, side panel or bottom bar. Move the mouse to an edge for the controls on that side (changed in 0.9.2: all of them come in together).
  - The controls float over the view, so the view never changes size when they come and go.
  - They stay while the mouse is on them (or a menu from them is open), even if the mouse stops moving, and hide shortly after it moves away. Near an edge but not on the bar, they hide after 2 seconds without the mouse moving.
  - Dragging to look around in 3D, or to pan the radar, never pulls them in, even when the drag ends at an edge.
  - The round pill also shows the score and team names, since the header is hidden. The kill feed, round pill, player name strip and split-view radar move out of the way of whichever bar is showing.
  - The mouse pointer hides after 2 seconds without moving.
- Full screen (F) now uses Theatre mode. Leaving full screen puts back the layout you had before.
- The start screen ("Open another demo") shows the normal layout; going back to the demo returns to Theatre mode.

### How it was tested
A script drove a real mouse and keyboard through 39 checks on five screen setups: a 14-inch and a 13-inch MacBook (Retina, 2x), and a Windows screen at 100%, 125% and 150% scaling (the Windows display setting). Among the checks: the view fills the window exactly, each edge brings in its own controls, the view keeps its size when they appear, a bar that slides in under a still mouse stays, timeline scrubbing works and keeps the bar, drags don't pull bars in, full screen switches Theatre mode on and back off, and no page errors.

Results on the final build: the 13-inch Mac, Windows 100% and Windows 125% passed all 39. Windows 150% passed all 39 on the build just before the last fix (that fix only ignores pointer events where the mouse didn't move) and wasn't rerun.

One check failed only in the test browser on the 14-inch Mac setup (1512 × 982 at 2x): with the mouse resting just below the header, the header stayed up instead of hiding after 2 seconds. Checked by hand on a real MacBook on 1 Oct 2026: the header hides after about 2 seconds as it should. The failure came from the test browser, which draws 3D without a graphics chip and was too slow at that screen size.

Two things found and fixed while testing: a bar that slid in under a mouse that wasn't moving used to hide after 2 seconds even with the pointer on it, and Chrome's "moves" sent when something slides under a still mouse used to restart the hide countdown.

### Discussed, not changed
- The name: "raw" was considered but could be read as "raw aim", next to the Smooth aim button. Theatre mode it is.
- Normal, Theatre and full screen: Normal shows everything. Theatre hides the viewer's own header, side panel and bottom bar but keeps the browser's tabs and address bar. Full screen is Theatre mode with the browser's top bar gone too. In the claude.ai artifact, Theatre fills only the artifact's area.

## 0.8.0 (2026-10-01)

### Changed
- Smoother playback, most of all in Player's eyes. HLTV demos store about ten snapshots a second (every 107 ms on the Na`Vi vs FX Dust2 demo), and the viewer used to join them with straight lines, which turned corners with a jolt at every snapshot. Movement and aim now follow smooth curves through the snapshots around each moment. The curves never swing past a snapshot, so a player who stops dead or turns back doesn't overshoot.
- Up and down aim is now filled in between snapshots too. Before, it held still and then snapped to the next snapshot, which was most of the stutter in Player's eyes.
- The demo stamps its snapshots a little unevenly (a 156 ms gap followed by a 68 ms one while the player runs at a steady speed). Filling in between snapshots now uses evened-out times, which removes most of that wobble. Kills, sounds and every other event keep their exact times.
- Less work per frame: names are checked for being behind walls about ten times a second instead of every frame, grenades, smokes, kill lines and death marks are reused instead of rebuilt every frame, the timeline is drawn once and only the playhead moves, and the page no longer re-reads its font from the styles on every frame.

### Added
- "Smooth aim" in the 3D bar (on by default; removed in 0.10.0, see there for why): in Player's eyes the view trails the recorded aim by about 30 ms, which takes the edge off the jolts the snapshots still leave. It snaps straight to the aim after a jump in time, a new player or a camera switch. Turn it off to see the recorded aim exactly.
- "Quality" in the 3D bar: high draws the 3D view at the screen's full sharpness (up to 2x on Retina and other high-density screens), low draws fewer pixels than the screen for slower machines, and auto (the default) starts at high and steps down to 1x if the 3D view averages under 45 frames a second for a few seconds. The choice is remembered.

### How it was measured
Six 10-second stretches of the Na`Vi vs FX Dust2 demo (rounds 1, 4, 11, 15, 21 and 28, each following the busiest living player in Player's eyes), stepped at exactly 60 frames a second in a headless browser, recording the camera on every frame. A "jolt" is a frame where the camera's turning or movement changes more than a set amount from the frame before (0.5 degrees for aim, 0.5 units for movement).

| | 0.7.1 | 0.8.0 |
|---|---|---|
| Aim jolts (of 3,594 frames) | 691 | 465 |
| Biggest aim jolt, top 1% | 6.2° | 2.5° |
| Biggest aim jolt | 15.1° | 4.0° |
| Frames where up/down aim didn't move at all | 3,124 | 80 |
| Movement jolts | 353 | 218 |
| Biggest movement jolt | 4.4 units | 1.9 units |
| The viewer's own work per frame in Player's eyes (3D drawing not counted) | 4.9 ms | 1.9 ms |

With "Smooth aim" off, 0.8.0 still has 487 aim jolts and a biggest jolt of 6.4°; the curves do most of the work and Smooth aim takes off the rest. Frame times are from a headless browser that draws 3D in software, so only the before and after comparison means anything, not the numbers themselves.

### Discussed, not changed
- Smooth aim made no visible difference at normal speed in Sujan's first look. It's meant to be subtle: it shows on fast flicks, best at 0.25x or 0.5x. Removed in 0.10.0: see there for the reasons.
- How "Quality: auto" decides: it starts at the screen's full sharpness (2 screen pixels per point each way on a Retina Mac), counts frames every 3 seconds while the 3D view is showing, and if that's under 45 a second it drops once to 1 pixel per point and says so. It ignores one-off freezes and hidden tabs, never raises sharpness again by itself, and does nothing on a normal (non-Retina) screen. "Low" draws 0.75 pixels per point, which is why the gun looks soft there.

## 0.7.1 (2026-10-01)

### Fixed
- Wrong scores when the second-half warmup was played as real rounds. mousesports vs AGAiN (Inferno, ESWC 2011 final) showed 15-15 over 32 rounds; it now reads 16-11 to mousesports over 27, and Fnatic vs mousesports (Tuscan) 15-15 instead of 16-15. When the server's admin plugin announces "Live !", "End of 1st set" or "Current set canceled", the viewer now uses those to decide which rounds count. Checked round by round against the plugin's "Current score" messages on all three test demos (Nuke, Tuscan, Inferno): every score matches. Demos without such messages still use the restart-based guess, which now also drops a short warmup stretch at half time.
- Players who died showed as alive again in the Players tab a few seconds later (for example PASHA, 742 and ninja at 23:00 on Inferno). The demo stops sending a dead player's body after a moment, and that gap was read as alive.
- Inferno's lamp posts showed as brown wooden pillars. Each lamp has an invisible box around it for players to bump into; the viewer drew that box. Entities with a see-through render mode and no amount set are now invisible, as in the game.
- The Inferno vent showed as a slatted box. Map faces are now drawn one-sided like the game, so the vent's sides hidden inside the wall no longer show.

## 0.7.0 (2026-10-01)

### Fixed
- Doors are no longer treated as always closed. The demo records where every door is and how far it's turned, and the viewer now uses that: open doors (either way) no longer count as cover in the wallbang finder, and in 3D doors open and close as they did in the match. Applies to every door, including the Nuke rotating door, the Tuscan A site door and the Inferno blue door. On Fnatic vs ALTERNATE (Nuke) 7 false wallbangs through the open door are gone; on Fnatic vs mousesports (Tuscan) 3, including both round 14 kills at 1:05. Kills through the Nuke glass doors while they're shut still count.
- First-person weapons are held in the right hand, like CS 1.6's default. The stock model files are left-handed, and the game mirrors them.
- The start screen scrolls on smaller screens, so the demo list, messages and "Clear saved files" are always reachable.
- Opening a demo that was deleted or moved after choosing the folder no longer hangs on the progress bar. It says the file is gone, takes it off the list, and asks to choose the folder again.

### Added
- Coming back to the page checks the listed demos are still in the folder, and takes any that were deleted or moved off the list with a note.
- The load summary warns when files in the Half-Life folder changed on disk after the folder was chosen (for example when copying the folder over again), names a few, and offers "Choose Half-Life folder". Until then the viewer uses the copies this browser saved, where it has them.
- Dead players are greyed out in the Players tab with a "dead" tag and can't be picked (or jumped to with 1 to 0) until the next round. Clicking one says why.
- Clearer notes in the load summary: where the radar overview files belong, and how many of the missing sounds are weapon sounds.

## 0.6.0 (2026-10-01)

### Changed
- The load summary is now a card in the middle of the view instead of a note in the corner. It opens with "Checking your files…" as soon as the demo is read, then lists each check with a tick, a warning or a cross, and what it means for playback (for example "Those players show as simple figures").
- A headline on the card says whether the demo will play: "Ready to watch", "The demo will play, with a few gaps", "The demo will play, in 2D only", or "This demo can't be played".
- The card closes on its own: after 6 seconds when everything loaded, 15 seconds when there are gaps. A bar and "Closes in N s" count down. Moving the mouse over the card pauses it. The × button, Esc, clicking outside the card, or pressing play closes it straight away. A "can't play" card stays until closed.
- Custom models are listed on their own line in the card (they're used, just flagged).
- Files that aren't demos, and demos that are cut off, now explain why in plain words instead of showing a technical error.

## 0.5.0 (2026-09-30)

### Added
- Version number in the shortcuts panel and on the start screen, with links to this changelog and to report a bug.
- "Copy debug info" in the shortcuts panel: browser, screen, graphics card, demo name and length, what loaded, read errors and page errors, ready to paste into a bug report. It never includes file contents.
- A short summary after a demo opens: map and textures, overview, player models, weapon models and sounds found, custom models by name, and files that couldn't be read. Custom models are spotted by comparing each file's fingerprint with the stock CS 1.6 files.
- "Clear saved files" on the start screen deletes the maps, models, sounds and overviews this browser saved. It asks for a second click first.
- Bug report and idea templates on GitHub.

## 0.4.0 (2026-09-30)

### Changed
- Players are drawn with the model named in their player info, the same one the game uses. Before, some players showed the wrong model (for example all of Na`Vi in the same skin on Mirage).
- "Names through walls" is off by default.
- The "where players stand" heatmap only counts time when the round is being played: freeze time, the seconds after a round is won, and match pauses are left out, so spawns no longer show as hot spots.
- Heatmap options renamed to say what they show: "where players died", "where kills were made from", "where players stand".
- Cached maps are rebuilt once after this update (for the fence fix), so the first open of each map takes a little longer.

### Added
- Full screen button in the header, and F to toggle it.

### Fixed
- Fences and grates rendered with a purple tint.

### Discussed, not changed
- Heatmap and players shifting back and forth while holding a spot. The "where players stand" map samples every player twice a second and spreads each sample over a small area, so small movements in one spot already add up into a single hot spot. No extra handling needed for now; revisit if a real case shows otherwise.

## 0.3.0 (2026-09-30)

### Added
- First-person weapons in Player's eyes view: draw, shoot, reload, grenade throws and bomb plants, worked out from the demo. USP and M4A1 show with or without the silencer.

### Changed
- Volume slider follows loudness in decibels, the far left is mute, finer steps, and a limiter stops bursts from clipping.
- The page has a "noindex" tag, set in `build.py`, in place until Sujan asks for its removal.

### Fixed
- Practice rounds before a "live on 3" were counted as part of the match (Moscow 5 vs Na`Vi on Mirage showed 1:3 at the real round 1). It now reads 16-9 to Na`Vi, matching the result posted on [HLTV's match page](https://www.hltv.org/matches/1901911/natus-vincere-vs-moscow-five-eswc-2011) (ESWC 2011).

## 0.2.0 (2026-09-30)

### Added
- Real player and weapon models in 3D, read from your Half-Life folder. Legs run with the movement, the upper body aims where the player looks, shots and reloads animate, and bodies stay on the floor until the round ends. "Player models" toggle to switch back to simple figures.
- Sound from your game files: gunshots, footsteps, reloads, hits, grenades, bomb and radio lines, placed around the listener. Speaker button, volume slider, M to mute.
- The start screen reports how many player models and sounds it found in your folder. Models and sounds are cached in the browser like maps, so later visits can open a demo without picking the folder again.

## 0.1.0 (before 2026-09-30)
- 2D radar, textured 3D and split view; free, eyes and chase cameras; kill timeline with wallbangs, bomb plants and pauses; round, kill and player stats; wallbang finder with copyable timestamps; grenades and smokes; heatmaps; hold-Tab scoreboard with spectators and HLTV audience; kill markers and death cam; breakable vents and glass.
