// ---------------- 3D view ----------------
let viewMode = '2d';
// the 2D, 3D or 3D + radar the player picked, saved with the settings: a POV demo opens in 3D whatever it is
// (demoOffers), without changing it, so the next HLTV demo opens as he left it
let viewPref = '2d';
let wbFocus = null;
// failed: the MAP whose 3D build threw (see build3d). none: this browser can't run 3D at all (no WebGL; init3)
const view3 = { ready: false, map: null, failed: null, none: false };
const cam3 = { mode: 'free', pos: [0, 0, 1500], yaw: 0, pitch: 60, keys: {} };
const g3 = (x, y, z) => new THREE.Vector3(x, z, -y); // GoldSrc (z up) -> three (y up)
function status3(t, withButton) {
  const el = $('status3');
  if (!t) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = `<div><span>${esc(t)}</span>${withButton ? '<button class="btn" type="button" id="bFolder3">' + 'Choose Half-Life folder' + '</button><small>The map lives in cstrike\\maps or cstrike_downloads\\maps. Its textures come from the .wad files.</small>' : ''}</div>`;
  if (withButton) $('bFolder3').onclick = () => pickFolder();
}
document.querySelectorAll('#viewSeg button').forEach((b) => b.onclick = () => setView(b.dataset.v));
$('radar3').onchange = () => { radar3 = $('radar3').checked; savePrefs(); if (D && viewMode !== '2d') setView('3d', false); };
// The Radar row in View settings (UI review, item 5, 17 Nov 2026): the 2D map in a corner of the 3D view, in HLTV demos,
// saved with the view's settings; it took the place of the header's third view, 3D + radar. viewMode stays 'split' for
// 3D with the radar, as before; the switch shows 2D and 3D, and a saved 3D + radar opens as 3D with Radar on.
let radar3 = false;
// 3D can't run here (0.28.15; Sujan, 29 Dec 2026): WebGL is turned off, or this browser or computer has none. Every demo
// plays in 2D then, POV demos too (demoOffers), and every way into 3D ends in setView, which stays in 2D: the dimmed 3D
// button shows why, and a 3D or 3D + radar saved before is kept for a browser that can. One text for that notice and the load
// card's Details; a POV demo's 2D has only the players his game received
const NO3D = "3D isn't available in this browser";
const no3dWhy = () => `It needs WebGL, which is turned off or not supported here, so this demo plays in 2D.${D && D.povOn ? ' It shows only the players the recording has, so some may be missing.' : ''} Turning on graphics acceleration in the browser's settings and restarting the browser may bring 3D back.`;
function setView(v, save = true) {
  if (v !== '2d' && view3.none) { if (save) toast(`${NO3D}. ${no3dWhy()}`, 15000); v = '2d'; save = false; }
  if (v === 'split') { radar3 = true; v = '3d'; }
  if (save) { viewPref = v; savePrefs(); }
  if (v === '3d' && radar3 && !POV.on) v = 'split';
  viewMode = v;
  if (v === '2d') hudBarsClass(false, 0); // the spectator bars are the 3D view's (hud.js)
  $('radar3').checked = radar3;
  document.querySelectorAll('#viewSeg button').forEach((x) => x.classList.toggle('on', x.dataset.v === (v === 'split' ? '3d' : v)));
  const r = $('radar');
  r.classList.toggle('m2d', v === '2d'); r.classList.toggle('m3d', v === '3d'); r.classList.toggle('msplit', v === 'split');
  // the camera bar is 3D's, and has nothing left in POV mode, where View settings is in the strip (UI review, item 4)
  $('cam3').hidden = v === '2d' || !D || POV.on;
  $('tgXray').closest('.xwrap').hidden = v === '2d'; // See through walls does nothing in 2D (only the 3D view reads opts.xray)
  if (v !== '2d' && !window.THREE) status3('The 3D engine could not load. Check your internet connection and reload the page.');
  else if (v !== '2d' && D && !MAP) loadMap(D.mapName);
  requestAnimationFrame(() => { resize(); resize3(); });
}

let R3 = null; // three.js objects
function init3() {
  if (R3 || view3.none || !window.THREE) return;
  const canvas = $('gl');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
  catch (e) { view3.none = true; return; } // three.js throws when the browser gives it no WebGL
  renderer.setPixelRatio(qualityRatio());
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7d93a6);
  const camera = new THREE.PerspectiveCamera(70, 1, 4, 16000);
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 0.5); sun.position.set(0.4, 1, 0.3); scene.add(sun);
  const world = new THREE.Group(); scene.add(world);
  const dyn = new THREE.Group(); scene.add(dyn);
  R3 = { renderer, scene, camera, world, dyn, players: {}, ov: null };
  // camera input: drag to look, wheel to move
  let dragging = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.focus(); dragging = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (!dragging.moved && Math.hypot(e.clientX - dragging.sx, e.clientY - dragging.sy) < 5) return;
    dragging.moved = true;
    const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y; dragging.x = e.clientX; dragging.y = e.clientY;
    if (cam3.mode !== 'free') { setCam('free', false, true); }
    cam3.yaw -= dx * 0.25; cam3.pitch = Math.max(-89, Math.min(89, cam3.pitch + dy * 0.25));
  });
  canvas.addEventListener('pointerup', (e) => {
    const moved = dragging && dragging.moved;
    dragging = null;
    if (!moved && cam3.mode !== 'free' && D) nextPlayer(e.button === 2 ? -1 : 1);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // the wheel flies the free camera only: in Player's eyes and Behind player it does nothing, since a brush of two fingers on
  // a touchpad, even sideways, left the player for the free camera (Sujan, 2 Dec 2026, the quality-of-life review's item 1)
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (cam3.mode !== 'free') return;
    const f = fwd(cam3.yaw, cam3.pitch); const d = -e.deltaY * 1.5;
    cam3.pos[0] += f[0] * d; cam3.pos[1] += f[1] * d; cam3.pos[2] += f[2] * d;
  }, { passive: false });
  resize3();
}
// Render quality: how many pixels the 3D view draws. High = the screen's full sharpness (up to 2x),
// low = fewer pixels than the screen (softer, much lighter on the graphics chip). Auto starts at high and
// steps down to 1x once if the 3D view averages under 45 frames a second for a few seconds.
const Q = { lowered: false, acc: 0, n: 0 };
function qualityRatio() {
  const full = Math.min(2, window.devicePixelRatio || 1);
  const q = $('q3') ? $('q3').value : 'auto';
  if (q === 'low') return Math.min(1, full) * 0.75;
  if (q === 'auto' && Q.lowered) return Math.min(1, full);
  return full;
}
function applyQuality(reset) {
  if (reset) { Q.lowered = false; Q.acc = 0; Q.n = 0; }
  if (R3) { R3.renderer.setPixelRatio(qualityRatio()); resize3(); }
}
function qualityTick(dt) {
  if ($('q3').value !== 'auto' || Q.lowered || document.hidden || Math.min(2, window.devicePixelRatio || 1) <= 1) return;
  if (dt >= 0.1) return; // a stall (tab switch, loading), not a sign of a slow machine
  Q.acc += dt; Q.n++;
  if (Q.acc < 3) return;
  const fps = Q.n / Q.acc; Q.acc = 0; Q.n = 0;
  if (fps < 45) { Q.lowered = true; applyQuality(false); toast('3D sharpness lowered to keep playback smooth. Choose "Quality: high" in the 3D bar to change it back.', 7000); }
}
function fwd(yaw, pitch) { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180; return [Math.cos(p) * Math.cos(y), Math.cos(p) * Math.sin(y), -Math.sin(p)]; }
// The field of view through a player's eyes, for three.js (which takes it top to bottom), from the game's fov: 90, or a
// zoom level (Sujan, 3 Nov 2026). The game's fov is the width of a 4:3 picture, and a wider view keeps that picture's
// height and shows more at the sides, as CS 1.6 does in 4:3 stretched, 4:3 with black bars and 16:9 with "Allow
// widescreen Field of View". A view narrower than 4:3 (a tall, narrow window) keeps the fov across its width, as before
// 0.26.15, so the whole 4:3 picture always fits. Up to 0.26.14 every view kept the fov across its width, so a wide view
// showed less top to bottom and guns and players looked bigger than in the game.
function eyeFov(fov, aspect) {
  return 2 * Math.atan(Math.tan(fov * Math.PI / 360) * Math.max(0.75, 1 / aspect)) * 180 / Math.PI;
}
function resize3() {
  if (!R3) return;
  const r = $('gl').getBoundingClientRect();
  if (!r.width) return;
  R3.renderer.setSize(r.width, r.height, false);
  R3.camera.aspect = r.width / r.height; R3.camera.updateProjectionMatrix();
  const l = $('lbl'); l.width = Math.round(r.width * dpr); l.height = Math.round(r.height * dpr);
  const hc = $('hud3'); hc.width = l.width; hc.height = l.height;
  const sc = $('spec3'); sc.width = l.width; sc.height = l.height;
}
new ResizeObserver(() => resize3()).observe($('radar'));

// The map as the game draws it (light.js, 0.26.31): the texture, through texgamma when it was loaded (getTex), times the
// lightmap, through the light table when it was packed (lightmapCurve), with no overbright since the 3D batch (Sujan,
// 20 Nov 2026), so a fully lit surface is its texture's colour (4/3, gl_overbright 1, up to 0.27.1). Water has no lightmap in the game: its texture alone (lit 0). The see-through
// texels (alpha under 0.5) are left out as before, which is all the wallbang picture check reads of the map.
const SHADER = {
  vertexShader: `varying vec2 vUv; varying vec2 vUv2; attribute vec2 uv2;
    void main(){ vUv = uv; vUv2 = uv2; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D map; uniform sampler2D lm; uniform float opacity; uniform float lit;
    varying vec2 vUv; varying vec2 vUv2;
    void main(){ vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard;
      vec3 c = lit > 0.5 ? t.rgb * texture2D(lm, vUv2).rgb : t.rgb;
      gl_FragColor = vec4(c, opacity); }`,
};
// A build that throws partway (0.26.18; Sujan, 7 Nov 2026): view3.map is set only at its end, so the frame loop, which
// now runs on after an error, would rebuild the whole map every frame. The map is marked failed instead, with nothing
// half-built left on screen and a note in its place, and isn't tried again until another demo or map is opened
// (resetForNewDemo; a new map is a new MAP).
function build3d() {
  init3();
  if (!R3 || !MAP || view3.failed === MAP) return;
  try { build3dNow(); }
  catch (e) {
    clear3d(); view3.failed = MAP;
    status3(`${MAP.name} couldn't be drawn in 3D. The 2D view still works. Press ? and click Copy debug info to report it.`);
    throw e;
  }
}
function build3dNow() {
  const { world } = R3;
  while (world.children.length) { const c = world.children.pop(); c.geometry && c.geometry.dispose(); }
  const mesh = buildMesh(MAP.bsp, new Set([...MAP.breakables, ...MAP.movers.keys()]));
  R3.brk = {}; R3.mov = {};
  const lmTex = new THREE.DataTexture(lightmapCurve(mesh.atlas.data), mesh.atlas.w, mesh.atlas.h, THREE.RGBAFormat);
  lmTex.magFilter = THREE.LinearFilter; lmTex.minFilter = THREE.LinearFilter; lmTex.needsUpdate = true;
  const texCache = R3.texCache = {}; // by texture name (tests/light_check.py reads it)
  const checker = (() => { const d = new Uint8Array(16 * 16 * 4); for (let i = 0; i < 256; i++) { const c = (((i & 15) >> 3) ^ ((i >> 7) & 1)) ? 150 : 110; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = c; d[i * 4 + 3] = 255; } return { w: 16, h: 16, data: d }; })();
  const getTex = (name) => {
    if (texCache[name]) return texCache[name];
    const bt = MAP.bsp.textures.find((t) => t.name === name);
    const src = (bt && bt.data) ? bt : (MAP.tex[name] || checker);
    // texgamma, as the game loads it, on every texture but the masked ones ({, fences and grates) and the stand-in
    const t = new THREE.DataTexture(src === checker || name[0] === '{' ? src.data : texGamma(src.data), src.w, src.h, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.anisotropy = 4; t.needsUpdate = true;
    return texCache[name] = t;
  };
  for (const g of mesh.groups) {
    if (!g.pos.length) continue;
    const geo = new THREE.BufferGeometry();
    const p = g.pos; const q = new Float32Array(p.length);
    // movers are built around their own origin, then placed each frame where the demo says they are
    const mo = MAP.movers.get(g.model) || [0, 0, 0];
    for (let i = 0; i < p.length; i += 3) { q[i] = p[i] - mo[0]; q[i + 1] = p[i + 2] - mo[2]; q[i + 2] = -(p[i + 1] - mo[1]); }
    geo.setAttribute('position', new THREE.BufferAttribute(q, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(g.uv, 2));
    geo.setAttribute('uv2', new THREE.BufferAttribute(g.uv2, 2));
    const water = g.name[0] === '!';
    const see = water || g.amt < 1;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: getTex(g.name) }, lm: { value: lmTex }, opacity: { value: water ? 0.7 : g.amt }, lit: { value: water ? 0 : 1 } },
      vertexShader: SHADER.vertexShader, fragmentShader: SHADER.fragmentShader,
      // one-sided like the game: a face is only drawn from the side it faces (map faces wind clockwise seen from the front,
      // which is three.js's back side). Water is drawn from both sides.
      transparent: see, depthWrite: !see, side: water ? THREE.DoubleSide : THREE.BackSide,
    });
    const m3 = new THREE.Mesh(geo, mat); m3.userData.tex = g.name;
    // drawn but not solid, so bullets pass it at full damage and the sight lines don't count it: a func_illusionary in
    // a see-through render mode (de_train's and Inferno's railings, Inferno's vines, Nuke's wires). Not cover: the
    // picture check leaves it out (Sujan, 30 Oct 2026, GeT_RiGhT on markeloff through the highway slope's railing,
    // SK vs Na`Vi, Train, DreamHack Winter 2011, R31 C4 0:09)
    if (!g.sight) m3.userData.passable = true;
    if (g.model >= 0) (R3.brk[g.model] || (R3.brk[g.model] = [])).push(m3);
    if (MAP.movers.has(g.model)) { m3.matrixAutoUpdate = false; (R3.mov[g.model] || (R3.mov[g.model] = [])).push(m3); }
    world.add(m3);
  }
  for (const m in R3.mov) placeMover(R3.mov[m], brushPose(MAP.movers.get(+m), null));
  view3.ready = true; view3.map = MAP.name;
  loadSky(MAP).catch(() => {}); // the grey-blue background until its pictures are in, and for good without them
}

