# Draft: the README's new top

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

![Na`Vi vs FX, Dust2, SEC 2011 final, in 3D: round 21 from above, then Player's eyes and Behind player on Zeus](docs/media/main.gif)

**[Watch the video](https://deswalsujan.github.io/cs16-demo-viewer/docs/media/launch.mp4)** (MP4, about 80 seconds:
opening a demo, the cameras, a wallbang through a container and **See through walls**)

## What you need

- Counter-Strike 1.6 from [Steam](https://store.steampowered.com/app/10/CounterStrike/), on Windows, Mac or Linux.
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
- **Features**, **Project layout**, **Reporting a bug**, **Building** and **Credits** stay as they are, in that order.
  The wallbang GIF (`docs/media/wallbang.gif`) goes under the **Wallbang finder** line of **Features**, and the
  opening-a-demo GIF (`docs/media/open-a-demo.gif`) under **More on using it**.
- An option for Sujan: **Project layout** and **Building** are for people changing the code, so they could move into
  a new `CONTRIBUTING.md`, with a link from the README.

Two things to check before this goes in:
- **Linux:** the brief names it, but the viewer has never been tried on Linux with game files (Sujan's targets are
  Mac and Windows, `AGENTS.md`), and the start screen gives Steam's folder for Windows and the Mac only.
- **The video's link** is the GitHub Pages address, so it plays in the browser once the MP4 is on main; until the
  merge it gives a 404. GitHub can also show a player in the README itself if the MP4 is dragged into the README
  while editing it on github.com, which stores it on GitHub's own servers (a `user-attachments` link).
