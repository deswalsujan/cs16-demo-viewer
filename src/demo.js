// Reads a .dem ArrayBuffer and returns a compact match timeline:
// players, sampled positions, kills, rounds, bomb events.
// Message layouts adapted from hlviewer.js (MIT, Stefan Stojkovic).

const DT_BYTE = 1, DT_SHORT = 2, DT_FLOAT = 4, DT_INTEGER = 8, DT_ANGLE = 16,
  DT_TIMEWINDOW_8 = 32, DT_TIMEWINDOW_BIG = 64, DT_STRING = 128, DT_SIGNED = 0x80000000;

// Centre-screen messages the viewer shows (round results, bomb planted, game restarts). Names as the game sends them
// in TextMsg; ReGameDLL sends each with HUD_PRINTCENTER.
const CENTRE_MSGS = new Set(['#Terrorists_Win', '#CTs_Win', '#Round_Draw', '#Target_Bombed', '#Target_Saved', '#Bomb_Defused',
  '#Bomb_Planted', '#Hostages_Not_Rescued', '#All_Hostages_Rescued', '#VIP_Escaped', '#VIP_Assassinated', '#VIP_Not_Escaped',
  '#Terrorists_Escaped', '#CTs_PreventEscape', '#Escaping_Terrorists_Neutralized', '#Game_Commencing', '#Game_will_restart_in']);
// A string's bytes: as UTF-8 when they're valid UTF-8, which is how the game sends players' names, the admin's text and
// chat, and one character per byte (Latin-1) otherwise, as up to 0.26.27, when every string was read that way, so
// "Sτriкy~" read "SÏriÐºy~" (Sujan, 10 Nov 2026). Plain ASCII, nearly every string, takes the short way.
const UTF8 = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8', { fatal: true }) : null;
function bytesStr(u8, a, b, high) {
  if (high && UTF8) {
    try { return UTF8.decode(u8.subarray(a, b)); } catch (e) { /* not whole UTF-8: a cut letter, or not UTF-8 at all */ }
    const cut = utf8Uncut(u8, a, b);
    if (cut) { try { return UTF8.decode(cut); } catch (e) { /* not UTF-8: one character per byte */ } }
  }
  let s = '';
  for (let k = a; k < b; k++) s += String.fromCharCode(u8[k]);
  return s;
}
// A string the server cut to its length partway through a letter (Match 3's POV demo: "D r A G ᶠ" and a cut letter, then
// the server's ".."): its bytes without the cut letter, a lead byte with fewer continuation bytes than it needs, when the
// rest is UTF-8 with at least one whole letter outside ASCII; null otherwise, so a name in another character set keeps
// one character per byte (Sujan, 10 Nov 2026: drop only the cut-off letter)
function utf8Uncut(u8, a, b) {
  const out = []; let whole = 0;
  for (let k = a; k < b;) {
    const c = u8[k];
    if (c < 0x80) { out.push(c); k++; continue; }
    const n = c >= 0xC2 && c <= 0xDF ? 2 : c >= 0xE0 && c <= 0xEF ? 3 : c >= 0xF0 && c <= 0xF4 ? 4 : 0;
    if (!n) return null; // a stray continuation byte, or a byte UTF-8 never uses
    let m = 1; while (m < n && k + m < b && (u8[k + m] & 0xC0) === 0x80) m++;
    if (m === n) { for (let q = 0; q < n; q++) out.push(u8[k + q]); whole++; }
    k += m; // a cut letter's bytes are dropped
  }
  return whole ? Uint8Array.from(out) : null;
}
class Reader {
  constructor(u8) {
    this.u8 = u8;
    this.dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    this.p = 0; // byte position
    this.b = 0; // bit position (for bit reads)
  }
  ub() { return this.u8[this.p++]; }
  b8() { const v = this.dv.getInt8(this.p); this.p += 1; return v; }
  s() { const v = this.dv.getInt16(this.p, true); this.p += 2; return v; }
  us() { const v = this.dv.getUint16(this.p, true); this.p += 2; return v; }
  i() { const v = this.dv.getInt32(this.p, true); this.p += 4; return v; }
  ui() { const v = this.dv.getUint32(this.p, true); this.p += 4; return v; }
  f() { const v = this.dv.getFloat32(this.p, true); this.p += 4; return v; }
  skip(n) { this.p += n; }
  str() {
    const u8 = this.u8, a = this.p;
    let high = 0;
    for (;;) {
      if (this.p >= u8.length) throw new Error('string overrun');
      const c = u8[this.p++];
      if (c === 0) break;
      high |= c & 0x80;
    }
    return bytesStr(u8, a, this.p - 1, high);
  }
  nstr(n) {
    const u8 = this.u8, a = this.p;
    let k = 0, high = 0;
    for (; k < n; k++) { const c = u8[a + k]; if (c === 0 || c === undefined) break; high |= c & 0x80; }
    this.p += n;
    return bytesStr(u8, a, a + k, high);
  }
  // bit reading, LSB first
  bitsStart() { this.b = this.p * 8; }
  bitsEnd() { this.p = (this.b + 7) >> 3; }
  bits(n) {
    let v = 0, got = 0, b = this.b;
    const u8 = this.u8;
    while (got < n) {
      const byte = u8[b >> 3];
      if (byte === undefined) throw new Error('bit overrun');
      const off = b & 7;
      const take = Math.min(n - got, 8 - off);
      v += ((byte >> off) & ((1 << take) - 1)) * Math.pow(2, got);
      got += take; b += take;
    }
    this.b = b;
    return v;
  }
  peekBits(n) { const b = this.b; const v = this.bits(n); this.b = b; return v; }
  bitStr() {
    const b = [];
    let high = 0;
    for (;;) { const c = this.bits(8); if (!c) break; b.push(c); high |= c & 0x80; }
    return bytesStr(Uint8Array.from(b), 0, b.length, high);
  }
  coord() {
    const intf = this.bits(1), frac = this.bits(1);
    if (!intf && !frac) return 0;
    const sign = this.bits(1);
    let i = 0, f = 0;
    if (intf) i = this.bits(12);
    if (frac) f = this.bits(3);
    const v = i + f / 32;
    return sign ? -v : v;
  }
}

// Decode a delta-compressed struct into `out` (fields not sent keep old values).
function readDelta(r, fields, out) {
  const nbytes = r.bits(3);
  const mask = [];
  for (let k = 0; k < nbytes; k++) mask.push(r.bits(8));
  for (let k = 0; k < nbytes; k++) {
    for (let j = 0; j < 8; j++) {
      const idx = k * 8 + j;
      if (idx >= fields.length) return out;
      if (!(mask[k] & (1 << j))) continue;
      const fd = fields[idx];
      const fl = fd.flags;
      if (fl & DT_STRING) { out[fd.name] = r.bitStr(); continue; }
      if (fl & DT_ANGLE) { out[fd.name] = r.bits(fd.bits) * (360 / Math.pow(2, fd.bits)); continue; }
      if (fl & (DT_BYTE | DT_SHORT | DT_INTEGER | DT_FLOAT | DT_TIMEWINDOW_8 | DT_TIMEWINDOW_BIG)) {
        if (fl & DT_SIGNED) {
          const neg = r.bits(1);
          const v = r.bits(fd.bits - 1) / fd.divisor;
          out[fd.name] = neg ? -v : v;
        } else {
          out[fd.name] = r.bits(fd.bits) / fd.divisor;
        }
      }
    }
  }
  return out;
}

const DELTA_DESC = [
  { name: 'flags', bits: 32, divisor: 1, flags: DT_INTEGER },
  { name: 'name', bits: 8, divisor: 1, flags: DT_STRING },
  { name: 'offset', bits: 16, divisor: 1, flags: DT_INTEGER },
  { name: 'size', bits: 8, divisor: 1, flags: DT_INTEGER },
  { name: 'bits', bits: 8, divisor: 1, flags: DT_INTEGER },
  { name: 'divisor', bits: 32, divisor: 4000, flags: DT_FLOAT },
  { name: 'preMultiplier', bits: 32, divisor: 4000, flags: DT_FLOAT },
];

const TE_SIZES = {
  0: 24, 1: 20, 2: 6, 3: 11, 4: 6, 5: 10, 6: 12, 7: 17, 8: 16, 9: 6, 10: 6, 11: 6, 12: 8,
  14: 9, 15: 19, 17: 10, 18: 16, 19: 24, 20: 24, 21: 24, 22: 10, 23: 11, 24: 16, 25: 19,
  27: 12, 28: 16, 30: 17, 31: 17, 99: 2, 100: 10, 101: 14, 102: 12, 103: 14, 104: 9,
  105: 5, 106: 17, 107: 13, 108: 24, 109: 9, 110: 17, 111: 7, 112: 10, 113: 19, 114: 19,
  115: 12, 116: 7, 117: 7, 118: 9, 119: 16, 120: 18, 121: 5, 122: 10, 123: 9, 124: 7,
  125: 1, 126: 18, 127: 15,
};

