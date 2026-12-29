# Launch video and README GIFs: storyboard

Proposed 21 Dec 2026; approved by Sujan the same day with nine changes, then his fixes to the first trial and the
change of wallbang (`DECISIONS.md`), folded in below. Marked "waiting for Sujan" where he hasn't chosen yet. Rendered by `tests/media/render.py` and `tests/media/compose.py`.

The demos: Na`Vi vs FX, Dust2, SEC 2011 final (`navi-vs-fx-sec2011-final-1110091531-de_dust2.dem`) for shots 1 to
3 and 6, and Sweden vs Poland, Dust2, 8 Apr 2009 (`53.47.1132498-0904082227-de_dust2.dem`) for the wallbang of shots
4 and 5 (`tests/DEMOS.md`). Whether the whole video moves to Sweden vs Poland (option A) or switches demos for shots
4 and 5 (option B) is waiting for Sujan (below, **The wallbang**).

## Format

- 1920x1080, 30 frames a second, about 85 seconds, silent (no game sounds in the file).
- The page is drawn at 1440x810 with a pixel ratio of 2, so each frame is 2880x1620: the page looks as on a laptop,
  its text is big enough to read in a video, and a zoom up to 1.5x stays sharp in the 1920x1080 output. The 3D view
  alone is drawn at 4/3 of a page pixel, so a kill line, 1 pixel wide, is still 1 pixel in the video.
- A cursor (an arrow, about 1.3 times the Mac's size) and a ripple on each click (a ring that grows and fades in
  0.4 s) are drawn in the test copy of the page only. When a click moves the button (the spectator bars push the
  camera buttons down), the cursor and the ripple move with it, and the render checks every click for this (Sujan,
  21 Dec 2026). Zooms are eased in and out (0.6 s each way) and added
  afterwards with ffmpeg, on where each click lands. Keys pressed (H, Tab, T) show as a small key badge above the
  caption, added afterwards.
- Captions: one short line in a dark pill, centred on the 3D view just above its bottom band (clear of the game's
  bottom line, the view's buttons and the timeline), added afterwards; on the start screen, centred on the page.
- "Press ? for help and the keys" is hidden in every shot (in the test copy only).
- The folder the page gets: a clone of Sujan's Half-Life folder, made in a temporary folder, with every demo in it
  moved aside, out of the clone, and only the 8 pro match demos below put in its `cstrike`, so the demo list shows
  nothing from his own games; his real folder isn't changed. No path with the Mac's user name may be on screen: the
  render checks the page's text once a second and stops if one is.
  Demos: Na`Vi vs FX, Dust2 and Train, SEC 2011 final; SK vs Na`Vi, Train, DreamHack Winter 2011; Na`Vi vs Moscow 5,
  Inferno, DreamHack Winter 2011; Sweden vs Poland, Dust2, 8 Apr 2009 (in place of fnatic vs Na`Vi, Dust2,
  GameGune 2012, so there are still 8); FX vs SK, Inferno, IEM5; mTw vs Na`Vi, Train, ESWC 2010; FX vs Lions, Nuke,
  DreamHack Winter 2010.
- Playback is rendered frame by frame with a virtual clock in the test copy: each frame moves the demo, the
  kill marker and the page's own fades on by exactly 1/30 s, whatever the software 3D's speed.
- Segments: 1a to 3, then 4 and 5 together, then 6a and 6b, each rendered on its own and joined with 0.3 s
  crossfades, so 4 and 5 can be redone without redoing the rest.
- **Kill lines**: off until shot 5 and clicked on there (Sujan, 21 Dec 2026): with them on, in **Player's eyes** on
  Zeus at R21 1:11, the wallbang's own kill line runs across the right half of his view (IDEAS.md, **A wallbang's
  kill line across the shooter's own view**). In shot 5 only the wallbang's own line is drawn, in the test copy
  only (Sujan, 21 Dec 2026).

## Shots

Times are the video's. Zoom is the crop's scale on the 1920x1080 frame (1.0 is the whole page).

### 1a. Start screen (0:00 to 0:04, 4 s)
- On screen: the start screen as on a first visit: "Play CS 1.6 demos in your browser", step 1 with the Mac path.
- Cursor: comes in from the bottom right, moves to **Choose folder**.
- Click: **Choose folder** at 0:03.
- Zoom: whole page for 1 s, then 1.6x on step 1 (the button, the path box, "nothing leaves your computer").
- Then: the browser's own folder dialog isn't in a headless browser, so a 0.3 s crossfade to the folder picked.
- Caption: "Pick your Half-Life folder. Nothing is uploaded."

### 1b. Find the demo (0:04 to 0:11, 7 s)
- On screen: "Folder selected: Half-Life, 8 demos found" and the demo list.
- Cursor: to the search box, then to the one demo left.
- Click: the search box at 0:05, types "navi fx dust2" (about 8 letters a second; "navi dust2" would also keep fnatic vs Na`Vi), the list narrows to
  `navi-vs-fx-sec2011-final-1110091531-de_dust2.dem`; the demo's row at 0:09.5.
- Zoom: holds 1.5x and moves down to step 2 (search box and list); eases out to the whole page as the demo opens.
- Caption: "Search your demos".

### 2. Dust2 in 3D, players move (0:11 to 0:23, 12 s)
- On screen: the demo opens in 2D (the radar, round 1's freeze time), then the 3D overview of Dust2.
- Cursor: to **3D** in the header; to round 21 on the timeline; to **Play**; then over the 3D view.
- Clicks: **3D** at 0:12.5; the timeline at round 21's freeze end at 0:15; **Play** at 0:16.5; **Speed** and 4x,
  shown on screen, so the run-out passes quickly; a drag on the view that turns the free camera toward Zeus, then
  two mouse wheel steps (the camera flies in on him); **Speed** and 1x again, so **Player's eyes** starts with his
  rifle out as he moves toward the fight (Sujan, 21 Dec 2026).
- Zoom: 1.5x on the header's right for the 3D click, out; 1.4x on the bottom bar for the timeline and Play, out
  to the whole page by 0:17.5; whole page while the players run out of both spawns.
- Caption: "A 2011 pro match. In 3D, in your browser." (Sujan, 21 Dec 2026; "A 2009 pro match" under option A.)

### 3. Player's eyes, then Behind player (0:23 to 0:37, 14 s)
- On screen: round 21 playing. **Player's eyes** follows the living player nearest the middle of the free view,
  which shot 2's drag makes Zeus, the player of shot 4 (the render stops if it isn't him): his gun, the HUD, the
  kill feed. Then **Behind player**. In both, the game's spectator bars push the camera buttons down below them.
- Cursor: to **Eyes** (top left of the view), off into the view, later to **Behind**.
- Clicks: **Eyes** at 0:24; **Behind** at 0:31.
- Zoom: 1.6x on the camera buttons for each click, easing out to the whole page within a second of it.
- Caption: "Player's eyes" (0:24 to 0:30), "Behind player" (0:31 to 0:37).

### 4. A wallbang from the Wallbangs tab (0:37 to 0:54, 17 s)
- On screen: the **Wallbangs** tab, its filter set to **Wallbang** (the browser's own list isn't drawn in a
  headless browser's screenshots, so the test copy draws it), the wallbangs with their pink WALLBANG tags.
  The row clicked: Sweden vs Poland, R15 1:09, pasha on Tentpole, Galil headshot through 22 units of wall, a
  WALLBANG that Sujan confirmed in first person in his game on 23 Nov 2026 (`tests/expected/`). The click jumps to
  3 s before the kill in **Player's eyes** on pasha: he fires down through a low wall; the pink WALLBANG · HS marker
  and ticks by the crosshair, "−40 HS" and "−10 HS" with the red skull (probed 21 Dec 2026). The freeze is on the
  kill's first frame: about 0.15 s later his dying body rises above the wall.
- Cursor: to **Wallbangs** (side panel), to the filter, to **Wallbang** in its list, to the R21 row.
- Clicks: **Wallbangs** at 0:38; the filter at 0:39.5; **Wallbang** at 0:40.5; the R15 row at 0:42.
- Zoom: 1.5x on the side panel for the four clicks; at 0:44 it moves to 1.8x on the crosshair, holds through the
  kill, eases out at 0:52.
- The 1.5 s before the kill play at half speed (drawn at 60 frames a second, so it stays smooth), then the frame
  with the marker freezes for 1.5 s, zoomed (Sujan, 21 Dec 2026).
- Caption: "Wallbangs: kills through walls, found automatically" (Sujan, 21 Dec 2026).

### 5. The same wallbang from the side (0:54 to 1:07, 13 s)
- On screen: the kill replayed with the **Free** camera from a side angle, **Kill lines** and **See through walls**
  on and **Names** off, framed so pasha, the wall and Tentpole behind it are all in view and the pink kill line
  visibly goes through the wall (Sujan, 21 Dec 2026), the camera low enough for that. The angle is waiting for
  Sujan (recommended: beside pasha at wall height, about 170 units from the line's middle: pasha on the right, the
  low wall across the frame, Tentpole drawn through it in blue before the shot, the line from pasha's gun into the
  wall after it).
- Cursor: to the bottom strip; then to the R15 row; then to **Free**; then off the view.
- Clicks: **Names** (off), **Kill lines** (on) and **See through walls** (on) at 0:55 to 0:56.5; the R15 row at
  0:57.5 (back to 3 s before the kill, in pasha's eyes); **Free** at 0:58.5, then the camera glides from his eyes to
  the angle in 1.5 s (scripted, as a drag and the wheel would do by hand).
- Zoom: 1.5x on the bottom strip for its three clicks, out; 1.5x on the side panel for the row, out; 1.3x on the
  wall and the line through the kill, held 1.5 s after it, out.
- Captions: "See through walls" (0:55 to 0:58), "Replay it from any angle" (0:59 to 1:07).

### 6a. The scoreboard (1:07 to 1:12, 5 s)
- On screen: the Tab scoreboard in the game's look, with the spectators and "7,565 watching on HLTV".
- Key: Tab held from 1:07.5 to 1:11 (key badge "Tab").
- Zoom: 1.2x on the scoreboard.
- Caption: "Hold Tab for the scoreboard".

### 6b. Wide 3D with the radar (1:12 to 1:22, 10 s)
- On screen: the overview of Dust2 with the radar in the corner; then Theatre mode: the view fills the window.
- Cursor: to **Reset view**, **View settings**, **Radar**, a click outside the menu, then off the view.
- Clicks and key: **Reset view** at 1:12.5; **View settings** at 1:14; **Radar** at 1:15; outside at 1:16; T at
  1:17 (key badge "T").
- Zoom: 1.5x on the bottom left for the clicks, out to the whole page by 1:17.5, held to the end.
- Caption: none.

### End card (1:22 to 1:26, 4 s)
- "CS 1.6 Demo Viewer", the link, and "Free and open source. Uses your own CS 1.6 files." Crossfade from 6b.
  Every caption and the end card's text approved, with 2 and 4 as above (Sujan, 21 Dec 2026).

## The wallbang

Shots 4 and 5 use a wallbang Sujan has already confirmed in his game: first choice Sweden vs Poland, Dust2,
8 Apr 2009, R15 1:09, pasha on Tentpole, Galil; fallback mousesports vs AGAiN, Inferno, ESWC 2011 final, R24 0:29,
Loord on karrigan, M4A1 (Sujan, 21 Dec 2026; both strict, in `tests/expected/`). R21 1:11, Zeus on 742, and the
review zip of 21 Dec 2026 are dropped. Option A (the whole video on Sweden vs Poland) or option B (Na`Vi vs FX for
1 to 3 and 6, Sweden vs Poland for 4 and 5) is waiting for Sujan.

Later the same day Sujan dropped pasha on Tentpole too: at about 170 units through a low wall it isn't a compelling
wallbang. Shots 4 and 5 use a showcase kill instead, picked from his confirmed full wallbangs by three rules: a long
shot through a solid, full-height wall or doors; an assault rifle; a headshot or a kill from 100 HP, ideally on armor
and helmet (`DECISIONS.md`). His pick: RobbaN on ari, SK vs eSTRO, Nuke, WCG 2008 semi-final, R7 1:26 (M4A1, 698
units, through 70 units of a shipping container, a headshot kill from 100 HP); allen on bail, R23 1:10 of the same
match, the fallback. Shots 1 to 3 and 6 stay on Na`Vi vs FX; shots 4 and 5 are a clean cut to SK vs eSTRO, with the
caption "Another match: SK vs eSTRO, WCG 2008" at the cut, and SK vs eSTRO takes fnatic vs Na`Vi's place in the
folder. Shot 5 is framed from the ranking's still (RobbaN behind the vent box on the left, the line across the room
into the container) and freezes on the first frame with ari's outline and the line both drawn (Sujan, 21 Dec 2026).
The shots 4 and 5 text above still names pasha; the render follows this paragraph.

