// ---------------- player models (3D) ----------------
// Real CS 1.6 player and weapon models, read from the Half-Life folder like the maps are. Legs run
// with the movement (gait), the upper body aims where the player looks, shots and reloads play their
// animations, and dead players fall and stay on the floor until the round ends. When a model file
// isn't available, the simple figure is drawn instead.
const MODELS = {}; // resource name -> { status, mdl, tex, gaitMask, custom, done }
async function fingerprint(u8) {
  try {
    if (!(window.crypto && crypto.subtle)) return null;
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', u8));
    return [...h.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (e) { return null; }
}
// start loading a model if needed; returns the entry (check .status, or await .done)
function modelEntry(name) {
  name = name.toLowerCase().replace(/\\/g, '/');
  let m = MODELS[name];
  if (m) return m;
  m = MODELS[name] = { status: 'loading', name };
  m.done = (async () => {
    try {
      let blob = files.mdl[name] || null, tblob = files.mdl[name.replace(/\.mdl$/, 't.mdl')] || null;
      let fromFolder = !!blob;
      let u8 = blob ? await readPicked(blob, name) : null, t8 = u8 && tblob ? await readPicked(tblob, name.replace(/\.mdl$/, 't.mdl')) : null;
      // not in the folder, or changed on disk since it was chosen: use this browser's saved copy if there is one
      if (!u8 || (tblob && !t8)) {
        fromFolder = false;
        const c = await idb.get('mdl:' + name);
        if (c) { blob = c.m; tblob = c.t || null; u8 = new Uint8Array(await blob.arrayBuffer()); t8 = tblob ? new Uint8Array(await tblob.arrayBuffer()) : null; }
      }
      if (!u8) { m.status = 'missing'; return m; }
      const fp = await fingerprint(u8);
      m.custom = fp != null && STOCK_MDL[name] !== fp;
      const mdl = parseMdl(u8, t8);
      // texgamma on every skin but the masked ones, as the game loads them (light.js)
      m.tex = mdl.textures.map((t) => {
        const x = new THREE.DataTexture(t.flags & 64 ? t.rgba : texGamma(t.rgba), t.w, t.h, THREE.RGBAFormat);
        x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true;
        x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; x.needsUpdate = true;
        return x;
      });
      // legs and hips follow the movement animation; everything from the spine up follows the aim/shoot/reload one
      const spine = mdl.boneByName['Bip01 Spine'];
      const under = new Uint8Array(mdl.numbones);
      for (let b = 0; b < mdl.numbones; b++) under[b] = b === spine || (mdl.bones[b].parent >= 0 && under[mdl.bones[b].parent]) ? 1 : 0;
      m.gaitMask = spine == null ? null : under.map((u) => (u ? 0 : 1));
      m.mdl = mdl;
      if (fromFolder) idb.put('mdl:' + name, { m: blob, t: tblob });
      m.status = 'ok';
    } catch (e) { m.status = 'broken'; m.error = e.message || String(e); }
    return m;
  })();
  return m;
}
function getModel(name) {
  if (!name) return null;
  const m = modelEntry(name);
  return m.status === 'ok' ? m : null;
}
// forget models from an earlier folder pick that were missing, so a new pick gets another try
function retryMissingModels() { for (const k in MODELS) if (MODELS[k].status !== 'ok' && MODELS[k].status !== 'loading') delete MODELS[k]; }

// one posed instance of a model in the scene
function makeRig(M, parent) {
  const mdl = M.mdl, g = new THREE.Group(), parts = [];
  // every submodel of every body part is built; setBody shows the one the player's body value picks (the C4
  // backpack on a T or the defusal kit on a CT is the second submodel of the "backpack" part; 0.17.0)
  mdl.bodyparts.forEach((bp, bpi) => bp.models.forEach((sub, si) => {
    for (const me of sub.meshes) {
      const geo = new THREE.BufferGeometry();
      const pos = new THREE.BufferAttribute(new Float32Array(me.pos.length), 3), nrm = new THREE.BufferAttribute(new Float32Array(me.nrm.length), 3);
      pos.setUsage(THREE.DynamicDrawUsage); nrm.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('position', pos); geo.setAttribute('normal', nrm); geo.setAttribute('uv', new THREE.BufferAttribute(me.uv, 2));
      const t = mdl.textures[me.tex];
      // lit as the game lights it (light.js, studioMat; lightRig sets the light where the rig is placed)
      const mat = studioMat(M.tex[me.tex] || null, t ? t.flags : 0);
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = si === 0;
      g.add(mesh); parts.push({ me, pos, nrm, mat, mesh, bp: bpi, sub: si });
    }
  }));
  (parent || R3.dyn).add(g);
  const n = mdl.numbones;
  return { M, g, parts, body: 0, p: new Float32Array(n * 3), q: new Float32Array(n * 4), p2: new Float32Array(n * 3), q2: new Float32Array(n * 4), mats: new Float32Array(n * 12), used: true, tint: null };
}
function disposeRig(r) {
  R3.dyn.remove(r.g);
  for (const x of r.parts) { x.mesh && x.mesh.geometry.dispose(); x.mat.dispose(); }
  r.g.traverse((o) => o.geometry && o.geometry.dispose());
}
// Which submodel of each body part is shown, from the entity's body value, as the engine picks it:
// (body / base) % number of submodels (StudioModel SetupModel). On the stock player models, body 1 shows the
// "backpack" part's second submodel: the C4 on a Terrorist, the defusal kit on a Counter-Terrorist.
function setBody(r, body) {
  body = body | 0; if (r.body === body) return; r.body = body;
  const bps = r.M.mdl.bodyparts;
  for (const pt of r.parts) {
    const bp = bps[pt.bp], n = bp.models.length;
    const vis = n <= 1 || Math.floor(body / (bp.base || 1)) % n === pt.sub;
    pt.mesh.visible = vis; if (pt.ghost) pt.ghost.visible = vis;
  }
}
// move every vertex with its bone (model space -> three space: x, z, -y)
function skinRig(r) {
  const M = r.mats;
  for (const pt of r.parts) {
    if (!pt.mesh.visible) continue;
    const me = pt.me, P = pt.pos.array, N = pt.nrm.array, sp = me.pos, sn = me.nrm, bo = me.bone, nb = me.nbone;
    for (let i = 0, n = bo.length; i < n; i++) {
      const b = bo[i] * 12, x = sp[i * 3], y = sp[i * 3 + 1], z = sp[i * 3 + 2];
      const wx = M[b] * x + M[b + 1] * y + M[b + 2] * z + M[b + 3];
      const wy = M[b + 4] * x + M[b + 5] * y + M[b + 6] * z + M[b + 7];
      const wz = M[b + 8] * x + M[b + 9] * y + M[b + 10] * z + M[b + 11];
      P[i * 3] = wx; P[i * 3 + 1] = wz; P[i * 3 + 2] = -wy;
      const c = nb[i] * 12, nx = sn[i * 3], ny = sn[i * 3 + 1], nz = sn[i * 3 + 2];
      N[i * 3] = M[c] * nx + M[c + 1] * ny + M[c + 2] * nz;
      N[i * 3 + 1] = M[c + 8] * nx + M[c + 9] * ny + M[c + 10] * nz;
      N[i * 3 + 2] = -(M[c + 4] * nx + M[c + 5] * ny + M[c + 6] * nz);
    }
    pt.pos.needsUpdate = true; pt.nrm.needsUpdate = true;
  }
}
// placed at the model's origin (game coordinates), lit by the light there (light.js)
function placeRig(r, x, y, z, yaw, tint) {
  r.g.position.set(x, z, -y); r.g.rotation.set(0, yaw * Math.PI / 180, 0);
  if (r.tint !== tint) { r.tint = tint; for (const pt of r.parts) pt.mat.uniforms.emissive.value.setHex(tint || 0); }
  lightRig(r, x, y, z);
  r.g.visible = true; r.used = true;
}

// The Glock's gun in Player's eyes (0.27.7; Sujan, 27 and 28 Nov 2026; tests/logs/kill-feed-spectating-2026-11-27.md):
// the burst animation ('shoot', what the shooter's own game plays in burst mode, cs16-client's event_glock18.cpp) only
// where the demo proves a burst, three rounds of one player's Glock within GLOCK_BURST seconds, played from the burst's
// first shot; 'shoot3', the one the game's demo player shows for every Glock shot, everywhere else. Single fire is 0.15 s
// apart at the fastest (ReGameDLL's GLOCK18Fire: the 0.2 s cycle less 0.05, one shot a trigger press), so three single
// shots need 0.30 s; a burst's three come on the shooter's next frames, in one demo frame or two neighbouring ones
// (1,415 of the 1,460 bursts in the test demos within 0.12 s). Up to 0.27.6 the Glock took 'shoot2' (also a burst) and
// 'shoot3' by turns, so every burst flipped the next one's look.
const GLOCK_BURST = 0.12;
// for each shot (times, with the rounds it fired), the time the burst it belongs to began, or NaN
function glockBursts(times, rounds) {
  const out = new Float32Array(times.length).fill(NaN);
  for (let a = 0; a < times.length; a++) {
    let n = 0, b = a;
    for (; b < times.length && times[b] - times[a] <= GLOCK_BURST; b++) { n += rounds[b]; if (n >= 3) break; }
    if (n >= 3 && b < times.length) for (let k = a; k <= b; k++) if (Number.isNaN(out[k])) out[k] = times[a];
  }
  return out;
}

// per-player animation bookkeeping, worked out once per demo so any moment can be drawn directly
let ANIM = {};
const angDiff = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
function prepAnim() {
  ANIM = {};
  const S = D.stride, times = D.times, n = times.length;
  if (S < 11) return;
  const shotT = {};
  const sh = fxShots();
  const shotK = {}; // index of each shot in fxShots(), to know the weapon event and silencer state
  for (let i = 0; i < sh.length; i += 4) { const e = sh[i + 1]; if (e >= 1 && e <= 64) { (shotT[e] || (shotT[e] = [])).push(sh[i]); (shotK[e] || (shotK[e] = [])).push(i / 4); } }
  for (const e in D.slots) {
    const a = D.slots[e];
    const rs = new Float32Array(n), gs = new Float32Array(n), gy = new Float32Array(n), gd = new Float32Array(n), ws = new Float32Array(n), mv = new Uint8Array(n);
    let cw = -1, w0 = 0;
    let cs = -1, cg = -1, s0 = 0, g0 = 0, yaw = null, dist = 0, px = NaN, py = NaN;
    for (let i = 0; i < n; i++) {
      const o = i * S, t = times[i], x = a[o], y = a[o + 1], vy = a[o + 3];
      if (a[o + 9] !== cs) { cs = a[o + 9]; s0 = t; }
      if (a[o + 10] !== cg) { cg = a[o + 10]; g0 = t; }
      if (a[o + 6] !== cw) { cw = a[o + 6]; w0 = t; }
      ws[i] = w0;
      rs[i] = s0; gs[i] = g0;
      if (isNaN(x) || a[o + 5] <= 0) { px = NaN; yaw = null; gy[i] = vy; gd[i] = dist; continue; }
      if (yaw == null) yaw = vy;
      const dt = i ? t - times[i - 1] : 0;
      let spd = 0, dir = 0;
      if (!isNaN(px) && dt > 0 && dt < 0.25) { const d = Math.hypot(x - px, y - py); if (d < 80) { spd = d / dt; dir = Math.atan2(y - py, x - px) * 180 / Math.PI; } }
      // The legs as the game moves them (0.27.6; cs16-client's GameStudioModelRenderer.cpp, StudioEstimateGait and
      // CalculateYawBlend). Moving at 5 units/s or more: the legs point straight along the movement; more than 120°
      // from where he looks, they turn around and the run plays in reverse, so moving sideways (90°) keeps them
      // forward with the upper body turned. Slower: the legs turn toward his view by the difference times dt * 4 each
      // frame (times dt for a frame of 0.25 s or more), which adds up to 1 - e^(-4 dt) over a sample. Up to 0.27.5:
      // 20 units/s, the flip at 90° (sideways moves flipped back and forth), halfway toward the movement and 0.12
      // toward the view at each sample (Sujan, 26 Nov 2026: odd legs backing up and strafing).
      if (spd >= 5) {
        let sign = 1; const diff = angDiff(vy, dir);
        yaw = dir;
        if (diff > 120) { yaw = dir - 180; sign = -1; } else if (diff < -120) { yaw = dir + 180; sign = -1; }
        dist += spd * dt * sign; mv[i] = 1;
      } else yaw += angDiff(vy, yaw) * (dt < 0.25 ? 1 - Math.exp(-4 * dt) : Math.min(1, dt));
      gy[i] = yaw; gd[i] = dist; px = x; py = y;
    }
    // the Glock's bursts (GLOCK_BURST above), for each of his shots: the burst's start, or NaN (and NaN for other guns)
    const K = shotK[e] || [], gk = K.filter((j) => eventName(sh[j * 4 + 2]) === 'glock18');
    const gb = glockBursts(gk.map((j) => sh[j * 4]), gk.map(() => 1)), burst = new Float32Array(K.length).fill(NaN);
    for (let q = 0, g = 0; q < K.length; q++) if (g < gk.length && K[q] === gk[g]) burst[q] = gb[g++];
    ANIM[e] = { rs, gs, gy, gd, ws, mv, shots: shotT[e] || [], shotK: K, burst };
  }
}
function lastBefore(arr, t) { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r >= 0 ? arr[r] : -1e9; }

// pose a player rig for time t; returns false when the model isn't ready
function posePlayer(r, e, s, t) {
  const A = ANIM[e]; if (!A) return false;
  const mdl = r.M.mdl, S = D.stride, a = D.slots[e];
  const i = M.idxAt(t), j = Math.min(i + 1, D.times.length - 1), o = i * S;
  const span = D.times[j] - D.times[i], f = span > 0 && span < 0.5 ? Math.max(0, Math.min(1, (t - D.times[i]) / span)) : 0;
  const seq = a[o + 9], gait = a[o + 10];
  const q = mdl.seqs[seq] || mdl.seqs[0];
  let start = A.rs[i];
  if (/shoot/.test(q.name)) start = Math.max(start, lastBefore(A.shots, t)); // every shot restarts the recoil
  const upFrame = (t - start) * q.fps;
  // moving between these two samples: the legs along that move, as the game's estimate from the drawn position, and a
  // flip in one go (0.27.6); standing: turning from one sample's angle to the next
  const gyaw = !(s.state > 0 && gait) ? s.yaw : A.mv[j] && j > i ? A.gy[j] : A.gy[i] + angDiff(A.gy[j], A.gy[i]) * f;
  const bs = 0.5 - Math.max(-90, Math.min(90, angDiff(s.yaw, gyaw))) / 180;
  const bt = (Math.max(-90, Math.min(90, s.pitch)) + 90) / 180;
  mdlPose(mdl, seq, upFrame, bs, bt, r.p, r.q);
  if (gait && r.M.gaitMask && mdl.seqs[gait]) {
    const gq = mdl.seqs[gait];
    const gf = gq.linear[0] > 1 ? (A.gd[i] + (A.gd[j] - A.gd[i]) * f) / gq.linear[0] * gq.numframes : (t - A.gs[i]) * gq.fps;
    mdlPose(mdl, gait, gf, 0.5, 0.5, r.p2, r.q2);
    const gm = r.M.gaitMask;
    for (let b = 0; b < mdl.numbones; b++) if (gm[b]) {
      r.p[b * 3] = r.p2[b * 3]; r.p[b * 3 + 1] = r.p2[b * 3 + 1]; r.p[b * 3 + 2] = r.p2[b * 3 + 2];
      r.q[b * 4] = r.q2[b * 4]; r.q[b * 4 + 1] = r.q2[b * 4 + 1]; r.q[b * 4 + 2] = r.q2[b * 4 + 2]; r.q[b * 4 + 3] = r.q2[b * 4 + 3];
    }
  }
  mdlBoneMats(mdl, r.p, r.q, r.mats);
  skinRig(r);
  return gyaw;
}
// weapons in hand share the hand bones of the player holding them
function poseWeapon(w, pr) {
  const wm = w.M.mdl, pm = pr.M.mdl;
  if (w.mergeFor !== pm) {
    w.mergeFor = pm;
    w.merge = new Int16Array(wm.numbones);
    for (let b = 0; b < wm.numbones; b++) { const k = pm.boneByName[wm.bones[b].name]; w.merge[b] = k == null ? -1 : k; }
    mdlPose(wm, 0, 0, 0.5, 0.5, w.p, w.q);
  }
  w.merge.mats = pr.mats;
  mdlBoneMats(wm, w.p, w.q, w.mats, w.merge);
  skinRig(w);
}

// the rigs in the scene this frame, by key: "p5" player 5, "w5" their weapon, "c12" a corpse
function rigFor(key, name) {
  const M = getModel(name); if (!M) return null;
  let r = R3.rigs[key];
  if (r && r.M !== M) { disposeRig(r); r = null; }
  if (!r) r = R3.rigs[key] = makeRig(M);
  return r;
}
function beginRigs() { if (!R3.rigs) R3.rigs = {}; for (const k in R3.rigs) R3.rigs[k].used = false; }
function endRigs() { for (const k in R3.rigs) if (!R3.rigs[k].used) R3.rigs[k].g.visible = false; }
function clearRigs() { if (!R3 || !R3.rigs) return; for (const k in R3.rigs) disposeRig(R3.rigs[k]); R3.rigs = {}; }

const SEL_TINT = 0x5a4a22;
// "Team colours": real models drawn in flat red (Terrorists) or blue (Counter-Terrorists), shading kept, under the
// even light every model had up to 0.26.30, not the game's (light.js), so they stay clear in the dark
const TEAM_SKIN = { 1: 0xc42a1e, 2: 0x3462dc }; // clearly red and blue in sun and shade (the selected player also gets the sand highlight)
function colourRig(r, team) {
  const key = opts.teamColours && TEAM_SKIN[team] ? team : 0;
  if (r.colourKey === key) return;
  r.colourKey = key;
  for (const pt of r.parts) {
    const u = pt.mat.uniforms;
    u.hasMap.value = !key && u.map.value ? 1 : 0; u.even.value = key ? 1 : 0; u.color.value.setHex(key ? TEAM_SKIN[key] : 0xffffff);
  }
}
// "See through walls": a see-through copy of a player's body, drawn on top of walls in their team colour.
// It shares the body's shape, so it moves and animates with it.
const GHOST_MAT = {};
function ghostMat(team) { return GHOST_MAT[team] || (GHOST_MAT[team] = new THREE.MeshBasicMaterial({ color: team === 1 ? 0xff5a4a : 0x5a9bff, transparent: true, opacity: 0.5, depthTest: false, depthWrite: false })); }
function ghostRig(r, team, on) {
  if (!on) { if (r.ghost) r.ghost.visible = false; return; }
  if (!r.ghost) {
    r.ghost = new THREE.Group();
    for (const pt of r.parts) { const m = new THREE.Mesh(pt.mesh.geometry, ghostMat(team)); m.frustumCulled = false; m.renderOrder = 5; m.visible = pt.mesh.visible; pt.ghost = m; r.ghost.add(m); }
    r.g.add(r.ghost); r.ghostTeam = team;
  }
  if (r.ghostTeam !== team) { r.ghostTeam = team; for (const m of r.ghost.children) m.material = ghostMat(team); }
  r.ghost.visible = true;
}
// the model a player is drawn with, as the game does: the one named in their player info
const playerModelName = (k) => ((D.pmodels ? D.pmodels[k] : D.models[k]) || '');
// a living or dying player; returns true when drawn with a real model
// ghost: the player is behind a wall and "See through walls" is on
function drawModelPlayer(e, s, hide, ghost) {
  const a = D.slots[e], S = D.stride, i = M.idxAt(T);
  const pname = playerModelName(a[i * S + 8]);
  if (!pname || !/\.mdl$/i.test(pname)) return false;
  const r = rigFor('p' + e, pname);
  if (!r) return false;
  if (hide) { r.used = true; r.g.visible = false; const w = R3.rigs['w' + e]; if (w) { w.used = true; w.g.visible = false; } return true; }
  setBody(r, s.state > 0 ? packAt(e, T) : 0);
  const yaw = posePlayer(r, e, s, T);
  if (yaw === false) return false;
  const tint = e === selected && cam3.mode === 'free' ? SEL_TINT : 0;
  placeRig(r, s.x, s.y, s.z, yaw, tint);
  colourRig(r, Math.abs(s.state));
  ghostRig(r, Math.abs(s.state), !!ghost && s.state > 0);
  if (s.state > 0 && s.weapon && /\.mdl$/i.test(s.weapon)) {
    const w = rigFor('w' + e, s.weapon);
    if (w) { poseWeapon(w, r); placeRig(w, s.x, s.y, s.z, yaw, tint); }
  }
  return true;
}
// bodies left on the floor after a death (the game sends them as "corpse" messages)
function drawCorpses(r) {
  if (!D.corpses || !r) return new Set();
  const lying = new Set();
  const end = r.end != null ? r.end : D.end;
  D.corpses.forEach((c, k) => {
    if (c.t < r.start || c.t > T || c.t > end) return;
    lying.add(c.e);
    // the camera sits on this body during the death cam, so leave it out then
    if (hidesBody(c.e)) return;
    // same model the player had when they died (the corpse message can name a different one)
    const sl = D.slots[c.e], pn = sl ? playerModelName(sl[M.idxAt(Math.max(r.start, c.start)) * D.stride + 8]) : '';
    const name = /^models\/player\//i.test(pn) ? pn : `models/player/${c.model}/${c.model}.mdl`;
    const rig = rigFor('c' + k, name); if (!rig) return;
    const mdl = rig.M.mdl, q = mdl.seqs[c.seq] || mdl.seqs[0];
    if (rig.frameFor !== k || rig.lastFrame !== Math.min(q.numframes - 1, (T - c.start) * q.fps)) {
      rig.frameFor = k; rig.lastFrame = Math.min(q.numframes - 1, (T - c.start) * q.fps);
      mdlPose(mdl, c.seq, rig.lastFrame, 0.5, 0.5, rig.p, rig.q);
      mdlBoneMats(mdl, rig.p, rig.q, rig.mats); skinRig(rig);
    }
    placeRig(rig, c.pos[0], c.pos[1], c.pos[2], c.yaw, 0);
    colourRig(rig, sl ? Math.abs(sl[M.idxAt(Math.max(r.start, c.start)) * D.stride + 5]) : 0);
  });
  return lying;
}

// ---------------- first-person weapon (Player's eyes) ----------------
// The v_ model the player holds, drawn on top of the world like in-game. HLTV demos don't record
// what the view model is doing, so its animation is worked out from the demo: drawing the weapon
// when it changes, a shot on every fire event, reloads, grenade throws and bomb plants from the
// player's own body animation, and idle in between.
let VM = null;
// No lights of its own: the gun is lit as the game lights it, by the light at his eyes (lightRig in drawViewModel)
function vmScene() {
  if (VM) return VM;
  const scene = new THREE.Scene();
  return VM = { scene, camera: new THREE.PerspectiveCamera(70, 1, 0.5, 400), rig: null };
}
const VM_EYE = new THREE.Vector3(), VM_DIR = new THREE.Vector3();
const vName = (p) => (p ? p.replace(/(^|\/)p_([^/]+\.mdl)$/i, '$1v_$2') : null);
function vmSeq(mdl, name) { for (let k = 0; k < mdl.seqs.length; k++) if (mdl.seqs[k].name.toLowerCase() === name) return k; return -1; }
// which animation the view model plays at time t, and how far into it
function vmAnim(mdl, e, t) {
  const A = ANIM[e]; if (!A) return null;
  const a = D.slots[e], S = D.stride, i = M.idxAt(t);
  const wModel = D.models[a[i * S + 6]] || '';
  const w = (/p_(\w+)\.mdl/i.exec(wModel) || [])[1] || '';
  // silencer on or off: from this player's latest shot with that weapon (their first one if none yet)
  let unsil = false;
  if (w === 'usp' || w === 'm4a1') {
    let b = null;
    for (let k = A.shotK.length - 1; k >= 0; k--) { const j = A.shotK[k]; if (eventName(fxShots()[j * 4 + 2]) !== w) continue; b = fxShots()[j * 4 + 3]; if (fxShots()[j * 4] <= t) break; }
    unsil = b === 0;
  }
  const pick = (...names) => { for (const n of names) { let k = unsil ? vmSeq(mdl, n + '_unsil') : -1; if (k < 0) k = vmSeq(mdl, n); if (k >= 0) return k; } return -1; };
  const idle = pick('idle', 'idle1');
  const cands = [];
  let drawT = A.ws[i];
  const draw = pick('draw', 'deploy');
  if (draw >= 0) { drawT = drawStart(e, A, i, (mdl.seqs[draw].numframes - 1) / mdl.seqs[draw].fps, w); cands.push({ t: drawT, seq: draw }); }
  // the last shot since the weapon came out
  let lastK = -1;
  for (let k = A.shotK.length - 1; k >= 0; k--) { const j = A.shotK[k]; if (fxShots()[j * 4] <= t) { lastK = k; break; } }
  if (lastK >= 0) {
    const j = A.shotK[lastK], st = fxShots()[j * 4];
    if (st >= A.ws[i] - 0.05) { // a shot of this gun, not of the one before it (drawT may start earlier, drawStart)
      const ev = eventName(fxShots()[j * 4 + 2]);
      let seq = -1, from = st;
      const bs = A.burst ? A.burst[lastK] : NaN;
      if (w === 'knife') seq = pick(lastK % 2 ? 'midslash2' : 'midslash1');
      else if (ev === 'elite_left' || ev === 'elite_right') seq = pick(ev === 'elite_left' ? 'shoot_left1' : 'shoot_right1');
      else if (ev === 'glock18' && vmSeq(mdl, 'shoot3') >= 0) { // the Glock: a proven burst, else a single shot (GLOCK_BURST)
        if (!Number.isNaN(bs)) { seq = pick('shoot'); from = bs; } else seq = pick('shoot3');
      } else { const opts = [1, 2, 3].map((n) => pick('shoot' + n)).filter((k) => k >= 0); seq = opts.length ? opts[lastK % opts.length] : pick('shoot'); }
      if (seq >= 0) cands.push({ t: from, seq });
    }
  }
  // reloads, grenade throws and bomb plants show in the player's body animation
  const pm = MODELS[playerModelName(a[i * S + 8]).toLowerCase()];
  const body = pm && pm.mdl && pm.mdl.seqs[a[i * S + 9]] ? pm.mdl.seqs[a[i * S + 9]].name : '';
  if (/reload/.test(body)) {
    const r = pick('reload');
    if (r >= 0) cands.push({ t: A.rs[i], seq: r });
    else { const ins = pick('insert'); if (ins >= 0) cands.push({ t: A.rs[i], seq: ins, loop: true }); } // shotguns load shell by shell
  } else if (/shoot_grenade|shoot_shieldgren/.test(body)) { const k = pick('throw'); if (k >= 0) cands.push({ t: A.rs[i], seq: k }); }
  else if (/shoot_c4/.test(body)) { const k = pick('pressbutton'); if (k >= 0) cands.push({ t: A.rs[i], seq: k }); }
  let cur = null;
  for (const c of cands) if (c.t <= t + 0.001 && (!cur || c.t >= cur.t)) cur = c;
  if (cur) {
    const q = mdl.seqs[cur.seq], f = (t - cur.t) * q.fps;
    if (cur.loop || (q.flags & 1) || f < q.numframes - 1) return { seq: cur.seq, frame: f };
    if (idle >= 0) return { seq: idle, frame: (t - cur.t - q.numframes / q.fps) * mdl.seqs[idle].fps };
    return { seq: cur.seq, frame: q.numframes - 1 };
  }
  return idle >= 0 ? { seq: idle, frame: t * mdl.seqs[idle].fps } : { seq: 0, frame: 0 };
}
// When the draw starts (0.28.5; Sujan, 1 Dec 2026): a gun fires no sooner than 0.75 s after it comes out (ReGameDLL's
// DefaultDeploy sets m_flNextAttack to 0.75), and its draw animation lasts about 1 s (v_m4a1's 41 frames at 40 a second), but
// the demo shows the new gun only from the snapshot after the switch, and a hit or a kill can come with no fire event. So at
// Sunde's −86 on Go (tyloo vs mTw, Nuke, e-Stars Seoul 2009, R5 0:52) his M4A1 was still being drawn. When his first shot,
// hit or kill with this gun comes before the draw would end, the draw starts that much earlier and ends there. On the 92
// test demos: of 42,421 draws followed by a fire event or a kill with the same gun, 6,772 had it before the draw would end
// (1,763 under 0.75 s), 108 of those a kill with no fire event before it. e: the player, A: ANIM[e], i: the snapshot, len:
// the draw's length, w: the gun (p_ model's name)
function drawStart(e, A, i, len, w) {
  const drawT = A.ws[i];
  if (A.dfixHits !== M.hits) { A.dfix = new Map(); A.dfixHits = M.hits; }
  if (A.dfix.has(drawT)) return A.dfix.get(drawT);
  let k = i + 1; while (k < A.ws.length && A.ws[k] === drawT) k++;
  const next = k < A.ws.length ? A.ws[k] : Infinity, from = drawT - 0.05;
  const gun = (g) => String(g || '').replace(/^mp5navy$/, 'mp5') === w;
  let act = Infinity;
  for (const x of A.shots) if (x >= from && x < next) { act = x; break; }
  for (const h of M.hits || []) if (h.s === e && h.t >= from && h.t < Math.min(next, act) && gun(h.gun)) act = h.t;
  for (const q of D.kills) { const t = q.tPos != null ? q.tPos : q.t; if (q.killer === e && q.victim !== e && t >= from && t < Math.min(next, act) && gun(q.weapon)) act = t; }
  const out = act < drawT + len ? act - len : drawT;
  A.dfix.set(drawT, out);
  return out;
}
// POV mode: the recorder's gun model at t (his own state's viewmodel), as a file name
function povViewModel(t) {
  const VM = D.vmodels; let lo = 0, hi = VM.length / 2 - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (VM[m * 2] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r < 0 ? null : (D.models[VM[r * 2 + 1]] || null);
}
// POV mode: which animation the recorder's own gun plays at t. His game wrote each animation it played on his
// gun (draw, reload, silencer on or off, grenade pull and throw, some shots: demo frame type 7, D.wanims), each
// counted for the gun model in his hands 0.05 s after it (see povShots). Most shot animations aren't written
// (Match 1 CT: about 75 for 1,052 M4A1 shots), so each of his shots (D.ownShots) also starts a shot animation,
// silenced or not as that shot was. The latest wins; when it ends, the gun idles, as the HLTV rebuild does.
function povVmAnim(mdl, name, t) {
  const W = D.wanims || [], S = D.ownShots || [];
  const cands = [];
  // the gun's own recorded animations, latest first (only a few seconds back are needed)
  let lo = 0, hi = W.length / 2; while (lo < hi) { const m = (lo + hi) >> 1; if (W[m * 2] <= t) lo = m + 1; else hi = m; }
  let since = -Infinity;
  for (let k = lo - 1; k >= 0 && W[k * 2] > t - 8; k--) {
    if (povViewModel(W[k * 2] + 0.05) !== name) { since = W[k * 2]; break; } // an animation of the previous gun: this one came out after it
    if (W[k * 2 + 1] >= 0 && W[k * 2 + 1] < mdl.seqs.length) { cands.push({ t: W[k * 2], seq: W[k * 2 + 1] }); break; }
  }
  // his latest shot with this gun
  const id = P_WEAPON_ID[(/v_(\w+)\.mdl/i.exec(name) || [])[1]] || 0;
  let lo2 = 0, hi2 = S.length / 3; while (lo2 < hi2) { const m = (lo2 + hi2) >> 1; if (S[m * 3] <= t) lo2 = m + 1; else hi2 = m; }
  const k = lo2 - 1;
  if (k >= 0 && S[k * 3 + 1] === id && S[k * 3] > since && t - S[k * 3] < 3) {
    const unsil = (id === 22 || id === 16) && !S[k * 3 + 2];
    const pick = (n) => { let j = unsil ? vmSeq(mdl, n + '_unsil') : -1; if (j < 0) j = vmSeq(mdl, n); return j; };
    const opts = [1, 2, 3].map((n) => pick('shoot' + n)).filter((j) => j >= 0);
    // his Glock: a burst where his clip lost 3 rounds within GLOCK_BURST (D.ownBurst, povShots), else a single shot
    const bs = id === 17 && D.ownBurst ? D.ownBurst[k] : NaN, glock = id === 17 && vmSeq(mdl, 'shoot3') >= 0;
    const seq = id === 29 ? pick(k % 2 ? 'midslash2' : 'midslash1') : glock ? pick(Number.isNaN(bs) ? 'shoot3' : 'shoot') : opts.length ? opts[k % opts.length] : pick('shoot');
    if (seq >= 0) cands.push({ t: glock && !Number.isNaN(bs) ? bs : S[k * 3], seq });
  }
  let cur = null;
  for (const c of cands) if (!cur || c.t >= cur.t) cur = c;
  // idle: the silenced or unsilenced idle, as the gun is now
  const unsilNow = cur && /_unsil|detach/.test(mdl.seqs[cur.seq].name.toLowerCase());
  let idle = unsilNow ? vmSeq(mdl, 'idle_unsil') : -1; if (idle < 0) idle = vmSeq(mdl, 'idle'); if (idle < 0) idle = vmSeq(mdl, 'idle1'); if (idle < 0) idle = 0;
  if (cur) {
    const q = mdl.seqs[cur.seq], f = (t - cur.t) * q.fps;
    if ((q.flags & 1) || f < q.numframes - 1) return { seq: cur.seq, frame: f };
    return { seq: idle, frame: (t - cur.t - q.numframes / q.fps) * mdl.seqs[idle].fps };
  }
  return { seq: idle, frame: t * mdl.seqs[idle].fps };
}
// draw the held weapon over the finished frame (called right after the world is rendered)
function drawViewModel(renderer, camera, e, s) {
  if (!s || s.state <= 0 || !s.weapon) return;
  // POV mode, the recorder's own gun: the model his own state says is in his hands, on his own frames (POV.t)
  const own = POV.on && e === POV.v.rec && D.vmodels && D.vmodels.length;
  const name = own ? povViewModel(POV.t) : vName(s.weapon);
  const M2 = name && getModel(name); if (!M2) return;
  const V = vmScene();
  if (!V.rig || V.rig.M !== M2) {
    if (V.rig) { V.scene.remove(V.rig.g); V.rig.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    V.rig = makeRig(M2, V.scene);
    // model space (x forward, y left, z up) -> camera space (looking down -z)
    V.rig.g.rotation.set(0, Math.PI / 2, 0);
    // The stock v_ models are left-handed in the files; CS 1.6 mirrors them to the right hand by
    // default (cl_righthand 1), so do the same: flip the model's left/right axis.
    V.rig.g.scale.set(1, 1, -1);
  }
  const an = own ? povVmAnim(M2.mdl, name, POV.t) : vmAnim(M2.mdl, e, T); if (!an) return;
  mdlPose(M2.mdl, an.seq, an.frame, 0.5, 0.5, V.rig.p, V.rig.q);
  mdlBoneMats(M2.mdl, V.rig.p, V.rig.q, V.rig.mats);
  skinRig(V.rig);
  V.camera.fov = camera.fov; V.camera.aspect = camera.aspect; V.camera.updateProjectionMatrix();
  // the light at his eyes, where the game puts the gun's origin (R_EntityDynamicLight on the view model), its
  // direction turned into the camera's space, which the gun is drawn in
  VM_EYE.copy(camera.position);
  const L = entityLight(VM_EYE.x, -VM_EYE.z, VM_EYE.y);
  VM_DIR.set(L.dir[0], L.dir[2], -L.dir[1]).transformDirection(camera.matrixWorldInverse);
  lightRig(V.rig, VM_EYE.x, -VM_EYE.z, VM_EYE.y, VM_DIR);
  // the gun flash at the gun's own attachment, drawn with it (shotfx.js, 0.26.27)
  try { fxViewFlash(V, M2.mdl, name, e, own); } catch (err) { frameError(err); }
  // drawn last, over a cleared depth buffer, so the gun never pokes into walls
  const ac = renderer.autoClear; renderer.autoClear = false;
  renderer.clearDepth(); renderer.render(V.scene, V.camera);
  renderer.autoClear = ac;
}
