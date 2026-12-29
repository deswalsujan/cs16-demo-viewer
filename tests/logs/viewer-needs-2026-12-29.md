# What the viewer needs, 29 Dec 2026

For the README's requirements before the Show HN post (Sujan, 29 Dec 2026: check it, don't guess; IDEAS.md, **Requirements section in the README**). Measured on 0.28.14 (`index.html` of main) in Playwright's Chromium 148 on the Mac (Apple M5, 32 GB), with test pages outside the repo.

## Memory
The whole browser (all its processes, the footprint Activity Monitor shows), 3D at 1920x1000 on the Mac's own graphics, sampled about once a second while the demo opened and for 12 s of playback from the middle. One run each, the four at the same time. The empty start screen: 310 to 327 MB.

| Demo | File | Highest | While playing |
|---|---|---|---|
| Na`Vi vs FX, Dust2, SEC 2011 final | 20 MB | 745 MB | 726 MB |
| SK vs Na`Vi, Train, DreamHack Winter 2011 | 38 MB | 822 MB | 766 MB |
| SuS vs g'RpZ, Mirage, GP Tourney final | 66 MB | 976 MB | 917 MB |
| Match 4, public server, de_nuke32, 24 Aug 2021 (the largest of the 97 test demos) | 193 MB | 1,831 MB, while opening | 1,174 MB |

The 97 test demos: median 24 MB, mean 37 MB. Not measured: a computer with 8 GB, Windows, a long session, several demos opened one after another.

## WebGL
- Off (`--disable-3d-apis`), Na`Vi vs FX, Dust2: the demo opens in 2D, with the map, the rounds and playback working; 3D doesn't start ("Error creating WebGL context"). The load card still says "(2D and 3D)" (IDEAS.md, **Without WebGL the load card still offers 3D**).
- No graphics card (`--disable-gpu`): Chromium 148 falls back to its software WebGL and the demo opens. Its speed wasn't measured.

## Browser
- Every browser check launches Chromium, the engine of Chrome and Edge; none launches Firefox or Safari's engine.
- By eye: Chrome on the Mac and on Windows, Safari on the Mac for 0.26.11's folder row (Sujan, 3 and 28 Nov 2026). Firefox: not checked (`STATE.md`, Parked).
- Version: the newest browser feature found in `src/` is CSS subgrid (Chrome and Edge 117, September 2023; `LIMITS.md`). Read from the code; no older version was run.

## Phones
Not a target: the viewer needs a Half-Life folder, which no phone has (Sujan, 3 Nov 2026, `DECISIONS.md`). The start screen has a phone layout for visitors, with the demo video (0.28.14).
