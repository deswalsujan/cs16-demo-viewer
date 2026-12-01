// ---------------- sniper zoom ----------------
// HLTV demos don't record whether a player is zoomed in. They do record the zoom click sound the game
// plays on every right-click with a sniper rifle, with the time and the player, so the zoom is rebuilt
// from those clicks, using the game's own rules (checked against the Tuscan and Dust2 demos):
//   - each click steps the zoom: none -> 1x -> 2x -> none
//   - an AWP or Scout shot drops the zoom while the bolt cycles, then it comes back by itself at the same level
//   - switching weapons, dying and a new round drop the zoom
//   - moving faster than the gun allows scoped, after the scope came back by itself, means it never did (0.28.3, below)
// Clicks are stamped to the demo's snapshot, about a tenth of a second.
const SNIPERS = {
  awp: { fov: [90, 40, 10], bolt: 1.45 },
  scout: { fov: [90, 40, 15], bolt: 1.25 },
  g3sg1: { fov: [90, 40, 15], bolt: 0 },
  sg550: { fov: [90, 40, 15], bolt: 0 },
};
// A zoom-in and its shot can land in the same snapshot; the scope then shows for this long before the
// shot, and stays for this long after it, so the moment is visible instead of lasting zero frames.
const SCOPE_MIN_SHOW = 0.1;
// The speed rule (0.28.3; Sujan, 28 Nov 2026): scoped, an AWP, G3SG1 or SG550 moves at 150 units/s at most and a Scout at
// 220 (ReGameDLL's GetMaxSpeed; 210 and 260 unscoped), so a player who moves faster on the ground over half a second isn't
// scoped, whatever the clicks say. That's how a quick-switch too fast for the snapshots shows, the weapon away and back
// between two of them: the scope that comes back by itself after the bolt never did (SK vs Na`Vi, Train, DreamHack Winter
// 2011, R25 0:46, markeloff; Sujan, from his POV). Only for that scope: one he clicked open stays (on the 88 test demos a
// player who just scoped in while running read up to 190 units/s for a moment, and warm-ups on some servers let scoped
// players run at 210). Counted from FAST_SETTLE after the scope came back (he slows down), with FAST_MARGIN for the
// snapshots' timing (they read 3 to 5% high), on the ground: his height within FAST_ARC of a straight line across the
// half second, which lets slopes and stairs through and keeps jumps out; a step faster than FAST_GLITCH is a jump in the
// recording, not running (Virtus.pro vs ALTERNATE aTTaX, Inferno, EM II, R20: 974 to 1,488).
const SCOPED_SPEED = { awp: 150, g3sg1: 150, sg550: 150, scout: 220 };
const FAST_WIN = 0.5, FAST_MARGIN = 1.12, FAST_SETTLE = 0.25, FAST_ARC = 12, FAST_GLITCH = 500;
let ZOOM = {}; // slot -> { pts: [time, level, ...] }
function buildZoom() {
  ZOOM = {};
  if (!D || !M) return;
  const zids = new Set(Object.keys(D.sounds || {}).filter((k) => /(^|\/)weapons\/zoom\.wav$/i.test(String(D.sounds[k]).replace(/\\/g, '/'))).map(Number));
  const S = D.stride, times = D.times, ev = [];
  // order at the same moment: reset (0), weapon change (1), too fast to be scoped (1.5), click (2), shot (3)
  const sn = D.snds || [];
  for (let i = 0; i < sn.length; i += 10) if (zids.has(sn[i + 1])) ev.push([sn[i], sn[i + 2], 2]);
  const sh = fxShots(); // the fire events, and the AWP and Scout shots of the body animation in a demo that lost them (0.27.5)
  for (let i = 0; i < sh.length; i += 4) { const n = eventName(sh[i + 2]); if (SNIPERS[n]) ev.push([sh[i], sh[i + 1], 3, n]); }
  const capOf = {}; // model index -> the gun's scoped top speed, or 0
  for (const e in D.slots) {
    const a = D.slots[e]; let w = -1, alive = false;
    for (let i = 0; i < times.length; i++) {
      const wi = a[i * S + 6], st = a[i * S + 5];
      if (wi !== w) { w = wi; ev.push([times[i], +e, 1, weaponShort(D.models[wi])]); }
      if ((st > 0) !== alive) { alive = st > 0; if (!alive) ev.push([times[i], +e, 0]); }
      // moving faster than his gun allows scoped, over the half second up to this snapshot (the speed rule above)
      const cap = capOf[wi] ?? (capOf[wi] = SCOPED_SPEED[weaponShort(D.models[wi])] || 0);
      if (!cap || !(st > 0)) continue;
      let j = i; while (j > 0 && times[i] - times[j - 1] <= FAST_WIN) j--;
      const dt = times[i] - times[j]; if (dt < FAST_WIN * 0.6) continue;
      const z0 = a[j * S + 2], z1 = a[i * S + 2]; let L = 0, ok = true;
      for (let k = j + 1; k <= i && ok; k++) {
        if (a[k * S + 6] !== wi || !(a[k * S + 5] > 0)) ok = false;
        const step = Math.hypot(a[k * S] - a[(k - 1) * S], a[k * S + 1] - a[(k - 1) * S + 1]); L += step;
        if (step > FAST_GLITCH * (times[k] - times[k - 1]) || Math.abs(a[k * S + 2] - (z0 + (z1 - z0) * (times[k] - times[j]) / dt)) > FAST_ARC) ok = false;
      }
      if (ok && L / dt > cap * FAST_MARGIN) ev.push([times[i], +e, 1.5, times[j]]);
    }
    for (const r of M.rounds) ev.push([r.start, +e, 0]);
  }
  ev.sort((x, y) => x[0] - y[0] || x[2] - y[2]);
  const st = {};
  for (const [t, e, kind, extra] of ev) {
    // since: when the level last changed; fromResume: where in pts the scope came back by itself, while it's the level now
    const z = st[e] || (st[e] = { lvl: 0, w: '', resumeAt: null, resumeLvl: 0, inAt: null, inIdx: -1, since: -Infinity, fromResume: -1 });
    const Z = ZOOM[e] || (ZOOM[e] = { pts: [] });
    const set = (time, lvl) => { if (lvl === z.lvl) return; z.lvl = lvl; z.since = time; z.fromResume = -1; Z.pts.push(time, lvl); };
    if (z.resumeAt != null && z.resumeAt <= t) { const n = Z.pts.length; set(z.resumeAt, z.resumeLvl); if (Z.pts.length > n) z.fromResume = n; z.resumeAt = null; z.inAt = null; }
    if (kind === 0) { set(t, 0); z.resumeAt = null; z.inAt = null; }
    else if (kind === 1) { z.w = extra; set(t, 0); z.resumeAt = null; z.inAt = null; }
    else if (kind === 1.5) {
      // too fast to be scoped, settled from FAST_SETTLE after it came back by itself: it never did (a quick-switch between
      // two snapshots), so the scope stays closed from the shot
      if (z.lvl === 0 || z.fromResume < 0 || z.fromResume !== Z.pts.length - 2 || extra < z.since + FAST_SETTLE) continue;
      Z.pts.length = z.fromResume; z.lvl = 0; z.since = Z.pts.length ? Z.pts[Z.pts.length - 2] : -Infinity; z.fromResume = -1; z.inAt = null;
    } else if (kind === 2) {
      if (!SNIPERS[z.w]) continue;
      let base = z.lvl;
      if (z.resumeAt != null) { base = z.resumeLvl; z.resumeAt = null; }
      const next = (base + 1) % 3;
      if (base === 0 && next > 0) { z.inAt = t; z.inIdx = Z.pts.length; } else if (next === 0) z.inAt = null;
      set(t, next);
    } else {
      const W = SNIPERS[extra]; if (!W) continue;
      if (z.lvl > 0) {
        // a zoom-in in the same snapshot as the shot: show the scope a moment before the shot
        if (z.inAt != null && t - z.inAt < SCOPE_MIN_SHOW && Z.pts[z.inIdx] === z.inAt) {
          const prev = z.inIdx >= 2 ? Z.pts[z.inIdx - 2] : -Infinity;
          Z.pts[z.inIdx] = Math.max(prev + 0.001, t - SCOPE_MIN_SHOW);
        }
        if (W.bolt) { z.resumeLvl = z.lvl; z.resumeAt = t + W.bolt; set(t + SCOPE_MIN_SHOW, 0); z.inAt = null; }
      }
    }
  }
  for (const e in st) { const z = st[e]; if (z.resumeAt != null) { ZOOM[e].pts.push(z.resumeAt, z.resumeLvl); } }
}
// zoom level (0 none, 1, 2) of a player at time t
function zoomLevel(e, t) {
  const Z = ZOOM[e]; if (!Z || !Z.pts.length) return 0;
  const p = Z.pts; let lo = 0, hi = p.length / 2 - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (p[m * 2] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r < 0 ? 0 : p[r * 2 + 1];
}

// ---------------- the eye's height ----------------
// How high a player's eye is over his origin (the game's view_ofs), which HLTV doesn't record (0.28.5; Sujan, 1 Dec 2026,
// item 2 of tests/logs/feedback-2026-12-01.md): 17 standing and 12 ducked (ReGameDLL pm_shared.h, PM_VEC_VIEW and
// PM_VEC_DUCK_VIEW). A crouch on the ground takes TIME_TO_DUCK, 0.4 s: meanwhile the player keeps the standing hull and
// origin and his eye sinks along a spline, view_ofs = (12 - 18) f + 17 (1 - f), f = 3x² - 2x³ for x the time since he pressed
// duck over 0.4 s (PM_Duck and PM_SplineFraction, pm_shared.cpp); then the ducked hull (usehull 1, which HLTV does record) and
// the origin 18 lower. So the 0.4 s before a snapshot that first shows him ducked, with his origin about 18 lower than the one
// before, had the eye sinking; the crouch is taken to end at that snapshot, the latest it can, so the eye is never put lower
// than it was. A crouch in the air (PM_Duck: onground -1) ends at once, with no drop, and one let go of before it ended
// leaves no trace. mal on tK (Lunatic-Hai vs wNv, Inferno, 1 Jul 2006, R12 0:55): his eye 190 at the kill, not 213. On the
// 92 test demos, of 205,125 snapshots that first show a player ducked, 37,275 have his origin 18 lower (to the unit) and 37,255 no
// height change in the stretch before (on the ground); the drops of 3 to 16 units are crouch-jumps, falling. So a crouch on
// the ground is one whose origin dropped 14 to 22 units with at most 3 units of height change in the stretch before.
const DUCK_TIME = 0.4, DUCK_DROP = [14, 22], DUCK_STILL = 3;
// a: the player's samples, tt: their times, i: the snapshot at or before t
function eyeOfs(a, tt, i, t) {
  const S = D.stride, o = i * S;
  if (!a || isNaN(a[o])) return 17;
  if (a[o + 7]) return 12;
  for (let k = i + 1; k < tt.length && tt[k] - t < DUCK_TIME; k++) {
    const q = k * S;
    if (isNaN(a[q]) || a[q + 5] !== a[o + 5]) break;
    if (!a[q + 7]) continue;
    const drop = a[q - S + 2] - a[q + 2], before = k >= 2 && !isNaN(a[q - 2 * S]) ? a[q - 2 * S + 2] - a[q - S + 2] : 0;
    if (drop < DUCK_DROP[0] || drop > DUCK_DROP[1] || Math.abs(before) > DUCK_STILL) break;
    const x = Math.min(1, Math.max(0, (t - tt[k] + DUCK_TIME) / DUCK_TIME));
    return 17 - 23 * x * x * (3 - 2 * x);
  }
  return 17;
}
// the killer's eye at the killing shot: at his position there (k.kpos, the snapshot at k.tPos or the kill; for a kill placed
// at the death between two snapshots, 0.28.6, his eye on the crouch's curve at that moment)
function killEye(k) {
  const tP = k.tPos != null ? k.tPos : k.t, tt = D.times;
  let lo = 0, hi = tt.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (tt[m] <= tP + 1e-4) lo = m; else hi = m - 1; }
  const ofs = k.kduck ? 12 : eyeOfs(D.slots[k.killer], tt, lo, k.retimed === 'death' ? tP : tt[lo]);
  return [k.kpos[0], k.kpos[1], k.kpos[2] + ofs];
}
// the eye's height for the 3D view, at time t between snapshots: s is playerState(e, t). In the stretch that ends at the
// snapshot showing him ducked, his origin (s.z) already sinks the 18 units between the two, so the eye goes from its height
// at the snapshot before to the ducked eye there.
function eyeZAt(e, t, s) {
  const a = D.slots[e]; if (!a || s.duck) return s.z + (s.duck ? 12 : 17);
  const tt = evenTimes(), i = evenIdx(tt, t), j = i + 1, S = D.stride;
  if (j < tt.length && a[j * S + 7] && !a[i * S + 7] && tt[j] > tt[i]) {
    const o0 = eyeOfs(a, tt, i, tt[i]), f = Math.min(1, Math.max(0, (t - tt[i]) / (tt[j] - tt[i])));
    return s.z + o0 + (12 - o0) * f;
  }
  return s.z + eyeOfs(a, tt, i, t);
}

