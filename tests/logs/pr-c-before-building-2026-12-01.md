# PR C before building: 6 A+B as a test build, and item 7's cap (1 Dec 2026)

Sujan's plan of 1 Dec 2026 (`STATE.md`, **Plan for PR B and PR C**; `tests/logs/feedback-2026-12-01.md`, items 6 and 7): before building, a ground-truth run on 6 A+B and a sample of the rows that change, mainly those through cover; for item 7, a look at a sample of the armoured body hits over the new cap, for two wall hits lumped together. His go for the two runs, and his ask for counts with both caps and a separate list of the hits over only the armoured cap, are in `DECISIONS.md` (1 Dec 2026). Branch `wip/attacker-damage`, from main after #79 (0.28.6). All on the Mac, `HALF_LIFE_DIR=~/code/cs16-data/Half-Life`, `DEMO_DIRS=~/code/cs16-data/test-demos` (92 test demos). Distances are in game units (u); "the mark" is the server's own mark where the bullet hit (blood, or a helmet's sparks: `D.hitPoints`).

## 1. The test build

In `computeHits` (`src/ui/wallbangs.js`), marked TEST BUILD there:
- **6 A:** in the aim-only fallback (demos that lose fire events), a player whose death animation starts in the hit's snapshot (`D.deathStarts`) and holds no gun there keeps the gun of the snapshot before. The game clears his gun model when he dies (ReGameDLL `player.cpp:1898`, in `Killed`).
- **6 B:** where the server marked the bullet, each candidate's offset is measured from his eye and crosshair to the mark, at the hit's snapshot and at the one before, and the nearer of the two is kept. The pick, the 32 u limit for an enemy who only aims, the 64 u and 96 u limits and the 16 u margin over the next candidate all use it. Without a mark, the estimate of his head or middle, as before.
- Two choices the report didn't settle: a mark counts only when it's the kind the hit sound shows (sparks for a helmet, blood for a bare head or flesh, none for kevlar: the game leaves no mark on an armoured body hit). Without that, the −10 on DsN took the sparks of the −42 in the same snapshot. And B also applies to 0.28.5's pass for pistols, SMGs and shotguns. Whether a hit went through cover is judged as before; B changes only who gets it.
- For the runs: `tests/page/hits_dump.js` (every health drop in a live round and where it went), read by `tests/wallbang_diff.py` with `HITS=1`.
- Checked first on one demo: Zeus on DsN (fnatic vs Na`Vi, Dust2, Global Challenge Shanghai 2010, R19 0:42). The **Wall damage** row goes from 42 HP by ceh9 to 52 HP by Zeus: the −42 by the sparks, Zeus 0.8 u, ceh9 31.9 u; the −10 (kevlar, no mark) to Zeus by the estimate, 7.1 u (ceh9 34 u, over 32). Zeus died in that snapshot, so A is what lets him compete.

## 2. The runs

1. `HITS=1 tests/wallbang_diff.py`, main (0.28.6) against the test build: 92 demos, 184 runs, 5 min 40 s. 7 kills, 72 **Wall damage** rows and 1,016 health drops change; 2 demos skipped (no map: SK vs eSTRO, WCG 2008, `-0811081859-de_train.dem` and `-0811081949-de_dust2.dem`); no page errors.
2. `tests/ground_truth_check.py` on the test build: PASS, 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, the same 10 known gaps as 0.28.6, 0 skipped (2 min 12 s).

## 3. 6 A+B: what changes

Health drops in live rounds:

| | In the open | Through cover (in either build) |
|---|---|---|
| Get a shooter | 409 | 227 |
| Lose their shooter | 278 | 51 |
| Go to another shooter | 34 | 17 |

1,016 in all, 295 through cover; 36 have a shooter dying in the hit's snapshot (A). The report's 1,234 was counted on 0.28.3's rules by a Node rebuild that left out the live-round filter, skips, breakables and doors; these are the build's own.

**Why drops lose their shooter** (329): in 280, two shooters' crosshairs pass within 16 u of each other at the mark, and the 16 u margin was set for the estimate. The nearer is 8.8 u from the mark at the median; in 175 of the 280 it's the shooter 0.28.6 picked, in 103 the mark is nearer another player. In 47, no candidate is left (an enemy who only aims is more than 32 u from the mark); in 2, the nearest is too far.

**How sure the new picks through cover are** (227 get a shooter): the crosshair passes the mark within 1° in 71, 1 to 2° in 62, 2 to 4° in 69, over 4° in 25. The widest are small leg hits in AK-47 sprays from the only enemy who fired: NEO on KASPERSKY (FX vs Lions, Nuke, DreamHack Winter 2010, R22 1:17), three −12 at 784 u, 4.9° to 6.1° off the mark; an AK-47 there does 34 a bullet, 12 on a leg through concrete (34 × 0.5 = 17, × 0.75), 25 in the open. Recoil puts a spray's bullets that far off the crosshair the demo records. 2 of the 227 do exactly the damage of one hit in the open for the new shooter's gun and distance.

### The 7 kills that change (all)

| Demo | Round, timer | Kill | 0.28.6 → test build | Why |
|---|---|---|---|---|
| Sweden vs Poland, Nuke, 8 Apr 2009 | R3 1:21 | NEO on wlalele[WF], AK-47 | not listed → partial by damage | the −49 (helmet) on wlalele goes to NEO by the sparks, 5.7 u (kuben 23.2 u); 49 is far below what his AK-47 does to a helmet in the open at 970 u (105), so a bullet through a surface |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R15 C4 0:08 | luqi on face, M4A1 | partial by damage → not listed | the −12 (flesh) loses luqi: luqi 29.1 u and LoordB 30.7 u from the blood, within 16 |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R6 1:27 | R!Go- on starix, AK-47 | partial by damage → not listed | the −24 (flesh) loses R!Go-: no enemy within 32 u of the blood (the demo loses fire events, so only aim counts); the picture check then sees 2,465 pixels of starix. One of the seven kills 4b would also drop (IDEAS.md) |
| MYM vs fnatic, Train, probably CPL Winter 2006 final | R12 1:31 | f0rest on REAL, M4A1 | **Wallbang** (sliver) → partial by damage | the −10 (flesh) 0.5 s before goes from cArn to f0rest by the blood (28.6 u, cArn 44.8 u); a sliver kill (part of REAL seen by the finder's points, 0 pixels) becomes partial when the killer's bullet that only a surface explains landed within 0.5 s |
| Na`Vi vs FX, Train, SEC 2011 final | R11 1:22 | 742 on Edward, M4A1 | not listed → partial by damage | the −18 (flesh) gets 742, 19.3 u from the blood, the only candidate left |
| roccat vs fnatic, Inferno, Extreme Masters II | R3 1:48 | Lindberg on NASU, Deagle | **Wallbang** (sliver) → partial by damage | the −30 (flesh) gets Lindberg by the blood (20.4 u, Orwall 45.3 u); 30 is below a Deagle leg hit in the open at 462 u (33); a sliver kill, as above |
| WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010 | R12 1:03 | pr on Rshkhn^, M4A1 | partial by pixels → partial by damage | the −39 (helmet) gets pr, 25.4 u from the sparks; still partial |

None of these kills is in `tests/expected/` (six of the demos have an expected file).

### A sample of the **Wall damage** rows (12 of 72; every row that changes is listed below)

72 rows change: 45 new, 5 gone, 21 with another total, 1 with another shooter (Zeus on DsN). Every row is damage through cover, so the sample is chosen across what B does: the case it was built for, new rows with the mark close or far, rows lost to the 16 u margin, a dying shooter (A).

| Demo | Round, timer | Row: 0.28.6 → test build | What the demo shows | Reading |
|---|---|---|---|---|
| fnatic vs Na`Vi, Dust2, Global Challenge Shanghai 2010 | R19 0:42 | on DsN: 42 HP by ceh9 → 52 HP by Zeus | above, section 1 | right (Sujan confirmed Zeus in his game, check b) |
| WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010 | R20 C4 0:19 | on termi[eu]: none → 49 HP by Rshkhn^ | −49 helmet, AK-47 at 307 u, 0.4 u from the sparks; 35 u from the estimate, over the 32 u for an enemy who only aims, so 0.28.6 found no shooter. In the open it would be about 108 | likely right |
| roccat vs eSTRO, Inferno, Extreme Masters II | R17 1:43 | on solo: none → 68 HP by contE | −68 head, M4A1 at 1,518 u, 2.4 u from the blood (45 u from the estimate). An unsilenced M4A1 arrives with 29 there: 116 in the open, 68 through one wood surface (29 × 0.6 = 17, × 4); the silenced one can't reach 68 through a surface | likely right |
| FX vs Lions, Nuke, DreamHack Winter 2010 | R22 1:17 | on KASPERSKY: none → 48 HP by NEO | four −12 (flesh) from NEO's AK-47 spray at 784 u (12 is an AK-47 leg hit through concrete there, 25 in the open), the only enemy firing; 4.9° to 6.1° off the mark | right shooter; the widest aim in the sample |
| mousesports vs SK, Nuke, Extreme Masters II | R22 1:45 | on allen: none → 49 HP by cyx | −49 helmet, AK-47 at 1,114 u, 91.6 u (4.7°) from the sparks, the only candidate, with a fire event; 49 fits concrete | the least sure in the sample |
| fnatic vs Na`Vi, Train, Global Challenge Shanghai 2010 | R21 0:13 | on GeT_RiGhT: none → 53 HP by Edward | the −26 (flesh, AK-47 at 678 u) goes to Edward, who died in that snapshot (A), 20 u from the blood; with his −15 and −12 already his | A at work; likely right |
| NoA vs Pentagram, Train, 21 Oct 2006 | R23 C4 0:14 | on hpx: 52 → 94 HP by neo | adds a −42 helmet, M4A1 at 415 u, 23.5 u (3.2°) from the sparks, the only candidate: exactly one concrete surface (15 × 4 × 0.7); 86 in the open | likely right |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II | R11 1:19 | on Sally^: none → 80 HP by ROMAN R. | −64 head and −16 in one reading at 1,295 u, ROMAN R. 49.6 u and CHEF-KOCH 70.4 u from the blood (20.8 apart, just past the margin); both drops share the snapshot's blood marks | plausible, close |
| Na`Vi vs WinFakt, Train, ESWC 2011 | R2 1:09 | on jigetu: 55 HP by Zeus → none | −55 helmet: Zeus 8.4 u and ceh9 17.1 u from the sparks, within 16 | the mark favours Zeus; lost to the margin |
| Sweden vs Norway, Dust2, ASUS ENC 2010 | R17 C4 0:21 | on GeT_RiGhT: 46 HP by KORN → none | −20 and −26 (flesh): RashiE 4.6 u, KORN 13.5 u from the blood, within 16 | the mark favours RashiE, not KORN; unknown is safer than KORN |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R15 1:21 | on LMBT: 81 → 59 HP by RobbaN | the −22 (flesh) leaves RobbaN: sTriKeR 19.0 u, RobbaN 32.9 u from the blood | the mark favours sTriKeR; lost to the margin |
| mTw vs Na`Vi, Tuscan, ESWC 2010 semi-final | R9 1:25 | on starix: 87 → 38 HP by trace | the −49 (helmet) leaves trace: trace 4.9 u, Sunde 15.5 u from the sparks, within 16 | the mark favours trace; lost to the margin |

What the sample says: where B finds a shooter, the damage agrees with his gun through one surface; the doubtful part is the 16 u margin, which the mark makes much tighter than the estimate was. A narrower margin when both offsets are to the mark (say 8 u) would keep trace and Zeus here and give GeT_RiGhT's hits to RashiE; not measured.

### Every **Wall damage** row that changes (72)

Each row's drops that changed, with the offsets from the mark (u, and degrees from the shooter's eye).

| Demo | Round, timer | On | 0.28.6 → test build | The drops that changed |
|---|---|---|---|---|
| BIH vs SLOVENIA, Nuke, 18 Jan 2009 | R23 0:52 | SLOVENIA [o] shad | none → 39 HP by BIH ' prophe7 | −39 helmet to BIH ' prophe7, 51.8 u (2.6°) from the mark, next BIH ' pita <sirnica> 96 u |
| Burning vs FairFrag, Inferno, ESWC 2010 | R5 1:19 | FAiRFRAG\|CosMo/M/ | none → 48 HP by BURNING! NTEP redcore.fr | −12 flesh to BURNING! NTEP redcore.fr, 91.2 u (4.6°) from the mark; −12 flesh to BURNING! NTEP redcore.fr, 71.7 u (3.6°) from the mark |
| Burning vs FairFrag, Inferno, ESWC 2010 | R5 1:22 | FAiRFRAG\|DIODELs2LAETITIA | 42 HP by BURNING! Rara Qpad.se → 91 HP by BURNING! Rara Qpad.se | −49 helmet to BURNING! Rara Qpad.se, 59.6 u (3.5°) from the mark, next BURNING! MAJ3R 454.9 u |
| Burning vs FairFrag, Inferno, ESWC 2010 | R11 1:06 | FAiRFRAG\|drizzerEstachE! | none → 48 HP by BURNING! SIXER qpad.se | −12 flesh to BURNING! Mahe Qpad.se, 56.6 u (3.0°) from the mark; −12 flesh to BURNING! Mahe Qpad.se, 2.2 u (0.1°) from the mark, next BURNING! SIXER qpad.se 40.2 u |
| EG vs eXecutors, Train, EM4 finals | R14 0:59 | eXecutors taz | none → 39 HP by EG.Storm[A]_ | −12 flesh to EG.n0thing, 13.3 u (1.0°) from the mark, next EG.Storm[A]_ 34.1 u; −15 flesh loses EG.Storm[A]_: EG.Storm[A]_ 8.9 u and EG.n0thing 9.7 u from the mark, within 16 |
| EG vs eXecutors, Train, EM4 finals | R25 1:18 | EG.n0thing | none → 49 HP by eXecutors taz | −49 helmet to eXecutors taz, 45.4 u (4.0°) from the mark, next eXecutors Loord 156.1 u |
| FX vs Lions, Nuke, DreamHack Winter 2010 | R22 1:17 | LIONS THREAT * KASPERSKY | none → 48 HP by Frag eXecutors NEO[t] | −12 flesh to Frag eXecutors NEO[t], 67.6 u (4.9°) from the mark; −12 flesh to Frag eXecutors NEO[t], 74.3 u (5.4°) from the mark; −12 flesh to Frag eXecutors NEO[t], 84.1 u (6.1°) from the mark |
| FX vs SK, Inferno, IEM5 | R2 0:36 | SK.GeT_RiGhT | 60 HP by Frag eXecutors NEO[t] → 64 HP by Frag eXecutors NEO[t] | −16 flesh loses Frag eXecutors taz: Frag eXecutors taz 49 u and Frag eXecutors PASHA[t] 54 u from the mark, within 16; −20 flesh to Frag eXecutors NEO[t], 9.8 u (1.7°) from the mark, next Frag eXecutors taz 43.6 u |
| FX vs eSahara, Nuke, DreamHack Winter 2010 | R3 0:38 | Frag eXecutors LoordB | 42 HP by ESAHARA.net sadliGENO → none | −9 flesh loses ESAHARA.net sadliGENO: ESAHARA.net sadliGENO 6 u and ESAHARA.net SIXERS2EMI[t] 15.2 u from the mark, within 16 |
| Lunatic-Hai vs wNv, Inferno, 1 Jul 2006 | R18 1:21 | wNv mikk _intel | none → 40 HP by Lunatic-hai mal[bh] | −12 flesh to Lunatic-hai mal[bh], 73.8 u (2.9°) from the mark; −12 flesh to Lunatic-hai mal[bh], 57.8 u (2.3°) from the mark |
| Lunatic-Hai vs wNv, Inferno, 1 Jul 2006 | R30 1:30 | wNv sakula _intel | 50 HP by Lunatic-hai cliper[bh] → 99 HP by Lunatic-hai cliper[bh] | −49 helmet to Lunatic-hai cliper[bh], 13.6 u (1.1°) from the mark, next Lunatic-hai mal[bh] 37.4 u |
| MYM vs fnatic, Train, probably CPL Winter 2006 final | R9 1:33 | MYM\|prb www.meetyourmakers.com | none → 42 HP by fnatic.TeNt[Q.o-12] | −10 flesh to fnatic.TeNt[Q.o-12], 31.7 u (1.9°) from the mark; −10 flesh to fnatic.TeNt[Q.o-12], 23.8 u (1.4°) from the mark |
| Na\`Vi vs FX, Dust2, SEC 2011 final | R2 0:53 | Na\`Vi EdwardwOw~ | none → 49 HP by KUBEN[t] | −49 helmet to KUBEN[t], 26.8 u (1.6°) from the mark |
| Na\`Vi vs SK, Inferno, ESWC 2011, file 1110241609 | R6 0:58 | SK.f0restwOw~ | 48 HP by Na\`Vi markeloff /A/ → 60 HP by Na\`Vi markeloff /A/ | −12 flesh to Na\`Vi markeloff /A/, 56 u (3.5°) from the mark |
| Na\`Vi vs SK, Inferno, ESWC 2011, file 1110241609 | R24 0:53 | SK.f0restwOw~ | none → 51 HP by Na\`Vi EdwardwOw~ | −42 helmet to Na\`Vi EdwardwOw~, 6.4 u (0.4°) from the mark, next Na\`Vi Zeus /A/ 35.9 u |
| Na\`Vi vs WinFakt, Train, ESWC 2011 | R2 1:09 | WinFakt jigetu s'_' | 55 HP by Na\`Vi Zeus /A/ → none | −55 helmet loses Na\`Vi Zeus /A/: Na\`Vi Zeus /A/ 8.4 u and Na\`Vi ceh9 /A/ 17.1 u from the mark, within 16 |
| Na\`Vi vs fnatic, Tuscan, Adepto BH Open 2011 final | R9 1:35 | fnatic.MSi Xizt.teg | 48 HP by Na\`Vi iOANN4[a] <3 BiH → 60 HP by Na\`Vi iOANN4[a] <3 BiH | −12 flesh to Na\`Vi iOANN4[a] <3 BiH, 71.8 u (3.5°) from the mark |
| NoA vs Pentagram, Train, 21 Oct 2006 | R15 1:24 | NoA.ave | none → 49 HP by PENTAGRAM G-Shock \| taz[b] | −24 flesh loses PENTAGRAM G-Shock \| LoordB: no enemy within 32 u of the mark; −49 helmet to PENTAGRAM G-Shock \| taz[b], 10.9 u (0.7°) from the mark, next PENTAGRAM G-Shock \| LUq 94.7 u; −12 flesh to PENTAGRAM G-Shock \| taz[b], 10.4 u (0.7°) from the mark |
| NoA vs Pentagram, Train, 21 Oct 2006 | R23 C4 0:14 | NoA.hpx | 52 HP by PENTAGRAM G-Shock \| neo[t] → 94 HP by PENTAGRAM G-Shock \| neo[t] | −42 helmet to PENTAGRAM G-Shock \| neo[t], 23.5 u (3.2°) from the mark |
| SK vs Na\`Vi, Train, DreamHack Winter 2011 | R43 0:27 | Na\`Vi starix | 68 HP by SK.GeT_RiGhT -A- → 78 HP by SK.GeT_RiGhT -A- | (a drop outside the matched window) |
| SK vs WinFakt, Mirage, IEM6 New York final | R5 1:19 | SK.face | none → 49 HP by WinFakt nsutOtO~ | −49 helmet to WinFakt nsutOtO~, 11.9 u (0.7°) from the mark |
| SK vs WinFakt, Mirage, IEM6 New York final | R14 1:16 | SK.face | none → 61 HP by WinFakt nsutOtO~ | −49 helmet to WinFakt nsutOtO~, 6.8 u (0.4°) from the mark |
| SK vs WinFakt, Mirage, IEM6 New York final | R19 0:37 | WinFakt aslak4yoso+M *Allihoppa | none → 55 HP by SK.Delpan <3 Johan Wedel | −55 flesh to SK.Delpan <3 Johan Wedel, 27.4 u (1.2°) from the mark, next SK.f0restwOw~ 45.3 u; −34 flesh to SK.f0restwOw~, 9.4 u (0.5°) from the mark, next SK.Delpan <3 Johan Wedel 30.6 u |
| SK vs eSTRO, Dust2, WCG 2008, file 0811081950 | R2 1:08 | KOREA.eSTRO : ari | 52 HP by SKWEDEN Tentpole <3 Tezz → none | −52 head loses SKWEDEN Tentpole <3 Tezz: SKWEDEN Tentpole <3 Tezz 18 u and SKWEDEN allen <3 Sophie 18.8 u from the mark, within 16; −12 flesh to SKWEDEN walle, 27.8 u (3.0°) from the mark |
| SK vs eSTRO, Dust2, WCG 2008, file 0811081950 | R8 1:23 | KOREA.eSTRO : bail | 60 HP by SKWEDEN zet → 50 HP by SKWEDEN zet | −10 flesh to SKWEDEN zet, 18.5 u (1.7°) from the mark (was SKWEDEN Tentpole <3 Tezz); −10 flesh to SKWEDEN zet, 33.6 u (3.0°) from the mark (was SKWEDEN Tentpole <3 Tezz) |
| SK vs eSTRO, Dust2, WCG 2008, file 0811081950 | R17 1:05 | KOREA.eSTRO : solo | 43 HP by SKWEDEN Tentpole <3 Tezz → 61 HP by SKWEDEN Tentpole <3 Tezz | −9 flesh to SKWEDEN Tentpole <3 Tezz, 0.4 u (0.0°) from the mark; −9 flesh to SKWEDEN Tentpole <3 Tezz, 4.1 u (0.2°) from the mark; −26 flesh loses SKWEDEN zet: SKWEDEN Tentpole <3 Tezz 15.1 u and SKWEDEN zet 20.4 u from the mark, within 16 |
| SK vs eSTRO, Dust2, WCG 2008, file 0811081950 | R21 1:35 | KOREA.eSTRO : hee | none → 38 HP by SKWEDEN zet | −10 flesh to SKWEDEN zet, 3.1 u (0.2°) from the mark |
| SK vs eSTRO, Nuke, WCG 2008, file 0811082043 | R4 1:26 | KOREA.eSTRO : termi | 81 HP by SKWEDEN walle → 91 HP by SKWEDEN walle | −10 flesh to SKWEDEN walle, 22.9 u (1.4°) from the mark |
| SK vs eSTRO, Train, WCG 2008, file 0811081900 | R24 1:04 | KOREA.eSTRO : hee | none → 45 HP by SKWEDEN allen <3 Sophie | −36 helmet to SKWEDEN allen <3 Sophie, 44.9 u (2.3°) from the mark, next SKWEDEN walle 70.9 u |
| Sweden vs Norway, Dust2, ASUS ENC 2010 | R4 1:39 | NORWAY REAL | 59 HP by SWIIIIIDEEEN alleN → 71 HP by SWIIIIIDEEEN alleN | −12 flesh to SWIIIIIDEEEN alleN, 8.2 u (0.2°) from the mark, next SWIIIIIDEEEN Delpan 122.7 u |
| Sweden vs Norway, Dust2, ASUS ENC 2010 | R17 C4 0:21 | SWIIIIIDEEEN GeT_RiGhT | 46 HP by NORWAY KORN → none | −20 flesh loses NORWAY KORN: NORWAY RashiE 4.6 u and NORWAY KORN 13.5 u from the mark, within 16; −26 flesh loses NORWAY KORN: NORWAY RashiE 4.6 u and NORWAY KORN 13.5 u from the mark, within 16 |
| Sweden vs Poland, Dust2, 8 Apr 2009 | R5 1:31 | SWEDEN threat [ hehu ] | none → 36 HP by POLSKA kuben | −12 flesh to POLSKA kuben, 81.9 u (4.7°) from the mark (was POLSKA tazB[ankrut]) |
| Sweden vs Poland, Dust2, 8 Apr 2009 | R17 1:00 | POLSKA kuben | 38 HP by SWEDEN Tentpole <3 Tezz → none | −35 flesh loses SweDeN_allen4R.D_ <3 #teamrosa: SweDeN_allen4R.D_ <3 #teamrosa 6.6 u and SWEDEN Tentpole <3 Tezz 15.5 u from the mark, within 16; −9 flesh loses SWEDEN Tentpole <3 Tezz: SWEDEN Tentpole <3 Tezz 15.7 u and SweDeN_allen4R.D_ <3 #teamrosa 20.9 u from the mark, within 16; −16 flesh loses SweDeN_allen4R.D_ <3 #teamrosa: SWEDEN wlalele[WF] 6.2 u and SweDeN_allen4R.D_ <3 #teamrosa 21.3 u from the mark, within 16 |
| Sweden vs Poland, Dust2, 8 Apr 2009 | R22 1:41 | POLSKA pasha | none → 39 HP by SWEDEN wlalele[WF] | −39 flesh to SWEDEN wlalele[WF], 2.5 u (0.0°) from the mark |
| Sweden vs Poland, Nuke, 8 Apr 2009 | R14 1:14 | POLSKA taz | none → 56 HP by SWEDEN Tentpole <3 Tezz | −56 head to SWEDEN Tentpole <3 Tezz, 31.8 u (1.4°) from the mark |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R15 1:21 | [Ukraine] - LMBT~R~3A HEHbKY! | 81 HP by SWEDEN\|RobbaN → 59 HP by SWEDEN\|RobbaN | −22 flesh loses SWEDEN\|RobbaN: SWEDEN\|sTriKeR 19 u and SWEDEN\|RobbaN 32.9 u from the mark, within 16 |
| Team Belgium vs France, Tuscan, ClanBase NationsCup XII | R13 1:27 | FRANCE! loduN | 48 HP by TEAM BELGIUM - duncan → 60 HP by TEAM BELGIUM - duncan | −12 flesh to TEAM BELGIUM - duncan, 30.8 u (1.9°) from the mark |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803072033 | R7 0:32 | Virtus.pro > Roman M. <ROMJkE^> | none → 36 HP by ALTERNATE aTTaX \| approx | −12 flesh to ALTERNATE aTTaX \| approx, 23.9 u (2.5°) from the mark, next ALTERNATE aTTaX \| ROMAN R. 44 u (was ALTERNATE aTTaX \| ROMAN R.) |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803072033 | R11 1:19 | Virtus.pro > Viktor F. <Sally^> | none → 80 HP by ALTERNATE aTTaX \| ROMAN R. | −64 head to ALTERNATE aTTaX \| ROMAN R., 49.6 u (2.2°) from the mark, next ALTERNATE aTTaX \| CHEF-KOCH 70.4 u; −16 flesh to ALTERNATE aTTaX \| ROMAN R., 49.6 u (2.2°) from the mark, next ALTERNATE aTTaX \| CHEF-KOCH 70.4 u; −16 flesh loses ALTERNATE aTTaX \| ROMAN R.: ALTERNATE aTTaX \| ROMAN R. 27.4 u and ALTERNATE aTTaX \| CHEF-KOCH 36.8 u from the mark, within 16 |
| WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010 | R15 1:09 | A+e.gaming \| WUZZ | none → 40 HP by WemadeFOX : termi[eu] | −10 flesh to WemadeFOX : termi[eu], 21.7 u (0.8°) from the mark |
| WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010 | R20 C4 0:19 | WemadeFOX : termi[eu] | none → 49 HP by A+e.gaming \| Rshkhn^ | −49 helmet to A+e.gaming \| Rshkhn^, 0.4 u (0.1°) from the mark |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R1 1:23 | WemadeFOX : bail | none → 36 HP by Ravens.Snappi * Steelseries | −12 flesh to Ravens.Snappi * Steelseries, 39.5 u (3.3°) from the mark, next Ravens.Friis * Dansk Metal 276.8 u; −12 flesh to Ravens.Snappi * Steelseries, 60.8 u (5.0°) from the mark, next Ravens.Friis * Dansk Metal 278.7 u |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R3 C4 0:23 | WemadeFOX : solo | none → 64 HP by Ravens.BERRY * SteelSeries | −64 head to Ravens.BERRY * SteelSeries, 28.4 u (4.0°) from the mark |
| compLexity vs WeMadeFox, Nuke, IEM4 World Championship | R9 0:27 | coL.Irukandji | 66 HP by WemadeFOX : bail → 37 HP by WemadeFOX : bail | −10 flesh to WemadeFOX : bail, 19.9 u (1.0°) from the mark, next WemadeFOX : termi[EU] 53.6 u; −39 helmet loses WemadeFOX : bail: WemadeFOX : bail 27.3 u and WemadeFOX : termi[EU] 40.7 u from the mark, within 16 |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R4 0:55 | emL-MaT- <3 Sara | none → 39 HP by A-gaming.B1ad3 ~R | −39 helmet to A-gaming.B1ad3 ~R, 24 u (1.7°) from the mark |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R9 1:20 | A-gaming.starix/spz | none → 67 HP by emL-ioRek- | −67 flesh to emL-ioRek-, 25.3 u (0.7°) from the mark |
| fnatic vs ALTERNATE, Nuke, ESWC 2011 | R19 1:28 | fnaticMSI pita | none → 36 HP by ALTERNATE aTTaX \| Kapio | −12 flesh to ALTERNATE aTTaX \| Kapio, 26.2 u (1.9°) from the mark, next ALTERNATE aTTaX \| Troubley 57.4 u; −12 flesh loses ALTERNATE aTTaX \| Troubley: ALTERNATE aTTaX \| Kapio 42.6 u and ALTERNATE aTTaX \| Troubley 42.9 u from the mark, within 16 |
| fnatic vs EG, Dust2, EM3 Global Finals 2009 | R4 1:37 | fnatic.MSI cArn | 36 HP by EG.Storm[A] → 45 HP by EG.Storm[A] | −9 flesh to EG.Storm[A], 24.2 u (0.9°) from the mark |
| fnatic vs EG, Dust2, EM3 Global Finals 2009 | R10 1:49 | EG.Hanes | none → 49 HP by fnatic.MSI iZnoGouD | −49 helmet to fnatic.MSI iZnoGouD, 14.3 u (1.2°) from the mark |
| fnatic vs Moscow Five, Nuke, DreamHack Summer 2011 | R13 1:31 | [fnaticMSI.cArn] | none → 41 HP by M5 ROMJkE2H ^DS^ | −10 flesh to M5 ROMJkE2H ^DS^, 40.3 u (2.9°) from the mark |
| fnatic vs Na\`Vi, Dust2, GameGune 2012 final | R20 0:50 | Na\`Vi starix | none → 66 HP by fnaticRC TRaCe | −11 flesh to fnaticRC Xizt, 17.6 u (2.1°) from the mark; −11 flesh to fnaticRC TRaCe, 14.2 u (2.3°) from the mark |
| fnatic vs Na\`Vi, Dust2, Global Challenge Shanghai 2010 | R11 1:35 | fnatic.MSi f0rest[m] | none → 39 HP by Na\`Vi markeloff /A/ | −39 flesh to Na\`Vi markeloff /A/, 22.5 u (0.4°) from the mark |
| fnatic vs Na\`Vi, Dust2, Global Challenge Shanghai 2010 | R19 0:42 | fnatic.MSi DsN | 42 HP by Na\`Vi ceh9 /A/ → 52 HP by Na\`Vi Zeus /A/ | −10 kevlar to Na\`Vi Zeus /A/, dying in that snapshot (A), 7.1 u from the estimate (no mark); −42 helmet to Na\`Vi Zeus /A/, dying in that snapshot (A), 0.8 u (0.1°) from the mark, next Na\`Vi ceh9 /A/ 31.9 u (was Na\`Vi ceh9 /A/) |
| fnatic vs Na\`Vi, Train, Global Challenge Shanghai 2010 | R12 0:59 | fnatic.MSi GeT_RiGhT | 45 HP by Na\`Vi ceh9 /A/ → 54 HP by Na\`Vi ceh9 /A/ | −9 flesh to Na\`Vi ceh9 /A/, 37.4 u (2.0°) from the mark |
| fnatic vs Na\`Vi, Train, Global Challenge Shanghai 2010 | R21 0:13 | fnatic.MSi GeT_RiGhT | none → 53 HP by Na\`Vi Edward/A/ | −26 flesh to Na\`Vi Edward/A/, dying in that snapshot (A), 20 u (1.7°) from the mark |
| mTw vs Lions, Nuke, DreamHack Summer 2011 | R11 1:27 | LIONS niko ' MAXFPS | 37 HP by mTw \| zonic → 47 HP by mTw \| zonic | −10 flesh to mTw \| zonic, 43.5 u (1.8°) from the mark, next mTw \| ArcadioN 118 u |
| mTw vs Lions, Nuke, DreamHack Summer 2011 | R12 0:38 | LIONS SNAJDINHOOOAOAOAO | none → 67 HP by mTw \| ArcadioN | −10 flesh to mTw \| ArcadioN, 41.5 u (2.1°) from the mark, next mTw \| ave 389.6 u; −10 flesh to mTw \| ArcadioN, 47.7 u (2.5°) from the mark, next mTw \| NoSound 241.2 u; −17 flesh to mTw \| ArcadioN, 53.8 u (2.7°) from the mark, next mTw \| ave 371.6 u; −10 flesh to mTw \| ArcadioN, 43.7 u (2.3°) from the mark, next mTw \| NoSound 253.5 u |
| mTw vs Lions, Nuke, DreamHack Summer 2011 | R12 1:01 | LIONS kHRYSTAL ' KASPERSKY | 39 HP by mTw } minet → 49 HP by mTw } minet | −10 flesh to mTw } minet, 47.4 u (2.7°) from the mark, next mTw \| NoSound 244.6 u |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031530 | R9 1:25 | Na\`Vi starix /A/ | 87 HP by mTw.Mindfactory \| traceFFFFFFFF → 38 HP by mTw.Mindfactory \| traceFFFFFFFF | −49 helmet loses mTw.Mindfactory \| traceFFFFFFFF: mTw.Mindfactory \| traceFFFFFFFF 4.9 u and mTw.Mindfactory \| Sunde 15.5 u from the mark, within 16 |
| mousesports vs AGAiN, Inferno, ESWC 2011 final | R8 0:40 | mousesports \| karriganbOb~ | none → 36 HP by AGAiN NEO[t] | −12 flesh to AGAiN NEO[t], 7.9 u (0.5°) from the mark, next AGAiN 742 32 u |
| mousesports vs AGAiN, Inferno, ESWC 2011 final | R24 1:18 | AGAiN NEO[t] | none → 36 HP by mousesports \| gob b | −12 flesh to mousesports \| gob b, 74.4 u (3.3°) from the mark; −12 flesh to mousesports \| gob b, 65.6 u (2.9°) from the mark |
| mousesports vs SK, Nuke, Extreme Masters II | R21 1:39 | mousesports \| Tixo | none → 44 HP by SK\|allen[TTFU] | −22 flesh to SK\|allen[TTFU], 77.8 u (2.8°) from the mark |
| mousesports vs SK, Nuke, Extreme Masters II | R22 1:45 | SK\|allen[TTFU] | none → 49 HP by mousesports \| cyx | −49 helmet to mousesports \| cyx, 91.6 u (4.7°) from the mark |
| mousesports vs mTw, Inferno, IEM4 World Championship, file 1003021512 | R19 1:28 | mTw.Mindfactory \| Sunde | none → 40 HP by mousesports \| roman | −10 flesh to mousesports \| roman, 24.9 u (1.4°) from the mark, next mousesports \| Kapio 867 u; −10 flesh to mousesports \| roman, 32.3 u (1.8°) from the mark, next mousesports \| Kapio 855.6 u |
| roccat vs eSTRO, Inferno, Extreme Masters II | R13 0:37 | ROCCAT.ruuit | none → 52 HP by eSTRO : ari | −52 head to eSTRO : ari, 28.9 u (1.2°) from the mark |
| roccat vs eSTRO, Inferno, Extreme Masters II | R17 1:43 | eSTRO : solo | none → 68 HP by ROCCAT.contE | −68 head to ROCCAT.contE, 2.4 u (0.1°) from the mark |
| roccat vs eSTRO, Inferno, Extreme Masters II | R19 1:30 | eSTRO : solo | 54 HP by ROCCAT.contE → 63 HP by ROCCAT.contE | −9 flesh to ROCCAT.contE, 19.8 u (0.7°) from the mark |
| roccat vs fnatic, Inferno, Extreme Masters II | R3 1:33 | roccat > Max A. <ruuit> | none → 37 HP by fnatic Lindberg | −22 flesh to fnatic Sattermon, 12.9 u (1.0°) from the mark, next fnatic Lindberg 40.3 u; −22 flesh to fnatic Lindberg, 18.5 u (1.2°) from the mark, next fnatic Sattermon 44.6 u |
| roccat vs fnatic, Inferno, Extreme Masters II | R14 1:25 | fnatic Holm | none → 49 HP by roccat > Niko K. <NASU> | −10 flesh to roccat > Niko K. <NASU>, 38 u (1.8°) from the mark, next roccat > Max A. <ruuit> 445.5 u; −10 flesh to roccat > Niko K. <NASU>, 48.6 u (2.3°) from the mark, next roccat > Max A. <ruuit> 437.9 u |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R5 0:51 | mTw.Mindfactory \| Sunde | 37 HP by tyloo Xuefeng ' xf ' Lai → 61 HP by tyloo Xuefeng ' xf ' Lai | −10 flesh to tyloo Xuefeng ' xf ' Lai, 9.1 u (0.5°) from the mark; −14 flesh to tyloo Xuefeng ' xf ' Lai, 29.1 u (1.6°) from the mark |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R6 1:07 | mTw.Mindfactory \| zonic | none → 49 HP by tyloo Xi '2q' Wang | −10 flesh to tyloo Xi '2q' Wang, 12.3 u (0.7°) from the mark; −10 flesh to tyloo Xi '2q' Wang, 28.4 u (1.5°) from the mark |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R8 1:01 | mTw.Mindfactory \| whimp | none → 48 HP by tyloo Xi '2q' Wang | −19 kevlar to tyloo Zhengwei 'frog' Bian, dying in that snapshot (A), 7.3 u from the estimate (no mark); −12 flesh to tyloo Xi '2q' Wang, 19.1 u (1.7°) from the mark |

## 4. Item 7: the cap with armour, range and silencer

**The cap**, per hit sound: the gun's damage (the M4A1 and FAMAS by the shooter's last fire event's silencer or burst flag when the demo has it, else the larger), × 0.6 (wood, the surface that lets the most through), × the range modifier to the power (distance − 30) / 500, × 4 for a head sound or 1.25 for a body sound, × the gun's armour ratio for helmet and kevlar sounds. "Without armour" leaves the ratio out. Nothing is rounded down, so it's an upper bound.

**What the game does with armour** (ReGameDLL `player.cpp`, read 1 Dec 2026):
- `TakeDamage` (1262 to 1296): with armour, he takes ratio × damage and his armour loses (damage − ratio × damage) × 0.5 points. When that's more than he has, he takes damage − 2 × his armour, his armour goes to 0 and `m_iKevlar` becomes `ARMOR_NONE` (1289, 1290), before `Pain` picks the sound (1292).
- `Pain` (543 to 575): bhit_helmet only while `m_iKevlar` is still `ARMOR_VESTHELM` (so after that reset); bhit_kevlar whenever he had armour before the hit (`bHasArmour`).
- So a helmet sound proves armour was left after the hit, and the armoured cap is exact for it. A kevlar sound doesn't: the hit may have used his last points and let nearly all of it through. A later kevlar or helmet sound on him in the same round proves armour was left. HLTV demos don't carry a player's armour.

**Counts** (pinned hits through cover in live rounds; 6,625 of them in the test build):

| | 0.28.6 (main) | Test build (6 A+B) |
|---|---|---|
| Over the cap with armour | 214 (209 kevlar, 3 helmet, 2 flesh) | 217 (209 kevlar, 4 helmet, 4 flesh) |
| Over the cap without armour | 41 (37 kevlar, 2 helmet, 2 flesh) | 44 (37 kevlar, 3 helmet, 4 flesh) |
| Over only the cap with armour | 173 (172 kevlar, 1 helmet) | 173 (172 kevlar, 1 helmet) |

The report's 351 (338 of them armoured body hits) came from the Node rebuild on 0.28.3's rules, with no live-round filter, skips, breakables or doors. sadliGENO's 75 on NEO (FX vs eSahara, Dust2, DreamHack Winter 2010, R25 0:48) is over both caps (46.9 and 66.9).

**The 173 over only the armoured cap** (test build; listed at the end):
- 1 helmet hit: by the code the armoured cap is exact, so it's a hit in the open with either choice.
- 101 kevlar hits with a later armoured hit on him in that round: armour proven, the armoured cap exact.
- 71 kevlar hits with none: for any of them to be a hit through cover, he'd have had at most 1.5 armour points before it (median 1.1), all used by this hit. Over all 172 kevlar hits, at most 3 points. A player loses about 3 to 5 points to an armoured rifle hit, so reaching that needs many hits since he last bought armour.

### Two wall hits lumped together? No sign of it

- **Damage:** 199 of the 209 armoured body hits over the cap (95%) do exactly what one bullet does in the open for that gun, distance and hit sound, mostly an armoured chest or arm (M4A1 −21: 71; AK-47 −26: 53; M4A1 −20: 26). If each were two wall hits added together, about 16% would land on such a value.
- **Shots:** in demos that keep fire events, a hit sound comes in the same frame as the shooter's fire event (4,387 of 4,423 hits through cover). Of the 127 armoured body hits over the cap in those demos, 106 had one shot in the hit's frame (no second bullet); 10 had two shots and two hit sounds, each with its own health drop (nothing lumped); 4 had one shot and two hit sounds on him in that frame; 6 had two shots and one hit sound, the only ones where a lost sound could hide a second bullet. All 6 do exactly one armoured chest or arm hit in the open:
- FX vs eSahara, Dust2, DreamHack Winter 2010, R25 1:09: ESAHARA.net MAHE on Frag eXecutors LoordB, M4A1 at 1,062 u, −20; armour proven after
- FX vs eSahara, Nuke, DreamHack Winter 2010, R5 C4 0:16: Frag eXecutors LoordB on ESAHARA.net MAHE, M4A1 at 700 u, −21; armour proven after
- EG vs eXecutors, Train, EM4 finals, R23 1:21: EG.n0thing on eXecutors Loord, M4A1 at 852 u, −21; armour proven after
- mTw vs Na\`Vi, Train, ESWC 2010 semi-final, R5 0:27: Na\`Vi starix /A/ on mTw.Mindfactory \| zonic, M4A1 at 539 u, −21; armour proven after
- mTw vs MYM, Dust2, EM3 Global Finals 2009, R19 1:21: mTw \| MJE on MEET LUq, YOUR MAKER, M4A1 at 1,413 u, −19
- WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026, R5 1:26: WemadeFOX : SIA on Ravens.Snappi * Steelseries, M4A1 at 609 u, −21; armour proven after
- **Lost hit sounds:** 923 of 45,723 health drops in live rounds (2.0%) have no hit sound at all, an upper bound on lost sounds; 12.2% carry two or more.
- **The sample looked at by hand:** the 16 hits with two shots in the frame and 10 more at random (seed 7), 26 hits on 20 demos: every one fits one bullet in the open (an armoured chest or arm, or a leg), with the shooter's fire event in that frame where the demo keeps them.

## 5. For Sujan

1. 6 A+B as in this test build, or with B's margin narrowed when both offsets are to the mark (not measured yet)?
2. Which cap ships: with armour (exact for helmet sounds by the code; for kevlar sounds unless the player was down to 3 armour points or fewer), or without armour (keeps 173 more hits as through cover, 172 of them armoured body hits doing an open hit's damage).

## The 173 hits over only the armoured cap (test build)

"Armour left after, proven": a later kevlar or helmet hit on him in that round. "Most armour that lets it through": the armour he could have had for the hit to come through a surface (half of the cap without armour less the damage).

| Demo | Round, timer | Shooter → victim | Gun, distance | Hit | Cap with / without armour | Armour left after, proven | Most armour that lets it through |
|---|---|---|---|---|---|---|---|
| AGAiN vs Na\`Vi, Train, probably ESWC 2011 | R6 1:33 | AGAiN KUBEN[t] → Na\`Vi starix /A/ | M4A1, 1157 u | −20 kevlar | 15.4 / 22.0 | yes | 1.0 points |
| AGAiN vs Na\`Vi, Train, probably ESWC 2011 | R14 0:57 | AGAiN 742 → Na\`Vi EdwardwOw~ | M4A1, 1135 u | −20 kevlar | 15.5 / 22.1 | no | 1.1 points |
| AGAiN vs Na\`Vi, Train, probably ESWC 2011 | R20 C4 0:10 | AGAiN Loord → Na\`Vi markeloff /A/ | AK-47, 736 u | −26 kevlar | 20.3 / 26.2 | yes | 0.1 points |
| BIH vs SLOVENIA, Nuke, 18 Jan 2009 | R11 C4 0:19 | SLOVENIA [o] shad → BIH ' pita <sirnica> | M4A1, 823 u | −21 kevlar | 16.0 / 22.8 | yes | 0.9 points |
| BIH vs SLOVENIA, Nuke, 18 Jan 2009 | R23 0:43 | BIH ' prophe7 → SLOVENIA [o] HillmaN M1k1 =) | M4A1, 1466 u | −19 kevlar | 15.0 / 21.4 | yes | 1.2 points |
| Burning vs FairFrag, Inferno, ESWC 2010 | R7 C4 0:33 | FAiRFRAG\|CosMo/M/ → BURNING! MAJ3R | M4A1, 752 u | −21 kevlar | 16.1 / 23.0 | no | 1.0 points |
| Burning vs FairFrag, Inferno, ESWC 2010 | R15 C4 0:09 | FAiRFRAG\|drizzerEstachE! → BURNING! Mahe Qpad.se | M4A1, 221 u | −22 kevlar | 17.0 / 24.3 | no | 1.2 points |
| Burning vs FairFrag, Inferno, ESWC 2010 | R28 1:12 | BURNING! Mahe Qpad.se → FAiRFRAG\|DIODELs2LAETITIA | M4A1, 762 u | −21 kevlar | 16.1 / 23.0 | yes | 1.0 points |
| EG vs eXecutors, Train, EM4 finals | R23 1:21 | EG.n0thing → eXecutors Loord | M4A1, 852 u | −21 kevlar | 16.0 / 22.8 | yes | 0.9 points |
| FX vs Lions, Inferno, DreamHack Winter 2010 | R9 0:28 | LIONS THREAT * KASPERSKY → Frag eXecutors 742 | FAMAS, 770 u | −21 kevlar | 14.8 / 21.2 | yes | 0.1 points |
| FX vs Lions, Inferno, DreamHack Winter 2010 | R26 1:22 | Frag eXecutors KUB3N[t] → LIONS THREAT * KASPERSKY | M4A1, 208 u | −22 kevlar | 17.0 / 24.3 | no | 1.2 points |
| FX vs Lions, Inferno, DreamHack Winter 2010 | R26 1:22 | Frag eXecutors KUB3N[t] → LIONS THREAT * KASPERSKY | M4A1, 208 u | −22 kevlar | 17.0 / 24.3 | no | 1.2 points |
| FX vs Lions, Inferno, DreamHack Winter 2010 | R26 0:31 | Frag eXecutors KUB3N[t] → LIONS Xizt * MAXFPS | M4A1, 697 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| FX vs Lions, Nuke, DreamHack Winter 2010 | R8 1:09 | Frag eXecutors NEO[t] → LIONS Xizt * MAXFPS | M4A1, 1343 u | −21 kevlar | 15.1 / 21.6 | no | 0.3 points |
| FX vs Lions, Nuke, DreamHack Winter 2010 | R22 0:47 | LIONS THREAT * KASPERSKY → Frag eXecutors LoordB | M4A1, 348 u | −21 kevlar | 16.8 / 24.0 | no | 1.5 points |
| FX vs eSahara, Dust2, DreamHack Winter 2010 | R20 1:19 | Frag eXecutors NEO[t] → ESAHARA.net MAJ3R | AK-47, 742 u | −26 kevlar | 20.3 / 26.2 | yes | 0.1 points |
| FX vs eSahara, Dust2, DreamHack Winter 2010 | R25 1:09 | ESAHARA.net MAHE → Frag eXecutors LoordB | M4A1, 1062 u | −20 kevlar | 15.6 / 22.3 | yes | 1.2 points |
| FX vs eSahara, Nuke, DreamHack Winter 2010 | R5 C4 0:16 | Frag eXecutors LoordB → ESAHARA.net MAHE | M4A1, 700 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| FX vs eSahara, Nuke, DreamHack Winter 2010 | R24 0:20 | Frag eXecutors PASHA[t] → ESAHARA.net MAJ3R | AK-47, 905 u | −26 kevlar | 20.2 / 26.1 | no | 0.1 points |
| FX vs fnatic, Dust2, Intel Extreme Masters, 3 Mar 2011 | R15 1:19 | KUBEN[t] → carn | M4A1, 1117 u | −20 kevlar | 15.5 / 22.1 | no | 1.1 points |
| FX vs fnatic, Dust2, Intel Extreme Masters, 3 Mar 2011 | R23 0:30 | carn → Loord | M4A1, 1131 u | −20 kevlar | 15.5 / 22.1 | yes | 1.1 points |
| FX vs fnatic, Dust2, Intel Extreme Masters, 3 Mar 2011 | R24 C4 0:18 | Xizt → NEO[t] | M4A1, 622 u | −21 kevlar | 16.3 / 23.3 | no | 1.2 points |
| FX vs mTw, Inferno, Xperia Play 2011, file 1104240025 | R8 0:53 | minet@mymTw.com → Frag eXecutors NEO[t] | AK-47, 884 u | −26 kevlar | 20.2 / 26.1 | yes | 0.1 points |
| FX vs mTw, Inferno, Xperia Play 2011, file 1104240112 | R2 1:04 | trace@mymTw.com → Frag eXecutors Loord | M4A1, 1185 u | −20 kevlar | 15.4 / 22.0 | yes | 1.0 points |
| FX vs mTw, Inferno, Xperia Play 2011, file 1104240112 | R6 0:36 | Frag eXecutors NEO[t] → trace@mymTw.com | AK-47, 915 u | −26 kevlar | 20.2 / 26.1 | yes | 0.1 points |
| FX vs mTw, Inferno, Xperia Play 2011, file 1104240112 | R8 1:06 | minet@mymTw.com → Frag eXecutors Loord | M4A1, 742 u | −21 kevlar | 16.1 / 23.0 | yes | 1.0 points |
| FX vs mTw, Inferno, Xperia Play 2011, file 1104240112 | R17 0:30 | ave@mymTw.com → Frag eXecutors TaZ | M4A1, 1000 u | −20 kevlar | 15.8 / 22.6 | yes | 1.3 points |
| FX vs mTw, Nuke, Xperia Play 2011, file 1104240212 | R10 1:32 | ArcadioN@mymTw.com → Frag eXecutors TaZ | M4A1, 1168 u | −20 kevlar | 15.7 / 22.4 | yes | 1.2 points |
| FX vs mTw, Nuke, Xperia Play 2011, file 1104240212 | R13 C4 0:17 | ArcadioN@mymTw.com → Frag eXecutors NEO[t] | M4A1, 371 u | −21 kevlar | 16.7 / 23.9 | yes | 1.4 points |
| FX vs mTw, Nuke, Xperia Play 2011, file 1104240242 | R4 0:29 | Frag eXecutors KUBEN[t] → ArcadioN@mymTw.com | M4A1, 1234 u | −20 kevlar | 15.3 / 21.9 | yes | 0.9 points |
| FX vs mTw, Nuke, Xperia Play 2011, file 1104240242 | R13 1:07 | Frag eXecutors PASHA[t] → ave@mymTw.com | M4A1, 776 u | −21 kevlar | 16.1 / 22.9 | no | 0.9 points |
| FX vs mTw, Nuke, Xperia Play 2011, file 1104240242 | R22 C4 0:15 | ArcadioN@mymTw.com → Frag eXecutors NEO[t] | M4A1, 1516 u | −18 kevlar | 14.9 / 21.3 | yes | 1.7 points |
| FX vs mTw, Nuke, Xperia Play 2011, file 1104240242 | R26 0:49 | Frag eXecutors PASHA[t] → zonic@mymTw.com | M4A1, 478 u | −21 kevlar | 16.5 / 23.6 | yes | 1.3 points |
| Lunatic-Hai vs wNv, Inferno, 1 Jul 2006 | R4 0:54 | Lunatic-hai enemy → wNv Jungle _intel | M4A1, 498 u | −21 kevlar | 16.5 / 23.6 | yes | 1.3 points |
| Lunatic-Hai vs wNv, Inferno, 1 Jul 2006 | R15 1:10 | Lunatic-hai enemy → wNv Jungle _intel | M4A1, 1034 u | −20 kevlar | 15.6 / 22.3 | yes | 1.2 points |
| MYM vs fnatic, Train, probably CPL Winter 2006 final | R17 1:33 | fnatic.cArn → MYM\|prb www.meetyourmakers.com | Galil, 1235 u | −21 kevlar | 16.6 / 21.4 | yes | 0.2 points |
| MYM vs fnatic, Train, probably CPL Winter 2006 final | R21 1:15 | MYM\|juve www.bet24.com → fnatic.dsn[tw] | Deagle, 1118 u | −24 kevlar | 19.2 / 25.6 | yes | 0.8 points |
| Na\`Vi vs FX, Dust2, SEC 2011 final | R3 C4 0:24 | Na\`Vi markeloff /A/ → 742 | AK-47, 853 u | −21 kevlar | 20.2 / 26.1 | yes | 2.6 points |
| Na\`Vi vs FX, Dust2, SEC 2011 final | R5 1:27 | NEO[t] → Na\`Vi Zeus /A/ <3 ( 8 ) | M4A1, 1394 u | −19 kevlar | 15.1 / 21.5 | no | 1.2 points |
| Na\`Vi vs FX, Dust2, SEC 2011 final | R14 1:01 | Na\`Vi markeloff /A/ → NEO[t] | Galil, 463 u | −22 kevlar | 17.1 / 22.1 | yes | 0.1 points |
| Na\`Vi vs FX, Dust2, SEC 2011 final | R15 0:35 | 742 → Na\`Vi Zeus /A/ <3 ( 8 ) | M4A1, 408 u | −21 kevlar | 16.7 / 23.8 | no | 1.4 points |
| Na\`Vi vs FX, Dust2, SEC 2011 final | R26 0:53 | Na\`Vi EdwardwOw~ → 742 | FAMAS, 755 u | −19 kevlar | 14.8 / 21.2 | yes | 1.1 points |
| Na\`Vi vs FX, Train, SEC 2011 final | R5 C4 0:15 | NEO[t] → Na\`Vi Zeus /A/ <3 ( 8 ) | M4A1, 273 u | −22 kevlar | 16.9 / 24.1 | yes | 1.1 points |
| Na\`Vi vs FX, Train, SEC 2011 final | R6 0:27 | Na\`Vi markeloff /A/ → 742 | AK-47, 930 u | −26 kevlar | 20.2 / 26.0 | yes | 0.0 points |
| Na\`Vi vs FX, Train, SEC 2011 final | R10 0:10 | Na\`Vi Edward4[a] → 742 | AK-47, 932 u | −26 kevlar | 20.2 / 26.0 | no | 0.0 points |
| Na\`Vi vs FX, Train, SEC 2011 final | R19 0:56 | Na\`Vi Edward4[a] → PASHA[t] | M4A1, 1013 u | −20 kevlar | 15.7 / 22.4 | no | 1.2 points |
| Na\`Vi vs Moscow 5, Inferno, DreamHack Winter 2011 | R8 0:42 | M5 Dosia[v] → Na\`Vi edzie | AK-47, 905 u | −26 kevlar | 20.2 / 26.1 | no | 0.1 points |
| Na\`Vi vs Moscow 5, Inferno, DreamHack Winter 2011 | R8 C4 0:09 | M5 Dosia[v] → Na\`Vi markeloff ~~~ | AK-47, 804 u | −26 kevlar | 20.3 / 26.2 | no | 0.1 points |
| Na\`Vi vs Moscow 5, Inferno, DreamHack Winter 2011 | R26 0:36 | M5 ED1K → Na\`Vi markeloff ~~~ | M4A1, 597 u | −21 kevlar | 16.3 / 23.4 | yes | 1.2 points |
| Na\`Vi vs Moscow 5, Inferno, DreamHack Winter 2011 | R26 0:22 | M5 Fox → Na\`Vi Zeus /A/ | FAMAS, 244 u | −20 kevlar | 15.5 / 22.1 | no | 1.1 points |
| Na\`Vi vs Moscow 5, Inferno, DreamHack Winter 2011 | R26 C4 0:01 | M5 Fox → Na\`Vi edzie | FAMAS, 215 u | −20 kevlar | 15.5 / 22.2 | no | 1.1 points |
| Na\`Vi vs Moscow 5, Inferno, DreamHack Winter 2011 | R28 C4 0:21 | M5 Fox → Na\`Vi edzie | M4A1, 927 u | −21 kevlar | 15.8 / 22.6 | yes | 0.8 points |
| Na\`Vi vs SK, Inferno, ESWC 2011, file 1110241609 | R7 1:08 | Na\`Vi cehe4ka yHocuT → SK.f0restwOw~ | AK-47, 725 u | −26 kevlar | 20.3 / 26.3 | yes | 0.2 points |
| Na\`Vi vs SK, Inferno, ESWC 2011, file 1110241740 | R2 C4 0:09 | SK.face → Na\`Vi markeloff /A/ | M4A1, 545 u | −21 kevlar | 16.4 / 23.5 | yes | 1.2 points |
| Na\`Vi vs WinFakt, Train, ESWC 2011 | R18 1:11 | WinFakt nsu[b] [p] → Na\`Vi markeloff /A/ | AK-47, 916 u | −26 kevlar | 20.2 / 26.1 | yes | 0.1 points |
| Na\`Vi vs fnatic, Train, IEM4 World Championship final | R8 0:21 | GeT_RiGhT4J → markeloff | FAMAS, 1744 u | −18 kevlar | 13.7 / 19.6 | yes | 0.8 points |
| Norway vs Romania, Tuscan, 12 Feb 2009 | R14 0:56 | NORWAY \| torri → Romania.0NY | AK-47, 753 u | −26 kevlar | 20.3 / 26.2 | no | 0.1 points |
| Norway vs Romania, Tuscan, 12 Feb 2009 | R19 0:39 | NORWAY \| VertigoXY → Romania.0NY | M4A1, 969 u | −20 kevlar | 15.7 / 22.5 | yes | 1.2 points |
| Norway vs Romania, Tuscan, 12 Feb 2009 | R23 1:12 | Romania.Darky → NORWAY \| torri | AK-47, 758 u | −26 kevlar | 20.3 / 26.2 | yes | 0.1 points |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R3 1:31 | SK\|Jimmy[IOS] → AGAiN LoordB ZOWiE | AK-47, 1871 u | −25 kevlar | 19.4 / 25.1 | yes | 0.1 points |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R12 1:32 | AGAiN taz ZOWiE → SK\|face | M4A1, 331 u | −21 kevlar | 16.8 / 24.0 | no | 1.5 points |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R15 1:18 | AGAiN luqi ZOWiE → SK\|kHRYSTAL | M4A1, 1227 u | −20 kevlar | 15.3 / 21.9 | no | 0.9 points |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R19 1:25 | SK\|walle → AGAiN Neo ZOWiE | M4A1, 1232 u | −20 kevlar | 15.3 / 21.9 | yes | 0.9 points |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R19 1:24 | SK\|walle → AGAiN Neo ZOWiE | M4A1, 1233 u | −20 kevlar | 15.3 / 21.9 | no | 0.9 points |
| SK vs AGAiN, Train, Arbalet Cup Europe 2009 | R19 0:12 | SK\|face → AGAiN LoordB ZOWiE | M4A1, 325 u | −21 kevlar | 16.8 / 24.0 | yes | 1.5 points |
| SK vs EYESports, Inferno, Arbalet Cup Europe 2009 | R10 1:24 | SK\|Jimmy[IOS] → EYE Ex | M4A1, 1242 u | −20 kevlar | 15.3 / 21.9 | yes | 0.9 points |
| SK vs EYESports, Inferno, Arbalet Cup Europe 2009 | R10 1:24 | SK\|Jimmy[IOS] → EYE Ex | M4A1, 1244 u | −20 kevlar | 15.3 / 21.9 | no | 0.9 points |
| SK vs EYESports, Inferno, Arbalet Cup Europe 2009 | R22 1:22 | EYE ED1KASDDSA → SK\|RobbaN[ios] | M4A1, 764 u | −21 kevlar | 16.1 / 23.0 | yes | 1.0 points |
| SK vs EYESports, Inferno, Arbalet Cup Europe 2009 | R22 1:20 | EYE ED1KASDDSA → SK\|RobbaN[ios] | M4A1, 648 u | −21 kevlar | 16.3 / 23.2 | no | 1.1 points |
| SK vs EYESports, Inferno, Arbalet Cup Europe 2009 | R24 1:33 | SK\|RobbaN[ios] → EYE XEK | AK-47, 1539 u | −25 kevlar | 19.7 / 25.4 | no | 0.2 points |
| SK vs Na\`Vi, Dust2, IEM4 World Championship | R4 1:04 | Zeus → face | M4A1, 558 u | −21 kevlar | 16.4 / 23.4 | no | 1.2 points |
| SK vs Na\`Vi, Dust2, IEM4 World Championship | R13 1:20 | ceh9 /A/ → walle | M4A1, 1153 u | −20 kevlar | 15.4 / 22.1 | yes | 1.1 points |
| SK vs Na\`Vi, Dust2, IEM4 World Championship | R19 1:18 | Gux → Zeus | M4A1, 626 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| SK vs Na\`Vi, Train, DreamHack Winter 2011 | R12 C4 0:35 | SK.GeT_RiGhT -A- → Na\`Vi edzie | M4A1, 940 u | −21 kevlar | 15.8 / 22.5 | no | 0.8 points |
| SK vs Na\`Vi, Train, DreamHack Winter 2011 | R20 1:15 | Na\`Vi edzie → SK.RobbaN | M4A1, 587 u | −21 kevlar | 16.4 / 23.4 | no | 1.2 points |
| SK vs Na\`Vi, Train, DreamHack Winter 2011 | R26 0:26 | Na\`Vi ceh9 32-33y → SK.GeT_RiGhT -A- | M4A1, 576 u | −21 kevlar | 16.4 / 23.4 | yes | 1.2 points |
| SK vs Na\`Vi, Train, DreamHack Winter 2011 | R42 0:24 | Na\`Vi edzie → SK.Delpan <3 Johan Wedel | M4A1, 651 u | −21 kevlar | 16.3 / 23.2 | no | 1.1 points |
| SK vs WinFakt, Mirage, IEM6 New York final | R4 1:10 | SK.GeT_RiGhT -A- → WinFakt SIppRuL^:-) <3NY [p] | Deagle, 1545 u | −21 kevlar | 16.0 / 21.4 | yes | 0.2 points |
| SK vs WinFakt, Mirage, IEM6 New York final | R5 C4 0:07 | SK.f0restwOw~ → WinFakt SIppRuL^:-) <3NY [p] | M4A1, 1284 u | −19 kevlar | 15.2 / 21.8 | yes | 1.4 points |
| SK vs WinFakt, Mirage, IEM6 New York final | R11 1:16 | SK.RobbaN → WinFakt JiGetus =)DD | M4A1, 836 u | −21 kevlar | 16.0 / 22.8 | yes | 0.9 points |
| SK vs WinFakt, Mirage, IEM6 New York final | R14 1:11 | SK.f0restwOw~ → WinFakt nsutOtO~ | M4A1, 721 u | −21 kevlar | 16.1 / 23.1 | yes | 1.1 points |
| SK vs compLexity, Inferno, IEM4 World Championship | R4 1:03 | coL.Irukandji → SK\|walle | AK-47, 1457 u | −25 kevlar | 19.8 / 25.5 | yes | 0.2 points |
| SK vs eSTRO, Dust2, WCG 2008, file 0811081950 | R12 C4 0:08 | KOREA.eSTRO : solo → SKWEDEN RobbaN[alitdg] | M4A1, 278 u | −22 kevlar | 16.9 / 24.1 | no | 1.1 points |
| SK vs eSTRO, Nuke, WCG 2008, file 0811082043 | R7 1:26 | SKWEDEN zet → KOREA.eSTRO : solo | M4A1, 507 u | −21 kevlar | 16.5 / 23.6 | no | 1.3 points |
| SK vs eSTRO, Nuke, WCG 2008, file 0811082043 | R10 1:22 | SKWEDEN zet → KOREA.eSTRO : solo | M4A1, 938 u | −21 kevlar | 15.8 / 22.5 | no | 0.8 points |
| SK vs eSTRO, Train, WCG 2008, file 0811081900 | R24 1:11 | SKWEDEN allen <3 Sophie → KOREA.eSTRO : ari | M4A1, 312 u | −21 kevlar | 16.8 / 24.0 | yes | 1.5 points |
| SK vs fnatic, Train, IEM4 World Championship | R13 1:29 | f0rest → allen | M4A1, 509 u | −21 kevlar | 16.5 / 23.6 | yes | 1.3 points |
| SK vs fnatic, Train, IEM4 World Championship | R13 1:29 | f0rest → allen | M4A1, 516 u | −21 kevlar | 16.5 / 23.5 | no | 1.2 points |
| SK vs mTw, Tuscan, WCG 2008 final | R4 1:31 | zet → ave | M4A1, 573 u | −21 kevlar | 16.4 / 23.4 | yes | 1.2 points |
| SK vs mTw, Tuscan, WCG 2008 final | R4 0:56 | zet → whiMp | M4A1, 967 u | −20 kevlar | 15.7 / 22.5 | yes | 1.2 points |
| SK vs mTw, Tuscan, WCG 2008 final | R4 0:55 | zet → whiMp | M4A1, 943 u | −21 kevlar | 15.8 / 22.5 | no | 0.8 points |
| SK vs mTw, Tuscan, WCG 2008 final | R14 1:31 | allen → Sunde | M4A1, 296 u | −22 kevlar | 16.9 / 24.1 | no | 1.1 points |
| SK vs mTw, Tuscan, WCG 2008 final | R28 1:07 | zonic → RobbaN | M4A1, 812 u | −21 kevlar | 16.0 / 22.9 | no | 0.9 points |
| Sweden vs Norway, Dust2, ASUS ENC 2010 | R17 1:07 | SWIIIIIDEEEN Gux → NORWAY REAL | Deagle, 703 u | −30 kevlar | 22.9 / 30.5 | yes | 0.2 points |
| Sweden vs Norway, Dust2, ASUS ENC 2010 | R25 0:32 | SWIIIIIDEEEN Gux → NORWAY RashiE | M4A1, 977 u | −20 kevlar | 15.7 / 22.5 | no | 1.2 points |
| Sweden vs Norway, Dust2, ASUS ENC 2010 | R30 0:56 | NORWAY REAL → SWIIIIIDEEEN FoReSt | AK-47, 840 u | −26 kevlar | 20.3 / 26.1 | no | 0.1 points |
| Sweden vs Poland, Nuke, 8 Apr 2009 | R7 1:23 | SWEDEN face → POLSKA taz | M4A1, 311 u | −22 kevlar | 16.8 / 24.0 | yes | 1.0 points |
| Sweden vs Poland, Nuke, 8 Apr 2009 | R9 0:55 | POLSKA taz → SWEDEN wlalele[WF] | AK-47, 1789 u | −25 kevlar | 19.5 / 25.1 | no | 0.1 points |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R5 1:21 | SWEDEN\|cArNaGe! → [Ukraine] - edzie | M4A1, 1405 u | −19 kevlar | 15.0 / 21.5 | yes | 1.2 points |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R9 1:00 | [Ukraine] - B1ad3 _R → SWEDEN\|RobbaN | AK-47, 780 u | −26 kevlar | 20.3 / 26.2 | yes | 0.1 points |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R9 0:59 | [Ukraine] - B1ad3 _R → SWEDEN\|RobbaN | AK-47, 783 u | −26 kevlar | 20.3 / 26.2 | no | 0.1 points |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R11 0:52 | SWEDEN\|allen → [Ukraine] - LMBT~R~3A HEHbKY! | M4A1, 887 u | −21 kevlar | 15.9 / 22.7 | no | 0.8 points |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R15 1:10 | SWEDEN\|SpawN → [Ukraine] - STRIKE | M4A1, 289 u | −22 kevlar | 16.9 / 24.1 | no | 1.1 points |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R22 C4 0:07 | SWEDEN\|cArNaGe! → [Ukraine] - B1ad3 _R | M4A1, 706 u | −21 kevlar | 16.2 / 23.1 | no | 1.1 points |
| Team Belgium vs France, Tuscan, ClanBase NationsCup XII | R13 1:27 | FRANCE! loduN → TEAM BELGIUM - deci | M4A1, 727 u | −21 kevlar | 16.1 / 23.0 | yes | 1.0 points |
| Team Belgium vs France, Tuscan, ClanBase NationsCup XII | R21 0:59 | TEAM BELGIUM - APOLLO <3 SJLOT → FRANCE! R!Go- | M4A1, 607 u | −21 kevlar | 16.3 / 23.3 | yes | 1.2 points |
| Team Belgium vs France, Tuscan, ClanBase NationsCup XII | R28 1:26 | TEAM BELGIUM - deci → FRANCE! loduN | M4A1, 865 u | −21 kevlar | 16.0 / 22.8 | yes | 0.9 points |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803071948 | R13 1:45 | Virtus.pro > Roman M. <ROMJkE^> → ALTERNATE aTTaX \| mooN <M> | M4A1, 1043 u | −20 kevlar | 15.6 / 22.3 | yes | 1.2 points |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803071948 | R21 1:47 | Virtus.pro > IoaNN S. <Edward> → ALTERNATE aTTaX \| CHEF-KOCH | Deagle, 1428 u | −21 kevlar | 16.9 / 22.5 | yes | 0.8 points |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803072033 | R7 1:03 | Virtus.pro > DaniiL T. <Zeus> → ALTERNATE aTTaX \| ROMAN R. | M4A1, 700 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803072033 | R17 1:24 | ALTERNATE aTTaX \| approx → Virtus.pro > Aleksey K. <LeX> | FAMAS, 318 u | −20 kevlar | 15.4 / 22.0 | yes | 1.0 points |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R3 C4 0:25 | WemadeFOX : termi[EU] → Ravens.Friis * Dansk Metal | FAMAS, 1154 u | −18 kevlar | 14.4 / 20.5 | yes | 1.2 points |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R5 1:26 | WemadeFOX : SIA → Ravens.Snappi * Steelseries | M4A1, 609 u | −21 kevlar | 16.3 / 23.3 | yes | 1.2 points |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R10 1:06 | Ravens.Snappi * Steelseries → WemadeFOX : SIA | AK-47, 647 u | −26 kevlar | 20.4 / 26.3 | no | 0.2 points |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R19 1:17 | Ravens.turkizh * Dansk Metal → WemadeFOX : termi[EU] | M4A1, 1278 u | −19 kevlar | 15.2 / 21.8 | yes | 1.4 points |
| compLexity vs WeMadeFox, Nuke, IEM4 World Championship | R12 0:59 | WemadeFOX : solo → coL.NineSpot | FAMAS, 1363 u | −47 helmet | 45.2 / 64.6 | helmet sound | 8.8 points |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R4 0:25 | A-gaming.B1ad3 ~R → emL-ioRek- | M4A1, 974 u | −20 kevlar | 15.9 / 22.7 | no | 1.3 points |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R19 1:03 | emL-ioRek- → A-gaming.starix/spz | FAMAS, 897 u | −20 kevlar | 16.6 / 23.8 | yes | 1.9 points |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R22 0:53 | A-gaming.starix/spz → emL-ioRek- | AK-47, 1735 u | −24 kevlar | 19.5 / 25.2 | no | 0.6 points |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R26 1:26 | emL-MaT- <3 Sara → A-gaming.starix/spz | M4A1, 684 u | −21 kevlar | 16.1 / 23.1 | no | 1.1 points |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R26 0:51 | emL-MaT- <3 Sara → A-gaming.B1ad3 ~R | M4A1, 499 u | −21 kevlar | 16.5 / 23.6 | yes | 1.3 points |
| fnatic vs EG, Dust2, EM3 Global Finals 2009 | R23 1:43 | fnatic.MSI iZnoGouD → EG.Hanes | M4A1, 656 u | −21 kevlar | 16.2 / 23.2 | no | 1.1 points |
| fnatic vs Moscow Five, Nuke, DreamHack Summer 2011 | R3 1:18 | M5 ROMJkE2H ^DS^ → [fnaticMSI.manne] | FAMAS, 450 u | −19 kevlar | 15.2 / 21.7 | yes | 1.3 points |
| fnatic vs Moscow Five, Nuke, DreamHack Summer 2011 | R9 1:25 | M5 ROMJkE2H ^DS^ → [fnaticMSI.dsn] | M4A1, 229 u | −22 kevlar | 17.0 / 24.2 | no | 1.1 points |
| fnatic vs Na\`Vi, Dust2, GameGune 2012 final | R9 1:25 | Na\`Vi Ioann → fnaticRC MODDII /12hrs/ | M4A1, 914 u | −21 kevlar | 15.9 / 22.7 | yes | 0.8 points |
| fnatic vs Na\`Vi, Dust2, GameGune 2012 final | R23 1:07 | Na\`Vi Zeus → fnaticRC f0restBambiJQgarN^ | Galil, 758 u | −21 kevlar | 16.9 / 21.8 | no | 0.4 points |
| fnatic vs Na\`Vi, Dust2, Global Challenge Shanghai 2010 | R34 0:26 | Na\`Vi Zeus /A/ → fnatic.MSi GeT_RiGhT | M4A1, 243 u | −21 kevlar | 16.6 / 23.7 | yes | 1.3 points |
| fnatic vs Na\`Vi, Train, Global Challenge Shanghai 2010 | R20 C4 0:14 | Na\`Vi ceh9 /A/ → fnatic.MSi GeT_RiGhT | AK-47, 883 u | −26 kevlar | 20.2 / 26.1 | no | 0.1 points |
| fnatic vs SK, Inferno, IEM4 World Championship | R15 0:58 | THREAT → Gux | M4A1, 474 u | −21 kevlar | 16.6 / 23.6 | yes | 1.3 points |
| fnatic vs SK, Inferno, IEM4 World Championship | R22 0:49 | face → cArn | M4A1, 1404 u | −19 kevlar | 15.0 / 21.5 | yes | 1.2 points |
| fnatic vs mousesports, Forge, IEM6 Guangzhou final, file 1110042145 | R12 1:16 | fnaticMSI Xizt → mousesports \| gob b | AK-47, 825 u | −26 kevlar | 20.3 / 26.1 | no | 0.1 points |
| fnatic vs mousesports, Forge, IEM6 Guangzhou final, file 1110042145 | R14 1:03 | mousesports \| zonixx → fnaticMSI Gux <3 pingu | M4A1, 1733 u | −18 kevlar | 14.5 / 20.8 | no | 1.4 points |
| fnatic vs mousesports, Forge, IEM6 Guangzhou final, file 1110042145 | R15 1:28 | mousesports \| zonixx → fnaticMSI CARN | M4A1, 1515 u | −19 kevlar | 14.9 / 21.3 | yes | 1.2 points |
| fnatic vs mousesports, Forge, IEM6 Guangzhou final, file 1110042211 | R4 1:25 | fnaticMSI CARN → mousesports \| zonixx | M4A1, 503 u | −21 kevlar | 16.5 / 23.6 | yes | 1.3 points |
| fnatic vs mousesports, Forge, IEM6 Guangzhou final, file 1110042211 | R9 0:34 | mousesports \| roman → fnaticMSI CARN | AK-47, 933 u | −26 kevlar | 20.2 / 26.0 | yes | 0.0 points |
| fnatic vs mousesports, Tuscan, ESWC 2011 | R4 1:13 | fnaticMSI Gux <3 pingu → mousesports \| gob b | Deagle, 1240 u | −24 kevlar | 18.2 / 24.3 | yes | 0.2 points |
| fnatic vs mousesports, Tuscan, ESWC 2011 | R14 1:06 | mousesports \| zonixx → fnaticMSI cArn | M4A1, 685 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| fnatic vs mousesports, Tuscan, ESWC 2011 | R15 1:13 | mousesports \| gob b → fnaticMSI pita /iBRA/ | M4A1, 1120 u | −20 kevlar | 15.7 / 22.5 | no | 1.2 points |
| fnatic vs mousesports, Tuscan, ESWC 2011 | R20 0:46 | fnaticMSI Gux <3 pingu → mousesports \| zonixx | M4A1, 774 u | −21 kevlar | 16.1 / 22.9 | yes | 0.9 points |
| k1ck vs eq, Nuke, DreamHack Winter 2011 | R11 1:29 | -Eq- Darky → K1CK fox <pacheco> C.N. | M4A1, 1029 u | −21 kevlar | 15.8 / 22.6 | no | 0.8 points |
| k1ck vs eq, Nuke, DreamHack Winter 2011 | R15 1:10 | K1CK fox <pacheco> C.N. → -Eq- SeDaN | AK-47, 765 u | −26 kevlar | 20.3 / 26.2 | yes | 0.1 points |
| k1ck vs eq, Nuke, DreamHack Winter 2011 | R15 1:10 | K1CK fox <pacheco> C.N. → -Eq- SeDaN | AK-47, 765 u | −26 kevlar | 20.3 / 26.2 | no | 0.1 points |
| k1ck vs eq, Nuke, DreamHack Winter 2011 | R26 1:30 | -Eq- EneRyYyYy → K1CK fox <pacheco> C.N. | AK-47, 712 u | −26 kevlar | 20.4 / 26.3 | yes | 0.2 points |
| mTw vs MYM, Dust2, EM3 Global Finals 2009 | R19 1:21 | mTw \| MJE → MEET LUq, YOUR MAKER | M4A1, 1413 u | −19 kevlar | 15.0 / 21.5 | no | 1.2 points |
| mTw vs MYM, Dust2, EM3 Global Finals 2009 | R30 1:04 | mTw \| whimp → MEET NEO, YOUR MAKER | M4A1, 688 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| mTw vs Na\`Vi, Train, ESWC 2010 semi-final | R5 0:27 | Na\`Vi starix /A/ → mTw.Mindfactory \| zonic | M4A1, 539 u | −21 kevlar | 16.4 / 23.5 | yes | 1.2 points |
| mTw vs Na\`Vi, Train, ESWC 2010 semi-final | R11 1:22 | Na\`Vi f0cuswOw~ → mTw.Mindfactory \| Sunde | M4A1, 298 u | −22 kevlar | 16.9 / 24.1 | yes | 1.1 points |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031530 | R12 1:22 | Na\`Vi Zeus /A/ → mTw.Mindfactory \| Sunde | M4A1, 335 u | −21 kevlar | 16.5 / 23.6 | yes | 1.3 points |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031530 | R13 1:05 | mTw.Mindfactory \| ave → Na\`Vi markeloff /A/ | Galil, 554 u | −22 kevlar | 17.1 / 22.0 | no | 0.0 points |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031530 | R13 1:05 | mTw.Mindfactory \| ave → Na\`Vi markeloff /A/ | Galil, 554 u | −22 kevlar | 17.1 / 22.0 | no | 0.0 points |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031530 | R28 1:24 | Na\`Vi ceh9 /A/ → mTw.Mindfactory \| ave | AK-47, 712 u | −26 kevlar | 20.4 / 26.3 | yes | 0.2 points |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031625 | R4 0:58 | mTw.Mindfactory \| ave → Na\`Vi Zeus /A/ | M4A1, 538 u | −21 kevlar | 16.4 / 23.5 | no | 1.2 points |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031645 | R4 0:40 | Na\`Vi markeloff /A/ → mTw.Mindfactory \| traceFFFFFFFF | AK-47, 858 u | −26 kevlar | 20.2 / 26.1 | no | 0.1 points |
| mousesports vs AGAiN, Inferno, ESWC 2011 final | R4 0:49 | AGAiN PASHA[t] → mousesports \| ninja | M4A1, 1156 u | −20 kevlar | 15.4 / 22.1 | yes | 1.1 points |
| mousesports vs AGAiN, Inferno, ESWC 2011 final | R8 0:41 | mousesports \| karriganbOb~ → AGAiN 742 | M4A1, 883 u | −21 kevlar | 15.9 / 22.7 | yes | 0.8 points |
| mousesports vs AGAiN, Inferno, ESWC 2011 final | R11 C4 0:06 | mousesports \| karriganbOb~ → AGAiN 742 | M4A1, 1070 u | −20 kevlar | 15.6 / 22.2 | no | 1.1 points |
| mousesports vs SK, Nuke, Extreme Masters II | R3 0:28 | SK\|RobbaN[TTFU] → mousesports \| Kapi O | FAMAS, 418 u | −20 kevlar | 15.3 / 21.8 | no | 0.9 points |
| mousesports vs SK, Nuke, Extreme Masters II | R9 C4 0:10 | mousesports \| cyx → SK\|allen[TTFU] | M4A1, 685 u | −21 kevlar | 16.2 / 23.1 | yes | 1.1 points |
| mousesports vs SK, Nuke, Extreme Masters II | R9 C4 0:10 | mousesports \| cyx → SK\|allen[TTFU] | M4A1, 685 u | −21 kevlar | 16.2 / 23.1 | no | 1.1 points |
| mousesports vs SK, Nuke, Extreme Masters II | R20 1:43 | SK\|allen[TTFU] → mousesports \| gob b | M4A1, 532 u | −21 kevlar | 16.5 / 23.5 | yes | 1.2 points |
| mousesports vs SK, Nuke, Extreme Masters II | R22 1:05 | SK\|RobbaN[TTFU] → mousesports \| gore | M4A1, 1408 u | −19 kevlar | 15.4 / 22.1 | yes | 1.6 points |
| mousesports vs SK, Nuke, Extreme Masters II | R24 1:24 | SK\|allen[TTFU] → mousesports \| cyx | M4A1, 989 u | −20 kevlar | 15.7 / 22.4 | yes | 1.2 points |
| roccat vs eSTRO, Inferno, Extreme Masters II | R13 0:43 | eSTRO : hee → ROCCAT.NASU | M4A1, 999 u | −21 kevlar | 15.8 / 22.6 | yes | 0.8 points |
| roccat vs eSTRO, Inferno, Extreme Masters II | R13 0:43 | eSTRO : hee → ROCCAT.NASU | M4A1, 985 u | −21 kevlar | 15.9 / 22.6 | no | 0.8 points |
| roccat vs eSTRO, Inferno, Extreme Masters II | R13 C4 0:12 | eSTRO : hee → ROCCAT.contE | M4A1, 552 u | −21 kevlar | 16.4 / 23.5 | yes | 1.2 points |
| roccat vs eSTRO, Inferno, Extreme Masters II | R13 C4 0:12 | eSTRO : hee → ROCCAT.contE | M4A1, 555 u | −21 kevlar | 16.4 / 23.5 | no | 1.2 points |
| roccat vs fnatic, Inferno, Extreme Masters II | R2 1:01 | roccat > Juuso S. <coNTE> → fnatic Torgersen | M4A1, 519 u | −21 kevlar | 16.5 / 23.5 | no | 1.2 points |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R2 1:31 | tyloo Bingyuan 'Go' Li → mTw.Mindfactory \| whimp | FAMAS, 857 u | −18 kevlar | 14.7 / 21.0 | yes | 1.5 points |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R5 1:28 | mTw.Mindfactory \| MJE → tyloo Xuefeng ' xf ' Lai | Deagle, 960 u | −27 kevlar | 20.5 / 27.4 | no | 0.2 points |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R11 1:30 | tyloo Xuefeng ' xf ' Lai → mTw.Mindfactory \| MJE | M4A1, 962 u | −21 kevlar | 15.9 / 22.7 | no | 0.8 points |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R21 1:19 | mTw.Mindfactory \| ave → tyloo Bingyuan 'Go' Li | M4A1, 629 u | −21 kevlar | 16.3 / 23.3 | no | 1.2 points |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R23 0:55 | mTw.Mindfactory \| ave → tyloo Xi '2q' Wang | M4A1, 729 u | −21 kevlar | 16.1 / 23.0 | yes | 1.0 points |
| tyloo vs mTw, Nuke, e-Stars Seoul 2009 | R23 0:55 | tyloo Xi '2q' Wang → mTw.Mindfactory \| ave | AK-47, 730 u | −26 kevlar | 20.3 / 26.2 | yes | 0.1 points |

## 6. The margin run (Sujan's go, 1 Dec 2026)

The variant, still marked TEST BUILD (`unclear` in `computeHits`): measured to the mark, the nearest shooter more than 64 u off is source unknown even when he's the only candidate (96 u before, for a lone shooter who fired), and a next candidate within 8 u of him makes it unknown when the next is measured to the mark too (16 u otherwise, as before). The same in 0.28.5's pass for pistols, SMGs and shotguns. `tests/wallbang_diff.py` now takes saved results (`OLD_RAW`, `NEW_RAW`), so the run opened only the variant: 92 runs, 2 min 49 s, against main's results from section 2; against the first test build, offline. The ratio rule was counted from the run's offsets (the candidates are the same under every rule; only the decision differs): at the mark, the nearer wins when his offset is under half the next one's, with the same 64 u limit. 4 drops sit exactly at 8.0 or 64.0 u in the dump's one decimal; the build's own decision stands for them.

**Counts** (12,497 health drops in live rounds whose nearest shooter is measured to the mark):

| | 16 u (first test build) | 8 u (variant) | Ratio |
|---|---|---|---|
| A shooter picked | 11,389 | 11,683 | 11,698 |
| Not 0.28.6's pick (another shooter, or one where it had none, or none where it had one) | 1,021 | 1,135 | 1,225 |
| Another named shooter than 0.28.6's | 52 | 98 | 79 |

The 8 u and ratio rules differ on 299 drops and never pick different players: 157 picked by the ratio only (the nearer crosshair 2.9 u from the mark at the median; in 101 both crosshairs within 10 u of it, two players aiming at the same spot), 142 by 8 u only (the nearer 21 u at the median, the next 1.7 times as far and 11 u further; 52 of them through cover). 39 pairs that clear 16 u fail the ratio.

**Lone shooters at the mark:** 9,838 picks, 708 of them over 32 u: 552 between 32 and 64 u (still picked), 92 between 64 and 96 u (picked in the first test build, source unknown now; 65 of them through cover), 64 over 96 u (unknown in both).

**The named cases:**

| Hit | Offsets from the mark | 0.28.6 | 16 u | 8 u | Ratio | Row in the variant |
|---|---|---|---|---|---|---|
| on starix (mTw vs Na`Vi, Tuscan, ESWC 2010 semi-final, R9 1:24), −49 helmet | trace 4.9, Sunde 15.5 | trace | unknown | trace | trace | 87 HP by trace, as in 0.28.6 (38 in the first test build) |
| on jigetu (Na`Vi vs WinFakt, Train, ESWC 2011, R2 1:09), −55 helmet | Zeus 8.4, ceh9 17.1 | Zeus | unknown | Zeus | Zeus (8.4 is under 8.55) | 55 HP by Zeus, as in 0.28.6 (none in the first test build) |
| on GeT_RiGhT (Sweden vs Norway, Dust2, ASUS ENC 2010, R17 C4 0:21), −20 and −26 flesh | RashiE 4.6, KORN 13.5 | KORN | unknown | RashiE | RashiE | none: RashiE's hits are in the open (0.28.6: 46 HP by KORN) |
| on allen (mousesports vs SK, Nuke, Extreme Masters II, R22 1:45), −49 helmet | cyx 91.6, alone | none | cyx | unknown | unknown | none (49 HP by cyx in the first test build) |

**Kills:** against 0.28.6, 11 change: the 7 of section 3 and these 4, which are also the 4 that change against the first test build. None is in `tests/expected/`.

| Demo | Round, timer | Kill | First test build → variant | Why |
|---|---|---|---|---|
| Team Belgium vs France, Tuscan, ClanBase NationsCup XII | R15 1:07 | MAMAMJ3RRRRRR! on APOLLO, M4A1 | not listed → partial by damage | the −11 (flesh) just before goes to him, 6.8 u from the blood against mSx's 15, through a surface |
| Sweden vs Poland, Dust2, 8 Apr 2009 | R3 1:24 | kuben on allen, AK-47 | not listed → partial by damage | the −20 (flesh) goes to kuben, 2.8 u against pasha's 15.9, through a surface |
| k1ck vs eq, Nuke, DreamHack Winter 2011 | R21 1:13 | DECE on fox, AK-47 | **Partial wallbang** → **Wallbang** | the −52, −16 and −16 on fox just before go to his teammate Darky, in the open (the −52 0.8 u from the blood against DECE's 11.4); that bullet in the open made the kill partial, and since 0.27.4 a hit pinned on another shooter doesn't count for it |
| WeMadeFox vs Ravens, Nuke, EM4 finals | R23 1:32 | bail on Snappi, AK-47 | not listed → partial by damage | the −64 (head) goes to bail, 6.7 u against solo's 15, through a surface |

**Ground truth on the variant:** PASS, 246 kills and 52 scores and K-D on 64 demos, 0 mismatches, the same 10 known gaps, 0 skipped (2 min 12 s).

**Claude's pick: 8 u.** It was measured end to end (kills, rows, ground truth); the ratio's own picks are mostly two crosshairs within a few units of the mark, where source unknown is the honest answer.

### Every **Wall damage** row that changes, first test build → variant (36)

| Demo | Round, timer | On | First test build → variant |
|---|---|---|---|
| Na\`Vi vs WinFakt, Train, ESWC 2011 | R2 1:09 | WinFakt jigetu s'_' | none → 55 HP by Na\`Vi Zeus /A/ |
| mousesports vs AGAiN, Inferno, ESWC 2011 final | R24 1:18 | AGAiN NEO[t] | 36 HP by mousesports \| gob b → none |
| Lunatic-Hai vs wNv, Inferno, 1 Jul 2006 | R18 1:21 | wNv mikk _intel | 40 HP by Lunatic-hai mal[bh] → none |
| Burning vs FairFrag, Inferno, ESWC 2010 | R5 1:19 | FAiRFRAG\|CosMo/M/ | 48 HP by BURNING! NTEP redcore.fr → none |
| Burning vs FairFrag, Inferno, ESWC 2010 | R9 1:23 | FAiRFRAG\|HaRts | 44 HP by BURNING! SIXER qpad.se → none |
| Burning vs FairFrag, Inferno, ESWC 2010 | R18 0:52 | BURNING! Rara Qpad.se | 81 HP by FAiRFRAG\|HaRts → 41 HP by FAiRFRAG\|HaRts |
| Na\`Vi vs SK, Inferno, ESWC 2011, file 1110241609 | R18 C4 0:10 | Na\`Vi EdwardwOw~ | 64 HP by SK.RobbaN → none |
| Sweden vs Ukraine, Train, ClanBase NationsCup XI | R15 1:21 | [Ukraine] - LMBT~R~3A HEHbKY! | 59 HP by SWEDEN\|RobbaN → 70 HP by SWEDEN\|RobbaN |
| Sweden vs Poland, Dust2, 8 Apr 2009 | R5 1:31 | SWEDEN threat [ hehu ] | 36 HP by POLSKA kuben → none |
| FX vs SK, Inferno, IEM5 | R6 1:31 | Frag eXecutors taz | 56 HP by SK.GeT_RiGhT → none |
| SK vs eSTRO, Dust2, WCG 2008, file 0811081950 | R7 1:36 | KOREA.eSTRO : hee | none → 61 HP by SKWEDEN allen <3 Sophie |
| compLexity vs WeMadeFox, Nuke, IEM4 World Championship | R9 0:27 | coL.Irukandji | 37 HP by WemadeFOX : bail → 76 HP by WemadeFOX : bail |
| compLexity vs WeMadeFox, Nuke, IEM4 World Championship | R27 1:25 | coL.Irukandji | 57 HP by WemadeFOX : bail → 45 HP by WemadeFOX : bail |
| SK vs Na\`Vi, Dust2, IEM4 World Championship | R5 1:01 | Zeus | 49 HP by walle → none |
| Na\`Vi vs fnatic, Train, IEM4 World Championship final | R10 1:03 | Edward-FoCuS | 36 HP by f0rest → none |
| Na\`Vi vs fnatic, Tuscan, Adepto BH Open 2011 final | R9 1:35 | fnatic.MSi Xizt.teg | 60 HP by Na\`Vi iOANN4[a] <3 BiH → none |
| emuLate vs Amazing Gaming, Dust2, WCG 2007 Grand Final semi-final | R5 C4 0:20 | A-gaming.weissds | 50 HP by emL-mSx- → 75 HP by emL-mSx- |
| fnatic vs Moscow Five, Nuke, DreamHack Summer 2011 | R21 1:10 | [fnaticMSI.cArn] | none → 48 HP by M5 xek |
| FX vs eSahara, Nuke, DreamHack Winter 2010 | R3 0:38 | Frag eXecutors LoordB | none → 42 HP by ESAHARA.net sadliGENO |
| FX vs eSahara, Nuke, DreamHack Winter 2010 | R22 0:48 | Frag eXecutors PASHA[t] | 45 HP by ESAHARA.net sadliGENO → none |
| FX vs Lions, Nuke, DreamHack Winter 2010 | R22 1:17 | LIONS THREAT * KASPERSKY | 48 HP by Frag eXecutors NEO[t] → none |
| FX vs mTw, Inferno, Xperia Play 2011, file 1104240025 | R12 1:01 | Frag eXecutors NEO[t] | none → 49 HP by trace@mymTw.com |
| k1ck vs eq, Nuke, DreamHack Winter 2011 | R13 0:53 | K1CK spekz | none → 48 HP by -Eq- DECE[A] * |
| mousesports vs SK, Nuke, Extreme Masters II | R21 1:39 | mousesports \| Tixo | 44 HP by SK\|allen[TTFU] → none |
| mousesports vs SK, Nuke, Extreme Masters II | R22 1:45 | SK\|allen[TTFU] | 49 HP by mousesports \| cyx → none |
| mousesports vs SK, Nuke, Extreme Masters II | R29 1:16 | mousesports \| Tixo | 39 HP by SK\|RobbaN[TTFU] → none |
| mTw vs Lions, Nuke, DreamHack Summer 2011 | R23 1:28 | LIONS FYRR73 ' QPAD | 88 HP by mTw \| ave → 72 HP by mTw \| ave |
| mTw vs Na\`Vi, Tuscan, ESWC 2010 semi-final, file 1007031530 | R9 1:25 | Na\`Vi starix /A/ | 38 HP by mTw.Mindfactory \| traceFFFFFFFF → 87 HP by mTw.Mindfactory \| traceFFFFFFFF |
| mTw vs MYM, Dust2, EM3 Global Finals 2009 | R6 0:59 | MEET TAZ, YOUR MAKER | 39 HP by mTw \| zonic → 51 HP by mTw \| zonic |
| mTw vs MYM, Dust2, EM3 Global Finals 2009 | R27 1:48 | mTw \| zonic | 73 HP by MEET NEO, YOUR MAKER → none |
| MYM vs fnatic, Train, probably CPL Winter 2006 final | R8 1:18 | fnatic.Archi *Bday 19! | none → 52 HP by MYM\|prb www.meetyourmakers.com |
| Na\`Vi vs FX, Train, SEC 2011 final | R5 C4 0:05 | Loord | none → 85 HP by Na\`Vi Zeus /A/ <3 ( 8 ) |
| WeMadeFox vs Ravens, Nuke, EM4 finals, file 1003031026 | R3 C4 0:20 | Ravens.BERRY * SteelSeries | 43 HP by WemadeFOX : solo → 63 HP by WemadeFOX : solo |
| SK vs Na\`Vi, Train, DreamHack Winter 2011 | R48 1:24 | SK.Delpan <3 Johan Wedel | 39 HP by Na\`Vi starix → none |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803072033 | R11 1:19 | Virtus.pro > Viktor F. <Sally^> | 80 HP by ALTERNATE aTTaX \| ROMAN R. → none |
| Virtus.pro vs aTTaX, Inferno, Extreme Masters II, file 0803072033 | R11 1:20 | Virtus.pro > Viktor F. <Sally^> | none → 96 HP by ALTERNATE aTTaX \| ROMAN R. |
