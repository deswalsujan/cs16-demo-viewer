// ---------------- sidebar ----------------
document.querySelectorAll('.tabs button').forEach((b) => b.onclick = () => {
  tab = b.dataset.tab;
  document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
  renderPane();
  // back on the Rounds tab, the round playing now is in view, in the middle of the list (it opened at the top
  // before, so at round 23 the list had to be scrolled by hand; Sujan, 23 Oct 2026)
  if (tab === 'rounds') { const cur = $('pane').querySelector('.row.cur'); if (cur) cur.scrollIntoView({ block: 'center' }); }
  // the other tabs open at the top: the panel kept the Rounds list's scroll, so the Kills list opened scrolled down with
  // its "Round 23" heading out of sight (Sujan, 2 Nov 2026)
  // the Kills tab, the whole match by round (POV mode since 0.26.29, HLTV demos since the UI review, item 6): the round
  // playing now near the top
  else if (tab === 'kills' && D) { const cur = $('pane').querySelector('.sechead.cur'); $('pane').scrollTop = cur ? Math.max(0, cur.offsetTop - 120 * UI) : 0; }
  else $('pane').scrollTop = 0;
});
// POV mode: the recorder's slot at a moment, from his own view frames (each frame names his slot; joined parts can differ)
function povRecAt(t) {
  const V = D.view, n = D.viewStride; if (!V || !V.length) return null;
  let lo = 0, hi = V.length / n - 1, r = 0;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (V[m * n] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return V[r * n + 17] + 1;
}
const povHis = (k) => { const rec = povRecAt(k.t); return rec != null && (k.killer === rec || k.victim === rec); };
const teamSpan = (r, e) => {
  const side = teamOfSlot(e, T) != null && r && r.tTeam != null ? (teamOfSlot(e, T) === r.tTeam ? 1 : 2) : 0;
  return side;
};
// e is a person id. The lists show the short name (full name on hover); full: the kill feed, as in the game
function nameHtml(e, side, full) {
  const nm = M.pl[e] ? M.pl[e].name : '?', sn = full ? nm : shortName(e);
  return `<span class="${side === 1 ? 'kt' : side === 2 ? 'kct' : ''}"${sn !== nm ? ` title="${esc(nm)}"` : ''}>${esc(sn)}</span>`;
}
// a kill inside a skip in the recording: // by its time in the Kills list (0.20.0) and the Wallbangs list (0.26.5)
const SKIP_MARK = `<span class="skipk" title="Happened inside a skip in the recording: you won't see it happen">//</span>`;
function killHtml(k) {
  const ks = k.kteam === 'TERRORIST' ? 1 : k.kteam === 'CT' ? 2 : 0;
  const vs = k.vteam === 'TERRORIST' ? 1 : k.vteam === 'CT' ? 2 : 0;
  if (k.killer === k.victim || !k.kp) return `${nameHtml(k.vp, vs)}<span class="kw">${esc(k.weapon || 'suicide')}</span>`;
  return `${nameHtml(k.kp, ks)}<span class="kw">${esc(k.weapon)}</span>${nameHtml(k.vp, vs)}${k.hs ? '<span class="khs">HS</span>' : ''}${k.wb ? `<span class="kwb${k.wb.loose ? ' loose' : ''}" title="Through ${k.wb.thick} units of ${k.wb.what === 'object' ? 'a breakable or door' : 'wall or crate'}">${k.wb.loose ? 'PARTIAL WALLBANG' : 'WALLBANG'}</span>` : ''}`;
}
// A kill on three lines, for the Kills and Wallbangs lists: killer, then the gun (its kill feed icon from the
// player's own files, its name, and the headshot icon), then the victim.
// a teamkill's tag in the Kills list (Sujan, 8 Nov 2026)
const TK_TIP = 'Team kill: a kill of a teammate. It doesn\'t count as a kill in the stats, and a team kill through a wall isn\'t listed in the Wallbangs tab';
function killRow3(k, wbTag) {
  const ks = k.kteam === 'TERRORIST' ? 1 : k.kteam === 'CT' ? 2 : 0;
  const vs = k.vteam === 'TERRORIST' ? 1 : k.vteam === 'CT' ? 2 : 0;
  const w = k.weapon || 'suicide';
  const hs = k.hs ? (KICONS.headshot ? kicon('headshot', 'hs') : '<span class="khs">HS</span>') : '';
  // WALLBANG and UNSURE on a line of their own under the gun, so they always fit the panel (Sujan, 15 Oct 2026,
  // docs/skip-tags-mock.png; side by side after the gun, UNSURE was cut off at the right edge)
  // WALLBANG or PARTIAL WALLBANG in both lists (UI review, item 3, 17 Nov 2026; up to then WALLBANG or LOOSE WB in the
  // Kills list, STRICT WB or LOOSE WB in the Wallbangs list, Sujan, 25 Oct 2026)
  const strict = k.wb && !k.wb.loose;
  const tags = (strict ? `<span class="wbtag" title="${STRICT_TIP}">WALLBANG</span>` : '') + looseTag(k) + unsureTag(k) + (wbTag && teamKill(k) ? `<span class="wbtag tk" title="${TK_TIP}">TK</span>` : '');
  // the damage line under the gun (Sujan's option 2, 25 Oct 2026): what this shooter took through walls in the burst, and teammates' share before it
  const b = !wbTag && k.burst;
  const dline = b ? `<span class="dline"><b>${b.share[k.killer]} HP</b> (${hitCounts({ hits: b.hits.filter((h) => h.s === k.killer) }, k.t)})${dmore(Object.keys(b.share).filter((e) => +e !== k.killer).map((e) => `${esc(labelAt(+e, k.t))} ${b.share[e]} before`))}</span>` : '';
  const gun = `<span class="gun">${kicon(w)}${esc(w)}${hs}</span>${tags ? `<span class="ktags">${tags}</span>` : ''}${dline || ''}`;
  if (k.killer === k.victim || !k.kp) return `<span class="kname">${nameHtml(k.vp, vs)}</span>${gun}`;
  return `<span class="kname">${nameHtml(k.kp, ks)}</span>${gun}<span class="kname">${nameHtml(k.vp, vs)}</span>`;
}
// Kill details (0.26.16; docs/kill-details-damage-vanilla-mock.jpg, approved by Sujan 3 Nov 2026): the picked kill in the
// Kills and Wallbangs lists opens to one line per bullet that hit (killHits): its damage, where it hit (bodyPart), through a
// wall or in the open, and how long before the kill; a click on a line jumps playback to that bullet. "Earlier:" says where
// the rest of his health went when he had less than 100 HP at the first hit (earlierDamage). In POV mode there are none:
// the recorder's demo has only his teammates' health, and up to 0.26.29 every kill there opened the same "No hit details."
// box, so a click on a row only jumps to the kill (Sujan, 11 Nov 2026).
function killDetailsHtml(k) {
  if (!k.kp || k.killer === k.victim || D.povOn) return '';
  const box = (inner) => `<div class="kdet" data-kd="${D.kills.indexOf(k)}">${inner}</div>`;
  if (!MAP || MAP.name !== D.mapName.toLowerCase()) return box(`Hit details need the map file (${esc(D.mapName)}.bsp).`);
  if (!M.liveR.some((r) => r.n === k.round)) return box('No hit details outside the rounds that count.');
  const list = killHits(k);
  if (!list) return box('Hit details come once the map has loaded.');
  const n = list.length, walls = list.filter((h) => h.wall).length, total = list.reduce((a, h) => a + h.dmg, 0);
  const gun = !!MAX_DMG[k.weapon] || ONE_SURFACE.has(k.weapon);
  let h = `<div class="ksum"><b>${n} hit${n > 1 ? 's' : ''}</b>${walls && gun ? ` · ${walls} through a wall` : ''} · ${total} HP${n > 1 ? ` in ${(k.t - list[0].t).toFixed(2)} s` : ''}</div>`;
  // UI review, item 11 (17 Nov 2026): the summary line leads, then one row per hit; "Earlier:" is one line, "7 HP lost
  // before ceh9's first hit" ("before this fight" up to 0.28.4), that opens the list on a click (open up to then, 0.26.16;
  // kept open through the pane's rebuilds). In a crossfire, what others took after the killer's first bullet is said apart
  // (Sujan, 1 Dec 2026): "33 HP lost before edzie's first hit, 42 HP to others after it" on face (SK vs Na`Vi, Train,
  // DreamHack Winter 2011, R23 1:18), where one line read 75 "before" with 42 of it after.
  const earlier = earlierDamage(k, list);
  if (earlier) {
    const sum = (f) => earlier.filter(f).reduce((a, x) => a + x.dmg, 0), pre = sum((x) => !x.after), post = sum((x) => x.after), ki = D.kills.indexOf(k);
    const who = esc(labelAt(k.killer, k.t));
    const line = pre && post ? `${pre} HP lost before ${who}'s first hit, ${post} HP to others after it` : pre ? `${pre} HP lost before ${who}'s first hit` : `${post} HP to others after ${who}'s first hit`;
    h += `<details class="kpre"${KD_EARLY === ki ? ' open' : ''}><summary>${line}</summary><div class="kpl">Earlier: ${earlier.map((x) => `<b>−${x.dmg}</b>${x.from ? ` from ${esc(x.from)}` : ''}${x.when ? ` at ${esc(x.when)}` : ''}${x.from ? '' : ', source unknown'}`).join(', ')}.</div></details>`;
  }
  list.forEach((x, i) => {
    let where = bodyPart(x);
    // the * note as hover text on the starred word (UI review, item 11; a note under the rows up to then)
    if (where.endsWith('*')) where = `<span class="est" title="Estimated from the damage: the demo says only head or body">${where}</span>`;
    if (x.kill && !gun) where = /grenade/.test(k.weapon) ? 'grenade' : esc(k.weapon || '');
    // the killing bullet on a skip across a restart: where it came from isn't in the file (Sujan, 8 Nov 2026)
    const how = gun ? ` · ${x.kill && onRestartSkip(k.t) ? 'the recording skips here' : x.wall ? 'through a wall' : 'in the open'}` : '';
    h += `<button type="button" class="kb" data-bt="${x.t}" title="Jump to this ${x.kill ? 'kill' : 'bullet'}"><span class="i">${i + 1}</span><span><span class="d ${x.wall ? 'w' : 'o'}">−${x.dmg}</span>${x.head ? '<span class="hs">HS</span>' : ''}${x.kill ? `<span class="sk" aria-label="the kill">${SKULL}</span>` : ''}</span><span class="wh">${where}${how}</span><span class="tm">${x.kill ? 'kill' : (k.t - x.t).toFixed(2) + ' s before'}</span></button>`;
  });
  const last = list[n - 1];
  h += `<div class="knote">−${last.dmg}${last.head ? ' HS' : ''}: the health the victim had left.</div>`;
  return box(h);
}
// The kill last clicked in the Kills or Wallbangs list: it keeps its highlight until another kill is
// clicked or another demo is opened. A kill that playback is passing gets a lighter one.
let pickedKill = null;
let KD_EARLY = null; // the kill whose "HP lost before <killer>'s first hit" list is open (item 11)
// The Wallbangs list's rows as last shown, for Copy list (item 3's fixup), and the text it copies: the demo's file name,
// then one line per row in the list's order
let WB_SHOWN = [];
function wbCopyText() {
  const line = (x) => {
    if (x.k) { const k = x.k; return `${roundTime(k.t)}  demo ${fmt(k.t - D.start)}  ${M.pl[k.kp] ? M.pl[k.kp].name : '?'} -> ${M.pl[k.vp] ? M.pl[k.vp].name : '?'}  ${k.weapon}${k.hs ? ' HS' : ''}  (${k.wb.thick} units)  ${k.wb.loose ? 'PARTIAL WALLBANG: part of the victim in view' : 'WALLBANG'}${skipNear(k.t) ? '  UNSURE: the recording skips here' : ''}`; }
    const b = x.b; return `${roundTime(b.start)}  demo ${fmt(b.start - D.start)}  WALL DAMAGE ${b.total} HP to ${labelAt(b.v, b.start)}: ${Object.keys(b.share).map((e) => `${labelAt(+e, b.start)} ${b.share[e]}`).join(', ')}`;
  };
  return [D.fileName].concat(WB_SHOWN.map(line)).join('\n');
}
const MARK = '<svg class="mark" viewBox="0 0 10 13" aria-hidden="true"><path d="M1 0h8v13L5 9.5 1 13z" fill="currentColor"/></svg>';
const killState = (k) => (k === pickedKill ? ' pick' : Math.abs(k.t - T) < 2 ? ' pass' : '');
// The side panel used to be rebuilt every half second of playback on the Kills and Wallbangs tabs (to move
// the "playback is passing" tint), on every death on the Players tab and at every new round. A click is a
// press and a release on the same row, so a row replaced in between lost the click: it took two or three
// tries (Sujan, 14 Oct 2026). Now the tint moves in place (paneMarks), and a rebuild that comes while a mouse
// button is held down on the panel waits until it's released and the click has gone through.
const PANE = { held: false, later: false, keep: false, rowAt: -Infinity };
$('pane').addEventListener('pointerdown', () => { PANE.held = true; });
const paneRelease = () => {
  if (!PANE.held) return;
  PANE.held = false;
  if (PANE.later) { PANE.later = false; setTimeout(renderPane, 0); } // after the click event
};
window.addEventListener('pointerup', paneRelease, true);
window.addEventListener('pointercancel', paneRelease, true);
window.addEventListener('blur', paneRelease);
function paneMarks() {
  if (tab !== 'kills' && tab !== 'wb') return;
  $('pane').querySelectorAll(tab === 'wb' ? '[data-wb]' : '[data-kill]').forEach((el) => {
    const k = D.kills[+el.dataset.ki]; // by its place in the kill list: two kills can share one time (0.22.2)
    if (!k) return;
    el.classList.toggle('pick', k === pickedKill); el.classList.toggle('pass', k !== pickedKill && Math.abs(k.t - T) < 2);
  });
}
// A click on a row of the Kills or Wallbangs list keeps that row where it was under the mouse while the list is drawn again:
// the kill picked before closes its details above it, and the list moved up under the mouse, so the next click hit the
// clicked kill's own details (Sujan, 2 Dec 2026, the quality-of-life review's item 2). Near the list's top it can't scroll far
// enough up, and the row still moves; there a double-click's second press, landing on the next row or a hit line of the
// details, is ignored (dblAfterRow), so it doesn't watch another kill or pause the demo at that bullet.
const dblAfterRow = (e) => e.detail > 1 && performance.now() - PANE.rowAt < 500;
function keepRowPlace(el, sel, redraw) {
  const P = $('pane'), top0 = el.getBoundingClientRect().top;
  PANE.rowAt = performance.now();
  redraw();
  const row = P.querySelector(sel);
  if (row) P.scrollTop += row.getBoundingClientRect().top - top0;
}
// The Rounds list is left where it is while the mouse is over it and for 10 s after it was scrolled by hand: at each new round,
// and at each jump, it went back to the round playing (Sujan, 2 Dec 2026, the quality-of-life review's item 6). By hand: the
// wheel, a touchpad, a press on its scroll bar (on the list itself, not a row), or a scrolling key with the list focused.
const PANE_HAND = { at: -Infinity };
for (const t of ['wheel', 'touchmove']) $('pane').addEventListener(t, () => { PANE_HAND.at = performance.now(); }, { passive: true });
$('pane').addEventListener('pointerdown', (e) => { if (e.target === $('pane')) PANE_HAND.at = performance.now(); });
$('pane').addEventListener('keydown', (e) => { if (/^(PageUp|PageDown|Home|End)$/.test(e.key)) PANE_HAND.at = performance.now(); });
const roundsListHeld = () => $('pane').matches(':hover') || performance.now() - PANE_HAND.at < 10000;
function renderPane() {
  if (!D) return;
  if (PANE.held) { PANE.later = true; return; }
  const p = $('pane');
  const cr = roundAt(T);
  if (tab === 'rounds') {
    // UI review, item 13 (17 Nov 2026): a heading over the columns, the right-hand one the score and the round's length. The
    // switch for the rounds that don't count is at the top, "Show N uncounted rounds" (Sujan, 19 Nov 2026; "Show warmup,
    // restarts and idle rounds", at the end of the list since item 13, at its top before), only when there are some, with what
    // they are under it, small and grey, in brackets, the tooltip and Help saying the same (Sujan, 20 Nov 2026)
    const nUn = uncountedRounds().length;
    let h = nUn ? `<label class="opt optall" title="Warmup, restarts and idle rounds, like time-outs: listed, and on the timeline, without counting"><input type="checkbox" id="optAll" ${showAll ? 'checked' : ''}><span class="optx">Show ${plural(nUn, 'uncounted round')}<small>(warmup, restarts and idle rounds, like time-outs)</small></span></label>` : '';
    h += `<div class="row rhd"><span class="n">Round</span><span class="main">Won by</span><span class="d">Score<br>Length</span></div>`;
    if (D.parts) h += `<div class="joinrow"><span>One map, joined from ${D.parts.length} files.</span><button class="btn sm" type="button" id="bSplit">Split them</button></div>`;
    let prevPart = D.parts ? 0 : null;
    // rounds played after a team reached 16: listed after a note, faded unless this demo counts them
    const A = M.after16, list = visibleRounds().slice();
    if (A && !showAll) for (const r of M.rounds) if (r.afterMatch && r.kills.length && r.start > A.at.start && !list.includes(r)) list.push(r);
    let noted = false;
    for (const r of list) {
      if (A && !noted && r.start > A.at.start) {
        noted = true;
        const who = esc(M.tnames[A.team]);
        h += `<div class="note16"><span>${M.count30 ? `Counting the ${A.extra} ${A.extra === 1 ? 'round' : 'rounds'} played after ${who} reached 16${M.auto30 ? ': the teams played on to round 30.' : '.'}` : `${A.extra} ${A.extra === 1 ? 'round was' : 'rounds were'} played after ${who} reached 16. Some events count them.`}</span><button class="btn sm" type="button" id="bCount30">${M.count30 ? 'Stop at 16' : 'Count them'}</button></div>`;
      }
      // where the file changes: the part's full file name
      if (prevPart != null && r.part != null && r.part !== prevPart) {
        const P = D.parts[r.part];
        if (P && r.part > prevPart) h += `<div class="partmark">Part ${r.part + 1} · ${fileNameHtml(P.fileName)}${P.partway ? '<small>The recording starts partway into the round below; its kills from then on count.</small>' : ''}</div>`;
        prevPart = r.part;
      }
      const wt = r.winTeam != null ? r.winTeam : null;
      const side = r.winner === 'T' ? 't' : r.winner === 'CT' ? 'ct' : 'x';
      if (r.missing) {
        h += `<div class="row gap" title="Played between two recordings: counted in the score from the scoreboard, not in player stats"><span class="n">${r.live ? 'R' + r.ln : '·'}</span>
          <span class="main"><span class="pill ${side}">${r.winner}</span>${esc(wt != null ? M.tnames[wt] : r.winner + ' side')}<div class="sub">not in any file</div></span>
          <span class="d">${r.live && r.scoreAfter ? r.scoreAfter.join(':') : ''}<br>–</span></div>`;
        continue;
      }
      const who = wt != null ? M.tnames[wt] : (r.winner ? r.winner + ' side' : 'No result');
      const sc = r.live && r.scoreAfter ? `${r.scoreAfter[0]}:${r.scoreAfter[1]}` : '';
      const after = r.afterMatch && !r.live;
      h += `<div class="row${r === cr ? ' cur' : ''}${after ? ' after16' : ''}" data-t="${r.start}"><span class="n">${r.live ? 'R' + r.ln : '·'}</span>
        <span class="main"><span class="pill ${side}">${r.winner || '—'}</span>${esc(who)}${after ? '<span class="tag16">after the match</span>' : ''}<div class="sub">${esc(r.replayed ? 'replayed from 0:0' + (r.reason ? ' · ' + r.reason : '') : r.notFull ? 'teams not full yet' + (r.reason ? ' · ' + r.reason : '') : r.beforeMatch ? 'before the match' + (r.reason ? ' · ' + r.reason : '') : r.reason || (r.live ? '' : 'not counted'))} · ${r.kills.length} kills${r.sides ? ' · ' + Math.max(0, Object.keys(r.sides).length - new Set(r.kills.map((k) => k.victim)).size) + ' alive at end' : ''}</div></span>
        <span class="d">${sc}<br>${fmt(clockSpan(r.start, r.start + r.dur))}</span></div>`;
    }
    // Quieter Join (UI review, item 10, 17 Nov 2026): the question only when the demo looks unfinished (no winner at the end,
    // or the load summary offered to join), otherwise a small link at the end of the list; one name for it, Join parts
    if (!M.wonAt || (typeof SUM === 'object' && SUM.joinOffer)) h += `<div class="joinrow"><span>${D.parts ? 'Another part of this map in a file of its own?' : 'Is this map split over two or more demo files?'}</span><button class="btn sm" type="button" id="bJoinWith">Join parts…</button></div>`;
    else h += `<div class="joinlnk"><button class="lnk" type="button" id="bJoinWith" title="A map recorded in two or more files: join them into one">Join parts…</button></div>`;
    p.innerHTML = h;
    if ($('optAll')) $('optAll').onchange = (e) => { showAll = e.target.checked; renderPane(); drawTimeline(); };
    if ($('bSplit')) $('bSplit').onclick = splitJoined;
    $('bJoinWith').onclick = openJoinPicker;
    if ($('bCount30')) $('bCount30').onclick = () => setCount30(!M.count30);
  } else if (tab === 'kills') {
    // The whole match by round, each round a band set apart from the rows (docs/pov-scoreboard-radar-flashbang-mock.jpg,
    // section B; Sujan, 11 Nov 2026: the band with stronger contrast against the rows, no won or lost mark), the round
    // playing now highlighted. In HLTV demos too since the UI review (item 6, 17 Nov 2026; up to then the round playing
    // now alone). POV mode (POV mockup round, section 5; Sujan, 9 and 11 Nov 2026): his own kills and deaths, his side that
    // round on the band, and a round he had no kill or death in isn't listed. Kills as in the Players tab (no team kills),
    // deaths with any death of his.
    // HLTV demos: the rounds the Rounds tab shows (visibleRounds: with Show N uncounted rounds, the ones that
    // don't count too, on a "Not counted" band), and the round playing now even when it doesn't count, so it's always
    // highlighted (Sujan, 17 Nov 2026)
    const pov = D.povOn;
    let nk = 0, nd = 0, body = '';
    let list = pov ? (M.liveR.length ? M.liveR : M.rounds) : visibleRounds().slice();
    if (!pov && cr && !list.includes(cr)) { list.push(cr); list.sort((a, b) => a.start - b.start); }
    for (const r of list) {
      const ks = pov ? r.kills.filter(povHis) : r.kills; if (pov && !ks.length) continue;
      const cur = r === cr;
      let right, chip = '';
      if (pov) {
        const a = ks.filter((k) => k.killer === povRecAt(k.t) && k.victim !== k.killer && !teamKill(k)).length, b = ks.filter((k) => k.victim === povRecAt(k.t)).length;
        nk += a; nd += b;
        right = [a ? plural(a, 'kill') : '', b ? plural(b, 'death') : ''].filter(Boolean).join(' · ');
        const se = povRecAt(r.start + 1), ps = se && playerState(se, r.start + 3), sd = ps && ps.state ? Math.abs(ps.state) : 0;
        chip = sd ? `<span class="sdchip ${sd === 1 ? 't' : 'ct'}">${sd === 1 ? 'T' : 'CT'}</span>` : '';
      } else right = ks.length ? plural(ks.length, 'kill') : 'no kills';
      body += `<div class="sechead rhead${cur ? ' cur' : ''}"><span>${r.live ? 'Round ' + r.ln : pov ? 'Before the match' : 'Not counted'}${chip}</span><span>${right}</span></div>`;
      // the round playing now is shown by its band alone, with no tint on its rows, so the clicked kill (strong tint and
      // bar) and a kill playback is passing (light tint) are the only states a row has (Sujan, 17 Nov 2026: a row both in
      // the round playing and passing took the lighter style, and read less highlighted than its neighbours)
      for (const k of ks) {
        // a kill inside a skip in the recording: // by its time (0.20.0), wallbangs included since 0.21.0, which keep UNSURE too
        const sk = skipNear(k.t) ? SKIP_MARK : '';
        body += `<div class="row krow kill3${killState(k)}" data-kill="${k.t}" data-ki="${D.kills.indexOf(k)}"><span class="n" title="${demoTip(k.t)}">${k === pickedKill ? MARK : ''}${killClock(k.t) ? cellClock(k.t) : '<span class="nw">+' + fmt(k.t - r.start) + '</span>'}${sk}</span><span class="main">${killRow3(k, true)}</span></div>`;
        if (k === pickedKill) body += killDetailsHtml(k);
      }
    }
    p.innerHTML = pov ? `<div class="sechead"><span>The player's kills and deaths</span><span>${plural(nk, 'kill')} · ${plural(nd, 'death')}</span></div>` + (body || '<div class="opt">The player has no kills or deaths in the match.</div>')
      : (body || '<div class="opt">No kills in the match.</div>');
  } else if (tab === 'wb') {
    let h;
    if (!MAP || MAP.name !== D.mapName.toLowerCase()) h = `<div class="opt">Wallbang detection needs the map file (${esc(D.mapName)}.bsp). Choose your Half-Life folder or drop the .bsp here.</div>`;
    else {
      // filters (Sujan, 25 Oct 2026; the words since the UI review, item 3): All, Wallbang, Partial, Wall damage, each with
      // a tooltip; rows tagged WALLBANG, PARTIAL WALLBANG or WALL DAMAGE; a wall damage row is a burst of hits through cover
      // that didn't kill (wip/wallbang-hits)
      const busy = !!M.seenPending;
      // POV mode, a server that sent him every enemy: only his own wallbangs (Sujan, 9 Nov 2026)
      const kills = M.wbs.filter((k) => !D.povOn || povHis(k)).map((k) => ({ t: k.t, k, kind: k.wb.loose ? 'loose' : 'strict' }));
      const dmg = (M.bursts || []).filter((b) => !b.kill).map((b) => ({ t: b.start, b, kind: 'damage' }));
      const all = kills.concat(dmg).sort((a, b) => a.t - b.t);
      const n = { all: all.length, strict: kills.filter((x) => x.kind === 'strict').length, loose: kills.filter((x) => x.kind === 'loose').length, damage: dmg.length };
      if (!n[wbFilter]) wbFilter = 'all';
      const TIPS = { all: 'Every kill and every burst of damage through walls', strict: 'Wallbangs: kills through cover with none of the victim in view from the shooter\'s eye', loose: 'Partial wallbangs: kills through cover with part of the victim in view from the shooter\'s eye', damage: D.povOn ? 'Not found in POV mode: the server sends the player only their teammates\' health, so hits through cover can\'t be checked' : `Wall damage: hits through cover that didn't kill, ${HITS_MIN} HP or more from one or more shooters, each hit within 2 s of the last` };
      const LBL = { all: 'All', strict: 'Wallbang', loose: 'Partial', damage: 'Wall damage' };
      // the four filters as one dropdown with each count in it ("Wallbang (17)"), Copy list on the same row, and the picture
      // check's "Checking N from the shooter's eye…" on a line under that row while it runs (item 3's fixup, Sujan, 17 Nov
      // 2026; four chips and the message beside Copy list up to then). A filter with nothing in it can't be picked. The
      // tooltip of the filter picked is on the dropdown itself, since a Mac's open list doesn't show an option's.
      h = `<div class="copyrow wbbar"><select id="wbSel" aria-label="Show" title="${TIPS[wbFilter]}">${['all', 'strict', 'loose', 'damage'].map((f) => `<option value="${f}"${wbFilter === f ? ' selected' : ''}${n[f] || f === 'all' ? '' : ' disabled'} title="${TIPS[f]}">${LBL[f]} (${n[f]})</option>`).join('')}</select><button class="btn" id="bCopyWb" type="button" title="Copies the rows shown as text, with the demo's file name and each row's demo time">Copy list</button></div>`;
      // the "Times: round and in-game round timer, then demo time." line went with the one time shape (UI review, item 3)
      if (busy) h += `<div class="wbbusy">Checking ${M.seenPending} from the shooter's eye…</div>`;
      const shown = all.filter((x) => wbFilter === 'all' || x.kind === wbFilter);
      WB_SHOWN = shown;
      for (const x of shown) {
        if (x.k) {
          const k = x.k, r = M.rounds.find((y) => y.n === k.round);
          // "R23 1:18", the demo time on hover (UI review, item 3; three lines up to then, 0.21.1); "C4 0:16" never splits;
          // // under it for a wallbang inside a skip in the recording, as in the Kills list (Sujan, 2 Nov 2026)
          h += `<div class="row krow wbrow kill3${killState(k)}" data-wb="${k.t}" data-ki="${D.kills.indexOf(k)}" title="Through ${k.wb.thick} units of ${k.wb.what === 'object' ? 'a breakable or door' : 'wall or crate'}"><span class="n" title="${demoTip(k.t)}">${k === pickedKill ? MARK : ''}${cellClock(k.t)}${skipNear(k.t) ? SKIP_MARK : ''}</span><span class="main">${killRow3(k, false)}</span></div>`;
          if (k === pickedKill) h += killDetailsHtml(k);
        } else {
          const b = x.b, r = M.rounds.find((y) => y.n === b.round), bi = M.bursts.indexOf(b);
          const sideOf = (e) => { const st = playerState(e, b.start); return st ? (Math.abs(st.state) === 1 ? 1 : 2) : 0; };
          const gun = b.hits.find((hh) => hh.s === b.main).gun;
          const others = dmore(Object.keys(b.share).filter((e) => +e !== b.main).map((e) => `${esc(labelAt(+e, b.start))} ${b.share[e]}`));
          const mine = b.hits.filter((hh) => hh.s === b.main);
          h += `<div class="row krow wbrow kill3${b === pickedBurst ? ' pick' : ''}" data-hb="${bi}" title="${DMG_TIP}"><span class="n" title="${demoTip(b.start)}">${b === pickedBurst ? MARK : ''}${cellClock(b.start)}</span><span class="main"><span class="kname"><span class="${sideOf(b.main) === 1 ? 'kt' : 'kct'}">${esc(labelAt(b.main, b.start))}</span></span><span class="gun">${kicon(gun)}${esc(gun)}</span><span class="ktags"><span class="wbtag dmg" title="${DMG_TIP}">WALL DAMAGE</span></span><span class="dline"><b>${b.share[b.main]} HP</b> (${hitCounts({ hits: mine }, b.end)})${others}</span><span class="kname"><span class="${sideOf(b.v) === 1 ? 'kt' : 'kct'}">${esc(labelAt(b.v, b.start))}</span></span></span></div>`;
        }
      }
      if (!all.length) h += `<div class="opt">No wallbangs, partial wallbangs or wall damage found in the live rounds.</div>`;
    }
    p.innerHTML = h;
    // Copy list copies what the filter shows, in the list's order: the file name line, then one line per row shown (item 3's
    // fixup, Sujan, 17 Nov 2026; every wallbang, then every wall damage row, whatever the filter, up to then)
    if ($('bCopyWb')) $('bCopyWb').onclick = () => {
      const b = $('bCopyWb');
      const ok = () => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy list', 1500); };
      try { navigator.clipboard.writeText(wbCopyText()).then(ok, () => { b.textContent = 'Copy failed'; }); } catch { b.textContent = 'Copy failed'; }
    };
    if ($('wbSel')) $('wbSel').onchange = (e) => { wbFilter = e.target.value; renderPane(); };
    p.querySelectorAll('[data-hb]').forEach((el) => el.onclick = (e) => {
      if (dblAfterRow(e)) return;
      const b = M.bursts[+el.dataset.hb]; if (!b) return;
      pickedBurst = b; pickedKill = null; selected = b.main;
      keepRowPlace(el, `[data-hb="${el.dataset.hb}"]`, () => {
        seek(b.start - 3); playing = true; setPlayIcon();
        if (viewMode !== '2d') setCam('eyes', true);
        renderPane();
      });
    });
    p.querySelectorAll('[data-wb]').forEach((el) => el.onclick = (e) => {
      if (dblAfterRow(e)) return;
      const k = D.kills[+el.dataset.ki];
      wbFocus = k; pickedKill = k; pickedBurst = null;
      keepRowPlace(el, `[data-wb][data-ki="${el.dataset.ki}"]`, () => { watchKill(k, 3); renderPane(); });
    });
  } else {
    const buckets = [['all', 'Total'], ['t', 'T side'], ['ct', 'CT side']].concat(M.hasOT ? [['ot', 'Overtime']] : []);
    if (!buckets.some((b) => b[0] === statBucket)) statBucket = 'all';
    let h = `<div class="statseg">${buckets.map(([k, l]) => `<button type="button" data-b="${k}" class="${statBucket === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const st = statsFor(statBucket);
    const r0 = M.liveR[0];
    for (let ti = 0; ti < 2; ti++) {
      const firstSide = r0 ? (r0.tTeam === ti ? 'T' : 'CT') : '';
      const rows = M.teams[ti].map((e) => ({ e, s: st[e] || { k: 0, d: 0, hs: 0, tk: 0, rounds: 0 } })).filter((x) => x.s.rounds || x.s.k || x.s.d).sort((a, b) => b.s.k - a.s.k || a.s.d - b.s.d);
      const tk = rows.reduce((a, x) => a + x.s.k, 0);
      const short = M.short || {};
      h += `<div class="sechead"><span>${esc(M.tnames[ti])}${firstSide ? ` · started ${firstSide}` : ''}</span></div>
        <div class="row prow stathead"><span class="main">${D.povOn ? '' : '<span class="pnum pkey" title="The 1 to 0 key that jumps to the player">Key</span>'}</span><span class="sc">K</span><span class="sc">D</span><span class="sc" title="Kills minus deaths">K−D</span><span class="sc" title="Headshot kills as a share of all kills">HS</span></div>`;
      for (const { e, s: x } of rows) {
        const pm = x.k - x.d;
        const slot = M.slotOf(e, T), dead = slot != null && isDeadNow(slot);
        const full = M.pl[e].name, nm = short[e] || full;
        h += `<div class="row prow${selected != null && slot === selected ? ' sel' : ''}${slot == null ? ' gone' : ''}${dead ? ' dead' : ''}" data-p="${e}" title="${esc(full)}${dead ? ' · dead until the next round' : ''}"><span class="main">${D.povOn ? '' : `<span class="pnum">${(playerOrder().indexOf(e) + 1) % 10}</span>`}<span class="nm">${esc(nm)}</span>${dead ? `<span class="skull" aria-label="dead">${SKULL}</span>` : ''}${x.tk ? `<span class="sub"> · ${x.tk} TK</span>` : ''}</span><span class="sc">${x.k}</span><span class="sc">${x.d}</span><span class="sc ${pm > 0 ? 'pos' : pm < 0 ? 'neg' : ''}">${pm > 0 ? '+' : ''}${pm}</span><span class="sc">${x.k ? Math.round(x.hs / x.k * 100) : 0}%</span></div>`;
      }
    }
    // one line; the rest is in Help, Colours and marks (UI review, item 13)
    h += `<div class="opt">Kills and deaths from the kill feed, live rounds only.</div>`;
    p.innerHTML = h;
    p.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { statBucket = b.dataset.b; renderPane(); });
  }
  p.querySelectorAll('[data-t]').forEach((el) => el.onclick = () => { seek(+el.dataset.t); });
  p.querySelectorAll('[data-kill]').forEach((el) => el.onclick = (e) => {
    if (dblAfterRow(e)) return;
    // by the kill's place in the list, not its time: kills in the same snapshot share a time, and the first of them
    // was picked (FX vs Lions, Nuke, DreamHack Winter 2010, R20 C4 0:05: NEO's wallbang showed KUB3N's view; Sujan,
    // 24 Oct 2026). The Wallbangs list only looked right because one of them was a wallbang.
    const k = D.kills[+el.dataset.ki];
    if (!k) return;
    pickedKill = k;
    // the Kills tab lists the whole match (POV mode, and HLTV demos since the UI review, item 6): a click leaves the list
    // where it is, even when the kill is in another round (Sujan, 11 Nov 2026; up to 0.26.29 the round change it caused
    // threw POV mode's list back to its top)
    PANE.keep = tab === 'kills';
    try { keepRowPlace(el, `[data-kill][data-ki="${el.dataset.ki}"]`, () => { watchKill(k, 4); renderPane(); }); } finally { PANE.keep = false; }
  });
  p.querySelectorAll('details.kpre').forEach((d) => d.ontoggle = () => { KD_EARLY = d.open ? +d.closest('.kdet').dataset.kd : null; });
  p.querySelectorAll('[data-bt]').forEach((el) => el.onclick = (e) => {
    if (dblAfterRow(e)) return;
    const k = D.kills[+el.closest('.kdet').dataset.kd]; if (!k) return;
    selected = k.killer; playing = false; setPlayIcon();
    // just past it, so its damage number and the kill feed show; in 3D a further LAG3 (0.1 s), since the 3D view draws the
    // players that far back, so the paused picture is the bullet's own moment (0.27.4; Sujan, 20 Nov 2026: at FLEX0R's kill on
    // R!Go-, Team Belgium vs France, Tuscan, R21 0:39, the jump showed R!Go- in the open 0.07 s before the shot, where he was
    // hidden at it). The 2D map draws the moment itself.
    seek(+el.dataset.bt + 0.03 + (viewMode !== '2d' ? LAG3 : 0));
    if (viewMode !== '2d') setCam('eyes', true);
  });
  p.querySelectorAll('[data-p]').forEach((el) => el.onclick = () => {
    const e = M.slotOf(el.dataset.p, T);
    if (e == null) { toast(`${M.pl[el.dataset.p].name} isn't on the server at this point in the demo.`); return; }
    if (isDeadNow(e) && e !== selected) { toast(`${M.pl[el.dataset.p].name} is dead until the next round. Pick a living player, or press ↓ for the next round.`, 4000); return; }
    selectPlayer(e);
  });
}

// team renaming
for (const [id, i] of [['tnA', 0], ['tnB', 1]]) {
  $(id).onclick = () => {
    const el = $(id);
    el.contentEditable = 'true'; el.focus();
    // the caret after the name, nothing selected, so a key pressed for playback adds a letter where it replaced the whole
    // name (Sujan, 2 Dec 2026, the quality-of-life review's item 10: a click on Natus Vincere, then X, saved "x")
    const range = document.createRange(); range.selectNodeContents(el); range.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(range);
    const done = () => { el.contentEditable = 'false'; const v = el.textContent.trim().slice(0, 30); if (v) M.tnames[i] = v; el.textContent = M.tnames[i]; ls.set('names:' + demoKey(), M.tnames); renderPane(); };
    el.onblur = done;
    el.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } e.stopPropagation(); };
  };
  // a click outside does nothing else (popups.js, Sujan, 1 Dec 2026) and, as Escape, keeps the name it had; Enter or Tab saves
  // (Sujan, 2 Dec 2026, the quality-of-life review's item 10; up to 0.28.9 a click outside saved what was typed)
  popup({ open: () => $(id).isContentEditable, inside: (el) => $(id).contains(el), close: () => { $(id).textContent = M.tnames[i]; $(id).blur(); } });
}