// Player health over time (HLTV sends it to spectators whenever it changes)
let hpIdx = null;
function buildHp() {
  hpIdx = {};
  const h = D.hp || [];
  for (const e in D.slots) hpIdx[e] = [];
  for (let i = 0; i < h.length; i += 3) {
    const t = h[i], e = h[i + 1], v = h[i + 2];
    if (e === 0) { for (const k in hpIdx) hpIdx[k].push(t, v); }
    else if (hpIdx[e]) hpIdx[e].push(t, v);
  }
  // POV mode: teammates' health, which the server sends the recording player (HealthInfo; opponents' it hides). For
  // the labels only: D.hp, which the damage and skip finders read, stays as HLTV sent it (none in a POV demo)
  const hi = D.povOn ? D.hpInfo || [] : [];
  for (let i = 0; i < hi.length; i += 3) if (hpIdx[hi[i + 1]]) hpIdx[hi[i + 1]].push(hi[i], hi[i + 2]);
  // and his own, as his HUD showed it (the Health message; Sujan, 10 Nov 2026): HealthInfo is about his teammates, so
  // up to 0.26.27 his own row in the Tab scoreboard was blank on a server that sends none (the GP Tourney's)
  const rec = D.serverInfo ? D.serverInfo.playerIndex + 1 : null, own = D.povOn && D.hud ? D.hud.hp : null;
  if (own && own.length && hpIdx[rec]) hpIdx[rec] = Array.from(own);
}
// The C4 backpack (T) or defusal kit (CT) a player carries: the body value the game sets on the player (0.17.0)
let packIdx = null;
function buildPack() {
  packIdx = {};
  const h = D.pack || [];
  for (let i = 0; i < h.length; i += 3) (packIdx[h[i + 1]] || (packIdx[h[i + 1]] = [])).push(h[i], h[i + 2]);
}
function packAt(e, t) {
  const a = packIdx && packIdx[e]; if (!a || !a.length) return 0;
  let lo = 0, hi = a.length / 2 - 1, res = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (a[mid * 2] <= t) { res = mid; lo = mid + 1; } else hi = mid - 1; }
  return res < 0 ? 0 : a[res * 2 + 1];
}
// Latency for the Tab scoreboard (0.26.30, Sujan, 11 Nov 2026), from svc_pings (D.pings: time, slot, ms, each change):
// the last value at or before t, so between a POV demo's Tab holds the one from his last hold, and none before his first.
// Built with buildPack, once a demo opens.
let pingIdx = null;
function buildPings() {
  pingIdx = {};
  const h = D.pings || [];
  for (let i = 0; i < h.length; i += 3) (pingIdx[h[i + 1]] || (pingIdx[h[i + 1]] = [])).push(h[i], h[i + 2]);
}
function pingAt(e, t) {
  const a = pingIdx && pingIdx[e]; if (!a || !a.length) return null;
  let lo = 0, hi = a.length / 2 - 1, res = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (a[mid * 2] <= t) { res = mid; lo = mid + 1; } else hi = mid - 1; }
  return res < 0 ? null : a[res * 2 + 1];
}
function hpAt(e, t) {
  const a = hpIdx && hpIdx[e]; if (!a || !a.length) return null;
  let lo = 0, hi = a.length / 2 - 1, res = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (a[mid * 2] <= t) { res = mid; lo = mid + 1; } else hi = mid - 1; }
  if (res < 0) return null;
  const r = roundAt(t);
  if (r && a[res * 2] < r.start - 0.5) return 100; // new round, nobody hurt yet
  return a[res * 2 + 1];
}