// ---------------- the sky (the 3D batch, item 3) ----------------
// The map's sky picture where its "sky" faces are (buildMesh leaves them out), as Xash3D draws it (ref/gl/gl_warp.c,
// R_DrawSkyBox and MakeSkyVec; engine/client/dll_int/ref_common.c, R_SetupSky): worldspawn's skyname ("desert", the
// engine's default, without one), six pictures gfx/env/<name>rt, bk, lf, ft, up, dn, .tga before .bmp, from cstrike,
// cstrike_downloads or valve (folder.js, files.sky), unlit, through texgamma as Sujan's game draws it (steam_legacy,
// Valve's engine: its clear sky over Train's T alley measured 140 163 208 against the pictures' 108 132 189, which is
// texgamma at gamma 3; Xash3D leaves sky pictures out of texgamma, Image_SetPalette), on a box round the camera
// behind everything. Side i is drawn with picture SKY_ORDER[i]
// (r_skyTexOrder), each corner (s, t) placed by st_to_vec (SKY_ST), the picture's top row at t = 1. A sky without all
// six falls back to desert, as R_SetupSky does (DEFAULT_SKYBOX_NAME; Sujan, 20 Nov 2026); the grey-blue background of
// up to 0.27.1 only when desert is missing too. The wall tops seen from above stay black, as in the game: their
// lightmaps are.
// The wallbang picture check hides it, as it hides everything but the map and the victim.
const SKY_SUF = ['rt', 'bk', 'lf', 'ft', 'up', 'dn'];
const SKY_ORDER = [0, 2, 1, 3, 4, 5];
const SKY_ST = [[3, -1, 2], [-3, 1, 2], [1, 3, 2], [-1, -3, 2], [-2, -1, 3], [2, -1, -3]];
const SKY_R = 8000; // inside the camera's far plane (16000) at the corners
function dropSky() {
  if (!R3 || !R3.sky) return;
  R3.scene.remove(R3.sky.g);
  R3.sky.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  R3.sky = null;
}
// a sky's six pictures, .tga before .bmp, with or without "_" before the side (CheckSkybox), or null
function skyPicks(name) {
  const S = files.sky || {};
  for (const ext of ['tga', 'bmp']) {
    const L = SKY_SUF.map((s) => S[`${name}${s}.${ext}`] || S[`${name}_${s}.${ext}`]);
    if (L.every(Boolean)) return { name, picks: L.map((f) => [f, ext]) };
  }
  return null;
}
async function loadSky(map) {
  dropSky();
  const ent = map.bsp.entities[0] || {};
  const want = String(ent.skyname || 'desert').replace(/\\/g, '/').split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/_$/, '').toLowerCase();
  const found = skyPicks(want) || skyPicks('desert'); if (!found) return;
  const { name, picks } = found;
  const imgs = await Promise.all(picks.map(async ([f, ext]) => { const u8 = await readPicked(f, 'gfx/env/' + f.name); return u8 ? (ext === 'tga' ? decodeTga(u8) : await decodeBmp(u8)) : null; }));
  if (MAP !== map || !R3 || imgs.some((x) => !x)) return;
  dropSky();
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const im = imgs[SKY_ORDER[i]];
    const tex = new THREE.DataTexture(texGamma(im.data), im.w, im.h, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
    const pos = [], uv = [];
    // GoldSrc (x, y, z) -> three (x, z, -y); the picture's first row (its top) at v = 0, as GL takes it
    const corner = (s, t) => { const b = [s * SKY_R, t * SKY_R, SKY_R], v = SKY_ST[i].map((k) => (k < 0 ? -b[-k - 1] : b[k - 1])); pos.push(v[0], v[2], -v[1]); uv.push((s + 1) / 2, 1 - (t + 1) / 2); };
    for (const [s, t] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) corner(s, t);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, depthTest: false, depthWrite: false, fog: false }));
    m.renderOrder = -1000; m.frustumCulled = false; m.userData.sky = SKY_SUF[SKY_ORDER[i]];
    g.add(m);
  }
  R3.scene.add(g); R3.sky = { g, name, want, map: map.name, ext: picks[0][1] };
}
// a .tga picture as top-down RGBA: uncompressed or run-length, true colour (16, 24 or 32 bits), grey or colour-mapped
function decodeTga(u8) {
  if (u8.length < 18) return null;
  const idLen = u8[0], cmType = u8[1], type = u8[2], cmLen = u8[5] | (u8[6] << 8), cmBits = u8[7];
  const w = u8[12] | (u8[13] << 8), h = u8[14] | (u8[15] << 8), bpp = u8[16], desc = u8[17], kind = type & 7, px = (bpp + 7) >> 3;
  if (!w || !h || w > 4096 || h > 4096 || ![1, 2, 3].includes(kind) || !px) return null;
  let p = 18 + idLen;
  const cb = (cmBits + 7) >> 3, pal = cmType === 1 ? u8.subarray(p, p + cmLen * cb) : null;
  if (cmType === 1) p += cmLen * cb;
  const out = new Uint8Array(w * h * 4), n = w * h;
  const rgb = (src, o, d) => {
    if (src.length < o + (src === pal ? cb : px)) return;
    const k = src === pal ? cb : px;
    if (k >= 3) { out[d] = src[o + 2]; out[d + 1] = src[o + 1]; out[d + 2] = src[o]; out[d + 3] = k === 4 ? src[o + 3] : 255; }
    else if (k === 2) { const v = src[o] | (src[o + 1] << 8); out[d] = ((v >> 10) & 31) * 255 / 31; out[d + 1] = ((v >> 5) & 31) * 255 / 31; out[d + 2] = (v & 31) * 255 / 31; out[d + 3] = 255; }
    else { out[d] = out[d + 1] = out[d + 2] = src[o]; out[d + 3] = 255; }
  };
  const put = (i, o) => {
    const x = i % w, yf = (i / w) | 0, y = desc & 0x20 ? yf : h - 1 - yf, d = (y * w + (desc & 0x10 ? w - 1 - x : x)) * 4;
    if (kind === 1) { if (pal) rgb(pal, u8[o] * cb, d); } else rgb(u8, o, d);
  };
  let i = 0;
  if (type < 8) for (; i < n && p + px <= u8.length; i++, p += px) put(i, p);
  else while (i < n && p < u8.length) {
    const c = u8[p++], cnt = (c & 127) + 1;
    if (c & 128) { for (let k = 0; k < cnt && i < n; k++) put(i++, p); p += px; }
    else for (let k = 0; k < cnt && i < n; k++, p += px) put(i++, p);
  }
  return { w, h, data: out };
}
// a .bmp picture as top-down RGBA, decoded by the browser
async function decodeBmp(u8) {
  const bmp = await createImageBitmap(new Blob([u8], { type: 'image/bmp' }));
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
  return { w: c.width, h: c.height, data: new Uint8Array(g.getImageData(0, 0, c.width, c.height).data.buffer) };
}
// Forget everything tied to the previous demo: who we follow, camera, markers, figures, and
// (when the map changes) the 3D level itself, so nothing from the old demo lingers on screen.
function resetForNewDemo() {
  selected = null; playing = false; wbFocus = null;
  setSpeed(1); setPlayIcon(); // every demo opens at normal speed, paused; viewing preferences stay
  flashes.length = 0; prevT = null; flashes3.length = 0; prevT3 = null;
  cam3.mode = 'free'; cam3.chase = null; cam3.cYaw = null;
  document.querySelectorAll('#cam3 [data-c]').forEach((x) => x.classList.toggle('on', x.dataset.c === 'free'));
  if (R3) {
    for (const e in R3.players) R3.dyn.remove(R3.players[e].g);
    R3.players = {};
    clearOverlays();
    clearRigs();
    if (R3.c4) { disposeRig(R3.c4.rig); R3.c4 = null; }
    if (R3.bp) { disposeRig(R3.bp.rig); R3.bp = null; }
  }
  ANIM = {}; stopSounds();
  $('pov').hidden = true; hudBarsClass(false, 0); HUDF.rows = []; HUDCH.lines = [];
  // POV mode's state goes with the old demo: onDemo() sets it for the new one only after the overview loads, and the
  // frames drawn in between read the new demo, which may have no view of his (an HLTV demo, or POV mode turned off),
  // so POV.on left set made povView throw (Sujan's two crashes of 3 Nov 2026; on 0.26.16 the frame loop stopped there)
  POV.on = false; POV.i = 0; POV.shotsBy = null; POV.hidden = null; { const n = $('povNote'); if (n) n.hidden = true; }
  if (view3.failed) { view3.failed = null; status3(''); } // a map that failed to build is tried again (see build3d)
}
// The planted bomb (the 3D batch, item 2; Sujan, 19 and 20 Nov 2026; tests/logs/c4-blink-2026-11-20.md): the game's
// models/w_c4.mdl where the demo's bomb entity is (D.c4ents), at its angles, lit like the player models, from when it
// appears (it falls about 20 units and lands 0.2 s after the plant) until a defuse removes it or the explosion hides it.
// Without the model, the orange ball of up to 0.27.1 resting on the floor where the bomb is. With no entity at that
// moment (a POV demo, the bomb out of his view; HLTV's 256-object limit on de_tuscan), until the round's end message (the
// defuse or the explosion): the bomb never moves once planted, so the model where the demo last had it in that round, or
// before its first sighting, where the demo first has it later in the round; only a bomb the demo never has in that
// round gets the ball, at BombDrop's spot moved down to the floor (Sujan, 20 Nov 2026).
// Hide all overlays keeps it, as the game's demo player shows it; its blink is fxGlows (shotfx.js).
function c4Rig() {
  const M2 = getModel('models/w_c4.mdl'); if (!M2 || !M2.mdl) return null;
  let c = R3.c4;
  if (!c || c.dyn !== R3.dyn || c.M !== M2) {
    if (c) disposeRig(c.rig);
    const rig = makeRig(M2, R3.dyn);
    mdlPose(M2.mdl, 0, 0, 0.5, 0.5, rig.p, rig.q); mdlBoneMats(M2.mdl, rig.p, rig.q, rig.mats); skinRig(rig);
    c = R3.c4 = { dyn: R3.dyn, M: M2, rig };
  }
  return c.rig;
}
// The dropped C4 (0.28.5; Sujan, 1 Dec 2026, item 8 of tests/logs/feedback-2026-12-01.md): models/w_backpack.mdl, the
// weaponbox the game makes when the carrier drops the bomb or dies (ReGameDLL's DropPlayerItem and PackDeadPlayerItems, through
// CreateWeaponBox: at his origin, turned his way, never tilted), from the drop until it's picked up or the round resets
// (D.c4drops), along its flight through every update the demo has of it (D.c4path), lit by the light where it is. Up to 0.28.4
// only the 2D radar showed it.
function bpRig() {
  const M2 = getModel('models/w_backpack.mdl'); if (!M2 || !M2.mdl) return null;
  let c = R3.bp;
  if (!c || c.dyn !== R3.dyn || c.M !== M2) {
    if (c) disposeRig(c.rig);
    const rig = makeRig(M2, R3.dyn);
    mdlPose(M2.mdl, 0, 0, 0.5, 0.5, rig.p, rig.q); mdlBoneMats(M2.mdl, rig.p, rig.q, rig.mats); skinRig(rig);
    c = R3.bp = { dyn: R3.dyn, M: M2, rig };
  }
  return c.rig;
}
function droppedC4() {
  const C = D.c4drops, P = D.c4path;
  if (!C || !C.length || !P || !P.length) return;
  for (let i = 0; i < C.length; i += 5) {
    if (T < C[i] || T >= C[i + 1]) continue;
    // its last update at T or before, and the next, to move it between them while it flies
    let a = -1, b = -1;
    for (let j = 0; j < P.length; j += 6) { if (P[j] !== C[i]) continue; if (P[j + 1] <= T) a = j; else { b = j; break; } }
    if (a < 0) continue;
    const rig = bpRig(); if (!rig) return;
    let x = P[a + 2], y = P[a + 3], z = P[a + 4];
    if (b >= 0 && P[b + 1] - P[a + 1] < 0.5) { const f = (T - P[a + 1]) / (P[b + 1] - P[a + 1]); x += (P[b + 2] - x) * f; y += (P[b + 3] - y) * f; z += (P[b + 4] - z) * f; }
    placeRig(rig, x, y, z, P[a + 5], 0);
    return;
  }
}
// BombDrop's spot (the planter's origin) moved down to the floor, as ReGameDLL's REGAMEDLL_FIXES places the bomb in
// CGrenade::ShootSatchelCharge (ggrenade.cpp): a trace 8192 units straight down that players don't stop, its end, or the
// spot itself when it meets nothing. Once per plant.
function c4Floor(bp) {
  if (bp.floorZ != null) return bp.floorZ;
  const [x, y, z] = bp.pos;
  if (!MAP) return z;
  const tr = solidAlong(MAP.bsp, [x, y, z], [x, y, z - 8192], 1, null, null, 'bullet'), h = tr.hit[0];
  if (!h) return (bp.floorZ = z);
  // the samples are a unit apart: the floor again, to 1/32 of a unit, over the unit above the first solid one
  const zh = z - h.f0 * tr.len, top = Math.min(z, zh + 1), fine = solidAlong(MAP.bsp, [x, y, top], [x, y, zh - 0.01], 1 / 32, null, null, 'bullet').hit[0];
  return (bp.floorZ = fine ? top - fine.f0 * (top - zh + 0.01) : zh);
}
// where the planted bomb is drawn at t in round r: { kind: 'entity' (the demo has it), 'last' (where the demo last had
// it this round), 'later' (where the demo first has it later this round, landed) or 'marker' (never in this round), x, y,
// z, a: pitch, yaw, roll }, or null
function c4State(r, t) {
  const rEnd = r.end != null ? r.end : D.end;
  const bp = D.bomb.find((b) => b.type === 'plantpos' && b.t >= r.start && b.t <= t && b.t <= rEnd);
  const E = D.c4ents || [], i = E.length ? idxAt(E, 8, t) : -1, o = i * 8;
  if (i >= 0 && E[o] >= r.start && E[o + 7]) {
    // between two rows while it falls, in a straight line, as players move between snapshots
    const n = o + 8, u = n < E.length && E[n + 7] && E[n] - E[o] < 0.5 ? (t - E[o]) / (E[n] - E[o]) : 0;
    const L = (k) => (u > 0 ? E[o + k] + (E[n + k] - E[o + k]) * u : E[o + k]);
    return { kind: 'entity', x: L(1), y: L(2), z: L(3), a: [E[o + 4], E[o + 5], E[o + 6]] };
  }
  const bEnd = r.endT != null && r.endT >= bp?.t ? r.endT : rEnd;
  if (!bp || t >= bEnd) return null;
  const from = Math.max(r.start, bp.t - 0.5), at = (kind, q) => ({ kind, x: E[q + 1], y: E[q + 2], z: E[q + 3], a: [E[q + 4], E[q + 5], E[q + 6]] });
  for (let k = i; k >= 0 && E[k * 8] >= from; k--) if (E[k * 8 + 7]) return at('last', k * 8);
  // its first sighting later in the round, to the last row of that stretch (it may still be falling when first seen)
  for (let k = i + 1; k * 8 < E.length && E[k * 8] < bEnd; k++) {
    if (E[k * 8] < from || !E[k * 8 + 7]) continue;
    while ((k + 1) * 8 < E.length && E[(k + 1) * 8 + 7] && E[(k + 1) * 8] < bEnd) k++;
    return at('later', k * 8);
  }
  return { kind: 'marker', x: bp.pos[0], y: bp.pos[1], z: c4Floor(bp), a: [0, 0, 0] };
}
function plantedC4(r, ov) {
  const st = c4State(r, T); if (!st) return;
  const rig = st.kind === 'marker' ? null : c4Rig();
  if (!rig) {
    ov('c4', () => { const c4 = new THREE.Mesh(sphere(6), new THREE.MeshBasicMaterial({ color: 0xff9a3c })); c4.userData.shared = true; return c4; }).position.copy(g3(st.x, st.y, st.z + 6));
    return;
  }
  placeRig(rig, st.x, st.y, st.z, 0, 0);
  // GoldSrc pitch, yaw, roll -> three, as the shells turn (shotfx.js)
  const d = Math.PI / 180; rig.g.rotation.set(st.a[2] * d, st.a[1] * d, -st.a[0] * d, 'YZX');
}
// remove the reused round overlays (a new round or a new demo starts a fresh set)
function clearOverlays() {
  if (!R3 || !R3.ov) return;
  for (const o of R3.ov.m.values()) { R3.scene.remove(o); if (o.geometry && !o.userData.shared) o.geometry.dispose(); o.material.dispose(); }
  R3.ov.m.clear(); R3.ov.key = null;
}
function clear3d() {
  if (!R3) return;
  dropSky();
  while (R3.world.children.length) { const c = R3.world.children.pop(); c.geometry && c.geometry.dispose(); }
  R3.brk = {}; R3.mov = {};
  view3.ready = false; view3.map = null;
}
// Put a mover's meshes where it is: the engine's forward, left (-right) and up as the brush's axes,
// then from game space (x, y, z) to three.js space (x, z, -y).
const moverMat = new THREE.Matrix4();
function placeMover(list, ps) {
  const f = ps.f || [1, 0, 0], r = ps.r || [0, -1, 0], u = ps.u || [0, 0, 1], o = ps.o;
  // columns are the brush's local x, y, z in three.js space; local y (left) is -right
  const c = (v) => [v[0], v[2], -v[1]];
  const X = c(f), Y = c([-r[0], -r[1], -r[2]]), Z = c(u), O = c(o);
  // three.js local = (x, z, -y) of game local, so the columns are X, Z, -Y
  moverMat.set(X[0], Z[0], -Y[0], O[0], X[1], Z[1], -Y[1], O[1], X[2], Z[2], -Y[2], O[2], 0, 0, 0, 1);
  for (const m of list) { m.matrix.copy(moverMat); m.matrixWorldNeedsUpdate = true; }
}

function resetCam3() {
  if (!D || !M) return;
  // start above the middle of the action, looking down at an angle
  const S = D.stride;
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (const e in D.slots) { const a = D.slots[e]; for (let i = 0; i < a.length; i += S * 40) if (!isNaN(a[i]) && a[i + 5] > 0) { sx += a[i]; sy += a[i + 1]; sz += a[i + 2]; n++; } }
  if (!n) return;
  cam3.pos = [sx / n - 1500, sy / n, sz / n + 1800]; cam3.yaw = 0; cam3.pitch = 48;
  cam3.mode = 'free'; cam3.chase = null; cam3.cYaw = null;
  document.querySelectorAll('#cam3 [data-c]').forEach((x) => x.classList.toggle('on', x.dataset.c === 'free'));
}
function copyCamToFree() {
  if (!R3) return;
  const c = R3.camera; cam3.pos = [c.position.x, -c.position.z, c.position.y];
  if (cam3.lastYaw != null) { cam3.yaw = cam3.lastYaw; cam3.pitch = cam3.lastPitch; }
}
document.querySelectorAll('#cam3 [data-c]').forEach((b) => b.onclick = () => setCam(b.dataset.c));
// Free camera chosen while following someone: start near that player instead of where the free camera was
// last left. From Behind player it takes over the view exactly; from Player's eyes it steps back behind
// their shoulder (the Behind player spot), so the player is in view. Dragging, the wheel and WASD keep the
// exact view instead, since those carry on from what's on screen.
function freeCamFromFollow() {
  if (!R3 || !selected) { copyCamToFree(); return; }
  const s = playerState(selected, T);
  if (cam3.mode !== 'eyes' || !s || s.state <= 0) { copyCamToFree(); return; }
  const head = [s.x, s.y, s.z + (s.duck ? 20 : 30)];
  const pitch = Math.max(-30, Math.min(40, s.pitch * 0.6 + 6));
  const back = fwd(s.yaw, pitch), FULL = 110;
  const far = [head[0] - back[0] * FULL, head[1] - back[1] * FULL, head[2] - back[2] * FULL + 14];
  let f = 1;
  if (MAP) { const r = solidAlong(MAP.bsp, head, far, 2, R3.broken, R3.poses); if (r.hit.length) f = Math.max(0, r.hit[0].f0 * r.len - 10) / FULL; }
  cam3.pos = head.map((v, i) => v + (far[i] - v) * f); cam3.yaw = s.yaw; cam3.pitch = pitch;
}
function setCam(m, keepPlayer, exact) {
  if (POV.on) return; // POV mode always shows the recorder's own view
  // exact: dragging, the wheel, WASD, or nobody left to follow, which carry on from the view on screen
  if (m === 'free' && cam3.mode !== 'free') { if (exact) copyCamToFree(); else freeCamFromFollow(); }
  // nobody picked, going from Free camera to Player's eyes or Behind player: follow the living player nearest
  // the middle of the free camera's view, so the view stays on the same spot (Sujan, 2 Oct 2026). Before, it
  // was the first living player in the list, wherever the camera was.
  if (m !== 'free' && !selected && cam3.mode === 'free') { const e = nearestToView(); if (e != null) { selected = e; renderPane(); } }
  // following needs a living player; keepPlayer = the caller just picked one (e.g. a kill), so don't swap them out
  if (m !== 'free' && !keepPlayer) { const s = selected && playerState(selected, T); if (!s || s.state < 0) nextPlayer(1); }
  if (m !== 'free' && !selected) nextPlayer(1);
  cam3.mode = m; cam3.chase = null; cam3.cYaw = null;
  document.querySelectorAll('#cam3 [data-c]').forEach((x) => x.classList.toggle('on', x.dataset.c === m));
}
// The living player nearest the middle of the 3D view: the smallest angle between where the camera looks and
// the player's chest. Players behind the camera only win when nobody is in front of it.
function nearestToView() {
  if (!R3 || !D) return null;
  const c = R3.camera, f = new THREE.Vector3(); c.getWorldDirection(f);
  let best = null, bestDot = -2;
  for (const e of alivePlayers()) {
    const s = playerState(e, T); if (!s) continue;
    const v = new THREE.Vector3(s.x, s.z + 20, -s.y).sub(c.position);
    if (v.lengthSq() < 1) return e;
    const d = v.normalize().dot(f);
    if (d > bestDot) { bestDot = d; best = e; }
  }
  return best;
}
function alivePlayers() { return Object.keys(D.slots).map(Number).filter((e) => { const s = playerState(e, T); return s && s.state > 0; }).sort((a, b) => ((teamOfSlot(a, T) ?? 9) - (teamOfSlot(b, T) ?? 9)) || a - b); }
function nextPlayer(dir) {
  if (POV.on) return;
  const list = alivePlayers(); if (!list.length) return;
  const i = list.indexOf(selected);
  selected = list[(i + dir + list.length) % list.length];
  renderPane();
}
$('bNextP').onclick = () => { nextPlayer(1); if (cam3.mode === 'free') setCam('eyes'); };
$('bPrevP').onclick = () => { nextPlayer(-1); if (cam3.mode === 'free') setCam('eyes'); };
const k3 = cam3.keys;
document.addEventListener('keydown', (e) => {
  if (viewMode === '2d' || !D || !$('load').hidden || typingIn(e.target) || browserKey(e)) return;
  const k = e.key.toLowerCase();
  if (POV.on) return;
  if (k.length === 1 && 'wasdqe'.includes(k)) { k3[k] = true; if (cam3.mode !== 'free') { setCam('free', false, true); } if (formControl(e.target)) e.preventDefault(); }
  if (e.key === 'Shift') k3.shift = true;
  if (k === 'v') { setCam(cam3.mode === 'free' ? 'eyes' : cam3.mode === 'eyes' ? 'chase' : 'free'); if (formControl(e.target)) e.preventDefault(); }
});
document.addEventListener('keyup', (e) => { k3[e.key.toLowerCase()] = false; if (e.key === 'Shift') k3.shift = false; });
window.addEventListener('blur', () => { for (const k in k3) k3[k] = false; });

