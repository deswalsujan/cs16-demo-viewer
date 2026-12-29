// ---------------- kills at the moment they happened ----------------
// Some demos deliver the kill message late: in the 2006 NoA vs Pentagram Train demo it trails the
// victim's death sound by 0.11 s on average and up to 0.33 s (the 2011 demos: 0 s, with a rare late one).
// By then a peeking AWPer is back behind cover, so the wallbang check and the kill marker were wrong.
// The death sound is recorded at the real moment. A kill whose message trails it by more than 0.05 s is
// moved back to the killing shot (the killer's last shot up to 0.3 s before the death sound), or to the
// death sound itself when the demo has no such shot, and its positions and aim are read from that moment.
// Kills that arrive on time are left exactly as they were. k.tMsg keeps when the message arrived.
// The kill itself (kill feed, markers, death cam, timeline) is shown at the death sound, when the victim's
// death animation starts and his health drops. The positions and aim stay those of the killing shot
// (k.tPos), for the wallbang check. In that demo the gun's fire events come about 0.2 s ahead of the hits
// they cause (neo's M4 on ave, round 22: last shot 27:43.99, hit and death sound 27:44.21, message
// 27:44.43), so showing the kill at the shot had the kill feed say "dead" while ave still ran on 9 HP (0.15.5).
// Since 0.28.6 (Sujan, 1 Dec 2026, item 5 of his feedback batch): a shot whose own snapshot already holds a hit sound on the
// victim, with his death sound later, fired an earlier bullet, not the killing one, whose fire event the demo lost; the kill
// is judged at the death sound then. Sunde on Go (tyloo vs mTw, Nuke, e-Stars Seoul 2009, R5 0:52): his only fire event,
// 12:03.000, is the −9's, which went through the wall; the kill came a snapshot later with Go in view beside it.
//
// The real moment of a death from the death animation (0.28.6; Sujan, 1 Dec 2026, item 3, the narrow version): the game
// starts the death sequence at frame 0 in the server frame of the kill, and its frame value then grows at a fixed rate in
// server time (D.deathStarts, the reader), so the first snapshot showing it says when he died, between that snapshot and the
// one before (on the 92 test demos 20,565 of the 20,890 death starts fall inside that gap by the server clock, to a frame). Two
// kinds of kill the death sound can't place are moved there, the rest left as above:
// - the message comes more than 0.05 s after the first snapshot showing the death, with no death sound to move it (52 kills
//   on the 92 test demos, all rounds): cArn on starix (fnatic vs Na`Vi, Train, GC Shanghai 2010, R29 0:57), whose message trails his
//   head fall-back by 0.33 s of demo time, 0.6 s of server time;
// - the death falls inside a snapshot the demo skipped: the server clock's step to the death's snapshot is more than 1.5 of
//   the demo's usual steps, and the death came more than half a usual step before that snapshot. Edward on f0rest (same
//   demo, R11 1:16): the server clock moves 0.185 s into the message's snapshot, the demo's 0.103 s, and f0rest died 0.156 s
//   of server time before it, 15% of the way, in full view; at the snapshot Edward had strafed behind the train car's corner
//   (378 kills on the 92 test demos, all rounds, most moved under 0.1 s).
// Positions and aim are read between the two snapshots at the death's share of the server clock's step (k.tPos), and the
// kill is shown there (k.t). The rate is the stock player models' (30 fps, DEATH_FRAMES frames, the same in all nine; a
// model with other death sequences is read as if it had these), the frame value cut to a whole number, so a start up to one
// frame later than the snapshot before is taken as at it, and a later one isn't trusted.
const DEATH_FRAMES = [36, 41, 106, 56, 54, 66, 56, 66, 37, 31]; // sequences 101 to 110: death1, death2, death3, head, gutshot, left, back, right, forward, crouch_die
function retimeKills() {
  const sn = (i) => String((D.sounds && D.sounds[i]) || '').toLowerCase();
  const dieAt = {}, hitAt = {}, shotAt = {};
  const s = D.snds || [];
  for (let i = 0; i < s.length; i += 10) {
    const n = sn(s[i + 1]);
    if (/player\/(die|death)/.test(n)) (dieAt[s[i + 2]] || (dieAt[s[i + 2]] = [])).push(s[i]);
    else if (/player\/(bhit|headshot)/.test(n)) (hitAt[s[i + 2]] || (hitAt[s[i + 2]] = [])).push(s[i]);
  }
  const sh = D.shots || [];
  for (let i = 0; i < sh.length; i += 4) (shotAt[sh[i + 1]] || (shotAt[sh[i + 1]] = [])).push(sh[i]);
  const S = D.stride, times = D.times;
  const idx = (t) => { let lo = 0, hi = times.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (times[m] <= t) lo = m; else hi = m - 1; } return lo; };
  const lastIn = (arr, from, to) => { let r = null; if (arr) for (const t of arr) { if (t > to) break; if (t > from) r = t; } return r; };
  // the death starts by victim, and the demo's usual server-clock step between snapshots (their median)
  const DS = D.deathStarts || [], deathOf = {}, steps = [];
  for (let i = 0; i < DS.length; i += 9) { (deathOf[DS[i + 1]] || (deathOf[DS[i + 1]] = [])).push(i); steps.push(DS[i + 4]); }
  steps.sort((x, y) => x - y);
  const usual = steps.length ? steps[steps.length >> 1] : 0;
  // a's row at the share f of the way from sample i to sample i + 1: position, aim (pitch, yaw, the shorter way round) and
  // crouch. Across a crouch or a stand-up the origin jumps 18 units at the snapshot that shows it while the eye moves along
  // PM_Duck's curve (killEye), so the origin and the crouch stay those of sample i
  const lerpAng = (x, y, f) => { const d = ((y - x) % 360 + 540) % 360 - 180; return ((x + d * f) % 360 + 360) % 360; };
  const between = (a, i, f) => {
    const p = i * S, q = p + S;
    if (!a || isNaN(a[p])) return null;
    // the same side, alive or dead: the victim shows dead in the snapshot after his death when it brings the kill message
    if (f <= 0 || q >= a.length || isNaN(a[q]) || Math.abs(a[q + 5]) !== Math.abs(a[p + 5]) || !a[p + 5]) return { pos: [a[p], a[p + 1], a[p + 2]], ang: [a[p + 4], a[p + 3]], duck: a[p + 7] };
    const same = a[q + 7] === a[p + 7];
    return { pos: [a[p] + (a[q] - a[p]) * f, a[p + 1] + (a[q + 1] - a[p + 1]) * f, same ? a[p + 2] + (a[q + 2] - a[p + 2]) * f : a[p + 2]], ang: [lerpAng(a[p + 4], a[q + 4], f), lerpAng(a[p + 3], a[q + 3], f)], duck: a[p + 7] };
  };
  let moved = 0, atDeath = 0; // moved by the death sound (as up to 0.28.5), placed at the death animation (0.28.6)
  for (const k of D.kills) {
    if (k.tMsg != null) continue;
    k.tMsg = k.t;
    if (k.killer === k.victim) continue;
    const ds = lastIn(dieAt[k.victim], k.t - 1, k.t + 0.001);
    if (ds != null && k.t - ds > 0.05) {
      let st = lastIn(shotAt[k.killer], ds - 0.3, ds + 0.001);
      const a = D.slots[k.killer], v = D.slots[k.victim];
      // item 5: that shot's snapshot already has a hit on him, and he died later: an earlier bullet's shot. The killing shot came
      // between that snapshot and the death sound's, so the kill keeps the shot's moment too, as 0.28.5 judged it, and can
      // only get a weaker label than there (Sujan, 1 Dec 2026, settleTwins in wallbangs.js): Spinach on pr (WeMadeFox vs ATE
      // Gaming, Dust2, MSI Beat IT! 2010, R22 0:58) shows a sliver of pr at the door's edge at the shot, none at the death sound
      if (st != null && ds - st > 0.001 && (hitAt[k.victim] || []).some((h) => Math.abs(h - st) < 0.001)) {
        const j = idx(st) * S, alt = { kpos: k.kpos, kang: k.kang, kduck: k.kduck, vpos: k.vpos, vduck: k.vduck, tPos: st, retimed: 'shot', label: 'shot' };
        if (a && !isNaN(a[j])) Object.assign(alt, { kpos: [a[j], a[j + 1], a[j + 2]], kang: [a[j + 4], a[j + 3]], kduck: a[j + 7] });
        if (v && !isNaN(v[j])) Object.assign(alt, { vpos: [v[j], v[j + 1], v[j + 2]], vduck: v[j + 7] });
        k.alt = alt; st = null; k.shotHit = true;
      }
      const tA = st != null ? st : ds;
      const i = idx(tA) * S;
      if (a && !isNaN(a[i])) { k.kpos = [a[i], a[i + 1], a[i + 2]]; k.kang = [a[i + 4], a[i + 3]]; k.kduck = a[i + 7]; }
      if (v && !isNaN(v[i])) { k.vpos = [v[i], v[i + 1], v[i + 2]]; k.vduck = v[i + 7]; }
      k.t = ds; k.tPos = tA; k.tDeathSnap = ds; k.retimed = st != null ? 'shot' : 'sound'; moved++;
      continue;
    }
    // item 3: the death animation, for the two kinds above
    let row = -1;
    for (const r of deathOf[k.victim] || []) if (DS[r] <= k.t + 0.001 && DS[r] >= k.t - 1.5) row = r;
    // the snapshot that shows the death, where the server's mark of the killing bullet is (markInView, 4a)
    k.tDeathSnap = ds != null ? ds : row >= 0 ? DS[row] : k.t;
    if (row < 0) continue;
    const t1 = DS[row], seq = DS[row + 2], fr = DS[row + 3], gap = DS[row + 4], tp = DS[row + 5];
    const rate = 256 * 30 / (DEATH_FRAMES[seq - 101] - 1), ago = fr / rate;
    // not read: an animation already at its end (frame 255 says only that it started long enough ago), and a step of more
    // than half a second, which is a skip in the recording, not a skipped snapshot (FX vs eSahara, Dust2, DreamHack Winter
    // 2010, R10 0:33 and R11 0:57: 6.9 s and 6.6 s)
    if (!(gap > 0) || gap > 0.5 || fr >= 255 || ago > gap + 1 / rate) continue;
    const late = k.t - t1 > 0.05, skipped = gap > 1.5 * usual && ago > usual / 2;
    if (!late && !skipped) continue;
    const f = Math.max(0, Math.min(1, 1 - ago / gap)), td = tp + (t1 - tp) * f;
    // the samples around the death (in an HLTV demo the two snapshots themselves), and the death's share between them
    const i = idx(td + 1e-4), fi = i + 1 < times.length && times[i + 1] > times[i] ? Math.max(0, Math.min(1, (td - times[i]) / (times[i + 1] - times[i]))) : 0;
    // and not across a skip the server clock doesn't show: findSkips' test, a player who moved over 60 units faster than
    // 400 units a second (neo on n0thing, FX vs EG, Train, EM4 finals, R4 1:38: both 1,300 units in a step of 0.19 s)
    const tooFast = (a) => { const p = i * S, q = p + S; if (!a || q >= a.length || isNaN(a[p]) || isNaN(a[q])) return false; const d = Math.hypot(a[q] - a[p], a[q + 1] - a[p + 1], a[q + 2] - a[p + 2]); return d > 60 && d / Math.max(gap, times[i + 1] - times[i]) > 400; };
    if (tooFast(D.slots[k.killer]) || tooFast(D.slots[k.victim])) continue;
    // a kill moved for a skipped snapshot keeps the message's snapshot too, as 0.28.5 judged it there: it can only get a weaker
    // label than that (Sujan, 1 Dec 2026; settleTwins in wallbangs.js). alleN on tacky (Sweden vs Norway, Dust2, ASUS ENC 2010,
    // R20 1:18): tacky moves 2 units in the 0.047 s back to the death, which puts him out of the finder's sight lines; at the
    // message's snapshot 171 pixels of him show (Sujan: partial, tacky's arm in view)
    if (!late) k.alt = { kpos: k.kpos, kang: k.kang, kduck: k.kduck, vpos: k.vpos, vduck: k.vduck, t: k.t, tPos: k.t, retimed: null, label: 'message' };
    const A = between(D.slots[k.killer], i, fi), V = between(D.slots[k.victim], i, fi);
    if (A) { k.kpos = A.pos; k.kang = A.ang; k.kduck = A.duck; }
    if (V) { k.vpos = V.pos; k.vduck = V.duck; }
    k.t = td; k.tPos = td; k.tDeathSnap = t1; k.retimed = 'death'; k.deathWhy = late ? 'late' : 'skipped'; atDeath++;
  }
  D.kills.sort((x, y) => x.t - y.t);
  D.killsRetimed = moved; D.killsAtDeath = atDeath;
}