// ---- HLTV slow motion ----
// HLTV's director slowed some broadcasts to half speed for a few seconds around a kill (svc_timescale 0.5:
// 21 times in FX vs Lions, Nuke, DreamHack Winter 2010; 28 in Sweden vs Norway, Dust2, ASUS ENC 2010). Inside
// those stretches the demo's clock runs 1 / value times faster than the game's: a snapshot every 0.2 s of
// demo time for 0.1 s of game (checked against the demo's own game clock, svc_time). Playback runs through
// them that much faster, so the match plays at real speed (Sujan, 14 Oct 2026), and the round and C4 timers
// count game time, as the game's do. The timeline and "demo time" stay on the demo's clock.
function slowAt(t) { const L = D && D.slow; if (L) for (const s of L) { if (t < s[0]) break; if (t < s[1]) return s[2]; } return 1; }
function gameTime(t) { let g = t; const L = D && D.slow; if (L) for (const [a, b, v] of L) { if (a >= t) break; g -= (Math.min(t, b) - a) * (1 - v); } return g; }
const gameSpan = (a, b) => gameTime(b) - gameTime(a);
// The round and C4 timers stand still while the server is paused, as the game's do (0.26.5): inside each stretch where
// the demo's clock ran on and the server's didn't (D.stops, from the reader), only the server's own seconds count. The
// rest of the viewer (playback, the skip finder, the centre messages) keeps gameSpan.
function clockSpan(a, b) {
  let s = gameSpan(a, b);
  for (const [x, y, g] of (D && D.stops) || []) {
    if (x >= b) break;
    const p = Math.max(a, x), q = Math.min(b, y);
    if (q > p) s -= gameSpan(p, q) - (q - p) * g / (y - x);
  }
  return s;
}

