# Launch video and README GIFs: storyboard

Proposed 21 Dec 2026, waiting for Sujan's approval. Nothing is rendered until he approves it.

The demo: Na`Vi vs FX, Dust2, SEC 2011 final (`navi-vs-fx-sec2011-final-1110091531-de_dust2.dem`, `tests/DEMOS.md`).

## Format

- 1920x1080, 30 frames a second, about 82 seconds, silent (no game sounds in the file).
- The page is drawn at 1440x810 with a pixel ratio of 2, so each frame is 2880x1620: the page looks as on a laptop,
  its text is big enough to read in a video, and a zoom up to 1.5x stays sharp in the 1920x1080 output.
- A cursor (an arrow, about 1.3 times the Mac's size) and a ripple on each click (a ring that grows and fades in
  0.4 s) are drawn in the test copy of the page only. Zooms are eased in and out (0.6 s each way) and added
  afterwards with ffmpeg, on where each click lands. Keys pressed (H, Tab, T) show as a small key badge at the
  bottom, added afterwards.
- Captions (optional, below each shot): one short line in a dark pill at the bottom, added afterwards.
- The folder the page gets: Sujan's Half-Life folder with 8 pro match demos added to its `cstrike` (the list below),
  so the demo list reads like a real collection and shows nothing from his own games.
  Demos: Na`Vi vs FX, Dust2 and Train, SEC 2011 final; SK vs Na`Vi, Train, DreamHack Winter 2011; Na`Vi vs Moscow 5,
  Inferno, DreamHack Winter 2011; fnatic vs Na`Vi, Dust2, GameGune 2012; FX vs SK, Inferno, IEM5; mTw vs Na`Vi,
  Train, ESWC 2010; FX vs Lions, Nuke, DreamHack Winter 2010.
- Playback is rendered frame by frame with a virtual clock in the test copy: each frame moves the demo, the
  kill marker and the page's own fades on by exactly 1/30 s, whatever the software 3D's speed.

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
- Clicks: **3D** at 0:12.5; the timeline at round 21's freeze end at 0:15; **Play** at 0:16.5; two mouse wheel steps
  over the map at 0:18 (the free camera flies in).
- Zoom: 1.5x on the header's right for the 3D click, out; 1.4x on the bottom bar for the timeline and Play, out
  to the whole page by 0:17.5; whole page while the players run out of both spawns.
- Caption: "Na`Vi vs FX, SEC 2011 final, de_dust2. In 3D, in the browser."

### 3. Player's eyes, then Behind player (0:23 to 0:37, 14 s)
- On screen: round 21 playing. **Player's eyes** follows the player nearest the middle of the view (framed so it is
  Zeus, the player of shot 4, where the free camera allows): his gun, the HUD, the kill feed. Then **Behind player**.
- Cursor: to **Eyes** (top left of the view), later to **Behind** beside it.
- Clicks: **Eyes** at 0:24; **Behind** at 0:31.
- Zoom: 1.6x on the camera buttons for each click, easing out to the whole page within a second of it.
- Caption: "Player's eyes" (0:24 to 0:30), "Behind player" (0:31 to 0:37).

### 4. A wallbang from the Wallbangs tab (0:37 to 0:52, 15 s)
- On screen: the **Wallbangs** tab, its filter set to **Wallbang**, the 8 wallbangs with their pink WALLBANG tags.
  The row clicked: R21 1:11, Zeus on 742, M4A1 headshot through 74 units, listed as a WALLBANG (the victim fully
  hidden). The click jumps to 3 s before the kill in **Player's eyes** on Zeus: he fires through the corner on his
  left; the pink WALLBANG · HS marker by the crosshair, "−33 HS" with the red skull on the wall.
- Cursor: to **Wallbangs** (side panel), to the filter, to **Wallbang** in its list, to the R21 row.
- Clicks: **Wallbangs** at 0:38; the filter at 0:39.5; **Wallbang** at 0:40.5; the R21 row at 0:42.
- Zoom: 1.5x on the side panel for the four clicks; at 0:44 it moves to 1.8x on the crosshair, holds through the
  kill, eases out at 0:50.
- The 1.5 s around the kill play at half speed (drawn at 60 frames a second, so it stays smooth), since the marker
  shows for 0.45 s.
- Caption: "Wallbangs, found for you".

### 5. The same wallbang with See through walls (0:52 to 1:03, 11 s)
- On screen: **See through walls** on: the Terrorists behind the corner on Zeus's left (742, PASHA and Loord) drawn
  through the wall in red with their names, Zeus aiming at them, the kill.
- Cursor: stays over the view for H, then to the R21 row again.
- Key and click: H at 0:52.5 (key badge "H"); the R21 row at 0:54 (back to 3 s before the kill).
- Zoom: 1.5x on the side panel for the row, then 1.3x on the corner and the players behind it through the kill, out.
- Caption: "See through walls (H)".

### 6a. The scoreboard (1:03 to 1:08, 5 s)
- On screen: the Tab scoreboard in the game's look, with the spectators and "7,565 watching on HLTV".
- Key: Tab held from 1:03.5 to 1:07 (key badge "Tab").
- Zoom: 1.2x on the scoreboard.
- Caption: "Hold Tab for the scoreboard".

### 6b. Wide 3D with the radar (1:08 to 1:18, 10 s)
- On screen: the overview of Dust2 with the radar in the corner; then Theatre mode: the view fills the window.
- Cursor: to **Reset view**, **View settings**, **Radar**, a click outside the menu, then off the view.
- Clicks and key: **Reset view** at 1:08.5; **View settings** at 1:10; **Radar** at 1:11; outside at 1:12; T at
  1:13 (key badge "T").
- Zoom: 1.5x on the bottom left for the clicks, out to the whole page by 1:13.5, held to the end.
- Caption: none.

### End card (1:18 to 1:22, 4 s)
- "CS 1.6 Demo Viewer", the link https://deswalsujan.github.io/cs16-demo-viewer/, and "Free and open source.
  Uses your own CS 1.6 files." Crossfade from 6b.

## README GIFs

Cut from the same frames, so no extra browser time. About 800 px wide, 12 to 15 frames a second, whatever keeps each
under 5 MB.

1. **The main GIF** (8 s, 0:22 to 0:30 and 0:31 to 0:33 joined): the 3D view only, no zooms: round 21 in the overview,
   then **Player's eyes**, then **Behind player**.
2. **Wallbang** (7 s, shot 5 from the row click to the kill): the 3D view only, no zooms: the players through
   the wall, Zeus's spray, the WALLBANG · HS marker.
3. **Opening a demo** (6 s, 0:05 to 0:11 and 0:12 to 0:13 joined): the whole page with its zooms: the search, the
   click, Dust2 in 3D.

## Time

Measured 21 Dec 2026 on the Mac, headless Chromium with SwiftShader, on this demo: the demo and Dust2 load in 1.5 s;
one frame drawn and saved takes 0.63 s at 1920x1080 and 0.68 s at 2880x1620.

- A 3 s trial first, to check the virtual clock: about 2 minutes.
- All frames, about 2,500: about 25 to 30 minutes in one browser (start screen frames are faster).
- Zooms, badges, captions, the MP4 (two passes, under 20 MB) and the GIFs with ffmpeg: about 5 minutes.
- About 35 minutes in all, in the background. The frames (about 3 GB as JPEG) go in a temporary folder and are
  deleted once the MP4 and GIFs are made.
