// Menus and pop-ups (Sujan, 1 Dec 2026): View settings, the speeds, Help, a team name being renamed, and a select's list
// (the Wallbangs tab's filter, the heatmap's, the ones in View settings and the Join card). While one is open, a press
// anywhere outside it only closes it: the press, its release and the click or right-click it makes reach nothing else, so
// the 3D or 2D view doesn't go to the next or previous player under it and no button acts. Escape closes it too. The next
// press is an ordinary one. Each registers { open(), inside(el), close(how) }, how 'outside' or 'esc'. A select's list is
// the browser's own, opened and closed by it (on a Mac the system's menu eats that press itself; Chrome and Edge on Windows
// pass it to the page), so a press outside an open list only shuts the list, and whatever holds the select stays open.
const POPUPS = [];
const popup = (p) => POPUPS.push(p);
// the open select, from Chrome and Edge's :open (133 and later; a browser without it never matches). The browser may have
// shut the list before the press reaches the page, so a list seen open in the last 150 ms counts too (PICK.seen); picking
// from the list ends that at once
const PICK = { seen: -Infinity, raf: 0 }; // seen: never, until a list is open (0 would be the page's first moment)
const openPicker = () => { try { return document.querySelector('select:open'); } catch (e) { return null; } };
function pickWatch() {
  if (PICK.raf) return;
  const tick = () => {
    const o = openPicker(), a = document.activeElement;
    if (o) PICK.seen = performance.now();
    PICK.raf = o || (a && a.tagName === 'SELECT') ? requestAnimationFrame(tick) : 0;
  };
  PICK.raf = requestAnimationFrame(tick);
}
document.addEventListener('focusin', (e) => { if (e.target.tagName === 'SELECT') pickWatch(); });
document.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') PICK.seen = -Infinity; }, true);
// the swallowed press: its release, and the click, right-click or double-click it makes, go nowhere (Windows sends the
// right-click's contextmenu after the release, a Mac with the press); it ends at the next press or key, or 400 ms after
// the release
let SWALLOW = null;
const eat = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
window.addEventListener('pointerdown', (e) => {
  SWALLOW = null;
  const t = e.target, sel = openPicker();
  let shut = false;
  // the swallowed press would leave Chromium's own list open, so it's shut here (a select's list closes when it loses focus)
  if (sel ? !sel.contains(t) : performance.now() - PICK.seen < 150 && t !== document.activeElement) { if (sel) sel.blur(); PICK.seen = -Infinity; shut = true; }
  else for (const p of POPUPS) if (p.open() && !p.inside(t)) { p.close('outside'); shut = true; }
  if (!shut) { if (t.tagName === 'SELECT') pickWatch(); return; }
  eat(e);
  SWALLOW = { id: e.pointerId, timer: 0 };
}, true);
window.addEventListener('pointerup', (e) => {
  if (!SWALLOW || e.pointerId !== SWALLOW.id) return;
  eat(e);
  const s = SWALLOW; clearTimeout(s.timer); s.timer = setTimeout(() => { if (SWALLOW === s) SWALLOW = null; }, 400);
}, true);
for (const type of ['mousedown', 'mouseup', 'click', 'auxclick', 'contextmenu', 'dblclick']) window.addEventListener(type, (e) => { if (SWALLOW) eat(e); }, true);
window.addEventListener('pointercancel', () => { SWALLOW = null; }, true);
window.addEventListener('keydown', (e) => {
  SWALLOW = null;
  if (e.key !== 'Escape') return;
  // a select's list takes its own Escape in Chrome and Edge; where the page gets it first, it shuts the list alone
  const sel = openPicker();
  if (sel) { sel.blur(); sel.focus(); eat(e); return; }
  let shut = false;
  for (const p of POPUPS) if (p.open()) { p.close('esc'); shut = true; }
  if (shut) eat(e);
}, true);