## README GIFs

Cut from the same frames, so no extra browser time. About 800 px wide, 12 to 15 frames a second, whatever keeps each
under 5 MB.

1. **The main GIF** (8 s, 0:22 to 0:30 and 0:31 to 0:33 joined): the 3D view only, no zooms: round 21 in the overview,
   then **Player's eyes**, then **Behind player**.
2. **Wallbang** (7 s, shot 5 from the **Free** click to the kill): the 3D view only, no zooms: Zeus, the line through
   the wall, 742 behind it.
3. **Opening a demo** (6 s, 0:05 to 0:11 and 0:12 to 0:13 joined): the whole page with its zooms: the search, the
   click, Dust2 in 3D.

## Time

Measured 21 Dec 2026 on the Mac, headless Chromium with SwiftShader, on this demo: the demo and Dust2 load in 1.5 s;
one frame drawn and saved takes 0.63 s at 1920x1080 and 0.68 s at 2880x1620 with the 3D view at 2x, and 0.41 s at
2880x1620 with the 3D view at 4/3 (the 3 s trial: 87 frames in 36 s, set-up included).

- The 3 s trial: about 1 minute, done 21 Dec 2026.
- All frames, about 2,600: about 18 minutes in one browser.
- Zooms, badges, captions, the MP4 (two passes, under 20 MB) and the GIFs with ffmpeg: about 5 minutes.
- About 25 minutes in all, in the background. The frames (about 2 GB as JPEG) go in a temporary folder and are
  deleted once the MP4 and GIFs are made.
