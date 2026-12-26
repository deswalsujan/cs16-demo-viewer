// Added to the test copy of the page only (tests/media/stage.py), never to src/ or the shipped index.html: for the
// launch video and the README GIFs (docs/launch-video-storyboard.md).
// 1. A virtual clock: once __vclock.start() runs, performance.now, Date.now, requestAnimationFrame and the timers move
//    only when __vclock.step(ms) is called, so each rendered frame is exactly 1/30 s of the demo, of the kill marker
//    and of the page's own fades, however long the software 3D takes to draw it.
// 2. A cursor (an arrow) and a ripple on each click, drawn above everything and moved by the render script.
// 3. The "Press ? for help and the keys" hint hidden in every shot (Sujan, 21 Dec 2026), and Theatre mode's first-time
//    hint (Sujan, 22 Dec 2026).
// 4. The browser says it runs on Windows, so the start screen shows the Windows path to the Half-Life folder (Sujan,
//    22 Dec 2026: most CS 1.6 players are on Windows). The viewer reads navigator.userAgentData.platform, then
//    navigator.platform (hlOS in src/ui/folder.js); both say Windows here.
(() => {
  try {
    const uad = navigator.userAgentData;
    Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'Win32', configurable: true });
    if (uad) {
      const win = {
        brands: uad.brands, mobile: false, platform: 'Windows',
        getHighEntropyValues: (hints) => uad.getHighEntropyValues(hints).then((x) => Object.assign({}, x, { platform: 'Windows' })),
        toJSON: () => ({ brands: uad.brands, mobile: false, platform: 'Windows' }),
      };
      Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => win, configurable: true });
    }
  } catch (e) { console.error(e); }
})();
(() => {
  const real = {
    now: performance.now.bind(performance), date: Date.now, raf: window.requestAnimationFrame.bind(window),
    caf: window.cancelAnimationFrame.bind(window), st: window.setTimeout.bind(window), si: window.setInterval.bind(window),
    ct: window.clearTimeout.bind(window), ci: window.clearInterval.bind(window),
  };
  const V = window.__vclock = { on: false, t: 0, dateBase: 0, raf: [], timers: new Map(), id: 1 << 30, hooks: [] };
  performance.now = () => (V.on ? V.t : real.now());
  Date.now = () => (V.on ? V.dateBase + V.t : real.date());
  window.requestAnimationFrame = (cb) => { if (!V.on) return real.raf(cb); const id = ++V.id; V.raf.push([id, cb]); return id; };
  window.cancelAnimationFrame = (id) => { if (id >= 1 << 30) V.raf = V.raf.filter((x) => x[0] !== id); else real.caf(id); };
  const addTimer = (fn, ms, args, every) => { const id = ++V.id; V.timers.set(id, { fn, at: V.t + Math.max(0, +ms || 0), args, every: every ? Math.max(1, +ms || 0) : 0 }); return id; };
  window.setTimeout = (fn, ms, ...args) => (V.on && typeof fn === 'function' ? addTimer(fn, ms, args, false) : real.st(fn, ms, ...args));
  window.setInterval = (fn, ms, ...args) => (V.on && typeof fn === 'function' ? addTimer(fn, ms, args, true) : real.si(fn, ms, ...args));
  window.clearTimeout = (id) => { if (V.timers.has(id)) V.timers.delete(id); else real.ct(id); };
  window.clearInterval = (id) => { if (V.timers.has(id)) V.timers.delete(id); else real.ci(id); };
  V.start = () => { if (V.on) return; V.t = real.now(); V.dateBase = real.date() - V.t; V.on = true; };
  // one frame: timers that come due, in time order, then the animation frame callbacks, then the cursor
  V.step = (ms) => {
    const end = V.t + ms;
    for (;;) {
      let next = null;
      for (const [id, x] of V.timers) if (x.at <= end && (!next || x.at < next[1].at)) next = [id, x];
      if (!next) break;
      const [id, x] = next;
      V.t = Math.max(V.t, x.at);
      if (x.every) x.at += x.every; else V.timers.delete(id);
      try { x.fn(...x.args); } catch (e) { console.error(e); }
    }
    V.t = end;
    const cbs = V.raf; V.raf = [];
    for (const [, cb] of cbs) { try { cb(V.t); } catch (e) { console.error(e); } }
    for (const h of V.hooks) h(V.t);
    return V.t;
  };

  // the cursor: a macOS-like arrow, its tip at (x, y) in page pixels
  const C = window.__cursor = { x: -100, y: -100, clicks: [], size: 26, el: null, rip: null, fade: null };
  const RIPPLE_MS = 400, PRESS_MS = 140;
  function build() {
    if (C.el) return;
    const st = document.createElement('style');
    st.textContent = `#hint3 { display: none !important; }
      #__cur { position: fixed; left: 0; top: 0; width: ${C.size}px; height: ${C.size * 1.5}px; pointer-events: none; z-index: 2147483647; transform-origin: 0 0; filter: drop-shadow(0 1px 2px rgba(0,0,0,.55)); }
      #__rip { position: fixed; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 2147483646; }
      #__rip i { position: absolute; border-radius: 50%; border: 3px solid rgba(255,255,255,.95); box-shadow: 0 0 0 2px rgba(0,0,0,.25), inset 0 0 0 2px rgba(0,0,0,.15); background: rgba(255,255,255,.18); }`;
    document.head.appendChild(st);
    C.rip = document.createElement('div'); C.rip.id = '__rip'; document.body.appendChild(C.rip);
    C.el = document.createElement('div'); C.el.id = '__cur';
    C.el.innerHTML = '<svg viewBox="0 0 16 24" width="100%" height="100%"><path d="M1 1v18.5l4.6-4.4 3 7.1 3.1-1.3-3-7h6.3z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    document.body.appendChild(C.el);
    C.draw(V.t);
  }
  C.move = (x, y) => { build(); C.x = x; C.y = y; };
  // the arrow fades to opacity `to` over ms, starting after delay ms (Sujan, 21 Dec 2026: out within about 0.5 s
  // after a click in the 3D view, back in as it moves on); the ripple is drawn apart and isn't faded
  C.opacity = (t) => {
    const f = C.fade;
    if (!f) return 1;
    const a = Math.min(1, Math.max(0, (t - f.t0) / f.ms));
    return f.from + (f.to - f.from) * a;
  };
  C.fadeTo = (to, ms, delay = 0) => { build(); C.fade = { t0: V.t + delay, ms: Math.max(1, ms), from: C.opacity(V.t), to }; };
  C.click = () => { build(); C.clicks.push({ x: C.x, y: C.y, at: V.t }); };
  // the cursor and its last ripple move with the button clicked when the click moves that button (the spectator bars
  // pushing the camera buttons down; Sujan, 21 Dec 2026), drawn at once so the next screenshot has them there
  C.shift = (dx, dy) => {
    C.x += dx; C.y += dy;
    const last = C.clicks[C.clicks.length - 1];
    if (last) { last.x += dx; last.y += dy; }
    C.draw(V.t);
  };
  C.draw = (t) => {
    // Theatre mode's and Full screen's first-time hint hidden (Sujan, 22 Dec 2026); other notes in the same box stay
    const toast = document.getElementById('toast');
    if (toast) toast.style.visibility = /^(Theatre mode|Full screen)\./.test(toast.textContent) ? 'hidden' : '';
    if (!C.el) return;
    const last = C.clicks[C.clicks.length - 1];
    const pressed = last && t - last.at >= 0 && t - last.at < PRESS_MS;
    C.el.style.transform = `translate(${C.x}px, ${C.y}px) scale(${pressed ? 0.88 : 1})`;
    C.el.style.opacity = C.opacity(t).toFixed(3);
    C.clicks = C.clicks.filter((c) => t - c.at < RIPPLE_MS);
    C.rip.innerHTML = C.clicks.map((c) => {
      const a = Math.max(0, t - c.at) / RIPPLE_MS, e = 1 - (1 - a) * (1 - a), r = 7 + 27 * e;
      return `<i style="left:${c.x - r}px; top:${c.y - r}px; width:${2 * r}px; height:${2 * r}px; opacity:${(1 - a).toFixed(3)}"></i>`;
    }).join('');
  };
  // a select's open list, drawn where the browser draws its own: a headless browser leaves the native list out of
  // screenshots (the Wallbangs filter, shot 4). Its items are the select's real options; the one under the cursor is lit.
  C.menu = (x, y, w, items, hi, font) => {
    build();
    let m = document.getElementById('__menu');
    if (!m) {
      m = document.createElement('div'); m.id = '__menu';
      m.style.cssText = 'position:fixed; z-index:2147483645; pointer-events:none; background:#2a2e34; color:#ece8de; border:1px solid rgba(255,255,255,.14); border-radius:6px; box-shadow:0 8px 24px rgba(0,0,0,.5); padding:4px 0;';
      document.body.appendChild(m);
    }
    m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.minWidth = w + 'px'; m.style.font = font;
    m.innerHTML = items.map((s, i) => `<div style="padding:5px 14px; white-space:nowrap; ${i === hi ? 'background:#3a6fd8; color:#fff;' : ''}">${s}</div>`).join('');
    return [...m.children].map((d) => { const r = d.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  };
  C.menuHide = () => { const m = document.getElementById('__menu'); if (m) m.remove(); };
  V.hooks.push((t) => C.draw(t));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