const SAMPLE_HZ = 30;
// POV mode, one frame of the recording player's view: the camera his game drew, about 100 times a second.
// Offsets in the 464-byte block (the engine's ref_params_t, then his last user command), checked on Match 1 T
// (de_barcelona, public server, 27 Mar 2025) on 3 Oct 2026: time; camera position (4: his position plus eye
// height, about 17 units standing); view angles pitch, yaw, roll (16: his mouse aim plus the recoil kick, also
// while dead, when they're the spectator camera's); recoil kick, the punch angle (164); his position (simorg, 104);
// his mouse aim pitch, yaw (cl_viewangles, 132); health (144, stays at its last value after death, so not an alive
// flag); view entity (180, always his own); player number (184, his entity minus 1); buttons (266); on ground
// (84); the user command's view angles pitch, yaw (240, the same as 132).
const VIEW_STRIDE = 22;
const FL_DUCKING = 1 << 14; // entity flag for a crouched player (the game's FL_DUCKING)
const STRIDE = 11; // x, y, z, yaw, pitch, state, weaponModel, ducked, playerModel (index into pmodels), sequence, gaitsequence

// ---- is the file as a finished recording leaves it? ----
// A GoldSrc demo is a header (the first 544 bytes), then the frames as they were recorded, then an index of
// its segments (loading, then playback). The recorder writes the index, and the header's pointer to it
// (dirOffset), only when the recording stops properly. On all 31 demos on Sujan's Mac (3 Oct 2026) the index
// ends exactly at the last byte of the file, and the frames read from the start end exactly where it begins. Three checks come from that structure alone, before any game
// data is read, and none can be wrong about a file a recorder finished:
//   1. the pointer is 0: the recording was never finished (index 'never')
//   2. the pointer is past the end of the file, or the index runs past it: the file was cut short ('past',
//      'short'); the index ends before the last byte: something was added after recording ('extra')
//   3. the frames, read from the start, stop partway through one: the file is cut off (cutInFrame > 0)
// Without a usable index, the frames are read one by one from the start, up to where the file stops.
const HEADER_LEN = 544, DIR_ENTRY_LEN = 92;
// Walks the frames from the end of the header without reading what's in them. Returns the segments (a frame
// of type 5 ends one; the next starts right after it), where the readable frames stop, and how far into a
// frame the file stops (0 when it stops between two frames). A demo has two segments, loading and playback,
// and the index follows the second, so the walk stops there.
function walkFrames(u8, dv) {
  const len = u8.length, segs = [];
  let p = HEADER_LEN, segStart = p, cutInFrame = 0, badType = -1;
  while (p < len) {
    if (p + 9 > len) { cutInFrame = len - p; break; }
    const t = u8[p];
    let size = 9;
    if (t === 0 || t === 1) { if (p + 9 + 468 > len) { cutInFrame = len - p; break; } size += 468 + dv.getUint32(p + 9 + 464, true); }
    else if (t === 2 || t === 5) size += 0;
    else if (t === 3) size += 64;
    else if (t === 4) size += 32;
    else if (t === 6) size += 84;
    else if (t === 7) size += 8;
    else if (t === 8) { if (p + 17 > len) { cutInFrame = len - p; break; } size += 24 + dv.getUint32(p + 13, true); }
    else if (t === 9) { if (p + 13 > len) { cutInFrame = len - p; break; } size += 4 + dv.getUint32(p + 9, true); }
    else { badType = t; break; }
    if (p + size > len) { cutInFrame = len - p; break; }
    p += size;
    if (t === 5) { segs.push({ offset: segStart, length: p - segStart }); segStart = p; if (segs.length === 2) break; }
  }
  if (p > segStart) segs.push({ offset: segStart, length: p - segStart });
  return { segs, stopAt: p, cutInFrame, badType };
}
function readIndex(u8, r, header) {
  const len = u8.length, off = header.dirOffset;
  const health = { index: 'ok', fileLen: len };
  let dirs = null;
  if (off === 0) health.index = 'never';
  else if (off < HEADER_LEN || off + 4 > len) health.index = 'past';
  else {
    r.p = off;
    const n = r.ui(), end = off + 4 + n * DIR_ENTRY_LEN;
    if (n === 0 || n > 1024) health.index = 'damaged';
    else if (end > len) health.index = 'short';
    else {
      dirs = [];
      for (let k = 0; k < n; k++) dirs.push({ id: r.ui(), name: r.nstr(64), flags: r.ui(), cdTrack: r.i(), time: r.f(), frames: r.ui(), offset: r.ui(), length: r.ui() });
      if (dirs.some((d) => d.offset < HEADER_LEN || d.offset + d.length > off)) { health.index = 'damaged'; dirs = null; }
      else if (end < len) { health.index = 'extra'; health.extra = len - end; }
    }
  }
  if (!dirs) {
    // no usable index: read the frames from the start, up to where the file stops
    const w = walkFrames(u8, r.dv);
    dirs = w.segs;
    health.walked = true; health.stopAt = w.stopAt; health.cutInFrame = w.cutInFrame;
    if (w.badType >= 0) health.badFrame = w.badType;
  }
  return { dirs, health };
}