/*MODELS*/
// simple player figures (used when the model files aren't available): body, head and a gun pointing where they look
const TEAMCOL = { 1: 0xe8574d, 2: 0x5ea3e8 };
let figMats = null;
function playerFig(e) {
  if (R3.players[e]) return R3.players[e];
  if (!figMats) figMats = { 1: new THREE.MeshLambertMaterial({ color: TEAMCOL[1] }), 2: new THREE.MeshLambertMaterial({ color: TEAMCOL[2] }), sel: new THREE.MeshLambertMaterial({ color: 0xcbb47e }), gun: new THREE.MeshLambertMaterial({ color: 0x1e1e1e }) };
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 1, 12), figMats[1]);
  const head = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 8), figMats[1]);
  const gun = new THREE.Mesh(new THREE.BoxGeometry(28, 3, 3), figMats.gun);
  g.add(body, head, gun);
  // see-through copies for "See through walls", following the body and head they belong to
  const gb = new THREE.Mesh(body.geometry, ghostMat(1)), gh = new THREE.Mesh(head.geometry, ghostMat(1));
  for (const x of [gb, gh]) { x.renderOrder = 5; x.visible = false; }
  body.add(gb); head.add(gh);
  R3.dyn.add(g);
  return R3.players[e] = { g, body, head, gun, ghosts: [gb, gh] };
}
function lineMesh(a, b, color, dashed, opacity = 1) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const mat = dashed ? new THREE.LineDashedMaterial({ color, dashSize: 12, gapSize: 8, transparent: true, opacity, depthTest: false }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthTest: false });
  const l = new THREE.Line(geo, mat); if (dashed) l.computeLineDistances(); l.renderOrder = 10;
  return l;
}
const geoCache = {};
const sphere = (r) => geoCache['s' + r] || (geoCache['s' + r] = new THREE.SphereGeometry(r, 14, 10));
let lastFrame3 = performance.now();
// The 3D view runs 0.1 s behind the rest of the
// viewer (kill feed, timers, sounds, radar), as the game's demo player seems to draw players about 0.1 s in the past
// while it shows a kill message as soon as it arrives (fnatic vs Moscow Five, Nuke, DreamHack Summer 2011, R2 1:13:
// the game showed cArn in the doorway at the kill feed, where the viewer showed him behind the wall a moment later).
const LAG3 = 0.1;
// the moment itself while update3 draws (T is LAG3 behind there): the health in the labels, the spectator bars, chat and
// the bomb's blink follow it. The kill feed, the damage numbers with the ✕ and the glow, the kill marker and the kill
// rings follow the 3D view's own time instead, so they start when the kill is drawn (Sujan, 22 Dec 2026; from 1 Nov
// 2026 to 0.28.11 they came on the moment itself, 0.1 s before the victim fell)
let tNow3 = 0;
// The kills the 3D view has drawn, for the kill marker and the kill rings: one lands when the 3D view's time moves forward
// past it, as `flashes` does for the 2D view at the moment itself (loop.js)
const flashes3 = []; let prevT3 = null;
function killFlashes3(t) {
  const now = performance.now();
  if (prevT3 != null && t > prevT3 && t - prevT3 < 1) for (const k of D.kills) if (k.t > prevT3 && k.t <= t && k.killer !== k.victim && k.kp) flashes3.push({ k, at: now });
  prevT3 = t;
  // one goes when its ring is over and, below 1x, its marker's MARK_MS of demo time too (drawHitMarker)
  const kept = (f) => now - f.at <= FLASH_MS || (speed < 1 && t >= f.k.t && t - f.k.t < MARK_MS / 1000);
  while (flashes3.length && !kept(flashes3[0])) flashes3.shift();
}
function update3() {
  // Sujan, 26 Oct 2026: keep it like the game, no switch. POV mode: the recorder's own view, HUD and gun stay on the
  // moment itself (POV.t, his own frames); the delay for everyone else there is POV.lag, measured at 0 and 0.1 s for
  // Sujan to pick (29 Oct 2026; main's 0.1 s until he does)
  const T0 = T, lag = D ? (POV.on ? POV.lag : LAG3) : 0;
  POV.t = T0; tNow3 = T0;
  if (lag) T = Math.max(D.start || 0, T - lag);
  try { if (D) killFlashes3(T); update3Now(); } finally { T = T0; }
}
function update3Now() {
  if (!R3 || !D || viewMode === '2d') return;
  const now = performance.now(); const rawDt = (now - lastFrame3) / 1000; const dt = Math.min(0.1, rawDt); lastFrame3 = now;
  qualityTick(rawDt);
  const { camera, renderer } = R3;
  // the gun flash, shells and blood puffs (shotfx.js, 0.26.27): last frame's hidden, this frame's windows
  try { fxBegin(); } catch (e) { frameError(e); }
  const r = roundAt(T);
  // breakables: hide the ones that have been shot out at this moment
  if (R3.brk) for (const m in R3.brk) { const vis = !brokenAt(+m, T); for (const x of R3.brk[m]) x.visible = vis; }
  // doors and other movers: where the demo says they are right now (open, closed or halfway), blended between snapshots
  // as players are (Sujan, 2 Dec 2026)
  R3.poses = posesAt(T, true); R3.broken = brokenSet(T);
  if (R3.mov && MAP) for (const m in R3.mov) placeMover(R3.mov[m], R3.poses.get(+m) || brushPose(MAP.movers.get(+m), null));
  // players
  const lab = [];
  beginRigs();
  const lying = drawCorpses(r);
  for (const e in D.slots) {
    const s = playerState(+e, T);
    const f = R3.players[e];
    // also hidden when the free camera sits inside someone's head (after dragging out of Player's eyes)
    const hideSelf = POV.on ? povHidesLiving(+e) : (+e === selected && (cam3.mode === 'eyes' || (cam3.mode === 'chase' && cam3.chaseDist != null && cam3.chaseDist < 12)))
      || (cam3.mode === 'free' && s && s.state > 0 && Math.hypot(cam3.pos[0] - s.x, cam3.pos[1] - s.y, cam3.pos[2] - s.z - 17) < 24);
    if (!s || s.state < 0) {
      if (f) f.g.visible = false;
      // falling down: the player's own death animation plays until the game swaps in the corpse
      if (s && !lying.has(+e) && isDeathSeq(+e) && !hidesBody(+e)) drawModelPlayer(+e, s, false);
      continue;
    }
    // behind a wall, as last checked (about 10 times a second, in the labels pass below)
    const vc = R3.vis && R3.vis.get(+e);
    const ghost = opts.xray && !hideSelf && !!(vc && vc.hidden);
    if (drawModelPlayer(+e, s, hideSelf, ghost)) {
      if (f) f.g.visible = false;
      const top = s.z + (s.duck ? 26 : 44);
      lab.push({ e: +e, s, p: g3(s.x, s.y, top + 10) });
      continue;
    }
    const fig = playerFig(e);
    fig.g.visible = !hideSelf;
    const h = s.duck ? 36 : 54, feet = s.z - (s.duck ? 18 : 36);
    fig.body.material = fig.head.material = (+e === selected && cam3.mode === 'free') ? figMats.sel : figMats[s.state];
    fig.body.scale.y = h; fig.body.position.set(0, feet + h / 2, 0);
    fig.head.position.set(0, feet + h + 6, 0);
    const yr = s.yaw * Math.PI / 180, pr = s.pitch * Math.PI / 180;
    fig.gun.position.set(Math.cos(yr) * 16, s.z + (s.duck ? 6 : 12), -Math.sin(yr) * 16);
    fig.gun.rotation.set(0, yr, -pr, 'YXZ');
    for (const x of fig.ghosts) { x.visible = ghost; x.material = ghostMat(s.state); }
    fig.g.position.set(s.x, 0, -s.y);
    lab.push({ e: +e, s, p: g3(s.x, s.y, feet + h + 20) });
  }
  endRigs();
  try { fxWorld(); } catch (e) { frameError(e); }
  // round overlays (death marks, kill lines, the bomb, grenades, smokes): each one is made once and then
  // reused, moved or faded every frame; whatever isn't needed this frame is just hidden
  const OVL = R3.ov || (R3.ov = { m: new Map(), used: new Set(), key: null });
  const rkey = D.fileName + '|' + (r ? r.n : '-');
  if (OVL.key !== rkey) { clearOverlays(); OVL.key = rkey; }
  OVL.used.clear();
  const ov = (key, make) => { let o = OVL.m.get(key); if (!o) { o = make(); OVL.m.set(key, o); R3.scene.add(o); } o.visible = true; OVL.used.add(key); return o; };
  if (r) for (let ki = 0; ki < r.kills.length; ki++) {
    const k = r.kills[ki];
    // a position with a part missing (a player whose height the snapshot never sent) draws nothing rather than a line to nowhere
    if (k.t > T || !k.vpos || !k.vpos.every(Number.isFinite)) continue;
    const age = T - k.t;
    const c = k.vteam === 'TERRORIST' ? 0xe8574d : 0x5ea3e8, z = k.vpos[2] - (k.vduck ? 16 : 34);
    ov('x1:' + ki, () => lineMesh(g3(k.vpos[0] - 10, k.vpos[1] - 10, z), g3(k.vpos[0] + 10, k.vpos[1] + 10, z), c));
    ov('x2:' + ki, () => lineMesh(g3(k.vpos[0] + 10, k.vpos[1] - 10, z), g3(k.vpos[0] - 10, k.vpos[1] + 10, z), c));
    const life = k.wb ? 6 : 2.5;
    if (opts.lines && k.kpos && k.kpos.every(Number.isFinite) && k.killer !== k.victim && age < life) {
      const eye = k.wb ? k.wb.eye : killEye(k);
      const l = ov('kl:' + ki + (k.wb ? (k.wb.loose ? 'l' : 's') : ''), () => lineMesh(g3(eye[0], eye[1], eye[2]), g3(k.vpos[0], k.vpos[1], k.vpos[2] + (k.vduck ? 4 : 10)), k.wb ? (k.wb.loose ? 0xc9a3e8 : 0xff4fd8) : 0xff9a3c, !!k.wb));
      l.material.opacity = 1 - age / life;
    }
  }
  if (R3.c4) R3.c4.rig.g.visible = false;
  if (r) plantedC4(r, ov);
  if (R3.bp) R3.bp.rig.g.visible = false;
  droppedC4();
  if (opts.nades) for (let gi = 0; gi < M.nades.length; gi++) {
    const g = M.nades[gi];
    if (T < g.t0 || T > g.t1 + 1) continue;
    const p = g.pts;
    const col = g.type === 'he' ? 0xff9a3c : g.type === 'flash' ? 0xf2f0e6 : 0x9fd88a;
    if (g.type === 'smoke' && T >= g.stop) {
      const fade = Math.max(0, Math.min(1, (T - g.stop) / 1.5) * Math.min(1, (g.t1 - T) / 2 + 0.2));
      const sm = ov('sm:' + gi, () => {
        let k = 0; for (let i = 0; i < p.length; i += 4) if (p[i] >= g.stop) { k = i; break; }
        const c = g.cloud || [p[k + 1], p[k + 2], p[k + 3]];
        const m = new THREE.Mesh(sphere(115), new THREE.MeshLambertMaterial({ color: 0xb2dca2, transparent: true, opacity: 0, depthWrite: false }));
        m.userData.shared = true; m.scale.y = 0.6; m.position.copy(g3(c[0], c[1], c[2] + 40)); return m;
      });
      sm.material.opacity = 0.85 * fade;
      continue;
    }
    if (T > g.t1) {
      if (g.type === 'smoke') continue;
      const b = ov('bu:' + gi, () => {
        const m = new THREE.Mesh(sphere(g.type === 'he' ? 90 : 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false }));
        m.userData.shared = true; m.position.copy(g3(p[p.length - 3], p[p.length - 2], p[p.length - 1])); return m;
      });
      b.material.opacity = (1 - (T - g.t1)) * 0.6;
      continue;
    }
    // the path so far: one line holding the whole flight, drawn up to the latest point
    let cnt = 0; while (cnt * 4 < p.length && p[cnt * 4] <= T) cnt++;
    if (cnt > 1) {
      const ln = ov('tr:' + gi, () => {
        const arr = new Float32Array(p.length / 4 * 3);
        for (let i = 0, o = 0; i < p.length; i += 4, o += 3) { arr[o] = p[i + 1]; arr[o + 1] = p[i + 3]; arr[o + 2] = -p[i + 2]; }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col })); l.frustumCulled = false; return l;
      });
      ln.geometry.setDrawRange(0, cnt);
    }
    if (cnt) ov('hd:' + gi, () => { const h = new THREE.Mesh(sphere(3), new THREE.MeshBasicMaterial({ color: col })); h.userData.shared = true; return h; }).position.copy(g3(p[(cnt - 1) * 4 + 1], p[(cnt - 1) * 4 + 2], p[(cnt - 1) * 4 + 3]));
  }
  for (const [key, o] of OVL.m) if (!OVL.used.has(key)) o.visible = false;

  // camera
  if (POV.on) {
    // POV mode: the camera exactly as the recorder's game drew it, zoom included (his scope from SetFOV)
    const v = povFollow(POV.t);
    // his zoom, or while he spectates someone in first person, theirs (the server sends him the watched player's)
    const fov = POV.who != null ? povFov(POV.t) : 90;
    camera.fov = eyeFov(fov, camera.aspect);
    placeCam(v.pos, v.yaw, v.pitch);
  } else if (cam3.mode === 'free') {
    const sp = (k3.shift ? 1500 : 550) * dt;
    const ff = fwd(cam3.yaw, cam3.pitch), rt = [Math.sin(cam3.yaw * Math.PI / 180), -Math.cos(cam3.yaw * Math.PI / 180)];
    if (k3.w) for (let i = 0; i < 3; i++) cam3.pos[i] += ff[i] * sp;
    if (k3.s) for (let i = 0; i < 3; i++) cam3.pos[i] -= ff[i] * sp;
    if (k3.d) { cam3.pos[0] += rt[0] * sp; cam3.pos[1] += rt[1] * sp; }
    if (k3.a) { cam3.pos[0] -= rt[0] * sp; cam3.pos[1] -= rt[1] * sp; }
    if (k3.e) cam3.pos[2] += sp;
    if (k3.q) cam3.pos[2] -= sp;
    camera.fov = 70;
    placeCam(cam3.pos, cam3.yaw, cam3.pitch);
  } else if (!selected) {
    // nobody to follow any more: hand control back to the free camera where we are
    setCam('free', false, true);
    placeCam(cam3.pos, cam3.yaw, cam3.pitch);
  } else {
    const s = selected && playerState(selected, T);
    if (s && s.state > 0) {
      if (cam3.mode === 'eyes') {
        // CS 1.6's 90 degrees across a 4:3 picture (eyeFov)
        camera.fov = eyeFov(90, camera.aspect);
        // zoomed in with a sniper rifle: narrower view, like the game's scope, by the same rule
        const zl = zoomLevel(selected, T), zw = SNIPERS[weaponShort(s.weapon)];
        if (zl && zw) camera.fov = eyeFov(zw.fov[zl], camera.aspect);
        const yaw = s.yaw, pitch = s.pitch;
        placeCam([s.x, s.y, eyeZAt(selected, T, s)], yaw, pitch); // the crouch's eye too (0.28.5)
      } else {
        camera.fov = 70;
        const b = fwd(s.yaw, 0);
        // like the in-game chase camera: an arm behind the player's head. The arm's direction
        // follows the player's view smoothly; its length shortens instantly when a wall is in the
        // way and grows back slowly, so the camera never bounces in and out.
        const head = [s.x, s.y, s.z + (s.duck ? 20 : 30)];
        const pitchC = Math.max(-30, Math.min(40, s.pitch * 0.6 + 6));
        if (cam3.cYaw == null || cam3.cFor !== selected) { cam3.cYaw = s.yaw; cam3.cPitch = pitchC; cam3.cLen = 110; cam3.cFor = selected; }
        let dy = s.yaw - cam3.cYaw; while (dy > 180) dy -= 360; while (dy < -180) dy += 360;
        const k = Math.min(1, dt * 12);
        cam3.cYaw += dy * k; cam3.cPitch += (pitchC - cam3.cPitch) * k;
        const back = fwd(cam3.cYaw, cam3.cPitch);
        const FULL = 110;
        const far = [head[0] - back[0] * FULL, head[1] - back[1] * FULL, head[2] - back[2] * FULL + 14];
        let allow = FULL;
        if (MAP) {
          const r = solidAlong(MAP.bsp, head, far, 2, R3.broken, R3.poses);
          if (r.hit.length) allow = Math.max(0, r.hit[0].f0 * r.len - 10);
        }
        if (allow < cam3.cLen) cam3.cLen = allow;               // pull in at once
        else cam3.cLen += (allow - cam3.cLen) * Math.min(1, dt * 2.5); // ease back out
        const f = cam3.cLen / FULL;
        const camPos = head.map((v, i) => v + (far[i] - v) * f);
        cam3.chaseDist = cam3.cLen;
        placeCam(camPos, cam3.cYaw, cam3.cPitch);
      }
    } else {
      // death cam: the view drops to the floor and turns toward whoever made the kill
      const death = D.kills.filter((k) => k.victim === selected && k.t <= T + 0.05).pop();
      if (death && death.vpos) {
        const age = Math.max(0, T - death.t);
        const before = playerState(selected, death.t - 0.05);
        const yaw0 = before ? before.yaw : 0, pitch0 = before ? before.pitch : 0;
        const eyeZ = death.vpos[2] + (death.vduck ? 12 : 17);
        const fall = Math.min(1, age / 0.6), turn = Math.min(1, age / 0.9);
        const ease = (x) => 1 - Math.pow(1 - x, 3);
        const z = eyeZ + ((death.vpos[2] - (death.vduck ? 12 : 28)) - eyeZ) * ease(fall);
        let yaw1 = yaw0, pitch1 = pitch0;
        if (death.kpos && death.killer !== death.victim) {
          yaw1 = Math.atan2(death.kpos[1] - death.vpos[1], death.kpos[0] - death.vpos[0]) * 180 / Math.PI;
          pitch1 = -Math.atan2(death.kpos[2] + 17 - z, Math.hypot(death.kpos[0] - death.vpos[0], death.kpos[1] - death.vpos[1])) * 180 / Math.PI;
        }
        let dy = yaw1 - yaw0; while (dy > 180) dy -= 360; while (dy < -180) dy += 360;
        camera.fov = eyeFov(90, camera.aspect);
        placeCam([death.vpos[0], death.vpos[1], z], yaw0 + dy * ease(turn), pitch0 + (pitch1 - pitch0) * ease(turn));
      }
    }
  }
  camera.updateProjectionMatrix();
  try { fxGlows(); } catch (e) { frameError(e); } // the planted bomb's blink, with this frame's camera (shotfx.js)
  if (R3.sky) R3.sky.g.position.copy(camera.position); // the sky box moves with the camera
  renderer.render(R3.scene, camera);
  // the gun in hand isn't shown while looking through the scope, as in the game
  const scoped = POV.on ? (POV.who != null && povFov(POV.t) < 90 && (() => { const ss = playerState(POV.who, T); return ss && SNIPERS[weaponShort(ss.weapon)]; })())
    : cam3.mode === 'eyes' && selected && zoomLevel(selected, T) > 0 && (() => { const ss = playerState(selected, T); return ss && ss.state > 0 && SNIPERS[weaponShort(ss.weapon)]; })();
  // POV mode: no gun in hand while watching from a free or chase spectator camera
  if (cam3.mode === 'eyes' && selected && !scoped && (!POV.on || POV.who != null)) drawViewModel(renderer, camera, selected, playerState(selected, T));

  // name labels on a 2D overlay
  const lc = $('lbl'), lx = lc.getContext('2d');
  lx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = lc.width / dpr, H = lc.height / dpr;
  lx.clearRect(0, 0, W, H);
  // what an error partway through last frame's drawing can leave behind, now that the loop runs on after one (0.26.18;
  // Sujan, 7 Nov 2026): drawHitNumbers' fade, and the HUD layer's settings inside save and restore (hud.js, hudOn)
  lx.globalAlpha = 1; lx.textAlign = 'center'; lx.textBaseline = 'alphabetic'; lx.globalCompositeOperation = 'source-over';
  // POV mode's HUD layer, added onto the picture (#hud3, 0.26.30): his HUD, crosshair, hit arcs and radar
  const hc = $('hud3'), hx = hc.getContext('2d');
  hx.setTransform(dpr, 0, 0, dpr, 0, 0); hx.clearRect(0, 0, W, H); hx.globalAlpha = 1; hx.globalCompositeOperation = 'source-over';
  // and the spectator bars' layer, laid over a flashbang's whiteout (#spec3, 0.26.30)
  const sx = $('spec3').getContext('2d');
  sx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.clearRect(0, 0, W, H); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over';
  if (POV.on) povRadarRoom(H);
  const mono = textFont();
  const camW = [camera.position.x, -camera.position.z, camera.position.y];
  let visBudget = 3; // routine re-checks this frame; the rest wait a frame or two
  // Which players are behind walls, for "See through walls" (their bodies are drawn on top of the walls)
  // and for the names (hidden players get no name unless "See through walls" is on). The check traces lines
  // through the map, so each player is re-checked about 10 times a second (and at once after a camera switch
  // or a jump in time), not on every frame.
  if (opts.names || opts.xray) for (const L of lab) {
    if (POV.on ? povHidesLiving(L.e) : cam3.mode === 'eyes' && L.e === selected) continue;
    const v = L.p.clone().project(camera);
    if (v.z > 1 || v.z < -1) continue;
    let hidden = false;
    if (MAP) {
      const vis = R3.vis || (R3.vis = new Map());
      const ck = cam3.mode + '|' + selected;
      let c = vis.get(L.e);
      const forced = !c || c.ck !== ck || Math.abs(T - c.t) > 0.5;
      if (forced || (now - c.at > 100 && visBudget-- > 0)) {
        const s = L.s, headZ = s.z + (s.duck ? 12 : 24);
        // a free camera floating above the map starts outside the level, which counts as solid: ignore that first stretch
        const blocked = (to) => { const r = solidAlong(MAP.bsp, camW, to, 4, R3.broken, R3.poses); return r.hit.some((h, i) => !(i === 0 && h.f0 * r.len <= 8)); };
        c = { at: now, ck, t: T, hidden: blocked([s.x, s.y, headZ]) && blocked([s.x, s.y, s.z]) };
        vis.set(L.e, c);
      }
      hidden = c.hidden;
    }
    if (!opts.names || (hidden && !opts.xray)) continue;
    // Behind player: the followed player's name is in the name bar under the view already (Sujan, 14 Oct 2026)
    if (cam3.mode === 'chase' && L.e === selected) continue;
    const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
    const dist = camera.position.distanceTo(L.p);
    const nm = labelAt(L.e, T); // without the clan tag (0.18.0); the name bar below keeps the full name
    // names, health and gun at the Interface size (UI, 0.26.13), like the rest of the page's text
    lx.font = `500 ${(dist < 1500 ? 12 : 10) * UI}px ${mono}`; lx.textAlign = 'center';
    lx.lineWidth = 3 * UI; lx.strokeStyle = 'rgba(8,10,12,.85)';
    lx.strokeText(nm, sx, sy); lx.fillStyle = L.e === selected ? COL.sand : sideCol(L.s.state); lx.fillText(nm, sx, sy);
    // health at the moment itself (tNow3), with the radar and the 2D view's kill feed, not 0.1 s back with the bodies (0.27.4; Sujan,
    // 20 Nov 2026: FLEX0R showed 100 at his kill on R!Go-, Team Belgium vs France, Tuscan, R21 0:39, where his game shows 88)
    const w = weaponShort(L.s.weapon), hpv = hpAt(L.e, tNow3);
    const sub = [hpv != null ? hpv + ' hp' : '', w].filter(Boolean).join(' · ');
    if (sub) { // at any distance, scoped or not (the 2500-unit limit was dropped in 0.16.0, Sujan)
      lx.font = `400 ${10 * UI}px ${mono}`; lx.strokeText(sub, sx, sy + 12 * UI); lx.fillStyle = '#d8d3c8'; lx.fillText(sub, sx, sy + 12 * UI); }
  }
  drawHitNumbers(lx, W, H, camera, mono);
  drawKillRings(lx, W, H, camera);
  const pov = $('pov');
  const s = selected && playerState(selected, T);
  if (cam3.mode !== 'free' && s && s.state > 0) {
    pov.hidden = false; pov.classList.remove("dead");
    const hpv = hpAt(selected, tNow3); // the moment itself, as the labels above (0.27.4)
    pov.innerHTML = `<span class="${s.state === 1 ? 'kt' : 'kct'}">${esc(nameAt(selected, T))}</span>${hpv != null ? ` <b>(${hpv})</b>` : ''}<span class="kw">${esc(weaponShort(s.weapon))}</span>`;
    if (scoped) drawScope(lx, W, H);
    const xh = POV.on ? povXh(W, H) : XHAIR[$('xh3').value] || XHAIR.large;
    if (cam3.mode === 'eyes' && (!POV.on || POV.who != null)) drawHitMarker(lx, W / 2, H / 2, xh);
    if (POV.on) { if (!scoped) { readCrosshairCfg(); drawPovCrosshair(XCFG.additive ? hx : lx, W, H); } if (POV.who === POV.v.rec && POV.mode === 0) { drawPovHud(hx, W, H); drawPovRadar(sx, hx, W, H); } }
    else if (cam3.mode === 'eyes' && !scoped) { lx.strokeStyle = 'rgba(90,255,90,.85)'; lx.lineWidth = xh.w; const cx = W / 2, cy = H / 2, g = xh.gap, e = xh.end; lx.beginPath(); lx.moveTo(cx - e, cy); lx.lineTo(cx - g, cy); lx.moveTo(cx + g, cy); lx.lineTo(cx + e, cy); lx.moveTo(cx, cy - e); lx.lineTo(cx, cy - g); lx.moveTo(cx, cy + g); lx.lineTo(cx, cy + e); lx.stroke(); }
  } else if (cam3.mode !== 'free' && selected) {
    const death = D.kills.filter((k) => k.victim === selected && k.t <= T + 0.05).pop();
    if (death) {
      // red wash over the view that fades to a steady tint, like taking the final hit
      const age = Math.max(0, T - death.t);
      // POV mode: the view is the spectator camera he watched through, so the wash only flashes at the death
      const a = POV.on ? Math.max(0, 0.6 - age * 0.6) : Math.max(0.3, 0.8 - age * 0.35);
      const g = lx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.15, W / 2, H / 2, Math.max(W, H) * 0.7);
      g.addColorStop(0, `rgba(120,0,0,${a * 0.35})`); g.addColorStop(1, `rgba(150,0,0,${a})`);
      if (!VAN.on) { lx.fillStyle = g; lx.fillRect(0, 0, W, H); } // Vanilla (0.26.16): no red wash
      const rr = M.rounds.find((r) => r.n === death.round);
      const kside = rr && rr.tTeam != null && death.kp ? (M.teamOf[death.kp] === rr.tTeam ? 'kt' : 'kct') : '';
      const kn = death.kp && death.killer !== death.victim
        ? `killed by <span class="${kside}">${esc(M.pl[death.kp].name)}</span> · ${esc(death.weapon)}${death.hs ? ' · <span class="khs">HS</span>' : ''}${death.wb ? (death.wb.loose ? ' · <span class="kwb loose">partial wallbang</span>' : ' · <span class="kwb">wallbang</span>') : ''}`
        : (death.weapon === 'world' ? 'died' : 'killed themselves');
      pov.hidden = false; pov.classList.add('dead');
      // Vanilla (0.26.16): the name bar stays (Sujan, 3 Nov 2026), without the death cam's banner
      if (VAN.on) pov.innerHTML = `<b>${esc(nameAt(selected, T))}</b>${POV.on ? '' : ` <span class="kw">· ${playing && age < 2.5 ? 'switching to a teammate' : 'press ↑ for the next player'}</span>`}`;
      else pov.innerHTML = `<b>${esc(nameAt(selected, T))}</b> ${kn}${POV.on ? '' : ` <span class="kw">· ${playing && age < 2.5 ? 'switching to a teammate' : 'press ↑ for the next player'}</span>`}`;
    } else { pov.hidden = false; pov.classList.add('dead'); pov.innerHTML = `<span class="kw">${esc(nameAt(selected, T))} is dead.${POV.on ? '' : ' Press ↑ for the next player.'}</span>`; }
    // like CS spectating: after a moment, follow a living teammate (or anyone alive)
    if (!POV.on && death && T - death.t > 2.5 && playing) {
      const alive = alivePlayers();
      const mates = alive.filter((e) => teamOfSlot(e, T) === teamOfSlot(selected, T));
      const pick = (mates.length ? mates : alive)[0];
      if (pick) { selected = pick; renderPane(); }
    }
  } else pov.hidden = true;
  // the game's spectator bars (hud.js, 0.28.0): while he watches someone else in a POV demo, and while following a player
  // in an HLTV demo; they name the player, so the name box goes, except the banner of a followed player who died, which
  // says who killed him (not with Vanilla, where it holds only the name)
  const barsUp = drawGameBars(sx, W, H);
  if (barsUp) { if (POV.on || VAN.on || !pov.classList.contains('dead')) pov.hidden = true; }
  // ...and while he's playing the game shows no name box, his HUD sits there
  else if (POV.on && POV.mode === 0 && POV.who === POV.v.rec) pov.hidden = true;
  if (POV.on) drawPovBar(sx, hx, W, H);
  // the kill feed in the game's look, in every camera (hud.js, 0.28.0), when the 3D view draws the kill (T; Sujan, 22 Dec
  // 2026: on the moment itself until 0.28.11, as the viewer's own feed in 2D still is)
  drawGameFeed(sx, hx, T, POV.on && POV.mode === 0);
  // the players' chat and radio lines, at the bottom left (hud.js, 0.28.1)
  drawGameChat(sx, tNow3);
  povFlash();
}
// Hit marker on the crosshair when the player you're watching gets a kill:
// white for a kill, orange for a headshot, magenta for a wallbang, with a short label underneath
// (the label says which, so colour isn't the only cue). Thin ticks that start past the crosshair's arms
// (they end 12 px out), so the crosshair stays readable, shown for MARK_MS (option A, Sujan 5 Oct 2026;
// before 0.17.0 they were thick, sat on the crosshair and lasted 0.75 s). It starts when the 3D view draws the kill
// (flashes3), and below 1x speed it lasts MARK_MS of demo time, 1.8 s at 0.25x (Sujan, 22 Dec 2026: at 0.25x it started
// 0.4 s before the victim fell and was gone as he fell); paused there, it stays until play goes on.
const MARK_MS = 450;
// Crosshair sizes (0.18.0): gap from the middle to each arm, where the arm ends, line width, in CSS pixels.
// small is the crosshair before 0.18.0. The kill marker keeps its size and moves out with the arms, so it
// always starts just past them (option A of 5 Oct 2026).
// Since 26 Oct 2026 (Sujan: the large one was too big): large is the old medium, medium the old small, and small is new
const XHAIR = { small: { gap: 3, end: 8, w: 1.25 }, medium: { gap: 4, end: 12, w: 1.5 }, large: { gap: 5, end: 17, w: 2 } };
// Wallbang damage on the player hit (option C, chosen by Sujan 26 Oct 2026): each hit's damage floats up from beside his head and fades in 0.9 s; newer numbers push older ones up; a
// headshot reads "−49 HS". In Player's eyes, a number that would touch the crosshair's arms moves up past them.
// The killing bullet's number is the health he had left (the demo doesn't carry that bullet's own damage), so it ends
// with a kill mark, "−8 HS ✕" (option A, Sujan 27 Oct 2026: whimp's "−8 HS" on Go, tyloo vs mTw, Nuke, e-Stars
// Seoul 2009, R23 1:09, read like an 8-damage headshot).
// On the kill feed's clock (Sujan, 1 Nov 2026): each number, the ✕ and the glow come in the same frame as the kill feed.
// Both follow the 3D view's own time (T, 0.1 s behind the moment itself), so a hit's number starts when the 3D view
// draws the hit and the killing bullet's when it draws the kill (Sujan, 22 Dec 2026); from 1 Nov 2026 to 0.28.11 they
// came at the moment itself (tNow3), with the hit sounds, and the ✕ showed beside the victim 0.1 s before he fell.
// Damage numbers (0.26.16; Sujan, 3 Nov 2026, docs/kill-details-damage-vanilla-mock.jpg), in View settings: Wallbangs, the
// default and the numbers as before (hits through cover in a burst, and every wallbang kill's killing bullet); Direct hits
// (hits in the open, and the killing bullet of a kill that isn't a wallbang); Both (every hit pinned on a shooter, and every
// kill's killing bullet); Off. Direct hits in white, hits through a wall orange; the killing bullet ends in a red skull,
// one for strict and loose alike (in place of the ✕ of 27 Oct 2026). Vanilla sets it to Off.
const SKULL_RED = '#ff3b30', HIT_WALL = '#ffb347', HIT_OPEN = '#f4f1ea';
let SKULL_P = null;
function numberGroups(tn) {
  const mode = $('dn3').value;
  if (mode === 'off') return [];
  if (mode !== 'direct' && mode !== 'both') return M.bursts || [];
  const G = new Map(), add = (h, k) => { let g = G.get(h.v); if (!g) G.set(h.v, g = { v: h.v, hits: [], start: h.t, end: h.t, kill: null }); g.hits.push(h); g.end = h.t; if (k) g.kill = k; };
  for (const h of M.hits || []) if (h.t <= tn + 1e-4 && tn - h.t <= 0.9 && (mode === 'both' || !h.wall)) add(h);
  if (M.hpBefore) for (const k of D.kills) {
    if (k.t > tn || tn - k.t > 0.9 || !k.kp || k.killer === k.victim || (mode === 'direct' && k.wb) || !M.liveR.some((r) => r.n === k.round)) continue;
    add({ t: k.t, v: k.victim, s: k.killer, dmg: M.hpBefore(k.victim, k.tMsg != null ? k.tMsg : k.t), head: !!k.hs, wall: !!k.wb, kill: true }, k);
  }
  return [...G.values()];
}
function drawHitNumbers(lx, W, H, camera, mono) {
  if ((!M.bursts || !M.bursts.length) && (!M.hits || !M.hits.length)) return;
  const tn = T; // the 3D view's own time, as the kill feed's (above)
  // the killing bullet with the same test as the kill feed (k.t <= T), so neither comes a frame before the other
  const due = (h) => h.t <= tn + (h.kill ? 0 : 1e-4);
  // through a player's eyes or from behind him, only his own hits are shown (Sujan, 26 Oct 2026: in whimp's view at
  // R23 1:10, tyloo vs mTw, Nuke, the hits of four other players showed too); in Free view everyone's
  const mine = (h) => !(selected != null && (cam3.mode === 'eyes' || cam3.mode === 'chase')) || h.s === selected;
  // the glow (Glow on hits, Sujan 26 Oct 2026): a short pink glow around him at each hit through a wall, fading in
  // 0.3 s; also on the killing bullet (Sujan, 26 Oct 2026)
  if ($('glow3').checked) for (const b of M.bursts) {
    const tEnd = b.kill ? b.kill.t : b.end;
    if (tn < b.start - 0.05 || tn > tEnd + 0.3 || (cam3.mode === 'eyes' && b.v === selected)) continue;
    const h = b.hits.filter((x) => due(x) && mine(x)).pop(); if (!h || tn - h.t > 0.3) continue;
    let st = playerState(b.v, T);
    if ((!st || st.state <= 0) && h.kill && b.kill.vpos) st = { x: b.kill.vpos[0], y: b.kill.vpos[1], z: b.kill.vpos[2], duck: b.kill.vduck, state: 1 };
    if (!st || st.state <= 0) continue;
    const top = g3(st.x, st.y, st.z + (st.duck ? 22 : 36)).project(camera), bot = g3(st.x, st.y, st.z - (st.duck ? 18 : 36)).project(camera);
    if (top.z > 1 || top.z < -1) continue;
    const tx = (top.x + 1) / 2 * W, ty = (1 - top.y) / 2 * H, by = (1 - bot.y) / 2 * H, hgt = Math.max(12, by - ty), cy = (ty + by) / 2, a = 1 - (tn - h.t) / 0.3;
    const g = lx.createRadialGradient(tx, cy, 1, tx, cy, hgt * 0.75);
    g.addColorStop(0, `rgba(255,79,216,${0.55 * a})`); g.addColorStop(1, 'rgba(255,79,216,0)');
    lx.fillStyle = g; lx.beginPath(); lx.ellipse(tx, cy, hgt * 0.45, hgt * 0.75, 0, 0, Math.PI * 2); lx.fill();
  }
  const xh = XHAIR[$('xh3').value] || XHAIR.large, arm = xh.end + 6;
  const scr = (x, y, z) => { const v = g3(x, y, z).project(camera); return v.z > 1 || v.z < -1 ? null : [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  // the numbers at the Interface size (UI, 0.26.13); the crosshair they keep clear of doesn't scale
  const u = UI;
  lx.lineWidth = 3 * u; lx.strokeStyle = 'rgba(8,10,12,.9)';
  for (const b of numberGroups(tn)) {
    if (tn < b.start - 0.05 || tn > (b.kill ? b.kill.t + 1 : b.end + 1)) continue;
    if (cam3.mode === 'eyes' && b.v === selected) continue;
    const live = b.hits.filter((h) => due(h) && tn - h.t <= 0.9 && mine(h));
    if (!live.length) continue;
    const st = playerState(b.v, T);
    // a kill with no death spot (the victim never in a snapshot before he died, as on a skip) has no number (0.26.17)
    const base = st && st.state > 0 ? scr(st.x, st.y, st.z + (st.duck ? 26 : 44) + 10) : (b.kill && b.kill.vpos ? scr(b.kill.vpos[0], b.kill.vpos[1], b.kill.vpos[2] + 20) : null);
    if (!base) continue;
    live.forEach((h, k) => {
      const age = tn - h.t, a = age < 0.15 ? 1 : Math.max(0, 1 - (age - 0.15) / 0.75);
      let px = base[0] + 18 * u, py = base[1] - (6 + age * 40 + (live.length - 1 - k) * 13) * u;
      if (cam3.mode === 'eyes' && Math.abs(px + 20 * u - W / 2) < arm + 24 * u && Math.abs(py - H / 2) < arm + 8 * u) py = H / 2 - arm - 10 * u;
      lx.globalAlpha = a; lx.textAlign = 'left';
      lx.font = `600 ${(h.head ? 13 : 11) * u}px ${mono}`; const txt = `−${h.dmg}`;
      lx.strokeText(txt, px, py); lx.fillStyle = h.wall === false ? HIT_OPEN : HIT_WALL; lx.fillText(txt, px, py);
      let w = lx.measureText(txt + ' ').width;
      if (h.head) { lx.font = `700 ${10 * u}px ${mono}`; lx.strokeText('HS', px + w, py); lx.fillText('HS', px + w, py); w += lx.measureText('HS ').width; }
      if (h.kill) {
        const sz = (h.head ? 15 : 13) * u, P = SKULL_P || (SKULL_P = new Path2D(SKULL_D));
        lx.save(); lx.translate(px + w, py - sz * 0.86); lx.scale(sz / 24, sz / 24);
        lx.lineWidth = 3.2; lx.strokeStyle = 'rgba(8,10,12,.9)'; lx.stroke(P); lx.fillStyle = SKULL_RED; lx.fill(P); lx.restore();
      }
      lx.globalAlpha = 1;
    });
  }
  lx.textAlign = 'center';
}
function drawHitMarker(lx, cx, cy, xh = XHAIR.small) {
  if (VAN.on) return; // Vanilla (0.26.16): no kill markers
  const f = flashes3.filter((x) => x.k.killer === selected).pop();
  if (!f) return;
  // below 1x, MARK_MS of demo time (T is the 3D view's here); at 1x and faster, of the clock, as before
  const a = speed < 1 ? (T - f.k.t) / (MARK_MS / 1000) : (performance.now() - f.at) / MARK_MS; if (a < 0 || a >= 1) return;
  const k = f.k;
  // a loose wallbang in light purple, a strict one in pink (Sujan, 28 Oct 2026)
  const col = k.wb ? (k.wb.loose ? '#c9a3e8' : '#ff4fd8') : k.hs ? '#ff9a3c' : '#ffffff';
  const g0 = Math.round(xh.end * 11 / 12), g1 = g0 + 5; // 11 to 16 with the small crosshair, as before
  lx.save();
  lx.globalAlpha = a < 0.6 ? 1 : 1 - (a - 0.6) / 0.4;
  lx.lineCap = 'round';
  for (const [w, c] of [[3, 'rgba(0,0,0,.45)'], [1.5, col]]) {
    lx.strokeStyle = c; lx.lineWidth = w; lx.beginPath();
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { lx.moveTo(cx + dx * g0, cy + dy * g0); lx.lineTo(cx + dx * g1, cy + dy * g1); }
    lx.stroke();
  }
  const label = k.wb ? `${k.wb.loose ? 'PARTIAL WALLBANG' : 'WALLBANG'}${k.hs ? ' · HS' : ''}` : k.hs ? 'HEADSHOT' : 'KILL';
  // the label at the Interface size (UI, 0.26.13); the ticks above stay with the crosshair, which doesn't scale
  lx.font = `500 ${10 * UI}px ${textFont()}`; lx.textAlign = 'center';
  lx.lineWidth = 2.5 * UI; lx.strokeStyle = 'rgba(0,0,0,.6)'; lx.strokeText(label, cx, cy + xh.end + 20 * UI); lx.fillStyle = col; lx.fillText(label, cx, cy + xh.end + 20 * UI);
  lx.restore();
}
// The sniper scope over Player's eyes. Three styles exist; the viewer uses SCOPE_STYLE and has no menu
// option for it (decided 1 Oct 2026: a choice of scopes would clutter the menu). See IDEAS.md and
// docs/scope-designs.png.
//   'game':  like CS 1.6: thin lines, mil-dots along both lines, a red dot in the middle (used since 0.10.1)
//   'clean': lines and the red dot, no mil-dots, so dark player models aren't covered by dots
//   'lines': lines only, no dots (0.10.0)
const SCOPE_STYLE = 'game';
function drawScope(lx, W, H) {
  const cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.46, style = SCOPE_STYLE;
  lx.save();
  lx.fillStyle = '#000';
  lx.beginPath(); lx.rect(0, 0, W, H); lx.arc(cx, cy, r, 0, Math.PI * 2, true); lx.fill('evenodd');
  lx.strokeStyle = '#000'; lx.lineWidth = style === 'game' ? 1 : 1.5;
  lx.beginPath(); lx.moveTo(cx - r, cy); lx.lineTo(cx + r, cy); lx.moveTo(cx, cy - r); lx.lineTo(cx, cy + r); lx.stroke();
  lx.lineWidth = 2; lx.beginPath(); lx.arc(cx, cy, r, 0, Math.PI * 2); lx.stroke();
  if (style === 'game') {
    // mil-dots: six along each half of both lines, evenly spaced from the middle
    lx.fillStyle = '#000';
    const step = r * 0.075, dot = Math.max(2, r * 0.0065);
    for (let i = 1; i <= 6; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { lx.beginPath(); lx.arc(cx + dx * i * step, cy + dy * i * step, dot, 0, Math.PI * 2); lx.fill(); }
  }
  if (style !== 'lines') { lx.fillStyle = '#ff2a1f'; lx.beginPath(); lx.arc(cx, cy, Math.max(2, r * 0.0065), 0, Math.PI * 2); lx.fill(); }
  lx.restore();
}
// A ring that bursts out from the victim in 3D, for every kill, when the 3D view draws the kill (flashes3, 22 Dec 2026).
// Not in Player's eyes: there the victim is usually at the crosshair, so the ring covered it (0.17.0); the crosshair
// marker says it instead.
function drawKillRings(lx, W, H, camera) {
  // POV mode: no ring while the view is in someone's eyes; on his death and spectator cameras it shows. Vanilla: never
  if (VAN.on || (POV.on ? POV.who != null : cam3.mode === 'eyes')) return;
  for (const f of flashes3) {
    const k = f.k; if (!k.vpos) continue;
    const a = (performance.now() - f.at) / FLASH_MS; if (a >= 1) continue;
    const v = g3(k.vpos[0], k.vpos[1], k.vpos[2] + 6).project(camera);
    if (v.z > 1 || v.z < -1) continue;
    const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
    lx.globalAlpha = 1 - a; lx.lineWidth = 3;
    lx.strokeStyle = k.wb ? (k.wb.loose ? '#c9a3e8' : '#ff4fd8') : k.hs ? '#ff9a3c' : '#ffffff';
    lx.beginPath(); lx.arc(sx, sy, (6 + a * 28) * UI, 0, 7); lx.stroke(); // at the Interface size (0.26.13)
    lx.globalAlpha = 1;
  }
}

function placeCam(p, yaw, pitch) {
  const c = R3.camera; c.position.copy(g3(p[0], p[1], p[2]));
  const f = fwd(yaw, pitch);
  c.up.set(0, 1, 0);
  c.lookAt(g3(p[0] + f[0], p[1] + f[1], p[2] + f[2]));
  cam3.lastYaw = yaw; cam3.lastPitch = pitch;
}

// ---------------- wallbangs: is any of the victim in view? (0.22.0) ----------------
// The finder's 15 points on the victim (computeWallbangs) miss a head or shoulder showing over cover: SK vs eSTRO,
// Nuke, WCG 2008, R15 hee on walle; roccat vs fnatic, Inferno, Extreme Masters II, R13 Torgersen on Niko; MYM vs
// mTw, Dust2, EM3 2009, R28 LoordB on MJE (Sujan, 23 Oct 2026). So every wallbang the points leave is also drawn
// from the killer's eye at the killing shot: the map as it was then (broken breakables gone, doors where they were),
// the victim's body alone in flat magenta, posed for that moment. If SEEN_PX or more of his pixels show past the
// walls, part of him was in view: a loose wallbang (0.22.0 dropped these; 0.23.0 keeps them, tagged). The picture is always the same size around the victim
// (640 x 400, 220 units high at his distance), so the count doesn't depend on the screen: 100 pixels is a patch
// about 5 by 6 units, a piece of a head. As for the points, what bullets break doesn't hide him. Fences, grates and
// invisible walls (a brush drawn see-through, render mode 4) stay cover for the points (Sujan, 23 Oct 2026), so a
// kill through one is a wallbang, but the picture draws them as the game does, holes open: a victim seen through
// one reads LOOSE (Sujan, 2 Nov 2026; 0.22.0 to 0.26.5 filled the holes in, so Delpan on markeloff through two
// chain-link fences, Na`Vi vs SK, Inferno, ESWC 2011, R31, read strict with 446 pixels showing).
// Measured 23 Oct 2026 on 145 wallbangs: Sujan's three showed 210, 371 and 907 pixels; 8 showed 100 or more.
// Since 0.23.0 the count splits wallbangs instead of cutting them (Sujan's three levels, 24 Oct 2026): under SEEN_PX
// a strict wallbang, SEEN_PX or more a loose one (k.wb.loose holds the count), still listed and tagged LOOSE. The
// line from the count on 50 demos (25 Oct 2026): 364 of 398 at 0, 13 at 1 to 49, 5 at 50 to 99, 16 at 100 or more;
// Sujan's answers had 49 hidden and 53, 67, 69, 98 seen, so 50 fits 5 of his 7 close calls (not NEO on ArcadioN at
// 74, which he finds hidden, nor gob b on Xizt at 223).
// Since 0.26.0 it also runs on the kills the points see with the crosshair through cover (k.seenAim, computeWallbangs),
// the sliver kills (Sujan, 30 Oct 2026): the points can see a sliver that isn't there, up to 6 units off the body
// (markeloff on Delpan, SK vs Na`Vi, Train, DreamHack Winter 2011, R40 1:25, an AWP headshot through cover that his POV
// video shows). Under SEEN_PX such a kill is listed (k.wb.sliver): strict at 0 pixels, LOOSE from 1 (k.wb.loose holds
// the count), Sujan's split of 30 Oct 2026 over option A's LOOSE for all; it fits 11 of his 13 answers on these kills
// (REAL on alleN, Sweden vs Norway, Dust2, ASUS ENC 2010, R25 0:46, and Tentpole on zet, SK vs eSTRO, Dust2, WCG 2008,
// R1 1:35, are loose by eye at 0). Two guards: the kill's positions within 32 units of the snapshots the picture is
// drawn from (Tuscan's 256-object limit loses players for a stretch; 5 of 25 kills were 194 to 1,029 units apart), and
// the damage rule hidden kills have (tooMuchDamage). Kills already loose from damage keep that. What isn't solid (a
// railing) isn't drawn.
const SEEN_PX = 50, SEEN_W = 640, SEEN_H = 400, SLIVER_GAP = 32;
let seenGen = 0;
async function checkSeen() {
  const gen = ++seenGen;
  // the weaker of two labels (settleTwins, wallbangs.js) once there are no pictures to take
  const settled = () => { if (settleTwins()) { computeHits(); M.wbs = listedWbs(); renderPane(); drawTimeline(); } };
  if (!R3 || !MAP || !D || !M || !window.THREE || view3.map !== MAP.name) { if (D && M) settled(); return; }
  if (!R3.rigs) R3.rigs = {};
  // the kills and the copies judged at a second moment (M.twins)
  const cands = D.kills.concat(M.twins || []).filter((k) => seenCand(k) && k.seenPx == null);
  if (!cands.length) { settled(); return; }
  M.seenPending = cands.length; renderPane();
  let added = 0;
  // a sliver kill listed here gets its numbers and joins its burst: computeHits again
  const done = () => { if (gen === seenGen) { M.seenPending = 0; if (settleTwins() || added) computeHits(); M.wbs = listedWbs(); renderPane(); drawTimeline(); } };
  // the models these victims wear, loaded first (the folder's files are read on demand)
  const names = new Set();
  for (const k of cands) { const a = D.slots[k.victim]; if (a) names.add(playerModelName(a[M.idxAt(k.tPos != null ? k.tPos : k.t) * D.stride + 8])); }
  await Promise.all([...names].filter((n) => /\.mdl$/i.test(n)).map((n) => modelEntry(n).done));
  if (gen !== seenGen || view3.map !== MAP.name) return;
  const rt = new THREE.WebGLRenderTarget(SEEN_W, SEEN_H);
  const cam = new THREE.PerspectiveCamera(30, SEEN_W / SEEN_H, 1, 20000);
  const MAG = new THREE.MeshBasicMaterial({ color: 0xff00ff, fog: false, side: THREE.DoubleSide });
  const buf = new Uint8Array(SEEN_W * SEEN_H * 4);
  const notCover = new Set(MAP.bsp.solids.filter((s) => s.shootable).map((s) => s.model));
  for (const k of cands) {
    if (gen !== seenGen) break;
    const tP = k.tPos != null ? k.tPos : k.t, vs = playerState(k.victim, tP);
    const a = D.slots[k.victim];
    const pname = a ? playerModelName(a[M.idxAt(tP) * D.stride + 8]) : '';
    if (!vs || !/\.mdl$/i.test(pname)) { k.seenPx = -1; continue; }
    if (!k.wb) {
      const ks = playerState(k.killer, tP), gap = (p, st) => Math.hypot(p[0] - st.x, p[1] - st.y, p[2] - st.z);
      if (!ks || gap(k.vpos, vs) > SLIVER_GAP || gap(k.kpos, ks) > SLIVER_GAP) { k.seenPx = -1; continue; }
    }
    const r = rigFor('seen', pname); if (!r) { k.seenPx = -1; continue; }
    setBody(r, packAt(k.victim, tP));
    const yaw = posePlayer(r, k.victim, vs, tP);
    if (yaw === false) { r.g.visible = false; k.seenPx = -1; continue; }
    placeRig(r, vs.x, vs.y, vs.z, yaw, 0);
    // the map at the shot
    if (R3.brk) for (const m in R3.brk) { const vis = !notCover.has(+m) && !brokenAt(+m, tP - 0.05); for (const x of R3.brk[m]) x.visible = vis; }
    const poses = posesAt(tP - 0.05);
    if (R3.mov) for (const m in R3.mov) placeMover(R3.mov[m], poses.get(+m) || brushPose(MAP.movers.get(+m), null));
    const hidden = [];
    for (const c of R3.world.children) if (c.userData.passable && c.visible) { c.visible = false; hidden.push(c); }
    for (const c of R3.scene.children) if (c !== R3.world && c !== R3.dyn && c.visible && !c.isLight) { c.visible = false; hidden.push(c); }
    for (const c of R3.dyn.children) if (c !== r.g && c.visible) { c.visible = false; hidden.push(c); }
    const mats = r.parts.map((pt) => pt.mesh.material); for (const pt of r.parts) pt.mesh.material = MAG;
    const eye = killEye(k);
    const dist = Math.hypot(vs.x - eye[0], vs.y - eye[1], vs.z - eye[2]);
    cam.fov = Math.max(4, Math.min(60, 2 * Math.atan(110 / Math.max(dist, 1)) * 180 / Math.PI)); cam.updateProjectionMatrix();
    cam.position.copy(g3(eye[0], eye[1], eye[2])); cam.lookAt(g3(vs.x, vs.y, vs.z));
    const bg = R3.scene.background; R3.scene.background = new THREE.Color(0);
    R3.renderer.setRenderTarget(rt); R3.renderer.render(R3.scene, cam);
    R3.renderer.readRenderTargetPixels(rt, 0, 0, SEEN_W, SEEN_H, buf); R3.renderer.setRenderTarget(null);
    let n = 0; for (let i = 0; i < buf.length; i += 4) if (buf[i] > 245 && buf[i + 1] < 12 && buf[i + 2] > 245) n++;
    // put everything back as it was (update3 redraws breakables and doors for the moment playing on the next frame)
    R3.scene.background = bg;
    r.parts.forEach((pt, i) => { pt.mesh.material = mats[i]; });
    for (const c of hidden) c.visible = true;
    r.g.visible = false;
    k.seenPx = n;
    // under SEEN_PX and 0 pixels, still partial when the server's mark of the killing bullet is in view (markInView, 4a, 0.28.6)
    if (!k.wb) { if (n < SEEN_PX) { k.wb = Object.assign({}, k.seenAim, { sliver: true }, n ? { loose: n } : k.markSeen ? { loose: 'mark' } : {}); added++; } }
    else if (n >= SEEN_PX) k.wb.loose = n;
    await new Promise((res) => setTimeout(res, 0)); // let the page breathe between pictures
  }
  rt.dispose(); MAG.dispose();
  done();
}

// ---------------- POV mode (0.25.0, behind the POV mode setting; built on wip/pov-mode from 3 Oct 2026) ----------------
// A demo recorded by a player plays through his own eyes, the way the game plays it back: the camera his game
// drew, read from the view block written before every frame (about 100 a second, D.view, see VIEW_STRIDE in the
// reader). It holds his exact aim with the recoil kick in it, and after he dies, the spectator camera he
// watched through. No free camera and no other players' eyes: the file only has players near him (Sujan, 3 Oct 2026).
// on: the setting is on and this is a POV demo with its view block (see povApply in the page); t: the moment itself,
// for his own view, gun, crosshair and HUD; lag: how far the other players are drawn behind it (see update3)
const POV = { on: false, i: 0, t: 0, lag: LAG3 };
// The recorder's own shots, in order: time, weapon id, silenced (1 or 0). A shot is his gun's round count going
// down by 1 to 3 with the same gun in hand (CurWeapon). Whether an M4A1 or USP had its silencer on comes from
// the last animation his game played on it (demo frame type 7): the silenced and unsilenced versions are
// separate sequences in v_m4a1.mdl and v_usp.mdl. Each animation belongs to the gun model in his hands 0.05 s
// after it (his own state's viewmodel; the animation comes a moment before the model at a switch). Checked on
// Match 1 CT (de_barcelona, 27 Mar 2025), 3 Oct 2026: 25 of 989 animations land on a model without that
// sequence (97.5% fit, against 154 wrong when credited 0.1 s earlier). A gun with neither yet: unsilenced, as the
// game hands them out.
const SIL_SEQ = { v_m4a1: { id: 22, on: [0, 1, 2, 3, 4, 5, 6], off: [7, 8, 9, 10, 11, 12, 13] }, v_usp: { id: 16, on: [0, 1, 2, 3, 4, 5, 6, 7], off: [8, 9, 10, 11, 12, 13, 14, 15] } };
function povShots() {
  const A = D.ownAmmo || [], W = D.wanims || [], VM = D.vmodels || [], out = [], rounds = [];
  const vmName = (t) => { let lo = 0, hi = VM.length / 2 - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (VM[m * 2] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r < 0 ? '' : (D.models[VM[r * 2 + 1]] || '').replace(/^models\//, '').replace(/\.mdl$/, ''); };
  const sil = {}; let w = 0;
  for (let i = 0; i < A.length; i += 3) {
    const t = A[i], id = A[i + 1], clip = A[i + 2];
    for (; w < W.length && W[w] <= t; w += 2) {
      const sq = SIL_SEQ[vmName(W[w] + 0.05)];
      if (sq) { if (sq.on.includes(W[w + 1])) sil[sq.id] = 1; else if (sq.off.includes(W[w + 1])) sil[sq.id] = 0; }
    }
    if (i && A[i - 2] === id && clip < A[i - 1] && A[i - 1] - clip <= 3) { out.push(t, id, sil[id] || 0); rounds.push(A[i - 1] - clip); }
  }
  // his Glock's bursts (players3d.js, GLOCK_BURST): one update can take 1 to 3 rounds, so bursts count rounds, not shots
  const gi = []; for (let k = 0; k < rounds.length; k++) if (out[k * 3 + 1] === 17) gi.push(k);
  const gb = glockBursts(gi.map((k) => out[k * 3]), gi.map((k) => rounds[k])), burst = new Float32Array(rounds.length).fill(NaN);
  gi.forEach((k, g) => { burst[k] = gb[g]; });
  return { shots: new Float32Array(out), burst };
}
function povInit() {
  POV.shotsBy = null; POV.hidden = null; { const n = $('povNote'); if (n) n.hidden = true; } $('feed').style.top = '';
  $('flash3').hidden = true; $('fbdot').hidden = true; POV.radarRoom = null; POV.attrIdx = null; POV.radIdx = null; $('radar').style.removeProperty('--pov-radar');
  POV.on = !!(D && D.povOn && D.view);
  POV.i = 0; POV.t = T;
  { const ps = POV.on ? povShots() : null; D.ownShots = ps && ps.shots; D.ownBurst = ps && ps.burst; }
  // the camera buttons that pick another view or player go (and with them the camera bar, setView); View settings, in the
  // strip at the bottom left, has his own crosshair's size in place of the viewer's (From config.cfg, Small, Medium, Large; Sujan, 11 Nov 2026), without Glow on hits (no wallbang damage in
  // POV mode, so nothing to glow; Sujan, 29 Oct 2026) and Damage numbers (Sujan, 3 Nov 2026), and with the flashbang rows
  $('cam3').querySelector('.camseg').hidden = POV.on;
  $('bPrevP').hidden = POV.on; $('bNextP').hidden = POV.on;
  $('xh3').closest('.vrow').hidden = POV.on; $('glow3').closest('.vrow').hidden = POV.on;
  $('dn3').closest('.vrow').hidden = POV.on;
  $('radar3').closest('.vrow').hidden = POV.on; // his own radar is drawn in POV mode (UI review, item 5: HLTV demos only)
  $('xhp3').closest('.vrow').hidden = !POV.on;
  for (const id of ['fbDot3', 'fbWhite3']) $(id).closest('.vrow').hidden = !POV.on;
  { const h = $('fbDot3').closest('.vrow').previousElementSibling; if (h && h.classList.contains('vhead')) h.hidden = !POV.on; }
  if (POV.on) { cam3.mode = 'eyes'; cam3.chase = null; cam3.cYaw = null; povFollow(T); }
}
// The view at time t, between the two frames around it. Angles turn the short way round. Across a jump (a
// respawn, a teleport, the gap between two joined files) there's nothing to blend, so the earlier frame is kept.
function povView(t) {
  const V = D.view, n = D.viewStride, N = V.length / n;
  let i = Math.min(POV.i, N - 1);
  if (V[i * n] > t) { let lo = 0, hi = i; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (V[m * n] <= t) lo = m; else hi = m - 1; } i = lo; }
  else while (i < N - 1 && V[(i + 1) * n] <= t) i++;
  POV.i = i;
  const a = i * n, b = Math.min(i + 1, N - 1) * n;
  const span = V[b] - V[a];
  let f = span > 0 && span < 0.25 ? Math.max(0, Math.min(1, (t - V[a]) / span)) : 0;
  if (Math.hypot(V[b + 1] - V[a + 1], V[b + 2] - V[a + 2], V[b + 3] - V[a + 3]) > 64) f = 0;
  const L = (k) => V[a + k] + (V[b + k] - V[a + k]) * f;
  const LA = (k) => { let d = V[b + k] - V[a + k]; d = ((d % 360) + 540) % 360 - 180; return V[a + k] + d * f; };
  return { pos: [L(1), L(2), L(3)], pitch: LA(4), yaw: LA(5), punch: [V[a + 7], V[a + 8]], rec: V[a + 17] + 1, t: V[a] };
}
// Whose eyes the view is, from his spectator mode (D.obs, his own state): playing, the recorder; first person
// (mode 4), the player he spectated. In chase (2, the death camera behind his own body for a few seconds after
// each death, as in the game) and free (3) modes the camera is outside anyone, so nobody's eyes: no gun in hand,
// no crosshair, and every body is drawn, his own included. Kept in `selected` (the player watched) so the name at
// the bottom and the right panel follow; POV.who is the one whose eyes the camera is in, or null.
function povObs(t) {
  const O = D.obs; if (!O || !O.length) return [0, 0];
  let lo = 0, hi = O.length / 3 - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (O[m * 3] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r < 0 ? [0, 0] : [O[r * 3 + 1], O[r * 3 + 2]];
}
function povFollow(t) {
  const v = povView(t);
  const [mode, target] = povObs(t);
  const alive = (e) => { const s = e && playerState(e, t); return !!(s && s.state > 0); };
  let who = null, watched = v.rec;
  if (mode === 0) { if (alive(v.rec)) who = v.rec; }
  else if (target && D.slots[target]) { watched = target; if (mode === 4 && alive(target)) who = target; }
  POV.who = who; POV.v = v; POV.mode = mode;
  if (selected !== watched) { selected = watched; if (typeof renderPane === 'function') renderPane(); }
  return v;
}
// Hidden from the 3D view: the body whose eyes the camera is in (POV mode), else the followed player in
// Player's eyes and Behind player as before
function hidesBody(e) { return POV.on ? e === POV.who : e === selected && cam3.mode !== 'free'; }
// POV mode, a living player left out of the 3D view: the one whose eyes the camera is in, and the recorder while
// he's spectating though not dead (before his first spawn after joining; the GP css_cache demo of 3 Oct 2026
// starts this way, and he was drawn standing there)
function povHidesLiving(e) { return e === POV.who || (e === POV.v.rec && POV.mode !== 0); }

// The recorder's crosshair, as the game draws it (CS 1.6 client, CHudAmmo::DrawCrosshair, from the rebuilt
// client code at github.com/Velaron/cs16-client, cl_dll/ammo.cpp, read 3 Oct 2026). Each gun has a resting gap
// and a step (POV_XHAIR, by weapon id). In every frame of his game where he fired, the gap grows by the step, to at
// most 15; in every other frame it shrinks by 1.3% plus 0.1, never below the resting gap. Arms are
// (gap - rest) / 2 + 5 long. Both scale with the screen: width / 800 at cl_crosshair_size 2 or "medium" (640 for
// large or 3, 1024 for small or 1). No crosshair with the AWP, Scout, SG550 or G3SG1, or while spectating from
// outside a player. Running and jumping only change it with cl_dynamiccrosshair 1 (Sujan's is 0; not copied).
const POV_XHAIR = [[8, 3], [4, 3], [5, 3], [8, 3], [9, 4], [6, 3], [9, 3], [3, 3], [8, 3], [4, 3], [8, 3], [6, 3], [5, 3], [4, 3], [4, 3], [8, 3], [8, 3], [8, 3], [6, 3], [6, 3], [8, 6], [4, 3], [7, 3], [6, 4], [8, 3], [8, 3], [5, 3], [4, 4], [7, 3], [7, 3]];
const NO_XHAIR = { 3: 1, 13: 1, 18: 1, 24: 1 };
// weapon ids by the p_ model name the snapshots give (CS 1.6 weapon numbering, as CurWeapon uses)
const P_WEAPON_ID = { p228: 1, scout: 3, hegrenade: 4, xm1014: 5, c4: 6, mac10: 7, aug: 8, smokegrenade: 9, elite: 10, fiveseven: 11, ump45: 12, sg550: 13, galil: 14, famas: 15, usp: 16, glock18: 17, awp: 18, mp5: 19, m249: 20, m3: 21, m4a1: 22, tmp: 23, g3sg1: 24, flashbang: 25, deagle: 26, sg552: 27, ak47: 28, knife: 29, p90: 30 };
const XCFG_GAME = { r: 50, g: 250, b: 50, base: 800, additive: true }; // the game's defaults, without a config.cfg
const XCFG = { ...XCFG_GAME, from: null, scale: 0.7 }; // scale: 70%, Sujan's pick from docs/pov-crosshair-size-mock.png (4 Oct 2026: 100%, the game's own size, looked large)
// read again whenever the folder gives another config.cfg (Chrome and Edge rescan the folder on coming back, after
// a game that saved new settings) or none, back to the defaults (0.26.8; it was read once a visit)
async function readCrosshairCfg() {
  if (XCFG.from === (files.cfg || null)) return;
  XCFG.from = files.cfg || null; Object.assign(XCFG, XCFG_GAME);
  if (!files.cfg) return;
  try {
    const txt = await files.cfg.text(), get = (k) => { const m = new RegExp('^\\s*' + k + '\\s+"?([^"\\n]*)"?', 'mi').exec(txt); return m ? m[1].trim() : null; };
    const col = get('cl_crosshair_color'); if (col) { const c = col.split(/\s+/).map(Number); if (c.length === 3 && c.every(Number.isFinite)) [XCFG.r, XCFG.g, XCFG.b] = c.map((x) => Math.max(0, Math.min(255, x))); }
    const sz = (get('cl_crosshair_size') || '').toLowerCase();
    XCFG.base = sz === 'small' || sz === '1' ? 1024 : sz === 'large' || sz === '3' ? 640 : 800;
    const tr = get('cl_crosshair_translucent'); if (tr != null) XCFG.additive = tr !== '0';
  } catch (e) { }
}
// the gun in his hands at t (weapon id), from CurWeapon
function povGun(t) {
  const A = D.ownAmmo; if (!A || !A.length) return 0;
  let lo = 0, hi = A.length / 3 - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (A[m * 3] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r < 0 ? 0 : A[r * 3 + 1];
}
// Shot times of one player, for the crosshair of a teammate he spectates in first person: from the fire
// messages the server sent him about that player (D.shots), kept per player once worked out
function shotTimesOf(e) {
  const C = POV.shotsBy || (POV.shotsBy = {});
  if (C[e]) return C[e];
  const sh = D.shots, out = [];
  for (let i = 0; i < sh.length; i += 4) if (sh[i + 1] === e && FIRE[eventName(sh[i + 2])]) out.push(sh[i], 0, 0);
  return C[e] = new Float32Array(out);
}
// the gap and arm length at t for a gun (weapon id) and its shots (stride 3, time first), played forward
// through the recorder's own frames from 1.5 s before (long enough to close fully from 15), with the shots
// landing in the frames they fall in
function povCrosshairAt(t, id, S) {
  if (!id || NO_XHAIR[id]) return null;
  const [rest, step] = POV_XHAIR[id - 1] || [4, 3];
  const V = D.view, n = D.viewStride;
  let i = POV.i; while (i > 0 && V[i * n] > t - 1.5) i--;
  let j = 0; { let lo = 0, hi = S.length / 3; while (lo < hi) { const m = (lo + hi) >> 1; if (S[m * 3] <= V[i * n]) lo = m + 1; else hi = m; } j = lo; }
  let d = rest, alpha = 255;
  for (; i * n < V.length && V[i * n] <= t; i++) {
    let fired = false; while (j * 3 < S.length && S[j * 3] <= V[i * n]) { fired = true; j++; }
    if (fired) { d = Math.min(d + step, 15); alpha = Math.max(alpha - 40, 120); } else { d -= d * 0.013 + 0.1; alpha = Math.min(255, alpha + 2); }
    d = Math.max(d, rest);
  }
  return { gap: d, len: (d - rest) * 0.5 + 5, alpha };
}
// his crosshair now: gap, arm length and alpha in the game's units, or null (no crosshair with this gun, or no eyes)
function povCrosshairNow() {
  if (POV.who === POV.v.rec) return povCrosshairAt(POV.t, povGun(POV.t), D.ownShots || []);
  // spectating a teammate in first person: his gun, opening with his shots (Sujan, 4 Oct 2026: it was static)
  if (POV.who != null) { const s = playerState(POV.who, T); return povCrosshairAt(POV.t, s && P_WEAPON_ID[weaponShort(s.weapon)], shotTimesOf(POV.who)); }
  return null;
}
// the kill marker's size in POV mode, in the form of XHAIR's sizes: its ticks start just past his crosshair's arms as
// they open and close (option A of 5 Oct 2026); with no crosshair (a sniper rifle) as with the large size
// The width his crosshair and the kill marker's ticks are sized from (the game sizes them from the screen's width):
// the 4:3 picture's, H * 4 / 3, on a view wider than 4:3, and the view's own on a narrower one, so they keep their size
// against the scene, which keeps the 4:3 picture's height (eyeFov; Sujan, 3 Nov 2026). Up to 0.26.14 they were sized
// from the view's width, about a third too big against the scene on a 16:9 view once the scene kept the 4:3 height.
const povXhW = (W, H) => Math.min(W, H * 4 / 3);
// his crosshair's size: View settings' Crosshair row in POV mode (0.26.30; Sujan, 11 Nov 2026): From config.cfg (the default:
// cl_crosshair_size there, as the game's demo player uses the watcher's own settings), or Small, Medium or Large; the colour
// and translucency always come from config.cfg
function povXhBase() { const v = $('xhp3').value; return v === 'small' ? 1024 : v === 'medium' ? 800 : v === 'large' ? 640 : XCFG.base; }
function povXh(W, H) {
  readCrosshairCfg();
  const c = povCrosshairNow(); if (!c) return XHAIR.large;
  const X = povXhW(W, H), k = X / povXhBase() * XCFG.scale, g = c.gap * k;
  return { gap: g, end: g + Math.max(1, c.len * k), w: Math.max(1, Math.round(X / 1280)) };
}
function drawPovCrosshair(lx, W, H) {
  readCrosshairCfg();
  const c = povCrosshairNow();
  if (!c) return;
  const X = povXhW(W, H), k = X / povXhBase() * XCFG.scale, g = c.gap * k, L = Math.max(1, c.len * k), cx = Math.round(W / 2), cy = Math.round(H / 2);
  lx.save();
  lx.globalCompositeOperation = XCFG.additive ? 'lighter' : 'source-over';
  lx.fillStyle = `rgba(${XCFG.r},${XCFG.g},${XCFG.b},${(c.alpha / 255).toFixed(3)})`;
  const w = Math.max(1, Math.round(X / 1280));
  lx.fillRect(cx - g - L, cy, L, w); lx.fillRect(cx + g, cy, L, w); lx.fillRect(cx, cy - g - L, w, L); lx.fillRect(cx, cy + g, w, L);
  lx.restore();
}

// The recorder's zoom at time t (field of view, 90 when not zoomed), from the SetFOV messages
function povFov(t) {
  const F = D.fovs; if (!F || !F.length) return 90;
  let lo = 0, hi = F.length / 2 - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (F[m * 2] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  const v = r >= 0 ? F[r * 2 + 1] : 90;
  return v > 0 && v < 90 ? v : 90;
}

// ---------------- POV mode: his HUD ----------------
// Approved design: docs/pov-hud-mock.png. Health and armor bottom left, round timer bottom middle, money and ammo
// bottom right, drawn with the game's own HUD sprites from the player's folder (cstrike/sprites/hud.txt and its
// 640hud*.spr sheets, each gun's ammo icon from sprites/weapon_*.txt), in the game's HUD colour (255 160 0, the
// HL SDK's RGB_YELLOWISH), additive like the game. Health 25 or less turns red, as in CS. The values are what
// the server told his game: Health, Battery, ArmorType, Money, CurWeapon and AmmoX (D.hud). Only while he's
// playing (the game shows the spectator bars instead when he spectates). Without the sprites, plain text.
// The size basis (0.28.0; Sujan, 27 Nov 2026): the game's 640 sprites at their own size in 800x600 screen units, the
// units scaled to the view (hud.js, hudScale and hudImg), so a sprite pixel is 1/600 of the view's height, unsmoothed;
// up to 0.27.7 1/768 of it, smoothed (HUD_SCALE), 28% smaller. The demo doesn't say what resolution he played at.
const HUD_COL = [255, 160, 0], HUD_RED = [250, 0, 0];
const W_NAME = { 1: 'p228', 3: 'scout', 4: 'hegrenade', 5: 'xm1014', 6: 'c4', 7: 'mac10', 8: 'aug', 9: 'smokegrenade', 10: 'elite', 11: 'fiveseven', 12: 'ump45', 13: 'sg550', 14: 'galil', 15: 'famas', 16: 'usp', 17: 'glock18', 18: 'awp', 19: 'mp5navy', 20: 'm249', 21: 'm3', 22: 'm4a1', 23: 'tmp', 24: 'g3sg1', 25: 'flashbang', 26: 'deagle', 27: 'sg552', 28: 'ak47', 29: 'knife', 30: 'p90' };
const HUDS = { from: null, spr: {}, ammo: {}, loading: false, forD: null };
// one sprite from a sheet as two canvases, yellow and red: the sheet's brightness is how solid each pixel is
function hudSprite(sheet, r) {
  if (!sheet || r.w <= 0 || r.h <= 0 || r.x + r.w > sheet.w || r.y + r.h > sheet.h) return null;
  const mk = (col) => {
    const cv = document.createElement('canvas'); cv.width = r.w; cv.height = r.h;
    const g = cv.getContext('2d'), img = g.createImageData(r.w, r.h);
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
      const c = sheet.px[(r.y + j) * sheet.w + r.x + i], o = (j * r.w + i) * 4;
      const a = c < sheet.n ? Math.max(sheet.pal[c * 3], sheet.pal[c * 3 + 1], sheet.pal[c * 3 + 2]) : 0;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = a;
    }
    g.putImageData(img, 0, 0); return cv;
  };
  return { y: mk(HUD_COL), r: mk(HUD_RED), w: r.w, h: r.h };
}
// read once per folder for the HUD, and the ammo icons again for each demo, for the guns he used (0.26.8: a second
// POV demo in the same visit had none for a gun the first didn't use)
async function loadHudSprites() {
  const txt = files.hud && files.hud.txt;
  if (!txt || (HUDS.from === txt && HUDS.forD === D) || HUDS.loading) return;
  HUDS.loading = true;
  const forD = D;
  if (HUDS.from !== txt) { HUDS.spr = {}; HUDS.ammo = {}; HUDS.pain = null; HUDS.radar = null; }
  try {
    const sheets = {};
    const sheet = async (nm) => { if (!(nm in sheets)) { const f = files.hud.spr[nm]; sheets[nm] = f ? decodeSpr(await readPicked(f, `sprites/${nm}.spr`) || new Uint8Array(0)) : null; } return sheets[nm]; };
    const want = new Set(['cross', 'suit_full', 'suit_empty', 'suithelmet_full', 'suithelmet_empty', 'dollar', 'plus', 'minus', 'stopwatch', 'divider', ...Array.from({ length: 10 }, (_, i) => 'number_' + i)]);
    for (const line of (await txt.text()).split(/\r?\n/)) {
      const f = line.trim().split(/\s+/);
      if (f.length === 7 && want.has(f[0]) && f[1] === '640') { const sp = hudSprite(await sheet(f[2].toLowerCase()), { x: +f[3], y: +f[4], w: +f[5], h: +f[6] }); if (sp) HUDS.spr[f[0]] = sp; }
    }
    // the hit arcs (valve/sprites/640_pain.spr, four frames)
    if (!HUDS.pain && files.hud.pain) HUDS.pain = sprCanvases(await readPicked(files.hud.pain, 'sprites/640_pain.spr'));
    // the game's solid radar (cstrike/sprites/radaropaque640.spr; the see-through radar640.spr up to 0.27.1)
    if (!HUDS.radar && files.hud.radar) HUDS.radar = radarSprite(decodeSpr(await readPicked(files.hud.radar, 'sprites/radaropaque640.spr') || new Uint8Array(0)));
    // ammo icons, for the guns he used
    const ids = new Set(), own = (forD && forD.ownAmmo) || []; for (let i = 1; i < own.length; i += 3) ids.add(own[i]);
    for (const id of ids) {
      const nm = W_NAME[id], f = nm && files.hud.wtxt && files.hud.wtxt['weapon_' + nm]; if (!f) continue;
      for (const line of (await f.text()).split(/\r?\n/)) {
        const g = line.trim().split(/\s+/);
        if (g.length === 7 && g[0] === 'ammo' && g[1] === '640') { const sp = hudSprite(await sheet(g[2].toLowerCase()), { x: +g[3], y: +g[4], w: +g[5], h: +g[6] }); if (sp) HUDS.ammo[id] = sp; }
      }
    }
  } catch (e) { }
  HUDS.from = txt; HUDS.forD = forD; HUDS.loading = false;
}
// the last value at or before t in a flat (time, value...) array of stride n, column k
function lastAt(a, n, t, k = 1, from = 0) {
  if (!a || !a.length) return null;
  let lo = 0, hi = a.length / n - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m * n] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r < 0 || a[r * n] < from ? null : a[r * n + k];
}
function povHudValues(t) {
  const H = D.hud; if (!H) return null;
  const A = D.ownAmmo, id = povGun(t);
  let clip = null; { let lo = 0, hi = A.length / 3 - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (A[m * 3] <= t) { r = m; lo = m + 1; } else hi = m - 1; } if (r >= 0) clip = A[r * 3 + 2]; }
  const ty = H.gunAmmo[id];
  let spare = null;
  if (ty != null && ty >= 0) for (let i = H.ammox.length - 3; i >= 0; i -= 3) if (H.ammox[i] <= t && H.ammox[i + 1] === ty) { spare = H.ammox[i + 2]; break; }
  return { hp: lastAt(H.hp, 2, t), ap: lastAt(H.ap, 2, t), helmet: lastAt(H.helmet, 2, t), money: lastAt(H.money, 2, t), id, clip, spare, clock: povRoundTimer(t) };
}
// The HUD's round timer as his game showed it: counting down from the last RoundTime message the server sent, and
// hidden from the bomb plant's BombDrop message (the client hides the timer on it) until a later RoundTime message.
// A ReGameDLL server with mp_show_bomb_timer 1 sends one right after the plant, with the C4's time left, and again
// after a defuse or an explosion that doesn't end the round (ReGameDLL wpn_c4.cpp, ggrenade.cpp and player.cpp, read
// 29 Oct 2026). Sujan, 29 Oct 2026: follow the messages, rather than always hiding it after the plant.
function povRoundTimer(t) {
  let rt = null; for (const x of D.roundTimes || []) { if (x.t > t + 0.001) break; rt = x; }
  if (!rt) return null;
  for (const b of D.bomb) { if (b.t > t) break; if (b.type === 'plantpos' && b.t >= rt.t) return null; }
  return fmt(Math.max(0, Math.floor(rt.secs - clockSpan(rt.t, t) + 0.001)));
}
// The HUD's effects as the game draws them (POV mockup round, docs/pov-mockup-round-mock.jpg; Sujan, 11 Nov 2026,
// confirmed in the game): every number rests dim, at 100 of 255 (MIN_ALPHA), and brightens on a change, read from
// cs16-client: health and armour to 228 on a change, back to dim over 5 s (health.cpp, battery.cpp), health red at
// 25 or less and always bright at 15 or less; every Money message brightens the balance for 5 s, and a change shows
// above it with the game's + or − and the amount, green or red, fading out, while the balance starts green or red
// and turns back to the HUD colour (money.cpp); the ammo brightens to 200 at every CurWeapon (ammo.cpp); the round
// timer stays dim and flashes red at 20 s or less (timer.cpp). The red arcs round the crosshair (DrawPain) and the
// plant and defuse bar (CHudProgressBar) are below.
const HUD_REDISH = [255, 16, 16], HUD_GREENISH = [0, 160, 0];
// a HUD sprite in any colour: tinted copies kept per sprite, the colour rounded to whole numbers
function hudTint(p, col) {
  const key = col.map(Math.round).join(',');
  if (key === HUD_COL.join(',')) return p.y;
  if (key === HUD_RED.join(',')) return p.r;
  const m = p.tint || (p.tint = new Map());
  let cv = m.get(key);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = p.w; cv.height = p.h; const g = cv.getContext('2d');
    g.drawImage(p.y, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${key})`; g.fillRect(0, 0, p.w, p.h);
    if (m.size > 200) m.clear();
    m.set(key, cv);
  }
  return cv;
}
// the index of the last entry at or before t in a flat array of stride n, or -1
function idxAt(a, n, t) {
  let lo = 0, hi = (a ? a.length / n : 0) - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m * n] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
}
// when the value in a flat (time, value) array last changed, at or before t (health and armour brighten only on a change)
function changedAt(a, t) {
  let r = idxAt(a, 2, t); if (r < 0) return null;
  const v = a[r * 2 + 1];
  while (r > 0 && a[r * 2 - 1] === v) r--;
  return r > 0 ? a[r * 2] : null; // the first value isn't a change
}
// timer.cpp: at 20 s or less the round timer flips between red and the HUD colour, each colour held for
// (seconds left / 40 + 0.1) s, starting red; worked out from the moment it reached 20 s, so it doesn't depend on frames
function povTimerRed(t) {
  let rt = null; for (const x of D.roundTimes || []) { if (x.t > t + 0.001) break; rt = x; }
  if (!rt) return false;
  const rem = rt.secs - clockSpan(rt.t, t); if (rem >= 21) return false;
  const end = 21 - rem; let u = Math.max(0, 21 - rt.secs), red = true;
  for (let k = 0; k < 500; k++) { const half = Math.min(20, Math.max(0, Math.floor(21 - u - 1e-6))) / 40 + 0.1; if (u + half > end) break; u += half; red = !red; }
  return red;
}
// health.cpp CalcDamageDirection and DrawPain: each Damage message (health or armour taken) lights the arcs on the
// side it came from, front, right, rear and left, each by how squarely (above 0.4), all four within 50 units, none
// from 0 0 0 (a fall, which clears them); they fade 2 a second and go at 0.4, so one hit shows 0.3 s at most
function povPainAt(t) {
  const A = D.dmg, out = [0, 0, 0, 0]; if (!A || !A.length) return out;
  let i = idxAt(A, 6, t - 0.7) + 1, last = null;
  for (; i * 6 < A.length && A[i * 6] <= t; i++) {
    const o = i * 6, th = A[o];
    if (!(A[o + 1] > 0 || A[o + 2] > 0)) continue;
    if (last != null) for (let k = 0; k < 4; k++) { out[k] = out[k] - 2 * (th - last); if (out[k] <= 0.4) out[k] = 0; }
    last = th;
    const fx = A[o + 3], fy = A[o + 4], fz = A[o + 5];
    if (!fx && !fy && !fz) { out.fill(0); continue; }
    const pv = povView(th); if (!pv || !pv.pos) continue;
    const d = [fx - pv.pos[0], fy - pv.pos[1], fz - pv.pos[2]], L = Math.hypot(d[0], d[1], d[2]);
    if (L <= 50) { out.fill(1); continue; }
    const rp = pv.pitch * Math.PI / 180, ry = pv.yaw * Math.PI / 180;
    const front = (d[0] * Math.cos(rp) * Math.cos(ry) + d[1] * Math.cos(rp) * Math.sin(ry) - d[2] * Math.sin(rp)) / L;
    const side = (d[0] * Math.sin(ry) - d[1] * Math.cos(ry)) / L;
    if (front > 0.4) out[0] = Math.max(out[0], front);
    if (side > 0.4) out[1] = Math.max(out[1], side);
    if (front < -0.4) out[2] = Math.max(out[2], -front);
    if (side < -0.4) out[3] = Math.max(out[3], -side);
  }
  if (last != null) for (let k = 0; k < 4; k++) { out[k] -= 2 * (t - last); if (out[k] <= 0.4) out[k] = 0; }
  return out;
}
// every frame of a sprite as a canvas for drawing added to the view: each pixel's brightest colour channel as its
// solidity, its colour at full brightness (the pain sprite is drawn additive, like the game)
function sprCanvases(u8) {
  if (!u8 || u8.length < 64 || String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== 'IDSP') return null;
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), nf = dv.getInt32(28, true);
  let p = 40; const n = dv.getInt16(p, true); p += 2; if (n <= 0 || n > 256) return null;
  const pal = u8.subarray(p, p + n * 3); p += n * 3;
  const out = [];
  for (let k = 0; k < nf && k < 16; k++) {
    if (p + 20 > u8.length) return null;
    const w = dv.getInt32(p + 12, true), h = dv.getInt32(p + 16, true); p += 20;
    if (w <= 0 || h <= 0 || w > 1024 || h > 1024 || p + w * h > u8.length) return null;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), img = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const c = u8[p + i], r = pal[c * 3] || 0, gg = pal[c * 3 + 1] || 0, b = pal[c * 3 + 2] || 0, a = Math.max(r, gg, b);
      img.data[i * 4] = a ? r * 255 / a : 0; img.data[i * 4 + 1] = a ? gg * 255 / a : 0; img.data[i * 4 + 2] = a ? b * 255 / a : 0; img.data[i * 4 + 3] = a;
    }
    g.putImageData(img, 0, 0); p += w * h; out.push({ cv, w, h });
  }
  return out;
}
// In 800x600 units (hud.js): W and H come in as the view's CSS pixels and are taken over by the units, 600 high.
function drawPovHud(lx, W, H) {
  loadHudSprites();
  const t = POV.t, v = povHudValues(t); if (!v) return;
  const cssH = H, PU = hudScale(lx.canvas); W = PU.Wu; H = HUD_H;
  const s = 1, haveSpr = !!HUDS.spr.number_0;
  const dh = haveSpr ? HUDS.spr.number_0.h * s : 25 * s, dw = haveSpr ? HUDS.spr.number_0.w * s : 20 * s;
  // the bottom buttons sit below (they grow with the Interface size; the HUD follows the view as the game's does)
  const base = Math.round(H - 46 * UI * HUD_H / cssH - dh);
  const Hd = D.hud, MIN = 100 / 255;
  hudOn(lx, () => { lx.globalCompositeOperation = 'lighter';
  const alpha = (a) => { lx.globalAlpha = Math.max(0, Math.min(1, a)); };
  const spr = (nm, x, y, col, a) => { const p = HUDS.spr[nm] || HUDS.ammo[nm]; if (!p) return 0; alpha(a); hudImg(lx, hudTint(p, col), x, y, p.w * s, p.h * s); return p.w * s; };
  const num = (n, x, y, col, a, rightAlign) => {
    const str = String(Math.max(0, Math.round(n)));
    if (!haveSpr) { alpha(a); lx.font = `700 ${Math.round(dh * PU.k)}px ${textFont()}`; lx.fillStyle = `rgb(${col.map(Math.round).join(',')})`; lx.textBaseline = 'top'; lx.textAlign = rightAlign ? 'right' : 'left'; lx.fillText(str, x * PU.k, y * PU.k); return lx.measureText(str).width / PU.k; }
    let w = str.length * dw, x0 = rightAlign ? x - w : x;
    for (const ch of str) { spr('number_' + ch, x0, y, col, a); x0 += dw; }
    return w;
  };
  const icon = (nm, x, y, col, a) => { const p = HUDS.spr[nm]; if (!p) return 0; return spr(nm, x, y + (dh - p.h * s) / 2, col, a); };
  const fadeA = (at) => { const age = at == null ? 99 : t - at; return MIN + Math.max(0, 100 - 20 * age) / 100 * 128 / 255; };
  // health and armour
  let x = Math.round(W * 0.02);
  if (v.hp != null) { const col = v.hp <= 25 ? HUD_RED : HUD_COL, a = v.hp <= 15 ? 1 : fadeA(changedAt(Hd.hp, t)); x += icon('cross', x, base, col, a) + 6 * s; x += num(v.hp, x, base, col, a) + 24 * s; }
  if (v.ap != null) { const a = fadeA(changedAt(Hd.ap, t)); x += icon(v.helmet ? (v.ap > 0 ? 'suithelmet_full' : 'suithelmet_empty') : v.ap > 0 ? 'suit_full' : 'suit_empty', x, base, HUD_COL, a) + 6 * s; num(v.ap, x, base, HUD_COL, a); }
  // round timer
  if (v.clock) {
    const col = povTimerRed(t) ? HUD_REDISH : HUD_COL;
    const tw = dw * v.clock.length; let cx = W / 2 - tw / 2; icon('stopwatch', cx - 30 * s, base, col, MIN);
    const [m, sec] = v.clock.split(':'); let xx = W / 2 - tw / 2; xx += num(+m, xx, base, col, MIN);
    if (haveSpr) { alpha(MIN); lx.fillStyle = `rgb(${col.join(',')})`; hudRect(lx, Math.round(xx + dw * 0.3), Math.round(base + dh * 0.3), 3 * s, 3 * s); hudRect(lx, Math.round(xx + dw * 0.3), Math.round(base + dh * 0.65), 3 * s, 3 * s); }
    xx += dw * 0.8; num(+sec < 10 ? 0 : Math.floor(+sec / 10), xx, base, col, MIN); num(+sec % 10, xx + dw, base, col, MIN);
  }
  // money, above the ammo
  const R = Math.round(W * 0.98);
  if (v.money != null) {
    const r = idxAt(Hd.money, 2, t), age = r >= 0 ? t - Hd.money[r * 2] : 99, it = Math.min(1, age / 5);
    const delta = age < 5 && r > 0 ? Hd.money[r * 2 + 1] - Hd.money[r * 2 - 1] : 0;
    const col = delta > 0 ? [it * 255, 160, 0] : delta < 0 ? [255, 16 + it * 144, 16 - it * 16] : HUD_COL;
    const a = (255 - it * 155) / 255, my = base - dh * 1.5, dolW = HUDS.spr.dollar ? HUDS.spr.dollar.w * s : 0;
    const w = num(v.money, R, my, col, a, true); icon('dollar', R - w - dolW - 4 * s, my, col, a);
    if (delta) {
      const dcol = delta > 0 ? HUD_GREENISH : HUD_REDISH, dy = my - (HUDS.spr.dollar ? HUDS.spr.dollar.h * s : dh) * 1.5, sg = delta > 0 ? 'plus' : 'minus';
      const w2 = num(Math.abs(delta), R, dy, dcol, 1 - it, true); icon(sg, R - w2 - (HUDS.spr[sg] ? HUDS.spr[sg].w * s : 0) - 4 * s, dy, dcol, 1 - it);
    }
  }
  // ammo: rounds in the gun | spare rounds, then the ammo icon; grenades show their count
  if (v.id && v.id !== 29) {
    const A = D.ownAmmo, r0 = idxAt(A, 3, t), a = Math.max(100, 200 - 20 * (r0 >= 0 ? t - A[r0 * 3] : 99)) / 255;
    let r = R; const ic = HUDS.ammo[v.id];
    if (ic) { r -= ic.w * s; spr(v.id, r, base + (dh - ic.h * s) / 2, HUD_COL, a); r -= 8 * s; }
    if (v.spare != null && v.spare >= 0) r -= num(v.spare, r, base, HUD_COL, a, true) + 10 * s;
    if (v.clip != null && v.clip >= 0) { if (HUDS.spr.divider) { r -= 2 * s; spr('divider', r, base - dh * 0.25, HUD_COL, a); r -= 12 * s; } num(v.clip, r, base, HUD_COL, a, true); }
  }
  // where a hit came from: the pain sprite's four frames at the game's places round the crosshair
  const P = HUDS.pain;
  if (P && P.length >= 4) {
    const att = povPainAt(t), cx = W / 2, cy = H / 2;
    const pos = [[cx - P[0].w * s / 2, cy - P[0].h * s * 3], [cx + P[1].w * s * 2, cy - P[1].h * s / 2], [cx - P[2].w * s / 2, cy + P[2].h * s * 2], [cx - P[3].w * s * 3, cy - P[3].h * s / 2]];
    for (let k = 0; k < 4; k++) if (att[k] > 0.4) { alpha(Math.max(att[k], 0.5)); hudImg(lx, P[k].cv, Math.round(pos[k][0]), Math.round(pos[k][1]), P[k].w * s, P[k].h * s); }
  }
  });
}
// The plant and defuse bar (cs16-client timer.cpp, CHudProgressBar): a quarter of the width in, two thirds down, half
// the width across, 10 px tall: 60% black with an orange (255 140 0) line round it, filling in orange. BarTime starts
// it empty; BarTime2, which the server sends when he starts watching a planter or defuser in first person partway,
// picks it up at the percent the message gives (Sujan, 11 Nov 2026, from AlliedModders' list of Half-Life 1 messages
// and ReGameDLL's observer.cpp; cs16-client starts it empty or not at all, not seen in the game); 0 seconds takes it away.
// ReGameDLL sends it to the planter or defuser and to whoever watches him in first person, so it shows over his
// own HUD and over the spectator view alike. Its background is laid over the picture (FillRGBABlend) and its frame and
// fill added onto it (FillRGBA), as cs16-client draws them (DrawUtils::DrawRectangle, hud/timer.cpp): so the background
// goes on the layer over a flashbang's whiteout with the spectator bars, and the frame and fill on his added HUD layer
// (Sujan, 12 Nov 2026).
function povBarAt(t) {
  const B = D.bars, r = idxAt(B, 3, t); if (r < 0) return null;
  const tb = B[r * 3], dur = B[r * 3 + 1], f0 = B[r * 3 + 2] / 100; if (!(dur > 0)) return null;
  const f = f0 + (t - tb) / dur;
  return f >= 0 && f < 1 ? f : null;
}
// In 800x600 units since 0.28.0 (hud.js): 10 units tall, its frame 1 unit.
function drawPovBar(bg, lx, W, H) {
  const f = povBarAt(POV.t); if (f == null) return;
  const PU = hudScale(lx.canvas), bx = Math.round(PU.Wu / 4), by = HUD_H * 2 / 3, bw = Math.round(PU.Wu / 2), bh = 10;
  hudOn(bg, () => { bg.globalAlpha = 153 / 255; bg.fillStyle = '#000'; hudRect(bg, bx, by, bw, bh); });
  hudOn(lx, () => {
    lx.fillStyle = 'rgb(255,140,0)';
    hudRect(lx, bx, by, bw, 1); hudRect(lx, bx, by + bh - 1, bw, 1); hudRect(lx, bx, by, 1, bh); hudRect(lx, bx + bw - 1, by, 1, bh);
    hudRect(lx, bx + 2, by + 2, f * (bw - 4), bh - 4);
  });
}

// ---------------- POV mode: his radar (0.26.30) ----------------
// The game's radar, top left, as cs16-client's radar.cpp draws the solid one (cl_radartype 1, lines 292 to 300) for
// everyone, whatever config.cfg says (Sujan, 19 Nov 2026; the see-through one, radar640.spr tinted 25 75 25 and added onto
// the picture, from 0.26.30 to 0.27.1): radaropaque640.spr (hud.txt's "radaropaque") tinted 200 200 200 and drawn with
// holes (SPR_DrawHoles: palette colour 255 see-through), over a flashbang's white like the spectator bars (#spec3), the
// dots added onto it (#hud3, kRenderTransAdd); sized like the rest of his HUD; 32 units of map a pixel of the sprite, out
// to its edge, turning with his view. His living teammates as white dots, the bomb carrier's red (255 16 16); one more
// than 128 units above him is a T, below him an upside-down T. Where each is: from his snapshots while his game received
// him, else the last Radar message this round (ReGameDLL player.cpp sends one a second while he moved 64 units or more).
// On a T's radar the bomb dropped (a dot) or planted (a cross), red, flashing every half second until picked up. No
// enemies. Only while he's playing, as the game hides it when he's dead.
function radarSprite(sh) {
  if (!sh) return null;
  const cv = document.createElement('canvas'); cv.width = sh.w; cv.height = sh.h;
  const g = cv.getContext('2d'), img = g.createImageData(sh.w, sh.h);
  for (let i = 0; i < sh.w * sh.h; i++) { const c = sh.px[i], o = i * 4; img.data[o] = sh.pal[c * 3] * 200 / 255; img.data[o + 1] = sh.pal[c * 3 + 1] * 200 / 255; img.data[o + 2] = sh.pal[c * 3 + 2] * 200 / 255; img.data[o + 3] = c === 255 ? 0 : 255; }
  g.putImageData(img, 0, 0);
  return { cv, w: sh.w, h: sh.h };
}
// the round pill and View settings sit under the radar in POV mode (app.css, --pov-radar)
function povRadarRoom(H) {
  const px = HUDS.radar ? Math.round(HUDS.radar.h * H / HUD_H) : 0;
  if (POV.radarRoom !== px) { POV.radarRoom = px; $('radar').style.setProperty('--pov-radar', px + 'px'); }
}
// the last value of a flat (time, entity, ...) array of stride n for one entity at or before t, per entity once
function povByEnt(key, A, n) {
  const C = POV[key] || (POV[key] = {});
  if (!C.built) { C.built = true; for (let i = 0; A && i < A.length; i += n) (C[A[i + 1]] || (C[A[i + 1]] = [])).push(...A.subarray(i, i + n)); }
  return C;
}
function povLastOf(key, A, n, e, t) { const a = povByEnt(key, A, n)[e]; if (!a) return -1; const r = idxAt(a, n, t); return r < 0 ? -1 : r * n; }
function povHasBomb(e, t) {
  if (D.attribs && D.attribs.length) { const a = povByEnt('attrIdx', D.attribs, 3)[e], i = povLastOf('attrIdx', D.attribs, 3, e, t); return i >= 0 && (a[i + 2] & 2) !== 0; }
  return !!packAt(e, t);
}
function drawPovRadar(bg, lx, W, H) {
  const sp = HUDS.radar; if (!sp) return;
  const t = POV.t, v = POV.v, rec = v.rec, me = playerState(rec, t); if (!me || me.state <= 0) return;
  hudScale(lx.canvas);
  const s = 1, R = sp.w / 2, side = Math.abs(me.state), r = roundAt(t), from = r ? r.start : -Infinity;
  hudOn(bg, () => hudImg(bg, sp.cv, 0, 0, sp.w * s, sp.h * s)); // in 800x600 units, unsmoothed (0.28.0)
  hudOn(lx, () => { lx.globalCompositeOperation = 'lighter';
  // the dots 2 of the radar sprite's 128 units across, 1/64 of it (0.27.7; Sujan, 27 Nov 2026, from his YouTube POV, about
  // 1/68), and the other marks halved with them; 4 units up to 0.27.6 (cs16-client's size)
  const put = (px, py, pz, col, kind) => {
    const dx = px - v.pos[0], dy = py - v.pos[1], off = (v.yaw - Math.atan2(dy, dx) * 180 / Math.PI) * Math.PI / 180;
    // on whole units, as the game puts them on whole screen pixels (0.28.0)
    const rad = Math.min(Math.hypot(dx, dy) / 32, R), X = Math.round((R + rad * Math.sin(off)) * s), Y = Math.round((R - rad * Math.cos(off)) * s), z = v.pos[2] - pz, u = s / 2;
    lx.fillStyle = `rgb(${col})`;
    if (kind === 'cross') { for (const [a, b] of [[0, 0], [-2, -2], [-2, 2], [2, -2], [2, 2]]) hudRect(lx, X + a * u, Y + b * u, 2 * u, 2 * u); return; }
    if (z > -128 && z < 128) hudRect(lx, X - 2 * u, Y - 2 * u, 4 * u, 4 * u);
    else if (z <= -128) { hudRect(lx, X - 2 * u, Y - 2 * u, 6 * u, 2 * u); hudRect(lx, X, Y, 2 * u, 4 * u); } // above him
    else { hudRect(lx, X, Y - 2 * u, 2 * u, 4 * u); hudRect(lx, X - 2 * u, Y + 2 * u, 6 * u, 2 * u); } // below him
  };
  const si = M.idxAt(t) * D.stride;
  for (const k in D.slots) {
    const e = +k; if (e === rec) continue;
    const a = D.slots[e], val = a[si + 5] || 0; if (!(val > 0 && Math.abs(val) === side)) continue;
    let p = null;
    if (!Number.isNaN(a[si])) { const st = playerState(e, t); if (st) p = [st.x, st.y, st.z]; }
    if (!p) { const i = povLastOf('radIdx', D.radarPos, 5, e, t); const A = i >= 0 ? povByEnt('radIdx', D.radarPos, 5)[e] : null; if (A && A[i] >= from) p = [A[i + 2], A[i + 3], A[i + 4]]; }
    if (p) put(p[0], p[1], p[2], side === 1 && povHasBomb(e, t) ? '255,16,16' : '255,255,255', 'dot');
  }
  const B = D.radarBomb, bi = side === 1 && B ? idxAt(B, 5, t) : -1;
  if (bi >= 0 && B[bi * 5 + 1] !== 2 && B[bi * 5] >= from && Math.floor((t - B[bi * 5]) / 0.5) % 2 === 0) put(B[bi * 5 + 2], B[bi * 5 + 3], B[bi * 5 + 4], '255,0,0', B[bi * 5 + 1] === 1 ? 'cross' : 'dot');
  });
}

// ---------------- POV mode: flashbangs (0.26.30) ----------------
// How white his screen was at t (0 to 255), from the white ScreenFades his game got (D.fades: time, fade, hold, alpha,
// flags), as the engine fades one: full through the hold, then down in a straight line over the fade; a newer ScreenFade
// of any kind replaces it (D.fadeStops: the server's clears, alpha 0, when he stops watching a blinded teammate or respawns)
function povFlashAt(t) {
  const F = D.fades; if (!F || !F.length) return 0;
  const r = idxAt(F, 5, t); if (r < 0) return 0;
  const t0 = F[r * 5], dur = F[r * 5 + 1], hold = F[r * 5 + 2], a = F[r * 5 + 3], end = t0 + hold + dur;
  const S = D.fadeStops, k = S && S.length ? idxAt(S, 1, t) : -1;
  if (k >= 0 && S[k] > t0) return 0;
  if (t >= end) return 0;
  return dur > 0 ? Math.min(a, a * (end - t) / dur) : a;
}
// the white dot under the crosshair and the whiteout, each a View settings row, both off by default (Sujan, 8 Nov 2026);
// the dot's thin dark ring keeps it seen over a bright floor as it fades (Sujan, 11 Nov 2026)
function povFlash() {
  const a = POV.on && D ? povFlashAt(POV.t) : 0, fw = $('flash3'), fd = $('fbdot');
  const w = a > 0 && $('fbWhite3').checked, d = a > 0 && $('fbDot3').checked;
  if (fw.hidden === w) fw.hidden = !w; if (w) fw.style.opacity = (a / 255).toFixed(3);
  if (fd.hidden === d) fd.hidden = !d; if (d) fd.style.opacity = (a / 255).toFixed(3);
}

// ---------------- POV mode: spectator bars ----------------
// Since 0.28.0 the spectator bars are the game's, in hud.js (drawGameBars), for POV and HLTV demos. Up to 0.27.7 they were
// POV mode's own (docs/pov-spectator-bars-mock.png; Sujan, 4 Oct 2026): 40 of 480 lines each, 60% black, their text at
// the Interface size, the kill feed moved below the top bar.

// ---------------- POV mode: "this server held back enemies" ----------------
// Some servers only send an enemy when he's about to come into view (an anti-wallhack plugin), so See through
// walls has little to show (Match 1 CT: 223 enemy sightings against 21,065 for teammates). Worked out once per
// demo, once a second while he's playing. Since the POV mockup round (docs/pov-mockup-round-mock.jpg, section 6;
// Sujan, 11 Nov 2026) it's a line in the load summary, and a ! on See through walls shows the same note again at
// the top middle, under the other notices, until its × or another click on the !, so nothing covers his HUD. Up to
// 0.26.28 the note showed above See through walls whenever it was switched on (option B of
// docs/pov-hidden-enemies-mock.png, Sujan, 4 Oct 2026), over his health and armour.
function povHidesEnemies() {
  if (POV.hidden != null) return POV.hidden;
  let en = 0, tm = 0;
  for (let t = D.start + 1; t < D.end; t += 1) {
    POV.i = 0; const v = povView(t); const rs = playerState(v.rec, t);
    if (!rs || !(rs.state > 0) || povObs(t)[0] !== 0) continue;
    for (const e in D.slots) {
      if (+e === v.rec) continue; const s = playerState(+e, t);
      if (!(s && s.state > 0 && Number.isFinite(s.x) && (s.x || s.y))) continue;
      if (s.state !== rs.state) en++; else tm++;
    }
  }
  POV.i = 0;
  return POV.hidden = { on: tm > 200 && en < tm * 0.1, en, tm };
}
// the load summary's line and the note: the headline, then the detail, feature names between ** (bold); one text in both
// places (Sujan, 11 Nov 2026; up to 0.26.29 it gave the counts of enemy and teammate sightings)
function hiddenEnemiesText(h) {
  return { t: 'This server seems to use an anti-wallhack plugin', n: 'To stop wallhacks, the server shows the player (whose POV you\'re watching) an enemy only when that enemy is about to come into view. So **See through walls** won\'t work as intended until the player is dead.' };
}
// the ! on See through walls, only in POV mode on such a server
function povMarkInit() {
  const m = $('xrayMark'); if (!m) return;
  m.hidden = !(POV.on && povHidesEnemies().on);
  const n = $('povNote'); if (n) n.hidden = true;
}
function showHiddenEnemiesNote(on) {
  let d = $('povNote');
  if (!on) { if (d) d.hidden = true; return; }
  if (!POV.on) return;
  const h = povHidesEnemies(); if (!h.on) return;
  const host = $('gl').parentElement; if (!host) return;
  if (!d) {
    d = document.createElement('div'); d.id = 'povNote'; d.setAttribute('role', 'status');
    host.appendChild(d);
  }
  const x = hiddenEnemiesText(h);
  d.innerHTML = `<button type="button" class="povnote-x" title="Close" aria-label="Close">×</button><b class="povnote-h">${esc(x.t)}</b><br>${esc(x.n).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}`;
  d.querySelector('.povnote-x').onclick = () => showHiddenEnemiesNote(false);
  d.hidden = false; placeHiddenNote();
}
// POV mode: the notices' column (a notice, the anti-wallhack note; the shortcuts line is hidden there) sits at the top middle, and steps
// down below the kill feed while one of its rows reaches into the column (a long kill row reaches past the middle of a
// 1280x720 window: the GP Tourney POV's widest, at R3, from 436 px of 940). Run every frame in POV mode, since rows
// come and go and the feed starts lower while he spectates.
function placePovNotices() {
  const rad = $('radar'); if (!rad.classList.contains('povm')) return;
  const rr = rad.getBoundingClientRect(), u = UI;
  let colL = Infinity, colR = -Infinity, has = false;
  for (const id of ['toast', 'povNote']) {
    const e = $(id); if (!e || e.hidden || !e.offsetParent) continue;
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    colL = Math.min(colL, r.left); colR = Math.max(colR, r.right); has = true;
  }
  let top = 12 * u;
  // the kill feed's rows: in 3D the game's, drawn on the view (hud.js, HUDF.rows, in the view's CSS pixels); in 2D the viewer's own
  const rows = viewMode !== '2d' ? HUDF.rows.map((r) => ({ width: 1, left: rr.left + r.left, right: rr.left + r.right, bottom: rr.top + r.bottom }))
    : [...$('feed').children].map((row) => row.getBoundingClientRect());
  if (has) for (const r of rows) {
    if (r.width && r.left < colR + 8 * u && r.right > colL - 8 * u) top = Math.max(top, r.bottom - rr.top + 8 * u);
  }
  const v = Math.round(top) + 'px';
  if (rad.style.getPropertyValue('--pov-ntop') !== v) { rad.style.setProperty('--pov-ntop', v); placeHiddenNote(); }
}
// at the top middle, under any notice showing (and the shortcuts line, outside POV mode)
function placeHiddenNote() {
  const d = $('povNote'); if (!d || d.hidden) return;
  const host = $('gl').parentElement, hr = host.getBoundingClientRect();
  let y = 12 * UI;
  for (const id of ['hint3', 'toast']) { const e = $(id); if (!e || e.hidden || !e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.height) y = Math.max(y, r.bottom - hr.top + 8 * UI); }
  d.style.top = y + 'px';
}
