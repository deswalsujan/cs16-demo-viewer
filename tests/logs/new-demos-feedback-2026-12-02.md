# Sujan's feedback on five new demos: report, nothing built (2 Dec 2026)

Sujan's brief of 2 Dec 2026, on the demos in `~/Downloads/new-demos`: report first, nothing built until his go; warn before anything long. Read on 0.28.10.

## The five demos

| File | Event | How the event is known |
|---|---|---|
| `tylooraw-vs-wnv-gcshanghai-1007300455-de_nuke.dem` | TyLoo.RAW vs wNv, Nuke, Global Challenge Shanghai 2010 (IEM) | the file name's "gcshanghai"; the admin's own text, "<Intel Extreme Masters Shanghai No 1>"; 30 Jul 2010 by the file name |
| `tyloo_tylooraw-1007302058-de_nuke.dem` | TyLoo vs TyLoo.RAW, Nuke, Global Challenge Shanghai 2010 (IEM) | the admin's text, "<Intel Extreme Masters Shanghai No 2>"; 30 Jul 2010 by the file name |
| `Finals-MAP-1-gptv-2611220926-de_inferno.dem`, `Finals-MAP2-gptv-2611221025-de_mirage_32.dem`, `Finals-Map3-gptv-2611221141-css_cache.dem` | GP Tourney 2026 Phase #2 final, Team Suspicious People vs Team Grimm ReaperZ, maps 1 to 3 (22 Nov 2026) | the server's adverts and the GP plugin's join lines; the file names (item 3) |

None of them is a hold-out demo (sizes against `tests/holdout-manifest.md`). They stay in `~/Downloads/new-demos` until Sujan says whether they become test demos.

## 1. Team names

### Why TyLoo.RAW reads "misscyx" and "Team 2"

