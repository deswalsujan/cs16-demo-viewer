# CS 1.6 Demo Viewer

Watch Counter-Strike 1.6 demos in your browser, without opening the game. HLTV demos play in 2D or in 3D, and POV
demos in 3D through the player's own eyes, with the maps, player models and sounds of your own game, with easier
controls and more on screen than the game's own demo player: a kill timeline, round and player stats, the Tab
scoreboard, and a wallbang finder. Admins can check a suspected cheater with **See through walls**.

![Na`Vi vs FX, Dust2, SEC 2011 final, in 3D: round 21's last kill, Zeus on Loord near the A site, then Counter-Terrorists Win!](docs/media/main.gif)

**[Open the viewer](https://deswalsujan.github.io/cs16-demo-viewer/)** · **[Watch the video](https://deswalsujan.github.io/cs16-demo-viewer/docs/media/launch.mp4)** (MP4, 75 seconds:
opening a demo, the cameras, a wallbang through a container and **See through walls**)

## What you need

- The viewer is made for Windows, with Counter-Strike 1.6 installed from [Steam](https://store.steampowered.com/app/10/CounterStrike/).
  It uses the maps, textures, player models and sounds in your own Half-Life folder. It doesn't include, download or
  share any of the game's files, and it isn't meant for copies of the game obtained any other way.
- A Windows PC with an up-to-date Chrome or Edge. Other browsers may work but aren't supported.
- WebGL for the 3D view, which Chrome and Edge normally have. Without it, demos play in 2D.
- About 1 GB of free memory for a match demo, and about 2 GB for the largest ones.
- Phones won't work, because the viewer needs your Half-Life folder.
- A demo to watch. Old CS 1.6 match pages on [HLTV.org](https://www.hltv.org/) have demo downloads, for example
  [Frag eXecutors vs Natus Vincere, SEC 2011](https://www.hltv.org/matches/1890148/frag-executors-vs-natus-vincere-sec-2011),
  the match in the GIF above. Unzip the file if it comes zipped, and put the `.dem` in the `cstrike` folder inside
  your Half-Life folder.

Nothing is uploaded. The page reads your Half-Life folder inside the browser, and your demos and game files stay on
your computer.

## Start in 3 steps

1. Open the link above in Chrome or Edge.
2. Click **Choose folder** and pick your `Half-Life` folder, the one with `cstrike` in it. The start screen
   shows where Steam puts it. Your browser may say "upload": that's its word for letting the page read the folder,
   and nothing leaves your computer.
3. Pick a demo from the list, or type part of its name in the search box, for example "navi dust2".

## How it was built

I've played CS 1.6 for over 20 years. I wanted to watch old demos in the browser, with easier controls and more information than the game's own player gives. I also make wallbang videos and wanted a quicker way to find the clips.

I'm a marketer and new to code, so Claude wrote the code. I decided what to build and checked the results against the game.

The checking matters because Claude can be confidently wrong about CS. It once told me the USP can shoot through walls. It can't. So when the two disagree, the game wins. I've confirmed more than 200 kills myself as wallbangs or not, and new versions are tested against those answers before release.

It still has gaps. The ones I know about are in [LIMITS.md](LIMITS.md). If a call looks wrong to you, please open an issue.

## Your files and Valve's

The only thing this project stores from the game is a short fingerprint of each stock model file, used to tell stock models from custom ones.

This is an unofficial fan project. It is not affiliated with or endorsed by Valve. Counter-Strike, Half-Life and Steam are trademarks of Valve Corporation.

## More on using it

The 3 steps above open a demo. You choose the folder on each visit, and the page always has the latest version, so there's nothing to download.

Press `?` (or **Help ?** at the bottom right) for **Help**: the keys, what the colours and marks mean, and the version.

To watch with nothing around the view, click **Full screen** in the header (or press `F`): the view fills the screen, the browser's tabs and address bar go, and the viewer's own controls come back when you move the mouse to the top, right or bottom edge. `T` does the same inside the browser window, without going full screen.

The start screen shows which folder is selected and whether it's the right one. Choosing a folder without a `cstrike` folder inside, or the `cstrike` folder itself, says so and explains what to pick. The viewer sees the folder as it was when you chose it: to pick up demos, maps, models or sounds added or changed since, click **Choose again**. A demo deleted since is taken off the list when you click it or come back to the page. **Open .dem** works once the folder is chosen, for demos kept anywhere.

To start over as on a first visit, click **Delete saved files** at the bottom of the start screen: it deletes the maps, models, sounds and overviews this browser saved from your folder. Nothing else about the folder is kept between visits.

Custom maps work too, as long as the map's `.bsp` (and its `.wad` files if it uses any) are in `cstrike/maps` or `cstrike_downloads/maps`.

## Features

- **2D and 3D views**: the 2D radar on the in-game overview, or the map in 3D with its real textures and lighting
- **Cameras**: fly freely, look through a player's eyes, or follow from behind
- **Wallbang finder**: the kills where the bullet went through cover, listed with their times<br>![A wallbang from the side, SK vs eSTRO, Nuke, WCG 2008: RobbaN kills ari through a shipping container, the kill line going through it](docs/media/wallbang.gif)
- **See through walls**: players behind walls drawn through them in their team colour, for checking suspected wallhackers
- **Stats and timeline**: kills, wallbangs and bomb plants on the timeline, with a round list, a kill list and player stats
- **Demo search**: type part of a file name and the list keeps only the demos that match<br>![Opening a demo: the search box narrows the list to Na`Vi vs FX, Dust2, a click opens it, then 3D](docs/media/open-a-demo.gif)

The full list: [docs/FEATURES.md](docs/FEATURES.md)

## Reporting a bug

In the viewer, press `?` and click **Copy debug info**, then open an issue on GitHub and paste it in. It lists your browser, the demo name, what loaded and any errors. It never includes file contents.

## Contributing

How to build the page and what each file is: [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- Demo message layouts were adapted from [hlviewer.js](https://github.com/skyrim/hlviewer.js) by Stefan Stojković (MIT license).
- Fonts: none are downloaded. The page uses Tahoma and Verdana from your own computer (since 0.26.9; Liberation Sans, Arial or DejaVu Sans where they're missing, as on most Linux machines). Until 0.26.8 it loaded Zalando Sans and IBM Plex Mono from Google Fonts.
- 3D rendering uses [three.js](https://threejs.org/) r128 (MIT license), built into the page from `src/vendor/three.min.js` (the file cdnjs serves).
- This project's code is under the [MIT license](LICENSE).
- Counter-Strike and Half-Life are trademarks of Valve. This project is unofficial and not affiliated with Valve.
