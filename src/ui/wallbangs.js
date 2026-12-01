// ---------------- wallbang detection ----------------
// A kill counts as a wallbang when, from the shooter's eye, every point of the victim's body
// (feet to top of head, left to right) is behind solid map geometry AND the shooter's
// crosshair line also passes through that geometry.
const NO_WB = new Set(['grenade', 'knife', 'world', '']);
// Guns whose bullet stops at the first surface it hits, so they can never wallbang. From the game code
// (ReGameDLL, a reverse-engineered copy of CS 1.6's): these fire with a penetration count of 1
// (wpn_<gun>.cpp, FireBullets3 in cbase.cpp, which stops when the count reaches 0 after the first hit).
// The Dual Elites pass BULLET_PLAYER_9MM (= 1) where the count goes. The shotguns use FireBullets,
// which traces each pellet once with no penetration. Checked 1-2 Oct 2026.
// The most damage each gun's bullet does (ReGameDLL weapons.h: *_DAMAGE, M4A1_DAMAGE_SIL, FAMAS_DAMAGE_BURST).
// After passing through a wall, FireBullets3 (cbase.cpp) multiplies what's left by at most 0.6 (wood; 0.5 for
// concrete and most walls, 0.2 metal), and a player's TraceAttack (player.cpp) by at most 1.25 short of a
// headshot (stomach) or 4 for a headshot. Range and armour only take more off. So a kill that needed more
// damage than that from the shots fired can't have gone through a wall: an AWP body shot through any wall
// does at most 115 x 0.6 x 1.25 = 86, too little for a player on 100 HP (Sweden vs Norway, Dust2,
// ASUS ENC 2010: three AWP body-shot kills on players at 100 HP were listed as wallbangs; Sujan saw clear shots).
const MAX_DMG = { ak47: 36, aug: 32, awp: 115, deagle: 54, famas: 34, g3sg1: 80, galil: 30, m249: 32, m4a1: 33, scout: 75, sg550: 70, sg552: 33 };
// The least damage each gun's bullet does in the open (level 2 by damage, 28 Oct 2026): damage and range modifier from
// ReGameDLL weapons.h (M4 silenced or not, FAMAS burst or not), x modifier^(distance/500) cut to a whole number
// (FireBullets3, cbase.cpp); the hit sound says where: helmet = head with a helmet, headshot = head without, kevlar =
// body with armour, flesh = a leg or the body without armour (Pain, player.cpp); head 4, stomach 1.25, chest and arms
// 1, legs 0.75 (TraceAttack); armour lets through 0.5 x the gun's factor (TakeDamage). 30 units are added to the
// distance for the aim recorded ten times a second. Checked on 2,171 hits on 6 demos (tests/page/seen_through_cover.js).
const GUN_DMG = { ak47: [[36, 0.98]], m4a1: [[32, 0.97], [33, 0.95]], famas: [[30, 0.96], [34, 0.96]], galil: [[30, 0.98]], aug: [[32, 0.96]], sg552: [[33, 0.955]], awp: [[115, 0.99]], scout: [[75, 0.98]], deagle: [[54, 0.81]], sg550: [[70, 0.98]], g3sg1: [[80, 0.98]], m249: [[32, 0.97]] };
const GUN_ARMOR = { ak47: 0.775, galil: 0.775, m4a1: 0.7, aug: 0.7, famas: 0.7, sg552: 0.7, awp: 0.975, scout: 0.85, deagle: 0.75, sg550: 0.725, g3sg1: 0.825, m249: 0.75 };
const HIT_LOW = { helmet: [4, true], headshot: [4, false], kevlar: [1, true], flesh: [0.75, false] };
function openLow(gun, dist, sounds) {
  if (!GUN_DMG[gun] || !sounds.length) return 0;
  return sounds.reduce((sum, cls) => { const [m, arm] = HIT_LOW[cls] || HIT_LOW.flesh; return sum + Math.min(...GUN_DMG[gun].map(([dm, r]) => Math.floor(Math.floor(dm * Math.pow(r, (dist + 30) / 500)) * m * (arm ? GUN_ARMOR[gun] : 1) + 1e-6))); }, 0);
}
// The most one bullet through one surface can do (0.28.7; Sujan, 1 Dec 2026, item 7 of tests/logs/feedback-2026-12-01.md): the
// gun's damage (the M4A1 by its silencer when his fire event says, the FAMAS always as burst, since its fire event never says:
// wpn_famas.cpp:180-181), x 0.6 (wood, the surface that lets the most through), x the range modifier to the power of the
// distance less the 30 units allowed for the recorded aim over 500, x 4 for a head sound or 1.25 (the stomach) for a body
// sound, x the gun's armour ratio for a helmet or kevlar sound; summed over his hit sounds, never rounded down. The armour
// ratio by Sujan's decision of 1 Dec 2026: a helmet sound proves armour was left after the hit (TakeDamage sets ARMOR_NONE
// before Pain picks the sound, player.cpp:1262-1296, 543-575); a kevlar sound could hide a hit that used his last armour
// points, which would take 3 points or fewer (tests/logs/pr-c-before-building-2026-12-01.md, 4). sadliGENO's 75 on NEO's
// helmet (FX vs eSahara, Dust2, DreamHack Winter 2010, R25 0:48) is exactly a silenced M4A1 in the open at 1,660 units; the
// rule before (gun x 0.6 x 4 = 79.2) left out armour and range, so it read as Wall damage. On the test demos 215 hits through
// cover go over it, 209 of them armoured body hits doing an open hit's damage.
const CAP_PART = { helmet: [4, true], headshot: [4, false], kevlar: [1.25, true], flesh: [1.25, false] };
function wallCap(gun, dist, sounds, sil) {
  const v = gun === 'm4a1' && sil != null ? [GUN_DMG.m4a1[sil ? 1 : 0]] : GUN_DMG[gun];
  return sounds.reduce((sum, cls) => { const [m, arm] = CAP_PART[cls] || CAP_PART.flesh; return sum + Math.max(...v.map(([dm, r]) => dm * 0.6 * Math.pow(r, Math.max(0, dist - 30) / 500) * m * (arm ? GUN_ARMOR[gun] : 1))); }, 0);
}
const ONE_SURFACE = new Set(['usp', 'glock18', 'p228', 'fiveseven', 'elite', 'mac10', 'tmp', 'mp5navy', 'ump45', 'p90', 'm3', 'xm1014']);
// The victim's health just before the killing hit, and the killer's shots that could have done the damage.
// HLTV sends a player's health whenever it changes, so an earlier hit would show as a lower reading; only
// bullets landing after the last reading count: the killer's shots from that reading, and at most 0.6 s before
// the kill (two bullets can land between two readings, and in the 2006 NoA vs Pentagram demo fire events come
// about 0.2 s ahead of their hits, with the kill message 0.2 s after).
// True when even every one of those shots, each through a wall at the best case, couldn't have done it. The wall is
// one surface on the killer's crosshair line, the one whose material lets the most through (wallKeeps; wood's 0.6 for
// every wall before 0.26.7).
// An AWP or Scout kill with no shot recorded counts one bullet (0.26.26; Sujan, 9 Nov 2026): neither gun fires twice in
// the 0.6 s window (PrimaryAttack waits 1.45 s and 1.25 s between shots, wpn_awp.cpp and wpn_scout.cpp), and the fire
// event goes missing on a quick switch after the shot (ED1KASDDSA to the flashbang after his AWP kill on face, SK vs
// EYESports, Inferno, Arbalet Cup Europe 2009, R24 1:22: 100 HP, where one AWP body hit through concrete does 71). Left
// alone when the recording skips in the window, and when the victim has a blood point or helmet sparks earlier in the
// 0.6 s before the kill, so another bullet hit him after the health reading the rule trusts. Measured on the 77 test
// demos before building (tests/logs/awp-one-bullet-2026-11-09.md): 3 listed wallbangs dropped, no confirmed answer changed.
const ONE_BULLET = new Set(['awp', 'scout']);
// a blood point or helmet sparks (D.hitPoints) on player e, within 40 units across and 48 up or down of him, in [from, before)
function hitPointOn(e, from, before) {
  const H = D.hitPoints; if (!H) return false;
  for (let i = 0; i < H.length; i += 5) {
    const t = H[i]; if (t < from || t >= before) continue;
    const st = playerStateAt(e, t);
    if (st && Math.hypot(H[i + 1] - st.x, H[i + 2] - st.y) <= 40 && Math.abs(H[i + 3] - st.z) <= 48) return true;
  }
  return false;
}
function tooMuchDamage(k) {
  const per = MAX_DMG[k.weapon]; if (!per) return false;
  const a = hpIdx && hpIdx[k.victim]; if (!a || !a.length) return false;
  const tEnd = k.tMsg != null ? k.tMsg : k.t, r = M.rounds && M.rounds.find((x) => x.n === k.round);
  let hp = null, at = null;
  for (let i = 0; i < a.length; i += 2) { if (a[i] > tEnd + 0.001) break; if (a[i + 1] > 0) { hp = a[i + 1]; at = a[i]; } }
  if (r && (at == null || at < r.start - 0.5)) { hp = 100; at = r.start; }
  if (hp == null) return false;
  let shots = 0; const sh = D.shots || [];
  for (let i = 0; i < sh.length; i += 4) if (sh[i + 1] === k.killer && sh[i] >= Math.max(at - 0.3, tEnd - 0.6) && sh[i] <= tEnd + 0.001) shots++;
  // no shot of the killer's recorded around the kill (a jump in the recording, where the dead player's
  // health and his respawn arrive at the same instant): the number of bullets isn't known, so leave it, except for
  // the AWP and the Scout, which can't have fired more than one (above)
  if (!shots) {
    if (!ONE_BULLET.has(k.weapon)) return false;
    const w0 = Math.max(at - 0.3, tEnd - 0.6);
    if ((M.skipT || []).some((x) => x >= w0 - 0.2 && x <= tEnd + 0.2)) return false;
    if (hitPointOn(k.victim, tEnd - 0.6, Math.min(k.t, tEnd) - 0.005)) return false;
    shots = 1;
  }
  return per * wallKeeps(k) * (k.hs ? 4 : 1.25) * shots < hp;
}
// Each wall's own material (Sujan, 2 Nov 2026, 0.26.7). After a surface a bullet keeps a share of its damage that
// depends on the surface's texture: FireBullets3 (ReGameDLL cbase.cpp) looks it up in the game's materials list,
// cstrike/sound/materials.txt (TEXTURETYPE_Find, sound.cpp; a texture not listed is concrete), and multiplies the
// damage left by metal 0.2, grate 0.4, vent 0.45, computer 0.45, tile 0.3, wood 0.6, anything else 0.5. Through
// several surfaces the game multiplies them, but the crosshair line, recorded ten times a second and up to about 1.5
// degrees off, can cross more surfaces than the bullet did: multiplying broke one of Sujan's answers (Delpan's AWP
// headshot on RashiE, Sweden vs Norway, Dust2, ASUS ENC 2010, R24 1:40, three concrete surfaces on the line). So the
// rule takes one surface, the line's best material: all 229 answers kept, and on the 64 test demos two strict
// wallbangs become normal kills, both AWP body hits through one concrete wall on more health than 115 x 0.5 x 1.25
// leaves, which Sujan confirmed: Delpan on markeloff (SK vs Na`Vi, Train, DreamHack Winter 2011, R23 1:21, 77 HP,
// through the train car's side) and Fox on Zeus (Na`Vi vs Moscow 5, Inferno, DreamHack Winter 2011, R5 0:17, 74 HP;
// Sujan's own AWP through that wall does about 53). Measured in tests/logs/wall-material-2026-11-02.md. Without the
// materials list in the folder, or a surface whose texture isn't found, wood's 0.6, the rule before. Damage bursts
// (computeHits) keep 0.6 (Sujan, 2 Nov 2026).
const MAT_KEEP = { M: 0.2, G: 0.4, V: 0.45, T: 0.3, P: 0.45, W: 0.6 };
let MATS = null, matsFor = null;
// the materials list, read from the folder once per file (folder.js finds it): texture name (16 characters, lower
// case) -> type letter, the first line for a name winning, as TEXTURETYPE_Init and TEXTURETYPE_Find read it
async function loadMaterials() {
  const f = files.materials;
  if (f === matsFor) return MATS;
  matsFor = f; MATS = null;
  if (!f) return null;
  let txt; try { txt = await f.text(); } catch (e) { noteStale(e, 'materials.txt'); return null; }
  if (matsFor !== f) return MATS;
  // a line is a letter, then the name up to a space; a last line with no line break after it is skipped, and the game
  // keeps at most 1,024 lines (MAX_TEXTURES, pm_materials.h)
  const m = new Map(), lines = txt.split('\n');
  if (!txt.endsWith('\n')) lines.pop();
  let n = 0;
  for (const line of lines) {
    const x = /^\s*([A-Za-z])\s*(\S+)\s/.exec(line + '\n');
    if (!x || n >= 1024) continue;
    n++;
    const name = x[2].slice(0, 16).toLowerCase();
    if (!m.has(name)) m.set(name, x[1].toUpperCase());
  }
  return (MATS = m);
}
// the material letter of a texture as UTIL_TextureHit (util.cpp) reads it: without a leading -0 or +0 (animated and
// tiled textures) and one { ! ~ or space (see-through, water, lights)
function materialOf(tex) {
  let n = tex; if (n[0] === '-' || n[0] === '+') n = n.slice(2); if ('{!~ '.includes(n[0])) n = n.slice(1);
  return MATS.get(n.slice(0, 16).toLowerCase()) || 'C';
}
// the share of damage a bullet keeps through the best surface on the killer's crosshair line at the shot
function wallKeeps(k) {
  if (k.keep != null) return k.keep;
  let keep = 0.6;
  const line = MATS && MAP && k.kang && aimLine(k);
  if (line) {
    const tP = k.tPos != null ? k.tPos : k.t, skip = brokenSet(tP - 0.05), poses = posesAt(tP - 0.05);
    for (const s of MAP.bsp.solids) if (s.shootable) skip.add(s.model);
    const res = solidAlong(MAP.bsp, line[0], line[1], 2, skip, poses, 'bullet');
    if (res.hit.length) keep = Math.max(...hitTextures(MAP.bsp, line[0], line[1], res, 2, poses).map((t) => (t == null ? 0.6 : MAT_KEEP[materialOf(t)] || 0.5)));
  }
  return (k.keep = keep);
}
// The killer's punchangle at the killing shot, from his fire event in the kill's frame: [pitch, yaw] in degrees, or null (F4′,
// 0.27.5; Sujan, 23 Nov 2026). After each move the engine stores the view angles with the punch added once (ReHLDS sv_user.cpp,
// SV_FinishPMove), and the demo records those; the gun then fires along v_angle + punchangle (wpn_ak47.cpp, AK47Fire), the punch
// a second time, so the bullet's line is the recorded aim plus this punch (and the spread, which the event cuts to 0.01). The
// event sends int(punchangle x 100) in iparam1 and iparam2 for most guns, the pitch twice for the AWP, Scout, G3SG1, SG550 and
// USP; the Galil and FAMAS send it x 10,000,000, which overflows the field (only its sign survives), and the Elites none. On 275
// rifle headshot kills of 8 demos the line's end lies a median 19 units from the head with the recorded aim, 13 with the punch
// (tests/logs/new-demos-feedback-2026-11-23.md, A).
const PUNCH_XY = new Set(['ak47', 'aug', 'deagle', 'fiveseven', 'glock18', 'm249', 'm4a1', 'mac10', 'mp5n', 'p228', 'p90', 'sg552', 'tmp', 'ump45']);
const PUNCH_X = new Set(['awp', 'scout', 'g3sg1', 'sg550', 'usp']);
function killPunch(k) {
  if (!D.shotPunch || !k.kang) return null;
  // a kill placed at the death between two snapshots (0.28.6): the fire event comes with the snapshot after it
  const tP = k.retimed === 'death' ? k.tDeathSnap : k.tPos != null ? k.tPos : k.t, sh = D.shots;
  for (let i = 0; i < sh.length; i += 4) {
    if (sh[i + 1] !== k.killer || Math.abs(sh[i] - tP) > 0.001) continue;
    const n = String(D.events[sh[i + 2]] || '').replace(/^.*\//, '').replace(/\.sc$/, '');
    const x = D.shotPunch[i / 2], y = D.shotPunch[i / 2 + 1];
    if (PUNCH_XY.has(n)) return [x / 100, y / 100];
    if (PUNCH_X.has(n)) return [x / 100, 0];
  }
  return null;
}
// the killer's crosshair line at the shot, from his eye to the victim's distance: [eye, end]; withPunch: the bullet's line,
// the killing shot's punch added (killPunch), when his fire event has it
function aimLine(k, withPunch) {
  const eye = killEye(k); // the crouch's eye too (0.28.5, eyeOfs in lookups.js)
  let raw = k.kang ? k.kang[0] : 0; if (raw > 180) raw -= 360;
  const pu = withPunch ? killPunch(k) : null;
  const pitch = (-raw * 3 + (pu ? pu[0] : 0)) * Math.PI / 180, yaw = ((k.kang ? k.kang[1] : 0) + (pu ? pu[1] : 0)) * Math.PI / 180;
  const dist = Math.hypot(k.vpos[0] - eye[0], k.vpos[1] - eye[1], k.vpos[2] - eye[2]);
  return [eye, [eye[0] + Math.cos(pitch) * Math.cos(yaw) * dist, eye[1] + Math.cos(pitch) * Math.sin(yaw) * dist, eye[2] - Math.sin(pitch) * dist]];
}
// The wallbangs the Wallbangs tab lists, with its counts, Copy list and the timeline's diamonds: those in the live rounds,
// less a kill between two players on the same side, which stays a wallbang in the Kills tab, tagged TK there (Sujan, 8 Nov
// 2026: glow on his teammate solo, compLexity vs WeMadeFox, Nuke, IEM4)
function teamKill(k) { return k.killer !== k.victim && !!k.kp && !!k.kteam && k.kteam === k.vteam; }
function listedWbs() { return D.kills.filter((k) => k.wb && !teamKill(k) && M.liveR.some((r) => r.n === k.round)); }
// The killer's recorded aim one snapshot before the shot (0.16 s or less) went through what a bullet hits, its end 24 units
// or less from the victim's middle then (0.27.4, F1b). For a kill whose aim line at the shot is clear: the aim is recorded ten
// to twenty times a second, so it can swing off the cover only at the kill's own snapshot (bartZi's M4A1 on Edward, Na`Vi vs
// WinFakt, Train, ESWC 2011, R8 1:29: seven bullets through the wheel end by their damage, the aim through it 0.05 s before
// the kill, 17.7 units beside him at it; Sujan, 20 Nov 2026: a partial wallbang; tests/logs/new-demos-feedback-2026-11-20.md).
function aimInCoverBefore(k, tP) {
  // a kill placed at the death between two snapshots (0.28.6): the snapshot before is the one at or before it
  const S = D.stride, times = D.times, j = M.idxAt(tP + 1e-4) - (k.retimed === 'death' ? 0 : 1), a = D.slots[k.killer], v = D.slots[k.victim];
  if (j < 0 || !a || !v || isNaN(a[j * S]) || isNaN(v[j * S]) || tP - times[j] > 0.16) return false;
  const eye = [a[j * S], a[j * S + 1], a[j * S + 2] + eyeOfs(a, times, j, times[j])];
  let raw = a[j * S + 4]; if (raw > 180) raw -= 360;
  const pitch = -raw * 3 * Math.PI / 180, yaw = a[j * S + 3] * Math.PI / 180;
  const vp = [v[j * S], v[j * S + 1], v[j * S + 2]], dist = Math.hypot(vp[0] - eye[0], vp[1] - eye[1], vp[2] - eye[2]);
  const end = [eye[0] + Math.cos(pitch) * Math.cos(yaw) * dist, eye[1] + Math.cos(pitch) * Math.sin(yaw) * dist, eye[2] - Math.sin(pitch) * dist];
  const mid = [vp[0], vp[1], vp[2] + (v[j * S + 7] ? 4 : 10)];
  if (Math.hypot(end[0] - mid[0], end[1] - mid[1], end[2] - mid[2]) > 24) return false;
  const skip = brokenSet(times[j] - 0.05); for (const s of MAP.bsp.solids) if (s.shootable) skip.add(s.model);
  return solidAlong(MAP.bsp, eye, end, 2, skip, posesAt(times[j] - 0.05), 'bullet').solid > 0;
}
// The server's own mark where the killing bullet struck him (4a, 0.28.6; Sujan, 1 Dec 2026, item 4 of his feedback batch):
// TraceAttack puts the blood sprite, or the helmet's sparks, at the point the bullet hit his hitbox, lag compensation already
// in it (ReGameDLL player.cpp:722-733, 799-812; D.hitPoints), in the snapshot that shows the death. When the line from the
// killer's eye to that mark crosses 2 units of cover or less and a point 2 units above the mark is in view, the bullet hit a
// part of him the killer could see: the kill reads as a partial wallbang, never a full one. pita on LuRppIS (fnatic vs WinFakt,
// Mirage, e-Stars 2011, R19 C4 0:15): the line to the blood clips half a unit of the crate's corner, the top of his head
// over it (Sujan: the top of his head was in view). The lines are sampled every half unit. True, or null with no mark.
function markInView(k, eye, skip, poses) {
  const H = D.hitPoints; if (!H || !H.length || !k.vpos) return null;
  const tD = k.tDeathSnap != null ? k.tDeathSnap : k.t;
  let any = null;
  for (let i = 0; i < H.length; i += 5) {
    if (Math.abs(H[i] - tD) > 0.001) continue;
    const m = [H[i + 1], H[i + 2], H[i + 3]];
    if (Math.hypot(m[0] - k.vpos[0], m[1] - k.vpos[1]) > 40 || Math.abs(m[2] - k.vpos[2]) > 48) continue;
    any = false;
    if (solidAlong(MAP.bsp, eye, m, 0.5, skip, poses, 'bullet').solid <= 2 && solidAlong(MAP.bsp, eye, [m[0], m[1], m[2] + 2], 0.5, skip, poses).solid === 0) return true;
  }
  return any;
}
// a kill the picture check looks at: a wallbang candidate, or a sliver kill (part of the victim seen, the crosshair through
// cover) in a live round that the damage rule doesn't rule out
function seenCand(k) { return !!(k.wb || (k.seenAim && M.liveR.some((r) => r.n === k.round) && !tooMuchDamage(k))); }
// The weaker of two labels (0.28.6; Sujan, 1 Dec 2026): a kill moved for a skipped snapshot, or by item 5 off a shot that had
// already hit (retimeKills), is judged at its new moment and, by a copy (M.twins), where 0.28.5 judged it (the message's
// snapshot, the shot); once the picture check is done (or can't run), it takes the weaker label, none before partial before
// full: a full wallbang needs the victim hidden at both. k.judgedAt names the old moment when it wins. Returns whether there
// were any.
const TWIN_FIELDS = ['wb', 'seenAim', 'aimBefore', 'seenPx', 'markSeen', 'partLine', 'keep', 'kpos', 'kang', 'kduck', 'vpos', 'vduck', 'tPos', 'retimed'];
function settleTwins() {
  const tw = (M && M.twins) || []; if (!tw.length) return false;
  computeHits(); // the damage rules on both
  const rank = (k) => (!k.wb ? 0 : k.wb.loose ? 1 : 2);
  for (const t of tw) {
    const k = t.twinOf;
    if (rank(t) < rank(k)) { for (const f of TWIN_FIELDS) k[f] = t[f]; k.judgedAt = t.label; }
    k.resolved = true; k.twin = null;
  }
  M.twins = [];
  return true;
}
function computeWallbangs() {
  if (!MAP || !D) return;
  const bsp = MAP.bsp;
  let skip = null; // breakables already broken when this kill happened (e.g. a shot-out vent)
  let poses = null; // doors where they were when this kill happened (open either way, or closed)
  const bodyVisible = (eye, v) => {
    const dx = v[0] - eye[0], dy = v[1] - eye[1]; const hl = Math.hypot(dx, dy) || 1; const px = -dy / hl, py = dx / hl;
    // the top row at 24 over a standing victim's origin since 0.27.5 (F4′; 30 up to 0.27.4): the posed model's top is 24.5 to 26.6
    // over it, so a clear line at 30 passed over his head (pasha on Tentpole, Sweden vs Poland, Dust2, 8 Apr 2009, R15 1:09:
    // two points at 30 over the wall's top, 0 pixels of him; Sujan, 23 Nov 2026: a wallbang)
    const zs = v[3] ? [-12, 0, 10, 16] : [-30, -12, 6, 22, 24];
    for (const z of zs) for (const sd of [-12, 0, 12]) if (solidAlong(bsp, eye, [v[0] + px * sd, v[1] + py * sd, v[2] + z], 2, skip, poses).solid === 0) return true;
    return false;
  };
  // Not cover: what bullets break (Nuke's vents and upper windows; a kill through them isn't a wallbang, Sujan,
  // 23 Oct 2026). Glass that doesn't break (Nuke's sliding doors at the lower site) and fences, grates and ladders
  // stay cover (Sujan, 23 Oct 2026); the picture check (checkSeen) draws their holes open, so a victim seen through
  // one reads LOOSE (Sujan, 2 Nov 2026). Invisible brushes are never cover (solidAlong in bsp.js).
  const notCover = bsp.solids.filter((s) => s.shootable).map((s) => s.model);
  // a kill with a second moment to judge (k.alt, retimeKills) is judged there too, by a copy that's never shown (settleTwins)
  M.twins = D.kills.filter((k) => k.alt && !k.resolved).map((k) => (k.twin = Object.assign({}, k, k.alt, { twinOf: k, twin: null, alt: null, burst: null, shotHit: false })));
  const judged = D.kills.concat(M.twins);
  for (const k of judged) {
    k.wb = null; k.seenPx = null; k.seenAim = null; k.keep = null; k.aimBefore = null; k.partLine = null; k.markSeen = null;
    if (!k.kpos || !k.vpos || k.killer === k.victim || NO_WB.has(k.weapon) || ONE_SURFACE.has(k.weapon)) continue;
    const vNow = [...k.vpos, k.vduck];
    const tP = k.tPos != null ? k.tPos : k.t;
    skip = brokenSet(tP - 0.05); for (const m of notCover) skip.add(m);
    poses = posesAt(tP - 0.05);
    const seen = bodyVisible(killEye(k), vNow);
    if (!seen && tooMuchDamage(k)) continue;
    let [eye, end] = aimLine(k);
    // the crosshair line goes through what a bullet hits (the 15 points above are sight lines)
    let aim = solidAlong(bsp, eye, end, 2, skip, poses, 'bullet');
    // F4′ (0.27.5; Sujan, 23 Nov 2026): a clear recorded aim is checked again on the bullet's line, the killing shot's punch
    // added (killPunch); through cover there, that line is the aim. A recorded aim through cover stays as it is: letting the punch
    // clear it broke 33 of Sujan's 243 confirmed answers. RobbaN's AK-47 on whiMp (SK Gaming vs mTw, Tuscan, WCG 2008 final, R30
    // 1:22): the recorded aim 36 units off him beside the crate, the punch 4.3° up, the bullet's line through 20 units of the
    // crate, 8 from his head (Sujan: a partial wallbang). No limit on the punch's size: 1° and 8 units would drop alleN on tacky
    // (Sweden vs Norway, Dust2, ASUS ENC 2010, R20 1:18; 2.6°, 4 units; Sujan: partial).
    const endP = killPunch(k) ? aimLine(k, true)[1] : null;
    if (aim.solid === 0 && endP) { const aP = solidAlong(bsp, eye, endP, 2, skip, poses, 'bullet'); if (aP.solid > 0) { end = endP; aim = aP; } }
    // A kill placed at the death between two snapshots (retimeKills, 0.28.6) has its aim read between them, which is no aim
    // at all across a flick: with none of the victim in view, the line to the part the kill hit (his head for a headshot, his
    // middle otherwise) is the bullet's line when it goes through cover. cArn on starix (fnatic vs Na`Vi, Train, GC Shanghai
    // 2010, R29 0:57): the aim between the snapshots passes 65 units from starix's head through no cover, the line to his head
    // through about 39 units of the wall (Sujan: a wallbang)
    if (k.retimed === 'death' && !seen) {
      const part = [k.vpos[0], k.vpos[1], k.vpos[2] + (k.hs ? (k.vduck ? 16 : 28) : (k.vduck ? 4 : 10))];
      const pl = solidAlong(bsp, eye, part, 2, skip, poses, 'bullet');
      if (pl.solid > 0) { end = part; aim = pl; k.partLine = true; }
    }
    const mid = solidAlong(bsp, eye, [k.vpos[0], k.vpos[1], k.vpos[2] + (k.vduck ? 4 : 6)], 2, skip, poses, 'bullet');
    // crosshair had a clear line: the victim was hit in the open, unless part of him was seen, the line to his middle goes
    // through cover and the aim one snapshot before went through it (aimInCoverBefore): then the damage rule in computeHits
    // decides, as for the seen kills with the crosshair through cover (0.27.4, F1b; Sujan, 20 Nov 2026, after checking three
    // of the 18 kills it adds on the 83 test demos in his game: AGAiN vs Na`Vi, Train, 24 Oct 2011, R21 1:23, NEO on Edward;
    // fnatic vs EG, Dust2, EM3 Global Finals 2009, R22 1:44, Gux on Warden; Burning vs FairFrag, Inferno, ESWC 2010, R14 C4
    // 0:29, NTEP on DIODE). Never the picture check: the aim at the shot doesn't go through cover.
    if (aim.solid === 0) {
      // F4′ (0.27.5): or the aim, the punch added when there is one, ends more than 24 units from the part the kill hit (his head for
      // a headshot, his middle otherwise) with the line to that part through cover: the bullet didn't fly where the aim was
      // recorded. As for F1b, only the damage rule can then make it a partial wallbang. PeRRy's AK-47 on REAL (Norway vs Romania,
      // Tuscan, 12 Feb 2009, R14 1:31): the aim with the punch 26 units from his head, the line to it through 18 units of wood,
      // PeRRy's −12 0.44 s before through it (Sujan, 23 Nov 2026: a partial wallbang)
      const part = [k.vpos[0], k.vpos[1], k.vpos[2] + (k.hs ? (k.vduck ? 16 : 28) : (k.vduck ? 4 : 10))], endM = endP || end;
      let miss = null;
      if (seen && Math.hypot(endM[0] - part[0], endM[1] - part[1], endM[2] - part[2]) > 24) { const ps = solidAlong(bsp, eye, part, 2, skip, poses, 'bullet'); if (ps.solid > 0) miss = ps; }
      if (miss) k.aimBefore = { thick: Math.round(miss.solid), aim: 0, what: miss.hit.some((h) => h.model !== 0) ? 'object' : 'wall', eye };
      else if (seen && mid.solid > 0 && aimInCoverBefore(k, tP)) k.aimBefore = { thick: Math.round(mid.solid), aim: 0, what: mid.hit.some((h) => h.model !== 0) ? 'object' : 'wall', eye };
      continue;
    }
    const hit = aim.hit;
    // 4a, read where a full wallbang is decided, here and in checkSeen: only for a kill placed at a death sound with no fire event,
    // judged after the shot with the victim posed dying (Sujan, 1 Dec 2026). The mark is where the shooter saw the victim, lag
    // compensation in it, about 0.1 s back; on kills that arrive on time it turned 8 full wallbangs partial on the 92 test demos,
    // PASHA on gob b among them (mousesports vs AGAiN, Inferno, ESWC 2011 final, R18 1:09; Sujan: hidden), where the labels
    // judge the demo's positions at the shot (Sujan, 20 Nov 2026)
    k.markSeen = k.retimed === 'sound' ? markInView(k, eye, skip, poses) : null;
    // part of him in view to the 15 points, but the crosshair line goes through cover: computeHits makes it a loose
    // wallbang when the demo's damage shows one of the killer's bullets went through a surface in the same spray
    // (Sujan, 28 Oct 2026; measured with tests/page/seen_through_cover.js), and the picture check lists it when the
    // killer's view shows under 50 pixels of him: strict at 0, LOOSE from 1 (a sliver kill, Sujan, 30 Oct 2026; checkSeen
    // in view3d.part.js)
    if (seen) { k.seenAim = { thick: Math.round(aim.solid > 0 ? aim.solid : mid.solid), aim: Math.round(aim.solid), what: hit.some((h) => h.model !== 0) ? 'object' : 'wall', eye }; continue; }
    k.wb = { thick: Math.round(aim.solid > 0 ? aim.solid : mid.solid), aim: Math.round(aim.solid), what: hit.some((h) => h.model !== 0) ? 'object' : 'wall', eye };
    if (k.markSeen) k.wb.loose = 'mark';
  }
  // a kill that lands on a skip across a round restart was judged from the next round's spawns, thousands of units
  // apart (4,000 units of "wall" for Orwall's AWP kill on coNTE, roccat vs fnatic, Inferno, R21): nothing to judge
  for (const k of judged) if ((k.wb || k.seenAim || k.aimBefore) && (M.skipRestart || []).some((st) => Math.abs(st - k.t) <= 0.3)) { k.wb = null; k.seenAim = null; k.aimBefore = null; }
  M.wbs = listedWbs();
  renderPane(); drawTimeline();
  // then the picture check (checkSeen, view3d.part.js), once the 3D map is built: loadMap builds it right after this
  setTimeout(() => { if (typeof checkSeen === 'function') checkSeen(); }, 0);
  computeHits();
}

// ---------------- wallbang damage: hits through cover that didn't kill (trial, wip/wallbang-hits) ----------------
// Sujan's level 3 (24 Oct 2026), rules decided 25 Oct 2026, fixed from his check of 24 bursts (26 Oct 2026; the
// prototype is tests/page/wb_hits.js). HLTV sends each player's health whenever it changes, and the game plays a hit
// sound on the player hit. Every health drop he survives with a hit sound in the same snapshot is tied to the enemy
// who fired in the 0.2 s before it and whose crosshair passes closest to him (in demos that lose fire events, an
// enemy aiming within 32 units of him), measured to the server's mark of the bullet where there is one (0.28.7); it is
// through cover when the crosshair line and the line to the part hit (head for a headshot sound) both pass through what
// a bullet hits. Left out: hits near a grenade blast, a drop on landing after a fall of 100 units or more (the game
// plays the same hit sound for fall damage), more damage than one surface lets through at that distance for the part and
// armour the hit sound shows (wallCap, 0.28.7), guns whose bullets stop at the first surface. Hits on one victim within 2 s of the last make a burst; hits in the open neither break it nor count.
// A burst ending in a wallbang kill (strict or loose) joins it, the kill taking what he had left. Listed from 35 HP, or
// whatever its total when it ends in a wallbang kill (1 Nov 2026).
const HITS_MIN = 35;
function computeHits() {
  M.bursts = []; M.hitByV = {}; M.hits = null; M.drops = null; M.hpBefore = null;
  if (D) for (const k of D.kills) k.burst = null; // run again once the picture check lists a sliver kill (checkSeen)
  // POV mode: no wallbang damage, and with it no loose wallbang from damage (Sujan, 29 Oct 2026). The server sends a
  // player his teammates' health only, so most hits can't be seen; the damage finder hasn't been checked there.
  if (!MAP || !D || !D.hp || D.povOn) return;
  const bsp = MAP.bsp, S = D.stride, times = D.times;
  const idx = (t) => { let lo = 0, hi = times.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (times[m] <= t + 1e-4) lo = m; else hi = m - 1; } return lo; };
  const team = (e, i) => { const n = playerModelName(D.slots[e][i * S + 8]).toLowerCase(); return /terror|leet|arctic|guerilla/.test(n) ? 'T' : /urban|gsg9|sas|gign|vip/.test(n) ? 'CT' : null; };
  const sname = (i) => String((D.sounds && D.sounds[i]) || '').toLowerCase();
  const hits = {}; const sn = D.snds || [];
  for (let i = 0; i < sn.length; i += 10) { const n = sname(sn[i + 1]); if (/player\/(bhit|headshot)/.test(n)) (hits[sn[i + 2]] || (hits[sn[i + 2]] = [])).push([sn[i], /headshot|helmet/.test(n), /helmet/.test(n) ? 'helmet' : /headshot/.test(n) ? 'headshot' : /kevlar/.test(n) ? 'kevlar' : 'flesh']); }
  const evGun = (i) => String((D.events && D.events[i]) || '').toLowerCase().replace(/^.*\//, '').replace(/\.sc$/, '').replace(/^mp5n$/, 'mp5navy').replace(/^elite_(left|right)$/, 'elite');
  const shots = {}, gunAt = {}, bpAt = {}; const sh = D.shots || [];
  for (let i = 0; i < sh.length; i += 4) { (shots[sh[i + 1]] || (shots[sh[i + 1]] = [])).push(sh[i]); (gunAt[sh[i + 1]] || (gunAt[sh[i + 1]] = [])).push(evGun(sh[i + 2])); (bpAt[sh[i + 1]] || (bpAt[sh[i + 1]] = [])).push(sh[i + 3]); }
  // his M4A1's silencer at a moment: the flag of his last M4A1 fire event in the 2 s before (bparam1, wpn_m4a1.cpp:200-201), or null
  const silAt = (se, t) => { const ts = shots[se] || []; for (let j = ts.length - 1; j >= 0; j--) { if (ts[j] > t + 0.001) continue; if (ts[j] < t - 2) break; if (gunAt[se][j] === 'm4a1') return !!bpAt[se][j]; } return null; };
  // Does this demo keep its fire events? Measured on 27 Oct 2026 by whether each gun kill's killer has a fire event at
  // the kill: 94 to 100% in the 2010 and 2011 Nuke demos (k1ck vs eq, DreamHack Winter 2011: 193 of 193), 47 to 71% in
  // the 2008 and 2009 ones (tyloo vs mTw, e-Stars Seoul 2009: 114 of 235; the rest missing or 0.1 to 0.3 s late). Where
  // they're kept, an enemy with no fire event at a hit didn't fire it: n0rx, aiming 9 units off szrtech, took mUtcb's
  // 36 HS (k1ck vs eq, R25 1:24; n0rx's first shot came 0.09 s later), and coachi took fox's FAMAS headshot on EneRyYyYy
  // (R26 1:30; coachi's first shot came 0.6 s later; 78 is what fox's FAMAS does to a helmet from 708 units, coachi's M4
  // from 799 would do 84). So enemies merely aiming at him compete only in demos that lose fire events (Go on zonic).
  let gk = 0, gkf = 0;
  for (const k of D.kills) {
    if (k.killer === k.victim || !MAX_DMG[k.weapon] || ONE_SURFACE.has(k.weapon)) continue;
    const t = k.tMsg != null ? k.tMsg : k.t; gk++;
    if ((shots[k.killer] || []).some((x) => x >= t - 0.25 && x <= t + 0.001)) gkf++;
  }
  const firesKept = M.firesKept = gk >= 20 && gkf / gk >= 0.9;
  const booms = []; const bm = D.booms || []; for (let i = 0; i < bm.length; i += 4) booms.push([bm[i], bm[i + 1], bm[i + 2], bm[i + 3]]);
  const notCover = bsp.solids.filter((x) => x.shootable).map((x) => x.model);
  const live = (t) => M.liveR.find((r) => t >= r.start && (r.end == null || t <= r.end + 0.5));
  const starts = (M.rounds || []).map((r) => r.start).sort((x, y) => x - y);
  // health in the snapshot of a skip across a round restart counts in the round before it (Sujan, 8 Nov 2026): taz went
  // from 32 to 5 in R3's missing end (SK vs AGAiN, Train, Arbalet Cup Europe 2009, demo 14:10), which counted from R4's
  // 100 read "−95 at freeze 0:10"
  const roundOf = (t) => { const at = onRestartSkip(t) ? t - 0.06 : t; let k = -1; for (let j = 0; j < starts.length && starts[j] <= at; j++) k = j; return k; };
  const last = {}, lastR = {}, drops = [], hpLog = {};
  for (let i = 0; i < D.hp.length; i += 3) {
    const t = D.hp[i], e = D.hp[i + 1], v = D.hp[i + 2], rn = roundOf(t);
    let p = last[e]; if (lastR[e] !== rn) p = 100;
    last[e] = v; lastR[e] = rn; (hpLog[e] || (hpLog[e] = [])).push([t, v]);
    if (v > 0 && v < p) drops.push({ t, e, dmg: p - v });
    else if (v === 0 && p > 0) drops.push({ t, e, dmg: p, dead: true }); // the killing hit takes its own sound (judged as the kill, not here)
  }
  const hpBefore = (e, t) => { let h = 100; const rn = roundOf(t); for (const [tt, v] of hpLog[e] || []) { if (tt > t + 1e-4) break; if (v > 0 && roundOf(tt) === rn) h = v; } return h; };
  const aimAt = (a, i, vp, head, vduck) => {
    const eye = [a[i * S], a[i * S + 1], a[i * S + 2] + eyeOfs(a, times, i, times[i])];
    let raw = a[i * S + 4]; if (raw > 180) raw -= 360;
    const pitch = -raw * 3 * Math.PI / 180, yaw = a[i * S + 3] * Math.PI / 180;
    const dir = [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch)];
    const tgt = [vp[0], vp[1], vp[2] + (head ? (vduck ? 16 : 28) : (vduck ? 4 : 10))];
    const rel = [tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]];
    const along = rel[0] * dir[0] + rel[1] * dir[1] + rel[2] * dir[2];
    const off = Math.hypot(rel[0] - dir[0] * along, rel[1] - dir[1] * along, rel[2] - dir[2] * along);
    return { eye, dir, along, off, tgt };
  };
  // The aim to the server's mark (0.28.7; Sujan, 1 Dec 2026, item 6 B of tests/logs/feedback-2026-12-01.md): where the
  // server marked the bullet on him (blood, or a helmet's sparks: D.hitPoints, lag compensation already in it; none on an
  // armoured body hit, TraceAttack in ReGameDLL player.cpp), each shooter's offset is measured to that mark instead of the
  // estimate of his head or middle, from his eye and crosshair at the hit's snapshot and at the one before (when the
  // bullet left), the nearer of the two. Zeus on DsN (fnatic vs Na`Vi, Dust2, Global Challenge Shanghai 2010, R19 0:42):
  // Zeus's crosshair passes 0.8 units from the helmet's sparks, ceh9's 31.9, and the Wall damage row was ceh9's
  // (Sujan confirmed Zeus in his game; tests/logs/pr-c-before-building-2026-12-01.md)
  const HP = D.hitPoints || [], markAt = {};
  for (let k = 0; k < HP.length; k += 5) (markAt[Math.round(HP[k] * 1000)] || (markAt[Math.round(HP[k] * 1000)] = [])).push(k);
  // a mark of the kind his hit sound shows: sparks (size -1) for a helmet, blood for a bare head or flesh, none for an
  // armoured body (kevlar), so a drop doesn't take the mark of another bullet in the same snapshot
  const marksOn = (e, hs, vp) => {
    const out = [];
    for (const [t, , cls] of hs) for (let r = -1; r <= 1; r++) for (const k of markAt[Math.round(t * 1000) + r] || []) {
      if (Math.abs(HP[k] - t) > 0.001 || cls === 'kevlar' || (cls === 'helmet') !== (HP[k + 4] === -1)) continue;
      const m = [HP[k + 1], HP[k + 2], HP[k + 3]];
      if (Math.hypot(m[0] - vp[0], m[1] - vp[1]) <= 40 && Math.abs(m[2] - vp[2]) <= 48 && !out.some((x) => x[0] === m[0] && x[1] === m[1] && x[2] === m[2])) out.push(m);
    }
    return out;
  };
  const markOff = (a, i, marks) => {
    let best = Infinity;
    for (const j of [i, i - 1]) {
      if (j < 0 || isNaN(a[j * S])) continue;
      const eye = [a[j * S], a[j * S + 1], a[j * S + 2] + eyeOfs(a, times, j, times[j])];
      let raw = a[j * S + 4]; if (raw > 180) raw -= 360;
      const pitch = -raw * 3 * Math.PI / 180, yaw = a[j * S + 3] * Math.PI / 180;
      const dir = [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), -Math.sin(pitch)];
      for (const m of marks) {
        const rel = [m[0] - eye[0], m[1] - eye[1], m[2] - eye[2]], along = rel[0] * dir[0] + rel[1] * dir[1] + rel[2] * dir[2];
        if (along > 0) best = Math.min(best, Math.hypot(rel[0] - dir[0] * along, rel[1] - dir[1] * along, rel[2] - dir[2] * along));
      }
    }
    return best;
  };
  // the candidate's offset for the pick: to the mark when there is one, else to the estimate as before
  const pickOff = (c, a, i, marks) => { c.offEst = c.off; if (marks.length) { const m = markOff(a, i, marks); if (m < Infinity) { c.off = m; c.byMark = true; } } return c; };
  // When no shooter is clear and the hit's source is unknown. Measured to the estimate, as before 0.28.7: the nearest more
  // than 64 units off (96 when he's the only one and fired), or the next within 16 units of him. Measured to the mark
  // (Sujan, 1 Dec 2026, from the margin run in tests/logs/pr-c-before-building-2026-12-01.md, 6): the nearest more than 64
  // units off even alone (cyx's 92 on allen, mousesports vs SK, Nuke, Extreme Masters II, R22 1:45), or the next within 8
  // units of him when the next is measured to the mark too (16 lost trace's −49 on starix to Sunde, 4.9 against 15.5:
  // mTw vs Na`Vi, Tuscan, ESWC 2010, R9 1:24)
  const unclear = (cands, loneShot) => {
    const c = cands[0], n = cands[1];
    return c.off > (!n && loneShot && !c.byMark ? 96 : 64) || (n && n.off - c.off < (c.byMark && n.byMark ? 8 : 16));
  };
  // how the shooter was picked, for tests/page/hits_dump.js
  const pkOf = (c, cands) => ({ off: c.off, est: c.offEst, mark: !!c.byMark, shot: c.shot, dying: !!c.dying, n: cands.length, next: cands[1] ? [cands[1].e, cands[1].off, !!cands[1].byMark] : null });
  // A dying shooter's gun (0.28.7; Sujan, 1 Dec 2026, item 6 A): a player who dies in the hit's snapshot has no gun model
  // there (the game clears it in Killed, ReGameDLL player.cpp:1898), so he keeps the gun of the snapshot before; Zeus died
  // in the snapshot of his hit on DsN, above
  const DS = D.deathStarts || [], diesAt = {};
  for (let k = 0; k < DS.length; k += 9) (diesAt[DS[k + 1]] || (diesAt[DS[k + 1]] = [])).push(DS[k]);
  const cover = [], proven = [];
  // Each health drop is paired with its hit sound (26 Oct 2026). The sound comes at the moment of the hit; in some demos
  // the health follows it by a tenth of a second or more, several readings at once (tyloo vs mTw, Nuke, e-Stars Seoul
  // 2009, R15: zonic's 58 to 48, 38 and 0 arrive 0.1 to 0.33 s after their hit sounds; NoA vs Pentagram, Train 2006,
  // R10: neo's 70 to 49 comes 0.11 s after its sound). So the earliest unused hit sound on him up to 0.4 s before each
  // drop goes with it, one per drop; when several drops arrive at one moment, the last takes the sounds left (two
  // bullets between two readings). The hit is judged at the sound's time.
  const used = new Set();
  const byT = {}; for (const d of drops) (byT[d.e + ':' + d.t] || (byT[d.e + ':' + d.t] = [])).push(d);
  for (const key in byT) {
    const grp = byT[key], e = grp[0].e, t0 = grp[0].t;
    const W = (hits[e] || []).map((h, k) => [h, k]).filter(([h, k]) => !used.has(e + ':' + k) && h[0] >= t0 - 0.4 && h[0] <= t0 + 0.02);
    grp.forEach((d, gi) => {
      if (!W.length) return;
      const take = gi < grp.length - 1 ? [W.shift()] : W.splice(0);
      for (const [, k] of take) used.add(e + ':' + k);
      d.snd = take.map(([h]) => h);
    });
  }
  const why = M.hitWhy = []; const dv = window.__debugV; // for tests: why each of one victim's drops was or wasn't counted
  const note = (d, r) => { if (dv && d.e === dv.v && d.t >= dv.from && d.t <= dv.to) why.push(`${d.t.toFixed(3)} -${d.dmg} ${r}`); };
  for (const d of drops) {
    if (d.dead || !live(d.t) || !d.snd) { if (!d.dead) note(d, d.snd ? 'not live' : 'no hit sound'); continue; }
    // a hit in the missing stretch of a skip across a restart: who fired it, and from where, isn't in the file
    if (onRestartSkip(d.t)) { note(d, 'skip across a restart'); continue; }
    const hs = d.snd, th = hs[0][0];
    const head = hs.some(([, h]) => h);
    const i = idx(th), v = D.slots[d.e]; if (!v || isNaN(v[i * S])) continue;
    const vp = [v[i * S], v[i * S + 1], v[i * S + 2]], vduck = v[i * S + 7];
    let zTop = vp[2]; for (let j = i; j >= 0 && times[j] >= th - 1; j--) if (!isNaN(v[j * S + 2])) zTop = Math.max(zTop, v[j * S + 2]);
    if (zTop - vp[2] >= 100 && (i >= 2 ? v[(i - 2) * S + 2] : vp[2]) - vp[2] >= 20) { d.from = 'fall'; note(d, 'fall'); continue; }
    if (booms.some(([t, x, y, z]) => th - t >= -0.05 && th - t < 0.4 && Math.hypot(x - vp[0], y - vp[1], z - vp[2]) < 450)) { d.from = 'grenade'; note(d, 'grenade'); continue; }
    const vt = team(d.e, i), cands = [], seen = new Set(), marks = marksOn(d.e, hs, vp);
    for (const e in shots) {
      const se = +e; if (se === d.e) continue;
      let li = -1; shots[se].forEach((t, j) => { if (t >= th - 0.2 && t <= th + 0.001) li = j; }); if (li < 0) continue;
      const gun = gunAt[se][li]; if (ONE_SURFACE.has(gun) || /knife|grenade|flash|smoke/.test(gun)) continue;
      const a = D.slots[se]; if (!a || isNaN(a[i * S]) || team(se, i) === vt) continue;
      const c = aimAt(a, i, vp, head, vduck); if (c.along <= 0) continue;
      cands.push(Object.assign(pickOff(c, a, i, marks), { e: se, gun, shot: true })); seen.add(se);
    }
    // enemies whose fire events the demo left out still count when they aim at him (26 Oct 2026: Go's spray on zonic,
    // tyloo vs mTw, Nuke, R15, has one fire event in two seconds, so GoodRifle, 76 units off, got his headshot)
    // Since 0.27.4 (F3b) an enemy holding a pistol, SMG or shotgun competes here too; a hit pinned on him is in the open, since
    // his bullet stops at the first surface (below). WUZZ's USP on bAiL (WeMadeFox vs ATE Gaming, Dust2, MSI Beat IT! 2010, R20
    // 1:14), aimed 4 to 17 units from him at all six hits, lost them to Rshkhn^'s Deagle 15 units off through 899 units of map, a
    // Wall damage row of 46 (Sujan, 20 Nov 2026: nobody hit him through a wall; he died to the USP). Only in demos that lose
    // fire events: letting these guns' fire events compete as well broke two of Sujan's loose-by-damage answers.
    for (const e in D.slots) {
      const se = +e; if (se === d.e || seen.has(se)) continue;
      const a = D.slots[se]; if (!a || isNaN(a[i * S]) || !(a[i * S + 5] > 0) || team(se, i) === vt || team(se, i) == null) continue;
      // the held gun's model, p_mp5.mdl for the MP5, whose fire event is mp5n (evGun above): ONE_SURFACE names it mp5navy
      let gun = weaponShort(D.models[a[i * S + 6]]).replace(/^mp5$/, 'mp5navy');
      let dying = false;
      if (!gun && i > 0 && (diesAt[se] || []).some((t) => Math.abs(t - times[i]) <= 0.001)) { gun = weaponShort(D.models[a[(i - 1) * S + 6]]).replace(/^mp5$/, 'mp5navy'); dying = true; } // 6 A
      if (!MAX_DMG[gun] && !ONE_SURFACE.has(gun)) continue;
      if (firesKept) continue;
      const c = aimAt(a, i, vp, head, vduck); if (c.along > 0) pickOff(c, a, i, marks);
      if (c.along > 0 && c.off <= 32) cands.push(Object.assign(c, { e: se, gun, shot: false, dying }));
    }
    if (!cands.length) { note(d, 'no shooter'); d.alone = { i, th, vp, head, vduck, vt, marks }; continue; }
    cands.sort((x, y) => x.off - y.off);
    const c = cands[0];
    // the only enemy near his line may aim a little wider when the demo has his shot (aim is recorded about ten times a second)
    if (unclear(cands, c.shot)) { d.unk = cands.slice(0, 2).map((x) => [x.e, x.off, !!x.byMark]); note(d, `unknown ${cands.slice(0, 2).map((x) => x.e + ':' + Math.round(x.off)).join(' ')}`); continue; }
    // pinned on one shooter: kept for kill details and Damage numbers (0.26.16), in the order of the demo's health
    // readings; wall turns true below when the hit goes into cover, so the wallbang results don't change
    const hr = d.hit = { t: th, tHp: d.t, v: d.e, s: c.e, dmg: d.dmg, head, gun: c.gun, snd: hs.map((h) => h[2]), dist: Math.hypot(c.tgt[0] - c.eye[0], c.tgt[1] - c.eye[1], c.tgt[2] - c.eye[2]), wall: false,
      pk: pkOf(c, cands) };
    d.from = c.e;
    if (ONE_SURFACE.has(c.gun)) { note(d, `open, one-surface gun ${c.gun} by ${c.e}`); continue; } // can't have gone through a wall (F3b)
    // less damage than his gun does in the open at that distance, for that hit sound: only a surface explains it
    // (level 2 by damage, Sujan 28 Oct 2026). Not when a teammate of the victim fired and aimed near him (team damage
    // is cut), and not when another player stood on the line (a bullet through a player keeps 0.75: cArNaGe on
    // STRIKE, Sweden vs Ukraine, Train, ClanBase NationsCup XI, R22 C4 0:07, Sujan's catch)
    const lo = openLow(c.gun, Math.hypot(c.tgt[0] - c.eye[0], c.tgt[1] - c.eye[1], c.tgt[2] - c.eye[2]), hs.map((h) => h[2]));
    if (lo && d.dmg < lo - 1) {
      let other = false;
      for (const e in D.slots) {
        const se = +e; if (se === c.e || se === d.e) continue;
        const p = D.slots[se]; if (!p || isNaN(p[i * S]) || !(p[i * S + 5] > 0)) continue;
        if (team(se, i) === vt && (shots[se] || []).some((t) => t >= th - 0.2 && t <= th + 0.001) && aimAt(p, i, vp, head, vduck).off <= 32) { other = true; break; }
        const u = [c.tgt[0] - c.eye[0], c.tgt[1] - c.eye[1], c.tgt[2] - c.eye[2]], L = Math.hypot(...u), rel = [p[i * S] - c.eye[0], p[i * S + 1] - c.eye[1], p[i * S + 2] + 18 - c.eye[2]];
        const al = (rel[0] * u[0] + rel[1] * u[1] + rel[2] * u[2]) / L;
        if (al > 20 && al < L - 10 && Math.hypot(...rel.map((x, j) => x - u[j] / L * al)) < 32) { other = true; break; }
      }
      if (!other) proven.push({ t: th, v: d.e, s: c.e, dmg: d.dmg, head, gun: c.gun, open: lo, hit: hr });
    }
    if (GUN_DMG[c.gun] && d.dmg > wallCap(c.gun, hr.dist, hs.map((h) => h[2]), silAt(c.e, th))) { note(d, 'too much for a wall'); continue; }
    const skip = brokenSet(th - 0.05); for (const m of notCover) skip.add(m);
    const poses = posesAt(th - 0.05);
    const end = [c.eye[0] + c.dir[0] * c.along, c.eye[1] + c.dir[1] * c.along, c.eye[2] + c.dir[2] * c.along];
    // the line to the part of him the damage points to (Sujan, 8 Nov 2026): a hit doing what his gun does in the open to a
    // leg, the chest or the stomach at that distance is also judged on the line to that part, open when it's clear.
    // RobbaN's AWP on Zeus (SK vs Na`Vi, Dust2, IEM4, R30 1:30) took 83, exactly a leg in the open at 1526 units, with his
    // legs in view and his body behind the wall; judged on the line to his middle alone, it read as through the wall. The
    // line to his middle still counts too: a hit with the damage of one in the open isn't made a wallbang by a blocked
    // line to a leg (on the test demos that would have added 5 damage rows). A leg is judged on five heights from his feet
    // to his hips (PART_Z), since only part of it may show.
    const fit = head || hs.length !== 1 ? [] : openParts(c.gun, hr.dist, hs[0][2], d.dmg);
    const zoneTo = [c.tgt, ...fit.flatMap((pt) => PART_Z[pt][vduck ? 1 : 0].map((z) => [vp[0], vp[1], vp[2] + z]))];
    const aimS = solidAlong(bsp, c.eye, end, 2, skip, poses, 'bullet').solid, zoneS = Math.min(...zoneTo.map((to) => solidAlong(bsp, c.eye, to, 2, skip, poses, 'bullet').solid));
    if (aimS === 0 || zoneS === 0) { note(d, `open aim ${Math.round(aimS)} zone ${Math.round(zoneS)} off ${Math.round(c.off)} by ${c.e}`); continue; }
    note(d, `cover by ${c.e} off ${Math.round(c.off)}`);
    cover.push({ t: th, v: d.e, s: c.e, dmg: d.dmg, head, gun: c.gun }); hr.wall = true;
  }
  // seen kills with the crosshair through cover (computeWallbangs) become loose wallbangs when a bullet of the
  // killer's that only a surface explains landed 0.5 s or less before the kill (Sujan, 28 Oct 2026: the same spray
  // only; a hit matched by his aim alone counts here, since the kill confirms he was shooting at him then). Their
  // hits through a surface join the burst, so the kill shows its numbers.
  // since 0.27.4 also the kills whose aim at the shot is clear but went through cover a snapshot before (k.aimBefore, F1b)
  const withTwins = D.kills.concat(M.twins || []);
  for (const k of withTwins) {
    const base = k.seenAim || k.aimBefore;
    if (!base || (k.wb && k.wb.loose !== 'dmg') || !M.liveR.some((r) => r.n === k.round)) continue;
    const mine = proven.filter((p) => p.v === k.victim && p.s === k.killer && p.t <= k.t + 0.01 && k.t - p.t <= 2);
    // a millisecond more for rounding: the demo's times are 32-bit floats, so Darky's hit on n0rx (k1ck vs eq, Nuke,
    // DreamHack Winter 2011, R15 C4 0:10) reads 0.500244 s before the kill (Sujan, 30 Oct 2026: it counts)
    const near = mine.filter((p) => k.t - p.t <= 0.501);
    if (!near.length) continue;
    k.wb = Object.assign({}, base, { loose: 'dmg', dmg: near[near.length - 1] }); k.seenPx = -2;
    if (!k.twinOf) for (const p of mine) if (!cover.some((x) => x.t === p.t && x.v === p.v)) { cover.push(p); p.hit.wall = true; }
  }
  // A strict wallbang reads LOOSE when the killer's bullet on him just before the kill did the full damage of a hit in the
  // open (Sujan, 8 Nov 2026): a health drop of his with a hit sound 0.15 s or less before the kill, the killer firing in the
  // 0.2 s before it, at least what his gun does in the open at that distance for that hit sound. Edward-FoCuS on Gux
  // (SK vs Na`Vi, Dust2, IEM4, R11 0:52): 21 on Gux's armour 0.04 s before the kill, as in the open (through the wall's top
  // about half), while the recorded positions have him crouched behind it from 0.1 s before: the game hit him where the
  // killer saw him, a moment back. Since 0.27.4 (F2) a drop the hit finder pinned on another shooter doesn't count: shad's M4A1
  // on prophe7 (BIH vs SLOVENIA, Nuke, 18 Jan 2009, R9 1:24) read LOOSE from a −30 0.09 s before that was his teammate
  // snaroGOD's, in the open; Sujan, 20 Nov 2026: a full wallbang, none of prophe7 in view.
  for (const k of withTwins) {
    if (!k.wb || k.wb.loose || !k.kpos || !k.vpos || !M.liveR.some((r) => r.n === k.round)) continue;
    const tk = k.tMsg != null ? k.tMsg : k.t;
    const d = drops.filter((x) => x.e === k.victim && !x.dead && x.snd && x.snd[0][0] < tk - 0.001 && tk - x.snd[0][0] <= 0.15 && !(typeof x.from === 'number' && x.from !== k.killer)).pop();
    if (!d) continue;
    const th = d.snd[0][0];
    if (!(shots[k.killer] || []).some((t) => t >= th - 0.2 && t <= th + 0.001)) continue;
    const lo = openLow(k.weapon, Math.hypot(k.vpos[0] - k.kpos[0], k.vpos[1] - k.kpos[1], k.vpos[2] - k.kpos[2]), d.snd.map((h) => h[2]));
    if (lo && d.dmg >= lo - 1) k.wb = Object.assign({}, k.wb, { loose: 'open', open: { dmg: d.dmg, low: lo, before: +(tk - th).toFixed(2) } });
  }
  M.wbs = listedWbs();
  cover.sort((x, y) => x.t - y.t);
  const byV = {}; for (const h of cover) (byV[h.v] || (byV[h.v] = [])).push(h);
  for (const v in byV) {
    let cur = null;
    for (const h of byV[v]) {
      if (cur && h.t - cur.end <= 2) { cur.hits.push(h); cur.end = h.t; }
      else { cur = { v: +v, hits: [h], start: h.t, end: h.t }; M.bursts.push(cur); }
    }
  }
  for (const b of M.bursts) {
    const kill = D.kills.find((k) => k.victim === b.v && k.wb && k.t >= b.end && k.t - b.end <= 2 && b.hits.some((h) => h.s === k.killer));
    if (kill) { b.kill = kill; b.hits.push({ t: kill.t, v: b.v, s: kill.killer, dmg: hpBefore(b.v, kill.tMsg != null ? kill.tMsg : kill.t), head: !!kill.hs, gun: kill.weapon, kill: true }); kill.burst = b; }
    b.total = b.hits.reduce((a, h) => a + h.dmg, 0);
    b.share = {}; for (const h of b.hits) b.share[h.s] = (b.share[h.s] || 0) + h.dmg;
    b.main = +Object.keys(b.share).sort((x, y) => b.share[y] - b.share[x])[0];
    const r = M.rounds.find((x) => b.start >= x.start && (x.end == null || b.start <= x.end + 0.5)); b.round = r ? r.n : 0;
  }
  // the 35 HP minimum is for damage that didn't kill (the DAMAGE rows); a burst ending in a wallbang kill stays
  // whatever its total, so the kill shows its numbers (Sujan, 1 Nov 2026: 115 of 634 wallbang kills on the 64 demos had
  // none, with 10 to 34 HP in the burst: starix's 12 HP through cover and the 7 he had left on RobbaN, Na`Vi vs SK,
  // Inferno, recorded 24 Oct 2011, R14 0:26). A kill whose burst is dropped all the same gets the killing bullet alone below.
  M.bursts = M.bursts.filter((b) => (b.kill || b.total >= HITS_MIN) && M.liveR.some((r) => r.n === b.round)).sort((x, y) => x.start - y.start);
  for (const k of D.kills) if (k.burst && !M.bursts.includes(k.burst)) k.burst = null;
  // every wallbang kill gets its numbers (Sujan, 26 Oct 2026), also one with no hit through cover before it: then the
  // killing bullet alone, taking what he had left
  for (const k of D.kills) {
    if (!k.wb || k.burst || !M.liveR.some((r) => r.n === k.round)) continue;
    const h = { t: k.t, v: k.victim, s: k.killer, dmg: hpBefore(k.victim, k.tMsg != null ? k.tMsg : k.t), head: !!k.hs, gun: k.weapon, kill: true };
    const b = { v: k.victim, hits: [h], start: k.t, end: k.t, kill: k, total: h.dmg, share: { [k.killer]: h.dmg }, main: k.killer, round: k.round, solo: true };
    k.burst = b; M.bursts.push(b);
  }
  M.bursts.sort((x, y) => x.start - y.start);
  for (const b of M.bursts) (M.hitByV[b.v] || (M.hitByV[b.v] = [])).push(b);
  // Pistols, SMGs and shotguns, for kill details and Damage numbers only (0.28.5; Sujan, 1 Dec 2026, item 1b of
  // tests/logs/feedback-2026-12-01.md). Where the demo keeps its fire events, the pass above never pins a hit from a gun in
  // ONE_SURFACE (their fire events don't compete, and enemies merely aiming count only where fire events are lost), so
  // Diodel's −15 and −60 on NTEP (Burning vs FairFrag, Inferno, ESWC 2010, R2 0:38), with his USP firing in the same frames,
  // read "source unknown". Here a drop no shooter was found for goes to the enemy who fired such a gun in the 0.2 s before,
  // by the same aim rule (64 units, 96 when he's the only one, 16 clear of the next), in the open, since such a bullet stops
  // at the first surface. It runs after every wallbang decision above, so none of them changes.
  for (const d of drops) {
    const z = d.alone; if (!z || d.hit) continue;
    const cands = [];
    for (const e in shots) {
      const se = +e; if (se === d.e) continue;
      let li = -1; shots[se].forEach((t, j) => { if (t >= z.th - 0.2 && t <= z.th + 0.001) li = j; }); if (li < 0) continue;
      const gun = gunAt[se][li]; if (!ONE_SURFACE.has(gun)) continue;
      const a = D.slots[se]; if (!a || isNaN(a[z.i * S]) || team(se, z.i) === z.vt) continue;
      const c = aimAt(a, z.i, z.vp, z.head, z.vduck); if (c.along > 0) cands.push(Object.assign(pickOff(c, a, z.i, z.marks), { e: se, gun }));
    }
    if (!cands.length) continue;
    cands.sort((x, y) => x.off - y.off);
    const c = cands[0];
    if (unclear(cands, true)) { d.unk = cands.slice(0, 2).map((x) => [x.e, x.off, !!x.byMark]); note(d, `one-surface pass: unknown ${cands.slice(0, 2).map((x) => x.e + ':' + Math.round(x.off)).join(' ')}`); continue; }
    d.hit = { t: z.th, tHp: d.t, v: d.e, s: c.e, dmg: d.dmg, head: z.head, gun: c.gun, snd: d.snd.map((h) => h[2]), dist: Math.hypot(c.tgt[0] - c.eye[0], c.tgt[1] - c.eye[1], c.tgt[2] - c.eye[2]), wall: false, pk: Object.assign(pkOf(c, cands), { shot: true }) };
    d.from = c.e; note(d, `one-surface pass: open, ${c.gun} by ${c.e} off ${Math.round(c.off)}`);
  }
  // kill details and Damage numbers (0.26.16): every hit pinned on one shooter, the live rounds' health drops with
  // where each came from (a shooter, a grenade, a fall, or not known), and the health a player had before a moment;
  // in the order of the health readings (the pass above adds its hits in place)
  M.hits = drops.filter((d) => d.hit).map((d) => d.hit); M.drops = drops.filter((d) => !d.dead && live(d.t)); M.hpBefore = hpBefore;
  renderPane(); drawTimeline();
}
// the other shooters in a burst go on a line of their own under the damage, so a long name isn't cut off (Sujan,
// 26 Oct 2026: "Xi '2q' Wang 49 before" was cut at "War" on Go's kill of zonic, tyloo vs mTw, Nuke)
const dmore = (list) => list.length ? `<span class="dmore">${list.join(' · ')}</span>` : '';
// "(1 HS, 2 hits)": headshots and the other hits so far in the burst, at time t (Sujan, 26 Oct 2026)
function hitCounts(b, t) {
  const so = b.hits.filter((h) => h.t <= t + 1e-4), nh = so.filter((h) => h.head).length, nb = so.length - nh;
  return [nh ? `${nh} HS` : '', nb ? `${nb} hit${nb > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ');
}
// Kill details (0.26.16; docs/kill-details-damage-vanilla-mock.jpg, approved by Sujan 3 Nov 2026): the killer's bullets
// that hit the victim up to the kill, each within 2 s of the next (the burst rule), in the order of the demo's health
// readings (two hits in one frame keep it: −30, then −17 on Delpan, SK vs Na`Vi, Train, DreamHack Winter 2011, R24 0:35),
// then the killing bullet, which takes the health he had left. Null without the map (computeHits needs it) or in POV mode.
function killHits(k) {
  if (!M.hits || !M.hpBefore || !k.kp || k.killer === k.victim) return null;
  const mine = M.hits.filter((h) => h.v === k.victim && h.s === k.killer && h.t <= k.t + 1e-4);
  const out = []; let next = k.t;
  for (let i = mine.length - 1; i >= 0 && next - mine[i].t <= 2; i--) { out.unshift(mine[i]); next = mine[i].t; }
  out.push({ t: k.t, v: k.victim, s: k.killer, dmg: M.hpBefore(k.victim, k.tMsg != null ? k.tMsg : k.t), head: !!k.hs, gun: k.weapon, wall: !!k.wb, kill: true });
  return out;
}
// Where a bullet hit. The hit sound says head or body (helmet or headshot for the head, kevlar for an armoured body, flesh for a
// leg or a body without armour); the rest is an estimate from the damage, marked *, by the game's multipliers and armour
// (GUN_DMG, GUN_ARMOR above: stomach 1.25, chest and arms 1, legs 0.75), within 30 units of the recorded distance either way.
// "body" when more than one part fits, through a wall (the wall's share isn't known), and for the killing bullet (its number
// is what he had left).
function bodyPart(h) {
  if (h.head) return 'head';
  if (h.kill || h.wall || !GUN_DMG[h.gun] || !h.snd || h.snd.length !== 1 || h.dist == null) return 'body';
  const fits = openParts(h.gun, h.dist, h.snd[0], h.dmg);
  return fits.length === 1 ? fits[0] + '*' : 'body';
}
// The parts a hit in the open could have struck, from its damage, the gun, the distance and the hit sound (kevlar: an
// armoured chest, arm or stomach; flesh: a leg, or the body without armour). Empty when no part fits: less than the gun
// does in the open, or more.
function openParts(gun, dist, snd, dmg) {
  if (!GUN_DMG[gun] || dist == null) return [];
  const arm = snd === 'kevlar';
  const parts = arm ? [['chest or arm', 1], ['stomach', 1.25]] : [['leg', 0.75], ['chest or arm', 1], ['stomach', 1.25]];
  return parts.filter(([, m]) => GUN_DMG[gun].some(([dm, r]) => {
    const at = (d) => Math.floor(Math.floor(dm * Math.pow(r, Math.max(0, d) / 500)) * m * (arm && m > 0.75 ? GUN_ARMOR[gun] : 1) + 1e-6);
    return dmg >= at(dist + 30) - 1 && dmg <= at(dist - 30) + 1;
  })).map(([p]) => p);
}
// where each part is, above the player's origin, standing and ducking (the hull is 72 units high standing, 36 ducking).
// A leg is five heights from the feet to the hips, standing (4 to 28 units above the feet) and three ducking: the hit is in
// the open when the line to any of them is clear (Sujan, 8 Nov 2026). dsn's AWP on Edward-FoCuS (Na`Vi vs fnatic, Train,
// IEM4 final, R14 1:31) took 82, exactly a leg in the open at 1782 units, with him mid-jump and only his feet and shins
// under the train car's flat underside; the one line at the knee (-20 standing, 0.26.22) ran 2 units inside the car.
const PART_Z = { leg: [[-32, -26, -20, -14, -8], [-16, -10, -4]], 'chest or arm': [[16], [8]], stomach: [[4], [0]] };
// "Earlier:" in kill details (Sujan, 3 Nov 2026): when part of the victim's health that round went to something other than
// the killer's listed bullets, where it went, oldest first: every health drop of his in that round up to the kill that isn't
// one of those bullets, before the first of them or between them (a crossfire: Na`Vi vs FX, Dust2, SEC 2011 final, R22
// 1:35, PASHA's −26 on Zeus between two of 742's bullets, read "source unknown" until Sujan's fix of 3 Nov 2026), with its
// time and source: the shooter the hit finder pinned it on, a grenade, a fall, or "source unknown", never a guess; health no
// drop accounts for is "source unknown" with no time. Delpan: "Earlier: −7 from a grenade at 0:45."
function earlierDamage(k, list) {
  const had = list.reduce((a, h) => a + h.dmg, 0), lost = 100 - had;
  if (lost <= 0) return null;
  const r = M.rounds.find((x) => x.n === k.round), kt = k.tMsg != null ? k.tMsg : k.t;
  // the killing drop isn't in M.drops (he's dead after it), so nothing at the kill or after it can be counted twice
  const other = (M.drops || []).filter((d) => d.e === k.victim && r && d.t >= r.start - 1e-3 && d.t <= kt + 0.05 && !(d.hit && list.includes(d.hit)));
  // after: the drop came after the killer's first listed bullet (a crossfire), for the line "33 HP lost before edzie's first
  // hit, 42 HP to others after it" (0.28.5; Sujan, 1 Dec 2026)
  const first = list.length ? list[0].t : kt;
  const items = other.map((d) => {
    const when = killClock(d.t); // on a skip across a restart, on the clock of the round before it (0:14, not freeze 0:10)
    const after = (d.snd ? d.snd[0][0] : d.t) > first + 1e-3;
    if (typeof d.from === 'number') return { dmg: d.dmg, from: labelAt(d.from, d.t), when, after };
    return { dmg: d.dmg, from: d.from === 'grenade' ? 'a grenade' : d.from === 'fall' ? 'a fall' : null, when, after };
  });
  const rest = lost - other.reduce((a, d) => a + d.dmg, 0);
  if (rest > 0) items.push({ dmg: rest, from: null, when: null });
  return items;
}
// the burst a player is in at time t, from his first hit until 1.5 s after the last (or his death)
function burstAt(e, t) {
  const L = M.hitByV && M.hitByV[e]; if (!L) return null;
  for (const b of L) { const endT = b.kill ? b.kill.t : b.end + 1.5; if (t >= b.start - 1e-4 && t <= endT) return b; }
  return null;
}

// Stretches of the demo that the server announced as live: [start, end] pairs from its text messages.
// Opens on "live", closes on the end of a half or the match, a warmup or knife round, or a pause
// announcement; a "canceled" set throws away the stretch it was in.
// partStarts: where each part of a joined map starts (a part can begin partway through a half, see below).
function liveWindows(notes, partStarts) {
  const clean = (s) => s.replace(/[\x00-\x1f]/g, ' ').trim();
  // short announcements only, so a player called "LiveWire" joining doesn't count
  const isLive = (s) => (/\blive\b/i.test(s) && (s.length < 60 || /\blive\b.*\blive\b/i.test(s)) && !/\b(not|until|before|going|goes)\b.{0,12}\blive\b|\blive\b.{0,12}\b(in|after|soon)\b/i.test(s))
    // "lo3" (live on three): the admin starting the three restarts, as in the FX vs SK Inferno demo (IEM5, 2011)
    || (s.length < 60 && /(^|[\s>:])(lo3|l03|live on (3|three))\b/i.test(s))
    // the ESWC 2010 server plugin (VeryGames): "3 restart and go !", then "Fight !!!" when the half starts
    // (mTw vs Na`Vi, Tuscan and Train, ESWC 2010 semi-final). It ends with "End of 1st set" and "End of fight".
    || (s.length < 60 && (/\b3 restarts? and go\b/i.test(s) || /(^|>)\s*fight\s*!+\s*$/i.test(s)));
  // also the PGL plugin's "Neither team has a 6 point lead. The overtime process will now repeat." (an
  // overtime has ended; a warmup round can start before its "Warmup is commencing" line)
  const isHalfEnd = (s) => /end of (the )?(1st|2nd|first|second|set|half|fight|match|game|map)|half[\s-]?time|match (is )?over|final(e)? score|overtime process will|point lead/i.test(s);
  const isWarm = (s) => /\bwarm[\s-]?up|\bknife\b/i.test(s);
  const isCancel = (s) => /\b(canceled|cancelled|aborted)\b/i.test(s);
  const out = []; let open = null, seenLive = false;
  // A file that starts partway through a half: everything before its first end of half counted, if no live
  // announcement came first. For a joined map, the same holds for each later part (the OT2 file of mTw vs
  // Na`Vi, Tuscan, ESWC 2010 starts in the first half of the second overtime). Warmup lines don't change it:
  // that server prints "2nd Warmup" a second before "End of 1st set".
  const ps = (partStarts || []).slice().sort((a, b) => a - b);
  let pi = 0, fresh = true, freshFrom = -Infinity;
  const starts = [];
  for (const n of notes) {
    while (pi < ps.length && ps[pi] <= n.t) { if (open == null) { fresh = true; freshFrom = ps[pi]; } pi++; }
    const s = clean(n.s);
    if (isCancel(s)) { open = null; continue; }
    if (isHalfEnd(s) || isWarm(s)) {
      // the third value says why the window closed: 'end' (a half or overtime ended) or 'warmup'
      const why = isHalfEnd(s) ? 'end' : 'warmup';
      if (open != null) out.push([open, n.t, why]);
      else if (fresh && isHalfEnd(s)) out.push([freshFrom, n.t, why]);
      if (isHalfEnd(s)) fresh = false;
      open = null; continue;
    }
    if (isLive(s)) { seenLive = true; fresh = false; starts.push(n.t); if (open == null) open = n.t; }
  }
  if (open != null) out.push([open, Infinity, 'open']);
  const res = seenLive ? out : [];
  res.starts = starts; // every live announcement (used to cut a stretch that ran past the end of a half)
  return res;
}
