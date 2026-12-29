// ---------------- after load ----------------
// POV mode (0.25.0): a demo recorded by a player with the view block his game writes always opens in it, since Sujan
// signed POV mode off on 11 Nov 2026 and its setting went (0.26.30). Before anything reads the demo (retimeKills, the
// wallbang finder, the picture check), his own position goes into his track and into the kills by or on him: the
// snapshots never carry it (up to 0.26.29, with the setting off, he stood at the map's zero point). The rest of POV
// mode's data is put on D for the 3D view.
function povApply() {
  const P = D.povData;
  D.povOn = !!(D.pov && P && P.view.length >= P.viewStride * 2);
  if (!D.povOn) return;
  Object.assign(D, P);
  const S = D.stride, recs = P.recs || [[0, D.times.length, D.serverInfo ? D.serverInfo.playerIndex + 1 : 0]];
  for (const [from, n, e] of recs) {
    const a = D.slots[e]; if (!a) continue;
    for (let i = from; i < from + n; i++) {
      const o = i * 4, q = i * S;
      if (!Number.isFinite(P.ownPos[o]) || Number.isNaN(a[q])) continue;
      a[q] = P.ownPos[o]; a[q + 1] = P.ownPos[o + 1]; a[q + 2] = P.ownPos[o + 2]; a[q + 7] = P.ownPos[o + 3];
    }
  }
  for (const k of D.kills) {
    if (k.kOwn) { k.kpos = k.kOwn.slice(0, 3); k.kduck = k.kOwn[3]; }
    if (k.vOwn) { k.vpos = k.vOwn.slice(0, 3); k.vduck = k.vOwn[3]; }
  }
}
// What each kind of demo offers (POV mockup round, docs/pov-mockup-round-mock.jpg, section 1; Sujan, 3 Nov 2026,
// approved 11 Nov 2026): one list, read by the header, the 3D bar, View settings, the side panel and the load summary.
// What a demo doesn't have is hidden, not greyed out. A POV demo in POV mode has only 3D and only his own view (his
// game only received the players near him), no Reset view (there's no camera of the viewer's to reset), and its Kills
// tab lists his own kills and deaths; its Wallbangs tab goes on a server that held enemies back, and lists only his
// own wallbangs otherwise (Sujan, 9 Nov 2026). In POV mode View settings has his crosshair's size (From config.cfg,
// Small, Medium, Large) and the flashbang rows, and not the viewer's crosshair, Glow on hits or Damage numbers
// (Sujan, 11 Nov 2026; povInit in view3d.part.js hides and shows them).
function demoOffers() {
  const pov = !!(D && D.povOn);
  return {
    // 3D + radar is 3D with the Radar row on since the UI review, item 5. Where 3D can't run (view3.none), 2D for every demo,
    // the one exception to a POV demo's 3D only (Sujan, 29 Dec 2026)
    views: view3.none ? ['2d'] : pov ? ['3d'] : ['2d', '3d'],
    cameras: pov ? ['eyes'] : ['free', 'eyes', 'behind'],
    resetView: !pov || view3.none,
    crosshairSize: !pov, povCrosshair: pov, flashbangs: pov, glowOnHits: !pov, damageNumbers: !pov,
    killsTab: pov ? 'his' : 'round',
    wallbangsTab: pov ? (typeof povHidesEnemies === 'function' && POV.on && povHidesEnemies().on ? null : 'his') : 'all',
    noticesTop: pov,
  };
}
function applyOffers() {
  const of = demoOffers();
  $('viewSeg').hidden = of.views.length < 2 && !view3.none;
  // without 3D the button stays, dimmed, and a click on it says why (setView)
  { const b = document.querySelector('#viewSeg button[data-v="3d"]'); b.classList.toggle('na', view3.none); b.title = view3.none ? NO3D : ''; if (view3.none) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }
  $('tgFit').hidden = !of.resetView;
  const wb = document.querySelector('.tabs button[data-tab="wb"]');
  wb.hidden = !of.wallbangsTab;
  if (!of.wallbangsTab && tab === 'wb') document.querySelector('.tabs button[data-tab="kills"]').click();
  $('radar').classList.toggle('povm', of.noticesTop);
  if (typeof povMarkInit === 'function') povMarkInit();
}
async function onDemo() {
  povApply();
  derive();
  OV = null;
  const ok = await tryLoadOverview(D.mapName);
  $('prog').hidden = true;
  showLoad(false);
  const first = M.liveR[0];
  T = first ? first.start : D.start;
  playing = false; selected = null; pickedKill = null; pickedBurst = null;
  // every demo opens on the Rounds tab (Sujan, 19 Nov 2026; up to then the last tab used carried over)
  tab = 'rounds'; document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === 'rounds')); $('pane').scrollTop = 0;
  // a thinner header (UI review, item 14, 17 Nov 2026): the map and the length first, the file name last, where the line may
  // cut it, and in full on hover (up to then the file name came second, and at 1512 px the length was cut off after it);
  // the demo type before them all, "HLTV demo" or "POV demo", so it's always in view (Sujan, 19 Nov 2026)
  // a copy icon right after the file name copies it (Sujan, 1 Dec 2026; a click on the name itself up to 0.28.7, from 0.28.4;
  // fileNameCopy): the line's text is cut with "…" where the header is narrow and the icon stays after it, in the line's own
  // room, so it moves nothing else. A joined map (Sujan, 2 Dec 2026, decided in the quality-of-life review's brief): its first
  // file's name, then "and N more files", which lists every name on hover and opens the Rounds tab at its top (where Split
  // them is) on a click, then the copy icon, which copies every name in join order, one per line; the "N files" chip by the
  // score, which did that click up to 0.28.9, went
  const names = D.parts ? D.parts.map((p) => p.fileName) : [D.fileName], fname = names[0];
  const copyTip = names.length > 1 ? 'Copy the file names' : 'Copy the file name';
  $('meta').classList.add('file');
  $('meta').innerHTML = `<span class="mtx"><b class="dkind">${D.pov ? 'POV demo' : 'HLTV demo'}</b> · ${esc(`${D.mapName} · ${fmt(D.end - D.start)}`)} · <span class="fname" id="fname">${esc(fname)}</span></span>`
    + (D.parts ? `<button class="mmore" id="fmore" type="button">and ${plural(D.parts.length - 1, 'more file')}</button>` : '')
    + `<button class="fcopy" id="fcopy" type="button" title="${copyTip}" aria-label="${copyTip}">${COPY_SVG}</button>`;
  $('meta').title = names.join('\n');
  fileNameCopy($('fname'), $('fcopy'), names, copyTip);
  if (D.parts) {
    $('fmore').title = names.join('\n') + '\n\nClick for the Rounds tab, where Split them undoes the join.';
    $('fmore').onclick = () => { const b = document.querySelector('.tabs button[data-tab="rounds"]'); if (b) b.click(); $('pane').scrollTop = 0; };
  }
  $('score').hidden = false; $('legend').hidden = false; $('heatbar').hidden = false; $('rclock').hidden = false;
  $('tnA').textContent = M.tnames[0]; $('tnB').textContent = M.tnames[1];
  heat = null; $('hmMode').value = 'off'; heatControls();
  // "Press ? for keyboard shortcuts" in the view for the first few demos only, then only in Help (UI review, item 8); the
  // rule of 11 Nov 2026 hiding it in POV mode, 2D, Theatre mode and under 1100 px stays
  { const n = (+ls.get('demosOpened') || 0) + 1; ls.set('demosOpened', n); $('hint3').hidden = n > 3; }
  afterOverview(ok, true);
  M.wbs = [];
  buildHp(); buildPack(); buildPings(); buildBrk(); buildPose(); prepAnim(); buildZoom();
  buildBodyShots();
  const sndDone = preloadSounds();
  renderPane(); fitView(); drawTimeline(); updateHud(true);
  if (MAP && MAP.name === D.mapName.toLowerCase()) computeWallbangs();
  else { MAP = null; clear3d(); loadMap(D.mapName); }
  resetCam3();
  init3(); // whether 3D can run here, before the views are offered
  povInit();
  applyOffers();
  { const of = demoOffers(); setView(of.views.includes(viewPref) ? viewPref : of.views[0], false); }
  loadSummary(sndDone);
}
function afterOverview(ok, quiet) {
  if (ok === true || OV) setMsg('');
  if (!OV && !quiet) {
    toast(`No overview found for ${D.mapName}. Showing positions on a plain grid. Drop overviews/${D.mapName}.bmp and .txt here to add it.`);
  }
  heat = null; fitView();
}
// The copy icon after the file name in the header copies the name, ".dem" included, and turns into a tick for 1.5 s, as the
// start screen's copy icons say "Copied" (Sujan, 1 Dec 2026; up to 0.28.7 a click on the name copied it and the name read
// "Copied"). The name is plain text. A web page can't open Finder or Explorer, and the browser gives it no full path; a demo
// from the folder pick knows its folder from the picked folder's name down (Half-Life\cstrike\demos), so the name's hover
// text names that folder. One opened another way (Open .dem from elsewhere, or dropped on the page) carries no folder.
const COPY_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>';
const TICK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';
function fileNameCopy(nameEl, b, names, tip) {
  const name = names[0], f = fileByName(name), rel = (f && f.webkitRelativePath) || '';
  const dir = rel.split('/').slice(0, -1).join(hlOS() === 'win' ? '\\' : '/');
  nameEl.title = name + (dir ? `\nIn ${dir}` : '');
  const text = names.map((n) => (/\.dem$/i.test(n) ? n : n + '.dem')).join('\n');
  b.onclick = () => {
    const done = (ok) => {
      b.innerHTML = ok ? TICK_SVG : COPY_SVG; b.classList.toggle('ok', ok); b.classList.toggle('bad', !ok);
      b.title = ok ? 'Copied' : `Couldn't copy the file name${names.length > 1 ? 's' : ''}`; b.setAttribute('aria-label', b.title);
      clearTimeout(b._t); b._t = setTimeout(() => { b.innerHTML = COPY_SVG; b.classList.remove('ok', 'bad'); b.title = tip; b.setAttribute('aria-label', tip); }, 1500);
    };
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch (e) { done(false); }
  };
}
let toastTimer = null;
function toast(t, ms = 9000) {
  let el = $('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'rclock'; el.style.cssText = 'top:auto;bottom:calc(56px * var(--ui));left:calc(12px * var(--ui));right:calc(12px * var(--ui));max-width:calc(520px * var(--ui));color:var(--fg)'; $('radar').appendChild(el); }
  el.textContent = t; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, ms);
  if (typeof placeHiddenNote === 'function') placeHiddenNote(); // POV mode: the anti-wallhack note sits under it
}
// Back to how the page looks before any demo is opened. Used by Clear saved files: it forgets the folder,
// so the open demo has nothing left to draw from, and the header, side panel and timeline shouldn't keep
// showing a match that's no longer open.
function closeDemo() {
  if (!D) return;
  $('cmsg').hidden = true;
  if (worker) { worker.terminate(); worker = null; }
  sndPreload++; // stops a sound preload that's still running for this demo
  resetForNewDemo(); clear3d(); closeSummary(); if ($('joinCard')) closeJoinCard();
  D = null; M = null; MAP = null; OV = null; T = 0; prevT = null; pickedKill = null; pickedBurst = null; heat = null;
  $('meta').classList.remove('file'); $('meta').textContent = 'CS 1.6 HLTV and POV demos, played in your browser'; $('meta').title = '';
  for (const id of ['score', 'legend', 'heatbar', 'rclock', 'cam3', 'status3', 'pov', 'sb']) $(id).hidden = true;
  $('feed').innerHTML = '';
  $('pane').innerHTML = '<div class="opt">Rounds, kills and player stats appear here once a demo is open.</div>';
  $('time').innerHTML = '<b>0:00</b> / 0:00';
  tlCache.key = ''; tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, tlc.width, tlc.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  setControls(false);
  applyOffers();
}
function showLoad(v) {
  // the start screen gives up the focus when it goes (Enter in the search, 0.28.10, left it in the hidden box, where every
  // key of the viewer's went)
  if (!v && $('load').contains(document.activeElement)) document.activeElement.blur();
  $('load').hidden = !v;
  if (!v) closeVideo(); // a demo dropped on the page while the video plays
  // only the start steps while it's up (UI review, item 1); the side panel and the bottom bar come back with a demo, so
  // the canvases take their new sizes at once, before onDemo draws the timeline into them
  $('app').classList.toggle('start', !!v);
  if (!v) resize();
  applyTheatre(); // the start screen needs the header, so Theatre mode pauses while it's open
  // the load summary goes at once rather than counting down behind the start screen (Sujan, 14 Oct 2026).
  // The message line starts empty each time the start screen comes back, whether or not an overview loaded: up to
  // 0.26.11 "Reading name…" stayed there after a demo whose map has no overview (Sujan, 3 Nov 2026). checkDemoList
  // runs after, so its note on a demo deleted since the pick still shows.
  // no Tab scoreboard over it: a POV demo's recorded one, or one held by hand (Sujan, 19 Nov 2026: "He held Tab here" stayed
  // over the start screen after Open another demo while paused on a Tab hold)
  if (v) { playing = false; setPlayIcon(); $('prog').hidden = true; setMsg(''); showScoreboard(false); if (D && $('sumCard') && !$('sumCard').hidden) closeSummary(); checkDemoList(); }
  setControls(!v && !!D);
}
// Everything that needs a demo stays disabled until one is loaded (Shortcuts always works)
function setControls(on) {
  const ids = ['bPrevR', 'bBack', 'bPlay', 'bFwd', 'bNextR', 'bSpeed', 'bFull'];
  for (const id of ids) $(id).disabled = !on;
  document.querySelectorAll('#speeds button, #scopeSeg button, #viewSeg button, .tabs button').forEach((b) => b.disabled = !on);
  $('tl').classList.toggle('off', !on);
  $('btnOpen').hidden = !D; // nothing to go "back" to until a demo has been opened once
  if (D && !on) $('btnOpen').textContent = 'Back to the demo';
  else $('btnOpen').textContent = 'Open another demo';
}