TyLoo.RAW's players wrote the tag at the start, inside a bracket that closes after their own name: "[TYLOORAW.PROMISE]misscyx" in the first demo, "[TYLOORAW.VIRGO]" in the second. The rule (`tagName` and `cleanTag`, `src/ui/match.js`) reads the start the names share first, "[TYLOORAW.". `cleanTag` cuts a tag at an opening bracket with no closing one after it (the rule of 20 Nov 2026 that turned "SLOVENIA [o" into SLOVENIA), and here the bracket is the tag's first letter, so nothing is left and the start counts as no tag. Then the end the names share is tried: "]misscyx" reads "misscyx" in the first demo ("misscyx" is a note every TyLoo.RAW player added; wNv's players wrote "[rip.cyx]"). In the second demo no end is shared, the file name "tyloo_tylooraw" has no "vs", and the admin names no teams, so the header says Team 2.

The Kills list's "VIRGO]": the short names (`shortNames`, `src/ui/names.js`) cut the shared start "[TYLOORAW." and leave the closing bracket. It's the bug already open in `STATE.md`, "[fnaticMSI.cArn]" reading "cArn]" (fnatic vs Moscow Five, Nuke, DreamHack Summer 2011): the same form of name.

### Where team tags sit, measured

Every header on 0.28.10: 103 headers (the 92 test demos, the 5 new demos, the 6 joined maps of `tests/expected/`), 206 teams. Each team's players and the header's other sources (the file name's teams, the admin's text) read with a scratch page script through `harness.py` (149 s), then a copy of the naming rule in Node, which gives all 206 headers as the viewer shows them (165 from a tag, 12 from the file name, 29 Team 1 or Team 2). "Shared" is the viewer's own threshold: 3 players and 60% of the team.

| Where the tag sits | Teams | Examples |
|---|---|---|
| At the start, then a space (one or two) | 76 | Na`Vi, fnaticMSI, LIONS, POLSKA, wNv, tyloo; two spaces: AGAiN, Frag eXecutors, Lunatic-hai |
| At the start, then " \| " or " \|\| " | 31 | mousesports, mTw.Mindfactory, ALTERNATE aTTaX, Guardians^, BAJRANG |
| At the start, then "." | 19 | SK., EG., coL., ROCCAT., fnatic., Ravens. |
| At the start, then " : " | 10 | WemadeFOX, KOREA.eSTRO, eSTRO |
| At the start, then "\|" with no space | 7 | SK\|, SWEDEN\|, FAiRFRAG\|, MYM\| |
| At the start, then " > " | 5 | Virtus.pro, roccat |
| At the start, then "-", " - " or wrapped in "-" or "\|\|" | 6 | emL-, TEAM BELGIUM -, -Eq-, \|\|g'RpZ\|\| ~ |
| At the start, in its own brackets | 4 | [Ukraine] -, [SuS?] |
| At the start, a short bracketed mark after it | 1 | SLOVENIA [o] |
| At the start, inside a bracket that closes after the player's name | 3 | [TYLOORAW.VIRGO] (both TyLoo demos), [fnaticMSI.Xizt] (fnatic vs Moscow Five, Nuke, DreamHack Summer 2011) |
| At the end only | 6 | "@mymTw.com" (FX vs mTw, Inferno and Nuke, Xperia Play 2011: 4 files and the 2 joined maps) |
| No shared tag | 38 | IEM4's `auto-` files, iFNG, Na`Vi vs FX's FX at SEC 2011, the public-server POV demos, two WCG 2008 files with SKWEDEN and SWEDEN mixed |

12 of the 162 teams with a tag at the start also share an end, and it's never the team: a sponsor or a note (" /A/", "ZOWiE", "_intel", "Qpad.se", "[TTFU]", "[bh]", ", YOUR MAKER", "* Steelseries", "[rip.cyx]", "misscyx"). The end is a team's tag for one team only, mTw's "@mymTw.com", which reads mTw through the known teams.

### The rule proposed

1. The start first, as now. An opening bracket at the very start of the shared start that doesn't close inside it ("[TYLOORAW.", "[fnaticMSI.") is the bracket around tag and name: it goes, and the tag inside is read, so "[TYLOORAW.VIRGO]" gives TYLOORAW and "[fnaticMSI.Xizt]" gives fnaticMSI, which reads fnatic. An unpaired bracket anywhere else still cuts the tag as now ("SLOVENIA [o" reads SLOVENIA).
2. The shared end counts only when it reads as a known team ("@mymTw.com" reads mTw). Every other shared end in the demos is a sponsor or a note, so a team with no tag at the start falls to the file name, the admin's text, then Team 1 or Team 2, never to a sponsor.
3. The short names: a closing bracket left at the end of a short name whose full name had it paired goes ("VIRGO]" reads VIRGO, "cArn]" reads cArn). Names whose own bracket is unpaired keep it ("bAiL:))", "JiGetus =)DD"), as now.

Headers that change, of 103: two, both new demos. Every test demo and joined map stays the same, with (2) or without it (it changes nothing in the test demos today; it's there so a note like "misscyx" can't win again).

| Demo (event) | Today | With the rule |
|---|---|---|
| TyLoo vs TyLoo.RAW, Nuke, Global Challenge Shanghai 2010 | tyloo / Team 2 | tyloo / TYLOORAW |
| TyLoo.RAW vs wNv, Nuke, Global Challenge Shanghai 2010 | wNv / misscyx | wNv / TYLOORAW |

Short names that change: 10, in two demos: Xizt], Gux^pingu], manne], dsn], cArn] (fnatic vs Moscow Five, Nuke, DreamHack Summer 2011) and VIRGO], RI7A], XIAOE], SAVAGE], PROMISE] (TyLoo vs TyLoo.RAW) lose the bracket.

Open for Sujan: tags not in the known teams read as the players wrote them (rule of 20 Nov 2026), so these read "tyloo" and "TYLOORAW". Entries in the known teams (tyloo, tylooraw) would read TyLoo and TyLoo.RAW; both entries are needed, since a known team's name of 4 letters or more at a tag's start wins ("fnaticMSI" reads fnatic), so tyloo alone would make TYLOORAW read TyLoo. The spelling would be checked first and its source named, as for MEET and eSahara.

Also open: the GP Tourney finals (item 3) read SuS and g'RpZ, the tags, as the rule says; the GP plugin's join lines ("connected from Team Grimm ReaperZ") name the teams in full, a source the viewer doesn't read today.

## 2. Doors and lifts in 3D

No, they aren't smoothed. Players are placed between the snapshot before and the one after the moment drawn; doors, lifts, fans and trains jump from one snapshot's pose to the next. `posesAt` (`src/ui/lookups.js`) returns the last pose the demo recorded at or before the moment, and `update3Now` (`src/view3d.part.js`) places every mover there each frame. The reader records a mover's pose whenever it changes at a snapshot (`takeSample`, `src/demo.js`).

So a door moves only as often as the demo has snapshots. On TyLoo.RAW vs wNv, that's 8.6 a second (a snapshot every 0.109 s): the doors step 5.4 units at a time and a fan turns 10.6° at a time. Players look smooth only because they're blended.

Every map is affected, wherever something moves, and HLTV and POV demos alike. One demo per map of the test demos:

