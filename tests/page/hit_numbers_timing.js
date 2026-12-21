// In 3D, the killing bullet's skull, the kill feed line and the kill marker start in the frame the 3D view draws the
// kill, and below 1x speed the marker lasts 450 ms of demo time (Sujan, 22 Dec 2026, 0.28.12; until 0.28.11 the skull
// came in the same frame as the kill feed, both 0.1 s before the 3D view drew the kill, Sujan 1 Nov 2026). For each
// wallbang kill with damage numbers (a burst ending in it), up to window.__max (default 6), with no other kill by the
// same killer in the 1.5 s before or the 1 s after: plays from 0.25 s before the kill to 0.6 s after at 0.25x in
// Player's eyes on the killer, and notes in every frame the 3D view's time (T while update3 draws), whether the red
// skull was drawn, whether the kill is in the kill feed drawn there, and whether the marker's label was drawn. Then the
// first of those kills once more at 1x, for the marker's 450 ms of the clock. Passes when, for every kill, the first
// frame with the skull, with the kill in the feed and with the marker is the first frame whose 3D time has reached the
// kill, and the marker's last frame at 0.25x is less than 450 ms of demo time after the kill, with the next frame at
// 450 ms or more; at 1x, the marker shows for 450 ms of the clock, within two frames. Waits for the map and the
// picture check. Run with DEMO=k1ck (k1ck vs eq, Nuke, DreamHack Winter 2011: spekz on DECE, R2 1:18, among them) or
// DEMO=SK_vs_e-STRO_WCG2008-0811082043 (SK vs eSTRO, Nuke, WCG 2008: RobbaN on ari, R7 1:26).
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const t0 = Date.now();
  while (!(MAP && M && M.bursts && M.wbs && MAP.name === D.mapName.toLowerCase() && R3 && view3.map === MAP.name) && Date.now() - t0 < 200000) await wait(500);
  while ((M.seenPending || D.kills.concat(M.twins || []).some((k) => (typeof seenCand === 'function' ? seenCand(k) : k.wb) && k.seenPx == null)) && Date.now() - t0 < 400000) await wait(500);
  setView('3d'); await wait(1000);
  const nm = (e) => (M.pl[e] ? M.pl[e].name : '?');
  const at = (k) => { const r = M.rounds.find((x) => x.n === k.round); return `R${r ? r.ln : '?'} ${clockText(k.t)}`; };
  const kills = M.bursts.filter((b) => b.kill).map((b) => b.kill)
    .filter((k) => !D.kills.some((o) => o !== k && o.killer === k.killer && o.t > k.t - 1.5 && o.t < k.t + 1))
    .slice(0, window.__max || 6);
  // spies: the skull (filled in SKULL_RED), the marker's label, the kill feed as drawn, the 3D view's time of the frame
  let fr = null;
  const fill = CanvasRenderingContext2D.prototype.fill, text = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fill = function (...a) { if (fr && String(this.fillStyle).toLowerCase() === '#ff3b30') fr.skull = true; return fill.apply(this, a); };
  CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { if (fr && /^(PARTIAL WALLBANG|WALLBANG|HEADSHOT|KILL)/.test(s)) fr.mark = true; return text.call(this, s, ...a); };
  const origNow = update3Now, origFeed = drawGameFeed; let log = null;
  update3Now = function () {
    fr = { t: T, wall: performance.now(), skull: false, mark: false, feed: false };
    try { return origNow.apply(this, arguments); } finally { if (log) log.push(fr); fr = null; }
  };
  drawGameFeed = function (tg, ag, t, ...rest) { if (fr && log) fr.feed = hudFeedRows(t).includes(log.k); return origFeed.call(this, tg, ag, t, ...rest); };
  const play = async (k, sp, from, to) => {
    playing = false; selected = k.killer; setCam('eyes', true);
    T = k.t + from; prevT = T; await wait(400);
    log = []; log.k = k; speed = sp; playing = true;
    while (T < k.t + to && Date.now() - t0 < 900000) await wait(30);
    playing = false; const f = log; log = null; return f;
  };
  const out = []; let once = null;
  try {
    for (const k of kills) {
      const f = await play(k, 0.25, -0.25, 0.6);
      const first = (key) => f.findIndex((e) => e[key]), drawn = f.findIndex((e) => e.t >= k.t);
      const lastMark = f.map((e) => e.mark).lastIndexOf(true);
      const o = { kill: `${at(k)} ${nm(k.kp)} -> ${nm(k.vp)} ${k.weapon}`, frames: f.length, drawn,
        skull: first('skull'), feed: first('feed'), mark: first('mark'),
        firstMarkAfter: first('mark') >= 0 ? +(f[first('mark')].t - k.t).toFixed(3) : null,
        lastMarkAfter: lastMark >= 0 ? +(f[lastMark].t - k.t).toFixed(3) : null,
        nextAfter: lastMark >= 0 && f[lastMark + 1] ? +(f[lastMark + 1].t - k.t).toFixed(3) : null };
      o.pass = drawn >= 0 && o.skull === drawn && o.feed === drawn && o.mark === drawn && o.lastMarkAfter < 0.45 && o.nextAfter >= 0.45;
      out.push(o);
    }
    if (kills.length) {
      const k = kills[0], f = await play(k, 1, -0.3, 1.0);
      const m = f.filter((e) => e.mark), steps = f.slice(1).map((e, i) => e.wall - f[i].wall).sort((a, b) => a - b);
      const step = steps.length ? steps[steps.length >> 1] : 16.7, ms = m.length ? m[m.length - 1].wall - m[0].wall : null;
      once = { kill: out[0].kill, frames: f.length, markFrames: m.length, markMs: ms != null ? Math.round(ms) : null, stepMs: +step.toFixed(1),
        firstMarkAfter: m.length ? +(m[0].t - k.t).toFixed(3) : null, pass: ms != null && Math.abs(ms + step - 450) <= 2 * step && m[0].t >= k.t && f.find((e) => e.t >= k.t) === m[0] };
    }
  } finally {
    update3Now = origNow; drawGameFeed = origFeed; CanvasRenderingContext2D.prototype.fill = fill; CanvasRenderingContext2D.prototype.fillText = text; speed = 1;
  }
  return { demo: D.fileName, kills: out.length, pass: out.length > 0 && out.every((o) => o.pass) && !!(once && once.pass), out, at1x: once };
})()