// C1 (0.27.5; Sujan, 23 Nov 2026): the AWP and Scout shots a demo has no fire event for, from the player's body animation. At every
// shot the shooter's sequence turns into ref_shoot_rifle (crouch_shoot_rifle crouched: the AWP and Scout use the rifle's), which the
// snapshots record, for two or three of them. Demos that lose fire events lose most of these: emuLate vs Amazing Gaming, Dust2,
// WCG 2007 has 18 AWP fire events for 138 such shots, so the viewer played no gunshot, rechamber or scope drop for 120 of them. Each
// shot with no AWP or Scout fire event of the same player within 0.15 s goes into D.shotsFx with the fire events (fxShots), for the
// gunshot, the rechamber, the scope's drop and return, the gun flash and the shell; the wallbang finder reads D.shots alone. The
// other guns' shoot animation runs on through a spray, so it can't count their shots. Not in POV demos: the recorder's own shots
// come from his gun's round count (povShots). On the 79 HLTV test demos, 807 shots (tests/logs/new-demos-feedback-2026-11-23.md, C).
let bodyShotsGen = 0;
async function buildBodyShots() {
  const d = D, gen = ++bodyShotsGen;
  if (!d || d.pov || d.stride < 11 || !d.events) return;
  const ev = {}; for (const k in d.events) { const n = eventName(+k); if (n === 'awp' || n === 'scout') ev[n] = +k; }
  if (ev.awp == null && ev.scout == null) return;
  const S = d.stride, times = d.times, pm = new Set();
  for (const e in d.slots) { const a = d.slots[e]; for (let i = 0; i < times.length; i++) if (!isNaN(a[i * S])) pm.add(a[i * S + 8]); }
  const names = {};
  for (const ix of pm) { const n = playerModelName(ix); if (/\.mdl$/i.test(n)) names[ix] = modelEntry(n); }
  await Promise.all(Object.values(names).map((m) => m.done));
  if (gen !== bodyShotsGen || D !== d) return; // another demo opened meanwhile
  const fires = {}; const sh = d.shots || [];
  for (let i = 0; i < sh.length; i += 4) { const n = eventName(sh[i + 2]); if (n === 'awp' || n === 'scout') (fires[sh[i + 1]] || (fires[sh[i + 1]] = [])).push(sh[i]); }
  const add = [];
  for (const e in d.slots) {
    const a = d.slots[e]; let prev = '';
    for (let i = 0; i < times.length; i++) {
      const o = i * S; if (isNaN(a[o])) { prev = ''; continue; }
      const m = names[a[o + 8]], q = m && m.mdl && m.mdl.seqs[a[o + 9]], seq = q ? q.name : '';
      const w = weaponShort(d.models[a[o + 6]]);
      if ((w === 'awp' || w === 'scout') && ev[w] != null && /_shoot_rifle$/.test(seq) && seq !== prev && !(fires[e] || []).some((t) => Math.abs(t - times[i]) <= 0.15)) add.push([times[i], +e, ev[w], 0]);
      prev = seq;
    }
  }
  if (!add.length) return;
  const all = []; for (let i = 0; i < sh.length; i += 4) all.push([sh[i], sh[i + 1], sh[i + 2], sh[i + 3]]);
  all.push(...add); all.sort((x, y) => x[0] - y[0]);
  d.shotsFx = new Float32Array(all.flat()); d.bodyShots = add.length;
  // not preloadSounds() again: it would stop the one the load card waits for, and the AWP's and Scout's sounds are on its list
  prepAnim(); buildZoom();
}