| Map (demo) | Snapshots a second | Movers that moved |
|---|---|---|
| de_nuke (BIH vs SLOVENIA, Nuke, 18 Jan 2009) | 9.6 | 18 |
| de_nuke (TyLoo.RAW vs wNv) | 8.6 | 13 |
| de_inferno (Lunatic-Hai vs wNv, Inferno, 2006) | 19.4 | 1 |
| de_tuscan (Team Belgium vs France, Tuscan, ClanBase NationsCup XII) | 18.0 | 1 |
| css_cache (Match 3 POV, public server, 2022) | 23.8 | 1 |
| de_nuke32 (Match 5 POV, public server, 2021) | 24.4 | 17 |
| de_dust2, de_train, de_mirage, de_forge, de_barcelona, de_mirage_32, de_korfez | 9 to 24 | none (Train's trains stay put in these demos) |

It shows most on 2009 to 2011 HLTV demos at about 10 snapshots a second. The game draws them smoothly: Xash3D's `CL_InterpolateModel` (`engine/client/cl_frame.c`) blends brush models between their last two updates, on by default (`cl_bmodelinterp 1`), with the delay `cl_interp` sets. Valve's own engine is closed, so this is the reimplementation's reading, not Valve's code.

The fix: `posesAt` blends each mover between the snapshot before the moment and the one after, as players are: the position in a straight line, the angles the short way round. No blend across a jump too big to be movement (a door put back at a round restart: more than 64 units or 45° in one snapshot) or across a skip in the recording. The 3D view already draws movers at the players' moment (0.1 s behind the rest), so they stay together. The wallbang finder and the wallbang picture check (`wallbangs.js`, `checkSeen`) keep the pose as recorded, so no wallbang label changes. Cost: two binary searches per mover per frame (18 movers on Nuke).

## 3. The Finals demos' rounds

### The event
GP Tourney 2026 Phase #2 (cstourney.online), the final, Team Suspicious People (tag `[SuS?]`) vs Team Grimm ReaperZ (tag `||g'RpZ|| ~`), 22 Nov 2026, three maps. Known from the demos' own text: the server's adverts ("Welcome to ~G|P~| TOURNEY 2026 PHASE #2", "Visit: https://cstourney.online/"), the GP plugin's join lines ("connected from Team Grimm ReaperZ", "connected from Team Team Suspicious People"), and the file names ("Finals", MAP-1/MAP2/Map3, recorded 2611220926, 2611221025 and 2611221141: 22 Nov 2026 at 09:26, 10:25 and 11:41). The same organiser and plugin as the GP Tourney POV test demo (`forgotten-de_mirage-2026.dem`, Team Guardians vs Lanka Dahan): "[GP WAR]" lines, "Tourney War Config Has Been Loaded Successfully!!". These are HLTV demos ("GP TV" is the relay), 10 to 14 players a side (14 T and 14 CT at 43:50 of map 1). The results were not looked up on cstourney.online.

### What the viewer reads, and what the files hold
| Demo | Viewer today | What the file holds (round by round, below) |
|---|---|---|
| Map 1, Inferno | 8 live rounds, SuS 6 : 2 g'RpZ | 21 rounds played to a result: SuS 15 : 6 (first half 12-3 to SuS on CT, second half 3-3). The file ends at 44:30 in round 22, 4 s after its last kill, with 6 T (SuS) and 3 CT alive and no result: the match's last round isn't in it. |
| Map 2, Mirage (de_mirage_32) | 8 live rounds, g'RpZ 5 : 3 SuS | 15:15 after 30 rounds (g'RpZ 12-3 on CT, SuS 12-3 on CT), then overtime: g'RpZ win OT1's first half 3-0, 18 : 15; the file ends at 53:33 in OT1's second half, round 1, during a time-out ("30 sec wait"), so the winner isn't in it. |
| Map 3, Cache (css_cache) | 9 live rounds, SuS 6 : 3 g'RpZ | SuS 16 : 12 in 28 rounds (first half 9-6 to SuS on T, second half 7-6 to SuS on CT); an admin's "GG" follows. |

So only map 3 is a whole match in its file; maps 1 and 2 stop before the end (the viewer can't count what isn't recorded).