// opts (used when the reader runs a second time on the same file, see the end):
//   stopAtMap: stop at the first map change, for a recording that ran on into the next map
//   povRounds: start rounds from the round timer, for demos without the HLTV round marker. In this pass the reader
//     also gathers what POV mode needs (see `pov` at the end); a file that turns out not to be POV returns none of it.
export function parseDemo(buffer, onProgress, opts = {}) {
  const u8 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const r = new Reader(u8);
  if (r.nstr(8) !== 'HLDEMO') throw new Error('Not a Half-Life demo file');
  const header = {
    demoProtocol: r.i(), netProtocol: r.i(), mapName: r.nstr(260), gameDir: r.nstr(260),
    mapCrc: r.i() >>> 0, dirOffset: r.ui(),
  };
  const { dirs, health } = readIndex(u8, r, header);

  // ---- state ----
  const deltas = { delta_description_t: DELTA_DESC };
  const userMsgs = {}; // id -> {name,size}
  let maxClients = 32;
  let serverInfo = null;
  const resources = { models: {}, sounds: {}, events: {} };
  const own = {}; // the recording player's own state in a POV demo (clientdata), built up message by message
  // POV mode: the recording player's own view, from the block his game writes before every frame's messages
  // (about 100 a second). See VIEW_STRIDE for what each frame holds.
  const view = [];
  // POV mode: his position and crouch at each position sample (x, y, z, ducked; NaN where there's none), from his
  // own state. The server leaves it out of his entity in the snapshots, so `slots` has him at the map's zero point;
  // the viewer puts these in his track only in POV mode (Sujan, 29 Oct 2026: with it off, exactly as 0.24.0).
  const ownPos = [];
  const baseline = [];
  const instBaseline = [];
  let ents = [];
  const players = {}; // entity index (1..32) -> {name, team, isHltv, userId}
  const kills = [], rounds = [], bomb = [], chat = [], roundTimes = [], hp = [], pauses = [];
  // who is in each slot over time (slots get reused when people leave and others join)
  const occupants = [], curOcc = {};
  const brushVis = {}, brushEvents = []; // breakable brush models (vents, glass, logs) shown or hidden
  const brushPoseNow = {}, brushPose = []; // brush models' position and turn over time: time, model, x, y, z, pitch, yaw, roll
  const hltvStatus = [];
  // server text (admin plugins announce warmups, "Live !" and scores this way): { t, s }
  const notes = [];
  // the score as the game showed it (0.28.3): every TeamScore message, time, side (1 T, 2 CT), score. The server sends it at
  // every round's end and every restart, so it starts again from 0 : 0 at halftime and at each overtime half
  const teamScores = [];
  // sounds heard in the demo: server sounds, weapon fire events, explosions, radio lines and corpses
  const snds = [];      // time, sound resource index, entity, volume, attenuation, pitch, channel, x, y, z (NaN when not sent)
  const shots = [];     // time, entity, event resource index, bparam1
  const shotPunch = []; // each shot's iparam1 and iparam2: the gun's punchangle x100 for most guns (F4′, 0.27.5; wallbangs.js, killPunch)
  // where each shot was fired, when the message says (x, y, z, else NaN; one per shot, POV demos only). The server
  // adds it when the shooter isn't in the receiving game's snapshot: in a POV demo that's most shots (2,579 of 3,440
  // in Match 1 T), and without it those played at full volume with no distance (Sujan, 3 Oct 2026: far CTs sounded close).
  const shotOrg = [];
  // POV mode only: the recording player's zoom (time, field of view) and his gun (time, weapon id, rounds in it)
  const fovs = [], ownAmmo = [], wanims = []; // wanims: time, sequence of his gun model (demo frame type 7)
  const vmodels = []; // the gun model in his hands (clientdata viewmodel): time, model index, each time it changes
  // POV mode, his HUD (what the server told his game about himself): health, armor, helmet (time, value each),
  // money, spare ammo (time, ammo type, count), and which ammo type each gun takes (weapon id -> ammo type)
  const hud = { hp: [], ap: [], helmet: [], money: [], ammox: [], gunAmmo: {} };
  // POV mode, the POV mockup round: where each hit on him came from (Damage: time, armor taken, health taken, and the
  // middle of whatever hit him, 0 0 0 for a fall; ReGameDLL UpdateClientData), the plant and defuse bar (BarTime and
  // BarTime2: time, seconds, how much of it was already filled in percent; 0 seconds takes it away), and his Tab
  // (the +showscores and -showscores his game wrote as console commands, demo frame type 3: time, 1 or 0)
  const dmg = [], bars = [], tabs = [];
  // POV mode, Sujan's feedback of 11 Nov 2026 (docs/pov-scoreboard-radar-flashbang-mock.jpg):
  // - flashbangs: every white ScreenFade his game got (time, fade seconds, hold seconds, alpha, flags), which the server
  //   sends to a flashed player and to whoever watches him in first person (ReGameDLL PlayerBlind, combat.cpp), and the
  //   time of every other ScreenFade (fadeStops): a newer fade replaces the one on screen, and the server clears it with
  //   a black one of alpha 0 when he stops watching a blinded teammate (observer.cpp) or respawns (player.cpp). In the GP
  //   Tourney POV all 347 others are those clears, and they end 42 of its 70 white fades early. Nothing black is drawn.
  // - his radar (the game's, top left): each teammate's position, which the server sends him once a second while that
  //   teammate moved 64 units or more (Radar: time, entity, x, y, z; ReGameDLL player.cpp); the bomb as his radar shows
  //   it, dropped or planted (BombDrop) until picked up (BombPickup): time, kind (0 dropped, 1 planted, 2 picked up), x,
  //   y, z; and who has the bomb, from the scoreboard's flags (ScoreAttrib: time, entity, flags; 2 = the bomb)
  const fades = [], fadeStops = [], radarPos = [], radarBomb = [], attribs = [];
  // Latency, for the Tab scoreboard (11 Nov 2026), from svc_pings: time, entity, ping in ms, each time a player's value
  // changes. The server sends it to an HLTV proxy every 2 s, and to a player only while he holds Tab (ReHLDS
  // SV_ShouldUpdatePing), every frame then, so a POV demo has it only from his Tab presses.
  const pings = [], pingNow = {};
  const obs = []; // his spectator mode and target (clientdata iuser1, iuser2): time, mode, entity, each time they change
  // POV mode: teammates' health (HealthInfo; the server sends -1 for opponents): time, entity, health. Kept apart from
  // hp, which only HLTV sends and which the damage and skip finders read
  const hpInfo = [];
  const radio = [];     // { t, s: sentence name }
  // the radio's words (0.28.1): TextMsg to HUD_PRINTRADIO (5), which ReGameDLL's CBasePlayer::Radio sends with each radio
  // sound to the same teammates and to anyone watching one of them: the sender's entity index as text, the format
  // ("#Game_radio", "%s1 (RADIO): %s2" in the player's cstrike_english.txt), his name as the server has it and the phrase
  // ("#Fire_in_the_hole"). POV demos carry it; HLTV demos have the radio sounds and none of these (0 in the five HLTV
  // demos read, 27 Nov 2026; tests/logs/kill-feed-spectating-2026-11-27.md)
  const radioText = []; // { t, id, fmt, args, team: the sender's then }
  const centre = [];    // { t, s: '#Terrorists_Win' and the like, a: its arguments } (centre-screen messages)
  const corpses = [];   // { t, start, model, pos, yaw, seq, team, e }
  const booms = [];     // time, x, y, z (grenade and C4 explosions)
  const hitPoints = []; // time, x, y, z, size: where a bullet hit a player, as the server marked it (0.26.26)
  const streaks = [];   // time, x, y, z, normal x, y, z, colour, count, speed, random speed: the sparks on a helmet headshot (TE_STREAK_SPLASH, 0.28.5)
  const brass = [];     // time, x, y, z, vx, vy, vz, yaw, model, sound type, life, entity: shells the server ejects (0.26.27)
  const puffs = [];     // smoke grenade events (createsmoke): time, kind (1 = it pops, 4 = a puff every second after), cloud centre x, y, z
  // The first snapshot that shows a player in a death sequence (101 to 110 in the CS player models: death1 to crouch_die),
  // for the real moment of a death (0.28.6, retimeKills). The game starts that sequence at frame 0 in the server frame of the
  // kill (CBasePlayer::Killed, SetAnimation(PLAYER_DIE), ReGameDLL player.cpp:2360, 3104-3110), and the frame value then grows
  // at a fixed rate in server time (StudioFrameAdvance, animating.cpp), so the frame value says how long before this
  // snapshot he died. A row of 9: time, slot, sequence, frame, the server clock's step from the snapshot before
  // (svc_time), that snapshot's demo time, then the next snapshot's frame and the server clock's step to it (NaN until it
  // comes; -1 when he's out of the sequence by then), which give the rate without the model file, and the server clock
  const deathStarts = [], deathOpen = {};
  let snapT = null, snapSv = null; // the snapshot before: demo time and server clock
  const DEATH_SEQ = (s) => s >= 101 && s <= 110;
  function deathCheck(num, seq0, st) {
    const seq = st.sequence | 0, row = deathOpen[num];
    if (row != null && Number.isNaN(deathStarts[row + 6]) && svG != null && svG > deathStarts[row + 8]) {
      if (seq === deathStarts[row + 2]) { deathStarts[row + 6] = st.frame || 0; deathStarts[row + 7] = svG - deathStarts[row + 8]; }
      else deathStarts[row + 6] = -1;
    }
    // a player who wasn't in the snapshot before (back in view, or a new connection) isn't starting a sequence here
    if (!inPlayback || seq0 === undefined || !DEATH_SEQ(seq) || seq0 === seq || DEATH_SEQ(seq0 | 0) || snapT == null || svG == null || snapSv == null) return;
    deathOpen[num] = deathStarts.length;
    deathStarts.push(time, num, seq, st.frame || 0, svG - snapSv, snapT, NaN, NaN, svG);
  }
  let pendingEv = [];
  let scores = { T: 0, CT: 0 };
  let curRound = null;
  const laterEnds = []; // a round's results after its first one: { t, n, winner, reason } (HLTV rounds split at a restart, below)
  let restartAt = null; // the last "#Game_will_restart_in" (a restart, sv_restart or sv_restartround), for POV demos' rounds
  let time = 0;
  let inPlayback = false;
  const mapsSeen = []; // { t, map } for every map the recording was on
  // The sky light's colour and direction (sv_skycolor and sv_skyvec, which ReGameDLL's light_environment sets) as the
  // server sent them in its movevars: svc_newmovevars, else the movevars every frame's view block carries. Each map
  // starts over (serverinfo). For the light on models in 3D (R_EntityDynamicLight, Xash3D ref/common/ref_light.c).
  let skyMv = null, skyFrame = null;
  let stopNow = false; // opts.stopAtMap: the next map has started, read no further
  let dead = new Set();
  let errors = 0, errSamples = [];
  const nadeEnts = {}; // ent index -> {type, pts:[]}
  const nades = [];
  // The C4 lying on the floor after its carrier dropped it or died (w_backpack.mdl), from the moment it appears
  // until it's picked up (the object goes) or the round resets. The game re-sends an object only when it
  // changes, so a bomb lying still is kept from its last update until the object is removed (0.18.0).
  const bombEnts = {}; // ent index -> {t0, x, y, z}
  const c4drops = []; // time dropped, time gone, x, y, z
  const c4path = []; // time dropped (the row in c4drops), time, x, y, z, yaw: every update of a dropped C4, for its flight and where it lies (0.28.5)
  // The planted bomb (models/w_c4.mdl), as the game draws it (the 3D batch, item 2; tests/logs/c4-blink-2026-11-20.md):
  // a row each time it changes, time, x, y, z, pitch, yaw, roll, on (1 drawn; 0 gone, as a defuse removes it, or hidden,
  // as the explosion sets EF_NODRAW). It falls and lands about 0.2 s after the plant, 17 to 22 units below BombDrop's spot.
  const c4Now = {}; // ent index -> its last row
  const c4ents = [];
  // The server's glow sprites (TE_GLOWSPRITE), the planted bomb's blink every 2 s: time, x, y, z, sprite (model index),
  // life (s), scale, brightness (0 to 1)
  const glows = [];
  // HLTV's slow motion: svc_timescale messages, the time each took effect and its value (0.5 = half speed).
  // Inside a slow stretch the demo's clock runs 1 / value times faster than the game's (0.18.0).
  const timescale = [];
  // Where the server's own clock (svc_time) stood still while the demo's ran on: a pause. In AGAiN vs Na`Vi, Train,
  // recorded 24 Oct 2011, R7, the demo jumps 40.2 s at 65:06 while the server's clock moves 0.05 s, so the round timer
  // read 0:00 for the round's last 35 s (Sujan, 2 Nov 2026); other HLTV recordings write a frame every 2 s through a
  // pause. [start, end, server seconds in between], from one svc_time to the next, when the demo ran on 0.5 s or more
  // past the server. The round and C4 timers leave them out (clockSpan, src/ui/lookups.js), as the game's do.
  const stops = []; let svT = null, svG = null;

  // position samples
  const samples = { t: [], slots: {} }; // slots[ent] = number[] of x,y,z,yaw,pitch,alive
  let lastSampleT = -1;
  const pack = [], packNow = {}; // changes of each player's body value: time, slot, value

  function slotArr(e) {
    if (!samples.slots[e]) {
      const a = [];
      // pad for the samples taken before this one: takeSample has already added the current time, and it adds
      // this sample itself right after. Padding the current time too (as up to 0.14.2) put every player one
      // sample behind the timeline: a tenth of a second on HLTV demos (checked 2 Oct 2026, see 0.14.3).
      for (let k = 0; k < samples.t.length - 1; k++) a.push(NaN, NaN, NaN, 0, 0, 0, 0, 0, 0, 0, 0);
      samples.slots[e] = a;
    }
    return samples.slots[e];
  }

  // state: 0 = not playing, 1 = T alive, 2 = CT alive, -1 = T dead, -2 = CT dead
  function takeSample() {
    if (time - lastSampleT < 1 / SAMPLE_HZ) return;
    lastSampleT = time;
    samples.t.push(time);
    for (let e = 1; e <= maxClients; e++) {
      const st = ents[e];
      const p = players[e];
      const side = p ? (p.team === 'TERRORIST' ? 1 : p.team === 'CT' ? 2 : 0) : 0;
      if (!side) {
        if (samples.slots[e]) samples.slots[e].push(NaN, NaN, NaN, 0, 0, 0, 0, 0, 0, 0, 0);
        continue;
      }
      const a = slotArr(e);
      const state = dead.has(e) ? -side : side;
      // the body value: 1 shows the C4 backpack on a T, the defusal kit on a CT (ReGameDLL sets pev->body in
      // GiveDefuser and when a T picks up the C4, and back to 0 when it's planted, dropped or the round resets)
      if (st && packNow[e] !== (st.body | 0)) { packNow[e] = st.body | 0; pack.push(time, e, packNow[e]); }
      if (st) a.push(st['origin[0]'] || 0, st['origin[1]'] || 0, st['origin[2]'] || 0, st['angles[1]'] || 0, st['angles[0]'] || 0, state, st.weaponmodel || 0, st.usehull || 0, pmIndex(p, st), st.sequence || 0, st.gaitsequence || 0);
      else a.push(NaN, NaN, NaN, 0, 0, state, 0, 0, 0, 0, 0);
    }
    // the recording player in a POV demo: position and crouch from his own state (clientdata), see case 15
    if (opts.povRounds) {
      const e = serverInfo ? serverInfo.playerIndex + 1 : 0;
      if (ents[e] && own['origin[0]'] != null) ownPos.push(own['origin[0]'], own['origin[1]'], own['origin[2]'] || 0, (own.flags || 0) & FL_DUCKING ? 1 : 0);
      else ownPos.push(NaN, NaN, NaN, 0);
    }
    for (const k in nadeEnts) {
      const st = ents[k];
      if (st) nadeEnts[k].pts.push(time, st['origin[0]'], st['origin[1]'], st['origin[2]']);
    }
    // breakables: visible while the entity exists and isn't flagged "no draw"
    const now = {};
    for (let k = maxClients + 1; k < ents.length; k++) {
      const st = ents[k]; if (!st) continue;
      const m = resources.models[st.modelindex];
      if (!m || m[0] !== '*') continue;
      now[m] = (now[m] || 0) | ((st.effects || 0) & 128 ? 0 : 1);
      // doors and other movers: where the brush is and how it's turned (a door can be open either way)
      const pz = [st['origin[0]'] || 0, st['origin[1]'] || 0, st['origin[2]'] || 0, st['angles[0]'] || 0, st['angles[1]'] || 0, st['angles[2]'] || 0];
      const last = brushPoseNow[m];
      if (!last || pz.some((v, i) => Math.abs(v - last[i]) > 0.05)) { brushPoseNow[m] = pz; brushPose.push(time, +m.slice(1), ...pz); }
    }
    for (const m in now) if (brushVis[m] !== now[m]) { brushVis[m] = now[m]; brushEvents.push(time, +m.slice(1), now[m]); }
    for (const m in brushVis) if (!(m in now) && brushVis[m]) { brushVis[m] = 0; brushEvents.push(time, +m.slice(1), 0); }
  }

  // player models seen in the demo, by the name each player's info gives (falls back to the entity's model)
  const pmodels = [], pmSeen = {};
  function pmIndex(p, st) {
    const name = p && p.model ? `models/player/${p.model}/${p.model}.mdl` : (resources.models[st.modelindex] || '');
    if (!(name in pmSeen)) { pmSeen[name] = pmodels.length; pmodels.push(name); }
    return pmSeen[name];
  }

  function isProxy() {
    if (!serverInfo) return false;
    const p = players[serverInfo.playerIndex + 1];
    return !!(p && p.isHltv);
  }

  function entType(num, custom) {
    if (custom) return 'custom_entity_state_t';
    if (num > 0 && num <= maxClients) return 'entity_state_player_t';
    return 'entity_state_t';
  }

  function modelName(idx) { return resources.models[idx] || ''; }

  function trackNade(num) {
    const st = ents[num];
    if (!st) return;
    const m = modelName(st.modelindex);
    if (m.includes('w_backpack')) {
      const b = bombEnts[num];
      if (!b) bombEnts[num] = { t0: time, x: st['origin[0]'], y: st['origin[1]'], z: st['origin[2]'] };
      else { b.x = st['origin[0]']; b.y = st['origin[1]']; b.z = st['origin[2]']; }
      const bb = bombEnts[num], row = [st['origin[0]'] || 0, st['origin[1]'] || 0, st['origin[2]'] || 0, st['angles[1]'] || 0];
      if (inPlayback && (!bb.row || row.some((v, k) => v !== bb.row[k]))) { bb.row = row; c4path.push(bb.t0, time, ...row); }
    } else if (bombEnts[num]) finishBomb(num);
    if (m.includes('w_c4')) c4Row(num, [time, st['origin[0]'] || 0, st['origin[1]'] || 0, st['origin[2]'] || 0, st['angles[0]'] || 0, st['angles[1]'] || 0, st['angles[2]'] || 0, (st.effects || 0) & 128 ? 0 : 1]);
    else if (c4Now[num]) c4Gone(num);
    let type = null;
    if (m.includes('w_hegrenade')) type = 'he';
    else if (m.includes('w_flashbang')) type = 'flash';
    else if (m.includes('w_smokegrenade')) type = 'smoke';
    if (!type) { if (nadeEnts[num]) finishNade(num); return; }
    if (!nadeEnts[num] || nadeEnts[num].type !== type) {
      if (nadeEnts[num]) finishNade(num);
      nadeEnts[num] = { type, owner: st.owner || 0, pts: [time, st['origin[0]'], st['origin[1]'], st['origin[2]']] };
    }
  }
  function c4Row(num, row) {
    const last = c4Now[num];
    if (last && row.every((v, i) => i === 0 || v === last[i])) return;
    c4Now[num] = row;
    if (inPlayback) c4ents.push(...row);
  }
  function c4Gone(num) {
    const last = c4Now[num];
    delete c4Now[num];
    if (last && last[7] && inPlayback) c4ents.push(time, ...last.slice(1, 7), 0);
  }
  function finishBomb(num) {
    const b = bombEnts[num];
    delete bombEnts[num];
    if (b && inPlayback) c4drops.push(b.t0, time, b.x, b.y, b.z);
  }
  function finishNade(num) {
    const n = nadeEnts[num];
    delete nadeEnts[num];
    if (n && n.pts.length >= 8 && inPlayback) nades.push(n);
  }

  function startRound() {
    if (curRound && curRound.end == null) curRound.end = time;
    for (const k in nadeEnts) finishNade(k);
    curRound = { n: rounds.length + 1, start: time, end: null, winner: null, reason: null, scoreT: scores.T, scoreCT: scores.CT };
    rounds.push(curRound);
    dead = new Set();
  }

  function onUserMsg(name, d) {
    const m = new Reader(d);
    try {
      switch (name) {
        case 'DeathMsg': {
          const killer = m.ub(), victim = m.ub(), hs = m.ub(), weapon = m.str();
          dead.add(victim);
          const kp = ents[killer], vp = ents[victim];
          if (inPlayback) kills.push({
            t: time, killer, victim, hs: !!hs, weapon,
            kocc: curOcc[killer] ? curOcc[killer].id : -1, vocc: curOcc[victim] ? curOcc[victim].id : -1,
            round: curRound ? curRound.n : 0,
            kpos: kp ? [kp['origin[0]'], kp['origin[1]'], kp['origin[2]']] : null,
            vpos: vp ? [vp['origin[0]'], vp['origin[1]'], vp['origin[2]']] : null,
            kteam: players[killer] ? players[killer].team : null,
            vteam: players[victim] ? players[victim].team : null,
            kduck: kp ? kp.usehull || 0 : 0, vduck: vp ? vp.usehull || 0 : 0,
            kang: kp ? [kp['angles[0]'] || 0, kp['angles[1]'] || 0] : null,
          });
          // the recording player in a POV demo: where he stood, from his own state (his entity has no position),
          // as [x, y, z, ducked], for the viewer to use in POV mode (kills by or on him had none: 40, 14 and 66 in
          // Match 1 CT and T and Match 3, the cause of a page error, 3 Oct 2026)
          if (inPlayback && opts.povRounds && serverInfo && own['origin[0]'] != null) {
            const me = serverInfo.playerIndex + 1, k = kills[kills.length - 1];
            const at = [own['origin[0]'], own['origin[1]'], own['origin[2]'] || 0, (own.flags || 0) & FL_DUCKING ? 1 : 0];
            if (killer === me && kp) k.kOwn = at;
            if (victim === me && vp) k.vOwn = at;
          }
          break;
        }
        case 'TeamInfo': {
          const id = m.ub(), team = m.str();
          if (!players[id]) players[id] = { name: '?', team };
          players[id].team = team;
          if (team === 'TERRORIST' || team === 'CT') players[id].lastTeam = team;
          break;
        }
        // POV mode: what the server sends the recording player about himself and his team (none of it in HLTV recordings)
        case 'HealthInfo': { // a teammate's health (the server sends -1 for opponents)
          const id = m.ub(), v = m.i();
          if (opts.povRounds && inPlayback && v >= 0 && v <= 255) hpInfo.push(time, id, v);
          break;
        }
        case 'Health': { if (opts.povRounds && inPlayback) hud.hp.push(time, m.ub()); break; }
        case 'Battery': { if (opts.povRounds && inPlayback) hud.ap.push(time, m.s()); break; }
        case 'ArmorType': { if (opts.povRounds && inPlayback) hud.helmet.push(time, m.ub()); break; }
        case 'Money': { if (opts.povRounds && inPlayback) hud.money.push(time, m.i()); break; }
        case 'Damage': {
          const ar = m.ub(), dm = m.ub(); m.i(); const x = m.s() / 8, y = m.s() / 8, z = m.s() / 8;
          if (opts.povRounds && inPlayback) dmg.push(time, ar, dm, x, y, z);
          break;
        }
        case 'BarTime': { const n = m.s(); if (opts.povRounds && inPlayback) bars.push(time, n, 0); break; }
        case 'BarTime2': { const n = m.s(), pct = m.s(); if (opts.povRounds && inPlayback) bars.push(time, n, pct); break; }
        case 'AmmoX': { const ty = m.ub(), n = m.ub(); if (opts.povRounds && inPlayback) hud.ammox.push(time, ty, n); break; }
        case 'WeaponList': { // name, primary ammo type, max, secondary ammo type, max, slot, position, weapon id, flags
          m.str(); const ty = m.b8(); m.ub(); m.b8(); m.ub(); m.ub(); m.ub(); const id = m.ub();
          if (opts.povRounds) hud.gunAmmo[id] = ty;
          break;
        }
        case 'SetFOV': { if (opts.povRounds && inPlayback) fovs.push(time, m.ub()); break; }
        case 'CurWeapon': {
          const on = m.ub(), id = m.ub(), clip = m.b8();
          if (opts.povRounds && inPlayback && on) ownAmmo.push(time, id, clip);
          break;
        }
        case 'TeamScore': {
          const team = m.str(), score = m.s();
          if (team === 'TERRORIST') scores.T = score; else if (team === 'CT') scores.CT = score;
          if (team === 'TERRORIST' || team === 'CT') teamScores.push(time, team === 'CT' ? 2 : 1, score);
          break;
        }
        // a shell the server ejects: the AWP's, Scout's and M3's, after the shot (ReGameDLL weapons.cpp, EjectBrassLate and
        // EjectBrass, MSG_PVS), read as the client reads it (cs16-client ammo.cpp, MsgFunc_Brass); for the shells in
        // Player's eyes (0.26.27)
        case 'Brass': {
          m.skip(1); const x = m.s() / 8, y = m.s() / 8, z = m.s() / 8; m.skip(6);
          const vx = m.s() / 8, vy = m.s() / 8, vz = m.s() / 8, yaw = m.ub() * 360 / 256, model = m.s(), snd = m.ub(), life = m.ub(), ent = m.ub();
          if (inPlayback) brass.push(time, x, y, z, vx, vy, vz, yaw, model, snd, life, ent);
          break;
        }
        case 'HLTV': {
          const a = m.ub(), b = m.ub();
          if (a === 0 && b === 0 && inPlayback) startRound();
          // health updates for spectators: value is health with flag bit 128 set
          else if (b & 128 && inPlayback) hp.push(time, a, b & 127);
          break;
        }
        case 'TextMsg': {
          const dest = m.ub();
          const msg = m.str();
          // the game's centre-screen announcements (HUD_PRINTCENTER = 4): round results, bomb planted, restarts.
          // Shown by the viewer as the game shows them (0.17.0); the words come from the player's own game files.
          if (dest === 4 && inPlayback && CENTRE_MSGS.has(msg)) {
            const args = []; while (m.p < m.u8.length && args.length < 4) args.push(m.str());
            centre.push({ t: time, s: msg, a: args });
          }
          const ends = {
            '#Terrorists_Win': ['T', 'elimination'], '#CTs_Win': ['CT', 'elimination'],
            '#Target_Bombed': ['T', 'bomb exploded'], '#Bomb_Defused': ['CT', 'bomb defused'],
            '#Target_Saved': ['CT', 'time ran out'], '#Round_Draw': [null, 'draw'],
            '#Hostages_Not_Rescued': ['T', 'time ran out'], '#VIP_Not_Escaped': ['T', 'time ran out'],
          };
          if (ends[msg] && curRound && curRound.winner == null && inPlayback) {
            curRound.winner = ends[msg][0];
            curRound.reason = ends[msg][1];
            curRound.endT = time;
          } else if (ends[msg] && curRound && inPlayback) laterEnds.push({ t: time, n: curRound.n, winner: ends[msg][0], reason: ends[msg][1] });
          if (msg === '#Bomb_Planted' && inPlayback) bomb.push({ t: time, type: 'planted', round: curRound ? curRound.n : 0 });
          if (msg === '#Game_will_restart_in' && inPlayback) { bomb.push({ t: time, type: 'restart' }); restartAt = time; }
          if (msg && msg[0] !== '#' && inPlayback) notes.push({ t: time, s: msg });
          if (dest === 5 && inPlayback) {
            const args = []; while (m.p < m.u8.length && args.length < 4) args.push(m.str());
            const id = parseInt(msg, 10) || 0;
            if (args[0]) radioText.push({ t: time, id, fmt: args[0], args: args.slice(1), team: players[id] ? players[id].team : null });
          }
          break;
        }
        case 'RoundTime': {
          // A demo recorded by a player has no HLTV round marker; there the round timer starts each round.
          // In the GP Pub POV demo (1 Oct 2026) it arrives at the start of freeze time and again when freeze
          // time ends, so only a timer after the last round ended (or before any round) starts a new one, or the first
          // one at least half a second after a restart was announced, ended or not, as the HLTV round marker does: the
          // GP Tourney server restarted 3 to 5 times after loading its match config, and once mid-round after a player
          // dropped, and up to 0.26.27 each run of restarts read as one round, its sides taken before the last restart
          // (Team Guardians vs Lanka Dahan, Mirage, GP Tourney, 25 Oct 2026, the rounds at 1:41 and 26:56)
          const restarted = restartAt != null && curRound && restartAt >= curRound.start && time - restartAt >= 0.5;
          if (opts.povRounds && inPlayback && (!curRound || curRound.endT != null || restarted)) startRound();
          if (inPlayback) roundTimes.push({ t: time, secs: m.s() });
          break;
        }
        case 'SendAudio': {
          m.ub(); const s = m.str();
          if (inPlayback && s) radio.push({ t: time, s: s.replace(/^%!/, '') });
          break;
        }
        case 'ClCorpse': {
          const model = m.str();
          const pos = [m.i() / 128, m.i() / 128, m.i() / 128];
          m.s(); const yaw = m.s() / 8; m.s();
          const delay = m.i() / 100, seq = m.ub(); m.ub(); const team = m.ub(), e = m.ub();
          if (inPlayback) corpses.push({ t: time, start: time + delay, model, pos, yaw, seq, team, e });
          break;
        }
        case 'BombDrop': {
          const x = m.s() / 8, y = m.s() / 8, z = m.s() / 8, flag = m.ub();
          if (inPlayback && flag === 1) bomb.push({ t: time, type: 'plantpos', pos: [x, y, z], round: curRound ? curRound.n : 0 });
          if (opts.povRounds && inPlayback) radarBomb.push(time, flag === 1 ? 1 : 0, x, y, z);
          break;
        }
        case 'BombPickup': { if (opts.povRounds && inPlayback) radarBomb.push(time, 2, 0, 0, 0); break; }
        case 'ScoreAttrib': { const e = m.ub(), f = m.ub(); if (opts.povRounds && inPlayback) attribs.push(time, e, f); break; }
        case 'Radar': { const e = m.ub(), x = m.s() / 8, y = m.s() / 8, z = m.s() / 8; if (opts.povRounds && inPlayback) radarPos.push(time, e, x, y, z); break; }
        case 'ScreenFade': {
          // duration and hold in 1/4096 s (UTIL_ScreenFadeWrite, ReGameDLL util.cpp), then flags, colour and alpha
          const dur = m.us() / 4096, hold = m.us() / 4096, flags = m.us(), cr = m.ub(), cg = m.ub(), cb = m.ub(), a = m.ub();
          if (opts.povRounds && inPlayback) { if (cr === 255 && cg === 255 && cb === 255 && a > 0) fades.push(time, dur, hold, a, flags); else fadeStops.push(time); }
          break;
        }
        case 'SayText': {
          const id = m.ub();
          const a = m.str();
          let b = '', c = '';
          try { b = m.str(); c = m.str(); } catch (e) { /* optional */ }
          // the sender's name and team as the game had them then (0.28.1): the server sends the name empty and the game
          // fills it in from its player list (cs16-client's saytext.cpp), his team giving the name's colour
          if (inPlayback) chat.push({ t: time, id, fmt: a, text: c || b, name: players[id] ? players[id].name : null, team: players[id] ? players[id].team : null });
          if (inPlayback && !id) notes.push({ t: time, s: [a, b, c].filter((x) => x && x[0] !== '#').join(' ') });
          break;
        }
      }
    } catch (e) { /* malformed user message, ignore */ }
  }

  function parseMessages(end) {
    while (r.p < end && !stopNow) {
      const type = r.ub();
      if (type >= 64) {
        const um = userMsgs[type];
        let len;
        if (um && um.size > -1) len = um.size; else len = r.ub();
        const d = u8.subarray(r.p, r.p + len);
        r.p += len;
        if (um) onUserMsg(um.name, d);
        continue;
      }
      switch (type) {
        case 0: throw new Error('svc_bad');
        case 1: break; // nop
        case 2: r.str(); break; // disconnect
        case 3: { // event
          r.bitsStart();
          const n = r.bits(5);
          for (let k = 0; k < n; k++) {
            const ei = r.bits(10);
            let pk = -1, ev = null;
            if (r.bits(1)) { pk = r.bits(11); if (r.bits(1)) ev = readDelta(r, deltas.event_t, {}); }
            if (inPlayback) pendingEv.push(ei, pk, ev);
            if (r.bits(1)) r.bits(16);
          }
          r.bitsEnd();
          break;
        }
        case 4: r.ui(); break; // version
        case 5: r.s(); break; // setview
        case 6: { // sound
          r.bitsStart();
          const fl = r.bits(9);
          const sndVol = fl & 1 ? r.bits(8) / 255 : 1;
          const sndAtt = fl & 2 ? r.bits(8) / 64 : 0.8;
          const sch = r.bits(3), se = r.bits(11);
          const si = fl & 4 ? r.bits(16) : r.bits(8);
          const hx = r.bits(1), hy = r.bits(1), hz = r.bits(1);
          const sx = hx ? r.coord() : 0, sy = hy ? r.coord() : 0, sz = hz ? r.coord() : 0;
          const pitch = fl & 8 ? r.bits(8) : 100;
          if (inPlayback && !(fl & (16 | 32))) snds.push(time, si, se, sndVol, sndAtt, pitch, sch, (hx || hy || hz) ? sx : NaN, sy, sz);
          r.bitsEnd();
          break;
        }
        case 7: { // time: the server's clock
          const g = r.f();
          if (inPlayback) { if (svT != null && g - svG >= -0.01 && time - svT - (g - svG) >= 0.5) stops.push([svT, time, Math.max(0, g - svG)]); svT = time; svG = g; }
          break;
        }
        case 8: { const s = r.str(); if (inPlayback && s) notes.push({ t: time, s }); break; } // print
        case 9: r.str(); break; // stufftext
        case 10: r.skip(6); break; // setangle
        case 11: { // serverinfo
          const si = { protocol: r.i(), spawnCount: r.i(), mapCrc: r.i() };
          r.skip(16);
          si.maxPlayers = r.ub(); si.playerIndex = r.ub(); si.deathmatch = r.ub();
          si.gameDir = r.str(); si.hostName = r.str(); si.mapFile = r.str(); si.mapCycle = r.str();
          r.skip(1);
          if (opts.stopAtMap && mapsSeen.length) { stopNow = true; break; }
          mapsSeen.push({ t: time, map: (si.mapFile || '').replace(/^maps\//, '').replace(/\.bsp$/, '') });
          skyMv = null; skyFrame = null;
          serverInfo = si;
          maxClients = si.maxPlayers || 32;
          break;
        }
        case 12: r.ub(); r.str(); break; // lightstyle
        case 13: { // updateuserinfo
          const slot = r.ub(), uid = r.ui(), info = r.str();
          r.skip(16);
          const kv = {};
          const parts = info.split('\\');
          for (let k = 1; k + 1 < parts.length; k += 2) kv[parts[k]] = parts[k + 1];
          const e = slot + 1;
          if (!players[e]) players[e] = { team: null };
          if (kv.name !== undefined) players[e].name = kv.name;
          players[e].isHltv = kv['*hltv'] !== undefined;
          players[e].userId = uid;
          if (kv['*sid']) players[e].sid = kv['*sid'];
          // the game draws each player with the model named in their info (not the entity's model index)
          if (kv.model) players[e].model = kv.model.toLowerCase().replace(/[^a-z0-9_\-]/g, '');
          if (!info) players[e].left = true;
          // occupant bookkeeping
          const cur = curOcc[e];
          if (!info) { if (cur) { cur.to = time; delete curOcc[e]; } }
          else if (!cur || cur.uid !== uid) {
            if (cur) cur.to = time;
            const o = { id: occupants.length, slot: e, uid, names: [], nameT: [], from: time, to: null, hltv: kv['*hltv'] !== undefined, sid: kv['*sid'] || null };
            occupants.push(o); curOcc[e] = o;
          }
          // the Steam ID: the same person in another demo file (a map recorded in parts), whatever their name
          if (info && kv['*sid'] && curOcc[e] && !curOcc[e].sid) curOcc[e].sid = kv['*sid'];
          if (info && kv.name && curOcc[e] && !curOcc[e].names.includes(kv.name)) curOcc[e].names.push(kv.name);
          // when each name was taken, so the name a player used while the match was played can be picked (some rename for fun)
          if (info && kv.name && curOcc[e]) { const nt = curOcc[e].nameT; if (!nt.length || nt[nt.length - 1][1] !== kv.name) nt.push([time, kv.name]); }
          break;
        }
        case 14: { // deltadescription
          const name = r.str();
          const n = r.us();
          r.bitsStart();
          const fields = [];
          for (let k = 0; k < n; k++) fields.push(readDelta(r, DELTA_DESC, {}));
          r.bitsEnd();
          deltas[name] = fields;
          break;
        }
        case 15: { // clientdata (empty for HLTV proxy recordings)
          if (isProxy()) break;
          r.bitsStart();
          if (r.bits(1)) r.bits(8);
          // the recording player's own state, sent only to him. It's the one place a POV demo has his position:
          // the server leaves it out of his entity in the snapshots, since his game moves him itself (POV trial,
          // 3 Oct 2026: the recorder was drawn at the map's zero point). Each message changes only what changed.
          readDelta(r, deltas.clientdata_t, own);
          if (opts.povRounds && inPlayback && own.viewmodel != null && own.viewmodel !== vmodels.last) { vmodels.push(time, own.viewmodel); vmodels.last = own.viewmodel; }
          // how his game showed things after a death: spectator mode (iuser1: 0 playing, 2 chase, 3 free, 4 first
          // person) and whom (iuser2). Match 1 T, 3 Oct 2026: at each death, chase on himself for about 4 to 5 s (the
          // death camera behind his body), then first person on teammates.
          if (opts.povRounds && inPlayback) { const k = (own.iuser1 || 0) * 256 + (own.iuser2 || 0); if (k !== obs.last) { obs.push(time, own.iuser1 || 0, own.iuser2 || 0); obs.last = k; } }
          while (r.bits(1)) { r.bits(6); readDelta(r, deltas.weapon_data_t, {}); }
          r.bitsEnd();
          break;
        }
        case 16: r.s(); break; // stopsound
        case 17: { // pings
          r.bitsStart();
          // each entry: the slot in 5 bits, the ping in 12, the packet loss in 7 (ReHLDS SV_EmitPings_internal, sv_main.cpp;
          // read 8, 8, 8 up to 0.26.29, the same 25 bits, and thrown away)
          while (r.bits(1)) { const e = r.bits(5) + 1, ms = r.bits(12); r.bits(7); if (inPlayback && pingNow[e] !== ms) { pingNow[e] = ms; pings.push(time, e, ms); } }
          r.bitsEnd();
          break;
        }
        case 18: r.skip(11); break; // particle
        case 19: break; // damage
        case 20: { // spawnstatic
          r.skip(2 + 1 + 1 + 2 + 1 + 9);
          const rm = r.b8();
          if (rm) r.skip(1 + 3 + 1);
          break;
        }
        case 21: { // event reliable
          r.bitsStart();
          const ei = r.bits(10);
          const ev = readDelta(r, deltas.event_t, {});
          if (r.bits(1)) r.bits(16);
          if (inPlayback) pendingEv.push(ei, -1, ev);
          r.bitsEnd();
          break;
        }
        case 22: { // spawnbaseline
          r.bitsStart();
          for (;;) {
            const num = r.bits(11);
            if (num === 2047) break;
            const t = r.bits(2);
            const st = { };
            readDelta(r, deltas[t & 1 ? entType(num, false) : 'custom_entity_state_t'], st);
            baseline[num] = st;
          }
          const foot = r.bits(5);
          if (foot !== 31) throw new Error('bad spawnbaseline footer');
          const ni = r.bits(6);
          for (let k = 0; k < ni; k++) instBaseline[k] = readDelta(r, deltas.entity_state_t, {});
          r.bitsEnd();
          break;
        }
        case 23: { // temp entity
          const t = r.ub();
          if (t === 3) { // explosion: plays its own sound unless flagged silent
            const x = r.s() / 8, y = r.s() / 8, z = r.s() / 8; r.skip(4); const fl = r.ub();
            if (inPlayback && !(fl & 4)) booms.push(time, x, y, z);
          }
          // where a bullet hit a player (0.26.26): the server sends a blood sprite at the hit point (TE_BLOODSPRITE, from
          // UTIL_BloodDrips in ReGameDLL's TraceAttack), its size from the damage, and sparks on a helmet headshot
          // (TE_STREAK_SPLASH, kept with size -1). None on a body hit through armour: the game makes no blood there
          else if (t === 115 || t === 25) {
            const x = r.s() / 8, y = r.s() / 8, z = r.s() / 8;
            if (t === 115) { r.skip(5); const size = r.ub(); if (inPlayback) hitPoints.push(time, x, y, z, size); }
            else {
              // the sparks' own numbers too (0.28.5): the surface's normal, the colour, the count, the speed and the random
              // speed (ReGameDLL's TraceAttack sends 5, 22, 25 and 65), for the 3D view to draw them as the engine does
              const dx = r.s() / 8, dy = r.s() / 8, dz = r.s() / 8, col = r.ub(), cnt = r.s(), spd = r.s(), rnd = r.s();
              if (inPlayback) { hitPoints.push(time, x, y, z, -1); streaks.push(time, x, y, z, dx, dy, dz, col, cnt, spd, rnd); }
            }
          }
          // the planted bomb's blink (the 3D batch, item 2): TE_GLOWSPRITE, ReGameDLL ggrenade.cpp C4Think; drawn as Xash3D's
          // cl_tent.c reads it (R_TempSprite, kRenderGlow, kRenderFxNoDissipation, FTENT_FADEOUT)
          else if (t === 23) {
            const x = r.s() / 8, y = r.s() / 8, z = r.s() / 8, spr = r.s(), life = r.ub() * 0.1, scale = r.ub() * 0.1, br = r.ub() / 255;
            if (inPlayback) glows.push(time, x, y, z, spr, life, scale, br);
          }
          else if (t === 13) { r.skip(8); if (r.s()) r.skip(2); }
          else if (t === 29) {
            r.skip(5);
            const effect = r.ub();
            r.skip(8 + 6);
            if (effect === 2) r.skip(2);
            r.str();
          }
          else if (TE_SIZES[t] !== undefined) r.skip(TE_SIZES[t]);
          else throw new Error('unknown temp entity ' + t);
          break;
        }
        case 24: { const on = r.ub(); if (inPlayback) pauses.push({ t: time, on: !!on }); break; } // setpause
        case 25: r.ub(); break; // signonnum
        case 26: { const s = r.str(); if (inPlayback && s) notes.push({ t: time, s }); break; } // centerprint
        case 27: case 28: case 30: case 42: break;
        case 29: r.skip(14); break; // spawnstaticsound
        case 31: case 34: r.str(); break; // finale, cutscene
        case 32: r.skip(2); break; // cdtrack
        case 33: { r.str(); const n = r.ub(); for (let k = 0; k < n; k++) r.str(); break; }
        case 35: r.skip(2); break; // weaponanim
        case 36: r.ub(); r.str(); break; // decalname
        case 37: r.us(); break; // roomtype
        case 38: r.s(); break; // addangle
        case 39: { // newusermsg
          const idx = r.ub(), size = r.b8(), name = r.nstr(16);
          userMsgs[idx] = { name, size };
          break;
        }
        case 40: { // packetentities (full)
          r.bitsStart();
          r.bits(16);
          const next = [];
          let num = 0;
          for (;;) {
            if (r.peekBits(16) === 0) { r.bits(16); break; }
            if (r.bits(1)) num++;
            else if (r.bits(1)) num = r.bits(11);
            else num += r.bits(6);
            const custom = r.bits(1);
            let base = baseline[num];
            if (r.bits(1)) base = instBaseline[r.bits(6)];
            const st = Object.assign({}, base || {});
            const seq0 = num <= maxClients && ents[num] ? ents[num].sequence : undefined;
            readDelta(r, deltas[entType(num, custom)], st);
            next[num] = st;
            if (num <= maxClients) deathCheck(num, seq0, st);
          }
          r.bitsEnd();
          ents = next;
          if (inPlayback) { snapT = time; snapSv = svG; }
          for (let k = maxClients + 1; k < ents.length; k++) if (ents[k]) trackNade(k);
          for (const k in nadeEnts) if (!ents[k]) finishNade(k);
          for (const k in bombEnts) if (!ents[k]) finishBomb(k);
          for (const k in c4Now) if (!ents[k]) c4Gone(k);
          break;
        }
        case 41: { // deltapacketentities
          r.bitsStart();
          r.bits(16);
          r.bits(8);
          let num = 0;
          for (;;) {
            if (r.peekBits(16) === 0) { r.bits(16); break; }
            const remove = r.bits(1);
            if (r.bits(1)) num = r.bits(11); else num += r.bits(6);
            if (remove) { ents[num] = undefined; if (nadeEnts[num]) finishNade(num); if (bombEnts[num]) finishBomb(num); if (c4Now[num]) c4Gone(num); continue; }
            const custom = r.bits(1);
            let st = ents[num];
            const seq0 = st ? st.sequence : undefined;
            if (!st) { st = Object.assign({}, baseline[num] || {}); ents[num] = st; }
            readDelta(r, deltas[entType(num, custom)], st);
            if (num > maxClients) trackNade(num);
            else deathCheck(num, seq0, st);
          }
          r.bitsEnd();
          if (inPlayback) { snapT = time; snapSv = svG; }
          break;
        }
        case 43: { // resourcelist
          r.bitsStart();
          const n = r.bits(12);
          for (let k = 0; k < n; k++) {
            const t = r.bits(4), name = r.bitStr(), idx = r.bits(12);
            r.bits(24);
            if (r.bits(3) & 4) r.b += 128;
            if (r.bits(1)) r.b += 256;
            if (t === 2) resources.models[idx] = name;
            else if (t === 5) resources.events[idx] = name;
            else if (t === 0) resources.sounds[idx] = name;
          }
          if (r.bits(1)) while (r.bits(1)) r.b += r.bits(1) ? 5 : 10;
          r.bitsEnd();
          break;
        }
        case 44: { // newmovevars: 16 floats from gravity to waveHeight, footsteps, rollangle and rollspeed, then the sky
          r.skip(4 * 16 + 1 + 4 * 2);
          const color = [r.f(), r.f(), r.f()], vec = [r.f(), r.f(), r.f()];
          skyMv = { color, vec, name: r.str(), from: 'movevars' };
          break;
        }
        case 45: r.skip(8); break; // resourcerequest
        case 46: { // customization
          r.ub(); r.ub(); r.str(); r.us(); r.ui();
          const fl = r.ub();
          if (fl & 4) r.skip(16);
          break;
        }
        case 47: r.skip(2); break; // crosshairangle
        case 48: r.skip(4); break; // soundfade
        case 49: r.str(); break; // filetxferfailed
        case 50: { // hltv
          const mode = r.ub();
          if (mode === 1) r.skip(18);
          break;
        }
        case 51: { // director
          const n = r.ub();
          // DRC_CMD_STATUS (8): slots (long), spectators watching the broadcast (long), relay proxies (short)
          if (n >= 11 && u8[r.p] === 8 && inPlayback) hltvStatus.push(time, r.dv.getInt32(r.p + 5, true));
          r.skip(n);
          break;
        }
        case 52: r.str(); r.ub(); break; // voiceinit
        case 53: { r.ub(); const n = r.us(); r.skip(n); break; } // voicedata
        case 54: r.str(); r.ub(); break; // sendextrainfo
        case 55: { const v = r.f(); if (inPlayback && v > 0) timescale.push(time, v); break; } // timescale (HLTV slow motion)
        case 56: r.str(); break; // resourcelocation
        case 57: r.str(); break; // sendcvarvalue
        case 58: r.ui(); r.str(); break; // sendcvarvalue2
        default: throw new Error('unknown svc ' + type);
      }
    }
  }

  const totalLen = dirs.reduce((a, d) => a + d.length, 0);
  let doneLen = 0, lastProg = 0;
  let playbackStart = null;

  for (let di = 0; di < dirs.length && !stopNow; di++) {
    const d = dirs[di];
    inPlayback = di > 0;
    r.p = d.offset;
    const segEnd = d.offset + d.length;
    let done = false;
    while (!done && !stopNow && r.p < segEnd) {
      const ftype = r.ub();
      const ftime = r.f();
      r.ui();
      if (inPlayback) {
        time = ftime;
        if (playbackStart == null) playbackStart = ftime;
      }
      switch (ftype) {
        case 0: case 1: {
          // the frame's view block: the engine's ref_params_t, then the player's last user command. Read only
          // for a demo recorded by a player (on HLTV demos this is the HLTV camera, which nothing here uses).
          if (opts.povRounds && inPlayback) {
            const dv = r.dv, b = r.p, f = (o) => dv.getFloat32(b + o, true);
            view.push(ftime, f(4), f(8), f(12), f(16), f(20), f(24), f(164), f(168), f(172),
              f(104), f(108), f(112), f(132), f(136), dv.getInt32(b + 144, true), dv.getInt32(b + 180, true),
              dv.getInt32(b + 184, true), dv.getUint16(b + 266, true), dv.getInt32(b + 84, true), f(240), f(244));
          }
          // the movevars in the view block (after the 232-byte ref_params_t and the 52-byte usercmd_t): gravity at 288,
          // the sky's name at 356, its colour at 396 and direction at 408; filled in only in a demo recorded by a player,
          // whose first frames on a new map can still hold the last map's, so the last frame's is kept
          if (!skyMv) {
            const dv = r.dv, b = r.p, f = (o) => dv.getFloat32(b + o, true);
            if (f(288) > 0) { let name = ''; for (let k = 0; k < 32 && r.u8[b + 356 + k]; k++) name += String.fromCharCode(r.u8[b + 356 + k]); skyFrame = { color: [f(396), f(400), f(404)], vec: [f(408), f(412), f(416)], name, from: 'frame' }; }
          }
          r.skip(464);
          const len = r.ui();
          const end = r.p + len;
          try { parseMessages(end); }
          catch (e) { errors++; if (errSamples.length < 10) errSamples.push(e.message + ' @' + time.toFixed(2)); }
          if (pendingEv.length) {
            // an event names its entity by position in this frame's entity list
            let order = null;
            for (let k = 0; k < pendingEv.length; k += 3) {
              const ev = pendingEv[k + 2]; let e = ev && ev.entindex ? ev.entindex : 0;
              if (!e && pendingEv[k + 1] >= 0) { if (!order) { order = []; for (let n = 0; n < ents.length; n++) if (ents[n]) order.push(n); } e = order[pendingEv[k + 1]] || 0; }
              shots.push(time, e, pendingEv[k], ev && ev.bparam1 ? 1 : 0);
              shotPunch.push(ev && ev.iparam1 || 0, ev && ev.iparam2 || 0);
              if (opts.povRounds) { if (ev && ev['origin[0]'] != null) shotOrg.push(ev['origin[0]'], ev['origin[1]'] || 0, ev['origin[2]'] || 0); else shotOrg.push(NaN, NaN, NaN); }
              // the smoke itself: the game sends createsmoke when a smoke pops (with the cloud's centre as origin)
              // and then once a second while it smokes (with the centre in angles), from ReGameDLL's
              // CGrenade::SG_Detonate and SG_Smoke. These arrive even when the grenade object isn't in the demo.
              if (ev && /createsmoke/.test(resources.events[pendingEv[k]] || '')) {
                const kind = ev.iparam2 || 0;
                const c = kind === 1 ? [ev['origin[0]'], ev['origin[1]'], ev['origin[2]']] : [ev['angles[0]'], ev['angles[1]'], ev['angles[2]']];
                if (kind === 1 || kind === 4) puffs.push(time, kind, c[0] || 0, c[1] || 0, c[2] || 0);
              }
            }
            pendingEv = [];
          }
          r.p = end;
          if (inPlayback) takeSample();
          break;
        }
        case 2: break;
        case 3: { // a console command his own game ran (POV demos): only the Tab scoreboard's is kept
          if (opts.povRounds && inPlayback) { const c = r.nstr(64).trim(); if (c === '+showscores' || c === '-showscores') tabs.push(time, c[0] === '+' ? 1 : 0); } else r.skip(64);
          break;
        }
        case 4: r.skip(32); break;
        case 5: done = true; break;
        case 6: r.skip(84); break;
        // the recorder's gun animation, written by his own game (POV demos): sequence, then body
        case 7: { if (opts.povRounds && inPlayback) wanims.push(time, r.dv.getInt32(r.p, true)); r.skip(8); break; }
        case 8: { r.skip(4); const n = r.ui(); r.skip(n + 16); break; }
        case 9: { const n = r.ui(); r.skip(n); break; }
        default:
          // a damaged frame: once the match is under way, keep what was read and stop here (like a cut-off file)
          if (playbackStart == null) throw new Error('bad frame type ' + ftype + ' at ' + (r.p - 9));
          health.badFrame = ftype; health.stopAt = r.p - 9; stopNow = true; break;
      }
      if (onProgress) {
        const prog = (doneLen + (r.p - d.offset)) / totalLen;
        if (prog - lastProg > 0.01) { lastProg = prog; onProgress(prog); }
      }
    }
    doneLen += d.length;
  }
  if (curRound && curRound.end == null) curRound.end = time;
  for (const k in nadeEnts) finishNade(k);

  // pack samples into typed arrays
  const slots = {};
  for (const e in samples.slots) slots[e] = new Float32Array(samples.slots[e]);

  // How long the recording spent on each map
  const maps = opts.maps || mapsSeen.map((m, i, a) => ({ map: m.map, dur: (i + 1 < a.length ? a[i + 1].t : time) - Math.max(m.t, playbackStart || 0) }));
  if (!opts.again) {
    // A recording that ran on into the next map (the server changed map before it was stopped): when the first
    // map lasted longest, read the file again up to the change. Otherwise the last map is used, as before.
    const longest = maps.reduce((b, m, i) => (m.dur > maps[b].dur ? i : b), 0);
    const stopAtMap = maps.length > 1 && longest === 0;
    // No round markers but a round timer: a demo recorded by a player. Read it again, finding rounds from the timer.
    const povRounds = !rounds.length && roundTimes.length > 0;
    if (stopAtMap || povRounds) return parseDemo(buffer, onProgress, { again: true, stopAtMap, povRounds, maps });
  }

  for (const k in bombEnts) finishBomb(k);
  // slow-motion stretches: [start, end, value], each from a timescale below 1 to the next message
  const slow = [];
  for (let i = 0; i < timescale.length; i += 2) {
    const v = timescale[i + 1]; if (v >= 0.999) continue;
    const t1 = i + 2 < timescale.length ? timescale[i + 2] : time;
    if (t1 > timescale[i]) slow.push([timescale[i], t1, v]);
  }
  // POV: rounds found from the round timer, and no HLTV status updates (the audience count every few seconds,
  // which only an HLTV recording carries). A short HLTV file with no round marker in it, such as SK vs eSTRO,
  // Train, WCG 2008 (`-0811081859-`, 13 s), read as POV before (23 Oct 2026).
  // HLTV demos (Sujan, 2 Dec 2026; fix C for the GP Tourney 2026 Phase #2 final): a restart with no round marker after it,
  // inside a round that already had its result, followed in that round by 3 or more kills and a second result, starts a
  // round of its own at the round timer that follows the restart, as a POV demo's rounds do (0.26.28). In the final's
  // Mirage map the restart for overtime came right after the second half's last round and overtime's first round (20
  // kills) had no marker: up to 0.28.10 it was part of the round before, its result dropped. Kills and bomb events after
  // the split take the new round's number.
  if (!opts.povRounds) {
    const rst = bomb.filter((b) => b.type === 'restart').map((b) => b.t);
    for (let i = 0; i < rounds.length; i++) {
      const r = rounds[i], end = r.end != null ? r.end : time;
      if (r.endT == null) continue;
      const tR = rst.filter((x) => x > r.endT && x < end - 2.5).pop(); if (tR == null) continue;
      const rt = roundTimes.find((x) => x.t >= tR + 0.5 && x.t < end), s = rt ? rt.t : tR;
      const res = laterEnds.find((e) => e.n === r.n && e.t > s);
      if (!res || kills.filter((k) => k.round === r.n && k.t >= s && k.killer !== k.victim).length < 3) continue;
      const sc = { T: 0, CT: 0 };
      for (let j = 0; j < teamScores.length; j += 3) if (teamScores[j] <= s) sc[teamScores[j + 1] === 2 ? 'CT' : 'T'] = teamScores[j + 2];
      const later = (n, t) => n > r.n || (n === r.n && t >= s);
      for (const k of kills) if (later(k.round, k.t)) k.round++;
      for (const b of bomb) if (b.round != null && later(b.round, b.t)) b.round++;
      for (const e of laterEnds) if (later(e.n, e.t)) e.n++;
      for (let j = i + 1; j < rounds.length; j++) rounds[j].n++;
      rounds.splice(i + 1, 0, { n: r.n + 1, start: s, end: r.end, winner: res.winner, reason: res.reason, endT: res.t, scoreT: sc.T, scoreCT: sc.CT });
      r.end = s;
    }
  }
  const pov = !!opts.povRounds && !hltvStatus.length;
  // What POV mode needs (0.25.0), only for a POV demo: every field above stays as in 0.24.0, so the viewer with POV
  // mode off plays any demo exactly as before (Sujan, 29 Oct 2026)
  const povData = pov ? {
    view: new Float32Array(view), viewStride: VIEW_STRIDE, ownPos: new Float32Array(ownPos), hpInfo: new Float32Array(hpInfo),
    shotOrg: new Float32Array(shotOrg), fovs: new Float32Array(fovs), ownAmmo: new Float32Array(ownAmmo), wanims: new Float32Array(wanims), vmodels: new Float32Array(vmodels), obs: new Float32Array(obs),
    hud: { hp: new Float32Array(hud.hp), ap: new Float32Array(hud.ap), helmet: new Float32Array(hud.helmet), money: new Float32Array(hud.money), ammox: new Float32Array(hud.ammox), gunAmmo: hud.gunAmmo },
    dmg: new Float32Array(dmg), bars: new Float32Array(bars), tabs: new Float32Array(tabs),
    fades: new Float32Array(fades), fadeStops: new Float32Array(fadeStops), radarPos: new Float32Array(radarPos), radarBomb: new Float32Array(radarBomb), attribs: new Float32Array(attribs),
  } : null;
  if (!pov) for (const k of kills) { delete k.kOwn; delete k.vOwn; }
  return {
    header, serverInfo, maxClients, maps, pov, sky: skyMv || skyFrame,
    mapName: (serverInfo && serverInfo.mapFile) ? serverInfo.mapFile.replace(/^maps\//, '').replace(/\.bsp$/, '') : header.mapName,
    start: playbackStart || 0, end: time,
    players, kills, rounds, bomb, chat, nades, roundTimes, pauses, hp: new Float32Array(hp), pack: new Float32Array(pack),
    occupants, brushEvents: new Float32Array(brushEvents), brushPose: new Float32Array(brushPose), viewers: hltvStatus, notes,
    times: new Float32Array(samples.t), slots,
    finalScore: { ...scores }, teamScores, models: resources.models, stride: STRIDE,
    pmodels, sounds: resources.sounds, events: resources.events, snds: new Float32Array(snds), shots: new Float32Array(shots), shotPunch: new Float32Array(shotPunch), booms: new Float32Array(booms), hitPoints: new Float32Array(hitPoints), streaks: new Float32Array(streaks), brass: new Float32Array(brass), puffs: new Float32Array(puffs), radio, radioText, centre, corpses,
    errors, errSamples, health, c4drops: new Float32Array(c4drops), c4path: new Float32Array(c4path), c4ents: new Float32Array(c4ents), glows: new Float32Array(glows), slow, stops, pings: new Float32Array(pings), deathStarts: new Float32Array(deathStarts),
    ...(povData ? { povData } : {}),
  };
}