// The in-game round timer: freeze time counting down, then the round time counting down.
// After a plant, two readings. The lists (Kills, Wallbangs, Copy list, the timeline's hover) give the time since
// the plant ("C4 0:15"), which places a kill in the bomb's 35 s. The timer above the view (countdown = true)
// counts down from 0:35 to 0:00 as the game does, holds 0:00 from the explosion until the next round, and stops
// where it was when the bomb is defused (Sujan, 15 Oct 2026). 35 s is the fuse in every demo measured (118 of 125
// bombs in 47 demos took 35.1 to 35.5 s of game time, the other 7 went off early at a skip; 0.20.0). The game's own
// default, mp_c4timer in ReGameDLL game.cpp, is 45, so a server left on the default would read wrong.
const C4_FUSE = 35;
function c4Countdown(plant, r, t) {
  const end = (re) => D.centre.find((c) => c.t >= plant.t && c.t <= r.end + 0.5 && re.test(c.s));
  const boom = end(/Target_Bombed/), defused = end(/Bomb_Defused/);
  if (boom && t >= boom.t) return 0;
  const stop = defused && t >= defused.t ? defused.t : t;
  return Math.max(0, Math.floor(C4_FUSE - clockSpan(plant.t, stop) + 0.001));
}
function clockAt(t, countdown) {
  const r = roundAt(t);
  if (!r || !D.roundTimes) return null;
  let rt = null;
  for (const x of D.roundTimes) { if (x.t > t + 0.001) break; if (x.t >= r.start - 1) rt = x; }
  if (!rt) return null;
  const freeze = Math.abs(rt.t - r.start) < 1 && D.roundTimes.some((x) => x.t > rt.t && x.t < r.end + 0.5);
  const plant = D.bomb.find((b) => b.type === 'plantpos' && b.t >= r.start && b.t <= r.end);
  if (plant && t >= plant.t) return { text: 'C4 ' + fmt(countdown ? c4Countdown(plant, r, t) : clockSpan(plant.t, t)), phase: 'bomb' };
  const rem = Math.max(0, Math.floor(rt.secs - clockSpan(rt.t, t) + 0.001));
  return { text: (freeze ? 'freeze ' : '') + fmt(rem), phase: freeze ? 'freeze' : 'round' };
}
const clockText = (t, countdown) => { const c = clockAt(t, countdown); return c ? c.text : ''; };
// the round timer in the narrow time cell of the Kills and Wallbangs lists: "C4 0:16" stays in one piece, and
// "freeze 0:15" goes on two lines, since in one it ran into the gun icon beside it (Sujan, 23 Oct 2026)
// A kill that lands on a skip across a round restart belongs to the round it ended, but at that instant the next
// round's freeze time has begun ("R23 freeze 0:15" for minet on dennis, mTw vs Lions, Nuke, DreamHack Summer 2011):
// its timer is the round's own, as last recorded before the skip (23 Oct 2026)
const killClock = (t) => clockText(M && M.skipRestart && M.skipRestart.some((st) => Math.abs(st - t) < 0.06) ? t - 0.05 : t);
// One shape for a moment in the lists and tooltips (UI review, item 3, 17 Nov 2026): "R23 1:18", "R23 C4 0:16" after the
// plant, the round's number only in a round that counts; the demo time on hover and in Copy list. Up to then the Wallbangs
// list had the round, the timer and the demo time on three lines, the Kills list the timer alone.
const roundTime = (t) => { const r = roundAt(t); return (r && r.live ? 'R' + r.ln + ' ' : '') + killClock(t); };
// in a list's time cell: "C4 0:16" and "freeze 0:15" never split, the round's number goes above them when the cell is narrow
const cellClock = (t) => { const r = roundAt(t); return `${r && r.live ? `<span class="nw">R${r.ln}</span> ` : ''}<span class="nw">${killClock(t)}</span>`; };
const demoTip = (t) => `Demo time ${fmt(t - D.start)}`;
// ---- team names ----
// Well-known CS 1.6 team names, keyed by how they tend to appear in demo file names and clan tags.
const KNOWN_TEAMS = {
  navi: 'Natus Vincere', natusvincere: 'Natus Vincere', fx: 'Frag eXecutors', fragexecutors: 'Frag eXecutors',
  mtw: 'mTw', sk: 'SK Gaming', skgaming: 'SK Gaming', nip: 'Ninjas in Pyjamas', fnatic: 'fnatic', mouz: 'mousesports',
  mousesports: 'mousesports', m5: 'Moscow Five', moscow5: 'Moscow Five', moscowfive: 'Moscow Five', eg: 'Evil Geniuses',
  evilgeniuses: 'Evil Geniuses', col: 'compLexity', complexity: 'compLexity', mym: 'MeetYourMakers', meetyourmakers: 'MeetYourMakers',
  esc: 'ESC Gaming', again: 'AGAiN', wemadefox: 'WeMadeFox', wmf: 'WeMadeFox', estro: 'eSTRO', vg: 'Virtus.pro', virtuspro: 'Virtus.pro',
  vp: 'Virtus.pro', pentagram: 'Pentagram', h2k: 'H2k', alternate: 'ALTERNATE aTTaX', attax: 'ALTERNATE aTTaX', winfakt: 'WinFakt',
  checksix: 'Check-Six', lions: 'LIONS', lionsesport: 'LIONS e-Sport', zantwerpaces: 'Z-Antwerp Aces', dignitas: 'Team Dignitas',
  wicked: 'Wicked', ksp: 'KSP', lions_e_sport: 'LIONS e-Sport', mortal: 'Mortal Teamwork', aaa: 'against All authority',
  essential: 'eSsential', vs: null,
  // spellings fixed 8 Nov 2026 (Sujan): "MEET LUq, YOUR MAKER" and the rest of MeetYourMakers' joke tag at EM3 2009
  // (the spelling of Wikipedia's page; Liquipedia writes Meet Your Makers); Sweden's tag at ASUS ENC 2010 (Liquipedia's
  // ENC 2010 page: Sweden); eSahara as EsportsEarnings and GosuGamers write it
  meet: 'MeetYourMakers', swiiiiideeeen: 'Sweden', esahara: 'eSahara',
  // Sujan, 20 Nov 2026, with the shared tag first: mTw's players wrote "@mymTw.com" (FX vs mTw, Xperia Play 2011), SK's
  // "SKWEDEN" at WCG 2008 (SK vs eSTRO), ATE Gaming's "A+e.gaming |" (WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010)
  mymtw: 'mTw', skweden: 'SK Gaming', aegaming: 'ATE Gaming',
  // Sujan, 2 Dec 2026: TyLoo and its second team, the players' "tyloo" and "[TYLOORAW." (Global Challenge Shanghai 2010);
  // TyLoo as EsportsEarnings writes it, TyLoo.raw with .raw as EsportsEarnings and HLTV.org's news write it (Sujan,
  // 2 Dec 2026). Both entries are
  // needed: with tyloo alone, TYLOORAW would read TyLoo (a known team's name of 4 letters or more at a tag's start)
  tyloo: 'TyLoo', tylooraw: 'TyLoo.raw',
};
const norm = (x) => (x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// a web address in a clan tag: a part ending in a dot and a top-level domain ("dt.REASPEL.se", "mymTw.com"); such a tag isn't
// taken as a team's name unless it's a known team's (Sujan, 20 Nov 2026; tagName in src/ui/match.js)
const WEB_ADDRESS = /[A-Za-z0-9-]\.(com|net|org|info|biz|eu|tv|gg|de|dk|se|no|fi|is|ru|ua|by|kz|pl|cz|sk|hu|ro|bg|lt|lv|ee|nl|be|fr|uk|ie|it|es|pt|at|ch|gr|tr|il|cn|kr|jp|us|ca|au|nz|br|ar)(?![A-Za-z0-9])/i;
// A shared clan tag looked up in the known teams: the whole tag first, then each of its parts, the first part first, so
// "SK.SWE.AMD" and "SK Gaming |" read as SK Gaming, "fnatic.MSI" as fnatic and "KOREA.eSTRO" as eSTRO (any part since 0.27.4,
// the first only up to 0.27.3); then a known team's name of 4 letters or more that the tag starts with, the longest, so
// "fnaticMSI" and "fnaticRC" read as fnatic and "mymTw.com" as mTw (Sujan, 20 Nov 2026). Unknown tags stay as written.
function knownTeam(tag) {
  const whole = norm(tag);
  if (KNOWN_TEAMS[whole]) return KNOWN_TEAMS[whole];
  for (const w of (tag || '').split(/[^A-Za-z0-9]+/)) { const n = norm(w); if (n && KNOWN_TEAMS[n]) return KNOWN_TEAMS[n]; }
  let best = null;
  for (const k in KNOWN_TEAMS) if (KNOWN_TEAMS[k] && k.length >= 4 && whole.startsWith(k) && (!best || k.length > best.length)) best = k;
  return best ? KNOWN_TEAMS[best] : null;
}
const EVENT_WORDS = /^(final|finals|grand|semi|semifinal|quarter|group|bo\d|map\d?|match|part\d?|half\d?|de|cs|auto|hltv|demo|lan|online|playoff|playoffs|upper|lower|round|day\d?)$/i;
function teamsFromFileName(file, rosters) {
  const base = (file || '').replace(/\.dem$/i, '');
  // "a-vs-b", "a_vs_b" or "a.vs.b"
  const vs = /[-_.]vs[-_.]/i.exec(base);
  if (!vs) return [null, null];
  const i = vs.index;
  let left = base.slice(0, i), right = base.slice(i + 4);
  left = left.split(/[_.]/).pop();
  left = left.replace(/^\d+-*/, '');
  const rt = [];
  for (const tok of right.split(/[-_.]/)) { if (!tok || /\d/.test(tok) && rt.length || EVENT_WORDS.test(tok)) break; rt.push(tok); }
  const pretty = (raw) => {
    const n = norm(raw);
    if (KNOWN_TEAMS[n]) return KNOWN_TEAMS[n];
    return raw.split(/[-_]/).map((w) => w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ');
  };
  const A = { raw: left, name: pretty(left) }, B = { raw: rt.join('-'), name: pretty(rt.join('-')) };
  if (!A.raw || !B.raw) return [null, null];
  // which roster does each name belong to? count players whose name contains the team's tag
  const hits = (t, roster) => roster.filter((nm) => { const a = norm(nm); return (norm(t.raw).length >= 2 && a.includes(norm(t.raw))) || a.includes(norm(t.name)); }).length;
  const a0 = hits(A, rosters[0]) + hits(B, rosters[1]), a1 = hits(A, rosters[1]) + hits(B, rosters[0]);
  // a team whose part of the file name runs on past the tag all its players share reads the tag, so the extra words go
  // (Sujan, 8 Nov 2026: "SK_vs_AGAiN_ArbaletEU" read "AGAiN ArbaletEU", ArbaletEU being the event). Names stay full
  // names: a known team keeps its own (Natus Vincere, SK Gaming), never the tag, and a tag that is a known team reads
  // as that team. The players' tags stay in the Tab scoreboard and the kill feed.
  const cut = (t, roster) => {
    const n = norm(t.raw);
    if (KNOWN_TEAMS[n]) return t.name;
    const tag = sharedTags(roster).find((x) => n.startsWith(norm(x)) && n.length > norm(x).length);
    return tag ? knownTeam(tag) || tag : t.name;
  };
  return a1 > a0 ? [cut(B, rosters[0]), cut(A, rosters[1])] : [cut(A, rosters[0]), cut(B, rosters[1])];
}
// The clan tag every name in a team shares, at the start of the names and at their end ("SK|walle", "SK|face": SK;
// "AGAiN  Neo  ZOWiE": AGAiN and ZOWiE), cut back to a separator so a nickname's first letters don't join it, without the
// separators around it. A backquote is part of a tag (Na`Vi). Tags of 2 letters or more; none for fewer than 2 names.
function sharedTags(names) {
  names = (names || []).filter(Boolean);
  if (names.length < 2) return [];
  const sep = (c) => !/[A-Za-z0-9`]/.test(c), m = Math.min(...names.map((x) => x.length));
  let P = 0, Q = 0;
  while (P < m && names.every((x) => x[P] === names[0][P])) P++;
  while (Q < m && names.every((x) => x[x.length - 1 - Q] === names[0][names[0].length - 1 - Q])) Q++;
  let pre = names[0].slice(0, P), suf = names[0].slice(names[0].length - Q);
  if (!names.some((x) => x.length > P && sep(x[P]))) pre = pre.slice(0, Math.max(0, ...[...pre].map((c, i) => (sep(c) ? i + 1 : 0))));
  if (!names.some((x) => x.length > Q && sep(x[x.length - 1 - Q]))) { const j = [...suf].findIndex(sep); suf = j < 0 ? '' : suf.slice(j); }
  const clean = (x) => x.replace(/^[^A-Za-z0-9`]+|[^A-Za-z0-9`]+$/g, '');
  return [clean(pre), clean(suf)].filter((x) => norm(x).length >= 2);
}

// Player stats from the kill feed only (no bonus points for plants or defuses).
// Team kills are not counted as kills. bucket: all | t | ct | ot
function statsFor(bucket, uptoT) {
  const st = {};
  const get = (e) => st[e] || (st[e] = { k: 0, d: 0, hs: 0, tk: 0, rounds: 0 });
  for (const r of M.liveR) {
    if (r.missing) continue; // a round in neither file: counts in the score, not in player stats
    if (bucket === 'ot' && !r.ot) continue;
    if (uptoT != null && r.start > uptoT) break;
    for (const e in r.sides) {
      const side = r.sides[e];
      if (bucket === 't' && side !== 1 || bucket === 'ct' && side !== 2) continue;
      get(e).rounds++;
    }
    for (const k of r.kills) {
      if (uptoT != null && k.t > uptoT) break;
      const ks = r.sides[k.kp], vs = r.sides[k.vp];
      const inK = bucket === 'all' || bucket === 'ot' || (bucket === 't' ? ks === 1 : ks === 2);
      const inV = bucket === 'all' || bucket === 'ot' || (bucket === 't' ? vs === 1 : vs === 2);
      if (inV && k.vp && !k.swap) get(k.vp).d++; // a team-swap suicide isn't a death
      if (k.killer === k.victim || !k.kp) continue;
      if (!inK) continue;
      if (ks && vs && ks === vs) { get(k.kp).tk++; continue; }
      get(k.kp).k++; if (k.hs) get(k.kp).hs++;
    }
  }
  return st;
}
let statBucket = 'all';

// breakables over time, from the demo: model -> [time, visible, time, visible, ...]
let brk = {};
function buildBrk() {
  brk = {};
  const e = D.brushEvents || [];
  for (let i = 0; i < e.length; i += 3) (brk[e[i + 1]] || (brk[e[i + 1]] = [])).push(e[i], e[i + 2]);
}
function brokenAt(model, t) {
  const a = brk[model]; if (!a) return false;
  let v = 1; for (let i = 0; i < a.length; i += 2) { if (a[i] > t) break; v = a[i + 1]; }
  return !v;
}
function brokenSet(t) {
  const s = new Set();
  if (MAP && MAP.breakables) for (const m of MAP.breakables) if (brokenAt(m, t)) s.add(m);
  return s;
}
// doors and other movers over time, from the demo: model -> [time, x, y, z, pitch, yaw, roll, ...]
let bpose = {};
function buildPose() {
  bpose = {};
  const e = D.brushPose || [];
  for (let i = 0; i < e.length; i += 8) (bpose[e[i + 1]] || (bpose[e[i + 1]] = [])).push(e[i], e[i + 2], e[i + 3], e[i + 4], e[i + 5], e[i + 6], e[i + 7]);
}
// where every mover is at time t (only the ones the demo has recorded; the rest stay as the map file has them).
// smooth (the 3D view's drawing, Sujan, 2 Dec 2026): blended between the snapshot before t and the one after, as players
// are, so a door no longer steps at the demo's snapshot rate (about 9 a second in TyLoo.raw vs wNv, Nuke, Global
// Challenge Shanghai 2010); the game blends brush models too (Xash3D's CL_InterpolateModel, cl_bmodelinterp 1). The
// position goes in a straight line, the angles the short way round; no blend across a skip in the recording (more than
// 0.5 s between snapshots) or a jump no mover makes in one snapshot (more than 64 units or 45 degrees: a door put back at
// a round restart). Without smooth, the pose as recorded, which the wallbang finder and its picture check keep, so
// no wallbang label changes.
const POSE_SKIP = 0.5, POSE_JUMP = 64, POSE_TURN = 45;
function poseIdx(a, t) {
  let lo = 0, hi = a.length / 7 - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (a[mid * 7] <= t) lo = mid; else hi = mid - 1; }
  return lo;
}
function posesAt(t, smooth) {
  const out = new Map();
  if (!MAP || !MAP.movers) return out;
  const tm = D && D.times, k = smooth && tm && tm.length > 1 && M && M.idxAt ? M.idxAt(t) : -1;
  const t0 = k >= 0 ? tm[k] : 0, t1 = k >= 0 && k + 1 < tm.length ? tm[k + 1] : null;
  const blend = t1 != null && t1 > t && t >= t0 && t1 - t0 <= POSE_SKIP;
  for (const m of MAP.movers.keys()) {
    const a = bpose[m]; if (!a || a[0] > t) continue;
    const i = poseIdx(a, t), o = i * 7;
    let pos = [a[o + 1], a[o + 2], a[o + 3]], ang = [a[o + 4], a[o + 5], a[o + 6]];
    // the next pose, when the demo recorded it at the snapshot after t: the mover moved between the two
    const q = (i + 1) * 7;
    if (blend && q < a.length && Math.abs(a[q] - t1) < 1e-3) {
      const f = (t - t0) / (t1 - t0), dp = [0, 1, 2].map((j) => a[q + 1 + j] - pos[j]), da = [0, 1, 2].map((j) => ((a[q + 4 + j] - ang[j]) % 360 + 540) % 360 - 180);
      if (Math.hypot(dp[0], dp[1], dp[2]) <= POSE_JUMP && da.every((d) => Math.abs(d) <= POSE_TURN)) {
        pos = pos.map((v, j) => v + dp[j] * f); ang = ang.map((v, j) => v + da[j] * f);
      }
    }
    out.set(m, brushPose(pos, ang));
  }
  return out;
}
// HLTV broadcast audience at time t (from the relay's status updates)
// The score as the game showed it at t (0.28.3; Sujan, 28 Nov 2026), for the spectator bars and the Tab scoreboard: each
// side's latest TeamScore, which the server sends at every round's end and every restart, so in that era it starts again
// from 0 : 0 at halftime and at each overtime half (SK vs Na`Vi, Train, DreamHack Winter 2011: R16 and R31 read CT 0 : T 0).
// The header keeps the match's score. null when the demo has none yet.
function gameScoreAt(t) {
  const L = D.teamScores; if (!L || !L.length) return null;
  let tS = null, ctS = null;
  for (let i = 0; i < L.length && L[i] <= t + 0.001; i += 3) { if (L[i + 1] === 1) tS = L[i + 2]; else ctS = L[i + 2]; }
  return tS == null && ctS == null ? null : { T: tS || 0, CT: ctS || 0 };
}
function viewersAt(t) {
  const v = D.viewers; if (!v || !v.length) return null;
  let res = null;
  for (let i = 0; i < v.length; i += 2) { if (v[i] > t) break; res = v[i + 1]; }
  return res == null ? v[1] : res;
}
// name / team of whoever is in a slot at time t
const nameAt = (slot, t) => { const pid = M.personAt(slot, t); return M.pl[pid] ? M.pl[pid].name : '?'; };
const teamOfSlot = (slot, t) => M.teamOf[M.personAt(slot, t)];

function roundAt(t) {
  let cur = null;
  for (const r of M.rounds) { if (r.start <= t + 0.001) cur = r; else break; }
  return cur;
}
function visibleRounds() { return showAll ? M.rounds.filter((r) => r.dur > 0.5 || r.missing) : M.liveR; }
// the rounds the Rounds tab's switch adds to the list (Show N uncounted rounds, Sujan, 19 Nov 2026): every round shown with it
// on and not without it, where a round played after the match with kills in it is listed either way (renderPane)
function uncountedRounds() {
  const shown = new Set(M.liveR), A = M.after16;
  if (A) for (const r of M.rounds) if (r.afterMatch && r.kills.length && r.start > A.at.start) shown.add(r);
  return M.rounds.filter((r) => (r.dur > 0.5 || r.missing) && !shown.has(r));
}
let showAll = false;