### Why so few rounds count
Three things, all in the restart guess of `derive()` (`src/ui/match.js`), which decides here because the viewer reads no announcement from this plugin (`liveWindows` in `src/ui/wallbangs.js` finds none: "<~G|P~| Tourney Match ＃LIVE!!!> Tourney War Config Has Been Loaded Successfully!!" is longer than 60 letters with one "live", and the plugin's "First Half Started" and "Second half has been Started !" come as chat from the GP TV slot, which `D.notes` doesn't hold; the admins' "bronze : live." is a TextMsg "%s" whose words the reader drops).

1. **Every time-out ends with a restart.** The GP plugin's time-out ("[GP WAR] Next Round Time-Out Session. Given By TEAM ...!!! Time-Out (1/2 used).") freezes the next round for about 2 minutes, then restarts it with sv_restart 1, which puts the game's score back to 0:0. All 8 such restarts come 2:02 to 2:03 after the round's marker, with no kill before them in that round: map 1 at 14:42, 33:31, 43:05; map 2 at 6:55, 20:27, 38:52; map 3 at 19:08, 45:56. The guess starts a new stretch at every restart, so each half is cut into pieces of 4 to 9 rounds.
2. **After the plugin's war config is loaded, the server sends no round marker with a restart.** Restarts in the warmup and before the knife round each get the HLTV round marker 1 s later (map 2 at 1:12, 1:15, 1:18, 1:43; map 3 at 4:43, 4:46, 4:49, 5:12); every restart after it gets none, only the RoundTime message 1 s later. So the round a restart starts is read as part of the round whose marker came before it: each half's first round (played after the lo3/lo4) sits in the stretch before the restarts, and every stretch after a restart starts with a round whose game score is already 1:0 or 0:1, never 0:0. The guess counts only stretches that start at 0:0 with 4 or more real rounds; finding none, it falls back to "demo started mid-match: use the longest stretch", one stretch of 8 or 9 rounds. That is what the viewer shows.
3. **One round is lost outright** (map 2, 47:52 to 49:10): the second half's last round ended at 47:52, the restart for overtime came at 47:53 inside the same marker's round, and OT1's first round (CT win at 49:10, 20 kills) has no marker; the reader keeps only the first result of a row (`curRound.winner == null` in `src/demo.js`), so OT1's first round isn't a round at all.

None of DECISIONS.md's rules is the cause: the replay rule of 7 Nov 2026 (a restart on the same sides before a half ends replays the half) applies only inside announced windows, and the POV first-stretch rule of 10 Nov 2026 only to POV demos.

### Proposed fix (three parts)
A. `derive()` (`src/ui/match.js`), the stretches: a restart that comes inside a round before its first kill, with no round marker after it, belongs before that round: the round goes into the stretch after the restart, and counts as starting from 0:0 (the restart reset the score). The same for the leading round (kills before the first marker) when all its kills follow a restart (map 1's pistol round, after the restart at 0:09).
B. `derive()`, a time-out's restart: a lone restart (none other within 15 s) 90 s or more into a round, before its first kill, ends a time-out and starts no stretch, so the half carries on; in announced windows it isn't a replay either. Stricter variant: also require the plugin's "Time-Out (n/2 used)" line in the chat before it (GP's own wording; the timing alone already matches only these 8).
C. `parseDemo` (`src/demo.js`), HLTV demos: a restart inside a round that already has its result, with no round marker after it, starts a round at the RoundTime that follows it (as POV demos have done at every restart since 0.26.28), so the round played after it keeps its own result.

Worked through by hand on the round tables below, the restart guess then reads: map 1, 21 live rounds, SuS 15 : 6; map 2, 33 live rounds (15, 15 and the 3-round overtime stretch, which the existing overtime rule takes), g'RpZ 18 : 15; map 3, 28 live rounds, SuS 16 : 12. The warmup before map 3's knife round stays out (its stretch has 3 real rounds, one short of the 4 that would count it: close, worth watching in the build).

### What else would change
Measured with the reader on every HLTV test demo (83 of the 92 in `~/code/cs16-data/test-demos`; the 9 POV demos take another path), about a minute each scan, 6 at a time:
- A's condition (a restart with no marker inside a round, no kill before it, 3 or more after it and a result): 0 test demos; only the three Finals (7, 12 and 11 restarts).
- A for the leading round (3 or more leading kills, all after a restart): 0 test demos; only map 1. (31 test demos have a leading round.)
- B's condition (lone restart, 90 s or more into a round, no kill before it): 0 test demos; the three Finals' 8 time-out restarts and nothing else. Chat with "timeout" exists in 4 HLTV test demos (EM3 mTw vs MYM, EMII roccat vs fnatic, two iFNG), none with a restart of this kind; the POV GP Tourney test demo has GP's time-out lines but POV rounds don't use these stretches.
- C's condition (a restart with no marker after a round's result, then 3 or more kills and a result): 0 test demos; only map 2 at 48:20.
For comparison, 41 of the 83 HLTV test demos have some restart with no marker after it, which is why the conditions are narrow: a reader change at every such restart would add rows to 41 demos' Rounds tabs.
So no test demo's live rounds or score should change and `tests/expected/` is safe by these counts; the build would confirm it with the viewer itself: `ground_truth_check.py` (about 1.3 minutes), `people_check.py` (about 2 minutes) and `compare_all.sh` before and after on every demo (about 6 minutes, from 0.27.6's run of 362 s), so about 10 minutes for Sujan's go.