// ---------------- derive match structure ----------------
// A demo that starts partway into a round: its kills come before the first round marker. The second FX
// vs mTw Inferno file (Xperia Play 2011) starts in the second half's pistol round, where mTw kill all five
// FX before the marker at 0:27. That round counts. Its winner comes from the scoreboard at the next
// marker (one side on 1, the other on 0), or failing that from one side losing five players.
// kills0: the kills before the first marker; r1: the first round; returns the round, or null.
function leadingRound(kills0, r1, start, n) {
  const k0 = kills0.filter((k) => k.killer !== k.victim);
  if (!k0.length || !r1) return null;
  let winner = null;
  if ((r1.scoreT || 0) + (r1.scoreCT || 0) === 1) winner = r1.scoreT ? 'T' : 'CT';
  else {
    const dead = { TERRORIST: new Set(), CT: new Set() };
    for (const k of k0) if (dead[k.vteam]) dead[k.vteam].add(k.victim);
    if (dead.CT.size >= 5) winner = 'T'; else if (dead.TERRORIST.size >= 5) winner = 'CT';
  }
  return { n, start, end: r1.start, endT: kills0[kills0.length - 1].t, winner, reason: winner ? 'elimination' : null, scoreT: 0, scoreCT: 0, partial: true };
}
// Teammates: groups of people who were on the same side more often than not. Two groups join only when, over all the
// pairs between them, rounds on the same side outnumber rounds on opposite sides; the two with the biggest lead join
// first, a tie going to the larger same-side count and then to the groups whose first people came first in the demo
// (rank), so the answer doesn't depend on the order the players or the pairs come in (Sujan, 10 Nov 2026; checked by
// tests/pov_teams_check.py, which shuffles both). Up to 0.26.27 any one pair "together more often than not" joined their
// groups, so on a public server a player who played 2 rounds on T and 10 on CT, linked to three players seen only in
// his T rounds, made T and CT one team (Match 2, CT file, de_mirage_32, 27 Mar 2025).
// players: person ids; together: "a|b" (a < b) -> [rounds on the same side, rounds on opposite sides]; rank: person id
// -> the order he first appears in. Returns every group (all, in rank order), the groups by size (a tie to the one whose
// first person came first) and the joins in the order made, with their counts (for the notes and tests).
function groupTeams(players, together, rank, nameOf) {
  const grp = players.slice().sort((a, b) => rank[a] - rank[b]).map((pid) => ({ ids: [pid], key: rank[pid] }));
  const gi = {}; grp.forEach((g, k) => gi[g.ids[0]] = k);
  const link = new Map(); // "i|j" (i < j, group indexes) -> [same side, opposite sides]
  const lk = (i, j) => i < j ? i + '|' + j : j + '|' + i;
  for (const k in together) { const [a, b] = k.split('|'); if (gi[a] == null || gi[b] == null) continue; const w = link.get(lk(gi[a], gi[b])) || [0, 0]; w[0] += together[k][0]; w[1] += together[k][1]; link.set(lk(gi[a], gi[b]), w); }
  const joins = [];
  for (;;) {
    let best = null;
    for (const [k, v] of link) {
      const lead = v[0] - v[1]; if (lead <= 0) continue;
      const [i, j] = k.split('|').map(Number);
      const tie = [Math.min(grp[i].key, grp[j].key), Math.max(grp[i].key, grp[j].key)];
      const before = best && (tie[0] < best.tie[0] || (tie[0] === best.tie[0] && tie[1] < best.tie[1]));
      if (!best || lead > best.lead || (lead === best.lead && (v[0] > best.v[0] || (v[0] === best.v[0] && before)))) best = { i, j, lead, v, tie };
    }
    if (!best) break;
    const gA = grp[best.i], gB = grp[best.j];
    if (gA.key > gB.key) { const x = best.i; best.i = best.j; best.j = x; }
    const { i, j } = best, A = grp[i], B = grp[j];
    joins.push({ a: A.ids.map(nameOf), b: B.ids.map(nameOf), same: best.v[0], apart: best.v[1] });
    // group j goes into group i: its counts with every other group add to i's
    for (const [k, v] of [...link]) {
      const [x, y] = k.split('|').map(Number);
      if (x !== j && y !== j) continue;
      link.delete(k);
      const o = x === j ? y : x; if (o === i) continue;
      const k2 = lk(i, o), w = link.get(k2) || [0, 0]; w[0] += v[0]; w[1] += v[1]; link.set(k2, w);
    }
    A.ids.push(...B.ids); A.key = Math.min(A.key, B.key); B.ids = null;
  }
  // each group's people in the order they first appear; the groups by size, a tie to the one whose first person came first
  const all = grp.filter((g) => g.ids).sort((a, b) => a.key - b.key).map((g) => g.ids.sort((a, b) => rank[a] - rank[b]));
  const groups = all.slice().sort((a, b) => b.length - a.length || rank[a[0]] - rank[b[0]]);
  return { all, groups, joins };
}
function derive() {
  retimeKills();
  const S = D.stride, times = D.times, n = times.length;
  const idxAt = (t) => { let lo = 0, hi = n - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (times[mid] <= t) lo = mid; else hi = mid - 1; } return lo; };
  // ---- people ----
  // A slot can be reused when someone leaves and another person joins, so identity follows the
  // connection (occupant), and connections are merged into one person by Steam ID or by a shared name.
  const occ = (D.occupants || []).map((o) => Object.assign({}, o));
  const opar = occ.map((o, i) => i);
  const ofind = (x) => opar[x] === x ? x : (opar[x] = ofind(opar[x]));
  // the same Steam ID is the same person, whatever name they used (and across the parts of a joined map).
  // Only a real one: on a LAN server every player can have "0" (Na`Vi vs FX, SEC 2011 final, Train and Dust2),
  // so "0", anything that isn't a number, and an ID two connections hold at the same time identify nobody.
  const sidBad = new Set();
  for (const o of occ) if (!o.sid || !/^\d+$/.test(o.sid) || /^0+$/.test(o.sid)) o.sid && sidBad.add(o.sid);
  for (const a of occ) for (const b of occ) if (a !== b && a.sid && a.sid === b.sid && a.from < (b.to != null ? b.to : D.end) && b.from < (a.to != null ? a.to : D.end)) sidBad.add(a.sid);
  const nameSpans = (o) => { const nt = o.nameT && o.nameT.length ? o.nameT : o.names.map((nm) => [o.from, nm]); return nt.map(([a, nm], i) => [a, i + 1 < nt.length ? nt[i + 1][0] : (o.to != null ? o.to : D.end), nm]); };
  const pl = {};
  // Group connections into people. By name, only names nameOK allows: the people are grouped twice, first by
  // Steam ID alone (enough to find the live rounds), then again with the names used during the live rounds.
  // A name used only in the warmup doesn't join two connections, so two players who both sat on a placeholder
  // nick ("Player") before the match stay apart.
  // Two Steam accounts are never one person by a name (Sujan, 7 Nov 2026). In part 1 of WeMadeFox vs Ravens, Nuke, EM4
  // finals, SIA, bail and BERRY sat on "Player" and "(1)Player" in the warmup and BERRY came back as "Player" after a
  // reboot, which made the three one person. A name both connections used during the live rounds still joins two accounts,
  // unless it's a placeholder: MAHE in FX vs eSahara, Dust2, DreamHack Winter 2010 played on a second account from 105:25
  // under the same name. Only Steam account numbers count: on public servers a non-Steam ID changes at every reconnect.
  const account = (o) => (o.sid && !sidBad.has(o.sid) && /^7656119\d{10}$/.test(o.sid) ? o.sid : null);
  const placeholder = (nm) => /^(\(\d+\))?\s*player$/i.test(String(nm).trim());
  const accOf = {}; // a group's root: the Steam account its connections hold, if any
  // One person never holds two slots at once (Sujan, 17 Nov 2026): two people are never joined when any connection of
  // one was on the server while any connection of the other was, by name or by Steam ID. Checked on the whole people,
  // every connection already joined under each root: in mousesports vs SK, Nuke, Extreme Masters II, walle's first
  // connection and GeT_RiGhT's both started as the ESL server's "ESL Pro Series Player", which joined them, with
  // walle's reconnection, into one person on two slots for the whole match; in Burning vs FairFrag, Inferno, ESWC 2010,
  // NTEP's connection doesn't overlap Rara's first one, but it overlaps Rara's reconnection, already joined to it.
  const memOf = {}; // a group's root: its connections
  const refused = []; // [x, y, nm] for every join this rule stopped, for the tests (M.refusedJoins)
  const endOf = (o) => (o.to != null ? o.to : D.end);
  const onServerTogether = (A, B) => A.some((p) => B.some((q) => p.from < endOf(q) && q.from < endOf(p)));
  // the earliest connection stays the root, so a person keeps the same id however they were joined. nm: the name that
  // joins them (none for a Steam ID); live: both connections used it during the live rounds
  const join = (x, y, nm, live) => {
    const a = ofind(x), b = ofind(y); if (a === b) return;
    if (nm != null && accOf[a] && accOf[b] && accOf[a] !== accOf[b] && (!live || placeholder(nm))) return;
    if (onServerTogether(memOf[a], memOf[b])) { refused.push([x, y, nm]); return; }
    const r = Math.min(a, b), q = Math.max(a, b); opar[q] = r; accOf[r] = accOf[a] || accOf[b];
    memOf[r] = memOf[r].concat(memOf[q]); delete memOf[q];
  };
  const group = (nameOK) => {
    for (let i = 0; i < opar.length; i++) opar[i] = i;
    for (const o of occ) { accOf[o.id] = account(o); memOf[o.id] = [o]; }
    refused.length = 0;
    const bySid = {};
    for (const o of occ) if (o.sid && !sidBad.has(o.sid)) { if (bySid[o.sid] != null) join(o.id, bySid[o.sid]); else bySid[o.sid] = o.id; }
    if (nameOK) {
      // A name joins two connections when one of them used it during the live rounds (cehe4k reconnected in
      // the warmup of Na`Vi vs FX, Train, SEC 2011 final). A name used only outside the live rounds joins them
      // when at most one of them played live: Edward on the Dust2 map of that final reconnected in the warmup as
      // "Na`Vi Edward /A/" both times and played as "EdwardwOw~", while two players who both sat on "Player"
      // in the warmup and then played the match are two people.
      const byName = {};
      for (const o of occ) for (const [a, b, nm] of nameSpans(o)) { if (!nameOK(a, b)) continue; if (byName[nm] != null) join(o.id, byName[nm], nm, true); else byName[nm] = o.id; }
      const played = (o) => nameSpans(o).some(([a, b]) => nameOK(a, b));
      const other = {};
      for (const o of occ) for (const [a, b, nm] of nameSpans(o)) if (!nameOK(a, b)) { if (byName[nm] != null) join(o.id, byName[nm], nm, false); else (other[nm] || (other[nm] = new Set())).add(o); }
      for (const nm in other) { const L = [...other[nm]]; if (L.filter(played).length <= 1) for (const o of L) join(o.id, L[0].id, nm, false); }
    }
    for (const k in pl) delete pl[k];
    for (const o of occ) {
      const pid = 'p' + ofind(o.id); o.pid = pid;
      const p = pl[pid] || (pl[pid] = { pid, name: '?', occs: [], hltv: true, lastFrom: -1 });
      p.occs.push(o); p.hltv = p.hltv && o.hltv;
      if (o.from >= p.lastFrom && o.names.length) { p.name = cleanName(o.names[o.names.length - 1]); p.lastFrom = o.from; }
    }
    for (const k of D.kills) {
      k.kp = k.kocc >= 0 && occ[k.kocc] ? occ[k.kocc].pid : (D.players[k.killer] ? personAt(k.killer, k.t) : null);
      k.vp = k.vocc >= 0 && occ[k.vocc] ? occ[k.vocc].pid : personAt(k.victim, k.t);
    }
  };
  const occBySlot = {};
  for (const o of occ) (occBySlot[o.slot] || (occBySlot[o.slot] = [])).push(o);
  // Who is in a slot at time t. When the connection that held it has ended but someone is still playing in
  // the slot (the FX vs SK Inferno demo drops KUBEN's connection at the start of round 28 while he plays on),
  // it's still the slot's last occupant: nobody else has taken it.
  const playingAt = (slot, t) => { const a = D.slots[slot]; return !!a && a[idxAt(t) * S + 5] !== 0; };
  const occAt = (slot, t) => {
    const list = occBySlot[slot]; if (!list) return null;
    for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; if (o.from <= t + 0.01 && (o.to == null || t < o.to)) return o; }
    if (!playingAt(slot, t)) return null;
    for (let i = list.length - 1; i >= 0; i--) if (list[i].from <= t + 0.01) return list[i];
    return null;
  };
  const personAt = (slot, t) => {
    const o = occAt(slot, t); if (o) return o.pid;
    const pid = 's' + slot; // no connection info for this slot: treat the slot as the person
    if (!pl[pid]) pl[pid] = { pid, name: cleanName((D.players[slot] || {}).name), occs: [], hltv: false };
    return pid;
  };
  const slotOf = (pid, t) => {
    const p = pl[pid]; if (!p) return null;
    if (pid[0] === 's') return +pid.slice(1);
    for (const o of p.occs) if (occAt(o.slot, t) === o) return o.slot;
    return null;
  };
  group(null);

  // rounds: mark restarts and live segments
  const restarts = D.bomb.filter((b) => b.type === 'restart').map((b) => b.t);
  const rounds = D.rounds.map((r) => {
    const kills = D.kills.filter((k) => k.round === r.n);
    return Object.assign({}, r, { kills, dur: r.end - r.start });
  });
  // kills before the first round marker: see leadingRound
  const lead = leadingRound(D.kills.filter((k) => k.round === 0), rounds[0], D.start, 0);
  if (lead) { lead.kills = D.kills.filter((k) => k.round === 0); lead.dur = lead.end - lead.start; rounds.unshift(lead); }
  // segments split by restarts: any restart between two rounds starts a new stretch (the three restarts of a
  // "live on 3" each start a round of a second or two, which never count). Restarts used to be grouped
  // when less than 60 s apart, which joined two "lo3" starts 59 s apart in the FX vs SK Inferno demo.
  // Restarts with no round marker after them (Sujan, 2 Dec 2026; fixes A and B for the GP Tourney 2026 Phase #2 final,
  // whose plugin sends none once its match config is loaded), in HLTV demos (a POV demo's round starts at each restart):
  // B, a time-out: a lone restart (no other within 15 s) 90 s or more into a round, before any kill in it, ends a time-out
  //    (the GP plugin freezes the round about 2 minutes, then restarts it): it starts no stretch, so the half carries on;
  // A, a start: the last other restart inside a round, before any kill in it, with 3 or more kills and the round's result
  //    after it, starts that round: the round goes into the stretch after the restart, from 0:0 (a restart puts the score
  //    back to 0:0); the leading round too, when all its kills come after a restart.
  // Up to 0.28.10 each half's first round stayed in the stretch before its lo3 and every time-out cut the half, so the
  // final's three maps counted 8 or 9 rounds each; neither matches any other test demo, HLTV or POV
  // (tests/logs/new-demos-feedback-2026-12-02.md).
  const timeouts = new Set();
  if (!D.pov) for (const r of rounds) {
    const end = r.end != null ? r.end : D.end, real = r.kills.filter((k) => k.killer !== k.victim);
    const inside = restarts.filter((t) => t > r.start && t < end - 2.5 && !real.some((k) => k.t < t));
    for (const t of inside) if (t - r.start >= 90 && !restarts.some((u) => u !== t && Math.abs(u - t) < 15)) timeouts.add(t);
    const tR = inside.filter((t) => !timeouts.has(t)).pop();
    if (tR != null && real.length >= 3 && r.endT != null && r.endT > tR && (r.winner || r.partial)) r.restartAt = tR;
  }
  // where a round's play starts: its marker, or the restart that started it (A, above), after which the players can be on
  // other sides (the GP Tourney final's first round of each half came after the knife round's or the half's sides)
  const playFrom = (r) => (r.restartAt != null ? r.restartAt : r.start);
  let seg = 0;
  let ri = 0;
  for (const r of rounds) {
    let any = false;
    const at = r.restartAt != null ? r.restartAt + 0.001 : r.start;
    while (ri < restarts.length && restarts[ri] < at) { if (!timeouts.has(restarts[ri])) any = true; ri++; }
    if (any) seg++;
    r.seg = seg;
  }
  // A stretch of rounds between restarts counts as the match when it starts from a fresh 0:0
  // scoreboard (a proper "live on 3") and has at least 4 real rounds. Warmups, knife rounds and
  // scrapped attempts that carry on an old score are left out.
  const segInfo = {};
  // In a joined map the stretch where a later part starts carries on the map, whatever its scoreboard shows
  // (rounds played before that recording started); a round in neither file says nothing about it.
  for (const r of rounds) {
    if (r.missing) continue;
    const g = segInfo[r.seg] || (segInfo[r.seg] = { fresh: (r.scoreT === 0 && r.scoreCT === 0) || !!r.partFirst || r.restartAt != null, real: 0 });
    if (r.kills.length >= 3 && r.winner) g.real++;
  }
  let liveSegs = Object.keys(segInfo).filter((k) => segInfo[k].fresh && segInfo[k].real >= 4);
  if (!liveSegs.length) { // demo started mid-match: use the longest stretch
    const best = Object.keys(segInfo).sort((a, b) => segInfo[b].real - segInfo[a].real)[0];
    liveSegs = best != null ? [best] : [];
  }
  const counts = (r) => r.kills.length > 0 && r.dur > 5 && r.winner != null;
  // Who is on T 5 seconds into a round, and whether two rounds have the teams on the same sides (more than half of the
  // smaller T side in both)
  const tSide = (r) => { const t = Math.min(playFrom(r) + 5, r.end), s = new Set(); for (const e in D.slots) { const a = D.slots[e]; if (Math.abs(a[idxAt(t) * S + 5]) === 1) s.add(personAt(+e, t)); } return s; };
  const sameSides = (a, b) => { const x = tSide(a), y = tSide(b); let n = 0; for (const p of x) if (y.has(p)) n++; return n > Math.min(x.size, y.size) / 2; };
  // The match can't start before both teams are full (Sujan, 8 Nov 2026): rounds played before the first round of the
  // file with 5 players on each side, 5 s into it, don't count, since players were still joining. compLexity vs WeMadeFox,
  // Nuke, IEM4 began at 1 against 1 (its whole first stretch was a warmup, too short to be a half once those rounds are
  // out); in SK vs fnatic, Train, IEM4, GeT_RiGhT and f0rest were gone and SK's face played on fnatic's side. Once both
  // teams have been full, every round counts whatever the numbers: a drop, a late player or a ban inside the match
  // doesn't take a round out (counting only full rounds broke confirmed scores), nor do players reconnecting after a
  // crash (the first live round of mousesports vs mTw, Inferno, IEM4, part 2, was played 2 against 5 and is one of the
  // 30 of the 19-11). A round the recording starts partway into is left as it is (not every player is in a snapshot
  // yet), and so is a file where no round has both teams full (SK vs eSTRO, WCG 2008, the files with one team).
  const fullTeams = (r) => { const t = Math.min(playFrom(r) + 5, r.end != null ? r.end : playFrom(r) + 5), n = [null, new Set(), new Set()]; for (const e in D.slots) { const sd = Math.abs(D.slots[e][idxAt(t) * S + 5]); if (sd === 1 || sd === 2) n[sd].add(personAt(+e, t)); } return n[1].size >= 5 && n[2].size >= 5; };
  const startWhenFull = () => {
    if (D.pov) return;
    const first = rounds.find((r) => !r.missing && fullTeams(r)); if (!first) return;
    for (const r of rounds) if (r.live && r.start < first.start && !r.partial && !r.partFirst) { r.live = false; r.notFull = true; }
  };
  // Half ends: 15, 30, then every 3 rounds of overtime
  const atHalfEnd = (x) => x === 15 || x === 30 || (x > 30 && (x - 30) % 3 === 0);
  // What the server's admin plugin announced beats guessing. Tournament servers print "Live !" (or
  // "LIVE LIVE LIVE") when a half starts, "End of 1st set" or "half time" when it ends, and "Current
  // set canceled" when a start is thrown away. When the demo has these, a round counts only if it
  // started while the match was announced live; otherwise the guess from restarts below decides.
  const windows = liveWindows(D.notes || [], (D.parts || []).slice(1).map((p) => p.start));
  // F5 (0.27.5; Sujan, 23 Nov 2026): a file whose first announced start comes after its first round, on a server whose plugin never
  // announces a half's end, counts the stretch before that start as a half when it begins at 0:0, has 15 rounds played to a winner
  // (12 for MR12) and the teams swap sides after it. Sweden vs Poland, Nuke, 8 Apr 2009 (MYM's "LIVE!!!" only): the recording starts
  // after the first half's "LIVE!!!", so that half (Sweden 9:6 on CT) fell outside every window, 8 rounds counted of 39; on the other
  // 87 test demos the rule adds none (tests/logs/new-demos-feedback-2026-11-23.md, B).
  if (windows.length && rounds.length && !D.pov && windows[0][0] > rounds[0].start + 1) {
    const first = rounds.filter((r) => r.seg === rounds[0].seg && !r.missing);
    const played = first.filter((r) => r.winner && r.kills.some((k) => k.killer !== k.victim));
    const next = rounds.find((r) => r.start >= windows[0][0] - 10 && r.winner);
    if (first.length && first[0].scoreT === 0 && first[0].scoreCT === 0 && (played.length === 15 || played.length === 12) && next && !sameSides(first[0], next)) windows.unshift([first[0].start - 1, first[first.length - 1].end, 'end']);
  }
  if (windows.length) {
    for (const r of rounds) r.live = counts(r) && windows.some(([a, b]) => r.start >= a - 10 && r.start < b - 1);
    startWhenFull();
    // Inside the announced match, a restart before a half is complete throws away what was played since
    // the last full half: the admins started again (a restart puts the score back to 0:0). In the FX vs SK
    // Inferno demo the second half was started, 7 rounds were played, then restarted with "live now,
    // sorry"; before the first half, two "lo3" starts were restarted after 0 and 1 rounds.
    // Only when the next stretch starts in the same announced window: a stretch the server closed itself (an
    // end of half, or a warmup before the next overtime, as in the Anexis vs fnatic demo, which starts in
    // overtime and plays each overtime as its own short stretch) is a complete part of the match.
    const winOf = (r) => windows.findIndex(([a, b]) => r.start >= a - 10 && r.start < b - 1);
    const segs = [...new Set(rounds.filter((r) => r.live).map((r) => r.seg))].sort((a, b) => a - b);
    let total = 0;
    for (let i = 0; i < segs.length; i++) {
      const rs = rounds.filter((r) => r.live && r.seg === segs[i]);
      const next = i < segs.length - 1 ? rounds.find((r) => r.live && r.seg === segs[i + 1]) : null;
      // a half is 15 rounds (12 in MR12), an overtime half 3
      // (A window closed by a warmup message isn't exempt: in the IOL Final4 SK vs dATeam Dust2 demo a one-round
      // start at 11:48 was followed by "Warmup Settings have been loaded".)
      const w = winOf(rs[rs.length - 1]);
      const closedByEnd = w >= 0 && windows[w][2] === 'end';
      const sameWin = !!next && (winOf(next) === w || !closedByEnd);
      // Sides compared at the stretch's first round: its last can be the side swap itself, with the players already on
      // their new teams 5 seconds in (part 2 of WeMadeFox vs Ravens, Nuke, EM4 finals, 23:55).
      const laterPart = !!next && next.part !== rs[rs.length - 1].part, same = !!next && sameSides(rs[0], next);
      // A later recording that picks up on the same sides partway through a half carries the half on: what this one
      // counted still counts (Sujan, 7 Nov 2026: WeMadeFox's 4-0 before part 1 lost HLTV, the admin's crash rule "4-0 score stays", then 11
      // more rounds of the half in part 2). A stretch that ends at a half end is a whole half: the first overtime starts
      // on the second half's sides (Na`Vi vs SK, Inferno, ESWC 2011). Checked against the half's length further down.
      if (sameWin && laterPart && same && !atHalfEnd(total + rs.length)) { for (const r of rs) r.carry = true; total += rs.length; continue; }
      // In the same recording, a restart with the teams on the same sides before the half is over replays the half
      // (Sujan, 7 Nov 2026): part 1 of WeMadeFox vs Ravens was restarted from 0:0 after 12 rounds, when a player had
      // rebooted. With the sides kept, 12 rounds can't be a whole MR12 half.
      if (sameWin && !laterPart && same && rs.length < (total >= 24 ? 3 : 15)) { for (const r of rs) { r.live = false; r.replayed = true; } continue; }
      if (sameWin && rs.length < (total >= 24 ? 3 : 12)) { for (const r of rs) r.live = false; continue; }
      total += rs.length;
    }
  } else if (D.pov) {
    // A demo recorded by a player, usually on a public server: there's no "live on 3" match structure
    // to find, so every round that was played to a result counts,
    for (const r of rounds) r.live = counts(r);
    // except the rounds before the first stretch between restarts with 4 or more real rounds (played to a result, 3 kills
    // or more): they were played before the match (Sujan, 10 Nov 2026). The GP Tourney POV of Team Guardians vs Lanka
    // Dahan, Mirage, 25 Oct 2026, read 16:9 in 25 with two rounds from before the server loaded its match config, where
    // the match was 16-7; on Match 4's public server two short rounds between the start of map's restarts cut its
    // 15-round half two rounds early. Since a POV demo's round starts at each restart (0.26.28), these are their own rounds.
    const real = {};
    for (const r of rounds) if (r.winner && r.kills.length >= 3) real[r.seg] = (real[r.seg] || 0) + 1;
    const first = Object.keys(real).map(Number).sort((x, y) => x - y).find((sg) => real[sg] >= 4);
    if (first != null) for (const r of rounds) if (r.seg < first && r.live) { r.live = false; r.beforeMatch = true; }
  } else {
    for (const r of rounds) r.live = liveSegs.includes(String(r.seg)) && counts(r);
    startWhenFull();
    // False starts: a live stretch where a half should begin (or an overtime) that stops short
    // of a full half and is followed by another live start. Typical case: a few practice rounds on a
    // fresh 0:0, then the admins restart "live on 3" for the real match.
    const segs = [...new Set(rounds.filter((r) => r.live).map((r) => r.seg))].sort((a, b) => a - b);
    let total = 0;
    for (let i = 0; i < segs.length; i++) {
      const rs = rounds.filter((r) => r.live && r.seg === segs[i]);
      // also at half time: a short stretch played as the second-half warmup, then the real restart
      const halfStart = total === 0 || total === 15 || total === 12 || (total >= 30 && (total - 30) % 6 === 0);
      const minHalf = total >= 30 ? 3 : total ? 6 : 12;
      if (i < segs.length - 1 && halfStart && rs.length < minHalf) { for (const r of rs) r.live = false; continue; }
      total += rs.length;
    }
    // Overtime: after the match stretches, short stretches restarted from 0:0 with one to three real rounds
    // each are overtime halves (MR3). Stretches of restart rounds in between are skipped; anything else ends it.
    const lastSeg = Math.max(-1, ...rounds.filter((r) => r.live).map((r) => r.seg));
    if (lastSeg >= 0) for (let sg = lastSeg + 1; sg <= seg; sg++) {
      const g = segInfo[sg]; if (!g) continue;
      if (!g.real) continue;
      if (!g.fresh || g.real > 3) break;
      for (const r of rounds) if (r.seg === sg && counts(r)) r.live = true;
    }
  }
  // The half-time team swap: when teams switch sides, every player who changes team dies by "world" at
  // once, and the server can score that as a round (the iFNG FX vs fnatic Dust2 demo, 27:07, all ten in two
  // seconds). That round never counts, nor do the warmup rounds played on the new sides before the next
  // restart, when a restart and more live rounds follow (some servers swap sides with no restart: there
  // the second half goes on in the same stretch and only the swap round itself is dropped).
  // The team swap often comes right after a real round has ended, and its suicides then land in that round
  // (Xperia Play FX vs mTw Nuke, second overtime: FX win the round at 45:30, then five players switch). That
  // round still counts. Swap suicides are never counted as deaths (k.swap). The suicides can also straddle
  // the next round marker (fnatic vs EG Dust2, 39:44: two in the ended round, one more a second later in the
  // next), so they're looked for across rounds and the swap belongs to the round of the first one.
  const selfKills = [];
  for (const r of rounds) for (const k of r.kills) if (k.killer === k.victim) selfKills.push({ k, r });
  selfKills.sort((a, b) => a.k.t - b.k.t);
  const swapAtOf = new Map();
  for (let i = 0; i + 2 < selfKills.length; i++) {
    if (selfKills[i + 2].k.t - selfKills[i].k.t > 5) continue;
    const at = selfKills[i].k.t, r0 = selfKills[i].r;
    if (!swapAtOf.has(r0)) swapAtOf.set(r0, at);
    for (const s of selfKills) if (s.k.t >= at - 0.01 && s.k.t <= at + 5) s.k.swap = true;
    while (i + 1 < selfKills.length && selfKills[i + 1].k.t <= at + 5) i++;
  }
  for (const r of rounds) {
    const at = swapAtOf.get(r); if (at == null) continue;
    const realBefore = r.winner && r.endT != null && r.endT <= at + 0.5 && r.kills.some((k) => k.killer !== k.victim && k.t < at);
    if (!realBefore) { if (r.live) { r.live = false; r.swap = true; } }
    if (!r.live && !r.swap) continue;
    const laterLive = rounds.some((x) => x.live && x.seg > r.seg);
    if (laterLive) for (const x of rounds) if (x.seg === r.seg && x.start > r.start) x.live = false;
  }
  // An idle server: two rounds in a row with no kills (players gone, the clock running out) end a stretch.
  for (let i = 1; i < rounds.length; i++) {
    const a = rounds[i - 1], b = rounds[i];
    if (a.seg !== b.seg || a.kills.length || b.kills.length || !a.winner || !b.winner) continue;
    for (const x of rounds) if (x.seg === b.seg && x.start > b.start) x.live = false;
  }
  // A round played between two recordings of a joined map (in neither file) counts when its part has live
  // rounds. It's in the stretch of the part's start, often not the one the part's live rounds are in.
  for (const r of rounds) if (r.missing) r.live = rounds.some((x) => x.part === r.part && x.live && !x.missing);
  // A carried stretch and the rounds after it on the same sides have to fit in one half. When they don't, the later
  // recording replayed the half (as some rules have it for a crash in its first rounds), and the carried rounds don't count.
  {
    const lr = rounds.filter((r) => r.live);
    let pos = 0;
    for (let i = 0; i < lr.length;) {
      if (!lr[i].carry) { pos++; i++; continue; }
      const st = lr.filter((x) => x.seg === lr[i].seg && x.carry);
      let n = 0;
      for (let j = i; j < lr.length && (lr[j].missing || sameSides(st[0], lr[j])); j++) n++;
      const end = pos < 15 ? 15 : pos < 30 ? 30 : 30 + 3 * (Math.floor((pos - 30) / 3) + 1);
      if (pos + n > end) for (const x of st) { x.live = false; x.carry = false; x.replayed = true; }
      else pos += st.length;
      i += st.length;
    }
  }
  // A stretch can't run past the end of a half when a restart and more play follow. Both Xperia Play FX vs mTw
  // matches played on for 5 (Inferno) and 6 (Nuke) rounds at 15:15 on the same sides, then the admins
  // restarted and played the overtime from its start. Half ends: 15, 30, then every 3 rounds of overtime.
  // The stretch is cut at the first half end after which the teams stayed on the same sides. A stretch can
  // cross a half end legitimately when the server swapped sides with no restart, so a half end where the
  // sides did swap is passed over. (Cutting at the last half end crossed instead went wrong when the two
  // Xperia parts were joined: part 2's stretch starts at 15 and runs to 35, crossing 30 and 33, so it was
  // cut at 33 and 3 rounds played on at 15:15 became overtime.)
  {
    const segs = [...new Set(rounds.filter((r) => r.live).map((r) => r.seg))].sort((a, b) => a - b);
    let total = 0;
    for (let i = 0; i < segs.length; i++) {
      const rs = rounds.filter((r) => r.live && r.seg === segs[i]);
      const end = total + rs.length;
      const ends = [15, 30]; for (let x = 33; x < end; x += 3) ends.push(x);
      let b = i < segs.length - 1 ? ends.find((x) => x > total && x < end && sameSides(rs[x - total - 1], rs[x - total])) : undefined;
      // The server announced a new start before the next stretch: what was played past the last half end
      // crossed, short of a whole new half, was played while waiting for it. In SK vs Na`Vi, Train, DreamHack
      // Winter 2011 two rounds were played at 15:15 on the overtime sides, before "MR3 overtime is live".
      if (b == null && i < segs.length - 1 && windows.starts) {
        const last = rs[rs.length - 1], next = rounds.find((r) => r.live && r.seg === segs[i + 1]);
        const announced = windows.starts.some((t) => t > last.start && t < next.start);
        const x = announced ? ends.filter((x) => x > total && x < end).pop() : undefined;
        if (x != null && end - x < (x >= 30 ? 3 : 15)) b = x;
      }
      if (b != null) { for (const r of rs.slice(b - total)) { r.live = false; r.pastHalf = true; } total = b; }
      else total = end;
    }
  }
  if (!rounds.some((r) => r.live)) for (const r of rounds) r.live = r.dur > 5;
  // people again, now merged by the names used during the live rounds (see group)
  {
    const lr = rounds.filter((r) => r.live);
    group((a, b) => lr.some((r) => Math.min(b, r.end != null ? r.end : D.end) > Math.max(a, r.start)));
  }

  // sides per player per live round (sample 5s into the round)
  const sideAt = (e, t) => { const a = D.slots[e]; if (!a) return 0; const i = idxAt(t) * S; return Math.abs(a[i + 5]); };
  let liveR = rounds.filter((r) => r.live);
  // Each person's name: the one they used for most of the live rounds. Players rename for fun during
  // warmups (in the FX vs SK Inferno demo RobbaN was "SK.BobbaN" and f0rest "SK.iZnoGouD" for a few
  // seconds before the knife round). Without live rounds, the name they had last.
  for (const pid in pl) {
    const p = pl[pid]; if (!p.occs.length) continue;
    const w = {}; let last = null, lastT = -Infinity;
    for (const o of p.occs) {
      const nt = o.nameT && o.nameT.length ? o.nameT : o.names.map((nm) => [o.from, nm]);
      for (let i = 0; i < nt.length; i++) {
        const a = nt[i][0], b = i + 1 < nt.length ? nt[i + 1][0] : (o.to != null ? o.to : D.end);
        if (a >= lastT) { lastT = a; last = nt[i][1]; }
        for (const r of liveR) { const ov = Math.min(b, r.end) - Math.max(a, r.start); if (ov > 0) w[nt[i][1]] = (w[nt[i][1]] || 0) + ov; }
      }
    }
    const best = Object.keys(w).sort((x, y) => w[y] - w[x])[0];
    if (best || last) p.name = cleanName(best || last);
  }
  const slotsAll = Object.keys(D.slots).map(Number);
  const together = {};
  for (const r of liveR) {
    if (r.missing) continue; // nobody to sample: takes the sides of the next round, below
    const t = Math.min(playFrom(r) + 5, r.end);
    r.sides = {};
    for (const e of slotsAll) { const sd = sideAt(e, t); if (sd) r.sides[personAt(e, t)] = sd; }
    // one count per pair, under the pair's ids in sorted order: up to 0.26.27 the key followed the order the two came
    // in that round, which is their slots' order, so a pair whose slots swapped (a reconnect) was counted under two keys,
    // and a pair together in one round only could read "same side 1, apart 0" (Team Guardians vs Lanka Dahan, Mirage, GP
    // Tourney, 25 Oct 2026: one such pair joined the two teams)
    const ids = Object.keys(r.sides).sort();
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const k = ids[i] + '|' + ids[j];
      const v = together[k] || (together[k] = [0, 0]);
      v[r.sides[ids[i]] === r.sides[ids[j]] ? 0 : 1]++;
    }
  }
  // A round with nobody on a side takes the sides of the next live round, the same half: a round in no file,
  // or one a recording starts partway into before any side is recorded (the OT2 file of mTw vs Na`Vi, Tuscan,
  // ESWC 2010, where Na`Vi win the first round on CT; it went to mTw).
  for (const r of liveR) if (r.missing || !Object.keys(r.sides).length) { const nx = liveR.find((x) => x.start > r.start && !x.missing && Object.keys(x.sides || {}).length); r.sides = nx ? Object.assign({}, nx.sides) : {}; }
  // teammates (groupTeams, above)
  const rank = {}; Object.keys(pl).forEach((pid, k) => rank[pid] = k);
  const players = Object.keys(pl).filter((pid) => liveR.some((r) => r.sides[pid]));
  const { all, groups, joins } = groupTeams(players, together, rank, (pid) => pl[pid].name);
  let teams = groups.slice(0, 2);
  while (teams.length < 2) teams.push([]);
  // everyone else seen in a team slot for only a round or two goes with whichever team they played for most, counted
  // against the two teams as they were before anyone was added, so the order doesn't matter either
  const teamOf = {}; teams.forEach((g, i) => g.forEach((pid) => teamOf[pid] = i));
  const core = Object.assign({}, teamOf);
  for (const g of all) if (!teams.includes(g)) for (const pid of g) {
    const votes = [0, 0];
    for (const r of liveR) if (r.sides[pid]) for (const q in r.sides) if (core[q] != null) votes[core[q]] += r.sides[q] === r.sides[pid] ? 1 : -1;
    const ti = votes[0] >= votes[1] ? 0 : 1; teams[ti].push(pid); teamOf[pid] = ti;
  }
  // spectators: admins, casters and HLTV relays who never played a live round
  const specs = Object.keys(pl).filter((pid) => teamOf[pid] == null && pl[pid].occs.length);

  // The tag a team's players share, through the known teams, or null. Up to 20 letters since 0.27.4 (12 before, which cut
  // "Frag eXecutors" to "Frag eXecuto"). It loses a short bracketed bit at its end and never keeps an unpaired bracket
  // (Sujan, 20 Nov 2026): "SLOVENIA [o] shad" and "SLOVENIA [o] janFP~" share "SLOVENIA [o]", which read "SLOVENIA [o" up to
  // 0.27.3 (the separators at the ends went, the "]" with them) and reads SLOVENIA. Only ( ) [ ] { } are brackets, so
  // "roccat > Niko K. <NASU>" keeps roccat.
  const cleanTag = (raw) => {
    let s = raw.trim();
    const cut = s.replace(/\s*[[({][^[\](){}]{0,4}[\])}][\s\W]*$/, ''); // a bracketed bit of 4 letters or fewer at its end
    if (/[A-Za-z0-9]/.test(cut)) s = cut;
    const open = [], close = [];
    for (let i = 0; i < s.length; i++) { if ('[({'.includes(s[i])) open.push(i); else if (')]}'.includes(s[i])) { if (open.length) open.pop(); else close.push(i); } }
    if (open.length) s = s.slice(0, open[0]); // an opening bracket with no closing one after it: cut there
    const inner = close.filter((i) => i < s.length && /[A-Za-z0-9]/.test(s.slice(i + 1)));
    if (inner.length) s = s.slice(inner[inner.length - 1] + 1); // a closing one with none before it and text after it: cut up to it
    return s.replace(/^[\s\W]+|[\s\W]+$/g, '').trim();
  };
  const tagName = (g) => {
    const names = g.map((pid) => pl[pid].name);
    const tryAffix = (pre) => {
      const best = {};
      for (const nm of names) for (let L = 3; L <= Math.min(20, nm.length - 1); L++) {
        const a = pre ? nm.slice(0, L) : nm.slice(-L);
        best[a] = (best[a] || 0) + 1;
      }
      let top = null;
      for (const a in best) if (best[a] >= Math.max(3, Math.ceil(names.length * 0.6)) && (!top || a.length > top.length)) top = a;
      if (!top) return null;
      // (Sujan, 2 Dec 2026, from where the tags sit in the 206 teams of the test demos and five new ones) an opening bracket
      // at the very start that doesn't close inside the shared start is the bracket around tag and name: TyLoo.raw's
      // "[TYLOORAW.VIRGO]" (Global Challenge Shanghai 2010) and fnatic's "[fnaticMSI.Xizt]" (DreamHack Summer 2011) read
      // TYLOORAW and fnaticMSI; up to 0.28.10 cleanTag cut the tag at that bracket, leaving nothing
      let raw = top.trim();
      if (pre && /^[[({]/.test(raw) && !/[\])}]/.test(raw.slice(1))) raw = raw.slice(1);
      const tag = cleanTag(raw);
      // the end the names share is a team only when it's a known team ("@mymTw.com" reads mTw): in every other team it's a
      // sponsor or a note (" /A/", "ZOWiE", "[rip.cyx]"), and TyLoo.raw's "]misscyx" read "misscyx" up to 0.28.10
      if (!pre && !knownTeam(tag)) return null;
      return tag;
    };
    const a = tryAffix(true) || tryAffix(false);
    if (!a || a.length < 2) return null;
    // a tag holding a web address (a part ending in .se, .com, .net and the like) isn't a team's name: after the known teams
    // ("@mymTw.com" reads mTw), the file name's team takes its place (Sujan, 20 Nov 2026: dAT team's "dt.REASPEL.se", IOL
    // Final4 2011, reads Dateam, as up to 0.27.3)
    return knownTeam(a) || (WEB_ADDRESS.test(a) ? null : a);
  };
  const saved = ls.get('names:' + demoKey()) || [];
  const fromFile = teamsFromFileName(D.fileName, teams.map((g) => g.map((pid) => pl[pid].name)));
  // the admin's text (Sujan, 8 Nov 2026; after the tags and the file name since 0.27.4): ESWC's AdminBot names both teams
  // with their sides, "1st Warmup - Fnatic(CT) vs mousesports(T)", so the team with most players on CT then is the one
  // it names CT. Its names go through the known teams ("Navi" reads Natus Vincere, "mTw.dk" mTw).
  const fromAdmin = (() => {
    for (const n of D.notes || []) {
      const m = /Warmup - (.+?)\((CT|T)\) vs (.+?)\((CT|T)\)/.exec(n.s || '');
      if (!m || m[2] === m[4]) continue;
      const onCT = [0, 0];
      for (const e in D.slots) { const sd = Math.abs(D.slots[e][idxAt(n.t) * S + 5]), ti = teamOf[personAt(+e, n.t)]; if (sd && ti != null) onCT[ti] += sd === 2 ? 1 : -1; }
      if (onCT[0] === onCT[1]) continue;
      const nm = (raw) => { const r = raw.trim().replace(/[^A-Za-z0-9]+$/, ''); return knownTeam(r) || r; };
      const ct = nm(m[2] === 'CT' ? m[1] : m[3]), t = nm(m[2] === 'CT' ? m[3] : m[1]);
      return onCT[0] > onCT[1] ? [ct, t] : [t, ct];
    }
    return [null, null];
  })();
  // Each team's name (Sujan, 20 Nov 2026; up to 0.27.3 the file name came first, then the admin's text, then the tags): the
  // tag its players share, through the known teams; else the file name's team; else the admin's text; else Team 1 or Team 2.
  // A name typed in the header (saved) comes before them all.
  const tnames = [0, 1].map((i) => saved[i] || tagName(teams[i]) || fromFile[i] || fromAdmin[i] || 'Team ' + (i + 1));

  // per round: which team was T; winner team; running score
  let sc, played, after16, wonAt;
  const live0 = rounds.map((r) => r.live);
  const score = (count30) => {
  sc = [0, 0]; played = 0; after16 = null; wonAt = null;
  rounds.forEach((r, i) => { r.live = live0[i]; r.afterMatch = false; });
  for (const r of rounds) {
    r.scoreBefore = sc.slice();
    if (!r.live) {
      // a round played after the match was won: its winning team, for the Rounds tab
      if (r.afterMatch && r.sides && r.winner) {
        let v = [0, 0]; for (const pid in r.sides) if (teamOf[pid] != null) v[teamOf[pid]] += r.sides[pid] === 1 ? 1 : -1;
        r.tTeam = v[0] >= v[1] ? 0 : 1; r.winTeam = r.winner === 'T' ? r.tTeam : 1 - r.tTeam;
      }
      continue;
    }
    let tVotes = [0, 0];
    for (const pid in r.sides) if (teamOf[pid] != null) tVotes[teamOf[pid]] += r.sides[pid] === 1 ? 1 : -1;
    r.tTeam = tVotes[0] >= tVotes[1] ? 0 : 1;
    if (r.winner) { r.winTeam = r.winner === 'T' ? r.tTeam : 1 - r.tTeam; sc[r.winTeam]++; }
    r.scoreAfter = sc.slice();
    // The match is over once a team has won it: 16 with the other on 14 or less, or, from 15:15, an overtime
    // won (MR3: 19 with the other on 17 or less, then 22 and 20, and so on). Servers often play on (the iFNG FX
    // vs fnatic Dust2 demo plays a 30th round after FX reach 16:13); by default those rounds don't count. Some
    // events played all 30 rounds and counted them (fnatic vs EG, EM3 Global Finals 2009: 17:13), so a demo
    // can be set to count them, up to round 30 (remembered per demo; never affects overtime).
    played++;
    const hi = Math.max(sc[0], sc[1]), lo = Math.min(sc[0], sc[1]);
    const regWin = played <= 30 && hi >= 16 && lo <= 14, otWin = hi > 16 && (hi - 16) % 3 === 0 && lo <= hi - 2 && played > 30;
    if (regWin && !after16) after16 = { team: sc[0] > sc[1] ? 0 : 1, score: sc.slice(), at: r };
    const stop = count30 && after16 && played < 30 && !otWin ? false : (regWin || otWin || (count30 && after16 && played >= 30));
    if (stop) {
      if (!wonAt) wonAt = r;
      for (const x of rounds) if (x.start > r.start && x.live) { x.live = false; x.afterMatch = true; }
    }
  }
  };
  // Count them: what the player chose for this demo, or by itself when the teams played on to round 30 (Sujan, 8 Nov
  // 2026: IEM4's group stage played all 30 rounds and counted them; mousesports vs mTw, Inferno, joined, read 16:8 in
  // 24 where the result is 19-11). At least 4 rounds after the 16th win, every one with a winner and 3 or more kills,
  // and the last of them the 30th: a server that plays on after the match plays a round or two (iFNG FX vs fnatic, Dust2:
  // a 30th round after 16:13, confirmed 16:13), and fewer rounds than that leaves fnatic vs EG, Dust2, EM3 Global
  // Finals 2009 at its confirmed 11:16 (3 rounds after it). Count them or Stop at 16 overrides it, per demo.
  const chosen30 = ls.get('count30:' + demoKey());
  let count30 = chosen30 === true, auto30 = false;
  score(count30);
  if (chosen30 == null && after16) {
    const rest = rounds.filter((x) => x.afterMatch && x.start > after16.at.start);
    if (rest.length >= 4 && played + rest.length === 30 && rest.every((x) => x.winner && x.kills.length >= 3)) { auto30 = true; count30 = true; score(true); }
  }
  if (after16) after16.extra = rounds.filter((x) => x.start > after16.at.start && (x.afterMatch || x.live) && x.kills.length).length;
  liveR = rounds.filter((r) => r.live);
  // live numbering
  let ln = 0; for (const r of rounds) if (r.live) r.ln = ++ln;

  // regulation length: MR15 (30 rounds) unless the match clearly ended as MR12
  const maxSc = Math.max(sc[0], sc[1]);
  const reg = (liveR.length <= 24 && maxSc === 13) ? 24 : 30;
  for (const r of liveR) r.ot = r.ln > reg;

  // wallbang candidates are filled in once the map geometry is loaded (3D stage)
  // grenades: keep only ones that actually flew
  const nades = D.nades.filter((g) => {
    const p = g.pts; const L = p.length;
    if (L < 8) return false;
    const dx = p[L - 3] - p[1], dy = p[L - 2] - p[2];
    return Math.hypot(dx, dy) > 64;
  }).map((g) => {
    const p = g.pts; let stop = p[p.length - 4];
    // time the grenade came to rest (smoke keeps existing while it smokes)
    for (let i = 4; i < p.length; i += 4) { if (Math.hypot(p[i + 1] - p[i - 3], p[i + 2] - p[i - 2]) < 0.5) { stop = p[i]; break; } }
    return { type: g.type, pts: p, t0: p[0], t1: p[p.length - 4], stop };
  });
  addNadesFromEvents(nades);

  // bounds for the no-overview fallback
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const e in D.slots) { const a = D.slots[e]; for (let i = 0; i < a.length; i += S * 10) { if (isNaN(a[i])) continue; x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } }
  // no position in the whole demo (cut off before anyone moved): a whole map's square, so the scale stays above 0. Up to 0.28.14
  // it came out negative, and draw()'s grid went backwards for ever: the page froze before the can't-play card
  if (x1 < x0) { x0 = y0 = -4096; x1 = y1 = 4096; }
  const k = Math.min(960 / (x1 - x0 || 1), 700 / (y1 - y0 || 1));
  const bounds = { x0, y1, k, px: (1024 - (x1 - x0) * k) / 2, py: (768 - (y1 - y0) * k) / 2 };

  M = { idxAt, pl, rounds, liveR, teams, teamOf, tnames, joins, refusedJoins: refused, nades, bounds, reg, hasOT: liveR.some((r) => r.ot), personAt, slotOf, specs, wbs: [], after16: after16 && after16.extra ? after16 : null, count30, auto30, wonAt: wonAt || (after16 && after16.at) || null };
  buildShort();
  findSkips();
}