### Uncertain
- Why the server stops sending the round marker with restarts once the war config is loaded isn't known; ReGameDLL's RestartRound wasn't read (no local copy). The rule above goes by what the demos hold, not by the cause.
- Map 1's last round and map 2's overtime end aren't in the files, so the maps' final results can't be read from them; map 1 needed one more round for SuS (16), map 2 was 18 : 15 to g'RpZ in OT1.
- The team names the viewer shows (SuS, g'RpZ) are the tags; the full names are only in the plugin's join lines. That's item 1's ground, not changed here.
- Map 3's file starts with the game's score at 2:0 and "n3" holds 28 kills in 7 s (warmup rows merged across a restart at 2:51); it's warmup either way.

### Round by round
Columns: the viewer's row (one per round marker, n0 a leading round it adds), its marker to the next marker (demo time), the stretch the guess puts it in, the winning side and the kills in the row, the game's score at the marker, what the viewer counts today, and what the row was. 1H, 2H: first and second half; OT1: the first overtime. The game's score resets to 0:0 at every restart (the TeamScore messages at the restart), so it starts over within halves.

#### Finals-MAP-1-gptv-2611220926-de_inferno.dem (GP Tourney 2026 Phase #2 final, map 1, Inferno, 22 Nov 2026, Team Suspicious People vs Team Grimm ReaperZ)

Viewer today: 8 live rounds, SuS 6 : 2 g'RpZ. Restarts: 0:09 14:42 28:06 28:18 28:22 28:26 28:30 33:31 43:05. Announced windows: none.

| Row | Marker to next | Stretch | Winner side, kills | Game score at marker (T:CT) | Viewer today | What it was |
|---|---|---|---|---|---|---|
| 0 | 0:00 to 1:28 | 0 | CT, 25 | 0:0 | not counted (partial) | 1H r1 (pistol, played 0:10 to 1:23 after the restart at 0:09; no round marker) |
| 1 | 1:28 to 3:08 | 1 | T, 20 | 0:1 | not counted | 1H r2 |
| 2 | 3:08 to 4:41 | 1 | CT, 21 | 1:1 | not counted | 1H r3 |
| 3 | 4:41 to 6:46 | 1 | CT, 25 | 1:2 | not counted | 1H r4 |
| 4 | 6:46 to 8:50 | 1 | CT, 26 | 1:3 | not counted | 1H r5 |
| 5 | 8:50 to 10:47 | 1 | CT, 22 | 1:4 | not counted | 1H r6 |
| 6 | 10:47 to 12:39 | 1 | CT, 23 | 1:5 | not counted | 1H r7 |
| 7 | 12:39 to 16:55 | 1 | CT, 26 | 1:6 | not counted | 1H r8 (time-out freeze, restart 14:42 at its end, played 14:43 to 16:50) |
| 8 | 16:55 to 18:42 | 2 | T, 27 | 0:1 | live #1, to g'RpZ | 1H r9 |
| 9 | 18:42 to 20:21 | 2 | CT, 24 | 1:1 | live #2, to SuS | 1H r10 |
| 10 | 20:21 to 21:52 | 2 | CT, 21 | 1:2 | live #3, to SuS | 1H r11 |
| 11 | 21:52 to 22:31 | 2 | CT, 21 | 1:3 | live #4, to SuS | 1H r12 |
| 12 | 22:31 to 24:32 | 2 | T, 27 | 1:4 | live #5, to g'RpZ | 1H r13 |
| 13 | 24:32 to 26:18 | 2 | CT, 21 | 2:4 | live #6, to SuS | 1H r14 |
| 14 | 26:18 to 28:03 | 2 | CT, 21 | 2:5 | live #7, to SuS | 1H r15 |
| 15 | 28:03 to 29:19 | 2 | CT, 21 | 2:6 | live #8, to SuS | 2H r1 (marker 28:03 before the swap and the restarts 28:06, 28:18 to 28:30; played 28:31 to 29:14) |
| 16 | 29:19 to 31:28 | 3 | CT, 23 | 0:1 | not counted | 2H r2 |
| 17 | 31:28 to 35:33 | 3 | T, 27 | 0:2 | not counted | 2H r3 (time-out, restart 33:31, played to 35:28) |
| 18 | 35:33 to 37:20 | 4 | T, 24 | 1:0 | not counted | 2H r4 |
| 19 | 37:20 to 39:13 | 4 | CT, 24 | 2:0 | not counted | 2H r5 |
| 20 | 39:13 to 41:03 | 4 | T, 23 | 2:1 | not counted | 2H r6 |
| 21 | 41:03 to 44:30 | 4 | none, 19 | 3:1 | not counted | 2H r7 (time-out, restart 43:05; the file ends at 44:30 with 6 T and 3 CT alive: no result) |

#### Finals-MAP2-gptv-2611221025-de_mirage_32.dem (the same final, map 2, Mirage)

Viewer today: 8 live rounds, g'RpZ 5 : 3 SuS. Restarts: 1:12 1:15 1:18 1:43 1:56 2:05 2:08 2:11 6:55 20:27 27:49 28:01 28:05 28:09 28:13 38:52 47:53 48:08 48:12 48:16 48:20 52:11 52:23 52:27 52:31 52:35. Announced windows: none.

| Row | Marker to next | Stretch | Winner side, kills | Game score at marker (T:CT) | Viewer today | What it was |
|---|---|---|---|---|---|---|
| 1 | 0:21 to 1:13 | 0 | none, 0 | 0:0 | not counted | warmup |
| 2 | 1:13 to 1:16 | 1 | none, 0 | 0:0 | not counted | restart before the knife round |
| 3 | 1:16 to 1:19 | 2 | none, 0 | 0:0 | not counted | restart before the knife round |
| 4 | 1:19 to 1:35 | 3 | none, 1 | 0:0 | not counted | knife round (restart 1:18) |
| 5 | 1:35 to 1:44 | 3 | T, 1 | 0:0 | not counted | knife round (sLuggeR's g'RpZ win it) |
| 6 | 1:44 to 3:21 | 4 | CT, 24 | 0:0 | not counted | 1H r1 (marker 1:44 before the restarts 1:56 to 2:11; played 2:12 to 3:16) |
| 7 | 3:21 to 4:52 | 5 | CT, 22 | 0:1 | not counted | 1H r2 |
| 8 | 4:52 to 8:36 | 5 | CT, 24 | 0:2 | not counted | 1H r3 (time-out, restart 6:55) |
| 9 | 8:36 to 10:08 | 6 | CT, 26 | 0:1 | live #1, to g'RpZ | 1H r4 |
| 10 | 10:08 to 11:20 | 6 | CT, 26 | 0:2 | live #2, to g'RpZ | 1H r5 |
| 11 | 11:20 to 12:34 | 6 | T, 25 | 0:3 | live #3, to SuS | 1H r6 |
| 12 | 12:34 to 13:43 | 6 | CT, 25 | 1:3 | live #4, to g'RpZ | 1H r7 |
| 13 | 13:43 to 14:49 | 6 | CT, 20 | 1:4 | live #5, to g'RpZ | 1H r8 |
| 14 | 14:49 to 16:30 | 6 | CT, 22 | 1:5 | live #6, to g'RpZ | 1H r9 |
| 15 | 16:30 to 18:24 | 6 | T, 26 | 1:6 | live #7, to SuS | 1H r10 |
| 16 | 18:24 to 22:06 | 6 | T, 27 | 2:6 | live #8, to SuS | 1H r11 (time-out, restart 20:27) |
| 17 | 22:06 to 23:50 | 7 | CT, 27 | 1:0 | not counted | 1H r12 |
| 18 | 23:50 to 24:57 | 7 | CT, 24 | 1:1 | not counted | 1H r13 |
| 19 | 24:57 to 26:47 | 7 | CT, 24 | 1:2 | not counted | 1H r14 |
| 20 | 26:47 to 27:47 | 7 | CT, 20 | 1:3 | not counted | 1H r15 |
| 21 | 27:47 to 29:13 | 7 | CT, 21 | 1:4 | not counted | 2H r1 (marker 27:47 before the restarts 27:49 to 28:13; played to 29:08) |
| 22 | 29:13 to 30:07 | 8 | CT, 20 | 0:1 | not counted | 2H r2 |
| 23 | 30:07 to 32:06 | 8 | CT, 23 | 0:2 | not counted | 2H r3 |
| 24 | 32:06 to 33:24 | 8 | CT, 22 | 0:3 | not counted | 2H r4 |
| 25 | 33:24 to 34:28 | 8 | CT, 23 | 0:4 | not counted | 2H r5 |
| 26 | 34:28 to 35:22 | 8 | CT, 22 | 0:5 | not counted | 2H r6 |
| 27 | 35:22 to 36:49 | 8 | CT, 26 | 0:6 | not counted | 2H r7 |
| 28 | 36:49 to 40:03 | 8 | T, 27 | 0:7 | not counted | 2H r8 (time-out, restart 38:52) |
| 29 | 40:03 to 41:16 | 9 | T, 24 | 1:0 | not counted | 2H r9 |
| 30 | 41:16 to 42:15 | 9 | CT, 17 | 2:0 | not counted | 2H r10 |
| 31 | 42:15 to 43:12 | 9 | CT, 22 | 2:1 | not counted | 2H r11 |
| 32 | 43:12 to 44:09 | 9 | T, 22 | 2:2 | not counted | 2H r12 |
| 33 | 44:09 to 45:25 | 9 | CT, 26 | 3:2 | not counted | 2H r13 |
| 34 | 45:25 to 47:02 | 9 | CT, 22 | 3:3 | not counted | 2H r14 |
| 35 | 47:02 to 49:15 | 9 | CT, 44 | 3:4 | not counted | 2H r15, won 47:52, AND OT1 r1 (restarts 47:53, 48:08 to 48:20; played 48:21 to 49:10, CT win): one row, the second result lost |
| 36 | 49:15 to 50:47 | 10 | CT, 21 | 0:1 | not counted | OT1 r2 |
| 37 | 50:47 to 52:08 | 10 | CT, 23 | 0:2 | not counted | OT1 r3 |
| 38 | 52:08 to 53:33 | 10 | none, 9 | 0:3 | not counted | OT1 second half r1 (restarts 52:11 to 52:35; time-out 2/2 called; the file ends 53:33: no result) |

#### Finals-Map3-gptv-2611221141-css_cache.dem (the same final, map 3, Cache)

Viewer today: 9 live rounds, SuS 6 : 3 g'RpZ. Restarts: 2:51 4:43 4:46 4:49 5:12 5:23 5:32 5:35 5:38 19:08 29:32 29:44 29:48 29:52 29:56 45:56 51:02. Announced windows: none.

| Row | Marker to next | Stretch | Winner side, kills | Game score at marker (T:CT) | Viewer today | What it was |
|---|---|---|---|---|---|---|
| 0 | 0:00 to 1:30 | 0 | T, 16 | 0:0 | not counted (partial) | warmup (file starts with the game's score at 2:0) |
| 1 | 1:30 to 2:21 | 0 | T, 25 | 2:1 | not counted | warmup |
| 2 | 2:21 to 3:58 | 0 | T, 43 | 3:1 | not counted | warmup (restart 2:51 inside) |
| 3 | 3:58 to 4:05 | 1 | T, 28 | 0:1 | not counted | warmup |
| 4 | 4:05 to 4:44 | 1 | none, 0 | 1:1 | not counted | after "The Match has been Initialized" |
| 5 | 4:44 to 4:47 | 2 | none, 0 | 0:0 | not counted | restart before the knife round |
| 6 | 4:47 to 4:50 | 3 | none, 0 | 0:0 | not counted | restart before the knife round |
| 7 | 4:50 to 5:13 | 4 | CT, 1 | 0:0 | not counted | knife round (sLuggeR's g'RpZ win it, pick CT) |
| 8 | 5:13 to 7:07 | 5 | T, 26 | 0:0 | not counted | 1H r1 (marker 5:13 before the restarts 5:23 to 5:38; played 5:39 to 7:02) |
| 9 | 7:07 to 8:43 | 6 | T, 26 | 1:0 | not counted | 1H r2 |
| 10 | 8:43 to 10:10 | 6 | T, 24 | 2:0 | not counted | 1H r3 |
| 11 | 10:10 to 12:05 | 6 | CT, 21 | 3:0 | not counted | 1H r4 |
| 12 | 12:05 to 13:43 | 6 | CT, 23 | 3:1 | not counted | 1H r5 |
| 13 | 13:43 to 14:56 | 6 | T, 20 | 3:2 | not counted | 1H r6 |
| 14 | 14:56 to 17:06 | 6 | T, 27 | 4:2 | not counted | 1H r7 |
| 15 | 17:06 to 20:05 | 6 | T, 21 | 5:2 | not counted | 1H r8 (time-out, restart 19:08, won 20:00) |
| 16 | 20:05 to 21:17 | 7 | CT, 24 | 1:0 | not counted | 1H r9 |
| 17 | 21:17 to 22:30 | 7 | CT, 22 | 1:1 | not counted | 1H r10 |
| 18 | 22:30 to 24:15 | 7 | T, 25 | 1:2 | not counted | 1H r11 |
| 19 | 24:15 to 25:36 | 7 | T, 26 | 2:2 | not counted | 1H r12 |
| 20 | 25:36 to 26:24 | 7 | CT, 24 | 3:2 | not counted | 1H r13 |
| 21 | 26:24 to 28:18 | 7 | T, 26 | 3:3 | not counted | 1H r14 |
| 22 | 28:18 to 29:29 | 7 | CT, 21 | 4:3 | not counted | 1H r15 |
| 23 | 29:29 to 31:37 | 7 | T, 25 | 4:4 | not counted | 2H r1 (marker 29:29 before the restarts 29:32 to 29:56; played to 31:32) |
| 24 | 31:37 to 33:27 | 8 | CT, 24 | 1:0 | live #1, to SuS | 2H r2 |
| 25 | 33:27 to 35:24 | 8 | T, 26 | 1:1 | live #2, to g'RpZ | 2H r3 |
| 26 | 35:24 to 37:17 | 8 | CT, 25 | 2:1 | live #3, to SuS | 2H r4 |
| 27 | 37:17 to 38:50 | 8 | T, 22 | 2:2 | live #4, to g'RpZ | 2H r5 |
| 28 | 38:50 to 40:23 | 8 | CT, 19 | 3:2 | live #5, to SuS | 2H r6 |
| 29 | 40:23 to 41:27 | 8 | CT, 26 | 3:3 | live #6, to SuS | 2H r7 |
| 30 | 41:27 to 42:51 | 8 | CT, 20 | 3:4 | live #7, to SuS | 2H r8 |
| 31 | 42:51 to 43:54 | 8 | T, 23 | 3:5 | live #8, to g'RpZ | 2H r9 |
| 32 | 43:54 to 47:27 | 8 | CT, 27 | 4:5 | live #9, to SuS | 2H r10 (time-out, restart 45:56, won 47:22) |
| 33 | 47:27 to 48:32 | 9 | T, 26 | 0:1 | not counted | 2H r11 |
| 34 | 48:32 to 50:03 | 9 | T, 24 | 1:1 | not counted | 2H r12 |
| 35 | 50:03 to 50:59 | 9 | CT, 23 | 2:1 | not counted | 2H r13 (the last: SuS reach 16) |
| 36 | 50:59 to 51:36 | 9 | none, 0 | 2:2 | not counted | after "GG"; restart 51:02, server reconfigured, file ends |

## 4. The kill feed's green team-kill icon

Confirmed: in CS 1.6 a team kill keeps the orange icon.

- Half-Life SDK, `cl_dll/death.cpp` (ValveSoftware/halflife): the icon is tinted 255, 80, 0, and 10, 240, 10 ("sickly green") only when `iTeamKill` is set, which happens only when the weapon string is "d_teammate" (the client adds "d_" to what the server sent).
- cs16-client (a rewrite of CS 1.6's client, `cl_dll/death.cpp`): the same, `bTeamKill` only for "d_teammate".
- Who sends "teammate": Half-Life's own teamplay rules (`dlls/teamplay_gamerules.cpp`, `CHalfLifeTeamplay::DeathNotice`). CS 1.6 doesn't: ReGameDLL's `CHalfLifeMultiplay::DeathNotice` passes `GetKillerWeaponName` to `SendDeathMessage`, which writes it with `WRITE_STRING(killerWeaponName)`, the real weapon.
- Valve's own CS 1.6 `client.dll` is closed, so it can't be read; Sujan's word that team kills show orange in the game agrees with all three.

The viewer tints it green: `src/hud.js` builds an orange and a green copy of every icon and draws the green one when `teamKill(k)` is true (0.28.0, Claude's reading of the HL SDK, never a decision of Sujan's). The fix: one tint, orange, for every kill, and the green copies go. The Kills list's TK tag stays (Sujan, 8 Nov 2026). The 0.28.0 entry's "(green for a team kill)" is corrected in the new entry.

## Noted, no action

In IDEAS.md (Sujan, 2 Dec 2026): in the 3D free camera a click on the view does nothing, which may confuse first-time viewers; he's thinking about it (one option: a tutorial-style hint pointing to ↑/↓ or the Kills tab). Nothing planned or built.
